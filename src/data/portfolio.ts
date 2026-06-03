// ---------------------------------------------------------------------------
// Static portfolio data for "Owning the Scarcity Stack".
// All figures are illustrative. Not investment advice.
// ---------------------------------------------------------------------------

export type RiskLevel = "Low" | "Medium" | "High" | "Very High";

export type Sleeve =
  | "Compute & semiconductors"
  | "Physical infrastructure"
  | "Crypto-native infrastructure"
  | "Applications & distribution"
  | "Security & defence"
  | "Cash buffer";

export interface Position {
  ticker: string;
  name: string;
  theme: string;
  /** Portfolio weight in percent (0–100). */
  weight: number;
  /** Allocated capital in USD. */
  capital: number;
  sleeve: Sleeve;
  thesis: string;
  keyKPI: string;
  addCondition: string;
  trimCondition: string;
  killCondition: string;
  riskLevel: RiskLevel;
}

export const TOTAL_CAPITAL = 30_000_000;

export const positions: Position[] = [
  {
    ticker: "NVDA",
    name: "Nvidia",
    theme: "Compute / GPU platform",
    weight: 15,
    capital: 4_500_000,
    sleeve: "Compute & semiconductors",
    thesis:
      "Core accelerated-compute platform with ecosystem, networking and architecture-level advantages.",
    keyKPI:
      "Data-centre revenue growth, gross margin, hyperscaler capex, networking attach",
    addCondition:
      "Multiple compression while data-centre growth and margins remain intact",
    trimCondition:
      "Valuation expands ahead of fundamentals or hyperscaler capex weakens",
    killCondition:
      "Sustained capex cuts plus margin compression plus architecture share loss",
    riskLevel: "Medium",
  },
  {
    ticker: "ASML",
    name: "ASML",
    theme: "Lithography bottleneck",
    weight: 8,
    capital: 2_400_000,
    sleeve: "Compute & semiconductors",
    thesis:
      "Upstream semiconductor scaling chokepoint; alternative to direct TSMC Taiwan exposure.",
    keyKPI: "EUV/High-NA orders, customer capex, China exposure, backlog",
    addCondition:
      "Order weakness caused by temporary cycle rather than structural demand decline",
    trimCondition:
      "Semi-capex cycle peaks or China/export controls worsen materially",
    killCondition:
      "Sustained order decline with no offset from AI-related advanced-node demand",
    riskLevel: "Medium",
  },
  {
    ticker: "000660.KS",
    name: "SK Hynix",
    theme: "HBM / memory bandwidth",
    weight: 6,
    capital: 1_800_000,
    sleeve: "Compute & semiconductors",
    thesis: "Direct exposure to HBM, server DRAM and AI memory bottlenecks.",
    keyKPI:
      "HBM pricing, HBM supply agreements, DRAM/NAND pricing, inventory days",
    addCondition:
      "HBM shortage persists and valuation does not fully reflect structural mix shift",
    trimCondition: "Supply additions accelerate faster than demand",
    killCondition: "HBM oversupply or severe pricing collapse",
    riskLevel: "High",
  },
  {
    ticker: "VRT",
    name: "Vertiv",
    theme: "Data-centre cooling / power systems",
    weight: 8,
    capital: 2_400_000,
    sleeve: "Physical infrastructure",
    thesis:
      "AI rack density increases need for cooling, thermal management and data-centre power infrastructure.",
    keyKPI:
      "Orders, backlog, data-centre revenue mix, liquid cooling adoption, margins",
    addCondition: "Backlog conversion remains strong after market pullback",
    trimCondition: "Multiple expands while order momentum slows",
    killCondition: "Backlog decline plus margin compression",
    riskLevel: "Medium",
  },
  {
    ticker: "ETN",
    name: "Eaton",
    theme: "Electrical infrastructure / grid",
    weight: 7,
    capital: 2_100_000,
    sleeve: "Physical infrastructure",
    thesis:
      "Grid and electrical equipment exposure tied to data centres, electrification and industrial power demand.",
    keyKPI: "Electrical orders, backlog, data-centre exposure, utility capex",
    addCondition:
      "Grid/data-centre orders remain strong through cyclical volatility",
    trimCondition: "Order growth slows while valuation remains elevated",
    killCondition: "Broad electrical order weakness plus margin deterioration",
    riskLevel: "Medium",
  },
  {
    ticker: "YCA",
    name: "Physical Uranium (Yellow Cake)",
    theme: "Nuclear fuel scarcity",
    weight: 7,
    capital: 2_100_000,
    sleeve: "Physical infrastructure",
    thesis:
      "Direct holding of physical uranium (U3O8), leveraged to nuclear fuel scarcity as reactor restarts, new builds and AI data-centre power demand tighten supply.",
    keyKPI:
      "Spot U3O8 price, NAV discount/premium, utility contracting cycle, primary mine supply, reactor restart / SMR pipeline",
    addCondition:
      "Spot uranium pullback while the structural supply deficit and reactor demand remain intact",
    trimCondition:
      "Spot price spikes well ahead of contracted utility demand or NAV premium becomes extreme",
    killCondition:
      "Sustained primary plus secondary supply surplus or a nuclear policy reversal",
    riskLevel: "High",
  },
  {
    ticker: "GLXY",
    name: "Galaxy Digital",
    theme: "Helios / AI data centers / digital assets infrastructure",
    weight: 7,
    capital: 2_100_000,
    sleeve: "Crypto-native infrastructure",
    thesis:
      "Market may still value Galaxy as crypto financial services while Helios becomes contracted AI infrastructure.",
    keyKPI:
      "Helios delivery, Phase I rent commencement, Phase II/III financing, tenant diversification",
    addCondition:
      "Helios milestones delivered while crypto beta pressures stock",
    trimCondition:
      "CoreWeave concentration or financing risk becomes underpriced",
    killCondition:
      "Helios delays, deteriorating financing terms or tenant concentration without compensation",
    riskLevel: "High",
  },
  {
    ticker: "COPX",
    name: "Global X Copper Miners ETF",
    theme: "Copper / electrification bottleneck",
    weight: 8,
    capital: 2_400_000,
    sleeve: "Physical infrastructure",
    thesis:
      "Diversified copper exposure to grid, data-centre and electrification bottlenecks.",
    keyKPI: "Copper inventories, mine supply, China demand, grid capex",
    addCondition: "Copper pullback despite intact grid/data-centre demand",
    trimCondition: "Supply response accelerates or global recession risk rises",
    killCondition: "Supply overwhelms demand for multiple quarters",
    riskLevel: "Medium",
  },
  {
    ticker: "AMZN",
    name: "Amazon",
    theme: "Bedrock / AI distribution",
    weight: 10,
    capital: 3_000_000,
    sleeve: "Applications & distribution",
    thesis:
      "Hyperscale cloud distribution and application-layer AI monetisation via AWS and Bedrock, with enterprise reach to turn AI demand into recurring revenue.",
    keyKPI:
      "AWS growth & backlog, Bedrock / AI service adoption, cloud margins, capex efficiency, operating leverage",
    addCondition: "AI monetisation improves while the market fixates on capex intensity",
    trimCondition: "Capex rises without revenue/margin evidence or AWS growth decelerates",
    killCondition: "AI adoption fails to translate into cloud revenue or margin uplift",
    riskLevel: "Low",
  },
  {
    ticker: "CIBR",
    name: "Cybersecurity ETF",
    theme: "Cybersecurity",
    weight: 8,
    capital: 2_400_000,
    sleeve: "Security & defence",
    thesis:
      "AI increases attack surfaces, fraud, identity threats and automated cyber risk.",
    keyKPI:
      "Security budgets, net retention, breach frequency, AI-security adoption",
    addCondition: "Security spend remains resilient during market weakness",
    trimCondition: "Standalone cyber multiples expand while growth slows",
    killCondition: "Hyperscalers capture most AI-security economics",
    riskLevel: "Medium",
  },
  {
    ticker: "WDEF",
    name: "European Defence ETF",
    theme: "European defense",
    weight: 5,
    capital: 1_500_000,
    sleeve: "Security & defence",
    thesis:
      "Diversified exposure to European defence primes as EU/NATO rearmament and autonomous warfare expand procurement and production backlogs.",
    keyKPI:
      "EU/NATO defence budgets, order backlog, procurement timelines, production capacity, fund flows",
    addCondition: "Backlog conversion improves after a valuation reset",
    trimCondition: "Valuations detach from backlog conversion",
    killCondition: "Defence spending reversal or sustained procurement delays",
    riskLevel: "Medium",
  },
  {
    ticker: "THYP",
    name: "Hyperliquid ETF",
    theme: "On-chain trading / financialization",
    weight: 3,
    capital: 900_000,
    sleeve: "Crypto-native infrastructure",
    thesis:
      "Direct exposure to decentralised trading rails and crypto-native market structure / financialization.",
    keyKPI: "Trading volumes, fees, buybacks, staking economics, ETF flows",
    addCondition: "Market structure traction continues after token drawdown",
    trimCondition: "Token valuation becomes disconnected from protocol usage",
    killCondition: "Market-share loss, regulatory impairment or security failure",
    riskLevel: "Very High",
  },
  {
    ticker: "CASH",
    name: "Cash buffer",
    theme: "Maintain further optionality",
    weight: 8,
    capital: 2_400_000,
    sleeve: "Cash buffer",
    thesis:
      "Rules-based dry powder held for drawdowns, IPO dislocations and thesis-confirming opportunities; preserves optionality.",
    keyKPI: "Market drawdowns, IPO pricing, valuation resets, thesis signals",
    addCondition: "Deploy after 15-25% drawdown if thesis KPIs remain intact",
    trimCondition: "N/A",
    killCondition: "N/A",
    riskLevel: "Low",
  },
];

