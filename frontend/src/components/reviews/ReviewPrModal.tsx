"use client";

import React, { useState, useEffect } from "react";
import { apiClient } from "@/lib/api-client";
import { Repository, PullRequestReview } from "@/types";
import {
  X,
  Sparkles,
  GitPullRequest,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Terminal,
} from "lucide-react";

interface GitHubPR {
  number: number;
  title: string;
  author: string;
  html_url: string;
  created_at: string;
}

interface ReviewPrModalProps {
  isOpen: boolean;
  onClose: () => void;
  onReviewCreated: (review: PullRequestReview) => void;
}

export function ReviewPrModal({ isOpen, onClose, onReviewCreated }: ReviewPrModalProps) {
  const [activeTab, setActiveTab] = useState<"github" | "simulate">("github");
  const [repos, setRepos] = useState<Repository[]>([]);
  const [selectedRepoId, setSelectedRepoId] = useState<number | null>(null);
  const [openPrs, setOpenPrs] = useState<GitHubPR[]>([]);
  const [isLoadingPrs, setIsLoadingPrs] = useState(false);
  const [manualPrInput, setManualPrInput] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Load connected repos on open
  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    apiClient
      .getRepositories()
      .then((data) => {
        setRepos(data);
        if (data.length > 0) {
          const brittleRepo = data.find((r) => r.name.toLowerCase().includes("brittle"));
          const initial = brittleRepo || data[0];
          setSelectedRepoId(initial.id);
        }
      })
      .catch(() => {});
  }, [isOpen]);

  // Load GitHub open PRs when selectedRepoId changes
  useEffect(() => {
    if (!selectedRepoId) {
      setOpenPrs([]);
      return;
    }
    setIsLoadingPrs(true);
    setOpenPrs([]);
    apiClient
      .getGitHubPrs(selectedRepoId)
      .then((prs) => {
        setOpenPrs(prs);
      })
      .catch(() => {
        setOpenPrs([]);
      })
      .finally(() => {
        setIsLoadingPrs(false);
      });
  }, [selectedRepoId]);

  if (!isOpen) return null;

  const handleRunRealReview = async (prNumber?: number) => {
    const targetPr = prNumber || (manualPrInput ? parseInt(manualPrInput.trim().replace(/\D/g, ""), 10) : null);
    const selectedRepo = repos.find((r) => r.id === selectedRepoId);

    if (!manualPrInput.includes("http") && !targetPr) {
      setErrorMsg("Please select an open PR or enter a PR number/URL.");
      return;
    }

    setIsRunning(true);
    setErrorMsg(null);
    setSuccessMsg("Dispatching parallel agents (Security, Performance, Quality)...");

    try {
      let payload: any = {};
      if (manualPrInput.startsWith("http")) {
        payload = { pr_url: manualPrInput.trim() };
      } else {
        payload = {
          repo_id: selectedRepoId || undefined,
          owner: selectedRepo?.owner,
          repo: selectedRepo?.name,
          pr_number: targetPr,
        };
      }

      const review = await apiClient.reviewPr(payload);
      setSuccessMsg(`Review completed for PR #${review.pr_number}! Risk Score: ${review.risk_score}/10`);
      setTimeout(() => {
        onReviewCreated(review);
        onClose();
      }, 900);
    } catch (err: any) {
      setErrorMsg(err.message || "Review pipeline execution failed.");
    } finally {
      setIsRunning(false);
    }
  };

  const handleSimulate = async () => {
    setIsRunning(true);
    setErrorMsg(null);
    setSuccessMsg("Generating simulated PR review with multi-agent comments...");
    try {
      const res = await apiClient.simulateReview();
      const review = await apiClient.getReview(res.review_id);
      setSuccessMsg(`Simulated review #${res.pr_number} created!`);
      setTimeout(() => {
        onReviewCreated(review);
        onClose();
      }, 700);
    } catch (err: any) {
      setErrorMsg(err.message || "Simulation failed.");
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="relative w-full max-w-2xl bg-[#f8f6f0] border border-[#dcd8cc] rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#e5e2d9] bg-white">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#efece4] border border-[#e2ded2] flex items-center justify-center text-[#111111]">
              <Sparkles className="w-5 h-5 text-[#111111]" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#111111]">Trigger Live AI Review</h2>
              <p className="text-xs text-[#666666]">
                Multi-agent code review pipeline on any GitHub Pull Request
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isRunning}
            className="p-1.5 text-[#666666] hover:text-[#111111] hover:bg-[#efece4] rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex border-b border-[#e5e2d9] bg-[#f8f6f0] px-5 pt-3 gap-2">
          <button
            onClick={() => setActiveTab("github")}
            className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === "github"
                ? "border-[#111111] text-[#111111]"
                : "border-transparent text-[#666666] hover:text-[#111111]"
            }`}
          >
            <GitPullRequest className="w-3.5 h-3.5" />
            Review Real GitHub PR
          </button>
          <button
            onClick={() => setActiveTab("simulate")}
            className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === "simulate"
                ? "border-[#111111] text-[#111111]"
                : "border-transparent text-[#666666] hover:text-[#111111]"
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            Simulate Mock PR (Sandbox)
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-5">
          {errorMsg && (
            <div className="p-3 bg-[#fff1f2] border border-[#fecdd3] rounded-lg text-xs text-[#e11d48] flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 bg-[#ecfdf5] border border-[#a7f3d0] rounded-lg text-xs text-[#059669] flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {activeTab === "github" ? (
            <div className="space-y-4">
              {/* Repository Selector */}
              <div>
                <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                  Select Connected Repository
                </label>
                {repos.length === 0 ? (
                  <p className="text-xs text-[#666666]">No connected repositories. Add one in the Repositories tab.</p>
                ) : (
                  <select
                    value={selectedRepoId || ""}
                    onChange={(e) => setSelectedRepoId(Number(e.target.value))}
                    disabled={isRunning}
                    className="w-full bg-white border border-[#dcd8cc] rounded-lg px-3 py-2 text-sm text-[#111111] focus:outline-none focus:ring-1 focus:ring-[#111111]"
                  >
                    {repos.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.full_name || `${r.owner}/${r.name}`}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Detected Open PRs */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#111111]">Open Pull Requests on GitHub</span>
                  {isLoadingPrs && (
                    <span className="text-xs text-[#666666] flex items-center gap-1">
                      <Loader2 className="w-3 h-3 animate-spin text-[#111111]" /> Checking GitHub...
                    </span>
                  )}
                </div>

                {openPrs.length > 0 ? (
                  <div className="space-y-2">
                    {openPrs.map((pr) => (
                      <div
                        key={pr.number}
                        className="p-3.5 bg-white border border-[#e5e2d9] hover:border-[#111111] rounded-xl flex items-center justify-between gap-3 transition-colors shadow-2xs"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-[#111111]">#{pr.number}</span>
                            <span className="text-xs font-semibold text-[#111111] truncate">{pr.title}</span>
                          </div>
                          <p className="text-[11px] text-[#8a8880] mt-0.5">by @{pr.author}</p>
                        </div>
                        <button
                          onClick={() => handleRunRealReview(pr.number)}
                          disabled={isRunning}
                          className="px-3.5 py-1.5 bg-[#111111] hover:bg-[#282828] text-white rounded-lg text-xs font-medium flex items-center gap-1.5 shrink-0 transition-colors disabled:opacity-50"
                        >
                          {isRunning ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Sparkles className="w-3.5 h-3.5" />
                          )}
                          Review PR #{pr.number}
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  !isLoadingPrs && (
                    <div className="p-4 bg-white/60 border border-dashed border-[#dcd8cc] rounded-xl text-center">
                      <p className="text-xs text-[#555555]">No open PRs detected automatically via public API.</p>
                      <p className="text-[11px] text-[#8a8880] mt-0.5">You can enter the PR number or full URL below.</p>
                    </div>
                  )
                )}
              </div>

              {/* Or manual PR input */}
              <div>
                <label className="block text-xs font-semibold text-[#666666] mb-1.5">
                  Or Enter Pull Request Number / GitHub URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={manualPrInput}
                    onChange={(e) => setManualPrInput(e.target.value)}
                    placeholder="e.g. 1 or https://github.com/arzoosingh147/brittle/pull/1"
                    disabled={isRunning}
                    className="flex-1 bg-white border border-[#dcd8cc] rounded-lg px-3 py-2 text-xs text-[#111111] placeholder-[#8a8880] focus:outline-none focus:ring-1 focus:ring-[#111111]"
                  />
                  <button
                    onClick={() => handleRunRealReview()}
                    disabled={isRunning || (!manualPrInput.trim() && openPrs.length === 0)}
                    className="px-4 py-2 bg-white hover:bg-[#efece4] text-[#111111] border border-[#dcd8cc] rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-50"
                  >
                    {isRunning ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                    Review
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 bg-white border border-[#e5e2d9] rounded-xl space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#111111]">
                  <Terminal className="w-4 h-4 text-[#059669]" />
                  Instant Sandbox Simulation
                </div>
                <p className="text-xs text-[#666666] leading-relaxed">
                  Runs the complete multi-agent pipeline with realistic unified git diffs, testing the Security,
                  Performance, and Code Quality specialist agents without calling external GitHub APIs.
                </p>
              </div>

              <button
                onClick={handleSimulate}
                disabled={isRunning}
                className="w-full py-2.5 bg-[#111111] hover:bg-[#282828] text-white rounded-lg text-xs font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                {isRunning ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating Multi-Agent Review...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Trigger Simulated Review
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-white border-t border-[#e5e2d9] flex items-center justify-between text-xs text-[#8a8880]">
          <span>LangGraph + Google Gemini Multi-Agent Review Pipeline</span>
          <button
            onClick={onClose}
            disabled={isRunning}
            className="px-3 py-1.5 text-[#666666] hover:text-[#111111] font-medium transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
