"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useCalculatorFields } from "@/features/calculators/hooks/use-calculator-fields";
import {
  loadCalculatorPrefillDefaults,
  type CalculatorPrefillDefaults,
} from "@/features/calculators/prefill";
import * as savedRepo from "@/features/calculators/repository";
import type { CalculatorId } from "@/features/calculators/constants";

function readSavedIdFromUrl(): string | null {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get("saved");
}

export type CalculatorPrefillMapping<T extends Record<string, string>> = {
  [K in keyof CalculatorPrefillDefaults]?: keyof T & string;
};

/**
 * Calculator field state with optional restore from a saved calculation (?saved=id)
 * and one-shot prefill from the active car / latest fuel entry.
 */
export function useCalculatorSession<T extends Record<string, string>>(
  calculatorType: CalculatorId,
  initial: T,
  options?: { prefill?: CalculatorPrefillMapping<T> },
) {
  const fields = useCalculatorFields(initial);
  const [activeSavedId, setActiveSavedId] = useState<string | null>(null);
  const [activeSavedName, setActiveSavedName] = useState<string | null>(null);
  const loadedRef = useRef<string | null>(null);
  const prefilledRef = useRef(false);
  const prefill = options?.prefill;

  useEffect(() => {
    const savedId = readSavedIdFromUrl();
    if (!savedId || loadedRef.current === savedId) return;
    loadedRef.current = savedId;

    void savedRepo.getSavedCalculation(savedId).then((saved) => {
      if (!saved || saved.calculatorType !== calculatorType) return;
      // Saved restore wins over car prefill; keep INITIAL as Reset baseline.
      fields.setValues({ ...initial, ...saved.inputs } as T);
      setActiveSavedId(saved.id);
      setActiveSavedName(saved.name);
    });
    // Load once when mounting / restoring a saved calculation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [calculatorType]);

  useEffect(() => {
    if (!prefill || prefilledRef.current) return;
    // Prefer an explicit saved restore when the URL asks for one.
    if (readSavedIdFromUrl()) return;

    let cancelled = false;
    void loadCalculatorPrefillDefaults().then((defaults) => {
      if (cancelled || prefilledRef.current) return;
      prefilledRef.current = true;

      const patch = {} as Partial<T>;
      (Object.keys(prefill) as (keyof CalculatorPrefillDefaults)[]).forEach(
        (sourceKey) => {
          const fieldKey = prefill[sourceKey];
          if (!fieldKey) return;
          const candidate = defaults[sourceKey];
          if (!candidate) return;
          patch[fieldKey] = candidate as T[typeof fieldKey];
        },
      );

      if (Object.keys(patch).length === 0) return;
      fields.prefillEmpty(patch);
    });

    return () => {
      cancelled = true;
    };
    // Prefill once per mount for this calculator.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [calculatorType]);

  const markSaved = useCallback((id: string, name: string) => {
    setActiveSavedId(id);
    setActiveSavedName(name);
  }, []);

  const clearSaved = useCallback(() => {
    setActiveSavedId(null);
    setActiveSavedName(null);
  }, []);

  const reset = useCallback(() => {
    fields.reset();
    clearSaved();
  }, [fields, clearSaved]);

  return {
    ...fields,
    reset,
    activeSavedId,
    activeSavedName,
    markSaved,
    clearSaved,
  };
}