// --- Derived portfolio metrics ---------------------------------------------

export const RESERVE_TICKER = "CASH";

/** Investable positions exclude the cash buffer. */
export const investablePositions = positions.filter(
  (p) => p.ticker !== RESERVE_TICKER
);

export const reserveWeight = positions
  .filter((p) => p.sleeve === "Cash buffer")
  .reduce((sum, p) => sum + p.weight, 0);

export const deployedWeight = 100 - reserveWeight;

export const sleeveOrder: Sleeve[] = [
  "Compute & semiconductors",
  "Physical infrastructure",
  "Crypto-native infrastructure",
  "Applications & distribution",
  "Security & defence",
  "Cash buffer",
];

export interface SleeveAggregate {
  sleeve: Sleeve;
  weight: number;
  capital: number;
  count: number;
}

export const sleeveAggregates: SleeveAggregate[] = sleeveOrder.map((sleeve) => {
  const members = positions.filter((p) => p.sleeve === sleeve);
  return {
    sleeve,
    weight: members.reduce((s, p) => s + p.weight, 0),
    capital: members.reduce((s, p) => s + p.capital, 0),
    count: members.length,
  };
});

/** Tickers of the five largest weights (used to highlight in the table). */
export const topFiveTickers = [...positions]
  .sort((a, b) => b.weight - a.weight)
  .slice(0, 5)
  .map((p) => p.ticker);
