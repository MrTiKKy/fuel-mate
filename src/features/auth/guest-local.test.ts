import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  clearGuestLocal,
  enableGuestLocal,
  getDataMode,
  GUEST_LOCAL_KEY,
  isGuestLocal,
  setDataMode,
} from "@/features/auth/local-migrate";

function installMemoryLocalStorage() {
  const store = new Map<string, string>();
  const localStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
  };
  vi.stubGlobal("localStorage", localStorage);
  vi.stubGlobal("window", { localStorage });
}

describe("guest local mode", () => {
  beforeEach(() => {
    installMemoryLocalStorage();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("defaults to not guest and local data mode", () => {
    expect(isGuestLocal()).toBe(false);
    expect(getDataMode()).toBe("local");
  });

  it("enableGuestLocal sets flag and forces local mode", () => {
    localStorage.setItem("garage-plus:data-mode", "cloud");
    enableGuestLocal();
    expect(localStorage.getItem(GUEST_LOCAL_KEY)).toBe("1");
    expect(isGuestLocal()).toBe(true);
    expect(getDataMode()).toBe("local");
  });

  it("clearGuestLocal removes the flag only", () => {
    enableGuestLocal();
    clearGuestLocal();
    expect(isGuestLocal()).toBe(false);
    expect(getDataMode()).toBe("local");
  });

  it("setDataMode can restore cloud after guest", () => {
    enableGuestLocal();
    clearGuestLocal();
    setDataMode("cloud");
    expect(getDataMode()).toBe("cloud");
  });
});

