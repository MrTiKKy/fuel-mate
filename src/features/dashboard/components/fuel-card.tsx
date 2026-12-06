"use client";

import Link from "next/link";
import { Droplets, Gauge, Route } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useFormatters } from "@/components/providers/app-settings-provider";
import { formatFuelDate, getFuelTypeLabel } from "@/features/fuel/utils";
import { cn } from "@/lib/utils";
import type { FuelEntry } from "@/types";
import { distanceUnitLabel, volumeUnitLabel } from "@/lib/formatters";

type FuelCardProps = {
  entry: FuelEntry;
  className?: string;
};

/** Dashboard last-fuel-entry card (not the fuel list card). */
export function FuelCard({ entry, className }: FuelCardProps) {
  const fmt = useFormatters();
  const volumeLabel = volumeUnitLabel(fmt.volumeUnit);
  const distanceLabel = distanceUnitLabel(fmt.distanceUnit);

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-3xl border border-border/60 bg-card/90 p-5",
        "animate-[slide-up_0.35s_cubic-bezier(0.16,1,0.3,1)]",
        className,
      )}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-primary/8 to-transparent" />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-muted-foreground">
            Last fill-up
          </p>
          <h3 className="mt-1 text-base font-semibold tracking-tight">
            {formatFuelDate(entry.date)}
          </h3>
          <p className="mt-1.5 text-xs text-muted-foreground">
            {getFuelTypeLabel(entry.fuelType)}
          </p>
        </div>
        {entry.isFullTank ? (
          <Badge className="rounded-lg bg-primary/15 text-primary hover:bg-primary/15">
            Full tank
          </Badge>
        ) : null}
      </div>

      <div className="relative mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        <Metric label="Fuel" value={fmt.volume(entry.liters)} />
        <Metric
          label={`Price / ${volumeLabel}`}
          value={fmt.pricePerVolume(entry.pricePerLiter)}
        />
        <Metric label="Total" value={fmt.money(entry.totalCost)} />
        <Metric
          label="Distance"
          value={fmt.distance(entry.distanceSinceLastRefuel || 0)}
          icon={Route}
        />
        <Metric
          label="Consumption"
          value={
            entry.consumption != null && entry.consumption > 0
              ? fmt.consumption(entry.consumption)
              : "—"
          }
          icon={Gauge}
        />
        <Metric
          label={`Cost / ${distanceLabel}`}
          value={
            entry.costPerKm != null
              ? fmt.costPerDistance(entry.costPerKm)
              : "—"
          }
          icon={Droplets}
        />
      </div>

      <Button asChild className="mt-5 h-11 w-full rounded-2xl">
        <Link href={`/fuel/${entry.id}`}>View Details</Link>
      </Button>
    </div>
  );
}

function Metric({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon?: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="rounded-2xl border border-border/50 bg-background/50 px-3 py-2.5">
      <p className="flex items-center gap-1 text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
        {Icon ? <Icon className="size-3" /> : null}
        {label}
      </p>
      <p className="mt-0.5 text-sm font-semibold tabular-nums">{value}</p>
    </div>
  );
}
