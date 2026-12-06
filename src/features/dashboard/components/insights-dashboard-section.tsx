"use client";

import Link from "next/link";
import { Lightbulb, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/features/dashboard/components/section-header";
import { FeaturedInsight } from "@/features/insights/components/insight-card";
import { INSIGHTS_UNLOCK_THRESHOLDS } from "@/features/insights/engine/generator";
import type { Insight, InsightsUnlockStatus } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";

type InsightsDashboardSectionProps = {
  unlock: InsightsUnlockStatus;
  featured: Insight | null;
  isLoading?: boolean;
};

export function InsightsDashboardSection({
  unlock,
  featured,
  isLoading,
}: InsightsDashboardSectionProps) {
  const { minFuel, minExpenses, minMonths } = INSIGHTS_UNLOCK_THRESHOLDS;

  return (
    <section className="space-y-3">
      <SectionHeader
        title="Insights"
        action={
          unlock.unlocked ? (
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="h-8 rounded-lg px-2 text-xs"
            >
              <Link href="/insights">View all</Link>
            </Button>
          ) : null
        }
      />

      {isLoading ? <Skeleton className="h-36 rounded-3xl" /> : null}

      {!isLoading && !unlock.unlocked ? (
        <div className="overflow-hidden rounded-3xl border border-border/60 bg-gradient-to-b from-primary/10 via-card/90 to-card/90 p-1">
          <div className="rounded-[1.35rem] bg-card/60 px-4 py-6 backdrop-blur-md">
            <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary/15 text-primary">
              <Sparkles className="size-5" />
            </span>
            <p className="mt-4 text-center text-sm font-semibold tracking-tight">
              Keep using Garage+ to unlock personalized insights.
            </p>
            <p className="mx-auto mt-2 max-w-xs text-center text-xs leading-relaxed text-muted-foreground">
              About {minMonths} months of history, or {minFuel} fuel entries, or{" "}
              {minExpenses} fuel+service expenses — calculated locally.
            </p>
            <div className="mx-auto mt-4 max-w-xs space-y-2 text-xs">
              <ProgressLine
                label="Fuel"
                value={unlock.fuelEntries}
                target={minFuel}
              />
              <ProgressLine
                label="Expenses"
                value={unlock.expenses}
                target={minExpenses}
              />
              <ProgressLine
                label="Months"
                value={unlock.monthsOfData}
                target={minMonths}
              />
            </div>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
              <Button asChild className="h-10 rounded-2xl">
                <Link href="/fuel">Add fuel</Link>
              </Button>
              <Button asChild variant="secondary" className="h-10 rounded-2xl">
                <Link href="/service">Log service</Link>
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {!isLoading && unlock.unlocked ? (
        featured ? (
          <FeaturedInsight insight={featured} />
        ) : (
          <div className="rounded-3xl border border-border/60 bg-card/80 px-4 py-8 text-center">
            <Lightbulb className="mx-auto size-6 text-primary" />
            <p className="mt-3 text-sm font-medium">No insights right now</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Keep logging activity — we&apos;ll surface patterns when they
              appear.
            </p>
            <Button asChild variant="secondary" className="mt-4 h-10 rounded-2xl">
              <Link href="/insights">View All Insights</Link>
            </Button>
          </div>
        )
      ) : null}
    </section>
  );
}

function ProgressLine({
  label,
  value,
  target,
}: {
  label: string;
  value: number;
  target: number;
}) {
  const capped = Math.min(value, target);
  const percent = target > 0 ? Math.min(100, (capped / target) * 100) : 0;
  return (
    <div className="space-y-1">
      <div className="flex justify-between gap-2">
        <span className="text-muted-foreground">{label}</span>
        <span className="tabular-nums font-medium">
          {capped}/{target}
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
