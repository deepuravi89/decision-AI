import { APP_CONFIG } from "@/lib/config";
import type {
  ComparisonMetrics,
  ScenarioInput,
  ScenarioResult
} from "@/lib/types/scenario";

const roundCurrency = (value: number) => Math.round(value * 100) / 100;

const projectRecurringSeries = (
  baseAmount: number,
  annualGrowthRate: number,
  durationYears: number,
  paymentsPerYear: number
) => {
  const series: number[] = [];

  for (let year = 0; year < durationYears; year += 1) {
    const yearlyMultiplier = Math.pow(1 + annualGrowthRate, year);
    const grownAmount = baseAmount * yearlyMultiplier;

    if (paymentsPerYear === 12) {
      for (let month = 0; month < 12; month += 1) {
        series.push(grownAmount);
      }
    } else {
      series.push(grownAmount);
    }
  }

  return series;
};

const futureValueOfSeries = (cashFlows: number[], annualReturnRate: number) => {
  const monthlyReturnRate = Math.pow(1 + annualReturnRate, 1 / 12) - 1;

  return cashFlows.reduce((futureValue, cashFlow, index) => {
    const monthsRemaining = cashFlows.length - index - 1;
    return futureValue + cashFlow * Math.pow(1 + monthlyReturnRate, monthsRemaining);
  }, 0);
};

const buildMonthlyOpportunitySeries = (
  upfrontCost: number,
  monthlySeries: number[],
  annualSeries: number[]
) => {
  const timeline = monthlySeries.map((value) => value);

  annualSeries.forEach((value, index) => {
    const monthIndex = index * 12 + 11;
    timeline[monthIndex] = (timeline[monthIndex] ?? 0) + value;
  });

  timeline.unshift(upfrontCost);
  return timeline;
};

const stressLabelForScore = (score: number): ScenarioResult["stressLabel"] => {
  if (score < APP_CONFIG.stress.thresholds.comfortable) {
    return "Comfortable";
  }

  if (score < APP_CONFIG.stress.thresholds.stretch) {
    return "Stretch";
  }

  return "Risky";
};

