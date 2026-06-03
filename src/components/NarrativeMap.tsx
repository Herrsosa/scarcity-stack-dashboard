import { useEffect, useMemo, useState } from "react";
import { positions } from "../data/portfolio";
import { correlation } from "../data/correlation";
import { sleeveColor } from "../lib/theme";
import {
  createSimulation,
  type SimLink,
  type SimNode,
} from "../lib/forceLayout";

interface NarrativeMapProps {
  open: boolean;
  onClose: () => void;
}

const WIDTH = 760;
const HEIGHT = 520;
// Only draw an edge when two holdings genuinely co-move.
const EDGE_THRESHOLD = 0.35;

// Map weight (3..13) -> node radius (11..26).
function radiusForWeight(w: number): number {
  return 11 + ((w - 3) / 10) * 15;
}

export function NarrativeMap({ open, onClose }: NarrativeMapProps) {
  const [hover, setHover] = useState<string | null>(null);

  // Build links from the REAL correlation matrix, then settle the force layout
  // synchronously to a deterministic, stable arrangement (no animation loop —
  // robust regardless of paint/visibility timing).
  const { nodes, links, neighbours } = useMemo(() => {
    const nodes: SimNode[] = positions.map((p) => ({
      id: p.ticker,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      r: radiusForWeight(p.weight),
    }));

    const links: SimLink[] = [];
    const neighbours = new Map<string, Set<string>>();
    positions.forEach((p) => neighbours.set(p.ticker, new Set()));

    const { tickers, matrix } = correlation;
    for (let i = 0; i < tickers.length; i++) {
      for (let j = i + 1; j < tickers.length; j++) {
        const v = matrix[i][j];
        if (v >= EDGE_THRESHOLD) {
          links.push({ source: tickers[i], target: tickers[j], strength: v });
          neighbours.get(tickers[i])!.add(tickers[j]);
          neighbours.get(tickers[j])!.add(tickers[i]);
        }
      }
    }

    // Settle to equilibrium up front.
    const sim = createSimulation(nodes, links, WIDTH, HEIGHT);
    for (let i = 0; i < 320; i++) sim.tick();

    return { nodes, links, neighbours };
  }, []);

  // Close on Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const posById = new Map(nodes.map((n) => [n.id, n]));
  const correlatedTickers = new Set(correlation.tickers);

  const isDimmed = (ticker: string) =>
    hover !== null && hover !== ticker && !neighbours.get(hover)?.has(ticker);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} aria-hidden />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Narrative map"
        className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-ink-700 bg-ink-900 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-ink-700/60 px-5 py-4">
          <div>
            <h3 className="text-sm font-semibold tracking-wide text-slate-100">
              Narrative Map
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Holdings linked by measured co-movement. Node size = weight · colour
              = sleeve · edges where weekly-return correlation ≥ {EDGE_THRESHOLD}.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-ink-700 bg-ink-850 px-2 py-1 text-xs text-slate-400 transition-colors hover:text-slate-200"
            aria-label="Close narrative map"
          >
            Esc ✕
          </button>
        </div>

        <div className="overflow-auto">
          <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            className="h-auto w-full"
            style={{ background: "radial-gradient(circle at 50% 40%, #141a24, #0e131b)" }}
          >
            {/* Edges */}
            <g>
              {links.map((l) => {
                const a = posById.get(l.source)!;
                const b = posById.get(l.target)!;
                const dim = isDimmed(l.source) || isDimmed(l.target);
                const highlight =
                  hover !== null && (l.source === hover || l.target === hover);
                return (
                  <line
                    key={`${l.source}-${l.target}`}
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke="#d8a657"
                    strokeWidth={0.6 + l.strength * 3}
                    strokeOpacity={
                      dim ? 0.05 : highlight ? 0.75 : 0.18 + l.strength * 0.3
                    }
                  />
                );
              })}
            </g>

            {/* Nodes */}
            <g>
              {positions.map((p) => {
                const n = posById.get(p.ticker)!;
                const dim = isDimmed(p.ticker);
                const isolated = !correlatedTickers.has(p.ticker);
                return (
                  <g
                    key={p.ticker}
                    transform={`translate(${n.x}, ${n.y})`}
                    onMouseEnter={() => setHover(p.ticker)}
                    onMouseLeave={() => setHover(null)}
                    style={{ cursor: "pointer", opacity: dim ? 0.25 : 1 }}
                  >
                    <circle
                      r={n.r}
                      fill={sleeveColor[p.sleeve]}
                      fillOpacity={isolated ? 0.25 : 0.9}
                      stroke={isolated ? "#3a4556" : "#0e131b"}
                      strokeWidth={2}
                      strokeDasharray={isolated ? "3 3" : undefined}
                    />
                    <text
                      textAnchor="middle"
                      dy={n.r + 12}
                      className="font-mono"
                      fontSize={10}
                      fill="#cbd5e1"
                    >
                      {p.ticker.replace(".KS", "").replace(".DE", "")}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
        </div>

        {/* Footer: legend + provenance */}
        <div className="border-t border-ink-700/60 px-5 py-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-400">
            {[...new Set(positions.map((p) => p.sleeve))].map((s) => (
              <span key={s} className="inline-flex items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: sleeveColor[s] }}
                />
                {s}
              </span>
            ))}
            <span className="inline-flex items-center gap-1.5 text-slate-500">
              <span className="h-2 w-2 rounded-full border border-dashed border-slate-500" />
              no correlation data (excluded)
            </span>
          </div>
          <p className="mt-2 text-[11px] text-slate-500">
            {correlation.meta.source} · {correlation.meta.method} ·{" "}
            {correlation.meta.window}
            {correlation.proxies.length > 0 &&
              " · " +
                correlation.proxies
                  .map((p) => `${p.ticker} via ${p.via}`)
                  .join(", ")}
          </p>
        </div>
      </div>
    </div>
  );
}
