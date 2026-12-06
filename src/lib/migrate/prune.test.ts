import { describe, expect, it } from "vitest";
import {
  collectKeepIds,
  idsMissingFromKeep,
  shouldPruneMissing,
} from "@/lib/migrate/prune";

describe("idsMissingFromKeep", () => {
  it("returns cloud ids not present locally", () => {
    expect(idsMissingFromKeep(["a", "b", "c"], ["a", "c"])).toEqual(["b"]);
  });

  it("returns all existing when keep is empty", () => {
    expect(idsMissingFromKeep(["a", "b"], [])).toEqual(["a", "b"]);
  });

  it("returns empty when sets match", () => {
    expect(idsMissingFromKeep(["a"], ["a"])).toEqual([]);
  });
});

describe("collectKeepIds", () => {
  it("extracts string ids and drops blanks", () => {
    const ids = collectKeepIds({
      cars: [{ id: "car-1" }, { id: "" }, {}],
      fuelEntries: [{ id: "fuel-1" }],
      serviceRecords: [],
      documents: [{ id: "doc-1" }],
      documentFiles: [{ id: "file-1" }],
      savedCalculations: [{ id: "calc-1" }],
    });

    expect(ids.cars).toEqual(["car-1"]);
    expect(ids.fuelEntries).toEqual(["fuel-1"]);
    expect(ids.serviceRecords).toEqual([]);
    expect(ids.documents).toEqual(["doc-1"]);
    expect(ids.documentFiles).toEqual(["file-1"]);
    expect(ids.savedCalculations).toEqual(["calc-1"]);
  });
});

describe("shouldPruneMissing", () => {
  it("is opt-in only", () => {
    expect(shouldPruneMissing(undefined)).toBe(false);
    expect(shouldPruneMissing(false)).toBe(false);
    expect(shouldPruneMissing(true)).toBe(true);
  });
});
