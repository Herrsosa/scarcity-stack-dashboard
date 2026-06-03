// ---------------------------------------------------------------------------
// fetch-correlations.mjs
//
// Builds a REAL correlation matrix + Nasdaq benchmark for the tradable holdings
// from Yahoo Finance, and writes it to src/data/correlation.ts.
//
//   node scripts/fetch-correlations.mjs        (or: npm run fetch:data)
//
// Methodology (defensible for interview):
//   - DAILY log returns over the trailing year (~250 obs) for statistical
//     robustness. (Weekly with ~52 obs is too noisy — e.g. it put NVDA·ASML at
//     0.24 when the daily estimate is ~0.48.)
//   - All series aligned onto the US trading-day calendar (carry-forward last
//     close) and converted to USD with daily FX, because the mandate is USD.
//   - Time-zone synchronisation: the Asian listing (SK Hynix, Seoul) closes
//     before the US session, so its same-day correlation to US names is biased
//     low. We lag-align it to the *prior* US session (it reacts overnight), which
//     recovers a sensible ~0.4 vs NVDA instead of a spurious ~0.13. European/UK
//     listings overlap the US morning, so they stay same-day.
//   - Benchmark: portfolio (and each holding) correlation and beta vs the
//     Nasdaq Composite (^IXIC).
//
// THYP (Hyperliquid ETF) has no listed history, so it is proxied by the
// underlying HYPE token (disclosed). Only the cash buffer is excluded.
// ---------------------------------------------------------------------------

import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));

// Portfolio ticker -> { yahoo symbol, currency, weight %, asian flag, label }.
// `weight` must mirror src/data/portfolio.ts (used for the portfolio return).
// `asian: true` triggers the prior-US-session lag alignment.
const HOLDINGS = [
  { ticker: "NVDA", yahoo: "NVDA", ccy: "USD", weight: 15, label: "Nvidia" },
  { ticker: "ASML", yahoo: "ASML", ccy: "USD", weight: 8, label: "ASML" },
  { ticker: "000660.KS", yahoo: "000660.KS", ccy: "KRW", weight: 6, asian: true, label: "SK Hynix" },
  { ticker: "VRT", yahoo: "VRT", ccy: "USD", weight: 8, label: "Vertiv" },
  { ticker: "ETN", yahoo: "ETN", ccy: "USD", weight: 7, label: "Eaton" },
  { ticker: "YCA", yahoo: "YCA.L", ccy: "GBP", weight: 7, label: "Uranium (YCA)" },
  { ticker: "GLXY", yahoo: "GLXY", ccy: "USD", weight: 7, label: "Galaxy Digital" },
  { ticker: "COPX", yahoo: "COPX", ccy: "USD", weight: 8, label: "Copper Miners" },
  { ticker: "AMZN", yahoo: "AMZN", ccy: "USD", weight: 10, label: "Amazon" },
  { ticker: "CIBR", yahoo: "CIBR", ccy: "USD", weight: 8, label: "Cybersecurity" },
  { ticker: "WDEF", yahoo: "WDEF.L", ccy: "EUR", weight: 5, label: "Europe Defence" },
  // THYP wraps the HYPE token (~1.0 correlation) — disclosed proxy.
  { ticker: "THYP", yahoo: "HYPE32196-USD", ccy: "USD", weight: 3, label: "Hyperliquid (HYPE)" },
];

const BENCHMARK = { name: "Nasdaq Composite", symbol: "^IXIC" };

const PROXIES = [{ ticker: "THYP", via: "underlying HYPE token (HYPE32196-USD)" }];
const EXCLUDED = [{ ticker: "CASH", reason: "Cash buffer — not a traded security." }];

const RANGE = "1y";
const INTERVAL = "1d";

