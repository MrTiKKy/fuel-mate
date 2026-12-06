import { describe, expect, it } from "vitest";
import {
  consumptionToDisplay,
  costPerKmToDisplay,
  kmToDisplay,
  litersToDisplay,
  pricePerLiterToDisplay,
} from "@/lib/formatters/units";
import {
  formatConsumption,
  formatCurrency,
  formatDistance,
  formatPricePerVolume,
} from "@/lib/formatters";

describe("unit display conversions", () => {
  it("converts km to miles", () => {
    expect(kmToDisplay(100, "mi")).toBeCloseTo(62.137, 2);
    expect(kmToDisplay(100, "km")).toBe(100);
  });

  it("converts liters to gallons", () => {
    expect(litersToDisplay(3.785411784, "gal")).toBeCloseTo(1, 5);
    expect(litersToDisplay(10, "L")).toBe(10);
  });

  it("converts L/100km to MPG", () => {
    expect(consumptionToDisplay(8, "mpg_us")).toBeCloseTo(29.4, 0);
    expect(consumptionToDisplay(8, "l_100km")).toBe(8);
  });

  it("converts cost-per-km to cost-per-mile", () => {
    expect(costPerKmToDisplay(1, "km")).toBe(1);
    expect(costPerKmToDisplay(1, "mi")).toBeCloseTo(1.609, 2);
  });

  it("converts price-per-liter to price-per-gallon", () => {
    expect(pricePerLiterToDisplay(1, "L")).toBe(1);
    expect(pricePerLiterToDisplay(1, "gal")).toBeCloseTo(3.785411784, 5);
  });
});

describe("settings-aware formatters", () => {
  it("formats currency with the provided code", () => {
    expect(formatCurrency(10, "EUR", "en-US")).toMatch(/€|EUR/);
    expect(formatCurrency(10, "USD", "en-US")).toContain("10");
  });

  it("formats distance and consumption with unit labels", () => {
    expect(formatDistance(100, "km", "en-US")).toContain("km");
    expect(formatDistance(100, "mi", "en-US")).toContain("mi");
    expect(formatConsumption(6.5, "l_100km", "en-US")).toContain("L/100km");
    expect(formatConsumption(0, "l_100km")).toBe("—");
  });

  it("formats price per volume with gallon conversion", () => {
    expect(formatPricePerVolume(2, "USD", "L", "en-US")).toMatch(/\/L/);
    const perGal = formatPricePerVolume(2, "USD", "gal", "en-US");
    expect(perGal).toMatch(/\/gal/);
    expect(perGal).not.toMatch(/\$2\.00/);
    expect(pricePerLiterToDisplay(2, "gal")).toBeCloseTo(7.57, 2);
  });
});
