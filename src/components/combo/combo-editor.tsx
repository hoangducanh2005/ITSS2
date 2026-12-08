"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { readLocal, writeLocal } from "@/lib/browser-storage";
import { COMBO_STORAGE_KEY, downloadCombo, parseCombo, readComboFile, serializeCombo } from "@/lib/combo/files";
import { comboCourseSchema, type Combo, type ComboCourse } from "@/lib/contracts/combo";

const emptyCourse: ComboCourse = { courseCode: "", classCode: "", alternativeClassCodes: [] };
const emptyCombo: Combo = { version: 1, courses: [] };
const inputClass = "mt-1 block w-full min-w-0 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-blue-100";
const baseButton = "rounded-lg px-3 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50";
const secondaryButton = `${baseButton} border border-slate-300 bg-white text-ink hover:bg-slate-50`;
const primaryButton = `${baseButton} bg-brand text-white hover:bg-blue-700`;

export function ComboEditor() {
  const [combo, setCombo] = useState<Combo | null>(null);
  const [course, setCourse] = useState<ComboCourse>(emptyCourse);
  const [editing, setEditing] = useState<number | null>(null);
  const [importing, setImporting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [storageUnavailable, setStorageUnavailable] = useState(false);
  const filePicker = useRef<HTMLInputElement>(null);
  const courseInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = readLocal(COMBO_STORAGE_KEY);
    setStorageUnavailable(saved === undefined);
    try {
      setCombo(saved === null || saved === undefined ? emptyCombo : parseCombo(saved));
    } catch {
      setCombo(emptyCombo);
      setError("Combo đã lưu không đọc được. Bạn có thể nạp lại từ file JSON.");
    }
  }, []);

  function save(next: Combo, confirmation: string) {
    const serialized = serializeCombo(next);
    setStorageUnavailable(!writeLocal(COMBO_STORAGE_KEY, serialized));
    setCombo(next);
    setError("");
    setMessage(confirmation);
  }

  function resetEditor() {
    setEditing(null);
    setCourse(emptyCourse);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!combo) return;
    setMessage("");
    const result = comboCourseSchema.safeParse({
      courseCode: course.courseCode.trim(),
      classCode: course.classCode.trim(),
      alternativeClassCodes: course.alternativeClassCodes.map((code) => code.trim()),
    });
    if (!result.success) {
      setError("Nhập mã học phần, mã lớp và điền hoặc xóa các ô lớp thay thế còn trống.");
      return;
    }
    const courses = [...combo.courses];
    if (editing === null) courses.push(result.data);
    else courses[editing] = result.data;
    try {
      save({ ...combo, courses }, editing === null ? "Đã thêm học phần vào combo." : "Đã lưu thay đổi.");
      resetEditor();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không thể cập nhật combo.");
    }
  }

  async function importFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file || importing) return;
    setImporting(true);
    setMessage("");
    setError("");
    try {
      const loaded = await readComboFile(file);
      save(loaded, `Đã nạp combo với ${loaded.courses.length} học phần.`);
      resetEditor();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không thể nạp combo.");
    } finally {
      setImporting(false);
    }
  }

  async function copyCode(code: string) {
    setMessage("");
    setError("");
    try {
      await navigator.clipboard.writeText(code);
      setMessage(`Đã sao chép mã lớp ${code}.`);
    } catch {
      setError("Trình duyệt chưa cho phép sao chép. Hãy chọn mã lớp và sao chép thủ công.");
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">Trước đăng ký</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">Lịch dự phòng</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">Lưu mã lớp và các lựa chọn thay thế cho từng học phần.</p>
        </div>
        <div className="flex flex-wrap gap-2 rounded-lg" data-tour="combo-transfer">
          <input accept=".json,application/json" aria-label="File combo JSON" className="hidden" onChange={importFile} ref={filePicker} type="file" />
          <button className={secondaryButton} disabled={!combo || importing} onClick={() => filePicker.current?.click()} type="button">{importing ? "Đang nạp…" : "Nạp combo"}</button>
          <button className={primaryButton} disabled={!combo || importing} onClick={() => { if (combo) downloadCombo(combo); }} type="button">Tải combo</button>
        </div>
      </header>

      {storageUnavailable ? <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900" role="status">Trình duyệt chưa lưu được combo. Tải combo để giữ các thay đổi.</p> : null}
      {error ? <p className="break-words rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-900" role="alert">{error}</p> : null}
      {message ? <p className="break-words rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900" role="status">{message}</p> : null}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card" aria-labelledby="course-form-title">
          <h2 className="text-lg font-semibold" id="course-form-title">{editing === null ? "Thêm học phần" : "Sửa học phần"}</h2>
          <form className="mt-4" onSubmit={submit}>
            <fieldset className="min-w-0 space-y-4" disabled={!combo || importing}>
              <label className="block text-sm font-semibold" htmlFor="course-code">Mã học phần
                <input className={inputClass} id="course-code" onChange={(event) => setCourse({ ...course, courseCode: event.target.value })} ref={courseInput} required value={course.courseCode} />
              </label>
              <label className="block text-sm font-semibold" htmlFor="class-code">Mã lớp chính
                <input className={inputClass} id="class-code" onChange={(event) => setCourse({ ...course, classCode: event.target.value })} required value={course.classCode} />
              </label>
              <fieldset className="min-w-0 space-y-2">
                <legend className="text-sm font-semibold">Lớp thay thế</legend>
                {course.alternativeClassCodes.map((code, index) => (
                  <div className="flex items-end gap-2" key={index}>
                    <label className="min-w-0 flex-1 text-sm" htmlFor={`alternate-${index}`}>
                      <span className="sr-only">Mã lớp thay thế {index + 1}</span>
                      <input className={inputClass} id={`alternate-${index}`} onChange={(event) => setCourse({ ...course, alternativeClassCodes: course.alternativeClassCodes.map((item, position) => position === index ? event.target.value : item) })} required value={code} />
                    </label>
                    <button aria-label={`Xóa lớp thay thế ${index + 1}`} className={secondaryButton} onClick={() => setCourse({ ...course, alternativeClassCodes: course.alternativeClassCodes.filter((_, position) => position !== index) })} type="button">Xóa</button>
                  </div>
                ))}
                <button className={secondaryButton} onClick={() => setCourse({ ...course, alternativeClassCodes: [...course.alternativeClassCodes, ""] })} type="button">Thêm lớp thay thế</button>
              </fieldset>
              <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                <button className={primaryButton} type="submit">{editing === null ? "Thêm vào combo" : "Lưu thay đổi"}</button>
                {editing !== null ? <button className={secondaryButton} onClick={resetEditor} type="button">Hủy sửa</button> : null}
              </div>
            </fieldset>
          </form>
        </section>

        <section className="min-w-0 space-y-3" aria-labelledby="combo-list-title">
          <h2 className="text-lg font-semibold" id="combo-list-title">Học phần đã lưu {combo ? `(${combo.courses.length})` : ""}</h2>
          {combo === null ? <p role="status">Đang tải combo…</p> : null}
          {combo?.courses.length === 0 ? <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-5 text-sm text-slate-600">Thêm học phần đầu tiên hoặc nạp file combo đã lưu.</p> : null}
          {combo?.courses.map((saved, index) => (
            <article className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-card" key={index}>
              <h3 className="break-all text-lg font-semibold">{saved.courseCode}</h3>
              <p className="break-all text-sm">Mã lớp chính <strong className="ml-1 text-brand">{saved.classCode}</strong></p>
              {saved.alternativeClassCodes.length > 0 ? (
                <ul aria-label="Lớp thay thế" className="flex flex-wrap gap-2">
                  {saved.alternativeClassCodes.map((code, position) => <li className="max-w-full break-all rounded bg-slate-100 px-2 py-1 text-sm" key={position}>{code}</li>)}
                </ul>
              ) : null}
              <div className="flex flex-wrap gap-2">
                <button className={secondaryButton} data-tour={index === 0 ? "class-code-copy" : undefined} disabled={importing} onClick={() => void copyCode(saved.classCode)} type="button">Sao chép mã lớp</button>
                <button className={secondaryButton} disabled={importing} onClick={() => { setEditing(index); setCourse(saved); courseInput.current?.focus(); }} type="button">Sửa</button>
                <button className={`${baseButton} text-red-700 hover:bg-red-50`} disabled={importing} onClick={() => {
                  save({ ...combo, courses: combo.courses.filter((_, position) => position !== index) }, "Đã xóa học phần.");
                  if (editing === index) resetEditor();
                  else if (editing !== null && editing > index) setEditing(editing - 1);
                }} type="button">Xóa</button>
              </div>
            </article>
          ))}
        </section>
      </div>
    </div>
  );
}
