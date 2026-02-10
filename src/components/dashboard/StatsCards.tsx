"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useI18n } from "@/lib/i18n";

interface StatsCardsProps {
  totalCost: number;
  totalTokens: number;
  totalSessions: number;
  avgCostPerSession: number;
}

export function StatsCards({ totalCost, totalTokens, totalSessions, avgCostPerSession }: StatsCardsProps) {
  const { t } = useI18n();

  const cards = [
    {
      label: t("dash.totalCost"),
      value: `$${totalCost.toFixed(2)}`,
      sub: t("dash.usd"),
    },
    {
      label: t("dash.totalTokens"),
      value: formatNumber(totalTokens),
      sub: t("dash.inputOutput"),
    },
    {
      label: t("dash.sessions"),
      value: totalSessions.toLocaleString(),
      sub: t("dash.conversations"),
    },
    {
      label: t("dash.avgPerSession"),
      value: `$${avgCostPerSession.toFixed(4)}`,
      sub: t("dash.perConversation"),
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map((c) => (
        <Card key={c.label} className="gap-0 py-4">
          <CardContent className="px-4">
            <p className="text-xs font-medium text-muted-foreground">{c.label}</p>
            <p className="mt-1 text-2xl font-bold tracking-tight">{c.value}</p>
            <p className="mt-0.5 text-[11px] text-muted-foreground/60">{c.sub}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function formatNumber(n: number): string {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)}B`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString();
}
