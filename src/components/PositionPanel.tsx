import { useEffect } from "react";
import type { Position } from "../data/portfolio";
import { riskBadgeClass, sleeveColor } from "../lib/theme";
import { pct, usdMillions, usdFull } from "../lib/format";
import { Badge } from "./ui/Badge";

interface PositionPanelProps {
  position: Position | null;
  onClose: () => void;
}

/** Labelled block of detail text used inside the panel. */
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wide text-slate-500">
        {label}
      </div>
      <div className="mt-1 text-sm leading-relaxed text-slate-300">{children}</div>
    </div>
  );
}

/** Add / trim / kill rule row, colour-coded. */
function Rule({
  label,
  text,
  tone,
}: {
  label: string;
  text: string;
  tone: "add" | "trim" | "kill";
}) {
  const dot =
    tone === "add"
      ? "bg-emerald-400"
      : tone === "trim"
        ? "bg-amber-400"
        : "bg-rose-400";
  return (
    <div className="flex gap-3 rounded-lg border border-ink-700/60 bg-ink-900/50 px-3 py-2.5">
      <span className={"mt-1.5 h-2 w-2 shrink-0 rounded-full " + dot} />
      <div>
        <div className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
          {label}
        </div>
        <div className="mt-0.5 text-sm leading-relaxed text-slate-300">{text}</div>
      </div>
    </div>
  );
}

export function PositionPanel({ position, onClose }: PositionPanelProps) {
  const open = position !== null;

  // Close on Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        className={
          "fixed inset-0 z-40 bg-black/50 transition-opacity duration-200 " +
          (open ? "opacity-100" : "pointer-events-none opacity-0")
        }
        aria-hidden
      />

      {/* Slide-over */}
      <aside
        className={
          "fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-ink-700 bg-ink-900 shadow-2xl transition-transform duration-200 ease-out " +
          (open ? "translate-x-0" : "translate-x-full")
        }
        role="dialog"
        aria-modal="true"
        aria-label={position ? `${position.name} detail` : undefined}
      >
        {position && (
          <>
            <div className="flex items-start justify-between gap-4 border-b border-ink-700/60 px-5 py-4">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: sleeveColor[position.sleeve] }}
                  />
                  <span className="font-mono text-sm font-semibold text-slate-100">
                    {position.ticker}
                  </span>
                  <Badge className={riskBadgeClass(position.riskLevel)}>
                    {position.riskLevel}
                  </Badge>
                </div>
                <h3 className="mt-1 text-lg font-semibold text-slate-50">
                  {position.name}
                </h3>
                <p className="text-xs text-slate-400">{position.theme}</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-md border border-ink-700 bg-ink-850 px-2 py-1 text-xs text-slate-400 transition-colors hover:text-slate-200"
                aria-label="Close panel"
              >
                Esc ✕
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
              {/* Key figures */}
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-lg border border-ink-700/60 bg-ink-850 px-3 py-2">
                  <div className="text-[11px] uppercase tracking-wide text-slate-500">
                    Weight
                  </div>
                  <div className="mt-0.5 text-base font-semibold tabular-nums text-slate-100">
                    {pct(position.weight)}
                  </div>
                </div>
                <div className="rounded-lg border border-ink-700/60 bg-ink-850 px-3 py-2">
                  <div className="text-[11px] uppercase tracking-wide text-slate-500">
                    Capital
                  </div>
                  <div className="mt-0.5 text-base font-semibold tabular-nums text-slate-100">
                    {usdMillions(position.capital)}
                  </div>
                </div>
                <div className="rounded-lg border border-ink-700/60 bg-ink-850 px-3 py-2">
                  <div className="text-[11px] uppercase tracking-wide text-slate-500">
                    Sleeve
                  </div>
                  <div className="mt-0.5 text-[11px] font-medium leading-tight text-slate-200">
                    {position.sleeve}
                  </div>
                </div>
              </div>

              <Field label="Thesis">{position.thesis}</Field>
              <Field label="Key KPIs">{position.keyKPI}</Field>

              <div>
                <div className="mb-2 text-[11px] uppercase tracking-wide text-slate-500">
                  Decision rules
                </div>
                <div className="space-y-2">
                  <Rule label="Add" text={position.addCondition} tone="add" />
                  <Rule label="Trim" text={position.trimCondition} tone="trim" />
                  <Rule label="Kill" text={position.killCondition} tone="kill" />
                </div>
              </div>

              <div className="rounded-lg border border-ink-700/60 bg-ink-850 px-3 py-2 text-[11px] text-slate-500">
                Allocated capital: {usdFull(position.capital)}
              </div>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
