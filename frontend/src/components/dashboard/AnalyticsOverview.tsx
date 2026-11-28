"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { apiClient } from "@/lib/api-client";
import { Card } from "@/components/ui";
import {
  Activity,
  ShieldAlert,
  Zap,
  Code2,
  TrendingDown,
  TrendingUp,
  FileCode,
  Flame,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";

interface AnalyticsData {
  total_reviews: number;
  avg_risk_score: number;
  health_score: number;
  trend_points: Array<{
    id: number;
    pr_number: number;
    title: string;
    risk_score: number;
    created_at: string;
    security_issues: number;
    perf_issues: number;
    quality_issues: number;
    total_issues: number;
  }>;
  category_distribution: {
    security: number;
    performance: number;
    quality: number;
    total: number;
  };
  hotspot_files: Array<{
    file_path: string;
    flagged_count: number;
  }>;
}

export function AnalyticsOverview() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchTrends = async () => {
    setIsLoading(true);
    try {
      const res = await apiClient.getAnalyticsTrends();
      setData(res);
    } catch {
      // Fallback or leave null
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTrends();
  }, []);

  if (isLoading && !data) {
    return (
      <Card className="p-6 bg-white border-[#e5e2d9] shadow-2xs">
        <div className="flex items-center justify-center py-8 text-[#8a8880] text-xs gap-2">
          <RefreshCw className="w-4 h-4 animate-spin text-[#111111]" />
          <span>Loading historical risk trajectory & codebase analytics...</span>
        </div>
      </Card>
    );
  }

  if (!data || data.total_reviews === 0) {
    return null;
  }

  const { total, security, performance, quality } = data.category_distribution;
  const secPct = total > 0 ? Math.round((security / total) * 100) : 0;
  const perfPct = total > 0 ? Math.round((performance / total) * 100) : 0;
  const qualPct = total > 0 ? Math.max(0, 100 - secPct - perfPct) : 0;

  // Determine health color and badge
  const health = data.health_score;
  const healthColor =
    health >= 80 ? "text-[#059669]" : health >= 60 ? "text-[#d97706]" : "text-[#e11d48]";
  const healthBg =
    health >= 80 ? "bg-[#ecfdf5] border-[#a7f3d0]" : health >= 60 ? "bg-[#fffbeb] border-[#fde68a]" : "bg-[#fff1f2] border-[#fecdd3]";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-[#111111]" />
          <h2 className="text-sm font-bold text-[#111111]">Historical Risk & Repository Health</h2>
        </div>
        <span className="text-[11px] text-[#8a8880]">Aggregated across all reviewed PRs</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Card 1: Health Score & Trajectory Overview */}
        <Card className="p-5 bg-white border-[#e5e2d9] shadow-2xs flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#666666]">Repository Health Score</span>
              <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${healthBg} ${healthColor}`}>
                {health >= 80 ? "Optimal Posture" : health >= 60 ? "Moderate Safeguards" : "Elevated Risk"}
              </span>
            </div>

            <div className="flex items-baseline gap-2">
              <span className={`text-4xl font-extrabold tracking-tight ${healthColor}`}>
                {health}
              </span>
              <span className="text-sm font-semibold text-[#8a8880]">/ 100</span>
            </div>

            {/* Health Meter Bar */}
            <div className="w-full bg-[#efece4] h-2 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-500 ${
                  health >= 80 ? "bg-[#059669]" : health >= 60 ? "bg-[#d97706]" : "bg-[#e11d48]"
                }`}
                style={{ width: `${Math.min(100, Math.max(5, health))}%` }}
              />
            </div>

            <p className="text-[11px] text-[#666666] leading-relaxed">
              Calculated from average PR risk score ({data.avg_risk_score}/10) and total finding density across {data.total_reviews} reviewed PRs.
            </p>
          </div>

          <div className="pt-3 mt-3 border-t border-[#f0ede6] flex items-center justify-between text-xs">
            <span className="text-[#8a8880]">Average Risk Score</span>
            <span className="font-mono font-bold text-[#111111]">{data.avg_risk_score} / 10</span>
          </div>
        </Card>

        {/* Card 2: Risk Trajectory (Recent PRs) */}
        <Card className="p-5 bg-white border-[#e5e2d9] shadow-2xs flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#666666]">PR Risk Score Trajectory</span>
              <span className="text-[11px] text-[#8a8880]">Chronological</span>
            </div>

            {/* Trajectory visualization */}
            <div className="space-y-2 pt-1">
              {data.trend_points.slice(-4).map((pt) => {
                const score = pt.risk_score;
                const isApproved = score <= 3;
                const isModerate = score > 3 && score < 7;
                const barColor = isApproved ? "bg-[#059669]" : isModerate ? "bg-[#d97706]" : "bg-[#e11d48]";
                const textColor = isApproved ? "text-[#059669]" : isModerate ? "text-[#d97706]" : "text-[#e11d48]";
                const bgTag = isApproved ? "bg-[#ecfdf5] border-[#a7f3d0]" : isModerate ? "bg-[#fffbeb] border-[#fde68a]" : "bg-[#fff1f2] border-[#fecdd3]";

                return (
                  <Link
                    key={pt.id}
                    href={`/reviews/${pt.id}`}
                    className="flex items-center justify-between gap-2 p-1.5 rounded-lg hover:bg-[#f8f6f0] transition-colors group"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#efece4] text-[#111111] border border-[#dcd8cc] shrink-0">
                        #{pt.pr_number}
                      </span>
                      <span className="text-xs font-medium text-[#111111] truncate group-hover:text-[#4338ca]">
                        {pt.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="w-16 bg-[#efece4] h-1.5 rounded-full overflow-hidden hidden sm:block">
                        <div
                          className={`h-full ${barColor}`}
                          style={{ width: `${Math.min(100, Math.max(10, score * 10))}%` }}
                        />
                      </div>
                      <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border ${bgTag} ${textColor}`}>
                        {score}/10
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="pt-3 mt-3 border-t border-[#f0ede6] text-[11px] text-[#8a8880] flex items-center justify-between">
            <span>Low Risk: 0-3</span>
            <span>Medium: 4-6</span>
            <span>High: 7-10</span>
          </div>
        </Card>

        {/* Card 3: Findings Distribution & Hotspot Files */}
        <Card className="p-5 bg-white border-[#e5e2d9] shadow-2xs flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#666666]">Specialist Issue Breakdown</span>
              <span className="text-[11px] text-[#8a8880]">{total} Total Findings</span>
            </div>

            {/* Proportional Distribution Bar */}
            <div className="w-full bg-[#efece4] h-2.5 rounded-full overflow-hidden flex">
              {secPct > 0 && (
                <div
                  className="h-full bg-[#e11d48]"
                  style={{ width: `${secPct}%` }}
                  title={`Security: ${security} (${secPct}%)`}
                />
              )}
              {perfPct > 0 && (
                <div
                  className="h-full bg-[#d97706]"
                  style={{ width: `${perfPct}%` }}
                  title={`Performance: ${performance} (${perfPct}%)`}
                />
              )}
              {qualPct > 0 && (
                <div
                  className="h-full bg-[#4338ca]"
                  style={{ width: `${qualPct}%` }}
                  title={`Architecture & Quality: ${quality} (${qualPct}%)`}
                />
              )}
            </div>

            {/* Legend */}
            <div className="grid grid-cols-3 gap-1 pt-1 text-[11px]">
              <div className="space-y-0.5">
                <div className="flex items-center gap-1 text-[#e11d48] font-medium">
                  <ShieldAlert className="w-3 h-3" />
                  <span>Security</span>
                </div>
                <div className="font-mono font-bold text-[#111111]">{security} <span className="text-[10px] text-[#8a8880] font-normal">({secPct}%)</span></div>
              </div>

              <div className="space-y-0.5">
                <div className="flex items-center gap-1 text-[#d97706] font-medium">
                  <Zap className="w-3 h-3" />
                  <span>Perf</span>
                </div>
                <div className="font-mono font-bold text-[#111111]">{performance} <span className="text-[10px] text-[#8a8880] font-normal">({perfPct}%)</span></div>
              </div>

              <div className="space-y-0.5">
                <div className="flex items-center gap-1 text-[#4338ca] font-medium">
                  <Code2 className="w-3 h-3" />
                  <span>Quality</span>
                </div>
                <div className="font-mono font-bold text-[#111111]">{quality} <span className="text-[10px] text-[#8a8880] font-normal">({qualPct}%)</span></div>
              </div>
            </div>

            {/* Codebase Hotspots Preview */}
            {data.hotspot_files && data.hotspot_files.length > 0 && (
              <div className="pt-2 border-t border-[#f0ede6]">
                <div className="text-[10px] uppercase font-bold text-[#8a8880] tracking-wider mb-1.5 flex items-center gap-1">
                  <Flame className="w-3 h-3 text-[#e11d48]" />
                  Codebase Hotspot Files
                </div>
                <div className="space-y-1">
                  {data.hotspot_files.slice(0, 2).map((h) => (
                    <div
                      key={h.file_path}
                      className="flex items-center justify-between text-[11px] font-mono text-[#111111] bg-[#f8f6f0] px-2 py-1 rounded border border-[#e5e2d9]"
                    >
                      <span className="truncate max-w-[180px]">{h.file_path}</span>
                      <span className="text-[10px] text-[#e11d48] font-sans font-bold">
                        {h.flagged_count} {h.flagged_count === 1 ? "flag" : "flags"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="pt-3 mt-3 border-t border-[#f0ede6] text-[11px] text-[#8a8880]">
            Flagged by LangGraph specialist agents
          </div>
        </Card>
      </div>
    </div>
  );
}
