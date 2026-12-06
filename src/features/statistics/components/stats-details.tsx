"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { useFormatters } from "@/components/providers/app-settings-provider";
import { formatFuelDate } from "@/features/fuel/utils";
import type { StatisticsSnapshot } from "@/features/statistics/selectors";
import { cn } from "@/lib/utils";

const HISTORY_PREVIEW = 12;

type StatsDetailsProps = {
  snapshot: Pick<
    StatisticsSnapshot,
    | "fuelCostHistory"
    | "consumptionHistory"
    | "monthly"
    | "yearlyBreakdown"
  >;
};

export function StatsDetails({ snapshot }: StatsDetailsProps) {
  const fmt = useFormatters();
  const [showAllFuelCost, setShowAllFuelCost] = useState(false);
  const [showAllConsumption, setShowAllConsumption] = useState(false);

  const fuelRows = showAllFuelCost
    ? snapshot.fuelCostHistory
    : snapshot.fuelCostHistory.slice(0, HISTORY_PREVIEW);
  const consumptionRows = showAllConsumption
    ? snapshot.consumptionHistory
    : snapshot.consumptionHistory.slice(0, HISTORY_PREVIEW);

  return (
    <div className="space-y-2">
      <Expandable title="Fuel cost history" panelId="stats-fuel-cost-history">
        {snapshot.fuelCostHistory.length === 0 ? (
          <EmptyRow />
        ) : (
          <>
            <ul className="space-y-2">
              {fuelRows.map((row) => (
                <li
                  key={row.id}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-medium">{formatFuelDate(row.date)}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {row.station ? `${row.station} · ` : ""}
                      {fmt.volume(row.liters)}
                    </p>
                  </div>
                  <p className="shrink-0 font-medium">
                    {fmt.money(row.totalCost)}
                  </p>
                </li>
              ))}
            </ul>
            <HistoryFooter
              total={snapshot.fuelCostHistory.length}
              expanded={showAllFuelCost}
              onToggle={() => setShowAllFuelCost((value) => !value)}
            />
          </>
        )}
      </Expandable>

      <Expandable
        title="Consumption history"
        panelId="stats-consumption-history"
      >
        {snapshot.consumptionHistory.length === 0 ? (
          <EmptyRow />
        ) : (
          <>
            <ul className="space-y-2">
              {consumptionRows.map((row) => (
                <li
                  key={row.id}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <div>
                    <p className="font-medium">{formatFuelDate(row.date)}</p>
                    <p className="text-xs text-muted-foreground">
                      {fmt.distance(row.distance)} · {fmt.volume(row.liters)}
                    </p>
                  </div>
                  <p className="font-medium">
                    {fmt.consumption(row.consumption)}
                  </p>
                </li>
              ))}
            </ul>
            <HistoryFooter
              total={snapshot.consumptionHistory.length}
              expanded={showAllConsumption}
              onToggle={() => setShowAllConsumption((value) => !value)}
            />
          </>
        )}
      </Expandable>

      <Expandable title="Monthly breakdown" panelId="stats-monthly-breakdown">
        {snapshot.monthly.length === 0 ? (
          <EmptyRow />
        ) : (
          <ul className="space-y-2">
            {[...snapshot.monthly].reverse().map((row) => (
              <li key={row.key} className="rounded-xl bg-muted/40 px-3 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium">{row.label}</p>
                  <p className="text-sm font-medium">{fmt.money(row.fuelCost)}</p>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {fmt.distance(row.distance)} · {fmt.volume(row.liters)} ·{" "}
                  {row.stops} stops
                </p>
              </li>
            ))}
          </ul>
        )}
      </Expandable>

      <Expandable title="Yearly breakdown" panelId="stats-yearly-breakdown">
        {snapshot.yearlyBreakdown.length === 0 ? (
          <EmptyRow />
        ) : (
          <ul className="space-y-2">
            {[...snapshot.yearlyBreakdown].reverse().map((row) => (
              <li key={row.key} className="rounded-xl bg-muted/40 px-3 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium">{row.label}</p>
                  <p className="text-sm font-medium">{fmt.money(row.fuelCost)}</p>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {fmt.distance(row.distance)} · {fmt.volume(row.liters)} ·{" "}
                  {row.stops} stops
                  {row.avgConsumption > 0
                    ? ` · ${fmt.consumption(row.avgConsumption)}`
                    : ""}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Expandable>
    </div>
  );
}

function HistoryFooter({
  total,
  expanded,
  onToggle,
}: {
  total: number;
  expanded: boolean;
  onToggle: () => void;
}) {
  if (total <= HISTORY_PREVIEW) {
    return (
      <p className="pt-2 text-xs text-muted-foreground">
        <Link href="/fuel" className="underline-offset-4 hover:underline">
          Open Fuel log
        </Link>
      </p>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-2 text-xs">
      <button
        type="button"
        className="font-medium text-primary underline-offset-4 hover:underline"
        onClick={onToggle}
      >
        {expanded ? "Show less" : `Show all ${total}`}
      </button>
      <Link
        href="/fuel"
        className="text-muted-foreground underline-offset-4 hover:underline"
      >
        Open Fuel log
      </Link>
    </div>
  );
}

function Expandable({
  title,
  children,
  panelId,
}: {
  title: string;
  children: React.ReactNode;
  panelId: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="overflow-hidden rounded-2xl border border-border/70 bg-card">
      <button
        type="button"
        className="flex h-12 w-full items-center justify-between gap-3 px-4 text-left"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={panelId}
      >
        <span className="text-sm font-semibold tracking-tight">{title}</span>
        <ChevronDown
          className={cn(
            "size-4 text-muted-foreground transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </button>
      {open ? (
        <div id={panelId} className="border-t border-border/60 px-4 py-3">
          {children}
        </div>
      ) : null}
    </div>
  );
}

function EmptyRow() {
  return <p className="text-sm text-muted-foreground">No data in this range.</p>;
}
