"use client";

import Link from "next/link";
import { Lightbulb, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { INSIGHTS_UNLOCK_THRESHOLDS } from "@/features/insights/engine/generator";
import type { Insight, InsightsUnlockStatus } from "@/types";

export function InsightCard({
  insight,
  featured = false,
}: {
  insight: Insight;
  featured?: boolean;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.article
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "rounded-3xl border border-border/60 bg-card/90 p-4 backdrop-blur-md",
        featured && "border-primary/30 bg-primary/5",
      )}
    >
      <div className="flex items-center gap-2">
        <Badge variant="secondary" className="rounded-lg capitalize">
          {insight.category.replace("_", " ")}
        </Badge>
        <Badge
          className={cn(
            "rounded-lg capitalize hover:bg-inherit",
            insight.severity === "positive" && "bg-success/15 text-success",
            insight.severity === "warning" && "bg-warning/20 text-warning",
            insight.severity === "critical" &&
              "bg-destructive/15 text-destructive",
            insight.severity === "info" && "bg-primary/15 text-primary",
          )}
        >
          {insight.severity}
        </Badge>
      </div>
      <h3 className="mt-3 text-sm font-semibold tracking-tight leading-snug">
        {insight.title}
      </h3>
      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
        {insight.description}
      </p>
    </motion.article>
  );
}

function UnlockProgressRow({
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
    <div className="space-y-1.5 text-left">
      <div className="flex items-center justify-between gap-3 text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium tabular-nums">
          {capped}/{target}
        </span>
      </div>
      <div
        className="h-1.5 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={target}
        aria-valuenow={capped}
        aria-label={label}
      >
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

export function InsightsLockedState({
  unlock,
}: {
  unlock: InsightsUnlockStatus;
}) {
  const { minFuel, minExpenses, minMonths } = INSIGHTS_UNLOCK_THRESHOLDS;

  return (
    <EmptyState
      icon={Sparkles}
      title="Keep using Garage+ to unlock personalized insights."
      description={`Unlock with about ${minMonths} months of history, or ${minFuel} fuel entries, or ${minExpenses} fuel+service expenses — calculated on your device.`}
      suggestion="No AI. Pure local math from your garage data."
      action={
        <div className="mx-auto w-full max-w-sm space-y-4">
          <div className="space-y-3 rounded-2xl border border-border/60 bg-card/70 px-4 py-3 text-left">
            <UnlockProgressRow
              label="Fuel entries"
              value={unlock.fuelEntries}
              target={minFuel}
            />
            <UnlockProgressRow
              label="Fuel + service expenses"
              value={unlock.expenses}
              target={minExpenses}
            />
            <UnlockProgressRow
              label="Months of history"
              value={unlock.monthsOfData}
              target={minMonths}
            />
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Button asChild className="h-11 rounded-xl px-5">
              <Link href="/fuel">Add fuel entry</Link>
            </Button>
            <Button asChild variant="secondary" className="h-11 rounded-xl px-5">
              <Link href="/service">Log service</Link>
            </Button>
          </div>
        </div>
      }
    />
  );
}

export function FeaturedInsight({
  insight,
}: {
  insight: Insight | null;
  lockedReason?: string;
}) {
  if (!insight) {
    return (
      <div className="rounded-3xl border border-dashed border-border/70 bg-card/50 px-4 py-8 text-center">
        <Lightbulb className="mx-auto size-6 text-primary" />
        <p className="mt-3 text-sm font-medium">No insights yet</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Keep logging fuel, service, and documents.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <InsightCard insight={insight} featured />
      <Button asChild variant="secondary" className="h-11 w-full rounded-2xl">
        <Link href="/insights">View All Insights</Link>
      </Button>
    </div>
  );
}
