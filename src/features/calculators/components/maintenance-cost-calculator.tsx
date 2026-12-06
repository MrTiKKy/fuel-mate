"use client";

import { useMemo } from "react";
import { useCurrency } from "@/components/providers/app-settings-provider";
import { FloatingField } from "@/components/shared/floating-field";
import { CalculatorShell } from "@/features/calculators/components/calculator-shell";
import { useCalculatorSession } from "@/features/calculators/hooks/use-calculator-session";
import {
  calcMaintenance,
  formatCalcCurrency,
  parsePositive,
} from "@/features/calculators/utils";

const INITIAL = {
  fuel: "",
  insurance: "",
  maintenance: "",
  roadTax: "",
  other: "",
  yearlyDistance: "",
};

export function MaintenanceCostCalculator() {
  const currency = useCurrency();
  const {
    values,
    setField,
    reset,
    hasInput,
    activeSavedId,
    activeSavedName,
    markSaved,
  } = useCalculatorSession("maintenance", INITIAL);

  const results = useMemo(() => {
    const fuel = parsePositive(values.fuel) ?? 0;
    const insurance = parsePositive(values.insurance) ?? 0;
    const maintenance = parsePositive(values.maintenance) ?? 0;
    const roadTax = parsePositive(values.roadTax) ?? 0;
    const other = parsePositive(values.other) ?? 0;
    const yearlyDistance = parsePositive(values.yearlyDistance) ?? undefined;

    if (!hasInput) {
      return [
        { label: "Monthly total", value: "—" },
        { label: "Yearly total", value: "—", emphasize: true },
        { label: "Cost per km", value: "—" },
      ];
    }

    const calc = calcMaintenance({
      fuel,
      insurance,
      maintenance,
      roadTax,
      other,
      yearlyDistance,
    });

    return [
      {
        label: "Monthly total",
        value: formatCalcCurrency(calc.monthlyTotal, currency),
      },
      {
        label: "Yearly total",
        value: formatCalcCurrency(calc.yearlyTotal, currency),
        emphasize: true,
      },
      {
        label: "Cost per km",
        value:
          calc.costPerKm == null
            ? "Add yearly distance"
            : formatCalcCurrency(calc.costPerKm, currency),
      },
    ];
  }, [values, hasInput, currency]);

  return (
    <CalculatorShell
      title="Maintenance cost"
      subtitle="Monthly ownership spend"
      calculatorType="maintenance"
      inputs={values}
      results={results}
      onReset={reset}
      canReset={hasInput}
      clipboardTitle="Maintenance cost"
      activeSavedId={activeSavedId}
      activeSavedName={activeSavedName}
      onSaved={markSaved}
    >
      <FloatingField
        label="Fuel (monthly)"
        value={values.fuel}
        onChange={(value) => setField("fuel", value)}
        min={0}
      />
      <FloatingField
        label="Insurance (monthly)"
        value={values.insurance}
        onChange={(value) => setField("insurance", value)}
        min={0}
      />
      <FloatingField
        label="Maintenance (monthly)"
        value={values.maintenance}
        onChange={(value) => setField("maintenance", value)}
        min={0}
      />
      <FloatingField
        label="Road tax (monthly)"
        value={values.roadTax}
        onChange={(value) => setField("roadTax", value)}
        min={0}
      />
      <FloatingField
        label="Other (monthly)"
        value={values.other}
        onChange={(value) => setField("other", value)}
        min={0}
      />
      <FloatingField
        label="Yearly distance (optional)"
        suffix="km"
        value={values.yearlyDistance}
        onChange={(value) => setField("yearlyDistance", value)}
        min={0}
      />
    </CalculatorShell>
  );
}
