"use client";

import React, { useState } from "react";
import { Repository } from "@/types";
import { Card, Button } from "@/components/ui";
import {
  X,
  Save,
  AlertCircle,
  Sparkles,
  ShieldAlert,
  Zap,
  Code2,
  Sliders,
  Check,
  FileCode,
  RotateCcw,
  ShieldCheck,
  Layers,
} from "lucide-react";

interface RepoRulesFormProps {
  repo: Repository;
  onSave: (rules: Record<string, unknown>) => Promise<void>;
  onClose: () => void;
}

interface PrewrittenRule {
  id: string;
  name: string;
  description: string;
  category: "security" | "perf" | "quality";
  key: string;
  defaultVal: unknown;
}

const PREWRITTEN_CATALOG: PrewrittenRule[] = [
  // Security
  {
    id: "sec_forbidden_imports",
    name: "Block Insecure Deserialization & Exec",
    description: "Flag usage of pickle, eval, exec, and raw os.system calls.",
    category: "security",
    key: "forbidden_libraries",
    defaultVal: ["pickle", "eval", "exec", "os.system"],
  },
  {
    id: "sec_detect_secrets",
    name: "Scan for Hardcoded Secrets & API Keys",
    description: "Strictly flag bearer tokens, private keys, and passwords in diffs.",
    category: "security",
    key: "detect_hardcoded_secrets",
    defaultVal: true,
  },
  {
    id: "sec_sql_injection",
    name: "Enforce Parameterized SQL Queries",
    description: "Forbid raw f-string and string interpolation inside SQL queries.",
    category: "security",
    key: "prevent_sql_injection",
    defaultVal: true,
  },

  // Performance
  {
    id: "perf_blocking_async",
    name: "Forbid Synchronous I/O in Async Routes",
    description: "Detect time.sleep(), sync Redis, and blocking requests in async event loops.",
    category: "perf",
    key: "forbid_blocking_sync_calls",
    defaultVal: true,
  },
  {
    id: "perf_n_plus_one",
    name: "Detect N+1 Database Queries",
    description: "Enforce joinedload / selectinload for ORM relation traversal in loops.",
    category: "perf",
    key: "detect_n_plus_one",
    defaultVal: true,
  },

  // Quality & Architecture
  {
    id: "qual_typed_returns",
    name: "Require Static Type Return Annotations",
    description: "All public functions and service methods must specify explicit return types.",
    category: "quality",
    key: "require_typed_returns",
    defaultVal: true,
  },
  {
    id: "qual_clean_architecture",
    name: "Enforce Layered Clean Architecture",
    description: "No direct database or SQL queries allowed inside API routers/controllers.",
    category: "quality",
    key: "enforce_layered_architecture",
    defaultVal: true,
  },
  {
    id: "qual_no_any",
    name: "Disallow Unchecked 'any' Types",
    description: "Flag loose 'any' annotations in TypeScript and untyped Dict[Any, Any] in Python.",
    category: "quality",
    key: "forbid_raw_any_types",
    defaultVal: true,
  },
];

interface RulePack {
  id: string;
  name: string;
  category: "Security" | "Architecture" | "Performance" | "Compliance";
  badge: string;
  description: string;
  rules: Record<string, unknown>;
}

const COMPLIANCE_RULE_PACKS: RulePack[] = [
  {
    id: "owasp_top_10",
    name: "OWASP Top 10 Security Guard",
    category: "Security",
    badge: "High Security",
    description: "Blocks SQL injection, hardcoded secrets, SSRF vulnerabilities, and insecure deserialization (pickle, eval, exec).",
    rules: {
      security_audit_level: "strict",
      detect_hardcoded_secrets: true,
      forbidden_libraries: ["pickle", "eval", "exec", "os.system"],
      prevent_sql_injection: true,
      enforce_https_only: true,
    },
  },
  {
    id: "clean_architecture",
    name: "Clean Architecture & Standards",
    category: "Architecture",
    badge: "Maintainability",
    description: "Enforces strict static return types, maximum 50-line functions, no raw any types, and layered controller separation.",
    rules: {
      max_function_lines: 50,
      require_typed_returns: true,
      enforce_layered_architecture: true,
      forbid_raw_any_types: true,
    },
  },
  {
    id: "async_scalability",
    name: "High-Throughput Async & Scalability",
    category: "Performance",
    badge: "High Performance",
    description: "Forbids synchronous blocking calls in async event loops, flags N+1 query patterns, and enforces query batching.",
    rules: {
      forbid_blocking_sync_calls: true,
      detect_n_plus_one: true,
      require_request_timeouts: true,
    },
  },
  {
    id: "soc2_enterprise",
    name: "SOC2 & Enterprise Audit Pack",
    category: "Compliance",
    badge: "Enterprise",
    description: "Enforces immutable audit logging, prevents PII leakage into application logs, and requires authentication decorators.",
    rules: {
      detect_hardcoded_secrets: true,
      require_audit_logging: true,
      forbid_pii_logging: true,
      security_audit_level: "strict",
    },
  },
];

