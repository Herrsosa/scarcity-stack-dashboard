import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
}

/** Base surface used throughout the dashboard. */
export function Card({ children, className = "" }: CardProps) {
  return (
    <div
      className={
        "rounded-xl border border-ink-700/70 bg-ink-850/80 shadow-sm " +
        className
      }
    >
      {children}
    </div>
  );
}

interface CardHeaderProps {
  title: string;
  subtitle?: string;
  /** Optional element rendered on the right side of the header. */
  action?: ReactNode;
}

export function CardHeader({ title, subtitle, action }: CardHeaderProps) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-ink-700/60 px-5 py-4">
      <div>
        <h3 className="text-sm font-semibold tracking-wide text-slate-100">
          {title}
        </h3>
        {subtitle && (
          <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>
        )}
      </div>
      {action}
    </div>
  );
}

export function CardBody({ children, className = "" }: CardProps) {
  return <div className={"px-5 py-4 " + className}>{children}</div>;
}
