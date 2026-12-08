import { comboSchema, type Combo } from "@/lib/contracts/combo";

export const COMBO_STORAGE_KEY = "class-swap:combo:v1";
export const MAX_COMBO_BYTES = 256 * 1024;

const FILE_TOO_LARGE = "File combo vượt quá giới hạn 256 KB.";

export function parseCombo(text: string): Combo {
  if (new TextEncoder().encode(text).length > MAX_COMBO_BYTES) throw new Error(FILE_TOO_LARGE);
  const json = text.trim();
  if (!json) throw new Error("File combo đang rỗng.");

  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    throw new Error("File combo không phải JSON hợp lệ.");
  }

  if (data && typeof data === "object" && "version" in data && data.version !== 1) {
    throw new Error("Phiên bản combo chưa được hỗ trợ. Hãy dùng file phiên bản 1.");
  }
  const result = comboSchema.safeParse(data);
  if (!result.success) throw new Error("File combo thiếu trường bắt buộc hoặc có dữ liệu sai định dạng.");
  return result.data;
}

export async function readComboFile(file: Pick<File, "size" | "arrayBuffer">) {
  if (file.size > MAX_COMBO_BYTES) throw new Error(FILE_TOO_LARGE);
  let text: string;
  try {
    text = await new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer());
  } catch {
    throw new Error("Không thể đọc file. Hãy chọn file JSON được lưu dưới dạng UTF-8.");
  }
  return parseCombo(text);
}

export function serializeCombo(combo: Combo) {
  const validated = comboSchema.parse(combo);
  const encoder = new TextEncoder();
  const formatted = `${JSON.stringify(validated, null, 2)}\n`;
  if (encoder.encode(formatted).length <= MAX_COMBO_BYTES) return formatted;

  const compact = JSON.stringify(validated);
  if (encoder.encode(compact).length > MAX_COMBO_BYTES) throw new Error(FILE_TOO_LARGE);
  return compact;
}

export function downloadCombo(combo: Combo) {
  const blob = new Blob([serializeCombo(combo)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "combo-lich-du-phong.json";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}
