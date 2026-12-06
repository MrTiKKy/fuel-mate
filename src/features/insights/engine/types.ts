import type {
  Car,
  ConsumptionUnit,
  FuelEntry,
  Insight,
  InsightCategory,
  InsightsUnlockStatus,
  ServiceRecord,
  VehicleDocument,
  VolumeUnit,
} from "@/types";

export type InsightContext = {
  now: Date;
  currency: string;
  volumeUnit: VolumeUnit;
  consumptionUnit: ConsumptionUnit;
  cars: Car[];
  fuelEntries: FuelEntry[];
  serviceRecords: ServiceRecord[];
  documents: VehicleDocument[];
};

export type InsightRule = {
  id: string;
  category: InsightCategory;
  /** Evaluate against local data. Return null when not applicable. */
  evaluate: (ctx: InsightContext) => Insight | null;
};

export type InsightEngineResult = {
  unlock: InsightsUnlockStatus;
  insights: Insight[];
  featured: Insight | null;
};
