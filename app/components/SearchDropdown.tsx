"use client";

import { useMemo, useState } from "react";
import { SearchIcon } from "./icons";

type RecentSong = {
  title: string;
  artist: string;
  gradient: string;
};

const INITIAL_RECENT_SONGS: RecentSong[] = [
  {
    title: "ฝนที่เธอไม่เคยเห็น",
    artist: "คลื่นใจ, พลอยฟ้า",
    gradient: "from-sky-300 to-blue-500",
  },
  {
    title: "ทางที่เราไม่ได้เดิน",
    artist: "ห้องแสงจันทร์",
    gradient: "from-rose-300 to-pink-500",
  },
  {
    title: "คืนที่ดาวเต็มฟ้า",
    artist: "แสงไฟข้างทาง",
    gradient: "from-emerald-300 to-teal-500",
  },
];

type SearchDropdownProps = {
  onClose: () => void;
};

export function SearchDropdown({ onClose }: SearchDropdownProps) {
  const [query, setQuery] = useState("");
  const [recentSongs, setRecentSongs] = useState(INITIAL_RECENT_SONGS);

  const visibleSongs = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return recentSongs;
    return recentSongs.filter(
      (song) =>
        song.title.toLowerCase().includes(trimmed) ||
        song.artist.toLowerCase().includes(trimmed),
    );
  }, [query, recentSongs]);

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="ปิดการค้นหา"
        onClick={onClose}
        className="absolute inset-0 animate-fade-in bg-slate-950/60 backdrop-blur-sm"
      />

      <div className="relative z-10 mx-auto w-full max-w-xl animate-slide-down px-4 pt-24 sm:pt-28">
        <div className="flex items-center gap-3 rounded-full border border-white/50 bg-gradient-to-b from-white/80 via-white/65 to-white/55 px-5 py-4 shadow-[0_8px_32px_rgba(0,0,0,0.3)] ring-1 ring-inset ring-white/40 backdrop-blur-2xl backdrop-saturate-150 transition-shadow duration-150 focus-within:ring-2 focus-within:ring-cyan-400/70">
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="ค้นหาเพลง..."
            className="w-full bg-transparent text-base text-slate-900 placeholder:text-slate-500 focus:outline-none"
          />
          <SearchIcon className="h-5 w-5 shrink-0 text-slate-500" />
        </div>

        <div className="mt-3 overflow-hidden rounded-3xl border border-white/50 bg-gradient-to-b from-white/80 via-white/65 to-white/55 shadow-[0_8px_32px_rgba(0,0,0,0.3)] ring-1 ring-inset ring-white/40 backdrop-blur-2xl backdrop-saturate-150">
          <div className="flex items-center justify-between px-5 py-3">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
              เพลงล่าสุด
            </p>
            {recentSongs.length > 0 && (
              <button
                type="button"
                onClick={() => setRecentSongs([])}
                className="text-xs font-semibold text-blue-700 transition-transform duration-150 hover:underline active:scale-95"
              >
                ล้าง
              </button>
            )}
          </div>

          {visibleSongs.length > 0 ? (
            <ul>
              {visibleSongs.map((song) => (
                <li key={song.title} className="border-t border-white/40">
                  <button
                    type="button"
                    className="group flex w-full items-center gap-3 px-5 py-3 text-left transition-colors duration-150 hover:bg-white/40 active:bg-white/60"
                  >
                    <div
                      className={`h-10 w-10 shrink-0 rounded-lg bg-gradient-to-br ${song.gradient} shadow-sm transition-transform duration-150 group-hover:scale-105`}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {song.title}
                      </p>
                      <p className="truncate text-xs text-slate-600">
                        {song.artist}
                      </p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="animate-fade-in border-t border-white/40 px-5 py-6 text-center text-sm text-slate-500">
              ไม่พบเพลงที่ค้นหา
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
