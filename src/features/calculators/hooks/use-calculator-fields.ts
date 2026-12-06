"use client";

import { useCallback, useMemo, useRef, useState } from "react";

export function useCalculatorFields<T extends Record<string, string>>(
  initial: T,
) {
  const baselineRef = useRef(initial);
  const [values, setValues] = useState<T>(initial);

  const setField = useCallback((key: keyof T, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  }, []);

  const reset = useCallback(() => {
    setValues(baselineRef.current);
  }, []);

  /**
   * Fill only still-empty fields from `patch`, and fold those fills into the
   * Reset baseline so Reset restores car defaults without wiping typed fields.
   */
  const prefillEmpty = useCallback((patch: Partial<T>) => {
    setValues((prev) => {
      const next = { ...prev };
      const baseline = { ...baselineRef.current };
      let changed = false;

      (Object.keys(patch) as (keyof T)[]).forEach((key) => {
        const candidate = patch[key];
        if (typeof candidate !== "string" || candidate.trim() === "") return;
        if (String(prev[key] ?? "").trim() !== "") return;
        next[key] = candidate as T[keyof T];
        baseline[key] = candidate as T[keyof T];
        changed = true;
      });

      if (!changed) return prev;
      baselineRef.current = baseline;
      return next;
    });
  }, []);

  const hasInput = useMemo(
    () =>
      Object.entries(values).some(([key, value]) => {
        const baseline = baselineRef.current[key as keyof T];
        return String(value).trim() !== String(baseline ?? "").trim();
      }),
    [values],
  );

  return { values, setField, reset, hasInput, setValues, prefillEmpty };
}
