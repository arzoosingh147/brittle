"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { PullRequestReview, ReviewMetricsSummary } from "@/types";
import { apiClient } from "@/lib/api-client";
import { MetricsGrid } from "@/components/reviews/MetricsGrid";
import { ReviewPrModal } from "@/components/reviews/ReviewPrModal";
import { AnalyticsOverview } from "@/components/dashboard/AnalyticsOverview";
import { Card, Badge, Button, ConfirmDialog, Toast, ToastMessage } from "@/components/ui";
import { formatDate, getRecommendationBadge, getRiskScoreDetails } from "@/utils";
import {
  GitPullRequest,
  ArrowRight,
  RefreshCw,
  Sparkles,
  PlusCircle,
  Search,
  Trash2,
  Loader2,
  ShieldAlert,
  Zap,
  CheckCircle2,
  Check,
  User,
} from "lucide-react";

export default function DashboardPage() {
  const [metrics, setMetrics] = useState<ReviewMetricsSummary | null>(null);
  const [reviews, setReviews] = useState<PullRequestReview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [isClearingAll, setIsClearingAll] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    confirmText?: string;
    onConfirm: () => Promise<void>;
  }>({
    isOpen: false,
    title: "",
    description: "",
    onConfirm: async () => {},
  });

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [m, r] = await Promise.all([
        apiClient.getMetrics().catch(() => ({
          total_reviews: 0,
          avg_risk_score: 0.0,
          total_security_issues: 0,
          total_perf_issues: 0,
          total_quality_issues: 0,
          total_issues: 0,
        })),
        apiClient.getReviews().catch(() => [] as PullRequestReview[]),
      ]);
      setMetrics(m);
      setReviews(r);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDeleteReview = (id: number, prNumber?: number) => {
    setConfirmDialog({
      isOpen: true,
      title: "Delete Pull Request Review",
      description: `Are you sure you want to delete ${
        prNumber ? `PR #${prNumber}` : "this PR review"
      }? This will permanently remove the analysis, findings, and suggestions.`,
      confirmText: "Delete Review",
      onConfirm: async () => {
        setDeletingId(id);
        try {
          await apiClient.deleteReview(id);
          setReviews((prev) => prev.filter((r) => r.id !== id));
          if (metrics) {
            setMetrics((prev) =>
              prev ? { ...prev, total_reviews: Math.max(0, prev.total_reviews - 1) } : null
            );
          }
          setToast({
            type: "success",
            message: `PR review ${prNumber ? `#${prNumber} ` : ""}was successfully deleted.`,
          });
        } catch (err: any) {
          setToast({
            type: "error",
            message: err?.message || "Failed to delete review",
          });
        } finally {
          setDeletingId(null);
          setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
        }
      },
    });
  };

  const handleClearAllMockReviews = () => {
    setConfirmDialog({
      isOpen: true,
      title: "Clear All PR Reviews",
      description:
        "Are you sure you want to clear all reviews from the dashboard? This will remove all mock reviews and reset the table.",
      confirmText: "Clear All Reviews",
      onConfirm: async () => {
        setIsClearingAll(true);
        try {
          await apiClient.clearAllReviews();
          await fetchData();
          setToast({
            type: "success",
            message: "All pull request reviews have been cleared.",
          });
        } catch (err: any) {
          setToast({
            type: "error",
            message: err?.message || "Failed to clear reviews",
          });
        } finally {
          setIsClearingAll(false);
          setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
        }
      },
    });
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111111]">Live AI Review Analytics</h1>
          <p className="text-sm text-[#666666] mt-1">
            Real-time multi-agent code analysis metrics and persistent Pull Request reviews.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link href="/repos">
            <Button variant="outline" size="sm">
              <Search className="w-3.5 h-3.5 mr-1" />
              AST Code Search
            </Button>
          </Link>
          <Button variant="secondary" size="sm" onClick={fetchData} disabled={isLoading}>
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button variant="primary" size="sm" onClick={() => setIsReviewModalOpen(true)}>
            <Sparkles className="w-3.5 h-3.5" />
            Trigger Live PR Review
          </Button>
        </div>
      </div>

      {/* Real-time Metrics Grid */}
      {metrics && <MetricsGrid metrics={metrics} />}

      {/* Historical Risk & Health Analytics */}
      <AnalyticsOverview />

      {/* Recent Reviews Table */}
      <Card className="p-0 overflow-hidden bg-white border-[#e5e2d9] shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
        <div className="p-5 border-b border-[#e5e2d9] flex items-center justify-between bg-white flex-wrap gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-[#efece4] text-[#111111] border border-[#dcd8cc]">
              <GitPullRequest className="w-4 h-4 text-[#111111]" />
            </div>
            <div>
              <h2 className="font-bold text-sm text-[#111111]">
                Pull Request Reviews <span className="text-xs font-mono font-medium text-[#666666] ml-1">({reviews.length})</span>
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs">
            {reviews.length > 1 && (
              <button
                onClick={handleClearAllMockReviews}
                disabled={isClearingAll}
                className="text-[#8a8880] hover:text-[#e11d48] font-medium transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-50"
                title="Remove mock/demo reviews"
              >
                {isClearingAll ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
                Clear Reviews
              </button>
            )}
            <Link
              href="/repos"
              className="text-[#111111] hover:text-[#4338ca] font-medium flex items-center gap-1 transition-colors"
            >
              Manage Repositories <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {reviews.length === 0 ? (
          <div className="p-12 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#efece4] text-[#111111] border border-[#e2ded2] mx-auto flex items-center justify-center">
              <GitPullRequest className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#111111]">No PR reviews in database yet</h3>
              <p className="text-xs text-[#666666] max-w-sm mx-auto mt-1">
                Trigger a live review now to test the real-time AI pipeline, or connect GitHub webhooks to review incoming PRs automatically.
              </p>
            </div>
            <Button variant="primary" size="sm" onClick={() => setIsReviewModalOpen(true)}>
              <PlusCircle className="w-4 h-4 mr-1.5" />
              Run Live PR Review
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead className="bg-[#f8f6f0] text-[11px] font-semibold text-[#666666] uppercase tracking-wider border-b border-[#e5e2d9]">
                <tr>
                  <th className="px-5 py-3.5 min-w-[300px]">Pull Request</th>
                  <th className="px-4 py-3.5 w-28 whitespace-nowrap">Risk Score</th>
                  <th className="px-4 py-3.5 w-44 whitespace-nowrap">Recommendation</th>
                  <th className="px-4 py-3.5 min-w-[240px] whitespace-nowrap">Findings</th>
                  <th className="px-4 py-3.5 w-36 whitespace-nowrap">Reviewed At</th>
                  <th className="px-5 py-3.5 w-32 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e2d9]">
                {reviews.map((r) => {
                  const rec = getRecommendationBadge(r.recommendation);
                  const risk = getRiskScoreDetails(r.risk_score);
                  return (
                    <tr key={r.id} className="hover:bg-[#fbfaf7] transition-colors group">
                      {/* PR Info */}
                      <td className="px-5 py-4">
                        <div className="flex items-start gap-2 max-w-md">
                          <span className="shrink-0 font-mono text-[11px] font-bold px-1.5 py-0.5 rounded bg-[#efece4] text-[#111111] border border-[#dcd8cc]">
                            #{r.pr_number}
                          </span>
                          <div className="min-w-0">
                            <Link
                              href={`/reviews/${r.id}`}
                              className="font-semibold text-sm text-[#111111] group-hover:text-[#4338ca] block truncate transition-colors"
                              title={r.title || "Untitled Pull Request"}
                            >
                              {r.title || "Untitled Pull Request"}
                            </Link>
                            <div className="flex items-center gap-1.5 text-xs text-[#8a8880] mt-0.5">
                              <User className="w-3 h-3 text-[#8a8880]" />
                              <span>by @{r.author}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Risk Score */}
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${risk.badge}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${risk.dot}`} />
                          <span className="font-mono">{r.risk_score}</span>
                          <span className="text-[10px] opacity-60 font-mono">/ 10</span>
                        </span>
                      </td>

                      {/* Recommendation */}
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${rec.style}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${rec.dot}`} />
                          <span>{rec.text}</span>
                        </span>
                      </td>

                      {/* Findings */}
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 flex-nowrap whitespace-nowrap">
                          {r.security_issues_count > 0 && (
                            <span className="inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-semibold text-[#be123c] bg-[#fff1f2] px-2 py-0.5 rounded-md border border-[#fecdd3] shadow-2xs">
                              <ShieldAlert className="w-3 h-3 text-[#e11d48]" />
                              <span>{r.security_issues_count} Sec</span>
                            </span>
                          )}
                          {r.perf_issues_count > 0 && (
                            <span className="inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-semibold text-[#b45309] bg-[#fffbeb] px-2 py-0.5 rounded-md border border-[#fde68a] shadow-2xs">
                              <Zap className="w-3 h-3 text-[#d97706]" />
                              <span>{r.perf_issues_count} Perf</span>
                            </span>
                          )}
                          {r.quality_issues_count > 0 && (
                            <span className="inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-semibold text-[#3730a3] bg-[#eef2ff] px-2 py-0.5 rounded-md border border-[#c7d2fe] shadow-2xs">
                              <CheckCircle2 className="w-3 h-3 text-[#4338ca]" />
                              <span>{r.quality_issues_count} Quality</span>
                            </span>
                          )}
                          {r.security_issues_count === 0 &&
                            r.perf_issues_count === 0 &&
                            r.quality_issues_count === 0 && (
                              <span className="inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-medium text-[#047857] bg-[#ecfdf5] px-2.5 py-0.5 rounded-md border border-[#a7f3d0] shadow-2xs">
                                <Check className="w-3 h-3 text-[#059669]" />
                                <span>All Clear</span>
                              </span>
                            )}
                        </div>
                      </td>

                      {/* Reviewed At */}
                      <td className="px-4 py-4 text-xs text-[#555555] font-medium whitespace-nowrap">
                        {formatDate(r.created_at)}
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link href={`/reviews/${r.id}`}>
                            <Button variant="secondary" size="sm" className="h-7 px-2.5 text-xs font-semibold text-[#111111] hover:bg-[#efece4] border-[#dcd8cc]">
                              View Diff
                            </Button>
                          </Link>
                          <button
                            onClick={() => handleDeleteReview(r.id, r.pr_number)}
                            disabled={deletingId === r.id}
                            title="Delete this PR review"
                            className="p-1.5 text-[#8a8880] hover:text-[#e11d48] hover:bg-[#fff1f2] rounded-md transition-colors cursor-pointer disabled:opacity-50"
                          >
                            {deletingId === r.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#e11d48]" />
                            ) : (
                              <Trash2 className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Interactive Review Modal */}
      <ReviewPrModal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        onReviewCreated={() => {
          fetchData();
        }}
      />

      {/* In-app Website Confirm Dialog */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={confirmDialog.onConfirm}
        title={confirmDialog.title}
        description={confirmDialog.description}
        confirmText={confirmDialog.confirmText}
        isLoading={deletingId !== null || isClearingAll}
      />

      {/* In-app Website Toast */}
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
