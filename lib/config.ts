import type { ScenarioCategory, StressLabel } from "@/lib/types/scenario";

export const APP_CONFIG = {
  assumptions: {
    annualReturnRate: 0.07,
    annualCostGrowthRate: 0.03
  },
  duration: {
    minYears: 1,
    maxYears: 15
  },
  stress: {
    thresholds: {
      comfortable: 40,
      stretch: 70
    },
    burdenDenominators: {
      monthly: 6000,
      upfront: 75000,
      totalPerYear: 40000,
      opportunityCost: 300000
    },
    weights: {
      monthly: 42,
      upfront: 22,
      total: 24,
      opportunity: 12
    }
  },
  chartColors: {
    primary: "#0f766e",
    secondary: "#2563eb",
    positive: "#16a34a",
    negative: "#ef4444",
    grid: "#d9e3ef"
  },
  categories: {
    car: "Car",
    housing: "Housing",
    education: "Education",
    custom: "Custom"
  } satisfies Record<ScenarioCategory, string>,
  stressAppearance: {
    Comfortable: "success",
    Stretch: "warning",
    Risky: "danger"
  } satisfies Record<StressLabel, "success" | "warning" | "danger">,
  stressDescriptions: {
    Comfortable: "Manageable cash flow with room for surprises.",
    Stretch: "Doable, but tighter if income or expenses wobble.",
    Risky: "Heavy financial drag unless the lifestyle upside is compelling."
  } satisfies Record<StressLabel, string>,
  metricHelp: {
    monthly: "Estimated average monthly impact including recurring costs plus upfront costs spread across the modeled period.",
    total: "Gross cost over the full duration before subtracting resale, equity, or other terminal value.",
    net: "Gross cost minus the expected terminal value.",
    opportunity: "Estimated future value you forgo by spending these cash flows instead of investing them."
  }
} as const;
