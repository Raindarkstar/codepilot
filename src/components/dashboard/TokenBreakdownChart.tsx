"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useI18n } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n";

interface TokenBreakdownChartProps {
  input: number;
  output: number;
  cacheRead: number;
  cacheCreation: number;
}

const COLORS = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
];

function formatTokens(n: number): string {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)}B`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString();
}

function CustomTooltip({ active, payload, t }: { active?: boolean; payload?: Array<{ name: string; value: number }>; t: (key: TranslationKey) => string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border/50 bg-popover px-3 py-2 text-sm shadow-md">
      <p className="text-muted-foreground">
        {payload[0].name}: <span className="font-mono text-foreground">{formatTokens(payload[0].value)}</span>
      </p>
    </div>
  );
}

export function TokenBreakdownChart({ input, output, cacheRead, cacheCreation }: TokenBreakdownChartProps) {
  const { t } = useI18n();

  const data = [
    { name: t("dash.input"), value: input },
    { name: t("dash.output"), value: output },
    { name: t("dash.cacheRead"), value: cacheRead },
    { name: t("dash.cacheWrite"), value: cacheCreation },
  ].filter((d) => d.value > 0);

  const total = input + output + cacheRead + cacheCreation;

  return (
    <Card className="py-4">
      <CardHeader className="px-4 pb-0">
        <CardTitle className="text-sm font-medium">{t("dash.tokenBreakdown")}</CardTitle>
      </CardHeader>
      <CardContent className="px-4 pt-2">
        {total === 0 ? (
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
                  dataKey="value"
                  strokeWidth={0}
                >
                  {data.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip t={t} />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-col gap-2 text-xs">
              {data.map((d, i) => (
                <div key={d.name} className="flex items-center gap-2">
                  <div
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: COLORS[i % COLORS.length] }}
                  />
                  <span className="text-muted-foreground">{d.name}</span>
                  <span className="font-mono font-medium">{formatTokens(d.value)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
