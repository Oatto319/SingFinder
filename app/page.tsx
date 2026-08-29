"use client";

import { useCallback, useState } from "react";
import { NavBar } from "./components/NavBar";
import { SongCarousel, type FeaturedSong } from "./components/SongCarousel";
import { SearchDropdown } from "./components/SearchDropdown";
import { ListeningScreen } from "./components/ListeningScreen";
import { CloseIcon, MicIcon } from "./components/icons";

const DEFAULT_ACCENT: [number, number, number] = [29, 165, 46];

export default function Home() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [showTooltip, setShowTooltip] = useState(true);
  const [accent, setAccent] = useState<[number, number, number]>(DEFAULT_ACCENT);

  const handleActiveSongChange = useCallback((song: FeaturedSong) => {
    setAccent(song.accent);
  }, []);

  return (
    <div className="relative flex min-h-screen flex-1 flex-col overflow-hidden bg-[#0a1a2f]">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_10%,rgba(var(--bg-accent-r),var(--bg-accent-g),var(--bg-accent-b),0.55),transparent_62%),radial-gradient(circle_at_85%_65%,rgba(var(--bg-accent-r),var(--bg-accent-g),var(--bg-accent-b),0.35),transparent_55%),linear-gradient(135deg,#0a1a2f,#13293f_45%,#1c3a52)]"
        style={
          {
            transitionProperty: "--bg-accent-r, --bg-accent-g, --bg-accent-b",
            transitionDuration: "900ms",
            transitionTimingFunction: "ease",
            "--bg-accent-r": accent[0],
            "--bg-accent-g": accent[1],
            "--bg-accent-b": accent[2],
          } as React.CSSProperties
        }
      />

      <div className="relative flex flex-1 flex-col">
        <NavBar onSearchClick={() => setIsSearchOpen(true)} />

        <main className="flex w-full flex-1 flex-col items-center gap-12 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:px-12 lg:py-16 xl:px-20">
          <div className="flex max-w-lg flex-col items-center gap-4 text-center lg:items-start lg:text-left">
            <span className="text-xs font-bold uppercase tracking-[0.3em] text-cyan-300/80">
              อัปเดตทุกสัปดาห์
            </span>
            <h1 className="text-4xl font-extrabold leading-tight text-white sm:text-5xl">
              เพลงที่คนกำลังค้นหากับ SingFinder ตอนนี้
            </h1>
            <p className="max-w-md text-base leading-relaxed text-white/60">
              ฮัมทำนอง ร้องเพลง หรือพิมพ์เนื้อเพลงที่พอจำได้ แล้วให้เราช่วยตามหาเพลงที่ใช่ให้คุณ
            </p>
          </div>

          <div className="w-full lg:w-auto">
            <SongCarousel onActiveSongChange={handleActiveSongChange} />
          </div>
        </main>
      </div>

      <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-3">
        {showTooltip && (
          <div className="relative max-w-[220px] animate-slide-up rounded-2xl bg-white px-4 py-3 text-left text-slate-900 shadow-xl">
            <button
              type="button"
              aria-label="ปิดคำแนะนำ"
              onClick={() => setShowTooltip(false)}
              className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full text-slate-400 transition-all duration-150 hover:bg-slate-100 hover:text-slate-600 active:scale-90"
            >
              <CloseIcon className="h-3.5 w-3.5" />
            </button>
            <p className="pr-4 text-sm font-semibold">แตะเพื่อค้นหาเพลง</p>
            <p className="mt-1 text-xs leading-snug text-slate-500">
              ระบุเพลงจากเสียงร้องหรือเนื้อเพลงรอบตัวคุณ
            </p>
          </div>
        )}
        <div className="relative flex items-center justify-center">
          <span className="absolute inline-flex h-16 w-16 animate-breathe rounded-full bg-cyan-400" />
          <button
            type="button"
            aria-label="ฮัมเพลงเพื่อค้นหา"
            onClick={() => setIsListening(true)}
            className="relative flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 text-white shadow-2xl transition-transform duration-150 hover:scale-110 active:scale-95"
          >
            <MicIcon className="h-7 w-7" />
          </button>
        </div>
      </div>

      {isSearchOpen && (
        <SearchDropdown onClose={() => setIsSearchOpen(false)} />
      )}

      {isListening && (
        <ListeningScreen onCancel={() => setIsListening(false)} />
      )}
    </div>
  );
}
