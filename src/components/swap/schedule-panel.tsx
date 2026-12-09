"use client";

import { useState } from "react";
import type { MatchView } from "@/lib/contracts/match";
import { canSchedule } from "@/components/swap/status";

function toVietnamIso(localValue: string) {
  return `${localValue.length === 16 ? `${localValue}:00` : localValue}+07:00`;
}

function toVietnamLocalInputValue(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}`;
}

function formatVietnamTime(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date(value));
}

export function SchedulePanel({ match, saving, onSchedule }: { match: MatchView; saving: boolean; onSchedule: (scheduledAt: string) => Promise<void> }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (match.status === "SCHEDULED" && match.scheduledAt) {
    return (
      <section className="rounded-2xl border border-blue-200 bg-blue-50 p-5" aria-label="Giờ đã chốt">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-800">Giờ đã chốt</p>
        <p className="mt-2 text-lg font-semibold text-blue-950">{formatVietnamTime(match.scheduledAt)}</p>
        <div className="mt-4 space-y-2 text-sm leading-6 text-blue-950">
          <p><strong>Hướng dẫn QLĐT:</strong> đúng giờ đã hẹn, người A hủy lớp trên QLĐT, sau đó người B đăng ký ngay.</p>
          <p>Đây chỉ là giờ hai bên phối hợp; hệ thống không tự hủy hoặc đăng ký lớp.</p>
        </div>
      </section>
    );
  }

  if (!canSchedule(match)) return null;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!value) {
      setError("Hãy chọn thời gian trao đổi.");
      return;
    }
    const scheduledAt = toVietnamIso(value);
    if (new Date(scheduledAt).getTime() <= Date.now()) {
      setError("Thời gian chốt phải nằm trong tương lai.");
      return;
    }
    setError(null);
    await onSchedule(scheduledAt);
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">Hai bên đã đồng ý</p>
      <h2 className="mt-2 text-xl font-semibold">Chọn giờ phối hợp đổi lớp</h2>
      <form className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end" onSubmit={submit}>
        <div className="flex-1">
          <label className="text-sm font-semibold" htmlFor="schedule-time">Thời gian Việt Nam</label>
          <input className="mt-2 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" id="schedule-time" min={toVietnamLocalInputValue(new Date())} onChange={(event) => setValue(event.target.value)} type="datetime-local" value={value} />
        </div>
        <button className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50" disabled={saving} type="submit">{saving ? "Đang chốt..." : "Chốt giờ"}</button>
      </form>
      {error ? <p className="mt-3 text-sm text-red-700" role="alert">{error}</p> : null}
    </section>
  );
}
