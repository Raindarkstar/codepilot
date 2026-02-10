"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useI18n } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n";

interface ProjectData {
  name: string;
  cost: number;
  tokens: number;
  sessions: number;
}

interface ProjectCostChartProps {
  data: ProjectData[];
}

const COLORS = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
  "var(--color-chart-5)",
  "oklch(0.65 0.15 150)",
  "oklch(0.65 0.15 30)",
  "oklch(0.65 0.15 210)",
];

function CustomTooltip({ active, payload, t }: { active?: boolean; payload?: Array<{ name: string; value: number; payload: ProjectData }>; t: (key: TranslationKey) => string }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="rounded-lg border border-border/50 bg-popover px-3 py-2 text-sm shadow-md">
      <p className="font-medium text-foreground">{d.name}</p>
      <p className="text-muted-foreground">
        {t("dash.cost")}: <span className="font-mono text-foreground">${d.cost.toFixed(2)}</span>
      </p>
      <p className="text-muted-foreground">
        {t("dash.sessions")}: <span className="font-mono text-foreground">{d.sessions}</span>
      </p>
    </div>
  );
}

export function ProjectCostChart({ data }: ProjectCostChartProps) {
  const { t } = useI18n();

  const total = data.reduce((s, d) => s + d.cost, 0);

  return (
    <Card className="py-4">
      <CardHeader className="px-4 pb-0">
        <CardTitle className="text-sm font-medium">{t("dash.costByProject")}</CardTitle>
      </CardHeader>
      <CardContent className="px-4 pt-2">
        {data.length === 0 ? (
          <div className="flex h-[200px] items-center justify-center text-sm text-muted-foreground">
            {t("common.noData")}
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <ResponsiveContainer width={140} height={140}>
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={36}
                  outerRadius={60}
                  paddingAngle={2}
                  dataKey="cost"
                  strokeWidth={0}
                >
                  {data.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip t={t} />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-col gap-1.5 text-xs overflow-auto max-h-[140px]">
              {data.map((d, i) => (
                <div key={d.name} className="flex items-center gap-2">
                  <div
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: COLORS[i % COLORS.length] }}
                  />
                  <span className="truncate text-muted-foreground max-w-[80px]" title={d.name}>{d.name}</span>
                  <span className="font-mono font-medium">${d.cost.toFixed(2)}</span>
                  <span className="text-muted-foreground/50">
                    {total > 0 ? `${((d.cost / total) * 100).toFixed(0)}%` : ''}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
