"use client";

import { useState } from "react";
import { CloseIcon, MicIcon, SearchIcon } from "./icons";

type Mode = "hum" | "lyrics";

type SearchOverlayProps = {
  onClose: () => void;
};

export function SearchOverlay({ onClose }: SearchOverlayProps) {
  const [mode, setMode] = useState<Mode>("hum");
  const [isListening, setIsListening] = useState(false);
  const [lyricsQuery, setLyricsQuery] = useState("");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="ปิดหน้าต่างค้นหา"
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
      />

      <div className="relative z-10 flex w-full max-w-lg flex-col items-center gap-8 rounded-3xl border border-white/10 bg-slate-900/95 p-8 text-center shadow-2xl sm:p-10">
        <button
          type="button"
          aria-label="ปิด"
          onClick={onClose}
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-white/60 transition-colors hover:bg-white/10 hover:text-white"
        >
          <CloseIcon />
        </button>

        <header className="flex flex-col items-center gap-2">
          <h2 className="text-2xl font-bold text-white">ค้นหาเพลง</h2>
          <p className="max-w-sm text-sm text-white/60">
            ฮัมทำนอง ร้องเพลง หรือพิมพ์เนื้อเพลงที่พอจำได้
            ให้ SingFinder ช่วยตามหาเพลงนั้นให้คุณ
          </p>
        </header>

        <div className="flex rounded-full border border-white/10 bg-white/5 p-1">
          <button
            type="button"
            onClick={() => setMode("hum")}
            aria-pressed={mode === "hum"}
            className={`rounded-full px-5 py-2 text-sm font-medium transition-colors ${
              mode === "hum"
                ? "bg-white text-slate-900"
                : "text-white/70 hover:text-white"
            }`}
          >
            ฮัม/ร้องเพลง
          </button>
          <button
            type="button"
            onClick={() => setMode("lyrics")}
            aria-pressed={mode === "lyrics"}
            className={`rounded-full px-5 py-2 text-sm font-medium transition-colors ${
              mode === "lyrics"
                ? "bg-white text-slate-900"
                : "text-white/70 hover:text-white"
            }`}
          >
            ค้นหาจากเนื้อเพลง
          </button>
        </div>

        {mode === "hum" ? (
          <div className="flex flex-col items-center gap-5">
            <div className="relative flex h-32 w-32 items-center justify-center">
              {isListening && (
                <>
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-500/40" />
                  <span className="absolute inline-flex h-24 w-24 animate-pulse rounded-full bg-cyan-500/20" />
                </>
              )}
              <button
                type="button"
                onClick={() => setIsListening((value) => !value)}
                aria-pressed={isListening}
                className={`relative flex h-24 w-24 items-center justify-center rounded-full text-white shadow-lg transition-transform active:scale-95 ${
                  isListening
                    ? "bg-gradient-to-br from-rose-500 to-orange-500"
                    : "bg-gradient-to-br from-cyan-400 to-blue-600"
                }`}
              >
                <MicIcon />
              </button>
            </div>
            <p className="text-sm text-white/70">
              {isListening
                ? "กำลังฟัง... แตะเพื่อหยุด"
                : "แตะไมโครโฟนแล้วฮัมหรือร้องเพลงที่คุณนึกถึง"}
            </p>
          </div>
        ) : (
          <div className="flex w-full flex-col items-center gap-4">
            <div className="flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-black/30 px-4 py-3">
              <SearchIcon className="h-5 w-5 shrink-0 text-white/40" />
              <input
                type="text"
                value={lyricsQuery}
                onChange={(event) => setLyricsQuery(event.target.value)}
                placeholder="พิมพ์เนื้อเพลงที่พอจำได้..."
                className="w-full bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none"
              />
            </div>
            <button
              type="button"
              disabled={!lyricsQuery.trim()}
              className="w-full rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-600 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              ค้นหาเพลง
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
