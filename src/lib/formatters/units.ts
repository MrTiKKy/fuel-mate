import type {
  ConsumptionUnit,
  DistanceUnit,
  VolumeUnit,
} from "@/types";

/** Stored domain values are metric (km, L, L/100km). Convert for display. */

export function kmToDisplay(km: number, unit: DistanceUnit): number {
  if (!Number.isFinite(km)) return 0;
  return unit === "mi" ? km * 0.621371192 : km;
}

const LITERS_PER_US_GALLON = 3.785411784;

export function litersToDisplay(liters: number, unit: VolumeUnit): number {
  if (!Number.isFinite(liters)) return 0;
  return unit === "gal" ? liters / LITERS_PER_US_GALLON : liters;
}

/** Convert stored price-per-liter into price per display volume unit. */
export function pricePerLiterToDisplay(
  pricePerLiter: number,
  unit: VolumeUnit,
): number {
  if (!Number.isFinite(pricePerLiter)) return 0;
  return unit === "gal" ? pricePerLiter * LITERS_PER_US_GALLON : pricePerLiter;
}

/** Convert L/100km → display consumption unit. */
export function consumptionToDisplay(
  litersPer100km: number,
  unit: ConsumptionUnit,
): number {
  if (!Number.isFinite(litersPer100km) || litersPer100km <= 0) return 0;
  if (unit === "mpg_us") return 235.214583 / litersPer100km;
  if (unit === "mpg_uk") return 282.4809363 / litersPer100km;
  return litersPer100km;
}

export function distanceUnitLabel(unit: DistanceUnit): string {
  return unit === "mi" ? "mi" : "km";
}

export function volumeUnitLabel(unit: VolumeUnit): string {
  return unit === "gal" ? "gal" : "L";
}

export function consumptionUnitLabel(unit: ConsumptionUnit): string {
  if (unit === "mpg_us") return "MPG (US)";
  if (unit === "mpg_uk") return "MPG (UK)";
  return "L/100km";
}

/** Convert stored cost-per-km into cost per display distance unit. */
export function costPerKmToDisplay(
  costPerKm: number,
  unit: DistanceUnit,
): number {
  if (!Number.isFinite(costPerKm)) return 0;
  return unit === "mi" ? costPerKm / 0.621371192 : costPerKm;
}
