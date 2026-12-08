import Link from "next/link";
import type { MatchView } from "@/lib/contracts/match";
import { actorStateCopy, getActorState } from "@/components/swap/status";

export function MatchCard({ match }: { match: MatchView }) {
  const state = getActorState(match);
  const copy = actorStateCopy[state];

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">{match.matchId}</p>
          <h2 className="mt-2 text-xl font-semibold">{match.courseCode} · {match.classCode}</h2>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${copy.tone}`}>{copy.label}</span>
      </div>
      <div className="mt-5 grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
        <p><span className="font-semibold text-ink">Vai trò của bạn:</span> Người {match.myRole}</p>
        <p><span className="font-semibold text-ink">Đối phương:</span> {match.otherConsent ? "đã đồng ý" : "chưa đồng ý"}</p>
      </div>
      <Link className="mt-5 inline-flex rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-50" href={`/swap/${encodeURIComponent(match.matchId)}`}>Xem chi tiết</Link>
    </article>
  );
}
