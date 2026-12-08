import { File } from "node:buffer";
import { describe, expect, it } from "vitest";
import sample from "../MVP-Phase2-docs/combo-mau-v1.json";
import { MAX_COMBO_BYTES, parseCombo, readComboFile, serializeCombo } from "@/lib/combo/files";
import { comboSchema } from "@/lib/contracts/combo";

describe("combo JSON v1", () => {
  it("round-trips the shared synthetic fixture, preserving order and every code", () => {
    const combo = comboSchema.parse(sample);
    expect(parseCombo(serializeCombo(combo))).toEqual(combo);
    expect(parseCombo('\uFEFF{"version":1,"courses":[]}')).toEqual({ version: 1, courses: [] });
  });

  it.each([
    ["", "đang rỗng"],
    ["{ broken", "không phải JSON"],
    ['{"version":2,"courses":[]}', "chưa được hỗ trợ"],
    ['{"courses":[]}', "thiếu trường"],
    ['{"version":1,"courses":[{"courseCode":"X","classCode":12,"alternativeClassCodes":[]}]}', "sai định dạng"],
    ['{"version":1,"courses":[{"courseCode":"  ","classCode":"X01","alternativeClassCodes":[]}]}', "sai định dạng"],
    ['{"version":1,"courses":[],"token":"unexpected"}', "sai định dạng"],
  ])("rejects invalid content %#", (text, message) => {
    expect(() => parseCombo(text)).toThrow(message);
  });

  it("keeps large valid payloads exportable and rejects oversized UTF-8 input", async () => {
    const canFit = { version: 1 as const, courses: Array.from({ length: 3200 }, () => ({
      courseCode: "DEMO101", classCode: "DEMO-01", alternativeClassCodes: [],
    })) };
    const compact = JSON.stringify(canFit);
    expect(parseCombo(serializeCombo(parseCombo(compact)))).toEqual(canFit);
    await expect(readComboFile(new File(["é".repeat(MAX_COMBO_BYTES / 2 + 1)], "large.json"))).rejects.toThrow("256 KB");
    await expect(readComboFile(new File([new Uint8Array([0xff])], "bad-encoding.json"))).rejects.toThrow("UTF-8");
  });
});
