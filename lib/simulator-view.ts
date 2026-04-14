import { APP_CONFIG } from "@/lib/config";
import { compareScenarios } from "@/lib/calculations/simulator";
import { formatCurrency } from "@/lib/utils";
import type {
  AiRecommendation,
  ComparisonMetrics,
  ScenarioInput,
  ScenarioPair,
  StressLabel
} from "@/lib/types/scenario";

export const categoryOptions = Object.entries(APP_CONFIG.categories).map(([value, label]) => ({
  value,
  label
})) as Array<{
  value: ScenarioInput["category"];
  label: string;
}>;

export function updateScenarioPair<K extends keyof ScenarioInput>(
  scenarios: ScenarioPair,
  index: 0 | 1,
  key: K,
  value: ScenarioInput[K]
): ScenarioPair {
  const next = structuredClone(scenarios);
  next[index][key] = value;
  return next;
}

export function stressVariant(label: StressLabel) {
  return APP_CONFIG.stressAppearance[label];
}

export function buildSummarySentences(
  scenarios: ScenarioPair,
  comparison: ComparisonMetrics
) {
  const [leftScenario, rightScenario] = scenarios;
  const monthlyLeader =
    comparison.scenarioA.estimatedMonthlyCashFlowImpact <=
    comparison.scenarioB.estimatedMonthlyCashFlowImpact
      ? leftScenario
      : rightScenario;
  const netLeader =
    comparison.cheaperScenarioId === leftScenario.id ? leftScenario : rightScenario;

  return {
    headline:
      comparison.cheaperScenarioId === comparison.saferScenarioId
        ? `${netLeader.name} leads on both net value and financial comfort.`
        : `${netLeader.name} wins on value while ${monthlyLeader.name} is easier on monthly burn.`,
    monthly: `${leftScenario.name} costs about ${formatCurrency(comparison.monthlyDifference)} ${comparison.scenarioA.estimatedMonthlyCashFlowImpact >= comparison.scenarioB.estimatedMonthlyCashFlowImpact ? "more" : "less"} per month than ${rightScenario.name}.`,
    net: `Over the modeled horizon, ${netLeader.name} preserves roughly ${formatCurrency(comparison.netCostDifference)} more net value.`,
    stress: `${monthlyLeader.name} looks safer for cash flow and day-to-day flexibility.`
  };
}

export function buildLineChartData(scenarios: ScenarioPair, comparison: ComparisonMetrics) {
  const maxYears = Math.max(
    comparison.scenarioA.yearlyCumulativeCosts.length,
    comparison.scenarioB.yearlyCumulativeCosts.length
  );

  return Array.from({ length: maxYears }, (_, index) => ({
    year: index + 1,
    [scenarios[0].name]:
      comparison.scenarioA.yearlyCumulativeCosts[index]?.cumulativeNetCost ??
      comparison.scenarioA.yearlyCumulativeCosts.at(-1)?.cumulativeNetCost ??
      0,
    [scenarios[1].name]:
      comparison.scenarioB.yearlyCumulativeCosts[index]?.cumulativeNetCost ??
      comparison.scenarioB.yearlyCumulativeCosts.at(-1)?.cumulativeNetCost ??
      0
  }));
}

export function buildBreakdownChartData(scenarios: ScenarioPair, comparison: ComparisonMetrics) {
  return comparison.scenarioA.componentBreakdown.map((component, index) => ({
    component: component.name,
    [scenarios[0].name]: component.value,
    [scenarios[1].name]: comparison.scenarioB.componentBreakdown[index]?.value ?? 0
  }));
}

export function buildFallbackRecommendation(
  scenarios: ScenarioPair,
  comparison: ReturnType<typeof compareScenarios>
): AiRecommendation {
  const [scenarioA, scenarioB] = scenarios;
  const cheaper = comparison.cheaperScenarioId === scenarioA.id ? scenarioA : scenarioB;
  const safer = comparison.saferScenarioId === scenarioA.id ? scenarioA : scenarioB;

  return {
    headline: `${cheaper.name} is the better financial default, while ${safer.name} is the gentler monthly commitment.`,
    tradeoffs: [
      `${scenarioA.name} changes monthly burn by about ${formatCurrency(comparison.scenarioA.estimatedMonthlyCashFlowImpact)}.`,
      `${scenarioB.name} changes monthly burn by about ${formatCurrency(comparison.scenarioB.estimatedMonthlyCashFlowImpact)}.`,
      `${cheaper.name} preserves roughly ${formatCurrency(comparison.netCostDifference)} more net value over the modeled period.`
    ],
    cashFlowAdvice: `${safer.name} is the safer fit if you want more breathing room in the monthly budget or expect income variability.`,
    netWorthAdvice: `${cheaper.name} leaves you in the stronger long-run financial position after terminal value and opportunity cost are considered.`,
    balancedRecommendation: `If lifestyle value is similar, choose ${cheaper.name}. If the pricier path meaningfully improves quality of life or saves time, the premium may still be worth it.`
  };
}
