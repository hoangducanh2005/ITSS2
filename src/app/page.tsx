import { FeatureCard } from "@/components/ui/feature-card";
import { DemoAccountSelector } from "@/components/session/demo-account-selector";

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="rounded-3xl bg-ink px-6 py-10 text-white shadow-card sm:px-10" data-tour="home-swap">
        <p className="text-sm font-semibold text-blue-200">Phase 2 · Demo workspace</p>
        <h1 className="mt-3 max-w-2xl text-3xl font-bold tracking-tight sm:text-5xl">Đổi lớp rõ ràng, đúng thời điểm.</h1>
        <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
          Theo dõi yêu cầu đổi lớp trước khi đăng ký, giữ lịch dự phòng sau khi đăng ký và chỉ chia sẻ liên hệ khi hai bên đã đồng ý.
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
        <p className="max-w-md text-sm leading-6 text-slate-600">Chọn một luồng để tiếp tục. Các điểm neo `data-tour` đã ổn định cho onboarding.</p>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <FeatureCard
          description="Xem các match, trạng thái đồng ý của hai phía và lịch chốt giờ theo đúng quyền của tài khoản hiện tại."
          eyebrow="Sau đăng ký"
          href="/swap"
          title="Đổi lớp"
          tour="home-swap-card"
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

      <section className="rounded-2xl border border-blue-100 bg-blue-50 p-5 text-sm leading-6 text-blue-950">
        <strong>Trạng thái baseline:</strong> giao diện shell, routes và shared contracts đã được thiết lập. API/session thật sẽ được nối theo contract v1 trong nhánh backend.
      </section>
    </div>
  );
}
