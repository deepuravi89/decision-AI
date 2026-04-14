import { NextResponse } from "next/server";

import { generateAiRecommendation } from "@/lib/ai/recommendation";
import type { ComparisonMetrics, ScenarioPair } from "@/lib/types/scenario";

type RecommendationPayload = {
  scenarios: ScenarioPair;
  comparison: ComparisonMetrics;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as RecommendationPayload;

    if (!body?.scenarios || !body?.comparison) {
      return NextResponse.json({ error: "Invalid recommendation payload." }, { status: 400 });
    }

    const recommendation = await generateAiRecommendation(body.scenarios, body.comparison);
    return NextResponse.json(recommendation);
  } catch {
    return NextResponse.json({ error: "Unable to generate recommendation." }, { status: 500 });
  }
}
