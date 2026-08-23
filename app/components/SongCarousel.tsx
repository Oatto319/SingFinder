"use client";

import { useState } from "react";
import { ShareIcon, SoundWaveIcon } from "./icons";

type FeaturedSong = {
  title: string;
  artist: string;
  plays: string;
  gradient: string;
};

const FEATURED_SONGS: FeaturedSong[] = [
  {
    title: "ฝนที่เธอไม่เคยเห็น",
    artist: "คลื่นใจ, พลอยฟ้า",
    plays: "139,822",
    gradient: "from-sky-200 via-cyan-100 to-blue-50",
  },
  {
    title: "ทางที่เราไม่ได้เดิน",
    artist: "ห้องแสงจันทร์",
    plays: "98,210",
    gradient: "from-rose-200 via-pink-100 to-amber-50",
  },
  {
    title: "เพลงรักในฤดูฝน",
    artist: "นครไกล x มีนา",
    plays: "76,504",
    gradient: "from-violet-200 via-indigo-100 to-slate-50",
  },
  {
    title: "คืนที่ดาวเต็มฟ้า",
    artist: "แสงไฟข้างทาง",
    plays: "64,930",
    gradient: "from-emerald-200 via-teal-100 to-cyan-50",
  },
  {
    title: "ไม่ใช่แค่เพื่อน",
    artist: "ปลายฝน",
    plays: "51,118",
    gradient: "from-orange-200 via-amber-100 to-yellow-50",
  },
];

export function SongCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = FEATURED_SONGS[activeIndex];

  return (
    <div className="flex w-full flex-col items-center gap-8">
      <div className="relative flex w-full items-center justify-center gap-4 py-6 sm:gap-6">
        <div
          aria-hidden
          className="hidden w-52 shrink-0 -rotate-6 flex-col gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 opacity-60 shadow-xl backdrop-blur-sm [transform:perspective(900px)_rotateY(18deg)] 2xl:flex"
        >
          <div className="grid grid-cols-2 gap-2">
            <div className="aspect-square rounded-lg bg-gradient-to-br from-fuchsia-300 to-purple-200" />
            <div className="aspect-square rounded-lg bg-gradient-to-br from-amber-200 to-orange-300" />
            <div className="aspect-square rounded-lg bg-gradient-to-br from-cyan-200 to-blue-300" />
            <div className="aspect-square rounded-lg bg-gradient-to-br from-emerald-200 to-teal-300" />
          </div>
          <p className="text-sm font-semibold text-white">ค้นพบเพิ่มเติม</p>
          <p className="text-xs leading-snug text-white/60">
            เพลงและศิลปินที่กำลังมาแรงทั่วโลกสัปดาห์นี้
          </p>
        </div>

        <div className="flex w-full max-w-sm shrink-0 flex-col gap-4 sm:w-96">
          <div className="text-left">
            <p className="text-2xl font-bold text-white sm:text-3xl">
              กำลังมาแรง
            </p>
            <p className="text-base text-white/60">เพลงใหม่ที่มาแรงเร็ว</p>
          </div>
          <div
            key={active.title}
            className={`animate-scale-in overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br ${active.gradient} shadow-2xl transition-transform duration-300 hover:-translate-y-1 hover:shadow-cyan-500/20`}
          >
            <div className="flex aspect-square items-end justify-end p-6">
              <SoundWaveIcon className="h-14 w-14 text-slate-900/20" />
            </div>
            <div className="bg-slate-900/70 px-5 py-4 backdrop-blur-sm">
              <p className="truncate text-lg font-semibold text-white">
                {active.title}
              </p>
              <p className="truncate text-sm text-white/60">
                {active.artist}
              </p>
              <div className="mt-3 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-sm text-white/50">
                  <SoundWaveIcon className="h-4 w-4" />
                  {active.plays}
                </span>
                <button
                  type="button"
                  aria-label="แชร์เพลงนี้"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition-all duration-150 hover:scale-110 hover:bg-white/20 active:scale-90"
                >
                  <ShareIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div
          aria-hidden
          className="hidden w-52 shrink-0 rotate-6 flex-col gap-3 rounded-2xl border border-white/10 bg-gradient-to-br from-amber-300 to-yellow-200 p-4 opacity-50 shadow-xl [transform:perspective(900px)_rotateY(-18deg)] 2xl:flex"
        >
          <p className="text-sm font-semibold text-slate-900/70">
            ย้อนความหลัง
          </p>
          <p className="text-xs leading-snug text-slate-900/50">
            เพลงเก่าที่กลับมาฮิตอีกครั้ง
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {FEATURED_SONGS.map((song, index) => (
          <button
            key={song.title}
            type="button"
            aria-label={`ดูเพลง ${song.title}`}
            aria-current={index === activeIndex}
            onClick={() => setActiveIndex(index)}
            className={`h-1.5 rounded-full transition-all duration-150 active:scale-90 ${
              index === activeIndex
                ? "w-5 bg-white"
                : "w-1.5 bg-white/30 hover:scale-125 hover:bg-white/50"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