async function fetchDaily(symbol) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
    symbol
  )}?range=${RANGE}&interval=${INTERVAL}`;
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!res.ok) throw new Error(`${symbol}: HTTP ${res.status}`);
  const json = await res.json();
  const r = json?.chart?.result?.[0];
  if (!r) throw new Error(`${symbol}: ${JSON.stringify(json?.chart?.error)}`);
  const ts = r.timestamp ?? [];
  const close = r.indicators?.quote?.[0]?.close ?? [];
  // Sorted [dateStr, close] with nulls dropped.
  const out = [];
  for (let i = 0; i < ts.length; i++) {
    if (close[i] == null) continue;
    out.push([new Date(ts[i] * 1000).toISOString().slice(0, 10), close[i]]);
  }
  out.sort((a, b) => (a[0] < b[0] ? -1 : 1));
  return out;
}

/** Last value in a sorted [date,val] array with date <= target (carry-forward). */
function asOf(arr, target) {
  let res = null;
  for (const [d, v] of arr) {
    if (d <= target) res = v;
    else break;
  }
  return res;
}

/** Pearson correlation between two equal-length return vectors. */
function pearson(a, b) {
  const n = a.length;
  let sa = 0, sb = 0;
  for (let i = 0; i < n; i++) { sa += a[i]; sb += b[i]; }
  const ma = sa / n, mb = sb / n;
  let cov = 0, va = 0, vb = 0;
  for (let i = 0; i < n; i++) {
    const da = a[i] - ma, db = b[i] - mb;
    cov += da * db; va += da * da; vb += db * db;
  }
  return { corr: cov / Math.sqrt(va * vb) };
}

function corrBeta(asset, market) {
  // beta of asset on market = cov/var(market)
  const n = asset.length;
  let sa = 0, sm = 0;
  for (let i = 0; i < n; i++) { sa += asset[i]; sm += market[i]; }
  const ma = sa / n, mm = sm / n;
  let cov = 0, va = 0, vm = 0;
  for (let i = 0; i < n; i++) {
    const da = asset[i] - ma, dm = market[i] - mm;
    cov += da * dm; va += da * da; vm += dm * dm;
  }
  return { corr: cov / Math.sqrt(va * vm), beta: cov / vm };
}

async function main() {
  console.log(`Fetching ${HOLDINGS.length} holdings + benchmark + FX (${INTERVAL}, ${RANGE})...`);

  // US trading-day calendar from the benchmark.
  const benchArr = await fetchDaily(BENCHMARK.symbol);
  const grid = benchArr.map((x) => x[0]); // ascending US trading days

  // Daily FX series.
  const eurusd = await fetchDaily("EURUSD=X"); // USD per EUR
  const gbpusd = await fetchDaily("GBPUSD=X"); // USD per GBP
  const usdkrw = await fetchDaily("KRW=X");     // KRW per USD

  function toUsd(price, ccy, date) {
    if (ccy === "USD") return price;
    if (ccy === "EUR") { const fx = asOf(eurusd, date); return fx ? price * fx : null; }
    if (ccy === "GBP") { const fx = asOf(gbpusd, date); return fx ? price * fx : null; }
    if (ccy === "KRW") { const fx = asOf(usdkrw, date); return fx ? price / fx : null; }
    return price;
  }

  // Build USD daily log returns on the US grid for each holding.
  const returns = {}; // ticker -> Map(gridDate -> ret)
  for (const h of HOLDINGS) {
    const raw = await fetchDaily(h.yahoo);
    // Close on each grid day. For the Asian listing, use the *next* grid day's
    // close (its overnight reaction to the US session that closed on day d).
    const closes = [];
    for (let i = 0; i < grid.length; i++) {
      const refDate = h.asian ? grid[Math.min(i + 1, grid.length - 1)] : grid[i];
      const px = asOf(raw, refDate);
      closes.push(px == null ? null : toUsd(px, h.ccy, refDate));
    }
    const m = new Map();
    for (let i = 1; i < grid.length; i++) {
      if (closes[i] != null && closes[i - 1] != null && closes[i - 1] > 0) {
        m.set(grid[i], Math.log(closes[i] / closes[i - 1]));
      }
    }
    returns[h.ticker] = m;
    console.log(`  ${h.ticker.padEnd(11)} ${m.size} daily returns (${h.ccy}${h.asian ? ", lag-aligned" : ""})`);
  }

  // Benchmark daily returns on the grid.
  const benchRet = new Map();
  for (let i = 1; i < grid.length; i++) {
    benchRet.set(grid[i], Math.log(benchArr[i][1] / benchArr[i - 1][1]));
  }

  // Common days where every holding (and the benchmark) has a return.
  const days = grid.slice(1).filter((d) =>
    benchRet.has(d) && HOLDINGS.every((h) => returns[h.ticker].has(d))
  );
  const nObs = days.length;
  console.log(`Common daily observations: ${nObs}`);

  const vec = (t) => days.map((d) => returns[t].get(d));
  const mvec = days.map((d) => benchRet.get(d));

  // Correlation matrix.
  const tickers = HOLDINGS.map((h) => h.ticker);
  const cols = Object.fromEntries(tickers.map((t) => [t, vec(t)]));
  const matrix = tickers.map((ti) =>
    tickers.map((tj) => (ti === tj ? 1 : round(pearson(cols[ti], cols[tj]).corr, 3)))
  );

  // Per-holding correlation + beta vs Nasdaq.
  const perHolding = {};
  for (const t of tickers) {
    const { corr, beta } = corrBeta(cols[t], mvec);
    perHolding[t] = { corr: round(corr, 3), beta: round(beta, 2) };
  }

  // Portfolio return = sum(weight_i * r_i). Cash (8%) earns 0, included via the
  // weights summing to 92% — it correctly dampens beta but not correlation.
  const wsum = HOLDINGS.reduce((s, h) => s + h.weight, 0); // 92
  const portRet = days.map((_, k) =>
    HOLDINGS.reduce((s, h) => s + (h.weight / 100) * cols[h.ticker][k], 0)
  );
  const port = corrBeta(portRet, mvec);

  const labels = Object.fromEntries(HOLDINGS.map((h) => [h.ticker, h.label]));
  const asOfDate = days[days.length - 1];

  const data = {
    tickers,
    labels,
    matrix,
    benchmark: {
      name: BENCHMARK.name,
      symbol: BENCHMARK.symbol,
      portfolioCorrelation: round(port.corr, 3),
      portfolioBeta: round(port.beta, 2),
      deployedWeight: wsum,
      perHolding,
    },
    meta: {
      source: "Yahoo Finance",
      interval: "Daily",
      window: `${days[0]} – ${asOfDate}`,
      asOf: asOfDate,
      observations: nObs,
      baseCurrency: "USD",
      method:
        "Pearson correlation of daily USD log returns; Asian listing lag-aligned to the prior US session",
      generatedAt: new Date().toISOString().slice(0, 10),
    },
    proxies: PROXIES,
    excluded: EXCLUDED,
  };

  const out = `// AUTO-GENERATED by scripts/fetch-correlations.mjs — do not edit by hand.
