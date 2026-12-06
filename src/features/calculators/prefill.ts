import { getActiveCar } from "@/features/cars/repository";
import { getFuelEntriesByCar } from "@/features/fuel/repository";

export type CalculatorPrefillDefaults = {
  tankCapacity: string;
  consumption: string;
  fuelPrice: string;
};

/** Positive finite numbers only; trim excess float noise. */
export function formatPrefillNumber(value: number | undefined | null): string {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    return "";
  }
  return String(Number(value.toFixed(3)));
}

/**
 * Active-car tank + average consumption, and latest fill-up price.
 * Falls back to the latest entry's computed consumption when the car
 * has no averageConsumption set.
 */
export async function loadCalculatorPrefillDefaults(): Promise<CalculatorPrefillDefaults> {
  const empty: CalculatorPrefillDefaults = {
    tankCapacity: "",
    consumption: "",
    fuelPrice: "",
  };

  const car = await getActiveCar();
  if (!car) return empty;

  const entries = await getFuelEntriesByCar(car.id);
  const latest = entries[0];

  const consumption =
    formatPrefillNumber(car.averageConsumption) ||
    formatPrefillNumber(latest?.consumption);

  return {
    tankCapacity: formatPrefillNumber(car.tankCapacity),
    consumption,
    fuelPrice: formatPrefillNumber(latest?.pricePerLiter),
  };
}
