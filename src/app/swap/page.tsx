import Link from "next/link";

export default function SwapPage() {
  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">Sau đăng ký</p>
        <h1 className="mt-2 text-3xl font-bold">Đổi lớp</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">Các match sẽ xuất hiện ở đây theo tài khoản demo hiện tại.</p>
      </header>
      <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-card">
        <div className="flex size-12 items-center justify-center rounded-xl bg-amber text-xl" aria-hidden="true">◌</div>
        <h2 className="mt-5 text-xl font-semibold">Chưa có phiên demo được kết nối</h2>
        <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600">API session và dữ liệu match sẽ được bổ sung trong nhánh backend. Route chi tiết mẫu đã sẵn sàng để kiểm tra điều hướng.</p>
        <Link className="mt-6 inline-flex rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-50" href="/swap/demo-match-001">Mở match mẫu</Link>
      </section>
    </div>
  );
}
