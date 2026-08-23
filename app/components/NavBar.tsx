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

export function NavBar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="relative z-20 w-full">
      <div className="flex w-full items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8">
        <a href="#" className="flex items-center gap-2.5">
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
              className="text-sm font-medium text-white/80 transition-colors hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="ค้นหา"
            className="hidden h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:bg-white/10 sm:flex"
          >
            <SearchIcon className="h-4 w-4" />
          </button>
          <a
            href="#"
            className="hidden rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 transition-opacity hover:opacity-90 sm:block"
          >
            เข้าสู่ระบบ
          </a>
          <button
            type="button"
            aria-label={isMenuOpen ? "ปิดเมนู" : "เปิดเมนู"}
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen((value) => !value)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:bg-white/10 lg:hidden"
          >
            {isMenuOpen ? <CloseIcon className="h-5 w-5" /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <div className="border-t border-white/10 bg-slate-950/95 backdrop-blur lg:hidden">
          <nav className="flex w-full flex-col gap-1 px-4 py-3 sm:px-6">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#"
              className="mt-2 rounded-full bg-white px-4 py-2.5 text-center text-sm font-semibold text-slate-900 sm:hidden"
            >
              เข้าสู่ระบบ
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