// Real market data from ${data.meta.source} (${data.meta.method}).
// Window: ${data.meta.window} (n=${nObs}). Regenerate with: npm run fetch:data

export interface CorrelationData {
  /** Ordered tickers; indexes match the matrix rows/columns. */
  tickers: string[];
  /** Short display labels per ticker. */
  labels: Record<string, string>;
  /** NxN Pearson correlation matrix (diagonal = 1). */
  matrix: number[][];
  /** Portfolio & per-holding sensitivity to the benchmark index. */
  benchmark: {
    name: string;
    symbol: string;
    portfolioCorrelation: number;
    portfolioBeta: number;
    deployedWeight: number;
    perHolding: Record<string, { corr: number; beta: number }>;
  };
  meta: {
    source: string;
    interval: string;
    window: string;
    asOf: string;
    observations: number;
    baseCurrency: string;
    method: string;
    generatedAt: string;
  };
  /** Holdings represented via a disclosed proxy instrument. */
  proxies: { ticker: string; via: string }[];
  /** Holdings deliberately omitted from the correlation analysis. */
  excluded: { ticker: string; reason: string }[];
}

export const correlation: CorrelationData = ${JSON.stringify(data, null, 2)};
`;

  const target = join(__dirname, "..", "src", "data", "correlation.ts");
  writeFileSync(target, out);
  console.log(`Wrote ${target}`);
  console.log(
    `Portfolio vs ${BENCHMARK.name}: corr ${data.benchmark.portfolioCorrelation}, beta ${data.benchmark.portfolioBeta} (n=${nObs})`
  );
}

function round(x, dp) {
  const f = 10 ** dp;
  return Math.round(x * f) / f;
}

main().catch((e) => {
  console.error("FAILED:", e.message);
  process.exit(1);
});
