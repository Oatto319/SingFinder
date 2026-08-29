"use client";

import { useEffect, useState } from "react";
import { CloseIcon, SearchIcon } from "./icons";

const RECENT_KEY = "singfinder-recent-text-queries";
const MAX_RECENT = 8;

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

  const showingRecent = !query.trim();
  const current = activeTab === "video" ? videoTab : webTab;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <button
        type="button"
        aria-label="ปิดการค้นหา"
        onClick={onClose}
        className="fixed inset-0 animate-fade-in bg-slate-950/60 backdrop-blur-sm"
      />

      <div className="relative z-10 mx-auto w-full max-w-xl animate-slide-down px-4 pb-10 pt-24 sm:pt-28">
        <div className="flex items-center gap-3 rounded-full border border-white/50 bg-gradient-to-b from-white/80 via-white/65 to-white/55 px-5 py-4 shadow-[0_8px_32px_rgba(0,0,0,0.3)] ring-1 ring-inset ring-white/40 backdrop-blur-2xl backdrop-saturate-150 transition-shadow duration-150 focus-within:ring-2 focus-within:ring-cyan-400/70">
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(event) => handleQueryChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") handleSearch();
            }}
            placeholder="พิมพ์ชื่อเพลงหรือเนื้อเพลงที่จำได้ แล้วกด Enter..."
            className="w-full bg-transparent text-base text-slate-900 placeholder:text-slate-500 focus:outline-none"
          />
          <button
            type="button"
            aria-label="ค้นหา"
            onClick={() => handleSearch()}
            disabled={!query.trim()}
            className="shrink-0 disabled:opacity-50"
          >
            <SearchIcon className="h-5 w-5 text-slate-500" />
          </button>
        </div>

        <div className="mt-3 overflow-hidden rounded-3xl border border-white/50 bg-gradient-to-b from-white/80 via-white/65 to-white/55 shadow-[0_8px_32px_rgba(0,0,0,0.3)] ring-1 ring-inset ring-white/40 backdrop-blur-2xl backdrop-saturate-150">
          {showingRecent ? (
            <>
              <div className="flex items-center justify-between px-5 py-3">
                <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
                  เพลงล่าสุด
                </p>
                {recentQueries.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setRecentQueries([]);
                      saveRecentQueries([]);
                    }}
                    className="text-xs font-semibold text-blue-700 transition-transform duration-150 hover:underline active:scale-95"
                  >
                    ล้าง
                  </button>
                )}
              </div>

              {recentQueries.length > 0 ? (
                <ul>
                  {recentQueries.map((q) => (
                    <li key={q} className="border-t border-white/40">
                      <button
                        type="button"
                        onClick={() => handleSearch(q)}
                        className="group flex w-full items-center gap-3 px-5 py-3 text-left transition-colors duration-150 hover:bg-white/40 active:bg-white/60"
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-300 to-blue-500 shadow-sm transition-transform duration-150 group-hover:scale-105">
                          <SearchIcon className="h-4 w-4 text-white" />
                        </div>
                        <p className="min-w-0 truncate text-sm font-medium text-slate-900">
                          {q}
                        </p>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="border-t border-white/40 px-5 py-6 text-center text-sm text-slate-500">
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
                      ? "bg-slate-900 text-white"
                      : "bg-slate-900/10 text-slate-600 hover:bg-slate-900/15"
                  }`}
                >
                  วิดีโอ
                </button>
                <button
                  type="button"
                  onClick={() => handleTabChange("web")}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition-colors duration-150 ${
                    activeTab === "web"
                      ? "bg-slate-900 text-white"
                      : "bg-slate-900/10 text-slate-600 hover:bg-slate-900/15"
                  }`}
                >
                  หน้าเว็บ
                </button>
              </div>

              {current.loading ? (
                <p className="animate-fade-in border-t border-white/40 px-5 py-6 text-center text-sm text-slate-500">
                  กำลังค้นหา...
                </p>
              ) : !submittedQuery ? (
                <p className="animate-fade-in border-t border-white/40 px-5 py-6 text-center text-sm text-slate-500">
                  กด Enter หรือแตะไอคอนค้นหาเพื่อค้นหา
                </p>
              ) : current.failed ? (
                <p className="animate-fade-in border-t border-white/40 px-5 py-6 text-center text-sm text-slate-500">
                  ค้นหาไม่สำเร็จ ระบบค้นหาไม่พร้อมใช้งานชั่วคราว ลองใหม่อีกครั้ง
                </p>
              ) : activeTab === "video" ? (
                videoTab.results.length > 0 ? (
                  <ul>
                    {videoTab.results.map((video) => (
                      <li key={video.id} className="border-t border-white/40">
                        {playingVideoId === video.videoId ? (
                          <div className="p-3">
                            <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
                              <iframe
                                src={`https://www.youtube.com/embed/${video.videoId}?autoplay=1`}
                                title={video.title}
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                allowFullScreen
                                className="h-full w-full"
                              />
                            </div>
                            <div className="mt-2 flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-slate-900">
                                  {video.title}
                                </p>
                                <p className="truncate text-xs text-slate-600">
                                  {video.channelTitle}
                                </p>
                              </div>
                              <button
                                type="button"
                                aria-label="ปิดวิดีโอ"
                                onClick={() => setPlayingVideoId(null)}
                                className="shrink-0 rounded-full bg-slate-900/10 p-1.5 text-slate-600 transition-colors duration-150 hover:bg-slate-900/20"
                              >
                                <CloseIcon className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setPlayingVideoId(video.videoId)}
                            className="group flex w-full items-center gap-3 px-5 py-3 text-left transition-colors duration-150 hover:bg-white/40 active:bg-white/60"
                          >
                            <div className="relative h-12 w-20 shrink-0 overflow-hidden rounded-lg bg-slate-300 shadow-sm">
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
                              <p className="truncate text-sm font-medium text-slate-900">
                                {video.title}
                              </p>
                              <p className="truncate text-xs text-slate-600">
                                {video.channelTitle}
                              </p>
                            </div>
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="animate-fade-in border-t border-white/40 px-5 py-6 text-center text-sm text-slate-500">
                    ไม่พบวิดีโอที่ค้นหา
                  </p>
                )
              ) : webTab.results.length > 0 ? (
                <ul>
                  {webTab.results.map((page) => (
                    <li key={page.id} className="border-t border-white/40">
                      <a
                        href={page.link}
                        target="_blank"
                        rel="noreferrer"
                        className="group flex w-full flex-col gap-0.5 px-5 py-3 text-left transition-colors duration-150 hover:bg-white/40 active:bg-white/60"
                      >
                        <p className="truncate text-sm font-medium text-blue-700 group-hover:underline">
                          {page.title}
                        </p>
                        <p className="truncate text-xs text-emerald-700">
                          {page.displayLink}
                        </p>
                        {page.snippet && (
                          <p className="line-clamp-2 text-xs text-slate-600">
                            {page.snippet}
                          </p>
                        )}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="animate-fade-in border-t border-white/40 px-5 py-6 text-center text-sm text-slate-500">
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
