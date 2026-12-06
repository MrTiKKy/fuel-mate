"use client";

import { AlertCircle, Loader2 } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";

type LoadErrorStateProps = {
  /** Hook/page error message; falls back to a generic local-data copy. */
  message?: string | null;
  onRetry: () => void;
  isRetrying?: boolean;
  className?: string;
};

/**
 * Shared IndexedDB / page load failure UI — EmptyState + Retry.
 * Prefer this over toast-only when a full page would otherwise look empty.
 */
export function LoadErrorState({
  message,
  onRetry,
  isRetrying = false,
  className,
}: LoadErrorStateProps) {
  return (
    <EmptyState
      icon={AlertCircle}
      title="Couldn't load data"
      description={
        message?.trim() ||
        "Something went wrong while reading your local garage data."
      }
      className={className}
      action={
        <Button
          type="button"
          className="h-11 rounded-xl px-5"
          onClick={onRetry}
          disabled={isRetrying}
        >
          {isRetrying ? (
            <Loader2 className="size-4 animate-spin" aria-hidden />
          ) : null}
          Retry
        </Button>
      }
    />
  );
}
