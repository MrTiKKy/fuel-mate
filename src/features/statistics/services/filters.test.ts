import { describe, expect, it } from "vitest";
import {
  filterFuelEntries,
  getCustomRangeError,
  type StatsFilters,
} from "@/features/statistics/services/filters";
import type { FuelEntry } from "@/types";

function entry(date: string): FuelEntry {
  return {
    id: date,
    carId: "car-1",
    date,
    distanceSinceLastRefuel: 100,
    liters: 40,
    pricePerLiter: 7,
    totalCost: 280,
    fuelType: "petrol",
    isFullTank: true,
    createdAt: date,
    updatedAt: date,
  };
}

describe("getCustomRangeError", () => {
  it("ignores non-custom periods", () => {
    expect(
      getCustomRangeError({ carId: "all", period: "year" }),
    ).toBeNull();
  });

  it("requires both dates and rejects inverted ranges", () => {
    const base: StatsFilters = { carId: "all", period: "custom" };
    expect(getCustomRangeError(base)).toMatch(/start and end/i);
    expect(
      getCustomRangeError({ ...base, customFrom: "2026-01-01" }),
    ).toMatch(/both/i);
    expect(
      getCustomRangeError({
        ...base,
        customFrom: "2026-02-01",
        customTo: "2026-01-01",
      }),
    ).toMatch(/on or before/i);
    expect(
      getCustomRangeError({
        ...base,
        customFrom: "2026-01-01",
        customTo: "2026-01-31",
      }),
    ).toBeNull();
  });
});

describe("filterFuelEntries custom range", () => {
  it("returns no rows while the custom range is incomplete", () => {
    const rows = filterFuelEntries([entry("2026-01-15")], {
      carId: "all",
      period: "custom",
      customFrom: "2026-01-01",
    });
    expect(rows).toEqual([]);
  });

  it("filters by a valid inclusive custom range", () => {
    const rows = filterFuelEntries(
      [entry("2025-12-31"), entry("2026-01-15"), entry("2026-02-01")],
      {
        carId: "all",
        period: "custom",
        customFrom: "2026-01-01",
        customTo: "2026-01-31",
      },
    );
    expect(rows.map((r) => r.date)).toEqual(["2026-01-15"]);
  });
});