const PRESET_BUNDLES: Record<string, { label: string; rules: Record<string, unknown> }> = {
  strict: {
    label: "Strict Production (High Security & Perf)",
    rules: {
      max_function_lines: 50,
      forbidden_libraries: ["pickle", "eval", "exec", "os.system"],
      detect_hardcoded_secrets: true,
      prevent_sql_injection: true,
      forbid_blocking_sync_calls: true,
      detect_n_plus_one: true,
      require_typed_returns: true,
      enforce_layered_architecture: true,
      forbid_raw_any_types: true,
      security_audit_level: "high",
    },
  },
  clean_arch: {
    label: "Clean Architecture & Typing",
    rules: {
      max_function_lines: 60,
      require_typed_returns: true,
      enforce_layered_architecture: true,
      forbid_raw_any_types: true,
      detect_hardcoded_secrets: true,
      prevent_sql_injection: true,
    },
  },
  pragmatic: {
    label: "Pragmatic (Core Safeguards Only)",
    rules: {
      max_function_lines: 100,
      detect_hardcoded_secrets: true,
      prevent_sql_injection: true,
      security_audit_level: "standard",
    },
  },
};

export const RepoRulesForm = ({ repo, onSave, onClose }: RepoRulesFormProps) => {
  const [activeTab, setActiveTab] = useState<"builder" | "json">("builder");
  const [rulesState, setRulesState] = useState<Record<string, unknown>>(() => {
    return repo.rules && Object.keys(repo.rules).length > 0
      ? { ...repo.rules }
      : { ...PRESET_BUNDLES.strict.rules };
  });

  const [rulesText, setRulesText] = useState(() => JSON.stringify(rulesState, null, 2));
  const [customInstructions, setCustomInstructions] = useState<string>(() => {
    return (rulesState["custom_guidelines"] as string) || "";
  });
  const [maxFunctionLines, setMaxFunctionLines] = useState<number>(() => {
    return (rulesState["max_function_lines"] as number) || 50;
  });

  const [appliedPackId, setAppliedPackId] = useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Sync state into JSON text
  const updateRulesAndSync = (newRules: Record<string, unknown>) => {
    setRulesState(newRules);
    setRulesText(JSON.stringify(newRules, null, 2));
  };

  const handleApplyRulePack = (pack: RulePack) => {
    const merged = {
      ...rulesState,
      ...pack.rules,
      ...(customInstructions.trim() ? { custom_guidelines: customInstructions.trim() } : {}),
    };
    if (pack.rules["max_function_lines"]) {
      setMaxFunctionLines(pack.rules["max_function_lines"] as number);
    }
    updateRulesAndSync(merged);
    setAppliedPackId(pack.id);
    setError(null);
  };

  const handleApplyPreset = (presetKey: string) => {
    const bundle = PRESET_BUNDLES[presetKey];
    if (bundle) {
      const merged = {
        ...bundle.rules,
        ...(customInstructions.trim() ? { custom_guidelines: customInstructions.trim() } : {}),
      };
      setMaxFunctionLines((merged["max_function_lines"] as number) || 50);
      updateRulesAndSync(merged);
      setError(null);
    }
  };

  const handleTogglePrewritten = (rule: PrewrittenRule) => {
    const next = { ...rulesState };
    if (rule.key in next) {
      delete next[rule.key];
    } else {
      next[rule.key] = rule.defaultVal;
    }
    updateRulesAndSync(next);
  };

  const handleMaxLinesChange = (lines: number) => {
    setMaxFunctionLines(lines);
    const next = { ...rulesState, max_function_lines: lines };
    updateRulesAndSync(next);
  };

  const handleCustomInstructionsChange = (text: string) => {
    setCustomInstructions(text);
    const next = { ...rulesState };
    if (text.trim()) {
      next["custom_guidelines"] = text.trim();
    } else {
      delete next["custom_guidelines"];
    }
    updateRulesAndSync(next);
  };

  const handleJsonTextChange = (text: string) => {
    setRulesText(text);
    try {
      const parsed = JSON.parse(text);
      setRulesState(parsed);
      setError(null);
      if (parsed["custom_guidelines"]) {
        setCustomInstructions(parsed["custom_guidelines"]);
      }
      if (parsed["max_function_lines"]) {
        setMaxFunctionLines(parsed["max_function_lines"]);
      }
    } catch {
      // Allow live typing without throwing immediate error
    }
  };

  const handleSave = async () => {
    setError(null);
    try {
      let finalRules = rulesState;
      if (activeTab === "json") {
        finalRules = JSON.parse(rulesText);
      }
      setIsSaving(true);
      await onSave(finalRules);
      onClose();
    } catch (e) {
      setError((e as Error).message || "Invalid JSON syntax");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-150">
      <Card className="w-full max-w-2xl bg-[#f8f6f0] border-[#dcd8cc] shadow-2xl p-0 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#e5e2d9] bg-white">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-[#efece4] text-[#111111] border border-[#dcd8cc]">
              <Sliders className="w-5 h-5 text-[#111111]" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#111111]">Review Rules & Guidelines</h2>
              <p className="text-xs text-[#666666]">
                Configure review standards and custom instructions for <span className="font-mono text-[#111111] font-medium">{repo.full_name}</span>
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-[#666666] hover:text-[#111111] p-1 rounded-md transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="flex items-center gap-2 px-6 pt-4 border-b border-[#e5e2d9] bg-[#f8f6f0] text-xs">
          <button
            type="button"
            onClick={() => setActiveTab("builder")}
            className={`flex items-center gap-1.5 pb-2.5 font-semibold border-b-2 transition-colors ${
              activeTab === "builder"
                ? "border-[#111111] text-[#111111]"
                : "border-transparent text-[#666666] hover:text-[#111111]"
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            Visual Rule Selector & Presets
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("json")}
            className={`flex items-center gap-1.5 pb-2.5 font-semibold border-b-2 transition-colors ${
              activeTab === "json"
                ? "border-[#111111] text-[#111111]"
                : "border-transparent text-[#666666] hover:text-[#111111]"
            }`}
          >
            <FileCode className="w-3.5 h-3.5" />
            Raw JSON Schema Editor
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {activeTab === "builder" ? (
            <>
              {/* Security & Compliance Rule Packs */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-semibold text-[#111111] flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#059669]" />
                    Security & Compliance Rule Packs
                  </div>
                  <span className="text-[11px] text-[#8a8880]">One-click preset standards</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {COMPLIANCE_RULE_PACKS.map((pack) => {
                    const isApplied = appliedPackId === pack.id;
                    return (
                      <div
                        key={pack.id}
                        onClick={() => handleApplyRulePack(pack)}
                        className={`p-3 rounded-xl border cursor-pointer select-none transition-all flex flex-col justify-between gap-2.5 ${
                          isApplied
                            ? "bg-[#ecfdf5] border-[#a7f3d0] shadow-sm"
                            : "bg-white border-[#e5e2d9] hover:border-[#111111] shadow-2xs"
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="text-xs font-bold text-[#111111] line-clamp-1">{pack.name}</span>
                            <span
                              className={`text-[10px] font-medium px-1.5 py-0.5 rounded border shrink-0 ${
                                pack.category === "Security"
                                  ? "bg-[#fff1f2] border-[#fecdd3] text-[#e11d48]"
                                  : pack.category === "Architecture"
                                  ? "bg-[#eef2ff] border-[#c7d2fe] text-[#4338ca]"
                                  : pack.category === "Performance"
                                  ? "bg-[#fffbeb] border-[#fde68a] text-[#d97706]"
                                  : "bg-[#ecfdf5] border-[#a7f3d0] text-[#059669]"
                              }`}
                            >
                              {pack.badge}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#666666] line-clamp-2 leading-relaxed">
                            {pack.description}
                          </p>
                        </div>
                        <div className="flex items-center justify-between pt-1 border-t border-[#f0ede6] text-[11px]">
                          <span className="font-mono text-[#8a8880] text-[10px]">
                            {Object.keys(pack.rules).length} rules included
                          </span>
                          <span
                            className={`font-semibold flex items-center gap-1 ${
                              isApplied ? "text-[#059669]" : "text-[#111111]"
                            }`}
                          >
                            {isApplied ? (
                              <>
                                <Check className="w-3 h-3 text-[#059669]" />
                                Applied
                              </>
                            ) : (
                              "Apply Pack"
                            )}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Quick Baseline Profiles */}
              <div className="space-y-1.5 pt-1">
                <div className="text-xs font-semibold text-[#111111] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#111111]" /> Baseline Profiles:
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {Object.entries(PRESET_BUNDLES).map(([key, bundle]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleApplyPreset(key)}
                      className="p-2.5 rounded-lg border border-[#e5e2d9] bg-white hover:border-[#111111] text-left transition-all group"
                    >
                      <div className="text-xs font-bold text-[#111111] group-hover:text-[#4338ca]">
                        {key === "strict" ? "Strict Production" : key === "clean_arch" ? "Clean Architecture" : "Pragmatic Speed"}
                      </div>
                      <div className="text-[10px] text-[#666666] mt-0.5 truncate">
                        {bundle.label}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Pre-written Rule Toggles */}
              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-[#111111]">
                  Pre-written Rule Catalog (Toggle to Add / Remove):
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {PREWRITTEN_CATALOG.map((rule) => {
                    const isEnabled = rule.key in rulesState;
                    return (
                      <div
                        key={rule.id}
                        onClick={() => handleTogglePrewritten(rule)}
                        className={`p-3 rounded-xl border cursor-pointer select-none transition-all flex items-start justify-between gap-3 ${
                          isEnabled
                            ? "bg-[#ecfdf5] border-[#a7f3d0] text-[#111111]"
                            : "bg-white border-[#e5e2d9] text-[#666666] hover:border-[#dcd8cc]"
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            {rule.category === "security" && <ShieldAlert className="w-3.5 h-3.5 text-[#e11d48]" />}
                            {rule.category === "perf" && <Zap className="w-3.5 h-3.5 text-[#d97706]" />}
                            {rule.category === "quality" && <Code2 className="w-3.5 h-3.5 text-[#4338ca]" />}
                            <span className="text-xs font-bold text-[#111111]">{rule.name}</span>
                          </div>
                          <p className="text-[11px] text-[#666666]">{rule.description}</p>
                        </div>
                        <div
                          className={`w-5 h-5 rounded flex items-center justify-center shrink-0 border transition-colors ${
                            isEnabled
                              ? "bg-[#111111] border-[#111111] text-white"
                              : "border-[#dcd8cc] bg-[#f8f6f0]"
                          }`}
                        >
                          {isEnabled && <Check className="w-3 h-3" />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Max Function Lines Config */}
              <div className="p-3.5 rounded-xl bg-white border border-[#e5e2d9] flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold text-[#111111]">Max Function Length (Lines)</div>
                  <div className="text-[11px] text-[#666666]">Flag functions exceeding this line count for refactoring.</div>
                </div>
                <div className="flex items-center gap-2">
                  {[30, 50, 80, 100].map((lines) => (
                    <button
                      key={lines}
                      type="button"
                      onClick={() => handleMaxLinesChange(lines)}
                      className={`px-3 py-1 rounded-md text-xs font-mono transition-colors ${
                        maxFunctionLines === lines
                          ? "bg-[#111111] text-white font-bold"
                          : "bg-[#efece4] text-[#111111] hover:bg-[#e2ded2]"
                      }`}
                    >
                      {lines}
                    </button>
                  ))}
                </div>
              </div>

              {/* Natural Language / Custom Prompt Guidelines */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#111111] flex items-center justify-between">
                  <span>Custom Written AI Instructions & Guidelines</span>
                  <span className="text-[11px] text-[#8a8880] font-normal">Plain English prompt instructions</span>
                </label>
                <textarea
                  rows={3}
                  value={customInstructions}
                  onChange={(e) => handleCustomInstructionsChange(e.target.value)}
                  placeholder="e.g. 'Prefer Zod schemas for validation. All database models must inherit from TimestampMixin.'"
                  className="w-full text-xs rounded-xl bg-white border border-[#dcd8cc] text-[#111111] placeholder-[#8a8880] p-3 focus:outline-none focus:ring-1 focus:ring-[#111111]"
                />
              </div>
            </>
          ) : (
            /* JSON Tab */
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#666666]">Raw JSON rules structure:</span>
                <button
                  type="button"
                  onClick={() => handleApplyPreset("strict")}
                  className="text-[#111111] hover:text-[#4338ca] flex items-center gap-1 text-[11px] font-medium"
                >
                  <RotateCcw className="w-3 h-3" /> Reset to Strict Profile
                </button>
              </div>
              <textarea
                rows={14}
                className="w-full font-mono text-xs bg-white border border-[#dcd8cc] rounded-xl p-3 text-[#111111] focus:outline-none focus:ring-1 focus:ring-[#111111] leading-relaxed"
                value={rulesText}
                onChange={(e) => handleJsonTextChange(e.target.value)}
              />
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-[#fff1f2] border border-[#fecdd3] text-xs text-[#e11d48]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Modal Footer Actions */}
        <div className="flex items-center justify-between p-4 border-t border-[#e5e2d9] bg-white">
          <div className="text-xs text-[#666666]">
            {Object.keys(rulesState).length} active rule{Object.keys(rulesState).length === 1 ? "" : "s"}
          </div>
          <div className="flex items-center gap-2.5">
            <Button variant="ghost" size="sm" onClick={onClose} disabled={isSaving}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleSave} disabled={isSaving}>
              <Save className="w-3.5 h-3.5 mr-1" />
              {isSaving ? "Saving Rules..." : "Save Rules"}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};
