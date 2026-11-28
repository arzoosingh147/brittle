"use client";

import React, { useState } from "react";
import { Card, Button } from "@/components/ui";
import { X, Sparkles, FolderGit2, AlertCircle, Loader2, Globe, Lock } from "lucide-react";
import { Repository } from "@/types";

interface AddRepoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (repo: Repository) => void;
  onConnect: (data: {
    name: string;
    owner?: string;
    default_branch?: string;
    is_private?: boolean;
    rules?: Record<string, unknown>;
    auto_index?: boolean;
  }) => Promise<Repository>;
}

const PRESET_RULES: Record<string, Record<string, unknown>> = {
  strict: {
    max_function_lines: 50,
    forbidden_libraries: ["pickle", "eval", "os.system"],
    require_typed_returns: true,
    security_audit: "high",
    enforce_jwt_rotation: true,
  },
  standard: {
    max_function_lines: 80,
    forbidden_libraries: ["pickle"],
    require_typed_returns: true,
    security_audit: "standard",
  },
  minimal: {
    security_audit: "basic",
    detect_secrets: true,
  },
};

export const AddRepoModal = ({
  isOpen,
  onClose,
  onSuccess,
  onConnect,
}: AddRepoModalProps) => {
  const [repoInput, setRepoInput] = useState("");
  const [defaultBranch, setDefaultBranch] = useState("main");
  const [isPrivate, setIsPrivate] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState<"strict" | "standard" | "minimal">("strict");
  const [autoIndex, setAutoIndex] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleFillDemo = (name: string) => {
    setRepoInput(name);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repoInput.trim()) {
      setError("Please provide a repository name or URL");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const created = await onConnect({
        name: repoInput.trim(),
        default_branch: defaultBranch.trim() || "main",
        is_private: isPrivate,
        rules: PRESET_RULES[selectedPreset],
        auto_index: autoIndex,
      });
      onSuccess(created);
      onClose();
    } catch (err: any) {
      setError(err?.message || "Failed to connect repository");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-150">
      <Card className="w-full max-w-lg p-0 overflow-hidden bg-[#f8f6f0] border-[#dcd8cc] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#e5e2d9] bg-white">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-[#efece4] text-[#111111] border border-[#dcd8cc]">
              <FolderGit2 className="w-5 h-5 text-[#111111]" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#111111]">Connect GitHub Repository</h2>
              <p className="text-xs text-[#666666]">Register repository for multi-agent PR reviews and vector search.</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-[#666666] hover:text-[#111111] p-1 rounded-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Quick-fill suggestions */}
          <div className="p-3 rounded-xl bg-white border border-[#e5e2d9] text-xs flex flex-col gap-2 shadow-2xs">
            <span className="text-[#666666] font-medium flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#111111]" /> Quick-fill connected repo:
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleFillDemo("arzoosingh147/brittle")}
                className="px-2.5 py-1 rounded bg-[#f8f6f0] hover:bg-[#efece4] text-[#111111] text-xs font-mono border border-[#dcd8cc] transition-colors"
              >
                arzoosingh147/brittle
              </button>
              <button
                type="button"
                onClick={() => handleFillDemo("arzoosingh147/projectecofy")}
                className="px-2.5 py-1 rounded bg-[#f8f6f0] hover:bg-[#efece4] text-[#111111] text-xs font-mono border border-[#dcd8cc] transition-colors"
              >
                arzoosingh147/projectecofy
              </button>
            </div>
          </div>

          {/* Repository Slug or URL */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#111111]">
              Repository URL or Slug <span className="text-[#e11d48]">*</span>
            </label>
            <input
              type="text"
              value={repoInput}
              onChange={(e) => setRepoInput(e.target.value)}
              placeholder="e.g. arzoosingh147/brittle or https://github.com/..."
              className="w-full px-3 py-2 text-sm rounded-lg bg-white border border-[#dcd8cc] text-[#111111] placeholder-[#8a8880] focus:outline-none focus:ring-1 focus:ring-[#111111] font-mono"
              required
            />
          </div>

          {/* Default Branch & Visibility */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#111111]">Default Branch</label>
              <input
                type="text"
                value={defaultBranch}
                onChange={(e) => setDefaultBranch(e.target.value)}
                placeholder="main"
                className="w-full px-3 py-2 text-sm rounded-lg bg-white border border-[#dcd8cc] text-[#111111] placeholder-[#8a8880] focus:outline-none focus:ring-1 focus:ring-[#111111] font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#111111]">Visibility</label>
              <button
                type="button"
                onClick={() => setIsPrivate(!isPrivate)}
                className={`w-full flex items-center justify-center gap-2 px-3 py-2 text-sm rounded-lg border transition-colors ${
                  isPrivate
                    ? "bg-[#fffbeb] border-[#fde68a] text-[#d97706] font-medium"
                    : "bg-white border-[#dcd8cc] text-[#111111]"
                }`}
              >
                {isPrivate ? <Lock className="w-3.5 h-3.5" /> : <Globe className="w-3.5 h-3.5" />}
                {isPrivate ? "Private Repo" : "Public Repo"}
              </button>
            </div>
          </div>

          {/* AI Review Rules Preset */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#111111]">Review Rules Preset</label>
            <div className="grid grid-cols-3 gap-2 text-xs">
              {(["strict", "standard", "minimal"] as const).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setSelectedPreset(preset)}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    selectedPreset === preset
                      ? "bg-[#111111] text-white border-[#111111]"
                      : "bg-white border-[#e5e2d9] text-[#666666] hover:border-[#dcd8cc]"
                  }`}
                >
                  <div className={`font-bold capitalize ${selectedPreset === preset ? "text-white" : "text-[#111111]"}`}>{preset}</div>
                  <div className={`text-[10px] mt-0.5 ${selectedPreset === preset ? "text-white/80" : "text-[#8a8880]"}`}>
                    {preset === "strict" ? "High Security & Perf" : preset === "standard" ? "Clean Architecture" : "Basic Checks"}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Auto Index Checkbox */}
          <label className="flex items-center gap-2.5 pt-1 text-xs text-[#555555] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={autoIndex}
              onChange={(e) => setAutoIndex(e.target.checked)}
              className="rounded bg-white border-[#dcd8cc] text-[#111111] focus:ring-0"
            />
            <span>Trigger vector store AST indexing immediately after connecting</span>
          </label>

          {/* Error Message */}
          {error && (
            <div className="p-3 rounded-lg bg-[#fff1f2] border border-[#fecdd3] text-[#e11d48] text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#e5e2d9]">
            <Button variant="ghost" size="sm" type="button" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Connecting...
                </>
              ) : (
                "Connect Repository"
              )}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
