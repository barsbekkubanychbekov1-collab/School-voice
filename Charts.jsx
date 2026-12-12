import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PROBLEM_CATEGORIES, STATUSES } from "@/lib/taxonomy";

const COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];

const labelFor = (list, key) => list.find((item) => item.value === key)?.label ?? "Другое";

function Empty({ text }) {
  return (
    <p className="grid h-[220px] place-items-center rounded-xl border border-dashed border-border text-[12.5px] text-muted-foreground">
      {text}
    </p>
  );
}

export function CategoryChart({ data }) {
  if (!data?.length) return <Empty text="Пока нет данных по категориям" />;
  const rows = data.map((row) => ({ name: labelFor(PROBLEM_CATEGORIES, row.key), count: row.count }));

  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} layout="vertical" margin={{ top: 4, right: 16, bottom: 4, left: 4 }}>
          <CartesianGrid horizontal={false} stroke="hsl(var(--border))" strokeDasharray="3 3" />
          <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
          <YAxis
            type="category"
            dataKey="name"
            width={128}
            tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
          />
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              border: "1px solid hsl(var(--border))",
              background: "hsl(var(--card))",
              fontSize: 12,
            }}
          />
          <Bar dataKey="count" radius={[0, 6, 6, 0]} fill="hsl(var(--chart-1))" barSize={16} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StatusChart({ data }) {
  if (!data?.length) return <Empty text="Пока нет данных по статусам" />;
  const rows = data.map((row) => ({ name: labelFor(STATUSES, row.key), value: row.count }));

  return (
    <div className="flex flex-col items-center gap-3 sm:flex-row">
      <div className="h-[200px] w-full sm:w-1/2">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={rows} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78} paddingAngle={3}>
              {rows.map((entry, index) => (
                <Cell key={entry.name} fill={COLORS[index % COLORS.length]} stroke="transparent" />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                borderRadius: 12,
                border: "1px solid hsl(var(--border))",
                background: "hsl(var(--card))",
                fontSize: 12,
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="w-full space-y-1.5 sm:w-1/2">
        {rows.map((row, index) => (
          <li key={row.name} className="flex items-center justify-between gap-2 text-[12px]">
            <span className="flex items-center gap-2 text-foreground/80">
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: COLORS[index % COLORS.length] }}
                aria-hidden="true"
              />
              {row.name}
            </span>
            <span className="text-muted-foreground">{row.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function TrendChart({ data }) {
  if (!data?.length) return <Empty text="Пока нет реализованных предложений" />;

  return (
    <div className="h-[220px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, bottom: 4, left: -18 }}>
          <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              border: "1px solid hsl(var(--border))",
              background: "hsl(var(--card))",
              fontSize: 12,
            }}
          />
          <Line
            type="monotone"
            dataKey="count"
            stroke="hsl(var(--chart-2))"
            strokeWidth={2.4}
            dot={{ r: 3, fill: "hsl(var(--chart-2))" }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
