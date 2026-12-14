"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ApiClientError, userFacingApiMessage } from "@/lib/api-client/http";
import { acceptSwap, getSwap, rejectSwap, scheduleSwap } from "@/lib/api-client/swaps";
import { actorStateCopy, canAccept, canReject, getActorState } from "@/components/swap/status";
import { SchedulePanel } from "@/components/swap/schedule-panel";
import type { MatchView } from "@/lib/contracts/match";

export function SwapDetail({ matchId }: { matchId: string }) {
  const [match, setMatch] = useState<MatchView | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setMatch((await getSwap(matchId)).data);
    } catch (cause) {
      if (cause instanceof ApiClientError && cause.status === 409) setError("Match vừa được cập nhật. Hãy tải lại để xem trạng thái mới nhất.");
      else setError("Không thể tải match hoặc bạn không có quyền truy cập match này.");
    } finally {
      setLoading(false);
    }
  }, [matchId]);

  useEffect(() => { void load(); }, [load]);

  async function mutate(action: () => Promise<{ data: MatchView }>) {
    setSaving(true);
    setError(null);
    try {
      setMatch((await action()).data);
    } catch (cause) {
      if (cause instanceof ApiClientError && (cause.status === 409 || cause.code === "INVALID_STATE")) {
        setError("Match vừa thay đổi hoặc thao tác không còn hợp lệ. Đang tải trạng thái mới nhất...");
        await load();
      } else setError(userFacingApiMessage(cause, "Thao tác chưa thành công. Trạng thái hiện tại không bị giả lập thành công."));
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-600" role="status">Đang tải match...</div>;
  if (error && !match) return <section className="rounded-2xl border border-red-200 bg-red-50 p-6" role="alert"><p className="text-sm text-red-900">{error}</p><button className="mt-4 rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-900 hover:bg-red-100" onClick={() => void load()} type="button">Thử lại</button></section>;
  if (!match) return null;

  const state = getActorState(match);
  const copy = actorStateCopy[state];
  const showContact = Boolean(match.contact && match.myConsent && match.otherConsent && match.status !== "REJECTED");

  return (
    <div className="space-y-6">
      <Link className="text-sm font-semibold text-brand hover:underline" href="/swap">← Quay lại danh sách đổi lớp</Link>
      <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">{match.matchId}</p><h1 className="mt-2 text-3xl font-bold">{match.courseCode} · {match.classCode}</h1></div>
          <span className={`rounded-full px-3 py-1 text-sm font-bold ${copy.tone}`}>{copy.label}</span>
        </div>
        <div className="mt-5 grid gap-3 text-sm text-slate-600 sm:grid-cols-3"><p><strong className="text-ink">Vai trò:</strong> Người {match.myRole}</p><p><strong className="text-ink">Bạn:</strong> {match.myConsent ? "đã đồng ý" : "chưa đồng ý"}</p><p><strong className="text-ink">Đối phương:</strong> {match.otherConsent ? "đã đồng ý" : "chưa đồng ý"}</p></div>
      </header>
      {error ? <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950" role="alert">{error}</div> : null}
      {showContact ? <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5"><p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-800">Liên hệ được phép</p><p className="mt-2 text-sm font-semibold text-emerald-950">{match.contact?.channel}: {match.contact?.value}</p><p className="mt-2 text-sm text-emerald-900">Thông tin này chỉ xuất hiện sau khi server xác nhận cả hai phía đã đồng ý.</p></section> : null}
      {state === "WAITING_FOR_ME" || state === "WAITING_FOR_OTHER" || state === "ACCEPTED" ? <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card"><h2 className="text-lg font-semibold">Xác nhận đổi lớp</h2><p className="mt-2 text-sm leading-6 text-slate-600">{state === "ACCEPTED" ? "Hai bên đã đồng ý. Bạn vẫn có thể từ chối trước khi chốt giờ." : "Chỉ chọn đồng ý khi bạn đã kiểm tra đúng học phần và lớp thay thế."} Từ chối sẽ kết thúc match.</p><div className="mt-5 flex flex-wrap gap-3">{canAccept(match) ? <button className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50" disabled={saving} onClick={() => void mutate(() => acceptSwap(match.matchId))} type="button">{saving ? "Đang gửi..." : "Đồng ý"}</button> : null}{canReject(match) ? <button className="rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-800 hover:bg-red-50 disabled:opacity-50" disabled={saving} onClick={() => void mutate(() => rejectSwap(match.matchId))} type="button">Từ chối</button> : null}</div></section> : null}
      <SchedulePanel match={match} saving={saving} onSchedule={(scheduledAt) => mutate(() => scheduleSwap(match.matchId, scheduledAt))} />
      {state === "REJECTED" ? <section className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-900">Match đã bị từ chối và là trạng thái kết thúc. Không thể đồng ý hoặc chốt giờ tiếp.</section> : null}
      {state === "SCHEDULED" ? <p className="text-sm text-slate-600">Đã chốt thời gian phối hợp. Hệ thống không tự động thao tác trên QLĐT.</p> : null}
    </div>
  );
}
