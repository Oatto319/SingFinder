"use client";

import { useState } from "react";
import { CloseIcon, LogoMark, MenuIcon, SearchIcon } from "./icons";

const NAV_LINKS = [
  { label: "ดาวน์โหลดแอป", href: "#" },
  { label: "คอนเสิร์ต", href: "#" },
  { label: "ชาร์ตเพลง", href: "#" },
  { label: "คลื่นวิทยุ", href: "#" },
  { label: "แนะนำใหม่ '26", href: "#" },
];

type NavBarProps = {
  onSearchClick: () => void;
};

export function NavBar({ onSearchClick }: NavBarProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <>
      <header className="relative z-20 w-full">
        <div className="flex w-full items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8">
          <a
            href="#"
            className="flex items-center gap-2.5 transition-transform duration-150 active:scale-95"
          >
            <LogoMark />
            <span className="text-lg font-bold tracking-tight text-white">
              SingFinder
            </span>
          </a>

          <nav className="hidden items-center gap-8 lg:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="group relative text-sm font-medium text-white/80 transition-colors hover:text-white"
              >
                {link.label}
                <span className="absolute -bottom-1 left-0 h-px w-0 bg-white transition-all duration-200 group-hover:w-full" />
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="ค้นหาเพลง"
              onClick={onSearchClick}
              className="hidden h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white transition-all duration-150 hover:scale-110 hover:bg-white/10 active:scale-90 sm:flex"
            >
              <SearchIcon className="h-4 w-4" />
            </button>
            <a
              href="#"
              className="hidden rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 transition-all duration-150 hover:scale-105 hover:opacity-90 active:scale-95 sm:block"
            >
              เข้าสู่ระบบ
            </a>
            <button
              type="button"
              aria-label={isMenuOpen ? "ปิดเมนู" : "เปิดเมนู"}
              aria-expanded={isMenuOpen}
              onClick={() => setIsMenuOpen((value) => !value)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white transition-all duration-150 hover:bg-white/10 active:scale-90 lg:hidden"
            >
              {isMenuOpen ? <CloseIcon className="h-5 w-5" /> : <MenuIcon />}
            </button>
          </div>
        </div>
      </header>

      {isMenuOpen && (
        <div className="fixed inset-0 z-[60] flex animate-fade-in flex-col bg-slate-950 lg:hidden">
          <div className="flex w-full animate-slide-down items-center justify-between gap-4 px-4 py-5 sm:px-6">
            <a href="#" className="flex items-center gap-2.5">
              <LogoMark />
              <span className="text-lg font-bold tracking-tight text-white">
                SingFinder
              </span>
            </a>
            <button
              type="button"
              aria-label="ปิดเมนู"
              onClick={() => setIsMenuOpen(false)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white transition-all duration-150 hover:bg-white/10 active:scale-90"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
          </div>

          <nav className="flex flex-1 animate-slide-up flex-col items-center justify-center gap-8 px-6">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setIsMenuOpen(false)}
                className="text-2xl font-semibold text-white/90 transition-all duration-150 hover:scale-105 hover:text-white active:scale-95"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="animate-slide-up px-6 pb-10">
            <a
              href="#"
              className="block w-full rounded-full bg-white px-4 py-3.5 text-center text-base font-semibold text-slate-900 transition-transform duration-150 active:scale-95"
            >
              เข้าสู่ระบบ
            </a>
          </div>
        </div>
      )}
    </>
  );
}
