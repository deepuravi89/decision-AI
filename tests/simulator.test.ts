import { describe, expect, it } from "vitest";

import { calculateScenario, compareScenarios } from "@/lib/calculations/simulator";
import type { ScenarioInput } from "@/lib/types/scenario";

const createScenario = (overrides: Partial<ScenarioInput> = {}): ScenarioInput => ({
  id: "scenario-test",
  name: "Test Scenario",
  category: "custom",
  upfrontCost: 10000,
  monthlyCost: 500,
  annualCost: 1200,
  durationYears: 5,
  terminalValue: 3000,
  annualGrowthRate: 0,
  opportunityReturnRate: 0.07,
  notes: "",
  ...overrides
});

describe("calculateScenario", () => {
  it("computes the normal case correctly", () => {
    const result = calculateScenario(createScenario());

    expect(result.totalUpfrontCost).toBe(10000);
    expect(result.totalMonthlyRecurringCost).toBe(30000);
    expect(result.totalAnnualRecurringCost).toBe(6000);
    expect(result.grossTotalCost).toBe(46000);
    expect(result.netTotalCost).toBe(43000);
    expect(result.estimatedMonthlyCashFlowImpact).toBe(766.67);
    expect(result.stressLabel).toBe("Comfortable");
    expect(result.yearlyCumulativeCosts).toHaveLength(5);
    expect(result.yearlyCumulativeCosts.at(-1)?.cumulativeNetCost).toBe(43000);
  });

  it("handles a zero terminal value without reducing net cost", () => {
    const result = calculateScenario(createScenario({ terminalValue: 0 }));

    expect(result.terminalValueOffset).toBe(0);
    expect(result.netTotalCost).toBe(result.grossTotalCost);
  });

  it("increases recurring totals when annual growth is higher", () => {
    const base = calculateScenario(createScenario({ annualGrowthRate: 0.03 }));
    const higherGrowth = calculateScenario(createScenario({ annualGrowthRate: 0.08 }));

    expect(higherGrowth.totalMonthlyRecurringCost).toBeGreaterThan(base.totalMonthlyRecurringCost);
    expect(higherGrowth.totalAnnualRecurringCost).toBeGreaterThan(base.totalAnnualRecurringCost);
    expect(higherGrowth.netTotalCost).toBeGreaterThan(base.netTotalCost);
  });

  it("captures opportunity cost impact from return assumptions", () => {
    const noReturn = calculateScenario(createScenario({ opportunityReturnRate: 0 }));
    const higherReturn = calculateScenario(createScenario({ opportunityReturnRate: 0.1 }));

    expect(noReturn.opportunityCost).toBe(noReturn.grossTotalCost);
    expect(higherReturn.opportunityCost).toBeGreaterThan(noReturn.opportunityCost);
  });

  it("categorizes stress score across labels", () => {
    const comfortable = calculateScenario(
      createScenario({
        upfrontCost: 1000,
        monthlyCost: 150,
        annualCost: 200,
        terminalValue: 0,
        opportunityReturnRate: 0
      })
    );

    const stretch = calculateScenario(
      createScenario({
        upfrontCost: 25000,
        monthlyCost: 1800,
        annualCost: 2500,
        terminalValue: 5000,
        opportunityReturnRate: 0.05
      })
    );

    const risky = calculateScenario(
      createScenario({
        upfrontCost: 120000,
        monthlyCost: 5000,
        annualCost: 10000,
        terminalValue: 0,
        opportunityReturnRate: 0.07
      })
    );

    expect(comfortable.stressLabel).toBe("Comfortable");
    expect(stretch.stressLabel).toBe("Stretch");
    expect(risky.stressLabel).toBe("Risky");
    expect(risky.stressScore).toBe(100);
  });

  it("reduces final-year cumulative cost by terminal value only at the end", () => {
    const result = calculateScenario(
      createScenario({
        upfrontCost: 5000,
        monthlyCost: 1000,
        annualCost: 0,
        durationYears: 3,
        terminalValue: 12000,
        annualGrowthRate: 0,
        opportunityReturnRate: 0
      })
    );

    expect(result.yearlyCumulativeCosts[0]?.cumulativeNetCost).toBe(17000);
    expect(result.yearlyCumulativeCosts[1]?.cumulativeNetCost).toBe(29000);
    expect(result.yearlyCumulativeCosts[2]?.cumulativeNetCost).toBe(29000);
  });
});

describe("compareScenarios", () => {
  it("identifies the cheaper and safer scenario ids", () => {
    const affordable = createScenario({
      id: "affordable",
      name: "Affordable",
      upfrontCost: 2000,
      monthlyCost: 400,
      annualCost: 500,
      terminalValue: 1000,
      opportunityReturnRate: 0.03
    });

    const premium = createScenario({
      id: "premium",
      name: "Premium",
      upfrontCost: 25000,
      monthlyCost: 1600,
      annualCost: 3000,
      terminalValue: 5000,
      opportunityReturnRate: 0.08
    });

    const comparison = compareScenarios(affordable, premium);

    expect(comparison.cheaperScenarioId).toBe("affordable");
    expect(comparison.saferScenarioId).toBe("affordable");
    expect(comparison.monthlyDifference).toBeGreaterThan(0);
    expect(comparison.netCostDifference).toBeGreaterThan(0);
    expect(comparison.opportunityCostDifference).toBeGreaterThan(0);
  });
});
