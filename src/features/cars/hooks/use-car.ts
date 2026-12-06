"use client";

import { useCallback, useEffect, useState } from "react";
import type { Car, FuelEntry } from "@/types";
import * as carsRepo from "@/features/cars/repository";
import * as fuelRepo from "@/features/fuel/repository";
import { EMPTY_CAR_STATS } from "@/features/cars/constants";
import { computeCarStats } from "@/features/cars/stats";

export function useCar(id: string) {
  const [car, setCar] = useState<Car | null>(null);
  const [fuelEntries, setFuelEntries] = useState<FuelEntry[]>([]);
  const [activeCarId, setActiveCarId] = useState<string | undefined>();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [found, activeId, entries] = await Promise.all([
        carsRepo.getCar(id),
        carsRepo.getActiveCarId(),
        fuelRepo.getFuelEntriesByCar(id),
      ]);

      if (!found) {
        setCar(null);
        setFuelEntries([]);
        setNotFound(true);
      } else {
        setCar(found);
        setFuelEntries(entries);
        setNotFound(false);
      }
      setActiveCarId(activeId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load vehicle");
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const stats = car
    ? computeCarStats(fuelEntries, car.averageConsumption)
    : { ...EMPTY_CAR_STATS, averageSource: "none" as const };

  return {
    car,
    stats,
    fuelEntryCount: fuelEntries.length,
    activeCarId,
    isActive: Boolean(car && activeCarId === car.id),
    isLoading,
    error,
    notFound,
    refresh,
  };
}
