import OpenAI from "openai";

import { buildFallbackRecommendation } from "@/lib/simulator-view";
import type { AiRecommendation, ComparisonMetrics, ScenarioPair } from "@/lib/types/scenario";

const systemPrompt = `You are a financial decision assistant for a product called Life Cost Simulator.
Use only the supplied inputs and computed metrics.
Write like a calm advisor speaking to one person.
Be concrete, concise, and plain English.
Favor realistic tradeoffs over hype.
Return valid JSON with keys: headline, tradeoffs, cashFlowAdvice, netWorthAdvice, balancedRecommendation.
headline should sound like a recommendation, not a model label.
cashFlowAdvice should focus on month-to-month breathing room.
netWorthAdvice should focus on long-run value preservation.
balancedRecommendation should leave room for lifestyle preference when the premium could still be worth it.
tradeoffs must be an array of exactly 3 short bullet-style strings.`;

export const generateAiRecommendation = async (
  scenarios: ScenarioPair,
  comparison: ComparisonMetrics
) => {
  if (!process.env.OPENAI_API_KEY) {
    return buildFallbackRecommendation(scenarios, comparison);
  }

  const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });

  const payload = {
    scenarios,
    comparison
  };

  try {
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-5-mini",
      input: [
        {
          role: "system",
          content: [{ type: "input_text", text: systemPrompt }]
        },
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: JSON.stringify(payload)
            }
          ]
        }
      ]
    });

    const text = response.output_text;
    if (!text) {
      return buildFallbackRecommendation(scenarios, comparison);
    }

    const parsed = JSON.parse(text) as AiRecommendation;
    if (
      !parsed.headline ||
      !parsed.tradeoffs ||
      !parsed.cashFlowAdvice ||
      !parsed.netWorthAdvice ||
      !parsed.balancedRecommendation
    ) {
      return buildFallbackRecommendation(scenarios, comparison);
    }

    return parsed;
  } catch {
    return buildFallbackRecommendation(scenarios, comparison);
  }
};
