import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import {
  positions,
  sleeveAggregates,
  topFiveTickers,
  TOTAL_CAPITAL,
} from "../data/portfolio";
import { sleeveColor } from "../lib/theme";
import { usdMillions, pct } from "../lib/format";
import { Card, CardHeader, CardBody } from "./ui/Card";
import { Badge } from "./ui/Badge";

// Stable colour per position, tinted by its sleeve.
const pieData = positions.map((p) => ({
  name: p.ticker,
  value: p.weight,
  capital: p.capital,
  fill: sleeveColor[p.sleeve],
}));

const sleeveData = sleeveAggregates.map((s) => ({
  name: s.sleeve,
  weight: s.weight,
  capital: s.capital,
  fill: sleeveColor[s.sleeve],
}));

function ChartTooltip({
  active,
  payload,
  valueLabel,
}: {
  active?: boolean;
  payload?: any[];
  valueLabel: (d: any) => string;
}) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="rounded-md border border-ink-600 bg-ink-900 px-3 py-2 text-xs shadow-lg">
      <div className="font-medium text-slate-100">{d.name}</div>
      <div className="mt-0.5 text-slate-400">{valueLabel(d)}</div>
    </div>
  );
}

export function AllocationOverview() {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      {/* Donut by position weight */}
      <Card className="lg:col-span-1">
        <CardHeader title="Allocation by position" subtitle="Weight of total capital" />
        <CardBody>
          <div className="relative h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={92}
                  paddingAngle={1.5}
                  stroke="#0e131b"
                  strokeWidth={2}
                >
                  {pieData.map((d) => (
                    <Cell key={d.name} fill={d.fill} />
                  ))}
                </Pie>
                <Tooltip
                  content={
                    <ChartTooltip
                      valueLabel={(d) =>
                        `${pct(d.value)} · ${usdMillions(d.capital)}`
                      }
                    />
                  }
                />
              </PieChart>
            </ResponsiveContainer>
            {/* Centre label overlay */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <div className="text-2xl font-semibold tabular-nums text-slate-50">
                {usdMillions(TOTAL_CAPITAL)}
              </div>
              <div className="text-[11px] uppercase tracking-wide text-slate-500">
                13 line items
              </div>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Bar by sleeve */}
      <Card className="lg:col-span-2">
        <CardHeader title="Allocation by sleeve" subtitle="Aggregated weight per sleeve" />
        <CardBody>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={sleeveData}
                layout="vertical"
                margin={{ top: 4, right: 24, bottom: 4, left: 8 }}
              >
                <CartesianGrid
                  horizontal={false}
                  stroke="#232c3a"
                  strokeDasharray="3 3"
                />
                <XAxis
                  type="number"
                  domain={[0, 30]}
                  tick={{ fill: "#7d8896", fontSize: 11 }}
                  tickFormatter={(v) => `${v}%`}
                  axisLine={{ stroke: "#232c3a" }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={150}
                  tick={{ fill: "#cbd5e1", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: "#ffffff08" }}
                  content={
                    <ChartTooltip
                      valueLabel={(d) =>
                        `${pct(d.weight)} · ${usdMillions(d.capital)}`
                      }
                    />
                  }
                />
                <Bar dataKey="weight" radius={[0, 4, 4, 0]} barSize={18}>
                  {sleeveData.map((d) => (
                    <Cell key={d.name} fill={d.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardBody>
      </Card>

      {/* Holdings table */}
      <Card className="lg:col-span-3">
        <CardHeader
          title="Holdings"
          subtitle="Top 5 weights highlighted"
          action={
            <Badge className="border-accent/30 bg-accent/10 text-accent">
              Top 5
            </Badge>
          }
        />
        <CardBody className="!px-0 !py-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-ink-700/60 text-left text-[11px] uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-2.5 font-medium">Ticker</th>
                  <th className="px-5 py-2.5 font-medium">Name</th>
                  <th className="px-5 py-2.5 font-medium">Theme</th>
                  <th className="px-5 py-2.5 text-right font-medium">Weight</th>
                  <th className="px-5 py-2.5 text-right font-medium">Capital</th>
                </tr>
              </thead>
              <tbody>
                {positions.map((p) => {
                  const isTop = topFiveTickers.includes(p.ticker);
                  return (
                    <tr
                      key={p.ticker}
                      className={
                        "border-b border-ink-800/60 transition-colors hover:bg-ink-800/40 " +
                        (isTop ? "bg-accent/[0.04]" : "")
                      }
                    >
                      <td className="px-5 py-2.5">
                        <span className="flex items-center gap-2">
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: sleeveColor[p.sleeve] }}
                          />
                          <span className="font-mono text-xs font-medium text-slate-100">
                            {p.ticker}
                          </span>
                        </span>
                      </td>
                      <td className="px-5 py-2.5 text-slate-300">{p.name}</td>
                      <td className="px-5 py-2.5 text-slate-400">{p.theme}</td>
                      <td className="px-5 py-2.5 text-right font-medium tabular-nums text-slate-200">
                        {pct(p.weight)}
                      </td>
                      <td className="px-5 py-2.5 text-right tabular-nums text-slate-300">
                        {usdMillions(p.capital)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="text-[12px] font-medium text-slate-300">
                  <td className="px-5 py-3" colSpan={3}>
                    Total
                  </td>
                  <td className="px-5 py-3 text-right tabular-nums">100%</td>
                  <td className="px-5 py-3 text-right tabular-nums">
                    {usdMillions(TOTAL_CAPITAL)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
