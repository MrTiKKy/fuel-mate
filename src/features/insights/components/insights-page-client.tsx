"use client";

import Link from "next/link";
import { Lightbulb } from "lucide-react";
import { AppHeader } from "@/components/layout/app-header";
import { PageContainer } from "@/components/shared/page-container";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  InsightCard,
  InsightsLockedState,
} from "@/features/insights/components/insight-card";
import { useInsights } from "@/features/insights/hooks/use-insights";
import { MotionList, MotionItem } from "@/components/shared/motion";

export function InsightsPageClient() {
  const { unlock, insights, isLoading, error, refresh } = useInsights();

  return (
    <>
      <AppHeader
        title="Insights"
        subtitle={
          error
            ? "Couldn't load insights"
            : "Local recommendations from your garage"
        }
      />
      <PageContainer className="space-y-5 pb-10">
        {isLoading ? (
          <div className="space-y-3" aria-busy="true" aria-live="polite">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-28 rounded-3xl" />
            ))}
          </div>
        ) : null}

        {!isLoading && error ? (
          <EmptyState
            icon={Lightbulb}
            title="Couldn't load insights"
            description={error}
            action={
              <Button
                type="button"
                className="h-11 rounded-xl px-5"
                onClick={() => void refresh()}
              >
                Retry
              </Button>
            }
          />
        ) : null}

        {!isLoading && !error && !unlock.unlocked ? (
          <InsightsLockedState unlock={unlock} />
        ) : null}

        {!isLoading && !error && unlock.unlocked && insights.length === 0 ? (
          <div className="rounded-3xl border border-border/60 bg-card/80 px-5 py-12 text-center">
            <Lightbulb className="mx-auto size-7 text-primary" />
            <p className="mt-3 text-sm font-semibold">Looking good</p>
            <p className="mt-1 text-xs text-muted-foreground">
              No notable patterns right now. Keep logging and check back later.
            </p>
            <div className="mt-5 flex flex-col items-center justify-center gap-2 sm:flex-row">
              <Button asChild className="h-11 rounded-xl px-5">
                <Link href="/fuel">Add fuel entry</Link>
              </Button>
              <Button asChild variant="secondary" className="h-11 rounded-xl px-5">
                <Link href="/service">Log service</Link>
              </Button>
            </div>
          </div>
        ) : null}

        {!isLoading && !error && unlock.unlocked && insights.length > 0 ? (
          <MotionList className="space-y-3">
            {insights.map((insight) => (
              <MotionItem key={insight.id}>
                <InsightCard insight={insight} />
              </MotionItem>
            ))}
          </MotionList>
        ) : null}
      </PageContainer>
    </>
  );
}
