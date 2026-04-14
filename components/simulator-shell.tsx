"use client";

import { type ReactNode, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  BarChart3,
  CircleDollarSign,
  type LucideIcon,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  TrendingUp
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis
} from "recharts";

import { APP_CONFIG } from "@/lib/config";
import { compareScenarios } from "@/lib/calculations/simulator";
import {
  buildBreakdownChartData,
  buildFallbackRecommendation,
  buildLineChartData,
  buildSummarySentences,
  categoryOptions,
  stressVariant,
  updateScenarioPair
} from "@/lib/simulator-view";
import type {
  AiRecommendation,
  ScenarioInput,
  ScenarioPair,
  ScenarioPreset
} from "@/lib/types/scenario";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from "@/components/ui/tooltip";

type SimulatorShellProps = {
  presets: ScenarioPreset[];
  defaultPair: ScenarioPair;
};

type RecommendationState = "idle" | "loading" | "ready" | "error";

export function SimulatorShell({ presets, defaultPair }: SimulatorShellProps) {
  const [scenarios, setScenarios] = useState<ScenarioPair>(defaultPair);
  const [selectedPreset, setSelectedPreset] = useState(presets[0]?.id ?? "");
  const [aiRecommendation, setAiRecommendation] = useState<AiRecommendation | null>(null);
  const [recommendationState, setRecommendationState] =
    useState<RecommendationState>("idle");
  const [recommendationError, setRecommendationError] = useState<string | null>(null);

  const comparison = useMemo(
    () => compareScenarios(scenarios[0], scenarios[1]),
    [scenarios]
  );
  const summary = useMemo(
    () => buildSummarySentences(scenarios, comparison),
    [comparison, scenarios]
  );
  const lineChartData = useMemo(
    () => buildLineChartData(scenarios, comparison),
    [comparison, scenarios]
  );
  const breakdownChartData = useMemo(
    () => buildBreakdownChartData(scenarios, comparison),
    [comparison, scenarios]
  );
  const derivedRecommendation = aiRecommendation ?? buildFallbackRecommendation(scenarios, comparison);
  const winningScenario =
    comparison.cheaperScenarioId === scenarios[0].id ? scenarios[0] : scenarios[1];
  const saferScenario =
    comparison.saferScenarioId === scenarios[0].id ? scenarios[0] : scenarios[1];

  const applyPreset = (presetId: string) => {
    const preset = presets.find((item) => item.id === presetId);
    if (!preset) {
      return;
    }

    setSelectedPreset(presetId);
    setScenarios(structuredClone(preset.scenarios));
    setAiRecommendation(null);
    setRecommendationState("idle");
    setRecommendationError(null);
  };

  const resetToSamples = () => {
    if (presets[0]) {
      applyPreset(presets[0].id);
    }
  };

  const requestRecommendation = async () => {
    setRecommendationState("loading");
    setRecommendationError(null);

    try {
      const response = await fetch("/api/recommendation", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          scenarios,
          comparison
        })
      });

      if (!response.ok) {
        throw new Error("The recommendation service is unavailable right now.");
      }

      const data = (await response.json()) as AiRecommendation;
      setAiRecommendation(data);
      setRecommendationState("ready");
    } catch (error) {
      setAiRecommendation(buildFallbackRecommendation(scenarios, comparison));
      setRecommendationState("error");
      setRecommendationError(
        error instanceof Error ? error.message : "Unable to generate recommendation."
      );
    }
  };

  return (
    <TooltipProvider delayDuration={150}>
      <main className="min-h-screen">
        <div className="container py-5 md:py-8">
          <div className="mb-6 flex flex-col gap-4 rounded-[32px] border border-white/70 bg-white/75 p-5 shadow-soft backdrop-blur-xl md:p-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-3xl">
                <Button asChild variant="ghost" size="sm" className="mb-3 px-0">
                  <Link href="/">
                    <ArrowLeft className="h-4 w-4" />
                    Back
                  </Link>
                </Button>
                <div className="inline-flex items-center rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
                  AI-assisted life decision dashboard
                </div>
                <h1 className="mt-4 text-4xl text-slate-950 md:text-5xl">
                  Choose between two paths with a clearer financial story.
                </h1>
                <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600 md:text-lg">
                  Adjust the numbers, stress-test the monthly burn, and generate an advisor-style summary grounded in your actual assumptions.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button variant="outline" onClick={resetToSamples}>
                  <RefreshCw className="h-4 w-4" />
                  Reset sample data
                </Button>
                <Button
                  onClick={requestRecommendation}
                  disabled={recommendationState === "loading"}
                >
                  {recommendationState === "loading" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  Refresh AI read
                </Button>
              </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr_0.8fr]">
              <SignalCard
                eyebrow="Lead recommendation"
                title={summary.headline}
                body={derivedRecommendation.balancedRecommendation}
                tone="dark"
              />
              <SignalCard
                eyebrow="Best financial value"
                title={winningScenario.name}
                body={summary.net}
                tone="light"
              />
              <SignalCard
                eyebrow="Safer for cash flow"
                title={saferScenario.name}
                body={summary.stress}
                tone="light"
              />
            </div>
          </div>

          <section
            id="examples"
            className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
          >
            {presets.map((preset) => {
              const active = selectedPreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset.id)}
                  className={`rounded-[28px] border p-5 text-left shadow-soft transition-all ${
                    active
                      ? "border-primary bg-slate-950 text-white"
                      : "border-white/70 bg-white/70 hover:-translate-y-0.5 hover:border-slate-200"
                  }`}
                >
                  <div className="text-sm font-medium">{preset.label}</div>
                  <p
                    className={`mt-2 text-sm leading-6 ${
                      active ? "text-white/75" : "text-slate-600"
                    }`}
                  >
                    {preset.description}
                  </p>
                </button>
              );
            })}
          </section>

          <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
            <div className="order-2 space-y-6 xl:order-1">
              <Card className="bg-slate-950 text-white">
                <CardHeader className="pb-4">
                  <CardDescription className="text-slate-300">
                    Advisor summary
                  </CardDescription>
                  <CardTitle className="text-3xl text-white">
                    {derivedRecommendation.headline}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="grid gap-4 sm:grid-cols-3">
                    <MiniMetric
                      label="Monthly difference"
                      value={formatCurrency(comparison.monthlyDifference)}
                    />
                    <MiniMetric
                      label="Net value gap"
                      value={formatCurrency(comparison.netCostDifference)}
                    />
                    <MiniMetric
                      label="Opportunity gap"
                      value={formatCurrency(comparison.opportunityCostDifference)}
                    />
                  </div>

                  <div className="rounded-[24px] bg-white/10 p-4">
                    <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
                      <ShieldCheck className="h-4 w-4" />
                      Tradeoffs worth noticing
                    </div>
                    <ul className="mt-3 space-y-2 text-sm leading-7 text-slate-100/90">
                      {derivedRecommendation.tradeoffs.map((tradeoff) => (
                        <li key={tradeoff}>{tradeoff}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <AdvisorNote
                      icon={CircleDollarSign}
                      title="Cash flow advice"
                      body={derivedRecommendation.cashFlowAdvice}
                    />
                    <AdvisorNote
                      icon={TrendingUp}
                      title="Net worth advice"
                      body={derivedRecommendation.netWorthAdvice}
                    />
                  </div>

                  {recommendationState === "idle" ? (
                    <InlineState
                      icon={Sparkles}
                      title="No fresh AI read yet"
                      description="The dashboard is already showing a grounded local summary. Tap “Refresh AI read” for an advisor-style recommendation based on the current numbers."
                    />
                  ) : null}

                  {recommendationState === "loading" ? (
                    <InlineState
                      icon={Loader2}
                      title="Generating recommendation"
                      description="Comparing both scenarios, checking cash-flow pressure, and turning the math into plain English."
                      spinning
                    />
                  ) : null}

                  {recommendationState === "error" && recommendationError ? (
                    <InlineState
                      icon={AlertCircle}
                      title="Using local fallback guidance"
                      description={recommendationError}
                      tone="warning"
                    />
                  ) : null}
                </CardContent>
              </Card>

              <div className="grid gap-6 sm:grid-cols-2">
                <ScenarioSummaryCard
                  scenario={scenarios[0]}
                  comparisonSide="Scenario A"
                  monthlyImpact={comparison.scenarioA.estimatedMonthlyCashFlowImpact}
                  totalCost={comparison.scenarioA.grossTotalCost}
                  netCost={comparison.scenarioA.netTotalCost}
                  opportunityCost={comparison.scenarioA.opportunityCost}
                  stressScore={comparison.scenarioA.stressScore}
                  stressLabel={comparison.scenarioA.stressLabel}
                />
                <ScenarioSummaryCard
                  scenario={scenarios[1]}
                  comparisonSide="Scenario B"
                  monthlyImpact={comparison.scenarioB.estimatedMonthlyCashFlowImpact}
                  totalCost={comparison.scenarioB.grossTotalCost}
                  netCost={comparison.scenarioB.netTotalCost}
                  opportunityCost={comparison.scenarioB.opportunityCost}
                  stressScore={comparison.scenarioB.stressScore}
                  stressLabel={comparison.scenarioB.stressLabel}
                />
              </div>

              <Card>
                <CardHeader>
                  <CardDescription>Decision path</CardDescription>
                  <CardTitle>Cumulative net cost</CardTitle>
                  <CardDescription>
                    This view answers which option stays lighter over time.
                  </CardDescription>
                </CardHeader>
                <CardContent className="h-[290px] sm:h-[340px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={lineChartData} margin={{ left: 8, right: 8, top: 12 }}>
                      <CartesianGrid
                        vertical={false}
                        stroke={APP_CONFIG.chartColors.grid}
                        strokeDasharray="4 4"
                      />
                      <XAxis dataKey="year" tickLine={false} axisLine={false} />
                      <YAxis
                        tickFormatter={(value) => formatCurrency(value)}
                        tickLine={false}
                        axisLine={false}
                        width={96}
                      />
                      <RechartsTooltip
                        formatter={(value: number) => formatCurrency(value)}
                        labelFormatter={(year) => `Year ${year}`}
                      />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey={scenarios[0].name}
                        stroke={APP_CONFIG.chartColors.primary}
                        strokeWidth={3}
                        dot={false}
                        activeDot={{ r: 5 }}
                      />
                      <Line
                        type="monotone"
                        dataKey={scenarios[1].name}
                        stroke={APP_CONFIG.chartColors.secondary}
                        strokeWidth={3}
                        dot={false}
                        activeDot={{ r: 5 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardDescription>Where the money goes</CardDescription>
                  <CardTitle>Cost component breakdown</CardTitle>
                  <CardDescription>
                    Upfront, recurring, and recovered value in one cleaner comparison.
                  </CardDescription>
                </CardHeader>
                <CardContent className="h-[300px] sm:h-[340px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={breakdownChartData} margin={{ left: 8, right: 8 }}>
                      <CartesianGrid
                        vertical={false}
                        stroke={APP_CONFIG.chartColors.grid}
                        strokeDasharray="4 4"
                      />
                      <XAxis dataKey="component" tickLine={false} axisLine={false} />
                      <YAxis
                        tickFormatter={(value) => formatCurrency(value)}
                        tickLine={false}
                        axisLine={false}
                        width={96}
                      />
                      <RechartsTooltip formatter={(value: number) => formatCurrency(value)} />
                      <Legend />
                      <Bar
                        dataKey={scenarios[0].name}
                        radius={[10, 10, 0, 0]}
                        fill={APP_CONFIG.chartColors.primary}
                      >
                        {breakdownChartData.map((item) => (
                          <Cell
                            key={`${scenarios[0].name}-${item.component}`}
                            fill={
                              item.component === "Terminal Value"
                                ? APP_CONFIG.chartColors.positive
                                : APP_CONFIG.chartColors.primary
                            }
                          />
                        ))}
                      </Bar>
                      <Bar
                        dataKey={scenarios[1].name}
                        radius={[10, 10, 0, 0]}
                        fill={APP_CONFIG.chartColors.secondary}
                      >
                        {breakdownChartData.map((item) => (
                          <Cell
                            key={`${scenarios[1].name}-${item.component}`}
                            fill={
                              item.component === "Terminal Value"
                                ? APP_CONFIG.chartColors.positive
                                : APP_CONFIG.chartColors.secondary
                            }
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            <div className="order-1 space-y-6 xl:order-2">
              <div className="grid gap-6">
                {scenarios.map((scenario, index) => (
                  <ScenarioEditorCard
                    key={scenario.id}
                    scenario={scenario}
                    title={index === 0 ? "Scenario A" : "Scenario B"}
                    onChange={(key, value) =>
                      setScenarios((current) =>
                        updateScenarioPair(current, index as 0 | 1, key, value)
                      )
                    }
                  />
                ))}
              </div>
            </div>
          </section>
        </div>
      </main>
    </TooltipProvider>
  );
}

function SignalCard({
  eyebrow,
  title,
  body,
  tone
}: {
  eyebrow: string;
  title: string;
  body: string;
  tone: "dark" | "light";
}) {
  return (
    <div
      className={`rounded-[28px] p-5 ${
        tone === "dark"
          ? "bg-slate-950 text-white"
          : "border border-slate-200 bg-white text-slate-950"
      }`}
    >
      <div
        className={`text-xs uppercase tracking-[0.18em] ${
          tone === "dark" ? "text-slate-300" : "text-slate-400"
        }`}
      >
        {eyebrow}
      </div>
      <h2 className={`mt-3 text-2xl ${tone === "dark" ? "text-white" : "text-slate-950"}`}>
        {title}
      </h2>
      <p className={`mt-3 text-sm leading-7 ${tone === "dark" ? "text-slate-200" : "text-slate-600"}`}>
        {body}
      </p>
    </div>
  );
}

function ScenarioSummaryCard({
  scenario,
  comparisonSide,
  monthlyImpact,
  totalCost,
  netCost,
  opportunityCost,
  stressScore,
  stressLabel
}: {
  scenario: ScenarioInput;
  comparisonSide: string;
  monthlyImpact: number;
  totalCost: number;
  netCost: number;
  opportunityCost: number;
  stressScore: number;
  stressLabel: "Comfortable" | "Stretch" | "Risky";
}) {
  return (
    <Card className="overflow-hidden">
      <div className="h-2 bg-gradient-to-r from-cyan-500 via-emerald-400 to-blue-500" />
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardDescription>{comparisonSide}</CardDescription>
            <CardTitle className="text-3xl">{scenario.name}</CardTitle>
            <p className="mt-1 text-sm text-slate-500">{APP_CONFIG.categories[scenario.category]}</p>
          </div>
          <Badge variant={stressVariant(stressLabel)}>
            {stressLabel} · {stressScore}
          </Badge>
        </div>
        <p className="text-sm leading-7 text-slate-600">
          {APP_CONFIG.stressDescriptions[stressLabel]}
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        <MetricRow
          label="Monthly impact"
          value={formatCurrency(monthlyImpact)}
          help={APP_CONFIG.metricHelp.monthly}
        />
        <MetricRow
          label="Total cost"
          value={formatCurrency(totalCost)}
          help={APP_CONFIG.metricHelp.total}
        />
        <MetricRow
          label="Net cost"
          value={formatCurrency(netCost)}
          help={APP_CONFIG.metricHelp.net}
        />
        <MetricRow
          label="Opportunity cost"
          value={formatCurrency(opportunityCost)}
          help={APP_CONFIG.metricHelp.opportunity}
        />
      </CardContent>
    </Card>
  );
}

function ScenarioEditorCard({
  scenario,
  title,
  onChange
}: {
  scenario: ScenarioInput;
  title: string;
  onChange: <K extends keyof ScenarioInput>(key: K, value: ScenarioInput[K]) => void;
}) {
  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <CardDescription>{title}</CardDescription>
            <CardTitle>{scenario.name}</CardTitle>
          </div>
          <Badge variant="neutral">{APP_CONFIG.categories[scenario.category]}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <SectionLabel title="Overview" description="Start with the shape of the decision." />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Scenario name"
              helper="Name the option the way you would describe it in real life."
            >
              <Input
                value={scenario.name}
                onChange={(event) => onChange("name", event.target.value)}
                placeholder="e.g. Buy a townhome"
              />
            </Field>
            <Field
              label="Category"
              helper="Used for presets and quick scanning."
            >
              <Select
                value={scenario.category}
                onValueChange={(value) =>
                  onChange("category", value as ScenarioInput["category"])
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categoryOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>
        </div>

        <div className="space-y-4">
          <SectionLabel
            title="Cash flows"
            description="Capture what you pay upfront, monthly, and annually."
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <CurrencyField
              label="Upfront cost"
              helper="Down payment, deposit, taxes, fees, or initial purchase amount."
              value={scenario.upfrontCost}
              onChange={(value) => onChange("upfrontCost", value)}
            />
            <CurrencyField
              label="Monthly cost"
              helper="Loan payment, rent, tuition, insurance, or upkeep."
              value={scenario.monthlyCost}
              onChange={(value) => onChange("monthlyCost", value)}
            />
            <CurrencyField
              label="Annual cost"
              helper="Repairs, registration, taxes, or other yearly spend."
              value={scenario.annualCost}
              onChange={(value) => onChange("annualCost", value)}
            />
            <CurrencyField
              label="Terminal value"
              helper="Resale proceeds, home equity recovered, or other value at the end."
              value={scenario.terminalValue}
              onChange={(value) => onChange("terminalValue", value)}
            />
          </div>
        </div>

        <div className="space-y-4">
          <SectionLabel
            title="Assumptions"
            description="These tune how recurring costs grow and what alternative investing might earn."
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Duration (years)"
              helper={`Choose between ${APP_CONFIG.duration.minYears} and ${APP_CONFIG.duration.maxYears} years.`}
            >
              <Input
                type="number"
                min={APP_CONFIG.duration.minYears}
                max={APP_CONFIG.duration.maxYears}
                value={scenario.durationYears}
                onChange={(event) =>
                  onChange(
                    "durationYears",
                    Math.max(
                      APP_CONFIG.duration.minYears,
                      Math.min(
                        APP_CONFIG.duration.maxYears,
                        Number(event.target.value) || APP_CONFIG.duration.minYears
                      )
                    )
                  )
                }
              />
            </Field>
            <PercentField
              label="Annual cost growth"
              helper="Use this for inflation, rising tuition, or maintenance creep."
              value={scenario.annualGrowthRate}
              onChange={(value) => onChange("annualGrowthRate", value)}
            />
            <PercentField
              label="Opportunity return"
              helper="Expected annual investment return if the same cash were invested."
              value={scenario.opportunityReturnRate}
              onChange={(value) => onChange("opportunityReturnRate", value)}
            />
          </div>
        </div>

        <Field
          label="Notes"
          helper="Capture lifestyle value, uncertainty, or hidden assumptions."
        >
          <Textarea
            value={scenario.notes}
            onChange={(event) => onChange("notes", event.target.value)}
            placeholder="e.g. More commute convenience, more family flexibility, or lower maintenance risk."
          />
        </Field>
      </CardContent>
    </Card>
  );
}

function SectionLabel({ title, description }: { title: string; description: string }) {
  return (
    <div>
      <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">
        {title}
      </h3>
      <p className="mt-1 text-sm text-slate-500">{description}</p>
    </div>
  );
}

function Field({
  label,
  helper,
  children
}: {
  label: string;
  helper?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <div className="space-y-1">
        <Label>{label}</Label>
        {helper ? <p className="text-xs leading-5 text-slate-500">{helper}</p> : null}
      </div>
      {children}
    </div>
  );
}

function CurrencyField({
  label,
  helper,
  value,
  onChange
}: {
  label: string;
  helper: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <Field label={label} helper={helper}>
      <Input
        type="number"
        min={0}
        step={100}
        value={value}
        onChange={(event) => onChange(Math.max(0, Number(event.target.value) || 0))}
      />
    </Field>
  );
}

function PercentField({
  label,
  helper,
  value,
  onChange
}: {
  label: string;
  helper: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <Field label={`${label} (${formatPercent(value)})`} helper={helper}>
      <Input
        type="number"
        min={0}
        max={25}
        step={0.1}
        value={Number((value * 100).toFixed(1))}
        onChange={(event) => onChange(Math.max(0, Number(event.target.value) || 0) / 100)}
      />
    </Field>
  );
}

function MetricRow({
  label,
  value,
  help
}: {
  label: string;
  value: string;
  help: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50 px-4 py-3">
      <div className="flex items-center gap-2">
        <span className="text-sm text-slate-500">{label}</span>
        <Tooltip>
          <TooltipTrigger asChild>
            <button type="button" className="text-slate-400">
              <AlertCircle className="h-3.5 w-3.5" />
            </button>
          </TooltipTrigger>
          <TooltipContent>{help}</TooltipContent>
        </Tooltip>
      </div>
      <span className="text-sm font-semibold text-slate-950">{value}</span>
    </div>
  );
}

function MiniMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/10 p-4">
      <div className="text-xs uppercase tracking-[0.16em] text-slate-300">{label}</div>
      <div className="mt-2 text-2xl font-semibold text-white">{value}</div>
    </div>
  );
}

function AdvisorNote({
  icon: Icon,
  title,
  body
}: {
  icon: LucideIcon;
  title: string;
  body: string;
}) {
  return (
    <div className="rounded-[24px] bg-white/10 p-4">
      <div className="flex items-center gap-2 text-sm font-semibold text-white">
        <Icon className="h-4 w-4 text-cyan-300" />
        {title}
      </div>
      <p className="mt-2 text-sm leading-7 text-slate-200">{body}</p>
    </div>
  );
}

function InlineState({
  icon: Icon,
  title,
  description,
  spinning = false,
  tone = "neutral"
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  spinning?: boolean;
  tone?: "neutral" | "warning";
}) {
  return (
    <div
      className={`flex items-start gap-3 rounded-[24px] p-4 text-sm ${
        tone === "warning" ? "bg-amber-50 text-amber-900" : "bg-white/10 text-slate-100"
      }`}
    >
      <Icon className={`mt-0.5 h-4 w-4 ${spinning ? "animate-spin" : ""}`} />
      <div>
        <div className="font-semibold">{title}</div>
        <p className="mt-1 leading-6">{description}</p>
      </div>
    </div>
  );
}
