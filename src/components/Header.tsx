import {
  TOTAL_CAPITAL,
  investablePositions,
  deployedWeight,
  reserveWeight,
} from "../data/portfolio";
import { usdMillions, pct } from "../lib/format";

interface Stat {
  label: string;
  value: string;
  hint?: string;
}

const stats: Stat[] = [
  { label: "Total capital", value: usdMillions(TOTAL_CAPITAL), hint: "Long-only mandate" },
  {
    label: "Positions",
    value: String(investablePositions.length),
    hint: "Excludes reserve",
  },
  { label: "Deployed", value: pct(deployedWeight), hint: "Of total capital" },
  { label: "Cash buffer", value: pct(reserveWeight), hint: "Staged dry powder" },
];

export function Header() {
  return (
    <header className="border-b border-ink-700/60 bg-ink-900/60">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-7 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-ink-700 bg-ink-850 px-3 py-1 text-[11px] font-medium uppercase tracking-widest text-accent">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            Sigil Supernova · Investment memo
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-50 lg:text-3xl">
            Owning the Scarcity Stack
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-400">
            USD 30m public-market portfolio for the post-AI world
          </p>
        </div>

        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:gap-4">
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded-lg border border-ink-700/70 bg-ink-850 px-4 py-3"
            >
              <dt className="text-[11px] uppercase tracking-wide text-slate-500">
                {s.label}
              </dt>
              <dd className="mt-1 text-xl font-semibold tabular-nums text-slate-50">
                {s.value}
              </dd>
              {s.hint && (
                <dd className="mt-0.5 text-[11px] text-slate-500">{s.hint}</dd>
              )}
            </div>
          ))}
        </dl>
      </div>
    </header>
  );
}
