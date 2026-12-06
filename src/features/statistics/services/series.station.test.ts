import { describe, expect, it } from "vitest";
import { buildFuelCostHistory } from "@/features/statistics/services/series";
import type { FuelEntry } from "@/types";

function entry(partial: Partial<FuelEntry> & Pick<FuelEntry, "id" | "date">): FuelEntry {
  return {
    carId: "car-1",
    liters: 40,
    pricePerLiter: 7,
    totalCost: 280,
    odometer: 1000,
    distanceSinceLastRefuel: 500,
    isFullTank: true,
    fuelType: "petrol",
    createdAt: partial.date,
    updatedAt: partial.date,
    ...partial,
  };
}

describe("buildFuelCostHistory station", () => {
  it("maps fuelStation when present and omits when blank", () => {
    const rows = buildFuelCostHistory([
      entry({ id: "1", date: "2026-01-02", fuelStation: "OMV" }),
      entry({ id: "2", date: "2026-01-01", fuelStation: "  " }),
      entry({ id: "3", date: "2025-12-31" }),
    ]);

    expect(rows.map((r) => r.station)).toEqual(["OMV", undefined, undefined]);
  });
});
