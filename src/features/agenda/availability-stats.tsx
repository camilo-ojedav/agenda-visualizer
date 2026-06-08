"use client";

import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { availabilityHours, type AvailabilityBlock } from "@/lib/domain/block";
import { formatWeekday } from "@/lib/time/week";

const ONLINE_COLOR = "#0284c7";
const PRESENCIAL_COLOR = "#059669";

export function AvailabilityStats({
  days,
  blocks,
}: {
  days: string[];
  blocks: AvailabilityBlock[];
}) {
  const data = useMemo(() => {
    return days.map((day) => {
      const dayBlocks = blocks.filter((block) => block.blockDate === day);
      const totals = dayBlocks.reduce(
        (acc, block) => {
          const hours = availabilityHours(block);
          acc.online += hours.online;
          acc.presencial += hours.presencial;
          return acc;
        },
        { online: 0, presencial: 0 },
      );
      return {
        day: formatWeekday(day),
        online: Number(totals.online.toFixed(1)),
        presencial: Number(totals.presencial.toFixed(1)),
      };
    });
  }, [days, blocks]);

  const hasData = data.some((d) => d.online > 0 || d.presencial > 0);

  if (!hasData) {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        Aún no hay disponibilidad marcada esta semana.
      </p>
    );
  }

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis
            dataKey="day"
            tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
            tickLine={false}
            axisLine={{ stroke: "var(--border)" }}
          />
          <YAxis
            tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
            tickLine={false}
            axisLine={false}
            unit="h"
            width={40}
          />
          <Tooltip
            cursor={{ fill: "var(--card-muted)" }}
            contentStyle={{
              background: "var(--card)",
              border: "1px solid var(--border)",
              borderRadius: 12,
              fontSize: 13,
              color: "var(--foreground)",
            }}
            formatter={(value, name) => [`${value} h`, name]}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar
            dataKey="online"
            name="Online"
            fill={ONLINE_COLOR}
            radius={[4, 4, 0, 0]}
          />
          <Bar
            dataKey="presencial"
            name="Presencial"
            fill={PRESENCIAL_COLOR}
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
