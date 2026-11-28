"use client";

import React, { useState } from "react";
import { apiClient } from "@/lib/api-client";
import { PullRequestReview } from "@/types";
import { Card, Button } from "@/components/ui";
import {
  FileCode,
  X,
  Copy,
  Check,
  Loader2,
  Sparkles,
  Download,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

interface UnitTestModalProps {
  isOpen: boolean;
  onClose: () => void;
  review: PullRequestReview;
}

export function UnitTestModal({ isOpen, onClose, review }: UnitTestModalProps) {
  const [language, setLanguage] = useState<"python" | "typescript">("python");
  const [framework, setFramework] = useState<string>("pytest");
  const [isGenerating, setIsGenerating] = useState(false);
  const [testResult, setTestResult] = useState<{
    language: string;
    framework: string;
    test_code: string;
    test_file_name: string;
    explanation: string;
    coverage_summary: string[];
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    setIsGenerating(true);
    setErrorMsg(null);
    try {
      const res = await apiClient.generateTests(review.id, {
        language,
        test_framework: framework,
      });
      setTestResult(res);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to generate unit tests");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyCode = () => {
    if (!testResult) return;
    navigator.clipboard.writeText(testResult.test_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!testResult) return;
    const blob = new Blob([testResult.test_code], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = testResult.test_file_name;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150">
      <Card className="w-full max-w-3xl bg-[#f8f6f0] border-[#dcd8cc] shadow-2xl p-0 overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#e5e2d9] bg-white">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#efece4] text-[#111111] border border-[#dcd8cc] flex items-center justify-center">
              <FileCode className="w-5 h-5 text-[#111111]" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#111111]">AI Unit Test Generator</h2>
              <p className="text-xs text-[#666666]">
                Generate automated edge-case and regression tests for PR #{review.pr_number}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-[#8a8880] hover:text-[#111111] p-1 rounded-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Configuration Bar */}
        <div className="p-4 border-b border-[#e5e2d9] bg-white flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs">
              <span className="font-semibold text-[#666666]">Language:</span>
              <select
                value={language}
                onChange={(e) => {
                  const val = e.target.value as "python" | "typescript";
                  setLanguage(val);
                  setFramework(val === "python" ? "pytest" : "vitest");
                }}
                className="bg-[#f8f6f0] border border-[#dcd8cc] rounded-lg px-2.5 py-1 text-xs font-medium text-[#111111]"
              >
                <option value="python">Python</option>
                <option value="typescript">TypeScript</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              <span className="font-semibold text-[#666666]">Framework:</span>
              <select
                value={framework}
                onChange={(e) => setFramework(e.target.value)}
                className="bg-[#f8f6f0] border border-[#dcd8cc] rounded-lg px-2.5 py-1 text-xs font-medium text-[#111111]"
              >
                {language === "python" ? (
                  <>
                    <option value="pytest">pytest</option>
                    <option value="unittest">unittest</option>
                  </>
                ) : (
                  <>
                    <option value="vitest">Vitest</option>
                    <option value="jest">Jest</option>
                  </>
                )}
              </select>
            </div>
          </div>

          <Button
            variant="primary"
            size="sm"
            onClick={handleGenerate}
            disabled={isGenerating}
            className="text-xs gap-1.5"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Synthesizing Tests...
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                Generate Test Suite
              </>
            )}
          </Button>
        </div>

        {/* Content Area */}
        <div className="p-5 flex-1 overflow-y-auto space-y-4">
          {errorMsg && (
            <div className="p-3.5 rounded-xl border border-[#fecdd3] bg-[#fff1f2] text-xs text-[#e11d48]">
              {errorMsg}
            </div>
          )}

          {!testResult && !isGenerating && !errorMsg && (
            <div className="py-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-white border border-[#e5e2d9] flex items-center justify-center mx-auto text-[#8a8880]">
                <FileCode className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-sm text-[#111111]">No tests generated yet</h3>
              <p className="text-xs text-[#666666] max-w-md mx-auto">
                Click "Generate Test Suite" above to construct a suite covering happy paths, edge cases, and security validations for this PR.
              </p>
            </div>
          )}

          {isGenerating && (
            <div className="py-16 text-center space-y-3">
              <Loader2 className="w-7 h-7 animate-spin text-[#111111] mx-auto" />
              <p className="text-xs font-medium text-[#666666]">
                Analyzing AST diff and generating boundary assertions...
              </p>
            </div>
          )}

          {testResult && !isGenerating && (
            <div className="space-y-4">
              {/* Coverage summary card */}
              <div className="p-4 rounded-xl bg-white border border-[#e5e2d9] shadow-2xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-[#111111] bg-[#efece4] px-2 py-0.5 rounded border border-[#dcd8cc]">
                    {testResult.test_file_name}
                  </span>
                  <span className="text-[11px] text-[#059669] font-semibold bg-[#ecfdf5] border border-[#a7f3d0] px-2 py-0.5 rounded-full flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" />
                    Coverage Ready
                  </span>
                </div>
                <p className="text-xs text-[#666666] leading-relaxed">
                  {testResult.explanation}
                </p>
                <div className="pt-2 border-t border-[#f0ede6] grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-[#444444]">
                  {testResult.coverage_summary.map((cov, idx) => (
                    <div key={idx} className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                      <span>{cov}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Code preview block */}
              <div className="rounded-xl border border-[#e5e2d9] bg-white overflow-hidden shadow-2xs">
                <div className="flex items-center justify-between p-3 border-b border-[#e5e2d9] bg-[#f8f6f0]">
                  <span className="text-xs font-mono text-[#666666]">
                    {testResult.test_file_name} ({testResult.test_code.split("\n").length} lines)
                  </span>
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={handleCopyCode}
                      className="h-7 px-2 text-xs gap-1"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3 h-3 text-[#059669]" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          Copy
                        </>
                      )}
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={handleDownload}
                      className="h-7 px-2 text-xs gap-1"
                    >
                      <Download className="w-3 h-3" />
                      Save
                    </Button>
                  </div>
                </div>
                <pre className="p-4 font-mono text-xs text-[#111111] overflow-x-auto max-h-96 leading-relaxed bg-[#fcfbf9]">
                  <code>{testResult.test_code}</code>
                </pre>
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
