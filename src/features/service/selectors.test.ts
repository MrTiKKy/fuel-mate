import { describe, expect, it } from "vitest";
import {
  DEFAULT_SERVICE_FILTERS,
  hasActiveServiceFilters,
} from "@/features/service/selectors";

describe("hasActiveServiceFilters", () => {
  it("is false for defaults", () => {
    expect(hasActiveServiceFilters(DEFAULT_SERVICE_FILTERS)).toBe(false);
  });

  it("detects vehicle, type, status, dates, and query", () => {
    expect(
      hasActiveServiceFilters({ ...DEFAULT_SERVICE_FILTERS, carId: "car-1" }),
    ).toBe(true);
    expect(
      hasActiveServiceFilters({ ...DEFAULT_SERVICE_FILTERS, type: "oil_change" }),
    ).toBe(true);
    expect(
      hasActiveServiceFilters({ ...DEFAULT_SERVICE_FILTERS, status: "overdue" }),
    ).toBe(true);
    expect(
      hasActiveServiceFilters({
        ...DEFAULT_SERVICE_FILTERS,
        dateFrom: "2026-01-01",
      }),
    ).toBe(true);
    expect(
      hasActiveServiceFilters({
        ...DEFAULT_SERVICE_FILTERS,
        dateTo: "2026-01-31",
      }),
    ).toBe(true);
    expect(
      hasActiveServiceFilters({ ...DEFAULT_SERVICE_FILTERS, query: "oil" }),
    ).toBe(true);
  });

  it("ignores whitespace-only query and empty dates", () => {
    expect(
      hasActiveServiceFilters({ ...DEFAULT_SERVICE_FILTERS, query: "  " }),
    ).toBe(false);
    expect(
      hasActiveServiceFilters({
        ...DEFAULT_SERVICE_FILTERS,
        dateFrom: "",
        dateTo: "   ",
      }),
    ).toBe(false);
  });
});
