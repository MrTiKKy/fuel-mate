import { describe, expect, it } from "vitest";
import { calculateEntryMetrics, computeFuelStats } from "@/features/fuel/utils";
import type { FuelEntry } from "@/types";

describe("calculateEntryMetrics", () => {
  it("computes consumption for a full tank", () => {
    const metrics = calculateEntryMetrics({
      distanceSinceLastRefuel: 500,
      liters: 40,
      totalCost: 280,
      isFullTank: true,
    });

    expect(metrics.consumption).toBe(8);
    expect(metrics.costPerKm).toBe(0.56);
    expect(metrics.costPer100Km).toBe(56);
  });

  it("omits consumption when not a full tank", () => {
    const metrics = calculateEntryMetrics({
      distanceSinceLastRefuel: 500,
      liters: 40,
      totalCost: 280,
      isFullTank: false,
    });

    expect(metrics.consumption).toBeUndefined();
    expect(metrics.costPerKm).toBe(0.56);
  });
});

describe("computeFuelStats", () => {
  it("returns zeros for an empty list", () => {
    expect(computeFuelStats([])).toEqual({
      totalFuelCost: 0,
      totalLiters: 0,
      averageConsumption: 0,
      costPer100Km: 0,
      costPerKm: 0,
      distanceTravelled: 0,
    });
  });

  it("aggregates a single entry", () => {
    const entry: FuelEntry = {
      id: "1",
      carId: "car-1",
      date: "2026-01-01",
      distanceSinceLastRefuel: 100,
      liters: 10,
      pricePerLiter: 7,
      totalCost: 70,
      fuelType: "petrol",
      isFullTank: true,
      consumption: 10,
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
    };

    const stats = computeFuelStats([entry]);
    expect(stats.totalLiters).toBe(10);
    expect(stats.totalFuelCost).toBe(70);
    expect(stats.distanceTravelled).toBe(100);
    expect(stats.averageConsumption).toBe(10);
  });
});
