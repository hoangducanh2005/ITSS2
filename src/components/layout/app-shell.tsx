"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const navigation = [
  { href: "/", label: "Tổng quan" },
  { href: "/swap", label: "Đổi lớp" },
  { href: "/combo", label: "Lịch dự phòng", tour: "home-combo" },
  { href: "/wishes", label: "Mong muốn", tour: "wishes" },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <header className="border-b border-slate-200 bg-white" data-tour="onboarding-replay">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-4 py-4 sm:px-6 lg:px-8">
          <Link className="flex min-w-0 items-center gap-3" href="/" aria-label="Về trang tổng quan">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand font-bold text-white">CS</span>
            <span className="truncate text-sm font-semibold sm:text-base">Class Swap MVP</span>
          </Link>
          <nav aria-label="Điều hướng chính" className="flex items-center gap-1 overflow-x-auto text-sm">
            {navigation.map((item) => {
              const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  className={`whitespace-nowrap rounded-lg px-3 py-2 transition ${isActive ? "bg-blue-50 font-semibold text-brand" : "text-slate-600 hover:bg-slate-100"}`}
                  data-tour={item.tour}
                  href={item.href}
                  key={item.href}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}
