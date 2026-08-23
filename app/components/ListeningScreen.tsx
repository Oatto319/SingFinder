"use client";

import { LogoMark, MicIcon } from "./icons";

type ListeningScreenProps = {
  onCancel: () => void;
};

export function ListeningScreen({ onCancel }: ListeningScreenProps) {
  return (
    <div className="fixed inset-0 z-[60] flex animate-fade-in flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-sky-300 via-blue-500 to-blue-600 px-6 py-8 sm:py-12">
      <div className="flex w-full items-center gap-2.5 self-start">
        <LogoMark className="h-9 w-9" />
        <span className="text-lg font-extrabold tracking-tight text-white sm:text-xl">
          SINGFINDER
        </span>
      </div>

      <div className="flex animate-scale-in flex-col items-center gap-6">
        <div className="relative flex h-52 w-52 items-center justify-center sm:h-64 sm:w-64">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/15" />
          <span className="absolute inline-flex h-[85%] w-[85%] animate-pulse rounded-full bg-white/20" />
          <span className="absolute inline-flex h-2/3 w-2/3 rounded-full bg-white/25" />
          <div className="relative flex h-28 w-28 items-center justify-center rounded-full bg-white/30 sm:h-32 sm:w-32">
            <MicIcon className="h-12 w-12 text-white" />
          </div>
        </div>

        <div className="text-center">
          <p className="text-2xl font-bold text-white sm:text-3xl">
            กำลังฟัง
          </p>
          <p className="mt-1 text-sm text-white/80 sm:text-base">
            กรุณาอย่ารีเฟรชหรือปิดหน้านี้
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onCancel}
        className="animate-slide-up rounded-full bg-white px-10 py-3 text-sm font-bold text-blue-600 shadow-lg transition-all duration-150 hover:scale-105 hover:opacity-90 active:scale-95 sm:text-base"
      >
        ยกเลิก
      </button>
    </div>
  );
}
