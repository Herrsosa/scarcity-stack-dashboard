import { useMemo, useState } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import {
  investablePositions,
  sleeveOrder,
  TOTAL_CAPITAL,
  type Sleeve,
} from "../data/portfolio";
import { sleeveColor } from "../lib/theme";
import { pct, usdMillions } from "../lib/format";
import { Card, CardHeader, CardBody } from "./ui/Card";

type Weights = Record<string, number>;

// Sliders cover the investable positions only; the cash buffer is the residual.
const baseWeights: Weights = Object.fromEntries(
  investablePositions.map((p) => [p.ticker, p.weight])
);

const CASH_SLEEVE: Sleeve = "Cash buffer";

function roundTo(x: number, dp = 1): number {
  const f = 10 ** dp;
  return Math.round(x * f) / f;
}

export function AllocationSandbox() {
  const [weights, setWeights] = useState<Weights>({ ...baseWeights });

  // Deployed = sum of investable weights. Cash = whatever is left of 100%.
  // This keeps deployed + cash === 100 by construction, so you can never be
  // ">100% deployed" while still holding positive cash.
  const deployed = useMemo(
    () => roundTo(Object.values(weights).reduce((s, w) => s + w, 0)),
    [weights]
  );
  const cash = roundTo(100 - deployed);
  const overAllocated = cash < -0.05;

  const sleeveTotals = useMemo(() => {
    const map = new Map<Sleeve, number>();
    for (const p of investablePositions) {
      map.set(p.sleeve, (map.get(p.sleeve) ?? 0) + (weights[p.ticker] ?? 0));
    }
    map.set(CASH_SLEEVE, Math.max(cash, 0));
    return sleeveOrder.map((s) => ({ sleeve: s, weight: map.get(s) ?? 0 }));
  }, [weights, cash]);

  const pieData = useMemo(() => {
    const slices = investablePositions
      .filter((p) => (weights[p.ticker] ?? 0) > 0)
      .map((p) => ({
        name: p.ticker,
        value: weights[p.ticker],
        fill: sleeveColor[p.sleeve],
      }));
    if (cash > 0) {
      slices.push({ name: "CASH", value: cash, fill: sleeveColor[CASH_SLEEVE] });
    }
    return slices;
  }, [weights, cash]);

  const dirty = investablePositions.some(
    (p) => weights[p.ticker] !== baseWeights[p.ticker]
  );

  const setWeight = (ticker: string, value: number) =>
    setWeights((w) => ({ ...w, [ticker]: roundTo(value) }));

  const reset = () => setWeights({ ...baseWeights });

  return (
    <Card>
      <CardHeader
        title="What-if allocation"
        subtitle="Size positions and the cash buffer absorbs the difference — see deployment, sleeves and capital update live"
        action={
          <button
            type="button"
            onClick={reset}
            disabled={!dirty}
            className="rounded-md border border-ink-700 bg-ink-850 px-3 py-1 text-xs text-slate-300 transition-colors hover:border-ink-600 disabled:opacity-40"
          >
            Reset
          </button>
        }
      />
      <CardBody>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
          {/* Sliders */}
          <div className="space-y-2">
            {investablePositions.map((p) => {
              const w = weights[p.ticker] ?? 0;
              const delta = roundTo(w - baseWeights[p.ticker]);
              return (
                <div
                  key={p.ticker}
                  className="grid grid-cols-[120px_1fr_92px] items-center gap-3"
                >
                  <div className="flex items-center gap-2 truncate">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: sleeveColor[p.sleeve] }}
                    />
                    <span className="truncate font-mono text-xs text-slate-200">
                      {p.ticker}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={25}
                    step={0.5}
                    value={w}
                    onChange={(e) => setWeight(p.ticker, Number(e.target.value))}
                    className="accent-accent"
                    aria-label={`${p.ticker} weight`}
                  />
                  <div className="text-right text-xs tabular-nums">
                    <span className="font-medium text-slate-100">{pct(w)}</span>{" "}
                    {delta !== 0 && (
                      <span
                        className={delta > 0 ? "text-emerald-400" : "text-rose-400"}
                      >
                        {delta > 0 ? "+" : ""}
                        {pct(delta)}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Cash buffer — derived, not a slider */}
            <div className="grid grid-cols-[120px_1fr_92px] items-center gap-3 border-t border-ink-700/60 pt-2">
              <div className="flex items-center gap-2 truncate">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: sleeveColor[CASH_SLEEVE] }}
                />
                <span className="truncate font-mono text-xs text-slate-300">
                  CASH
                </span>
              </div>
              <div className="text-[11px] text-slate-500">
                residual (balances to 100%)
              </div>
              <div className="text-right text-xs tabular-nums">
                <span
                  className={
                    "font-medium " +
                    (overAllocated ? "text-rose-400" : "text-slate-100")
                  }
                >
                  {pct(cash)}
                </span>
              </div>
            </div>
          </div>

          {/* Live readout */}
          <div className="space-y-4">
            <div className="relative h-44">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={76}
                    paddingAngle={1.5}
                    stroke="#0e131b"
                    strokeWidth={2}
                    isAnimationActive={false}
                  >
                    {pieData.map((d) => (
                      <Cell key={d.name} fill={d.fill} />
                    ))}
                  </Pie>
                  <Tooltip
                    content={({ active, payload }: any) =>
                      active && payload?.length ? (
                        <div className="rounded-md border border-ink-600 bg-ink-900 px-3 py-2 text-xs">
                          <span className="font-medium text-slate-100">
                            {payload[0].payload.name}
                          </span>{" "}
                          <span className="text-slate-400">
                            {pct(payload[0].value)}
                          </span>
                        </div>
                      ) : null
                    }
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span
                  className={
                    "text-lg font-semibold tabular-nums " +
                    (overAllocated ? "text-rose-300" : "text-slate-50")
                  }
                >
                  {pct(deployed)}
                </span>
                <span className="text-[10px] uppercase tracking-wide text-slate-500">
                  deployed
                </span>
              </div>
            </div>

            {overAllocated && (
              <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-[11px] text-rose-300">
                Over-allocated by {pct(Math.abs(cash))} — long-only book can’t
                exceed 100%. Trim positions to rebuild the cash buffer.
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-lg border border-ink-700/60 bg-ink-900/50 px-3 py-2">
                <div className="text-[11px] uppercase tracking-wide text-slate-500">
                  Deployed
                </div>
                <div className="mt-0.5 text-base font-semibold tabular-nums text-slate-100">
                  {pct(deployed)}
                </div>
              </div>
              <div className="rounded-lg border border-ink-700/60 bg-ink-900/50 px-3 py-2">
                <div className="text-[11px] uppercase tracking-wide text-slate-500">
                  Cash buffer
                </div>
                <div
                  className={
                    "mt-0.5 text-base font-semibold tabular-nums " +
                    (overAllocated ? "text-rose-300" : "text-slate-100")
                  }
                >
                  {pct(cash)}
                </div>
              </div>
            </div>

            {/* Sleeve breakdown */}
            <div className="space-y-1.5">
              {sleeveTotals.map((s) => (
                <div key={s.sleeve} className="flex items-center gap-2">
                  <span className="w-2 shrink-0">
                    <span
                      className="block h-2 w-2 rounded-full"
                      style={{ backgroundColor: sleeveColor[s.sleeve] }}
                    />
                  </span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded bg-ink-800">
                    <div
                      className="h-full rounded"
                      style={{
                        width: `${Math.min(s.weight / 35, 1) * 100}%`,
                        backgroundColor: sleeveColor[s.sleeve],
                      }}
                    />
                  </div>
                  <span className="w-28 truncate text-[11px] text-slate-400">
                    {s.sleeve}
                  </span>
                  <span className="w-10 text-right text-[11px] tabular-nums text-slate-300">
                    {pct(roundTo(s.weight))}
                  </span>
                </div>
              ))}
            </div>

            <p className="text-[11px] text-slate-500">
              Capital deployed of the {usdMillions(TOTAL_CAPITAL)} fund:{" "}
              <span className="text-slate-300">
                {usdMillions((deployed / 100) * TOTAL_CAPITAL)}
              </span>
              {!overAllocated && (
                <>
                  {" "}· cash held:{" "}
                  <span className="text-slate-300">
                    {usdMillions((cash / 100) * TOTAL_CAPITAL)}
                  </span>
                </>
              )}
              .
            </p>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}
