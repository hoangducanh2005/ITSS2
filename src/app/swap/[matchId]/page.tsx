import Link from "next/link";

export default async function SwapDetailPage({ params }: { params: Promise<{ matchId: string }> }) {
  const { matchId } = await params;

  return (
    <div className="space-y-8">
      <Link className="text-sm font-semibold text-brand hover:underline" href="/swap">← Quay lại danh sách đổi lớp</Link>
      <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-card">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">Match detail</p>
        <h1 className="mt-2 text-3xl font-bold">{matchId}</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">Trạng thái, hành động đồng ý/từ chối và chốt giờ sẽ lấy từ API contract v1.</p>
        <div className="mt-6 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">Đang chờ endpoint `GET /api/swaps/:id`.</div>
      </section>
    </div>
  );
}
