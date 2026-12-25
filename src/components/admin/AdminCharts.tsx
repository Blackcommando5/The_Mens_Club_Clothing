"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatInr } from "@/lib/utils";

export function RevenueVelocityChart({
  data,
}: {
  data?: Array<{ day: string; revenue: number }>;
}) {
  const chartData = data && data.length > 0 ? data : [];

  if (chartData.length === 0 || chartData.every((d) => d.revenue === 0)) {
    return (
      <div className="flex h-[260px] w-full items-center justify-center border border-dashed border-[#bdbdbd] bg-white font-mono text-xs text-neutral-500">
        No revenue data yet. Live orders will chart here automatically.
      </div>
    );
  }

  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid stroke="#e5e5e5" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="day"
            stroke="#737373"
            tick={{ fontSize: 11, fontFamily: "monospace", fill: "#525252" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            stroke="#737373"
            tick={{ fontSize: 10, fontFamily: "monospace", fill: "#525252" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
          />
          <Tooltip
            cursor={{ fill: "#f5f5f5" }}
            contentStyle={{
              backgroundColor: "#ffffff",
              border: "1px solid #000000",
              color: "#000000",
              fontFamily: "monospace",
              fontSize: 12,
            }}
            formatter={(value: number) => [formatInr(value), "Revenue"]}
          />
          <Bar dataKey="revenue">
            {chartData.map((entry, idx) => (
              <Cell
                key={entry.day}
                fill={idx === chartData.length - 1 ? "#000000" : "#d4d4d4"}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function PeriodComparisonChart({
  data,
}: {
  data?: Array<{ label: string; current: number; previous: number }>;
}) {
  const chartData = data && data.length > 0 ? data : [];

  if (chartData.length === 0 || chartData.every((d) => d.current === 0 && d.previous === 0)) {
    return (
      <div className="flex h-[260px] w-full items-center justify-center border border-dashed border-[#bdbdbd] bg-white font-mono text-xs text-neutral-500">
        No order history yet for period comparison.
      </div>
    );
  }

  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 10, right: 12, left: -10, bottom: 0 }}>
          <CartesianGrid stroke="#e5e5e5" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="label"
            stroke="#737373"
            tick={{ fontSize: 11, fontFamily: "monospace", fill: "#525252" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            stroke="#737373"
            tick={{ fontSize: 10, fontFamily: "monospace", fill: "#525252" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `₹${(v / 100000).toFixed(1)}L`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#ffffff",
              border: "1px solid #000000",
              color: "#000000",
              fontFamily: "monospace",
              fontSize: 12,
            }}
            formatter={(value: number, name: string) => [
              formatInr(value),
              name === "current" ? "Current Period" : "Previous Period",
            ]}
          />
          <Line
            type="monotone"
            dataKey="previous"
            stroke="#a3a3a3"
            strokeWidth={2}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="current"
            stroke="#000000"
            strokeWidth={3}
            dot={{ fill: "#000000", r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
