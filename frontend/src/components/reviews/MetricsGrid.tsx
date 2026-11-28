import React from "react";
import { ReviewMetricsSummary } from "@/types";
import { Card } from "@/components/ui";
import { ShieldAlert, Zap, CheckCircle, BarChart3, AlertTriangle } from "lucide-react";
import { getRiskScoreColor } from "@/utils";

interface MetricsGridProps {
  metrics: ReviewMetricsSummary;
}

export const MetricsGrid = ({ metrics }: MetricsGridProps) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
      <Card className="flex items-center gap-4 bg-white border-[#e5e2d9] shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
        <div className="p-3 rounded-lg bg-[#efece4] text-[#111111] border border-[#e2ded2]">
          <BarChart3 className="w-5 h-5" />
        </div>
        <div>
          <div className="text-2xl font-bold text-[#111111]">{metrics.total_reviews}</div>
          <div className="text-xs text-[#666666]">Total PRs Reviewed</div>
        </div>
      </Card>

      <Card className="flex items-center gap-4 bg-white border-[#e5e2d9] shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
        <div className={`p-3 rounded-lg ${getRiskScoreColor(metrics.avg_risk_score)}`}>
          <AlertTriangle className="w-5 h-5" />
        </div>
        <div>
          <div className="text-2xl font-bold text-[#111111]">
            {metrics.avg_risk_score}{" "}
            <span className="text-sm font-normal text-[#8a8880]">/ 10</span>
          </div>
          <div className="text-xs text-[#666666]">Avg Risk Score</div>
        </div>
      </Card>

      <Card className="flex items-center gap-4 bg-white border-[#e5e2d9] shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
        <div className="p-3 rounded-lg bg-[#fff1f2] text-[#e11d48] border border-[#fecdd3]">
          <ShieldAlert className="w-5 h-5" />
        </div>
        <div>
          <div className="text-2xl font-bold text-[#111111]">{metrics.total_security_issues}</div>
          <div className="text-xs text-[#666666]">Security Concerns</div>
        </div>
      </Card>

      <Card className="flex items-center gap-4 bg-white border-[#e5e2d9] shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
        <div className="p-3 rounded-lg bg-[#fffbeb] text-[#d97706] border border-[#fde68a]">
          <Zap className="w-5 h-5" />
        </div>
        <div>
          <div className="text-2xl font-bold text-[#111111]">{metrics.total_perf_issues}</div>
          <div className="text-xs text-[#666666]">Perf Bottlenecks</div>
        </div>
      </Card>

      <Card className="flex items-center gap-4 bg-white border-[#e5e2d9] shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
        <div className="p-3 rounded-lg bg-[#ecfdf5] text-[#059669] border border-[#a7f3d0]">
          <CheckCircle className="w-5 h-5" />
        </div>
        <div>
          <div className="text-2xl font-bold text-[#111111]">{metrics.total_quality_issues}</div>
          <div className="text-xs text-[#666666]">Quality & Rules</div>
        </div>
      </Card>
    </div>
  );
};
