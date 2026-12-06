import { describe, expect, it } from "vitest";
import { formatPrefillNumber } from "@/features/calculators/prefill";

describe("formatPrefillNumber", () => {
  it("returns empty for missing or non-positive values", () => {
    expect(formatPrefillNumber(undefined)).toBe("");
    expect(formatPrefillNumber(null)).toBe("");
    expect(formatPrefillNumber(0)).toBe("");
    expect(formatPrefillNumber(-1)).toBe("");
    expect(formatPrefillNumber(Number.NaN)).toBe("");
  });

  it("stringifies positive values without trailing noise", () => {
    expect(formatPrefillNumber(45)).toBe("45");
    expect(formatPrefillNumber(7.5)).toBe("7.5");
    expect(formatPrefillNumber(6.123456)).toBe("6.123");
  });
});
