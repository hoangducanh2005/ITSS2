import { FeatureCard } from "@/components/ui/feature-card";
import { DemoAccountSelector } from "@/components/session/demo-account-selector";

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="rounded-3xl bg-ink px-6 py-10 text-white shadow-card sm:px-10">
        <p className="text-sm font-semibold text-blue-200">Phase 2 · Demo workspace</p>
        <h1 className="mt-3 max-w-2xl text-3xl font-bold tracking-tight sm:text-5xl">Đổi lớp rõ ràng, đúng thời điểm.</h1>
        <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
          Chuẩn bị lịch dự phòng trước khi đăng ký. Sau đăng ký, theo dõi yêu cầu đổi lớp và xem thông tin liên hệ khi cả hai đã đồng ý.
        </p>
        <div className="mt-7 flex flex-wrap gap-3 text-sm">
          <a className="rounded-lg bg-white px-4 py-2 font-semibold text-ink hover:bg-blue-50" href="#features">Xem các tính năng</a>
          <span className="rounded-lg border border-white/20 px-4 py-2 text-slate-300">Dữ liệu demo tổng hợp</span>
        </div>
      </section>

      <DemoAccountSelector />

      <section className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end" id="features">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">Không gian học tập</p>
          <h2 className="mt-2 text-2xl font-semibold">Trước đăng ký · Sau đăng ký</h2>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <FeatureCard
          description="Xem các match, trạng thái đồng ý của hai phía và lịch chốt giờ theo đúng quyền của tài khoản hiện tại."
          eyebrow="Sau đăng ký"
          href="/swap"
          title="Đổi lớp"
          tour="home-swap"
        >
          ⇄
        </FeatureCard>
        <FeatureCard
          description="Chuẩn bị các lớp dự phòng và lưu mã lớp để sẵn sàng khi đăng ký."
          eyebrow="Trước đăng ký"
          href="/combo"
          title="Lịch dự phòng"
          tour="home-combo"
        >
          ▦
        </FeatureCard>
      </section>

    </div>
  );
}
