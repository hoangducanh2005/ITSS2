"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiClientError, userFacingApiMessage } from "@/lib/api-client/http";
import { getSession } from "@/lib/api-client/session";
import { listSwaps } from "@/lib/api-client/swaps";
import type { MatchView } from "@/lib/contracts/match";
import type { SessionView } from "@/lib/contracts/session";
import { MatchCard } from "@/components/swap/match-card";

export function SwapWorkspace() {
  const [session, setSession] = useState<SessionView | null>(null);
  const [matches, setMatches] = useState<MatchView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const currentSession = await getSession();
      setSession(currentSession);
      if (!currentSession) {
        setMatches([]);
        return;
      }
      setMatches((await listSwaps()).data);
    } catch (cause) {
      if (cause instanceof ApiClientError && cause.status === 401) setError("Phiên đăng nhập đã hết hạn. Hãy chọn lại tài khoản demo.");
      else setError(userFacingApiMessage(cause, "Không thể tải danh sách match. Hãy thử lại."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">Sau đăng ký</p>
        <h1 className="mt-2 text-3xl font-bold">Đổi lớp</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">Danh sách được lọc theo session server; tài khoản ngoài match không thấy dữ liệu hoặc thao tác của match.</p>
      </header>
      {loading ? <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-600" role="status">Đang tải match...</div> : null}
      {!loading && error ? <section className="rounded-2xl border border-red-200 bg-red-50 p-6" role="alert"><p className="text-sm text-red-900">{error}</p><button className="mt-4 rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-900 hover:bg-red-100" onClick={() => void load()} type="button">Thử lại</button></section> : null}
      {!loading && !error && !session ? <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-card"><h2 className="text-xl font-semibold">Cần chọn tài khoản</h2><p className="mt-2 text-sm leading-6 text-slate-600">Quay về trang tổng quan để chọn một tài khoản demo, sau đó mở lại luồng đổi lớp.</p></section> : null}
      {!loading && !error && session && matches.length === 0 ? <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-card"><h2 className="text-xl font-semibold">Chưa có match</h2><p className="mt-2 text-sm leading-6 text-slate-600">Không có match nào được server cấp cho tài khoản này.</p></section> : null}
      {!loading && !error && matches.length > 0 ? <div className="grid gap-5">{matches.map((match) => <MatchCard key={match.matchId} match={match} />)}</div> : null}
    </div>
  );
}
