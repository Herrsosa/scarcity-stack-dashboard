import { useMemo, useState } from "react";
import { correlation } from "../data/correlation";
import { positions } from "../data/portfolio";
import { sleeveColor } from "../lib/theme";
import { Card, CardHeader, CardBody } from "./ui/Card";
import { NarrativeMap } from "./NarrativeMap";

const sleeveByTicker = new Map(positions.map((p) => [p.ticker, p.sleeve]));

/**
 * Diverging colour for a correlation value.
 * Positive -> warm amber, negative -> cool teal, ~0 -> transparent.
 */
function cellColor(v: number): string {
  const a = Math.min(Math.abs(v), 1);
  if (v >= 0) return `rgba(216, 166, 87, ${(0.12 + a * 0.75).toFixed(3)})`;
  return `rgba(107, 191, 155, ${(0.12 + a * 0.75).toFixed(3)})`;
}

interface PairStat {
  a: string;
  b: string;
  v: number;
}

export function ConcentrationHeatmap() {
  const { tickers, matrix, meta, excluded, proxies } = correlation;
  const [hover, setHover] = useState<PairStat | null>(null);
  const [mapOpen, setMapOpen] = useState(false);

  // Derived stats from the real matrix (upper triangle, off-diagonal).
  const stats = useMemo(() => {
    const pairs: PairStat[] = [];
    for (let i = 0; i < tickers.length; i++) {
      for (let j = i + 1; j < tickers.length; j++) {
        pairs.push({ a: tickers[i], b: tickers[j], v: matrix[i][j] });
      }
    }
    const avg = pairs.reduce((s, p) => s + p.v, 0) / pairs.length;
    const sorted = [...pairs].sort((x, y) => y.v - x.v);
    return {
      avg,
      most: sorted[0],
      least: sorted[sorted.length - 1],
    };
  }, [tickers, matrix]);

  const active = hover ?? stats.most;

  return (
    <Card>
      <CardHeader
        title="Cross-holding correlation"
        subtitle="Where the book really moves together — measured, not assumed"
        action={
          <button
            type="button"
            onClick={() => setMapOpen(true)}
            className="rounded-md border border-accent/40 bg-accent/15 px-3 py-1.5 text-xs font-medium text-accent transition-colors hover:bg-accent/25"
          >
            Narrative map →
          </button>
        }
      />
      <CardBody>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_220px]">
          {/* Heatmap grid */}
          <div className="overflow-x-auto">
            <table className="border-separate border-spacing-0.5 text-[11px]">
              <thead>
                <tr>
                  <th className="sticky left-0 bg-ink-850" />
                  {tickers.map((t) => (
                    <th
                      key={t}
                      className="px-1 pb-1 text-center font-mono font-medium text-slate-400"
                    >
                      <span className="inline-flex items-center gap-1">
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{
                            backgroundColor:
                              sleeveColor[sleeveByTicker.get(t)!],
                          }}
                        />
                        {t.replace(".KS", "").replace(".DE", "")}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tickers.map((rt, i) => (
                  <tr key={rt}>
                    <th className="sticky left-0 z-10 bg-ink-850 py-0.5 pr-2 text-right font-mono font-medium text-slate-400 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{
                            backgroundColor:
                              sleeveColor[sleeveByTicker.get(rt)!],
                          }}
                        />
                        {rt.replace(".KS", "").replace(".DE", "")}
                      </span>
                    </th>
                    {tickers.map((ct, j) => {
                      const v = matrix[i][j];
                      const diag = i === j;
                      return (
                        <td
                          key={ct}
                          onMouseEnter={() =>
                            !diag && setHover({ a: rt, b: ct, v })
                          }
                          onMouseLeave={() => setHover(null)}
                          title={`${rt} · ${ct}: ${v.toFixed(2)}`}
                          className={
                            "h-7 w-9 cursor-default text-center align-middle tabular-nums transition-colors " +
                            (diag
                              ? "font-semibold text-slate-500"
                              : "text-slate-200")
                          }
                          style={{
                            backgroundColor: diag
                              ? "rgba(255,255,255,0.04)"
                              : cellColor(v),
                          }}
                        >
                          {diag ? "—" : v.toFixed(2)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Legend */}
            <div className="mt-3 flex items-center gap-3 text-[11px] text-slate-500">
              <span>−1</span>
              <span className="h-2 w-40 rounded bg-gradient-to-r from-[#6bbf9b] via-ink-800 to-[#d8a657]" />
              <span>+1</span>
              <span className="ml-2">teal = diversifying · amber = moves together</span>
            </div>
          </div>

          {/* Readouts derived from the matrix */}
          <div className="space-y-3">
            <div className="rounded-lg border border-ink-700/60 bg-ink-900/50 px-3 py-2.5">
              <div className="text-[11px] uppercase tracking-wide text-slate-500">
                Avg pairwise correlation
              </div>
              <div className="mt-0.5 text-2xl font-semibold tabular-nums text-slate-100">
                {stats.avg.toFixed(2)}
              </div>
              <div className="mt-0.5 text-[11px] text-slate-500">
                Moderate — the book is genuinely diversified across scarcity
                drivers, not one AI bet.
              </div>
            </div>

            <div className="rounded-lg border border-ink-700/60 bg-ink-900/50 px-3 py-2.5">
              <div className="text-[11px] uppercase tracking-wide text-slate-500">
                Most correlated
              </div>
              <div className="mt-0.5 font-mono text-sm text-amber-300">
                {stats.most.a} · {stats.most.b}{" "}
                <span className="tabular-nums">{stats.most.v.toFixed(2)}</span>
              </div>
              <div className="mt-1 text-[11px] uppercase tracking-wide text-slate-500">
                Best diversifier
              </div>
              <div className="mt-0.5 font-mono text-sm text-emerald-300">
                {stats.least.a} · {stats.least.b}{" "}
                <span className="tabular-nums">{stats.least.v.toFixed(2)}</span>
              </div>
            </div>

            <div className="rounded-lg border border-ink-700/60 bg-ink-900/50 px-3 py-2.5 text-[11px] leading-relaxed text-slate-400">
              <span className="text-slate-300">Hover</span> any cell:{" "}
              <span className="font-mono text-slate-200">
                {active.a} · {active.b}
              </span>{" "}
              = <span className="tabular-nums">{active.v.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Provenance + exclusions */}
        <div className="mt-5 space-y-1 border-t border-ink-700/60 pt-3 text-[11px] text-slate-500">
          <p>
            <span className="text-slate-400">Source:</span> {meta.source} ·{" "}
            {meta.method} · {meta.window} · n = {meta.observations} ·{" "}
            base {meta.baseCurrency}
          </p>
          {proxies.length > 0 && (
            <p>
              <span className="text-slate-400">Proxy:</span>{" "}
              {proxies.map((p) => `${p.ticker} via ${p.via}`).join(" · ")}
            </p>
          )}
          <p>
            <span className="text-slate-400">Excluded:</span>{" "}
            {excluded.map((e) => `${e.ticker} (${e.reason.toLowerCase()})`).join(" · ")}
          </p>
        </div>
      </CardBody>

      <NarrativeMap open={mapOpen} onClose={() => setMapOpen(false)} />
    </Card>
  );
}
