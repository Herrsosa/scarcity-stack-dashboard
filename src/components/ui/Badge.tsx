import type { ReactNode } from "react";

interface BadgeProps {
  children: ReactNode;
  /** Full Tailwind class string controlling text/bg/border colours. */
  className?: string;
}

/** Small pill used for risk levels, severities and tags. */
export function Badge({ children, className = "" }: BadgeProps) {
  return (
    <span
      className={
        "inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium leading-none whitespace-nowrap " +
        className
      }
    >
      {children}
    </span>
  );
}
