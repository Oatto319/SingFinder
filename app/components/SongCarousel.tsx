"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ShareIcon, SoundWaveIcon } from "./icons";

export type FeaturedSong = {
  title: string;
  artist: string;
  plays: string;
  gradient: string;
  accent: [number, number, number];
  cover?: string;
};

const FEATURED_SONGS: FeaturedSong[] = [
  {
    title: "ดาว",
    artist: "PAUSE",
    plays: "139,822",
    gradient: "from-sky-200 via-cyan-100 to-blue-50",
    accent: [56, 189, 248],
    cover: "/img/star.jpg",
  },
  {
    title: "Not Like Us",
    artist: "Kendrick Lamar",
    plays: "98,210",
    gradient: "from-rose-200 via-pink-100 to-amber-50",
    accent: [251, 113, 133],
    cover: "/img/not.jpg",
  },
  {
    title: "ฟ้าร้อง",
    artist: "SOYBAD",
    plays: "76,504",
    gradient: "from-violet-200 via-indigo-100 to-slate-50",
    accent: [167, 139, 250],
    cover: "/img/soy.jpg",
  },
  {
    title: "All the Stars",
    artist: "Kendrick Lamar",
    plays: "64,930",
    gradient: "from-emerald-200 via-teal-100 to-cyan-50",
    accent: [52, 211, 153],
    cover: "/img/all.jpg",
  },
  {
    title: "สรัล",
    artist: "SARAN",
    plays: "51,118",
    gradient: "from-orange-200 via-amber-100 to-yellow-50",
    accent: [251, 146, 60],
    cover: "/img/saran.jpg",
  },
];

const AUTO_SLIDE_MS = 4000;

function getShortestOffset(index: number, activeIndex: number, total: number) {
  let diff = index - activeIndex;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
}

type SongCardProps = {
  song: FeaturedSong;
  offset: number;
  onSelect: () => void;
};

function SongCard({ song, offset, onSelect }: SongCardProps) {
  const isActive = offset === 0;
  const isVisible = Math.abs(offset) <= 1;

  return (
    <div
      role={isActive ? undefined : "button"}
      tabIndex={isActive ? undefined : isVisible ? 0 : -1}
      aria-hidden={!isVisible}
      aria-current={isActive}
      aria-label={
        isActive ? `กำลังแสดงเพลง ${song.title}` : `ไปที่เพลง ${song.title}`
      }
      onClick={isActive ? undefined : onSelect}
      onKeyDown={
        isActive
          ? undefined
          : (event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onSelect();
              }
            }
      }
      style={{
        transform: `translateX(-50%) translateX(calc(var(--slot-offset) * ${offset})) translateY(${isActive ? 0 : 64}px) scale(${isActive ? 1 : 0.72}) rotate(${
          isActive ? 0 : offset < 0 ? -8 : 8
        }deg)`,
        opacity: isVisible ? (isActive ? 1 : 0.55) : 0,
        zIndex: 20 - Math.abs(offset),
      }}
      className={`absolute left-1/2 top-0 flex w-72 flex-col overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br ${song.gradient} transition-[transform,opacity,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:w-80 ${
        isActive
          ? "shadow-2xl md:w-[420px] 2xl:w-[480px]"
          : "cursor-pointer shadow-none hover:opacity-80"
      }`}
    >
      <div className="relative aspect-square w-full">
        {song.cover ? (
          <Image
            src={song.cover}
            alt={`ปกเพลง ${song.title}`}
            fill
            sizes="(min-width: 1536px) 480px, (min-width: 768px) 420px, 320px"
            className="object-cover"
            priority={isActive}
          />
        ) : (
          <div className="flex h-full items-end justify-end p-6">
            <SoundWaveIcon className="h-14 w-14 text-slate-900/20" />
          </div>
        )}
      </div>
      <div className="bg-slate-900/70 px-5 py-4 text-left backdrop-blur-sm">
        <p className="truncate text-lg font-semibold text-white">
          {song.title}
        </p>
        <p className="truncate text-sm text-white/60">{song.artist}</p>
        {isActive && (
          <div className="mt-3 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-sm text-white/50">
              <SoundWaveIcon className="h-4 w-4" />
              {song.plays}
            </span>
            <button
              type="button"
              aria-label="แชร์เพลงนี้"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition-all duration-150 hover:scale-110 hover:bg-white/20 active:scale-90"
            >
              <ShareIcon className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

type SongCarouselProps = {
  onActiveSongChange?: (song: FeaturedSong) => void;
};

export function SongCarousel({ onActiveSongChange }: SongCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const total = FEATURED_SONGS.length;

  useEffect(() => {
    const timer = setTimeout(() => {
      setActiveIndex((current) => (current + 1) % total);
    }, AUTO_SLIDE_MS);
    return () => clearTimeout(timer);
  }, [activeIndex, total]);

  useEffect(() => {
    onActiveSongChange?.(FEATURED_SONGS[activeIndex]);
  }, [activeIndex, onActiveSongChange]);

  return (
    <div className="flex w-full flex-col items-center gap-8">
      <div className="text-center">
        <p className="text-2xl font-bold text-white sm:text-3xl">
          กำลังมาแรง
        </p>
        <p className="text-base text-white/60">เพลงใหม่ที่มาแรงเร็ว</p>
      </div>

      <div className="relative h-[420px] w-full [--slot-offset:150px] sm:h-[460px] sm:[--slot-offset:190px] md:h-[600px] md:[--slot-offset:260px] lg:w-[420px] lg:[--slot-offset:300px] 2xl:w-[1020px] 2xl:h-[660px] 2xl:[--slot-offset:320px]">
        {FEATURED_SONGS.map((song, index) => (
          <SongCard
            key={song.title}
            song={song}
            offset={getShortestOffset(index, activeIndex, total)}
            onSelect={() => setActiveIndex(index)}
          />
        ))}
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
