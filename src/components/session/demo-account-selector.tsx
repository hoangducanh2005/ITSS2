"use client";

import { useEffect, useState } from "react";
import { userFacingApiMessage } from "@/lib/api-client/http";
import { clearSession, createDemoSession, getSession } from "@/lib/api-client/session";
import type { DemoUserId, SessionView } from "@/lib/contracts/session";

const accounts: Array<{ id: DemoUserId; label: string }> = [
  { id: "demo-a", label: "Người dùng A" },
  { id: "demo-b", label: "Người dùng B" },
  { id: "demo-outsider", label: "Người ngoài match" },
];

export function DemoAccountSelector() {
  const [session, setSession] = useState<SessionView | null>(null);
  const [selectedUser, setSelectedUser] = useState<DemoUserId>("demo-a");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    setLoading(true);
    setError(null);
    try {
      setSession(await getSession());
    } catch {
      setError("Không thể tải phiên hiện tại. Hãy thử lại sau.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void refresh(); }, []);

  async function signIn() {
    setSaving(true);
    setError(null);
    try {
      setSession(await createDemoSession(selectedUser));
    } catch (cause) {
      setError(userFacingApiMessage(cause, "Không thể chọn tài khoản demo. Máy chủ có thể chưa bật DEMO_MODE."));
    } finally {
      setSaving(false);
    }
  }

  async function signOut() {
    setSaving(true);
    setError(null);
    try {
      await clearSession();
      setSession(null);
    } catch (cause) {
      setError(userFacingApiMessage(cause, "Không thể đăng xuất phiên hiện tại."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card" aria-label="Tài khoản demo">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">Phiên hiện tại</p>
          <p className="mt-1 text-sm font-semibold">{loading ? "Đang kiểm tra..." : session ? session.user.displayName : "Chưa đăng nhập"}</p>
        </div>
        {!session ? (
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="sr-only" htmlFor="demo-account">Chọn tài khoản demo</label>
            <select className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" disabled={saving} id="demo-account" onChange={(event) => setSelectedUser(event.target.value as DemoUserId)} value={selectedUser}>
              {accounts.map((account) => <option key={account.id} value={account.id}>{account.label}</option>)}
            </select>
            <button className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50" disabled={saving || loading} onClick={() => void signIn()} type="button">{saving ? "Đang chọn..." : "Chọn tài khoản"}</button>
          </div>
        ) : (
          <button className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50" disabled={saving} onClick={() => void signOut()} type="button">Đăng xuất</button>
        )}
      </div>
      {error ? <p className="mt-3 text-sm text-red-700" role="alert">{error}</p> : null}
    </section>
  );
}
