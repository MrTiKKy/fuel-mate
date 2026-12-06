import type { CarStats, FuelEntry } from "@/types";
import { EMPTY_CAR_STATS } from "@/features/cars/constants";
import { computeFuelStats } from "@/features/fuel/utils";

export type CarStatsResult = CarStats & {
  averageSource: "log" | "profile" | "none";
};

/**
 * Per-vehicle totals from IndexedDB fuel entries.
 * Average consumption prefers computed full-tank entries; falls back to the
 * car profile value when the log has no consumption samples.
 */
export function computeCarStats(
  entries: FuelEntry[],
  profileAverageConsumption?: number,
): CarStatsResult {
  const profile =
    profileAverageConsumption && profileAverageConsumption > 0
      ? profileAverageConsumption
      : 0;

  if (entries.length === 0) {
    return {
      ...EMPTY_CAR_STATS,
      averageConsumption: profile,
      averageSource: profile > 0 ? "profile" : "none",
    };
  }

  const fuel = computeFuelStats(entries);
  if (fuel.averageConsumption > 0) {
    return {
      totalFuelEntries: entries.length,
      totalDistance: fuel.distanceTravelled,
      totalFuelCost: fuel.totalFuelCost,
      averageConsumption: fuel.averageConsumption,
      averageSource: "log",
    };
  }

  return {
    totalFuelEntries: entries.length,
    totalDistance: fuel.distanceTravelled,
    totalFuelCost: fuel.totalFuelCost,
    averageConsumption: profile,
    averageSource: profile > 0 ? "profile" : "none",
  };
}
