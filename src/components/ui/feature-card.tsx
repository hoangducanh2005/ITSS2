import Link from "next/link";
import type { ReactNode } from "react";

export function FeatureCard({
  eyebrow,
  title,
  description,
  href,
  children,
  tour,
}: {
  eyebrow: string;
  title: string;
  description: string;
  href: string;
  children: ReactNode;
  tour?: string;
}) {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-card" data-tour={tour}>
      <div className="mb-5 flex size-11 items-center justify-center rounded-xl bg-slate-100 text-xl" aria-hidden="true">
        {children}
      </div>
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">{eyebrow}</p>
      <h2 className="mt-2 text-xl font-semibold">{title}</h2>
      <p className="mt-3 flex-1 text-sm leading-6 text-slate-600">{description}</p>
      <Link className="mt-6 inline-flex w-fit items-center rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700" href={href}>
        Mở tính năng <span aria-hidden="true" className="ml-2">→</span>
      </Link>
    </article>
  );
}
