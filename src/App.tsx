import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { Section } from "./components/ui/Section";
import { AllocationOverview } from "./components/AllocationOverview";
import { AllocationSandbox } from "./components/AllocationSandbox";
import { ScarcityStackMap } from "./components/ScarcityStackMap";
import { RiskDashboard } from "./components/RiskDashboard";
import { ConcentrationHeatmap } from "./components/ConcentrationHeatmap";
import { MarketSensitivity } from "./components/MarketSensitivity";
import { PositionMonitor } from "./components/PositionMonitor";

const navItems = [
  { id: "allocation", label: "Allocation" },
  { id: "sandbox", label: "What-if" },
  { id: "stack", label: "Scarcity Stack" },
  { id: "risk", label: "Risk" },
  { id: "monitor", label: "Monitor" },
];

export default function App() {
  return (
    <div className="min-h-full">
      <Header />

      {/* Sticky in-page navigation */}
      <nav className="sticky top-0 z-30 border-b border-ink-700/60 bg-ink-950/85 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-6 py-2">
          {navItems.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium text-slate-400 transition-colors hover:bg-ink-800 hover:text-slate-100"
            >
              {item.label}
            </a>
          ))}
        </div>
      </nav>

      <main className="mx-auto max-w-7xl space-y-12 px-6 py-10">
        <Section
          id="allocation"
          index="02"
          title="Allocation Overview"
          description="How the USD 30m is distributed across positions and sleeves."
        >
          <AllocationOverview />
        </Section>

        <Section
          id="sandbox"
          index="03"
          title="What-if Allocation"
          description="Stress the construction — drag weights and watch the portfolio recompute."
        >
          <AllocationSandbox />
        </Section>

        <Section
          id="stack"
          index="04"
          title="Scarcity Stack Map"
          description="The portfolio as a vertical stack — from foundational compute up to reserve capital."
        >
          <ScarcityStackMap />
        </Section>

        <Section
          id="risk"
          index="05"
          title="Risk Dashboard"
          description="Scenario analysis plus measured cross-holding correlation."
        >
          <div className="space-y-5">
            <RiskDashboard />
            <ConcentrationHeatmap />
            <MarketSensitivity />
          </div>
        </Section>

        <Section
          id="monitor"
          index="06"
          title="Position Monitor"
          description="Filter by sleeve; click any row for the full thesis and decision rules."
        >
          <PositionMonitor />
        </Section>
      </main>

      <Footer />
    </div>
  );
}
