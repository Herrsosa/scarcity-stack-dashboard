import { stackLayers } from "../data/stack";
import { positions } from "../data/portfolio";
import { sleeveColor } from "../lib/theme";
import { pct, usdMillions } from "../lib/format";
import { Card } from "./ui/Card";

const byTicker = new Map(positions.map((p) => [p.ticker, p]));

export function ScarcityStackMap() {
  return (
    <Card className="overflow-hidden">
      <div className="space-y-px">
        {stackLayers.map((layer, i) => {
          const members = layer.tickers
            .map((t) => byTicker.get(t))
            .filter((p): p is NonNullable<typeof p> => Boolean(p));
          const layerWeight = members.reduce((s, p) => s + p.weight, 0);
          const color = sleeveColor[layer.sleeve];

          return (
            <div
              key={layer.label}
              className="relative bg-ink-850/60 px-5 py-4 transition-colors hover:bg-ink-800/50"
              style={{ borderLeft: `3px solid ${color}` }}
            >
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-[260px_1fr] lg:items-center">
                {/* Layer label + description */}
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] text-slate-500">
                      L{stackLayers.length - i}
                    </span>
                    <h4 className="text-sm font-semibold text-slate-100">
                      {layer.label}
                    </h4>
                    <span
                      className="text-xs font-medium tabular-nums"
                      style={{ color }}
                    >
                      {pct(layerWeight)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    {layer.description}
                  </p>
                </div>

                {/* Linked positions */}
                <div className="flex flex-wrap gap-2">
                  {members.map((p) => (
                    <div
                      key={p.ticker}
                      className="flex items-center gap-2 rounded-lg border border-ink-700/70 bg-ink-900/70 px-3 py-2"
                    >
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: color }}
                      />
                      <div className="leading-tight">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs font-medium text-slate-100">
                            {p.ticker}
                          </span>
                          <span className="text-[11px] tabular-nums text-slate-500">
                            {pct(p.weight)} · {usdMillions(p.capital)}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400">{p.name}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