export const calculateScenario = (scenario: ScenarioInput): ScenarioResult => {
  const annualGrowthRate =
    scenario.annualGrowthRate ?? APP_CONFIG.assumptions.annualCostGrowthRate;
  const annualReturnRate =
    scenario.opportunityReturnRate ?? APP_CONFIG.assumptions.annualReturnRate;

  const monthlySeries = projectRecurringSeries(
    scenario.monthlyCost,
    annualGrowthRate,
    scenario.durationYears,
    12
  );
  const annualSeries = projectRecurringSeries(
    scenario.annualCost,
    annualGrowthRate,
    scenario.durationYears,
    1
  );

  const totalMonthlyRecurringCost = monthlySeries.reduce((sum, value) => sum + value, 0);
  const totalAnnualRecurringCost = annualSeries.reduce((sum, value) => sum + value, 0);
  const totalRecurringCost = totalMonthlyRecurringCost + totalAnnualRecurringCost;
  const grossTotalCost = scenario.upfrontCost + totalRecurringCost;
  const netTotalCost = grossTotalCost - scenario.terminalValue;

  const opportunityCashFlows = buildMonthlyOpportunitySeries(
    scenario.upfrontCost,
    monthlySeries,
    annualSeries
  );

  const opportunityCost = futureValueOfSeries(opportunityCashFlows, annualReturnRate);
  const estimatedMonthlyCashFlowImpact =
    (scenario.upfrontCost / Math.max(1, scenario.durationYears * 12)) +
    totalRecurringCost / Math.max(1, scenario.durationYears * 12);

  const durationAdjustedYears = Math.min(5, scenario.durationYears);
  const monthlyBurdenRatio =
    estimatedMonthlyCashFlowImpact / APP_CONFIG.stress.burdenDenominators.monthly;
  const upfrontBurdenRatio =
    scenario.upfrontCost / APP_CONFIG.stress.burdenDenominators.upfront;
  const totalBurdenRatio =
    netTotalCost /
    Math.max(1, durationAdjustedYears) /
    APP_CONFIG.stress.burdenDenominators.totalPerYear;
  const opportunityBurdenRatio =
    opportunityCost / APP_CONFIG.stress.burdenDenominators.opportunityCost;

  const rawStressScore =
    monthlyBurdenRatio * APP_CONFIG.stress.weights.monthly +
    upfrontBurdenRatio * APP_CONFIG.stress.weights.upfront +
    totalBurdenRatio * APP_CONFIG.stress.weights.total +
    opportunityBurdenRatio * APP_CONFIG.stress.weights.opportunity;
  const stressScore = Math.max(0, Math.min(100, Math.round(rawStressScore)));

  let cumulativeGrossCost = scenario.upfrontCost;
  let cumulativeNetCost = scenario.upfrontCost;
  const yearlyCumulativeCosts = Array.from({ length: scenario.durationYears }, (_, index) => {
    const year = index + 1;
    const monthlyYearlyCost = monthlySeries
      .slice(index * 12, index * 12 + 12)
      .reduce((sum, value) => sum + value, 0);
    const annualYearlyCost = annualSeries[index] ?? 0;
    cumulativeGrossCost += monthlyYearlyCost + annualYearlyCost;
    cumulativeNetCost = cumulativeGrossCost;

    if (year === scenario.durationYears) {
      cumulativeNetCost -= scenario.terminalValue;
    }

    return {
      year,
      cumulativeGrossCost: roundCurrency(cumulativeGrossCost),
      cumulativeNetCost: roundCurrency(cumulativeNetCost)
    };
  });

  return {
    scenarioId: scenario.id,
    totalUpfrontCost: roundCurrency(scenario.upfrontCost),
    totalMonthlyRecurringCost: roundCurrency(totalMonthlyRecurringCost),
    totalAnnualRecurringCost: roundCurrency(totalAnnualRecurringCost),
    totalRecurringCost: roundCurrency(totalRecurringCost),
    grossTotalCost: roundCurrency(grossTotalCost),
    terminalValueOffset: roundCurrency(scenario.terminalValue),
    netTotalCost: roundCurrency(netTotalCost),
    opportunityCost: roundCurrency(opportunityCost),
    estimatedMonthlyCashFlowImpact: roundCurrency(estimatedMonthlyCashFlowImpact),
    stressScore,
    stressLabel: stressLabelForScore(stressScore),
    yearlyCumulativeCosts,
    componentBreakdown: [
      { name: "Upfront", value: roundCurrency(scenario.upfrontCost) },
      { name: "Monthly", value: roundCurrency(totalMonthlyRecurringCost) },
      { name: "Annual", value: roundCurrency(totalAnnualRecurringCost) },
      { name: "Terminal Value", value: roundCurrency(-scenario.terminalValue) }
    ]
  };
};

export const compareScenarios = (
  scenarioA: ScenarioInput,
  scenarioB: ScenarioInput
): ComparisonMetrics => {
  const resultA = calculateScenario(scenarioA);
  const resultB = calculateScenario(scenarioB);

  return {
    scenarioA: resultA,
    scenarioB: resultB,
    cheaperScenarioId:
      resultA.netTotalCost <= resultB.netTotalCost ? scenarioA.id : scenarioB.id,
    saferScenarioId:
      resultA.stressScore <= resultB.stressScore ? scenarioA.id : scenarioB.id,
    netCostDifference: roundCurrency(Math.abs(resultA.netTotalCost - resultB.netTotalCost)),
    monthlyDifference: roundCurrency(
      Math.abs(
        resultA.estimatedMonthlyCashFlowImpact -
          resultB.estimatedMonthlyCashFlowImpact
      )
    ),
    opportunityCostDifference: roundCurrency(
      Math.abs(resultA.opportunityCost - resultB.opportunityCost)
    )
  };
};
