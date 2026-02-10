"use client";

import { useEffect, useState, useCallback } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Loading02Icon, ReloadIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { StatsCards } from "./StatsCards";
import { DailyCostChart } from "./DailyCostChart";
import { TokenBreakdownChart } from "./TokenBreakdownChart";
import { TopSessionsTable } from "./TopSessionsTable";
import { ProjectCostChart } from "./ProjectCostChart";
import { ModelCostChart } from "./ModelCostChart";

interface UsageStats {
  overview: {
    totalCost: number;
    totalTokens: number;
    totalSessions: number;
    avgCostPerSession: number;
  };
  daily: Array<{ date: string; cost: number; tokens: number; sessions: number }>;
  topSessions: Array<{
    id: string;
    title: string;
    project_name: string;
    cost: number;
    tokens: number;
    messageCount: number;
    date: string;
  }>;
  tokenBreakdown: {
    input: number;
    output: number;
    cacheRead: number;
    cacheCreation: number;
  };
  byProject: Array<{ name: string; cost: number; tokens: number; sessions: number }>;
  byModel: Array<{ model: string; cost: number; tokens: number; count: number }>;
}

export function UsageDashboard() {
  const { t } = useI18n();
  const [stats, setStats] = useState<UsageStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStats = useCallback(() => {
    setLoading(true);
    setError("");
    fetch("/api/stats")
      .then((r) => {
        if (!r.ok) throw new Error("Failed to fetch");
        return r.json();
      })
      .then((data) => setStats(data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <HugeiconsIcon icon={Loading02Icon} className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 text-sm text-muted-foreground">
        <p>{t("common.failedLoad")}</p>
        <Button variant="outline" size="sm" onClick={fetchStats} className="gap-2">
          <HugeiconsIcon icon={ReloadIcon} className="h-3.5 w-3.5" />
          {t("common.retry")}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border/50 px-6 pt-4 pb-4">
        <div>
          <h1 className="text-xl font-semibold">{t("dash.title")}</h1>
          <p className="text-sm text-muted-foreground">
            {t("dash.subtitle")}
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={fetchStats}
          className="h-8 w-8"
          title={t("common.refresh")}
        >
          <HugeiconsIcon icon={ReloadIcon} className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-5xl space-y-4">
          <StatsCards
            totalCost={stats.overview.totalCost}
            totalTokens={stats.overview.totalTokens}
            totalSessions={stats.overview.totalSessions}
            avgCostPerSession={stats.overview.avgCostPerSession}
          />

          <DailyCostChart data={stats.daily} />

          <div className="grid gap-4 lg:grid-cols-2">
            <ProjectCostChart data={stats.byProject} />
            <ModelCostChart data={stats.byModel} />
          </div>

          <div className="grid gap-4 lg:grid-cols-[1fr_1.5fr]">
            <TokenBreakdownChart
              input={stats.tokenBreakdown.input}
              output={stats.tokenBreakdown.output}
              cacheRead={stats.tokenBreakdown.cacheRead}
              cacheCreation={stats.tokenBreakdown.cacheCreation}
            />
            <TopSessionsTable sessions={stats.topSessions} />
          </div>
        </div>
      </div>
    </div>
  );
}
