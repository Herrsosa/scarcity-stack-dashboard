# Owning the Scarcity Stack

An interactive investment dashboard for a **USD 30m long-only public-market portfolio**, built to support an investment memo for Sigil Supernova. It is designed to feel like a portfolio cockpit — allocation, theme mapping, risk scenarios, position monitoring and the AI workflow — rather than a generic finance site.

## Tech stack

- **React + TypeScript + Vite**
- **Tailwind CSS** (restrained dark theme)
- **Recharts** for the donut and sleeve charts
- Lightweight in-house `Card` / `Badge` / `Section` components (shadcn/ui-style)
- No backend — an illustrative portfolio plus **real market data** (correlations / Nasdaq beta) committed under `src/data/`

## Getting started

```bash
npm install
npm run dev
```

Then open the URL Vite prints (default <http://localhost:5173>).

To build a production bundle:

```bash
npm run build
npm run preview
```

## Deploy (Vercel)

This is a fully static Vite SPA — no backend, no environment variables, no
secrets (the market data is committed). Vercel auto-detects the settings:

| Setting          | Value           |
| ---------------- | --------------- |
| Framework preset | Vite            |
| Build command    | `npm run build` |
| Output directory | `dist`          |
| Install command  | `npm install`   |

Import the GitHub repo at [vercel.com/new](https://vercel.com/new) and deploy,
or run `vercel --prod` from this folder. Every push to `main` redeploys.

## Sections

1. **Header** — title, subtitle and headline metrics (total capital, positions, deployed %, cash buffer %).
2. **Allocation Overview** — donut by position weight, bar by sleeve, full holdings table with the top-5 weights highlighted.
3. **What-if Allocation** — drag per-position weight sliders; the **cash buffer is the residual**, so deployed + cash always equals 100% and over-allocating a long-only book is flagged rather than silently allowed. Donut, sleeve breakdown and implied capital recompute live, with a "vs base" diff and Reset.
4. **Scarcity Stack Map** — the portfolio as a vertical stack of layers, each with an explanation and its linked positions.
5. **Risk Dashboard** — five scenarios with possible winners, losers, action and a severity badge; **plus a real cross-holding correlation heatmap** and a **Narrative Map** that clusters holdings by measured co-movement (see _Data_ below).
6. **Position Monitor** — filterable table (by sleeve and risk); click any row to open a detail side panel with thesis and add/trim/kill rules.

## Data — real, not mock

The correlation heatmap, the Narrative Map edges, and the market-sensitivity card are computed from **real market data**, not assigned by hand:

- `scripts/fetch-correlations.mjs` pulls **daily** closing prices for the 12 tradable holdings (plus the Nasdaq Composite and FX) from **Yahoo Finance** over the trailing year (~251 observations), converts the non-USD lines (SK Hynix in KRW, Yellow Cake uranium in GBP, European Defence ETF in EUR) to USD, and computes the **Pearson correlation of daily USD log returns** plus each holding's **correlation and beta to the Nasdaq**.
- The output is committed as `src/data/correlation.ts` with a provenance block. Regenerate any time with `npm run fetch:data`.

**Methodology choices (defensible):**
- _Daily, not weekly, returns_ — ~251 observations vs ~52. Weekly is too noisy: it put NVDA·ASML at a misleading 0.24 when the robust daily estimate is **0.48**.
- _Time-zone synchronisation_ — Seoul (SK Hynix) closes before the US session, so same-day correlations to US names are biased low (~0.13). The Korean listing reacts to the **prior** US session, so it is lag-aligned to it, recovering a sensible ~0.26–0.40. European/UK listings overlap the US morning and stay same-day.
- _USD-based returns_ and a US-trading-day calendar to match the mandate.
- _1-year window_ — the longest for which the newest holdings have continuous history.

**Benchmark:** the Market sensitivity card reports the **portfolio's correlation (~0.87) and beta (~1.30) to the Nasdaq Composite**, plus per-holding betas — making explicit how much of the book is market and how much is idiosyncratic.

**Proxy (disclosed):** THYP (Hyperliquid ETF) has no retrievable listed history, so it is represented by the underlying **HYPE token** (`HYPE32196-USD`) — the ETF wraps the token, so they are ~1.0 correlated. Labelled on the heatmap and the Narrative Map.

**Excluded:** only the cash buffer (not a traded security); shown faded/unlinked on the Narrative Map rather than fabricated.

## Project structure

```
scripts/
  fetch-correlations.mjs   Pulls real prices and generates src/data/correlation.ts
src/
  data/        Portfolio, scenario, stack data + generated correlation.ts
  lib/         Formatting helpers, theme/colour mappings, force-layout simulation
  components/  Section components and reusable UI primitives (ui/)
  App.tsx      Layout, sticky nav and section composition
```

## Editing the data

All figures live in `src/data/`. The single source of truth for holdings is
`src/data/portfolio.ts`; derived metrics (sleeve aggregates, deployed %, top-5
weights) are computed from it, so changing a weight updates the charts, tables
and header automatically.

---

_Illustrative assignment portfolio. Not investment advice._
