"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { readLocal, writeLocal } from "@/lib/browser-storage";

const STORAGE_KEY = "class-swap:onboarding:v1";
const steps = [
  { anchor: "home-combo", title: "Chuẩn bị lịch dự phòng", description: "Trước khi đăng ký, mở Lịch dự phòng để ghi mã học phần, mã lớp và các lớp có thể thay thế." },
  { anchor: "class-code-copy", title: "Sao chép mã lớp", description: "Trong Lịch dự phòng, chọn Sao chép mã lớp ở học phần đã lưu để dán mã khi đăng ký." },
  { anchor: "combo-transfer", title: "Lưu và khôi phục combo", description: "Chọn Tải combo để lấy file JSON. Dùng Nạp combo khi cần mở lại lịch từ file đã lưu." },
  { anchor: "wishes", title: "Ghi lại lớp mong muốn", description: "Mở Mong muốn và chọn Thêm mong muốn để lưu mã lớp bạn đang tìm. Danh sách được lưu trên trình duyệt này." },
  { anchor: "home-swap", title: "Đổi lớp sau đăng ký", description: "Vào Đổi lớp để xem yêu cầu. Khi cả hai đồng ý, bạn có thể xem liên hệ và chốt giờ phối hợp trên QLĐT." },
] as const;

export function OnboardingGuide() {
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const replay = useRef<HTMLButtonElement>(null);
  const scrollY = useRef(0);
  const [stepIndex, setStepIndex] = useState<number | null>(null);
  const step = stepIndex === null ? null : steps[stepIndex];

  useEffect(() => {
    const saved = readLocal(STORAGE_KEY);
    if (saved !== "completed" && saved !== "skipped") setStepIndex(0);
  }, []);

  useEffect(() => {
    const panel = dialog.current;
    if (!step || !panel) return;
    if (!panel.open) {
      scrollY.current = window.scrollY;
      panel.showModal();
    }
    heading.current?.focus({ preventScroll: true });

    const target = document.querySelector(`[data-tour="${step.anchor}"]`);
    if (!(target instanceof HTMLElement) || !target.getClientRects().length) return;
    const panelBounds = panel.getBoundingClientRect();
    // Let the page scroll past its normal end so the last card can sit above the guide.
    document.body.style.setProperty("--tour-panel-space", `${Math.ceil(panelBounds.height) + 24}px`);
    target.setAttribute("data-tour-active", "true");
    const bounds = target.getBoundingClientRect();
    if (bounds.top < 0 || bounds.bottom > panelBounds.top) {
      target.scrollIntoView({ block: "start", behavior: "instant" });
    }
    return () => {
      target.removeAttribute("data-tour-active");
      document.body.style.removeProperty("--tour-panel-space");
    };
  }, [step, pathname]);

  function dismiss(result: "completed" | "skipped") {
    writeLocal(STORAGE_KEY, result);
    dialog.current?.close();
    setStepIndex(null);
    window.scrollTo({ top: scrollY.current, behavior: "instant" });
    replay.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <button
        className="col-start-2 row-start-1 shrink-0 rounded-lg px-2 py-2 text-xs font-semibold text-brand hover:bg-blue-50 sm:px-3 sm:text-sm lg:col-start-3"
        data-tour="onboarding-replay"
        onClick={() => setStepIndex(0)}
        ref={replay}
        type="button"
      >
        Xem lại hướng dẫn
      </button>
      <dialog
        aria-describedby="onboarding-description"
        aria-labelledby="onboarding-title"
        className="fixed inset-x-0 bottom-3 top-auto mx-auto my-0 max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-md rounded-2xl border border-slate-200 bg-white p-5 text-ink shadow-2xl backdrop:bg-slate-950/25 sm:left-auto sm:right-6 sm:bottom-6 sm:p-6"
        onCancel={(event) => { event.preventDefault(); dismiss("skipped"); }}
        ref={dialog}
      >
        {step && stepIndex !== null ? (
          <div className="space-y-4">
            <p className="text-xs font-bold text-brand">Hướng dẫn sử dụng · {stepIndex + 1}/{steps.length}</p>
            <h2 className="text-xl font-semibold tracking-tight focus:outline-none" id="onboarding-title" ref={heading} tabIndex={-1}>{step.title}</h2>
            <p className="text-sm leading-6 text-slate-700" id="onboarding-description">{step.description}</p>
            <div className="flex flex-wrap items-center gap-2">
              <button className="rounded-lg px-2 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100" onClick={() => dismiss("skipped")} type="button">Bỏ qua</button>
              {stepIndex > 0 ? <button className="ml-auto rounded-lg px-2 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100" onClick={() => setStepIndex(stepIndex - 1)} type="button">Quay lại</button> : null}
              <button className={`rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 ${stepIndex === 0 ? "ml-auto" : ""}`} onClick={() => stepIndex + 1 === steps.length ? dismiss("completed") : setStepIndex(stepIndex + 1)} type="button">
                {stepIndex + 1 === steps.length ? "Hoàn tất" : "Tiếp"}
              </button>
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
