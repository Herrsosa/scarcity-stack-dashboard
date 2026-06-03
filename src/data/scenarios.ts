// ---------------------------------------------------------------------------
// Risk scenarios for the Risk Dashboard. Tickers reference src/data/portfolio.
// ---------------------------------------------------------------------------

export type Severity = "Low" | "Medium" | "High" | "Very High";

export interface Scenario {
  name: string;
  description: string;
  winners: string[];
  losers: string[];
  action: string;
  severity: Severity;
}

export const scenarios: Scenario[] = [
  {
    name: "AI capex slowdown",
    description:
      "Hyperscaler order books soften and AI infrastructure spending decelerates.",
    winners: ["AMZN", "CIBR", "WDEF", "YCA", "CASH"],
    losers: ["NVDA", "ASML", "000660.KS", "VRT", "GLXY", "COPX"],
    action:
      "Reduce hardware if order books weaken; rotate toward cyber, defence, power and application-layer moats.",
    severity: "High",
  },
  {
    name: "Taiwan Strait shock",
    description:
      "Geopolitical escalation disrupts advanced-node semiconductor supply.",
    winners: ["CIBR", "WDEF", "YCA", "CASH", "THYP"],
    losers: ["NVDA", "ASML", "000660.KS"],
    action:
      "Cut semiconductor beta if probability rises materially; keep TSMC off the base portfolio. Crypto rails (THYP) may benefit from capital flight.",
    severity: "Very High",
  },
  {
    name: "Crypto drawdown",
    description:
      "Broad crypto beta sells off, pressuring crypto-native names regardless of fundamentals.",
    winners: ["CASH"],
    losers: ["GLXY", "THYP"],
    action:
      "Distinguish crypto beta from Helios thesis impairment; add to Galaxy only if Helios milestones remain intact.",
    severity: "Medium",
  },
  {
    name: "SpaceX IPO dislocation",
    description:
      "A high-profile IPO reprices private/public market expectations and drains liquidity.",
    winners: ["THYP", "CASH"],
    losers: ["Broad market"],
    action:
      "A liquidity drain could pressure the broad market; deploy the cash buffer only after IPO price, float, lockup and first trading dynamics are visible.",
    severity: "Medium",
  },
  {
    name: "AI productivity disappointment",
    description:
      "AI fails to deliver expected productivity gains; bubble narrative deflates.",
    winners: ["CIBR", "AMZN", "WDEF", "YCA", "CASH"],
    losers: ["NVDA", "ASML", "000660.KS", "VRT", "ETN", "GLXY", "COPX"],
    action:
      "Reduce hardware-heavy exposure and increase resilient security/defence/application names.",
    severity: "High",
  },
];
