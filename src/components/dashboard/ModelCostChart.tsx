"use client";

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useI18n } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n";

interface ModelData {
  model: string;
  cost: number;
  tokens: number;
  count: number;
}

interface ModelCostChartProps {
  data: ModelData[];
}

function formatModelName(model: string): string {
  return model
    .replace('claude-', '')
    .replace(/-\d{8}$/, '');
}

function CustomTooltip({ active, payload, t }: { active?: boolean; payload?: Array<{ payload: ModelData }>; t: (key: TranslationKey) => string }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="rounded-lg border border-border/50 bg-popover px-3 py-2 text-sm shadow-md">
      <p className="font-medium text-foreground">{d.model}</p>
      <p className="text-muted-foreground">
        {t("dash.cost")}: <span className="font-mono text-foreground">${d.cost.toFixed(2)}</span>
      </p>
      <p className="text-muted-foreground">
        {t("dash.requests")}: <span className="font-mono text-foreground">{d.count.toLocaleString()}</span>
      </p>
    </div>
  );
}

export function ModelCostChart({ data }: ModelCostChartProps) {
  const { t } = useI18n();

  const formatted = data.slice(0, 8).map((d) => ({
    ...d,
    label: formatModelName(d.model),
  }));

  return (
    <Card className="py-4">
      <CardHeader className="px-4 pb-0">
        <CardTitle className="text-sm font-medium">{t("dash.costByModel")}</CardTitle>
      </CardHeader>
      <CardContent className="px-4 pt-4">
        {data.length === 0 ? (
          <div className="flex h-[200px] items-center justify-center text-sm text-muted-foreground">
            {t("common.noData")}
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={formatted} layout="vertical" margin={{ top: 0, right: 4, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" strokeOpacity={0.5} horizontal={false} />
              <XAxis
                type="number"
                tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v: number) => `$${v.toFixed(0)}`}
              />
              <YAxis
                type="category"
                dataKey="label"
                tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }}
                tickLine={false}
                axisLine={false}
                width={100}
              />
              <Tooltip content={<CustomTooltip t={t} />} />
              <Bar dataKey="cost" fill="var(--color-chart-2)" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
