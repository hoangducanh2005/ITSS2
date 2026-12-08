export function FeatureBoundary({ title, owner }: { title: string; owner: string }) {
  return (
    <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center shadow-card">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">Baseline đã sẵn sàng</p>
      <h1 className="mt-3 text-2xl font-semibold">{title}</h1>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-600">
        Route và điểm tích hợp đã được tạo. Module nghiệp vụ sẽ được triển khai bởi {owner} theo workflow Phase 2.
      </p>
    </section>
  );
}
