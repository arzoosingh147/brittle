import React from "react";
import { PullRequestReview } from "@/types";
import { Card, Badge } from "@/components/ui";
import { getRiskScoreDetails, getRecommendationBadge, formatDate } from "@/utils";
import { GitPullRequest, User, Clock, AlertOctagon } from "lucide-react";

interface ReviewSummaryProps {
  review: PullRequestReview;
}

export const ReviewSummary = ({ review }: ReviewSummaryProps) => {
  const recBadge = getRecommendationBadge(review.recommendation);
  const risk = getRiskScoreDetails(review.risk_score);

  return (
    <Card className="mb-6 space-y-4 bg-white border-[#e5e2d9] shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#e5e2d9]">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <GitPullRequest className="w-5 h-5 text-[#111111] shrink-0" />
            <h1 className="text-xl font-bold text-[#111111]">
              PR #{review.pr_number}: {review.title || "Untitled Pull Request"}
            </h1>
          </div>
          <div className="flex items-center gap-4 text-xs text-[#666666] flex-wrap">
            <span className="flex items-center gap-1 font-medium">
              <User className="w-3.5 h-3.5" /> @{review.author || "Unknown"}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1 font-mono text-[#111111]">
              commit: {review.head_sha ? review.head_sha.slice(0, 7) : "head"}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> {formatDate(review.created_at)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className={`px-3 py-1.5 rounded-full border text-xs font-semibold flex items-center gap-1.5 ${risk.badge}`}>
            <span className={`w-2 h-2 rounded-full ${risk.dot}`} />
            <span>Risk Score:</span>
            <span className="font-mono">{review.risk_score}/10</span>
          </div>
          <div className={`px-3 py-1.5 rounded-full border text-xs font-semibold flex items-center gap-1.5 ${recBadge.style}`}>
            <span className={`w-2 h-2 rounded-full ${recBadge.dot}`} />
            <span>{recBadge.text}</span>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-xs font-bold text-[#8a8880] uppercase tracking-wider mb-2">
          Executive Multi-Agent Synthesis
        </h3>
        <p className="text-sm text-[#111111] leading-relaxed bg-[#f8f6f0] p-4 rounded-xl border border-[#e5e2d9] whitespace-pre-line font-normal">
          {review.summary || "No executive summary available for this review."}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-3 pt-2 text-center">
        <div className="p-3 rounded-xl bg-[#f8f6f0] border border-[#e5e2d9]">
          <div className="text-xl font-bold text-[#e11d48]">{review.security_issues_count}</div>
          <div className="text-[11px] text-[#666666] font-medium">Security Findings</div>
        </div>
        <div className="p-3 rounded-xl bg-[#f8f6f0] border border-[#e5e2d9]">
          <div className="text-xl font-bold text-[#d97706]">{review.perf_issues_count}</div>
          <div className="text-[11px] text-[#666666] font-medium">Performance Findings</div>
        </div>
        <div className="p-3 rounded-xl bg-[#f8f6f0] border border-[#e5e2d9]">
          <div className="text-xl font-bold text-[#4338ca]">{review.quality_issues_count}</div>
          <div className="text-[11px] text-[#666666] font-medium">Architecture & Rules</div>
        </div>
      </div>
    </Card>
  );
};
