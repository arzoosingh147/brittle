"use client";

import React, { useState, useEffect } from "react";
import { apiClient } from "@/lib/api-client";
import { Repository } from "@/types";
import { Card, Button } from "@/components/ui";
import { X, Search, FileCode, Loader2, Database } from "lucide-react";

interface CodeSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  repos: Repository[];
}

export function CodeSearchModal({ isOpen, onClose, repos }: CodeSearchModalProps) {
  const [selectedRepoId, setSelectedRepoId] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<
    Array<{
      file_path: string;
      start_line: number;
      end_line: number;
      chunk_type: string;
      content: string;
    }>
  >([]);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    if (repos.length > 0 && !selectedRepoId) {
      setSelectedRepoId(repos[0].id);
    }
  }, [repos, selectedRepoId]);

  if (!isOpen) return null;

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!selectedRepoId || !query.trim()) return;

    setIsSearching(true);
    setHasSearched(true);
    try {
      const res = await apiClient.searchCodebase(selectedRepoId, query.trim());
      setResults(res.results || []);
    } catch {
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-150">
      <Card className="w-full max-w-3xl bg-[#f8f6f0] border-[#dcd8cc] shadow-2xl p-0 overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#e5e2d9] bg-white">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-[#efece4] text-[#111111] border border-[#dcd8cc]">
              <Database className="w-5 h-5 text-[#111111]" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#111111]">AST Codebase Semantic Search</h2>
              <p className="text-xs text-[#666666]">
                Query vector embeddings and syntax tree chunks across your indexed repositories
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-[#666666] hover:text-[#111111] p-1 rounded-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search controls */}
        <div className="p-5 border-b border-[#e5e2d9] bg-white space-y-3">
          <form onSubmit={handleSearch} className="flex gap-2">
            <select
              value={selectedRepoId || ""}
              onChange={(e) => setSelectedRepoId(Number(e.target.value))}
              className="bg-[#f8f6f0] border border-[#dcd8cc] rounded-lg px-3 py-2 text-xs font-medium text-[#111111] focus:outline-none focus:ring-1 focus:ring-[#111111]"
            >
              {repos.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.full_name}
                </option>
              ))}
            </select>

            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#8a8880] absolute left-3 top-2.5" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search functions, classes, AST chunks, or architecture concepts..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-lg bg-[#f8f6f0] border border-[#dcd8cc] text-[#111111] placeholder-[#8a8880] focus:outline-none focus:ring-1 focus:ring-[#111111]"
              />
            </div>

            <Button variant="primary" size="sm" type="submit" disabled={isSearching || !query.trim()}>
              {isSearching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Search"}
            </Button>
          </form>

          {/* Quick query tags */}
          <div className="flex items-center gap-1.5 flex-wrap text-[11px] text-[#666666]">
            <span>Quick queries:</span>
            {["review_graph", "DiffParserService", "VectorRepository", "gemini-3.8-flash"].map((qTag) => (
              <button
                key={qTag}
                type="button"
                onClick={() => {
                  setQuery(qTag);
                }}
                className="px-2 py-0.5 rounded bg-[#f8f6f0] border border-[#dcd8cc] font-mono text-[#111111] hover:bg-[#efece4] transition-colors"
              >
                {qTag}
              </button>
            ))}
          </div>
        </div>

        {/* Results Body */}
        <div className="p-6 overflow-y-auto space-y-3 flex-1">
          {isSearching ? (
            <div className="py-12 text-center text-[#666666]">
              <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-[#111111]" />
              <p className="text-xs">Searching indexed codebase embeddings...</p>
            </div>
          ) : results.length > 0 ? (
            <div className="space-y-3">
              <div className="text-xs font-semibold text-[#111111]">
                Found {results.length} matching code chunk{results.length === 1 ? "" : "s"}:
              </div>
              {results.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 bg-white border border-[#e5e2d9] rounded-xl space-y-2 shadow-2xs hover:border-[#111111] transition-all"
                >
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 font-mono font-medium text-[#111111]">
                      <FileCode className="w-4 h-4 text-[#111111]" />
                      <span>
                        {item.file_path}:{item.start_line}-{item.end_line}
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-[#efece4] border border-[#e2ded2] text-[10px] uppercase font-bold text-[#666666]">
                      {item.chunk_type}
                    </span>
                  </div>
                  <pre className="font-mono text-xs bg-[#f8f6f0] p-3 rounded-lg border border-[#e5e2d9] overflow-x-auto text-[#111111] leading-relaxed">
                    <code>{item.content}</code>
                  </pre>
                </div>
              ))}
            </div>
          ) : hasSearched ? (
            <div className="py-12 text-center text-[#8a8880] text-xs">
              No matching code chunks found for &quot;{query}&quot;. Try another symbol or keyword.
            </div>
          ) : (
            <div className="py-12 text-center text-[#8a8880] text-xs">
              Enter a search query to search across AST nodes, function definitions, and vector indexed files.
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-white border-t border-[#e5e2d9] flex items-center justify-between text-xs text-[#8a8880]">
          <span>pgvector HNSW Cosine Similarity & AST Tree Search</span>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </Card>
    </div>
  );
}
