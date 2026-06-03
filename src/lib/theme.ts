// Shared visual mappings for risk, severity and sleeves.

import type { RiskLevel, Sleeve } from "../data/portfolio";
import type { Severity } from "../data/scenarios";

/** Tailwind classes for a risk/severity badge (text + bg + border). */
const badgeStyles: Record<RiskLevel, string> = {
  Low: "text-emerald-300 bg-emerald-500/10 border-emerald-500/30",
  Medium: "text-sky-300 bg-sky-500/10 border-sky-500/30",
  High: "text-amber-300 bg-amber-500/10 border-amber-500/30",
  "Very High": "text-rose-300 bg-rose-500/10 border-rose-500/30",
};

export function riskBadgeClass(level: RiskLevel): string {
  return badgeStyles[level];
}

export function severityBadgeClass(severity: Severity): string {
  // Severity shares the same scale as risk.
  return badgeStyles[severity];
}

/** Ordinal rank used for sorting by risk. */
export const riskRank: Record<RiskLevel, number> = {
  Low: 0,
  Medium: 1,
  High: 2,
  "Very High": 3,
};

/** Muted, distinguishable colours for each sleeve (charts + accents). */
export const sleeveColor: Record<Sleeve, string> = {
  "Compute & semiconductors": "#5e9ec7",
  "Physical infrastructure": "#6bbf9b",
  "Crypto-native infrastructure": "#b48ead",
  "Applications & distribution": "#d8a657",
  "Security & defence": "#c97b7b",
  "Cash buffer": "#7d8896",
};
