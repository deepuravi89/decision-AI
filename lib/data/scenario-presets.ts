import { APP_CONFIG } from "@/lib/config";
import type { ScenarioInput, ScenarioPreset } from "@/lib/types/scenario";

const baseScenario = (partial: Partial<ScenarioInput>): ScenarioInput => ({
  id: crypto.randomUUID(),
  name: "Scenario",
  category: "custom",
  upfrontCost: 0,
  monthlyCost: 0,
  annualCost: 0,
  durationYears: 5,
  terminalValue: 0,
  annualGrowthRate: APP_CONFIG.assumptions.annualCostGrowthRate,
  opportunityReturnRate: APP_CONFIG.assumptions.annualReturnRate,
  notes: "",
  ...partial
});

export const scenarioPresets: ScenarioPreset[] = [
  {
    id: "tesla-upgrade",
    label: "Keep Model 3 vs Buy Model S",
    description: "Compare a lower-burn ownership path against a premium upgrade.",
    scenarios: [
      baseScenario({
        id: "keep-model-3",
        name: "Keep Model 3",
        category: "car",
        upfrontCost: 1800,
        monthlyCost: 540,
        annualCost: 1600,
        durationYears: 5,
        terminalValue: 24000,
        notes: "Assumes the car is already owned, with ongoing insurance, charging, tires, and moderate maintenance."
      }),
      baseScenario({
        id: "buy-model-s",
        name: "Buy Model S",
        category: "car",
        upfrontCost: 18500,
        monthlyCost: 1260,
        annualCost: 2600,
        durationYears: 5,
        terminalValue: 42000,
        notes: "Includes sales tax, delivery fees, higher insurance, and a larger depreciation curve in exchange for comfort and performance."
      })
    ]
  },
  {
    id: "rent-vs-buy",
    label: "Rent vs Buy House",
    description: "Balance flexibility, cash flow, and long-term equity.",
    scenarios: [
      baseScenario({
        id: "rent-townhome",
        name: "Keep Renting",
        category: "housing",
        upfrontCost: 6500,
        monthlyCost: 3100,
        annualCost: 900,
        durationYears: 5,
        terminalValue: 0,
        notes: "Security deposit, renter's insurance, annual rent increases, and modest move-in costs with flexibility preserved."
      }),
      baseScenario({
        id: "buy-house",
        name: "Buy House",
        category: "housing",
        upfrontCost: 118000,
        monthlyCost: 4380,
        annualCost: 9600,
        durationYears: 5,
        terminalValue: 155000,
        notes: "Assumes 20% down, closing costs, property tax, maintenance, and partial equity recovery after selling."
      })
    ]
  },
  {
    id: "preschool-days",
    label: "3-day vs 5-day preschool",
    description: "Compare affordability versus schedule relief and childcare coverage.",
    scenarios: [
      baseScenario({
        id: "three-day",
        name: "3-day Preschool",
        category: "education",
        upfrontCost: 900,
        monthlyCost: 860,
        annualCost: 700,
        durationYears: 3,
        terminalValue: 0,
        notes: "Includes registration, supplies, and lighter tuition, but still assumes occasional backup care."
      }),
      baseScenario({
        id: "five-day",
        name: "5-day Preschool",
        category: "education",
        upfrontCost: 1200,
        monthlyCost: 1480,
        annualCost: 900,
        durationYears: 3,
        terminalValue: 0,
        notes: "Higher tuition and fees with stronger weekday coverage and more predictable workday support."
      })
    ]
  }
];

export const defaultScenarioPair = scenarioPresets[0].scenarios;
