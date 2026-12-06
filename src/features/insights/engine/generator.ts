import "@/features/insights/rules";
import { getRegisteredInsightRules } from "@/features/insights/engine/registry";
import type {
  InsightContext,
  InsightEngineResult,
} from "@/features/insights/engine/types";
import type { InsightsUnlockStatus } from "@/types";

/** Shared unlock thresholds — keep UI copy in sync with evaluateUnlockStatus. */
export const INSIGHTS_UNLOCK_THRESHOLDS = {
  minMonths: 3,
  minExpenses: 10,
  minFuel: 10,
} as const;

export function evaluateUnlockStatus(
  ctx: InsightContext,
): InsightsUnlockStatus {
  const fuelEntries = ctx.fuelEntries.length;
  // Expenses = fuel + service only (documents do not count toward unlock).
  const expenses = fuelEntries + ctx.serviceRecords.length;

  const timestamps = [
    ...ctx.fuelEntries.map((e) => new Date(e.date).getTime()),
    ...ctx.serviceRecords.map((r) => new Date(r.dateCompleted).getTime()),
  ].filter((t) => Number.isFinite(t));

  let monthsOfData = 0;
  if (timestamps.length > 0) {
    const min = Math.min(...timestamps);
    const max = Math.max(...timestamps, ctx.now.getTime());
    monthsOfData = Math.max(
      1,
      Math.round((max - min) / (1000 * 60 * 60 * 24 * 30)),
    );
  }

  const unlocked =
    monthsOfData >= INSIGHTS_UNLOCK_THRESHOLDS.minMonths ||
    expenses >= INSIGHTS_UNLOCK_THRESHOLDS.minExpenses ||
    fuelEntries >= INSIGHTS_UNLOCK_THRESHOLDS.minFuel;

  return {
    unlocked,
    fuelEntries,
    expenses,
    monthsOfData,
    reason: unlocked
      ? undefined
      : "Keep using Garage+ to unlock personalized insights.",
  };
}

/**
 * Insight Generator — runs all registered rules against local data.
 * Add new rules via registerInsightRule() without changing this file.
 */
export function generateInsights(ctx: InsightContext): InsightEngineResult {
  const unlock = evaluateUnlockStatus(ctx);
  if (!unlock.unlocked) {
    return { unlock, insights: [], featured: null };
  }

  const insights = getRegisteredInsightRules()
    .map((rule) => {
      try {
        return rule.evaluate(ctx);
      } catch {
        return null;
      }
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .sort((a, b) => {
      const rank = { critical: 0, warning: 1, info: 2, positive: 3 };
      return rank[a.severity] - rank[b.severity];
    });

  return {
    unlock,
    insights,
    featured: insights[0] ?? null,
  };
}
