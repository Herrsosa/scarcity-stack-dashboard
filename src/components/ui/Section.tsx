import type { ReactNode } from "react";

interface SectionProps {
  id: string;
  /** Two-digit ordinal shown before the title, e.g. "02". */
  index: string;
  title: string;
  description?: string;
  children: ReactNode;
}

/** A titled, anchored dashboard section. */
export function Section({ id, index, title, description, children }: SectionProps) {
  return (
    <section id={id} className="scroll-mt-20">
      <div className="mb-4 flex items-baseline gap-3">
        <span className="font-mono text-xs text-accent">{index}</span>
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-100">
            {title}
          </h2>
          {description && (
            <p className="mt-0.5 text-sm text-slate-400">{description}</p>
          )}
        </div>
      </div>
      {children}
    </section>
  );
}
