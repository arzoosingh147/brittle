"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { PullRequestReview } from "@/types";
import { apiClient } from "@/lib/api-client";
import { ReviewSummary } from "@/components/reviews/ReviewSummary";
import { InlineCommentCard } from "@/components/reviews/InlineCommentCard";
import { PrChatDrawer } from "@/components/reviews/PrChatDrawer";
import { UnitTestModal } from "@/components/reviews/UnitTestModal";
import { Button, Card, ConfirmDialog, Toast, ToastMessage } from "@/components/ui";
import {
  ArrowLeft,
  Filter,
  Copy,
  Check,
  Send,
  Loader2,
  AlertCircle,
  ExternalLink,
  Trash2,
  Lock,
  X,
  MessageSquare,
  FileCode,
} from "lucide-react";

export default function ReviewDetailPage() {
  const params = useParams();
  const router = useRouter();
  const rawId = Array.isArray(params.id) ? params.id[0] : params.id;
  const reviewId = Number(rawId);

  const [review, setReview] = useState<PullRequestReview | null>(null);
  const [selectedAgentFilter, setSelectedAgentFilter] = useState<string>("ALL");
  const [selectedSeverityFilter, setSelectedSeverityFilter] = useState<string>("ALL");
  const [isLoading, setIsLoading] = useState(true);
  const [copiedReport, setCopiedReport] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isTokenModalOpen, setIsTokenModalOpen] = useState(false);
  const [githubToken, setGithubToken] = useState("");
  const [rememberToken, setRememberToken] = useState(true);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isUnitTestModalOpen, setIsUnitTestModalOpen] = useState(false);
  const [publishFeedback, setPublishFeedback] = useState<{
    status: string;
    message: string;
    url?: string;
  } | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedToken = localStorage.getItem("brittle_github_token");
      if (savedToken) {
        setGithubToken(savedToken);
      }
    }
  }, []);

  const executeDeleteReview = async () => {
    setIsDeleting(true);
    try {
      await apiClient.deleteReview(reviewId);
      router.push("/dashboard");
    } catch (err: any) {
      setToast({
        type: "error",
        message: err?.message || "Failed to delete review",
      });
      setIsDeleting(false);
      setIsConfirmOpen(false);
    }
  };

  useEffect(() => {
    if (!reviewId) return;

    apiClient
      .getReview(reviewId)
      .then(setReview)
      .catch(() => {
        setReview(null);
      })
      .finally(() => setIsLoading(false));
  }, [reviewId]);

  const handleCopyMarkdownReport = () => {
    if (!review) return;

    let md = `## Brittle AI Code Review: PR #${review.pr_number}\n\n`;
    md += `**Title:** ${review.title}\n`;
    md += `**Author:** @${review.author}\n`;
    md += `**Risk Score:** ${review.risk_score}/10 | **Recommendation:** ${review.recommendation}\n\n`;
    md += `### Executive Summary\n${review.summary}\n\n`;
    md += `### Detailed Line-Specific Findings (${review.comments.length})\n\n`;

    for (const c of review.comments) {
      md += `#### [${c.severity}] ${c.title}\n`;
      md += `- **File:** \`${c.file_path}:${c.line_number}\`\n`;
      md += `- **Specialist Agent:** ${c.agent_name}\n`;
      md += `- **Comment:** ${c.comment}\n`;
      if (c.suggestion) {
        md += `\n\`\`\`suggestion\n${c.suggestion}\n\`\`\`\n`;
      }
      md += `\n---\n`;
    }

    navigator.clipboard.writeText(md);
    setCopiedReport(true);
    setToast({
      type: "success",
      message: "Complete PR review markdown copied to clipboard!",
    });
    setTimeout(() => setCopiedReport(false), 2000);
  };

  const handlePublishClick = () => {
    const saved = typeof window !== "undefined" ? localStorage.getItem("brittle_github_token") : null;
    if (saved && saved.trim()) {
      handlePublishToGitHub(saved.trim());
    } else {
      setIsTokenModalOpen(true);
    }
  };

  const handlePublishToGitHub = async (token?: string) => {
    if (!review) return;
    setIsPublishing(true);
    setPublishFeedback(null);
    try {
      const res = await apiClient.publishReviewToGithub(review.id, token || undefined);
      setPublishFeedback({
        status: res.status,
        message: res.message,
        url: res.html_url,
      });
      if (res.status === "published") {
        setToast({
          type: "success",
          message: "Review successfully posted to GitHub PR!",
        });
        setIsTokenModalOpen(false);
      } else if (res.status === "mock_simulated" && !token) {
        setIsTokenModalOpen(true);
      }
    } catch (err: any) {
      setPublishFeedback({
        status: "error",
        message: err.message || "Failed to publish review to GitHub.",
      });
    } finally {
      setIsPublishing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="py-24 text-center text-[#666666]">
        <div className="w-8 h-8 rounded-full border-2 border-[#111111] border-t-transparent animate-spin mx-auto mb-3" />
        <p className="text-sm font-medium">Loading multi-agent review analysis...</p>
      </div>
    );
  }

  if (!review) {
    return (
      <div className="py-24 text-center space-y-4">
        <p className="text-[#666666] text-sm">Review not found in local or remote database.</p>
        <Button variant="secondary" size="sm" onClick={() => router.push("/dashboard")}>
          Return to Dashboard
        </Button>
      </div>
    );
  }

  const filteredComments = review.comments.filter((c) => {
    if (selectedAgentFilter !== "ALL" && c.agent_name !== selectedAgentFilter) return false;
    if (selectedSeverityFilter !== "ALL" && c.severity !== selectedSeverityFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.back()}
          className="text-[#666666] hover:text-[#111111] gap-1.5 self-start"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Button>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsChatOpen(true)}
            className="text-xs gap-1.5 bg-white hover:bg-[#f0ede6] border-[#dcd8cc] text-[#111111]"
          >
            <MessageSquare className="w-3.5 h-3.5 text-[#4338ca]" />
            Chat with PR
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsUnitTestModalOpen(true)}
            className="text-xs gap-1.5 bg-white hover:bg-[#f0ede6] border-[#dcd8cc] text-[#111111]"
          >
            <FileCode className="w-3.5 h-3.5 text-[#059669]" />
            Generate Unit Tests
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={handleCopyMarkdownReport}
            className="text-xs gap-1.5"
          >
            {copiedReport ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#059669]" />
                Copied Markdown
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Export Markdown Report
              </>
            )}
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={handlePublishClick}
            disabled={isPublishing}
            className="text-xs gap-1.5"
          >
            {isPublishing ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Publishing to GitHub...
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5" />
                Publish Review to GitHub PR
              </>
            )}
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsConfirmOpen(true)}
            disabled={isDeleting}
            className="text-xs gap-1.5 text-[#8a8880] hover:text-[#e11d48] hover:bg-[#fff1f2] border border-transparent hover:border-[#fecdd3]"
          >
            {isDeleting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#e11d48]" />
            ) : (
              <Trash2 className="w-3.5 h-3.5 text-[#e11d48]" />
            )}
            Delete Review
          </Button>
        </div>
      </div>

      {publishFeedback && (
        <div
          className={`p-4 rounded-xl border text-xs flex items-center justify-between gap-3 ${
            publishFeedback.status === "published"
              ? "bg-[#ecfdf5] border-[#a7f3d0] text-[#059669]"
              : publishFeedback.status === "mock_simulated"
              ? "bg-[#fffbeb] border-[#fde68a] text-[#d97706]"
              : "bg-[#fff1f2] border-[#fecdd3] text-[#e11d48]"
          }`}
        >
          <div className="flex items-center gap-2">
            {publishFeedback.status === "published" ? (
              <Check className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{publishFeedback.message}</span>
          </div>
          {publishFeedback.url && (
            <a
              href={publishFeedback.url}
              target="_blank"
              rel="noreferrer"
              className="font-bold underline flex items-center gap-1 shrink-0"
            >
              Open on GitHub <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      )}

      <ReviewSummary review={review} />

      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#e5e2d9]">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-[#111111]">
              Line-Specific Inline Comments ({filteredComments.length})
            </h2>
          </div>

          <div className="flex items-center gap-2 flex-wrap text-xs">
            <span className="text-[#666666] flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" /> Filter by:
            </span>
            <select
              className="bg-white border border-[#dcd8cc] rounded-lg px-2.5 py-1 text-[#111111] focus:outline-none focus:ring-1 focus:ring-[#111111]"
              value={selectedAgentFilter}
              onChange={(e) => setSelectedAgentFilter(e.target.value)}
            >
              <option value="ALL">All Specialist Agents</option>
              <option value="security">Security Agent</option>
              <option value="performance">Performance Agent</option>
              <option value="quality">Quality Agent</option>
            </select>

            <select
              className="bg-white border border-[#dcd8cc] rounded-lg px-2.5 py-1 text-[#111111] focus:outline-none focus:ring-1 focus:ring-[#111111]"
              value={selectedSeverityFilter}
              onChange={(e) => setSelectedSeverityFilter(e.target.value)}
            >
              <option value="ALL">All Severities</option>
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
              <option value="INFO">Info</option>
            </select>
          </div>
        </div>

        {filteredComments.length === 0 ? (
          <Card className="p-8 text-center text-[#666666] text-sm bg-white border-[#e5e2d9]">
            No comments match the selected filters.
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredComments.map((comment) => (
              <InlineCommentCard key={comment.id} comment={comment} />
            ))}
          </div>
        )}
      </div>

      {/* In-app Confirm Dialog */}
      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={executeDeleteReview}
        title="Delete Pull Request Review"
        description={`Are you sure you want to delete PR #${review.pr_number}? This will permanently remove all findings and suggestions.`}
        confirmText="Delete Review"
        isLoading={isDeleting}
      />

      {/* In-app Toast */}
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* GitHub Personal Access Token Modal */}
      {isTokenModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-lg bg-white border border-[#e5e2d9] shadow-2xl rounded-2xl p-6 space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#efece4] text-[#111111] border border-[#dcd8cc] flex items-center justify-center shrink-0">
                  <Lock className="w-5 h-5 text-[#111111]" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#111111]">GitHub PR Authorization</h3>
                  <p className="text-xs text-[#666666] mt-1 leading-relaxed">
                    GitHub requires a Personal Access Token with <span className="font-mono text-[#111111] bg-[#efece4] px-1 py-0.5 rounded">repo</span> or <span className="font-mono text-[#111111] bg-[#efece4] px-1 py-0.5 rounded">pull_requests: write</span> scope to post line comments and reviews to your pull request.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsTokenModalOpen(false)}
                className="text-[#8a8880] hover:text-[#111111] p-1 rounded-md"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 pt-2">
              <div>
                <label className="block text-xs font-semibold text-[#111111] mb-1">
                  GitHub Personal Access Token (PAT)
                </label>
                <input
                  type="password"
                  placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                  value={githubToken}
                  onChange={(e) => setGithubToken(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg bg-[#f8f6f0] border border-[#dcd8cc] text-[#111111] font-mono focus:outline-none focus:ring-1 focus:ring-[#111111]"
                />
                <div className="flex items-center justify-between text-[11px] text-[#8a8880] mt-1.5">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberToken}
                      onChange={(e) => setRememberToken(e.target.checked)}
                      className="rounded border-[#dcd8cc] text-[#111111]"
                    />
                    Remember token in browser
                  </label>
                  <a
                    href="https://github.com/settings/tokens/new?scopes=repo"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#4338ca] hover:underline flex items-center gap-0.5"
                  >
                    Generate classic token <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-[#f8f6f0] border border-[#e5e2d9] text-xs space-y-1">
                <div className="font-semibold text-[#111111]">Don't want to create a token?</div>
                <p className="text-[#666666] text-[11px]">
                  You can copy the complete multi-agent review formatted in GitHub Markdown and paste it directly into your PR conversation.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#f0ede6] gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  handleCopyMarkdownReport();
                  setIsTokenModalOpen(false);
                }}
                className="text-xs"
              >
                <Copy className="w-3.5 h-3.5" />
                Copy Markdown Instead
              </Button>

              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsTokenModalOpen(false)}
                  className="text-xs"
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  disabled={!githubToken.trim() || isPublishing}
                  onClick={() => {
                    if (rememberToken && typeof window !== "undefined") {
                      localStorage.setItem("brittle_github_token", githubToken.trim());
                    }
                    handlePublishToGitHub(githubToken.trim());
                  }}
                  className="text-xs font-semibold gap-1.5"
                >
                  {isPublishing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  Publish to PR
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Interactive PR Chat Drawer */}
      <PrChatDrawer
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        review={review}
      />

      {/* AI Unit Test Generator Modal */}
      <UnitTestModal
        isOpen={isUnitTestModalOpen}
        onClose={() => setIsUnitTestModalOpen(false)}
        review={review}
      />
    </div>
  );
}
