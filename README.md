# Life Cost Simulator

Life Cost Simulator is a polished MVP decision dashboard for comparing two major life scenarios side by side. It models long-run cost, cash-flow pressure, opportunity cost, and a simple stress score, then turns the numbers into a grounded AI recommendation.

## Stack

- Next.js 14 App Router
- TypeScript
- Tailwind CSS
- shadcn-style UI components
- Recharts
- OpenAI API via a server-side route
- Vitest for calculation-engine tests

## What the app does

- Landing page with product overview and CTA
- Simulator dashboard for exactly two scenarios
- Editable scenario inputs with sensible defaults
- Preloaded presets:
  - Keep Model 3 vs Buy Model S
  - Rent vs Buy House
  - 3-day vs 5-day preschool
- Recommendation-first dashboard hierarchy
- Side-by-side metric cards
- Cumulative net cost line chart
- Cost breakdown bar chart
- AI recommendation panel grounded in computed values

## Folder structure

```text
app/
  api/recommendation/route.ts
  simulator/page.tsx
  globals.css
  layout.tsx
  page.tsx
components/
  simulator-shell.tsx
  ui/
lib/
  ai/recommendation.ts
  calculations/simulator.ts
  simulator-view.ts
  data/
  types/scenario.ts
  config.ts
  utils.ts
tests/
  simulator.test.ts
```

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a local env file:

```bash
cp .env.example .env.local
```

3. Add your OpenAI API key to `.env.local`:

```bash
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-5-mini
```

4. Start the app:

```bash
npm run dev
```

5. Open `http://localhost:3000`.

## Scripts

- `npm run dev` starts the local Next.js server
- `npm run build` builds the app for production
- `npm run start` runs the production build
- `npm run test` runs the calculation-engine tests

## Calculation model

Each scenario includes:

- scenario name
- category
- upfront cost
- recurring monthly cost
- recurring annual cost
- duration in years
- terminal value
- annual cost growth rate
- opportunity return assumption
- notes

The reusable calculation engine computes:

- total upfront cost
- total monthly recurring cost over the full duration
- total annual recurring cost over the full duration
- growth-adjusted future costs
- gross total cost
- net total cost after terminal value
- opportunity cost using monthly compounding
- estimated monthly cash-flow impact
- explainable stress score and label

### Stress score

The stress score is deterministic and easy to tune. It blends:

- monthly cost burden
- upfront cost burden
- duration-adjusted net burden
- opportunity cost burden

Thresholds:

- `0-39`: Comfortable
- `40-69`: Stretch
- `70-100`: Risky

All default assumptions live in [lib/config.ts](/Users/deepuravi/work/decisioAI/decision-AI/lib/config.ts).

## OpenAI integration

The route at [app/api/recommendation/route.ts](/Users/deepuravi/work/decisioAI/decision-AI/app/api/recommendation/route.ts) sends a compact structured payload of both scenarios and their computed comparison metrics to OpenAI, then returns:

- headline recommendation
- key tradeoffs
- cash-flow advice
- net-worth advice
- final balanced recommendation

If `OPENAI_API_KEY` is missing or the API call fails, the app falls back to a local deterministic recommendation so the demo still works end to end.

## Notes for extension

- The data layer is local-first and intentionally simple, but isolated in `lib/data` so Supabase can be added later.
- The calculator is separated from UI logic in [lib/calculations/simulator.ts](/Users/deepuravi/work/decisioAI/decision-AI/lib/calculations/simulator.ts).
- The recommendation service is server-side and easy to swap to server actions later if preferred.

## Verification

In this environment, dependencies were not preinstalled, so the codebase was scaffolded and tests were added, but `npm install`, `npm run test`, and a full Next.js runtime check still need to be run locally once packages are installed.
