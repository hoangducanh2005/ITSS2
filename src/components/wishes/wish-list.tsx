"use client";

import { useEffect, useState, type FormEvent } from "react";
import { z } from "zod";
import { readLocal, writeLocal } from "@/lib/browser-storage";

const STORAGE_KEY = "class-swap:wishes:v1";
const wishesSchema = z.array(z.string().min(1));

export function WishList() {
  const [wishes, setWishes] = useState<string[] | null>(null);
  const [classCode, setClassCode] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [storageUnavailable, setStorageUnavailable] = useState(false);

  useEffect(() => {
    const saved = readLocal(STORAGE_KEY);
    setStorageUnavailable(saved === undefined);
    try {
      setWishes(saved ? wishesSchema.parse(JSON.parse(saved)) : []);
    } catch {
      setWishes([]);
      setError("Danh sách mong muốn đã lưu không đọc được.");
    }
  }, []);

  function save(next: string[], message: string) {
    setWishes(next);
    setStorageUnavailable(!writeLocal(STORAGE_KEY, JSON.stringify(next)));
    setError("");
    setNotice(message);
  }

  function addWish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!wishes) return;
    setNotice("");
    const code = classCode.trim();
    if (!code || wishes.includes(code)) {
      setError(code ? "Mã lớp này đã có trong danh sách." : "Hãy nhập mã lớp mong muốn.");
      return;
    }
    save([...wishes, code], `Đã ghi mong muốn ${code}.`);
    setClassCode("");
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Mong muốn đổi lớp</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">Ghi lại các mã lớp bạn đang tìm để tiện theo dõi trên trình duyệt này.</p>
      </header>
      <form className="flex flex-wrap items-end gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-card" onSubmit={addWish}>
        <label className="min-w-0 flex-1 text-sm font-semibold" htmlFor="wish-class-code">Mã lớp mong muốn
          <input className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-blue-100" disabled={wishes === null} id="wish-class-code" onChange={(event) => setClassCode(event.target.value)} required value={classCode} />
        </label>
        <button className="rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50" disabled={wishes === null} type="submit">Thêm mong muốn</button>
      </form>
      {error ? <p className="rounded-lg bg-red-50 p-3 text-sm text-red-900" role="alert">{error}</p> : null}
      {notice ? <p className="break-words text-sm text-emerald-900" role="status">{notice}</p> : null}
      {storageUnavailable ? <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900" role="status">Trình duyệt đang chặn lưu mong muốn. Thay đổi chỉ có trong trang hiện tại.</p> : null}
      <section className="space-y-3" aria-labelledby="wish-list-title">
        <h2 className="text-lg font-semibold" id="wish-list-title">Lớp đang theo dõi</h2>
        {wishes === null ? <p className="text-sm text-slate-600" role="status">Đang tải…</p> : null}
        {wishes?.length === 0 ? <p className="text-sm text-slate-600">Chưa có lớp mong muốn.</p> : null}
        {wishes?.length ? (
          <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white px-4">
            {wishes.map((code) => (
              <li className="flex items-center justify-between gap-3 py-3" key={code}>
                <span className="min-w-0 break-all text-sm font-semibold">{code}</span>
                <button aria-label={`Xóa mong muốn ${code}`} className="shrink-0 rounded-lg px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50" onClick={() => save(wishes.filter((item) => item !== code), `Đã xóa mong muốn ${code}.`)} type="button">Xóa</button>
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </div>
  );
}
