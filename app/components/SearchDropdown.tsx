"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { CloseIcon, PlayingBarsIcon, SearchIcon } from "./icons";

declare global {
  interface Window {
    YT?: {
      Player: new (
        elementId: string,
        options: { events?: Record<string, (event: { data: number }) => void> },
      ) => { destroy: () => void };
      PlayerState: { PLAYING: number };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

const RECENT_KEY = "singfinder-recent-text-queries";
const MAX_RECENT = 8;
const YT_PLAYER_ELEMENT_ID = "search-youtube-player";
const CLOSE_ANIMATION_MS = 220;

function loadRecentQueries(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((q) => typeof q === "string") : [];
  } catch {
    return [];
  }
}

function saveRecentQueries(queries: string[]) {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(queries));
  } catch {
    // ignore storage failures (e.g. private browsing)
  }
}

type VideoResult = {
  id: string;
  videoId: string;
  title: string;
  channelTitle: string;
  thumbnailUrl: string;
};

type WebResult = {
  id: string;
  title: string;
  link: string;
  displayLink: string;
  snippet: string;
};

type TabKey = "video" | "web";

type TabState<T> = {
  query: string | null;
  results: T[];
  loading: boolean;
  failed: boolean;
};

const emptyTabState = <T,>(): TabState<T> => ({
  query: null,
  results: [],
  loading: false,
  failed: false,
});

type SearchDropdownProps = {
  onClose: () => void;
};

