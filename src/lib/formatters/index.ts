/**
 * Formatting helpers. Money uses the caller's currency (from Settings).
 * Distance / volume / consumption assume **metric storage** and convert for display.
 */

import type {
  ConsumptionUnit,
  CurrencyCode,
  DistanceUnit,
  VolumeUnit,
} from "@/types";
import {
  consumptionToDisplay,
  consumptionUnitLabel,
  distanceUnitLabel,
  kmToDisplay,
  litersToDisplay,
  pricePerLiterToDisplay,
  volumeUnitLabel,
} from "@/lib/formatters/units";

/** Prefer browser locale; fall back for SSR / tests. */
export const DISPLAY_LOCALE =
  typeof navigator !== "undefined" && navigator.language
    ? navigator.language
    : "ro-RO";

export function formatCurrency(
  value: number,
  currency: CurrencyCode | string = "RON",
  locale?: string,
): string {
  if (!Number.isFinite(value)) return "—";
  return new Intl.NumberFormat(locale ?? DISPLAY_LOCALE, {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatNumber(
  value: number,
  locale?: string,
  fractionDigits = 1,
): string {
  if (!Number.isFinite(value)) return "—";
  return new Intl.NumberFormat(locale ?? DISPLAY_LOCALE, {
    maximumFractionDigits: fractionDigits,
    minimumFractionDigits: 0,
  }).format(value);
}

export function formatDistance(
  valueKm: number,
  unit: DistanceUnit = "km",
  locale?: string,
): string {
  const display = kmToDisplay(valueKm, unit);
  return `${formatNumber(display, locale, unit === "mi" ? 1 : 0)} ${distanceUnitLabel(unit)}`;
}

export function formatVolume(
  valueLiters: number,
  unit: VolumeUnit = "L",
  locale?: string,
): string {
  const display = litersToDisplay(valueLiters, unit);
  return `${formatNumber(display, locale, 2)} ${volumeUnitLabel(unit)}`;
}

export function formatConsumption(
  valueLPer100km: number,
  unit: ConsumptionUnit = "l_100km",
  locale?: string,
): string {
  if (!Number.isFinite(valueLPer100km) || valueLPer100km <= 0) return "—";
  const display = consumptionToDisplay(valueLPer100km, unit);
  const digits = unit === "l_100km" ? 2 : 1;
  return `${formatNumber(display, locale, digits)} ${consumptionUnitLabel(unit)}`;
}

/** Format stored price-per-liter using Settings volume unit (converts for gal). */
export function formatPricePerVolume(
  pricePerLiter: number,
  currency: CurrencyCode | string = "RON",
  unit: VolumeUnit = "L",
  locale?: string,
): string {
  const display = pricePerLiterToDisplay(pricePerLiter, unit);
  return `${formatCurrency(display, currency, locale)}/${volumeUnitLabel(unit)}`;
}

export {
  consumptionToDisplay,
  consumptionUnitLabel,
  costPerKmToDisplay,
  distanceUnitLabel,
  kmToDisplay,
  litersToDisplay,
  pricePerLiterToDisplay,
  volumeUnitLabel,
} from "@/lib/formatters/units";
