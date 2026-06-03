import { scenarios } from "../data/scenarios";
import { severityBadgeClass } from "../lib/theme";
import { Card } from "./ui/Card";
import { Badge } from "./ui/Badge";

/** Render a list of tickers as small chips, or a muted dash when empty. */
function TickerChips({
  tickers,
  tone,
}: {
  tickers: string[];
  tone: "win" | "lose";
}) {
  if (tickers.length === 0) {
    return <span className="text-xs text-slate-600">None initially</span>;
  }
  const cls =
    tone === "win"
      ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-300"
      : "border-rose-500/25 bg-rose-500/10 text-rose-300";
  return (
    <div className="flex flex-wrap gap-1.5">
      {tickers.map((t) => (
        <span
          key={t}
          className={
            "rounded border px-1.5 py-0.5 font-mono text-[11px] " + cls
          }
        >
          {t}
        </span>
      ))}
    </div>
  );
}

export function RiskDashboard() {
  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] text-sm">
          <thead>
            <tr className="border-b border-ink-700/60 text-left text-[11px] uppercase tracking-wide text-slate-500">
              <th className="px-5 py-3 font-medium">Scenario</th>
              <th className="px-5 py-3 font-medium">Possible winners</th>
              <th className="px-5 py-3 font-medium">Possible losers</th>
              <th className="px-5 py-3 font-medium">Action</th>
              <th className="px-5 py-3 font-medium">Severity</th>
            </tr>
          </thead>
          <tbody>
            {scenarios.map((s) => (
              <tr
                key={s.name}
                className="border-b border-ink-800/60 align-top transition-colors hover:bg-ink-800/40"
              >
                <td className="px-5 py-4">
                  <div className="font-medium text-slate-100">{s.name}</div>
                  <p className="mt-1 max-w-[200px] text-xs leading-relaxed text-slate-500">
                    {s.description}
                  </p>
                </td>
                <td className="px-5 py-4">
                  <TickerChips tickers={s.winners} tone="win" />
                </td>
                <td className="px-5 py-4">
                  <TickerChips tickers={s.losers} tone="lose" />
                </td>
                <td className="px-5 py-4">
                  <p className="max-w-[320px] text-xs leading-relaxed text-slate-300">
                    {s.action}
                  </p>
                </td>
                <td className="px-5 py-4">
                  <Badge className={severityBadgeClass(s.severity)}>
                    {s.severity}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
