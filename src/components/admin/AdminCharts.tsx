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
import { WEEKLY_REVENUE_DATA } from "@/lib/catalog-data";
import { formatInr } from "@/lib/utils";

const LINE_DATA = [
  { label: "W1", current: 540000, previous: 440000 },
  { label: "W2", current: 660000, previous: 530000 },
  { label: "W3", current: 710000, previous: 610000 },
  { label: "W4", current: 825924, previous: 695000 },
];

export function RevenueVelocityChart() {
  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={WEEKLY_REVENUE_DATA} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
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
            {WEEKLY_REVENUE_DATA.map((entry, idx) => (
              <Cell
                key={entry.day}
                fill={idx === WEEKLY_REVENUE_DATA.length - 1 ? "#000000" : "#d4d4d4"}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function PeriodComparisonChart() {
  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={LINE_DATA} margin={{ top: 10, right: 12, left: -10, bottom: 0 }}>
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
