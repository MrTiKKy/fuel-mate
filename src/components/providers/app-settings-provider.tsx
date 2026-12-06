"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { DEFAULT_SETTINGS, getSettings } from "@/lib/db";
import {
  costPerKmToDisplay,
  formatConsumption,
  formatCurrency,
  formatDistance,
  formatNumber,
  formatVolume,
} from "@/lib/formatters";
import type {
  AppSettings,
  ConsumptionUnit,
  CurrencyCode,
  DistanceUnit,
  VolumeUnit,
} from "@/types";

type AppSettingsContextValue = {
  settings: AppSettings;
  currency: CurrencyCode;
  isLoading: boolean;
  refreshSettings: () => Promise<void>;
  setSettingsLocal: (next: AppSettings) => void;
};

export type SettingsFormatters = {
  currency: CurrencyCode;
  distanceUnit: DistanceUnit;
  volumeUnit: VolumeUnit;
  consumptionUnit: ConsumptionUnit;
  money: (value: number) => string;
  number: (value: number, fractionDigits?: number) => string;
  distance: (valueKm: number) => string;
  volume: (valueLiters: number) => string;
  consumption: (valueLPer100km: number) => string;
  pricePerVolume: (value: number) => string;
  /** Format stored cost-per-km using the Settings distance unit. */
  costPerDistance: (costPerKm: number) => string;
};

const AppSettingsContext = createContext<AppSettingsContextValue | null>(null);

export function AppSettingsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);

  const refreshSettings = useCallback(async () => {
    try {
      const next = await getSettings();
      setSettings(next);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSettings();
  }, [refreshSettings]);

  useEffect(() => {
    const onUpdated = () => {
      void refreshSettings();
    };
    window.addEventListener("garage-plus:settings-updated", onUpdated);
    return () => {
      window.removeEventListener("garage-plus:settings-updated", onUpdated);
    };
  }, [refreshSettings]);

  const value = useMemo(
    () => ({
      settings,
      currency: settings.currency,
      isLoading,
      refreshSettings,
      setSettingsLocal: setSettings,
    }),
    [settings, isLoading, refreshSettings],
  );

  return (
    <AppSettingsContext.Provider value={value}>
      {children}
    </AppSettingsContext.Provider>
  );
}

export function useAppSettingsContext() {
  const ctx = useContext(AppSettingsContext);
  if (!ctx) {
    throw new Error("useAppSettingsContext must be used within AppSettingsProvider");
  }
  return ctx;
}

export function useCurrency(): CurrencyCode {
  const ctx = useContext(AppSettingsContext);
  return ctx?.currency ?? DEFAULT_SETTINGS.currency;
}

/** Settings-aware money / distance / volume / consumption formatters. */
export function useFormatters(): SettingsFormatters {
  const ctx = useContext(AppSettingsContext);
  const settings = ctx?.settings ?? DEFAULT_SETTINGS;
  const currency = settings.currency;
  const distanceUnit = settings.distanceUnit;
  const volumeUnit = settings.volumeUnit;
  const consumptionUnit = settings.consumptionUnit;

  return useMemo(
    () => ({
      currency,
      distanceUnit,
      volumeUnit,
      consumptionUnit,
      money: (value: number) => formatCurrency(value, currency),
      number: (value: number, fractionDigits = 1) =>
        formatNumber(value, undefined, fractionDigits),
      distance: (valueKm: number) => formatDistance(valueKm, distanceUnit),
      volume: (valueLiters: number) => formatVolume(valueLiters, volumeUnit),
      consumption: (valueLPer100km: number) =>
        formatConsumption(valueLPer100km, consumptionUnit),
      pricePerVolume: (value: number) =>
        `${formatCurrency(value, currency)}/${volumeUnit === "gal" ? "gal" : "L"}`,
      costPerDistance: (costPerKm: number) =>
        formatCurrency(costPerKmToDisplay(costPerKm, distanceUnit), currency),
    }),
    [currency, distanceUnit, volumeUnit, consumptionUnit],
  );
}

/** Notify the app that settings changed so all screens refresh currency etc. */
export function notifySettingsUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("garage-plus:settings-updated"));
  }
}
