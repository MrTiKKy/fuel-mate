/** Policy helpers for ongoing IndexedDB → Neon push (ADR 0003). */

export const CLOUD_PUSH_DEBOUNCE_MS = 800;

export function shouldAttemptCloudPush(input: {
  dataMode: string | null | undefined;
  isOnline: boolean;
}): "push" | "skip-mode" | "skip-offline" {
  if (input.dataMode !== "cloud") return "skip-mode";
  if (!input.isOnline) return "skip-offline";
  return "push";
}

export function cloudPushFailureMessage(status?: number): {
  title: string;
  description: string;
} {
  if (status === 401) {
    return {
      title: "Cloud sync needs sign-in",
      description: "Your session may have expired. Sign in again, then retry.",
    };
  }
  if (status !== undefined && status >= 500) {
    return {
      title: "Cloud sync failed",
      description: "Server error while saving to the cloud. Retry when ready.",
    };
  }
  if (status !== undefined) {
    return {
      title: "Cloud sync failed",
      description: `Could not sync (HTTP ${status}). Check your connection and retry.`,
    };
  }
  return {
    title: "Cloud sync failed",
    description: "Network error while saving to the cloud. Retry when online.",
  };
}
