"use client";

import { toast } from "sonner";
import {
  collectLocalMigratePayload,
  getDataMode,
} from "@/features/auth/local-migrate";
import { invalidateCloudCache } from "@/lib/cloud/client-snapshot";
import {
  CLOUD_PUSH_DEBOUNCE_MS,
  cloudPushFailureMessage,
  shouldAttemptCloudPush,
} from "@/lib/cloud/push-policy";

let queue: Promise<void> = Promise.resolve();
let debounceTimer: ReturnType<typeof setTimeout> | null = null;
let offlineToastOpen = false;

/**
 * After a local write in cloud mode, schedule an IndexedDB dump → Neon push
 * (upsert + pruneMissing). Debounced + serial queue (ADR 0003).
 */
export function maybePushLocalToCloud() {
  if (typeof window === "undefined") return;
  if (getDataMode() !== "cloud") return;

  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    debounceTimer = null;
    enqueueCloudPush();
  }, CLOUD_PUSH_DEBOUNCE_MS);
}

/** Immediate push (used by toast Retry). Still serialized on the queue. */
export function retryCloudPushNow() {
  if (typeof window === "undefined") return;
  if (debounceTimer) {
    clearTimeout(debounceTimer);
    debounceTimer = null;
  }
  enqueueCloudPush();
}

function enqueueCloudPush() {
  queue = queue
    .then(() => runCloudPush())
    .catch((error) => {
      console.error("Cloud push error", error);
      notifyPushFailure();
    });
}

async function runCloudPush() {
  const decision = shouldAttemptCloudPush({
    dataMode: getDataMode(),
    isOnline: typeof navigator !== "undefined" ? navigator.onLine : true,
  });

  if (decision === "skip-mode") return;

  if (decision === "skip-offline") {
    if (!offlineToastOpen) {
      offlineToastOpen = true;
      toast.error("You're offline", {
        description: "Changes stay on this device until you're back online.",
        onDismiss: () => {
          offlineToastOpen = false;
        },
        onAutoClose: () => {
          offlineToastOpen = false;
        },
      });
    }
    return;
  }

  const local = await collectLocalMigratePayload();
  const res = await fetch("/api/migrate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      strategy: "merge",
      // Local dump is source of truth after AuthGate hydrate (ADR 0002).
      pruneMissing: true,
      cars: local.cars,
      fuelEntries: local.fuelEntries,
      serviceRecords: local.serviceRecords,
      documents: local.documents,
      documentFiles: local.documentFiles,
      savedCalculations: local.savedCalculations,
      settings: local.settings,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    console.error("Cloud push failed", body);
    notifyPushFailure(res.status);
    return;
  }

  invalidateCloudCache();
}

function notifyPushFailure(status?: number) {
  const message = cloudPushFailureMessage(status);
  toast.error(message.title, {
    description: message.description,
    action: {
      label: "Retry",
      onClick: () => retryCloudPushNow(),
    },
  });
}