export function SearchDropdown({ onClose }: SearchDropdownProps) {
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>("video");
  const [videoTab, setVideoTab] = useState<TabState<VideoResult>>(emptyTabState);
  const [webTab, setWebTab] = useState<TabState<WebResult>>(emptyTabState);
  const [recentQueries, setRecentQueries] = useState<string[]>([]);
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  const videoItemRefs = useRef(new Map<string, HTMLLIElement>());
  const flipPrevRects = useRef<Map<string, DOMRect> | null>(null);

  useEffect(() => {
    setRecentQueries(loadRecentQueries());
  }, []);

  function handleQueryChange(value: string) {
    setQuery(value);
    setSubmittedQuery(null);
    setVideoTab(emptyTabState());
    setWebTab(emptyTabState());
  }

  async function fetchVideoResults(q: string) {
    setVideoTab({ query: q, results: [], loading: true, failed: false });
    try {
      const response = await fetch(`/api/search/youtube?q=${encodeURIComponent(q)}`);
      const data = await response.json();
      setVideoTab({
        query: q,
        results: response.ok ? (data.results ?? []) : [],
        loading: false,
        failed: !response.ok || Boolean(data.error),
      });
    } catch {
      setVideoTab({ query: q, results: [], loading: false, failed: true });
    }
  }

  async function fetchWebResults(q: string) {
    setWebTab({ query: q, results: [], loading: true, failed: false });
    try {
      const response = await fetch(`/api/search/google?q=${encodeURIComponent(q)}`);
      const data = await response.json();
      setWebTab({
        query: q,
        results: response.ok ? (data.results ?? []) : [],
        loading: false,
        failed: !response.ok || Boolean(data.error),
      });
    } catch {
      setWebTab({ query: q, results: [], loading: false, failed: true });
    }
  }

  function handleSearch(queryOverride?: string) {
    const trimmed = (queryOverride ?? query).trim();
    if (!trimmed) return;

    setQuery(trimmed);
    setSubmittedQuery(trimmed);
    setPlayingVideoId(null);

    const next = [trimmed, ...recentQueries.filter((q) => q !== trimmed)].slice(
      0,
      MAX_RECENT,
    );
    setRecentQueries(next);
    saveRecentQueries(next);

    if (activeTab === "video") fetchVideoResults(trimmed);
    else fetchWebResults(trimmed);
  }

  function handleTabChange(tab: TabKey) {
    setActiveTab(tab);
    if (!submittedQuery) return;
    if (tab === "video" && videoTab.query !== submittedQuery) {
      fetchVideoResults(submittedQuery);
    }
    if (tab === "web" && webTab.query !== submittedQuery) {
      fetchWebResults(submittedQuery);
    }
  }

  function handleClose() {
    setIsClosing(true);
    setTimeout(onClose, CLOSE_ANIMATION_MS);
  }

  const showingRecent = !query.trim();
  const current = activeTab === "video" ? videoTab : webTab;

  const orderedVideoResults = useMemo(() => {
    if (!playingVideoId) return videoTab.results;
    const index = videoTab.results.findIndex((v) => v.videoId === playingVideoId);
    if (index <= 0) return videoTab.results;
    const reordered = [...videoTab.results];
    const [playing] = reordered.splice(index, 1);
    reordered.unshift(playing);
    return reordered;
  }, [videoTab.results, playingVideoId]);

  function handlePlayVideo(videoId: string) {
    const rects = new Map<string, DOMRect>();
    videoItemRefs.current.forEach((el, id) => {
      rects.set(id, el.getBoundingClientRect());
    });
    flipPrevRects.current = rects;
    setPlayingVideoId(videoId);
  }

  // FLIP: slide list items smoothly into their new position when the
  // playing video jumps to the top of the list.
  useLayoutEffect(() => {
    const prevRects = flipPrevRects.current;
    if (!prevRects) return;
    flipPrevRects.current = null;

    videoItemRefs.current.forEach((el, id) => {
      const prev = prevRects.get(id);
      if (!prev) return;
      const next = el.getBoundingClientRect();
      const deltaY = prev.top - next.top;
      if (Math.abs(deltaY) < 1) return;
      el.style.transition = "none";
      el.style.transform = `translateY(${deltaY}px)`;
      // Force reflow so the browser registers the starting transform
      // before we animate it back to identity.
      void el.offsetHeight;
      requestAnimationFrame(() => {
        el.style.transition = "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)";
        el.style.transform = "";
      });
    });
  }, [orderedVideoResults]);

  // Track the YouTube player's actual play/pause state so the equalizer
  // icon only animates while the video is really playing.
  useEffect(() => {
    if (!playingVideoId) {
      setIsVideoPlaying(false);
      return;
    }
    setIsVideoPlaying(false);

    let player: { destroy: () => void } | undefined;
    let cancelled = false;

    function createPlayer() {
      if (cancelled || !window.YT) return;
      player = new window.YT.Player(YT_PLAYER_ELEMENT_ID, {
        events: {
          onStateChange: (event) => {
            setIsVideoPlaying(event.data === window.YT!.PlayerState.PLAYING);
          },
        },
      });
    }

    if (window.YT?.Player) {
      createPlayer();
    } else {
      if (!document.getElementById("youtube-iframe-api")) {
        const script = document.createElement("script");
        script.id = "youtube-iframe-api";
        script.src = "https://www.youtube.com/iframe_api";
        document.body.appendChild(script);
      }
      const previousReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        previousReady?.();
        createPlayer();
      };
    }

    return () => {
      cancelled = true;
      player?.destroy();
    };
  }, [playingVideoId]);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <button
        type="button"
        aria-label="ปิดการค้นหา"
        onClick={handleClose}
        className={`fixed inset-0 backdrop-blur-sm transition-opacity duration-200 ${
          isClosing ? "opacity-0" : "animate-fade-in opacity-100"
        }`}
      />

      <div
        className={`relative z-10 mx-auto w-full max-w-xl px-4 pb-10 pt-24 sm:pt-28 ${
          isClosing ? "animate-pull-down-out" : "animate-slide-down"
        }`}
      >
        <div className="flex items-center gap-3 rounded-full border border-white/15 bg-slate-900/50 px-5 py-4 shadow-2xl shadow-black/40 backdrop-blur-sm transition-shadow duration-150">
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(event) => handleQueryChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") handleSearch();
            }}
            placeholder="พิมพ์ชื่อเพลงหรือเนื้อเพลงที่จำได้ แล้วกด Enter..."
            className="w-full bg-transparent text-base text-white placeholder:text-white/40 focus:outline-none"
          />
          <button
            type="button"
            aria-label="ค้นหา"
            onClick={() => handleSearch()}
            disabled={!query.trim()}
            className="shrink-0 disabled:opacity-40"
          >
            <SearchIcon className="h-5 w-5 text-white/50" />
          </button>
        </div>

        <div className="mt-3 overflow-hidden rounded-3xl border border-white/15 bg-slate-900/50 shadow-2xl shadow-black/40 backdrop-blur-sm">
          {showingRecent ? (
            <>
              <div className="flex items-center justify-between px-5 py-3">
                <p className="text-xs font-bold uppercase tracking-wide text-white/50">
                  เพลงล่าสุด
                </p>
                {recentQueries.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setRecentQueries([]);
                      saveRecentQueries([]);
                    }}
                    className="text-xs font-semibold text-cyan-300 transition-transform duration-150 hover:underline active:scale-95"
                  >
                    ล้าง
                  </button>
                )}
              </div>

              {recentQueries.length > 0 ? (
                <ul>
                  {recentQueries.map((q) => (
                    <li key={q} className="border-t border-white/10">
                      <button
                        type="button"
                        onClick={() => handleSearch(q)}
                        className="group flex w-full items-center gap-3 px-5 py-3 text-left transition-colors duration-150 hover:bg-white/5 active:bg-white/10"
                      >
                        <SearchIcon className="h-4 w-4 shrink-0 text-white/60" />
                        <p className="min-w-0 truncate text-sm font-medium text-white">
                          {q}
                        </p>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="border-t border-white/10 px-5 py-6 text-center text-sm text-white/40">
                  ยังไม่มีประวัติการค้นหา
                </p>
              )}
            </>
          ) : (
            <>
              <div className="flex items-center gap-2 px-5 py-3">
                <button
                  type="button"
                  onClick={() => handleTabChange("video")}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition-colors duration-150 ${
                    activeTab === "video"
                      ? "bg-gradient-to-br from-cyan-400 to-blue-600 text-white"
                      : "bg-white/10 text-white/60 hover:bg-white/15"
                  }`}
                >
                  วิดีโอ
                </button>
                <button
                  type="button"
                  onClick={() => handleTabChange("web")}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition-colors duration-150 ${
                    activeTab === "web"
                      ? "bg-gradient-to-br from-cyan-400 to-blue-600 text-white"
                      : "bg-white/10 text-white/60 hover:bg-white/15"
                  }`}
                >
                  หน้าเว็บ
                </button>
              </div>

              {current.loading ? (
                <p className="animate-fade-in border-t border-white/10 px-5 py-6 text-center text-sm text-white/40">
                  กำลังค้นหา...
                </p>
              ) : !submittedQuery ? (
                <p className="animate-fade-in border-t border-white/10 px-5 py-6 text-center text-sm text-white/40">
                  กด Enter หรือแตะไอคอนค้นหาเพื่อค้นหา
                </p>
              ) : current.failed ? (
                <p className="animate-fade-in border-t border-white/10 px-5 py-6 text-center text-sm text-white/40">
                  ค้นหาไม่สำเร็จ ระบบค้นหาไม่พร้อมใช้งานชั่วคราว ลองใหม่อีกครั้ง
                </p>
              ) : activeTab === "video" ? (
                orderedVideoResults.length > 0 ? (
                  <ul>
                    {orderedVideoResults.map((video) => (
                      <li
                        key={video.id}
                        ref={(el) => {
                          if (el) videoItemRefs.current.set(video.id, el);
                          else videoItemRefs.current.delete(video.id);
                        }}
                        className="border-t border-white/10"
                      >
                        {playingVideoId === video.videoId ? (
                          <div className="p-3">
                            <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
                              <iframe
                                id={YT_PLAYER_ELEMENT_ID}
                                src={`https://www.youtube.com/embed/${video.videoId}?autoplay=1&enablejsapi=1`}
                                title={video.title}
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                allowFullScreen
                                className="h-full w-full"
                              />
                            </div>
                            <div className="mt-2 flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-white">
                                  {video.title}
                                </p>
                                <p className="truncate text-xs text-white/50">
                                  {video.channelTitle}
                                </p>
                              </div>
                              <div className="flex shrink-0 items-center gap-2">
                                <PlayingBarsIcon
                                  className="h-4 w-4 text-white"
                                  active={isVideoPlaying}
                                />
                                <button
                                  type="button"
                                  aria-label="ปิดวิดีโอ"
                                  onClick={() => setPlayingVideoId(null)}
                                  className="rounded-full bg-white/10 p-1.5 text-white/60 transition-colors duration-150 hover:bg-white/20"
                                >
                                  <CloseIcon className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handlePlayVideo(video.videoId)}
                            className="group flex w-full items-center gap-3 px-5 py-3 text-left transition-colors duration-150 hover:bg-white/5 active:bg-white/10"
                          >
                            <div className="relative h-12 w-20 shrink-0 overflow-hidden rounded-lg bg-slate-800 shadow-sm">
                              {video.thumbnailUrl && (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={video.thumbnailUrl}
                                  alt=""
                                  className="h-full w-full object-cover transition-transform duration-150 group-hover:scale-105"
                                />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-white">
                                {video.title}
                              </p>
                              <p className="truncate text-xs text-white/50">
                                {video.channelTitle}
                              </p>
                            </div>
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="animate-fade-in border-t border-white/10 px-5 py-6 text-center text-sm text-white/40">
                    ไม่พบวิดีโอที่ค้นหา
                  </p>
                )
              ) : webTab.results.length > 0 ? (
                <ul>
                  {webTab.results.map((page) => (
                    <li key={page.id} className="border-t border-white/10">
                      <a
                        href={page.link}
                        target="_blank"
                        rel="noreferrer"
                        className="group flex w-full flex-col gap-0.5 px-5 py-3 text-left transition-colors duration-150 hover:bg-white/5 active:bg-white/10"
                      >
                        <p className="truncate text-sm font-medium text-cyan-300 group-hover:underline">
                          {page.title}
                        </p>
                        <p className="truncate text-xs text-emerald-400">
                          {page.displayLink}
                        </p>
                        {page.snippet && (
                          <p className="line-clamp-2 text-xs text-white/50">
                            {page.snippet}
                          </p>
                        )}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="animate-fade-in border-t border-white/10 px-5 py-6 text-center text-sm text-white/40">
                  ไม่พบหน้าเว็บที่ค้นหา
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
