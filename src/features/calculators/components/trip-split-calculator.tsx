"use client";

import { useMemo } from "react";
import { useCurrency } from "@/components/providers/app-settings-provider";
import { FloatingField } from "@/components/shared/floating-field";
import { CalculatorShell } from "@/features/calculators/components/calculator-shell";
import { useCalculatorSession } from "@/features/calculators/hooks/use-calculator-session";
import {
  calcTripSplit,
  formatCalcCurrency,
  parsePositive,
  parsePositiveRequired,
} from "@/features/calculators/utils";

const INITIAL = {
  tripCost: "",
  passengers: "",
  customWeights: "",
};

export function TripSplitCalculator() {
  const currency = useCurrency();
  const {
    values,
    setField,
    reset,
    hasInput,
    activeSavedId,
    activeSavedName,
    markSaved,
  } = useCalculatorSession("trip-split", INITIAL);

  const passengers = parsePositiveRequired(values.passengers);
  const passengersError =
    values.passengers.trim() !== "" &&
    (passengers === null ||
      !Number.isInteger(passengers) ||
      passengers < 1 ||
      passengers > 20)
      ? "Enter a whole number of passengers between 1 and 20."
      : null;

  const results = useMemo(() => {
    const tripCost = parsePositive(values.tripCost);

    if (
      tripCost === null ||
      passengers === null ||
      !Number.isInteger(passengers) ||
      passengers > 20
    ) {
      return [
        { label: "Cost per person", value: "—", emphasize: true },
        { label: "Split mode", value: "—" },
      ];
    }

    const weights = values.customWeights
      .split(/[, ]+/)
      .map((part) => Number(part.trim()))
      .filter((n) => Number.isFinite(n) && n >= 0);

    const calc = calcTripSplit({
      tripCost,
      passengers,
      weights: weights.length === passengers ? weights : undefined,
    });

    const rows = [
      {
        label: "Cost per person",
        value: formatCalcCurrency(calc.costPerPerson, currency),
        emphasize: true,
      },
      {
        label: "Split mode",
        value: calc.isCustom ? "Custom weights" : "Equal split",
      },
    ];

    if (calc.isCustom) {
      calc.shares.forEach((share, index) => {
        rows.push({
          label: `Person ${index + 1}`,
          value: formatCalcCurrency(share, currency),
          emphasize: false,
        });
      });
    }

    return rows;
  }, [values, passengers, currency]);

  return (
    <CalculatorShell
      title="Trip cost split"
      subtitle="Share costs fairly"
      calculatorType="trip-split"
      inputs={values}
      results={results}
      onReset={reset}
      canReset={hasInput}
      clipboardTitle="Trip cost split"
      activeSavedId={activeSavedId}
      activeSavedName={activeSavedName}
      onSaved={markSaved}
    >
      <FloatingField
        label="Trip cost"
        value={values.tripCost}
        onChange={(value) => setField("tripCost", value)}
        min={0}
      />
      <FloatingField
        label="Passengers"
        value={values.passengers}
        onChange={(value) => setField("passengers", value)}
        inputMode="numeric"
        step={1}
        min={1}
        max={20}
        placeholder="2"
      />
      {passengersError ? (
        <p className="px-1 text-xs text-destructive" role="status">
          {passengersError}
        </p>
      ) : null}
      <FloatingField
        label="Custom split weights"
        value={values.customWeights}
        onChange={(value) => setField("customWeights", value)}
        type="text"
        inputMode="text"
        placeholder="1, 1, 2"
      />
      <p className="px-1 text-xs text-muted-foreground">
        Optional: enter one weight per passenger, comma-separated (e.g. 1, 1,
        2). Leave empty for an equal split.
      </p>
    </CalculatorShell>
  );
}
