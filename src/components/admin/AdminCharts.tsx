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
          <CartesianGrid stroke="#2e2e2e" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="day"
            stroke="#737373"
            tick={{ fontSize: 11, fontFamily: "monospace" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            stroke="#737373"
            tick={{ fontSize: 10, fontFamily: "monospace" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
          />
          <Tooltip
            cursor={{ fill: "#282828" }}
            contentStyle={{
              backgroundColor: "#141414",
              border: "1px solid #404040",
              fontFamily: "monospace",
              fontSize: 12,
            }}
            formatter={(value: number) => [formatInr(value), "Revenue"]}
          />
          <Bar dataKey="revenue">
            {WEEKLY_REVENUE_DATA.map((entry, idx) => (
              <Cell
                key={entry.day}
                fill={idx === WEEKLY_REVENUE_DATA.length - 1 ? "#d6ff00" : "#343434"}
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
          <CartesianGrid stroke="#2e2e2e" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="label"
            stroke="#737373"
            tick={{ fontSize: 11, fontFamily: "monospace" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            stroke="#737373"
            tick={{ fontSize: 10, fontFamily: "monospace" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `₹${(v / 100000).toFixed(1)}L`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#141414",
              border: "1px solid #404040",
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
            stroke="#666666"
            strokeWidth={2}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="current"
            stroke="#d6ff00"
            strokeWidth={3}
            dot={{ fill: "#d6ff00", r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
