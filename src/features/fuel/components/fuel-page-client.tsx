"use client";

import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AppHeader } from "@/components/layout/app-header";
import { LoadErrorState } from "@/components/shared/load-error-state";
import { PageContainer } from "@/components/shared/page-container";
import { Section } from "@/components/shared/section";
import { StatCard } from "@/components/shared/stat-card";
import { DeleteFuelDialog } from "@/features/fuel/components/delete-fuel-dialog";
import { FuelFab } from "@/features/fuel/components/fuel-fab";
import { FuelFormSheet } from "@/features/fuel/components/fuel-form-sheet";
import { FuelList } from "@/features/fuel/components/fuel-list";
import type { FuelAction } from "@/features/fuel/components/fuel-actions-menu";
import { useFuelEntries } from "@/features/fuel/hooks/use-fuel-entries";
import { formValuesToFuelInput } from "@/features/fuel/utils";
import { getCarDisplayName } from "@/features/cars/utils";
import { useFormatters } from "@/components/providers/app-settings-provider";
import type { FuelEntryFormValues } from "@/lib/validations/fuel";
import type { FuelEntry } from "@/types";
import { Droplets, Fuel, Gauge, Route } from "lucide-react";

export function FuelPageClient() {
  const fmt = useFormatters();
  const {
    entries,
    cars,
    selectedCarId,
    stats,
    isLoading,
    isPending,
    error,
    refresh,
    selectCar,
    createEntry,
    updateEntry,
    deleteEntry,
    duplicateEntry,
    run,
  } = useFuelEntries();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<FuelEntry | null>(null);
  const [deleting, setDeleting] = useState<FuelEntry | null>(null);

  const openCreate = () => {
    setEditing(null);
    setSheetOpen(true);
  };

  const handleAction = (entry: FuelEntry, action: FuelAction) => {
    switch (action) {
      case "edit":
        setEditing(entry);
        setSheetOpen(true);
        break;
      case "delete":
        setDeleting(entry);
        break;
      case "duplicate":
        run(() => duplicateEntry(entry));
        break;
    }
  };

  const handleSubmit = async (values: FuelEntryFormValues) => {
    const input = formValuesToFuelInput(values);
    if (editing) {
      await updateEntry(editing.id, input);
    } else {
      await createEntry(input);
    }
  };

  return (
    <>
      <AppHeader
        title="Fuel Log"
        subtitle={
          isLoading
            ? "Loading…"
            : selectedCarId
              ? `${entries.length} entr${entries.length === 1 ? "y" : "ies"}`
              : "Track fill-ups"
        }
      />

      <PageContainer className="space-y-5">
        {!isLoading && error ? (
          <LoadErrorState
            message={error}
            onRetry={() => void refresh()}
            isRetrying={isLoading}
          />
        ) : null}

        {!error && cars.length > 0 ? (
          <div className="space-y-3">
            <Select
              value={selectedCarId}
              onValueChange={(value) => void selectCar(value)}
            >
              <SelectTrigger
                className="h-12 w-full rounded-xl border-border/70 bg-card px-4 text-base"
                aria-label="Vehicle"
              >
                <SelectValue placeholder="Select vehicle" />
              </SelectTrigger>
              <SelectContent>
                {cars.map((car) => (
                  <SelectItem key={car.id} value={car.id}>
                    {getCarDisplayName(car)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {!isLoading && entries.length > 0 ? (
              <Section title="This vehicle">
                <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                  <StatCard
                    label="Fuel cost"
                    value={fmt.money(stats.totalFuelCost)}
                    icon={Droplets}
                  />
                  <StatCard
                    label="Volume"
                    value={fmt.volume(stats.totalLiters)}
                    icon={Fuel}
                  />
                  <StatCard
                    label="Avg. consumption"
                    value={
                      stats.averageConsumption > 0
                        ? fmt.consumption(stats.averageConsumption)
                        : "—"
                    }
                    icon={Gauge}
                  />
                  <StatCard
                    label="Distance"
                    value={fmt.distance(stats.distanceTravelled)}
                    icon={Route}
                    className="md:col-span-1"
                  />
                  <StatCard
                    label={`Cost / ${fmt.distanceUnit === "mi" ? "mi" : "km"}`}
                    value={
                      stats.costPerKm > 0
                        ? fmt.costPerDistance(stats.costPerKm)
                        : "—"
                    }
                  />
                  <StatCard
                    label={`Cost / 100 ${fmt.distanceUnit === "mi" ? "mi" : "km"}`}
                    value={
                      stats.costPer100Km > 0
                        ? fmt.costPerDistance(stats.costPer100Km)
                        : "—"
                    }
                  />
                </div>
              </Section>
            ) : null}
          </div>
        ) : null}

        {!error ? (
          <FuelList
            entries={entries}
            cars={cars}
            isLoading={isLoading}
            onAdd={openCreate}
            onAction={handleAction}
          />
        ) : null}
      </PageContainer>

      {!error && cars.length > 0 ? <FuelFab onClick={openCreate} /> : null}

      <FuelFormSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        cars={cars}
        entry={editing}
        defaultCarId={selectedCarId}
        onSubmit={handleSubmit}
      />

      <DeleteFuelDialog
        entry={deleting}
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        onConfirm={() => {
          if (!deleting) return;
          const id = deleting.id;
          const carId = deleting.carId;
          setDeleting(null);
          run(() => deleteEntry(id, carId));
        }}
      />

      {isPending ? (
        <span className="sr-only" aria-live="polite">
          Updating…
        </span>
      ) : null}
    </>
  );
}
