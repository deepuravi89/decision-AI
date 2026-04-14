export type ScenarioCategory = "car" | "housing" | "education" | "custom";
export type StressLabel = "Comfortable" | "Stretch" | "Risky";

export type ScenarioPair = [ScenarioInput, ScenarioInput];

export type ScenarioInput = {
  id: string;
  name: string;
  category: ScenarioCategory;
  upfrontCost: number;
  monthlyCost: number;
  annualCost: number;
  durationYears: number;
  terminalValue: number;
  annualGrowthRate: number;
  opportunityReturnRate: number;
  notes: string;
};

export type ScenarioPreset = {
  id: string;
  label: string;
  description: string;
  scenarios: ScenarioPair;
};

export type ScenarioResult = {
  scenarioId: string;
  totalUpfrontCost: number;
  totalMonthlyRecurringCost: number;
  totalAnnualRecurringCost: number;
  totalRecurringCost: number;
  grossTotalCost: number;
  terminalValueOffset: number;
  netTotalCost: number;
  opportunityCost: number;
  estimatedMonthlyCashFlowImpact: number;
  stressScore: number;
  stressLabel: StressLabel;
  yearlyCumulativeCosts: YearlyCostPoint[];
  componentBreakdown: CostBreakdownItem[];
};

export type ComparisonMetrics = {
  scenarioA: ScenarioResult;
  scenarioB: ScenarioResult;
  cheaperScenarioId: string;
  saferScenarioId: string;
  netCostDifference: number;
  monthlyDifference: number;
  opportunityCostDifference: number;
};

export type YearlyCostPoint = {
  year: number;
  cumulativeGrossCost: number;
  cumulativeNetCost: number;
};

export type CostBreakdownItem = {
  name: string;
  value: number;
};

export type AiRecommendation = {
  headline: string;
  tradeoffs: string[];
  cashFlowAdvice: string;
  netWorthAdvice: string;
  balancedRecommendation: string;
};
