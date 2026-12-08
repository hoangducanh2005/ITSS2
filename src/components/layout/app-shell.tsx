"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { OnboardingGuide } from "@/components/onboarding/onboarding-guide";

const navigation = [
  { href: "/", label: "Tổng quan" },
  { href: "/swap", label: "Đổi lớp" },
  { href: "/combo", label: "Lịch dự phòng" },
  { href: "/wishes", label: "Mong muốn", tour: "wishes" },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-2 px-4 py-3 sm:px-6 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:gap-x-6 lg:px-8">
          <Link className="col-start-1 row-start-1 flex min-w-0 items-center gap-2 sm:gap-3" href="/" aria-label="Về trang tổng quan">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand font-bold text-white sm:size-10">CS</span>
            <span className="truncate text-sm font-semibold sm:text-base">Class Swap MVP</span>
          </Link>
          <nav aria-label="Điều hướng chính" className="col-span-2 col-start-1 row-start-2 flex flex-wrap items-center gap-1 text-sm lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:justify-self-center">
            {navigation.map((item) => {
              const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  className={`whitespace-nowrap rounded-lg px-3 py-2 transition ${isActive ? "bg-blue-50 font-semibold text-brand" : "text-slate-600 hover:bg-slate-100"}`}
                  aria-current={isActive ? "page" : undefined}
                  data-tour={item.tour}
                  href={item.href}
                  key={item.href}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <OnboardingGuide />
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}
