// ---------------------------------------------------------------------------
// The "Scarcity Stack" — vertical layers from compute up to reserve capital.
// ---------------------------------------------------------------------------

import type { Sleeve } from "./portfolio";

export interface StackLayer {
  /** Display label for the layer. */
  label: string;
  /** Sleeve(s) that map into this layer. */
  sleeve: Sleeve;
  /** Short explanation of why this layer is a scarcity point. */
  description: string;
  /** Tickers that belong to this layer, top-to-bottom. */
  tickers: string[];
}

// Ordered top (closest to demand) to bottom (foundational / optional capital).
export const stackLayers: StackLayer[] = [
  {
    label: "Application & distribution",
    sleeve: "Applications & distribution",
    description:
      "Where AI is monetised — hyperscale cloud distribution and application-layer software that turns compute into revenue.",
    tickers: ["AMZN"],
  },
  {
    label: "Security & defence",
    sleeve: "Security & defence",
    description:
      "Adversarial AI expands attack surfaces while rearmament makes defence production capacity scarce.",
    tickers: ["CIBR", "WDEF"],
  },
  {
    label: "Crypto-native infrastructure",
    sleeve: "Crypto-native infrastructure",
    description:
      "Contracted AI data-centre build-out and decentralised trading rails priced as crypto beta rather than infrastructure.",
    tickers: ["GLXY", "THYP"],
  },
  {
    label: "Physical infrastructure",
    sleeve: "Physical infrastructure",
    description:
      "The bottlenecks that turn chips into working data centres — cooling, electrical gear, nuclear fuel and copper.",
    tickers: ["VRT", "ETN", "YCA", "COPX"],
  },
  {
    label: "Compute & semiconductors",
    sleeve: "Compute & semiconductors",
    description:
      "The foundation of the stack — accelerated compute, the lithography chokepoint and the HBM memory wall.",
    tickers: ["NVDA", "ASML", "000660.KS"],
  },
  {
    label: "Cash buffer",
    sleeve: "Cash buffer",
    description:
      "Rules-based dry powder held for drawdowns, IPO dislocations and thesis-confirming opportunities.",
    tickers: ["CASH"],
  },
];
