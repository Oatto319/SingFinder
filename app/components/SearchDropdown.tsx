"use client";

import { useEffect, useState } from "react";
import { SearchIcon } from "./icons";
import { VideoResults, type VideoResult } from "./VideoResults";

const RECENT_KEY = "singfinder-recent-text-queries";
const MAX_RECENT = 8;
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
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    setRecentQueries(loadRecentQueries());
  }, []);

  useEffect(() => {
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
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

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="ปิดการค้นหา"
        onClick={handleClose}
        className={`fixed inset-0 backdrop-blur-sm transition-opacity duration-200 ${
          isClosing ? "opacity-0" : "animate-fade-in opacity-100"
        }`}
      />

      <div
        className={`pointer-events-none relative z-10 mx-auto flex h-full w-full max-w-xl flex-col px-4 pt-24 sm:pt-28 ${
          isClosing ? "animate-pull-down-out" : "animate-slide-down"
        }`}
      >
        <div className="pointer-events-auto flex shrink-0 items-center gap-3 rounded-full border border-white/15 bg-slate-900/50 px-5 py-4 shadow-2xl shadow-black/40 backdrop-blur-sm transition-shadow duration-150">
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

        <div className="pointer-events-auto mt-3 min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain rounded-t-3xl border border-white/15 bg-slate-900/50 shadow-2xl shadow-black/40 backdrop-blur-sm">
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
                    className="text-xs font-semibold text-white transition-transform duration-150 hover:underline active:scale-95"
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
                videoTab.results.length > 0 ? (
                  <VideoResults videos={videoTab.results} />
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
