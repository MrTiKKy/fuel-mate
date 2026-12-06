import { describe, expect, it } from "vitest";
import {
  CLOUD_PUSH_DEBOUNCE_MS,
  cloudPushFailureMessage,
  shouldAttemptCloudPush,
} from "@/lib/cloud/push-policy";

describe("shouldAttemptCloudPush", () => {
  it("skips when not in cloud mode", () => {
    expect(
      shouldAttemptCloudPush({ dataMode: "local", isOnline: true }),
    ).toBe("skip-mode");
  });

  it("skips when offline in cloud mode", () => {
    expect(
      shouldAttemptCloudPush({ dataMode: "cloud", isOnline: false }),
    ).toBe("skip-offline");
  });

  it("pushes when cloud + online", () => {
    expect(
      shouldAttemptCloudPush({ dataMode: "cloud", isOnline: true }),
    ).toBe("push");
  });
});

describe("cloudPushFailureMessage", () => {
  it("special-cases 401 and 5xx", () => {
    expect(cloudPushFailureMessage(401).title).toMatch(/sign-in/i);
    expect(cloudPushFailureMessage(503).description).toMatch(/server/i);
  });

  it("handles network errors without status", () => {
    expect(cloudPushFailureMessage().description).toMatch(/network/i);
  });
});

describe("CLOUD_PUSH_DEBOUNCE_MS", () => {
  it("is a short positive debounce", () => {
    expect(CLOUD_PUSH_DEBOUNCE_MS).toBeGreaterThan(0);
    expect(CLOUD_PUSH_DEBOUNCE_MS).toBeLessThanOrEqual(2000);
  });
});
