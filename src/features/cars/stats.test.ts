import { describe, expect, it } from "vitest";
import { computeCarStats } from "@/features/cars/stats";
import type { FuelEntry } from "@/types";

function entry(partial: Partial<FuelEntry> & Pick<FuelEntry, "id">): FuelEntry {
  return {
    carId: "car-1",
    date: "2026-01-01",
    distanceSinceLastRefuel: 0,
    liters: 0,
    pricePerLiter: 0,
    totalCost: 0,
    fuelType: "petrol",
    isFullTank: true,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...partial,
  };
}

describe("computeCarStats", () => {
  it("returns empty stats with optional profile average when no entries", () => {
    expect(computeCarStats([])).toMatchObject({
      totalFuelEntries: 0,
      totalDistance: 0,
      totalFuelCost: 0,
      averageConsumption: 0,
      averageSource: "none",
    });
    expect(computeCarStats([], 6.5)).toMatchObject({
      averageConsumption: 6.5,
      averageSource: "profile",
    });
  });

  it("aggregates fuel entries for the vehicle", () => {
    const stats = computeCarStats([
      entry({
        id: "a",
        distanceSinceLastRefuel: 500,
        liters: 30,
        totalCost: 200,
        isFullTank: true,
        consumption: 6,
      }),
      entry({
        id: "b",
        distanceSinceLastRefuel: 400,
        liters: 28,
        totalCost: 180,
        isFullTank: true,
        consumption: 7,
      }),
    ]);

    expect(stats.totalFuelEntries).toBe(2);
    expect(stats.totalDistance).toBe(900);
    expect(stats.totalFuelCost).toBe(380);
    expect(stats.averageConsumption).toBe(6.5);
    expect(stats.averageSource).toBe("log");
  });

  it("falls back to profile average when entries lack consumption", () => {
    const stats = computeCarStats(
      [
        entry({
          id: "a",
          distanceSinceLastRefuel: 0,
          liters: 40,
          totalCost: 100,
          isFullTank: false,
        }),
      ],
      7.2,
    );
    expect(stats.totalFuelEntries).toBe(1);
    expect(stats.totalFuelCost).toBe(100);
    expect(stats.averageConsumption).toBe(7.2);
    expect(stats.averageSource).toBe("profile");
  });
});
