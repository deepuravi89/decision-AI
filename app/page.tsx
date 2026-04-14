import Link from "next/link";
import { ArrowRight, ShieldCheck, Sparkles, WalletCards } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const features = [
  {
    title: "See the true long-run cost",
    description: "Blend upfront spend, recurring costs, growth assumptions, and terminal value in one calm view.",
    icon: WalletCards
  },
  {
    title: "Compare cash-flow stress",
    description: "Measure which option feels lighter month to month, not just which one is cheaper on paper.",
    icon: ShieldCheck
  },
  {
    title: "Get grounded AI guidance",
    description: "Turn the numbers into plain-English tradeoffs and a nuanced recommendation you can actually use.",
    icon: Sparkles
  }
];

export default function LandingPage() {
  return (
    <main className="min-h-screen">
      <div className="container py-8 md:py-12">
        <section className="overflow-hidden rounded-[36px] border border-white/60 bg-white/70 px-6 py-10 shadow-soft backdrop-blur-xl md:px-10 md:py-14">
          <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center rounded-full bg-accent px-4 py-1.5 text-sm font-medium text-accent-foreground">
                Life Cost Simulator
              </div>
              <div className="space-y-4">
                <h1 className="max-w-3xl text-5xl leading-tight text-slate-950 md:text-6xl">
                  Compare major life choices like a modern decision dashboard.
                </h1>
                <p className="max-w-2xl text-lg leading-8 text-slate-600">
                  Pressure-test car upgrades, housing decisions, preschool choices, or any two custom
                  scenarios with side-by-side modeling, polished visuals, and AI-backed guidance.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg">
                  <Link href="/simulator">
                    Start Simulation
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link href="/simulator#examples">See Sample Comparisons</Link>
                </Button>
              </div>
            </div>

            <Card className="border-slate-200/80 bg-slate-950 text-white">
              <CardHeader>
                <CardDescription className="text-slate-300">Quick read</CardDescription>
                <CardTitle className="text-3xl text-white">Why this helps</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="rounded-3xl bg-white/10 p-5">
                  <p className="text-sm uppercase tracking-[0.18em] text-slate-300">Example output</p>
                  <p className="mt-3 text-2xl font-semibold leading-tight">
                    “Renting preserves about $18,000 more net value over 5 years.”
                  </p>
                </div>
                <div className="space-y-3 text-sm text-slate-300">
                  <p>Compare exactly two options with transparent assumptions.</p>
                  <p>Adjust cost growth, terminal value, and opportunity return in seconds.</p>
                  <p>Translate the math into a recommendation that respects lifestyle tradeoffs.</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="mt-8 grid gap-6 md:grid-cols-3">
          {features.map((feature) => (
            <Card key={feature.title}>
              <CardHeader>
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary">
                  <feature.icon className="h-5 w-5 text-primary" />
                </div>
                <CardTitle>{feature.title}</CardTitle>
                <CardDescription>{feature.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </section>
      </div>
    </main>
  );
}
