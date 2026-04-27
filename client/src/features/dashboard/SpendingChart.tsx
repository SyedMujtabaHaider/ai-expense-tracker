import { Pie, PieChart, ResponsiveContainer, Tooltip, Cell } from "recharts";

type Datum = {
  name: string;
  total: number;
};

type SpendingChartProps = {
  data: Datum[];
};

const COLORS = ["#0f172a", "#334155", "#64748b", "#94a3b8", "#cbd5e1", "#e2e8f0"];

export function SpendingChart({ data }: SpendingChartProps) {
  const chartData = data.map((d) => ({ name: d.name, value: d.total }));
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            innerRadius={60}
            outerRadius={90}
            paddingAngle={3}
          >
            {chartData.map((_entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

