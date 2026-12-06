import { describe, expect, it } from "vitest";
import {
  isValidNonNegativeNumber,
  isValidPositiveNumber,
  normalizeDecimalInput,
  parseLocaleNumber,
} from "@/lib/numbers";

describe("normalizeDecimalInput", () => {
  it("keeps plain decimals", () => {
    expect(normalizeDecimalInput("5.5")).toBe("5.5");
  });

  it("converts comma decimals", () => {
    expect(normalizeDecimalInput("5,5")).toBe("5.5");
  });

  it("treats the last separator as decimal when both exist", () => {
    expect(normalizeDecimalInput("1.234,56")).toBe("1234.56");
    expect(normalizeDecimalInput("1,234.56")).toBe("1234.56");
  });
});

describe("parseLocaleNumber", () => {
  it("parses locale-friendly values", () => {
    expect(parseLocaleNumber("12,5")).toBe(12.5);
    expect(parseLocaleNumber("")).toBeNaN();
  });
});

describe("number validators", () => {
  it("accepts positive and non-negative values", () => {
    expect(isValidPositiveNumber("0")).toBe(false);
    expect(isValidPositiveNumber("1")).toBe(true);
    expect(isValidNonNegativeNumber("0")).toBe(true);
    expect(isValidNonNegativeNumber("-1")).toBe(false);
  });
});
