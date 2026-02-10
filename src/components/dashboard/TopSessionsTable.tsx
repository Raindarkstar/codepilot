"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useI18n } from "@/lib/i18n";

interface SessionData {
  id: string;
  title: string;
  project_name: string;
  cost: number;
  tokens: number;
  messageCount: number;
  date: string;
}

interface TopSessionsTableProps {
  sessions: SessionData[];
}

function formatTokens(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString();
}

export function TopSessionsTable({ sessions }: TopSessionsTableProps) {
  const { t } = useI18n();

  return (
    <Card className="py-4">
      <CardHeader className="px-4 pb-0">
        <CardTitle className="text-sm font-medium">{t("dash.topSessions")}</CardTitle>
      </CardHeader>
      <CardContent className="px-4 pt-3">
        {sessions.length === 0 ? (
          <div className="flex h-[200px] items-center justify-center text-sm text-muted-foreground">
            {t("common.noData")}
          </div>
        ) : (
          <div className="overflow-auto max-h-[280px]">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-card">
                <tr className="border-b border-border/50 text-muted-foreground">
                  <th className="pb-2 text-left font-medium">{t("dash.session")}</th>
                  <th className="pb-2 text-right font-medium">{t("dash.cost")}</th>
                  <th className="hidden pb-2 text-right font-medium sm:table-cell">{t("dash.tokens")}</th>
                  <th className="hidden pb-2 text-right font-medium md:table-cell">{t("dash.messages")}</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((s, i) => (
                  <tr key={`${s.id}-${i}`} className="border-b border-border/30 last:border-0">
                    <td className="max-w-[200px] py-2 pr-3">
                      <div className="truncate text-foreground" title={s.title}>
                        {s.title}
                      </div>
                      {s.project_name && (
                        <div className="truncate text-[10px] text-muted-foreground/50">
                          {s.project_name}
                        </div>
                      )}
                    </td>
                    <td className="py-2 text-right font-mono whitespace-nowrap">
                      ${s.cost.toFixed(2)}
                    </td>
                    <td className="hidden py-2 text-right font-mono sm:table-cell">
                      {formatTokens(s.tokens)}
                    </td>
                    <td className="hidden py-2 text-right font-mono md:table-cell">
                      {s.messageCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
