import { useMemo, useState } from "react";
import {
  positions,
  sleeveOrder,
  type Position,
  type Sleeve,
} from "../data/portfolio";
import { sleeveColor } from "../lib/theme";
import { pct, usdFull } from "../lib/format";
import { Card } from "./ui/Card";
import { PositionPanel } from "./PositionPanel";

type SleeveFilter = Sleeve | "All";

/** A pill-style segmented filter control. */
function FilterGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: T[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="mr-1 text-[11px] uppercase tracking-wide text-slate-500">
        {label}
      </span>
      {options.map((opt) => {
        const active = opt === value;
        return (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(opt)}
            className={
              "rounded-md border px-2.5 py-1 text-xs transition-colors " +
              (active
                ? "border-accent/40 bg-accent/15 text-accent"
                : "border-ink-700 bg-ink-850 text-slate-400 hover:border-ink-600 hover:text-slate-200")
            }
          >
            {opt}
          </button>
        );
      })}
    </div>
  );
}

export function PositionMonitor() {
  const [sleeveFilter, setSleeveFilter] = useState<SleeveFilter>("All");
  const [selected, setSelected] = useState<Position | null>(null);

  const rows = useMemo(() => {
    return positions
      .filter((p) => sleeveFilter === "All" || p.sleeve === sleeveFilter)
      .sort((a, b) => b.weight - a.weight || a.ticker.localeCompare(b.ticker));
  }, [sleeveFilter]);

  return (
    <>
      <Card className="overflow-hidden">
        {/* Filters */}
        <div className="flex flex-col gap-3 border-b border-ink-700/60 px-5 py-4">
          <FilterGroup<SleeveFilter>
            label="Sleeve"
            options={["All", ...sleeveOrder]}
            value={sleeveFilter}
            onChange={setSleeveFilter}
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead>
              <tr className="border-b border-ink-700/60 text-left text-[11px] uppercase tracking-wide text-slate-500">
                <th className="px-5 py-2.5 font-medium">Ticker</th>
                <th className="px-5 py-2.5 text-right font-medium">Weight</th>
                <th className="px-5 py-2.5 font-medium">Thesis</th>
                <th className="px-5 py-2.5 font-medium">Key KPI</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr
                  key={p.ticker}
                  onClick={() => setSelected(p)}
                  className={
                    "cursor-pointer border-b border-ink-800/60 align-top transition-colors hover:bg-ink-800/50 " +
                    (selected?.ticker === p.ticker ? "bg-accent/[0.06]" : "")
                  }
                >
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: sleeveColor[p.sleeve] }}
                      />
                      <div className="leading-tight">
                        <div className="font-mono text-xs font-medium text-slate-100">
                          {p.ticker}
                        </div>
                        <div className="text-[11px] text-slate-500">{p.name}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-right font-medium tabular-nums text-slate-200">
                    {pct(p.weight)}
                  </td>
                  <td className="px-5 py-3">
                    <p className="max-w-[320px] text-xs leading-relaxed text-slate-400">
                      {p.thesis}
                    </p>
                  </td>
                  <td className="px-5 py-3">
                    <p className="max-w-[260px] text-xs leading-relaxed text-slate-400">
                      {p.keyKPI}
                    </p>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-10 text-center text-sm text-slate-500"
                  >
                    No positions match the selected filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-ink-700/60 px-5 py-2.5 text-[11px] text-slate-500">
          {rows.length} of {positions.length} line items ·{" "}
          <span className="text-slate-400">
            {usdFull(rows.reduce((s, p) => s + p.capital, 0))}
          </span>{" "}
          shown · click any row for detail
        </div>
      </Card>

      <PositionPanel position={selected} onClose={() => setSelected(null)} />
    </>
  );
}
