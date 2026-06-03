import { correlation } from "../data/correlation";
import { positions } from "../data/portfolio";
import { sleeveColor } from "../lib/theme";
import { Card, CardHeader, CardBody } from "./ui/Card";

const sleeveByTicker = new Map(positions.map((p) => [p.ticker, p.sleeve]));

// Beta bar scale: 0 .. BETA_MAX maps to 0 .. 100% width.
const BETA_MAX = 3;

export function MarketSensitivity() {
  const { benchmark, meta } = correlation;
  const rows = Object.entries(benchmark.perHolding)
    .map(([ticker, v]) => ({ ticker, ...v }))
    .sort((a, b) => b.beta - a.beta);

  return (
    <Card>
      <CardHeader
        title={`Market sensitivity — vs ${benchmark.name}`}
        subtitle="How much of the book is just the Nasdaq, and how much is something else"
      />
      <CardBody>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_1fr]">
          {/* Portfolio headline */}
          <div className="space-y-3">
            <div className="rounded-lg border border-ink-700/60 bg-ink-900/50 px-4 py-3">
              <div className="text-[11px] uppercase tracking-wide text-slate-500">
                Portfolio correlation
              </div>
              <div className="mt-0.5 text-3xl font-semibold tabular-nums text-slate-50">
                {benchmark.portfolioCorrelation.toFixed(2)}
              </div>
              <div className="mt-1 text-[11px] leading-relaxed text-slate-500">
                High — the book moves largely with the Nasdaq, so the edge is in
                the names, not in being market-neutral.
              </div>
            </div>
            <div className="rounded-lg border border-ink-700/60 bg-ink-900/50 px-4 py-3">
              <div className="text-[11px] uppercase tracking-wide text-slate-500">
                Portfolio beta
              </div>
              <div className="mt-0.5 text-3xl font-semibold tabular-nums text-slate-50">
                {benchmark.portfolioBeta.toFixed(2)}
              </div>
              <div className="mt-1 text-[11px] leading-relaxed text-slate-500">
                ~{Math.round((benchmark.portfolioBeta - 1) * 100)}% more volatile
                than the index (incl. the {100 - benchmark.deployedWeight}% cash
                buffer drag).
              </div>
            </div>
          </div>

          {/* Per-holding beta bars */}
          <div>
            <div className="mb-2 flex items-center justify-between text-[11px] uppercase tracking-wide text-slate-500">
              <span>Beta by holding</span>
              <span>β · corr</span>
            </div>
            <div className="relative space-y-1.5">
              {rows.map((r) => (
                <div key={r.ticker} className="flex items-center gap-2">
                  <span className="flex w-20 items-center gap-1.5">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{
                        backgroundColor: sleeveColor[sleeveByTicker.get(r.ticker)!],
                      }}
                    />
                    <span className="font-mono text-[11px] text-slate-200">
                      {r.ticker.replace(".KS", "")}
                    </span>
                  </span>
                  <div className="relative h-2 flex-1 overflow-hidden rounded bg-ink-800">
                    <div
                      className="h-full rounded"
                      style={{
                        width: `${Math.min(r.beta / BETA_MAX, 1) * 100}%`,
                        backgroundColor: sleeveColor[sleeveByTicker.get(r.ticker)!],
                      }}
                    />
                  </div>
                  <span className="w-20 text-right text-[11px] tabular-nums text-slate-300">
                    {r.beta.toFixed(2)} ·{" "}
                    <span className="text-slate-500">{r.corr.toFixed(2)}</span>
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-3 border-t border-ink-700/60 pt-2 text-[11px] text-slate-500">
              {meta.source} · {meta.method} · {meta.window} · n = {meta.observations}.
              β &gt; 1 amplifies the index; low-β names (defence, uranium, cyber)
              are the diversifiers.
            </p>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}
