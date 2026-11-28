import React, { useState } from "react";
import { Repository } from "@/types";
import { Card, Button, ConfirmDialog } from "@/components/ui";
import { IndexingBadge } from "@/components/repos/IndexingBadge";
import { formatDate } from "@/utils";
import { GitBranch, Lock, Globe, RefreshCw, Settings2, Trash2 } from "lucide-react";

interface RepoCardProps {
  repo: Repository;
  onIndex: (id: number) => Promise<void>;
  onEditRules: (repo: Repository) => void;
  onDelete?: (id: number) => Promise<void>;
}

export const RepoCard = ({ repo, onIndex, onEditRules, onDelete }: RepoCardProps) => {
  const [isIndexing, setIsIndexing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const handleIndexClick = async () => {
    setIsIndexing(true);
    try {
      await onIndex(repo.id);
    } finally {
      setIsIndexing(false);
    }
  };

  const executeDelete = async () => {
    if (!onDelete) return;
    setIsDeleting(true);
    try {
      await onDelete(repo.id);
    } finally {
      setIsDeleting(false);
      setIsConfirmOpen(false);
    }
  };

  return (
    <Card className="flex flex-col justify-between bg-white border-[#e5e2d9] hover:border-[#111111] transition-all shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
      <div>
        <div className="flex items-start justify-between gap-4 mb-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-1">
              {repo.is_private ? (
                <Lock className="w-4 h-4 text-[#8a8880] shrink-0" />
              ) : (
                <Globe className="w-4 h-4 text-[#8a8880] shrink-0" />
              )}
              <h3 className="font-bold text-base text-[#111111] truncate hover:text-[#4338ca] cursor-pointer">
                {repo.full_name}
              </h3>
            </div>
            <div className="flex items-center gap-3 text-xs text-[#666666]">
              <span className="flex items-center gap-1 font-mono">
                <GitBranch className="w-3 h-3" /> {repo.default_branch}
              </span>
              <span>•</span>
              <span>Last indexed: {formatDate(repo.last_indexed_at)}</span>
            </div>
          </div>
          <IndexingBadge status={repo.indexing_status} />
        </div>

        {/* Custom rules preview */}
        <div className="my-3 p-3 rounded-lg bg-[#f8f6f0] border border-[#e5e2d9] text-xs">
          <div className="text-[#666666] font-semibold mb-1.5">Active Review Rules:</div>
          {Object.keys(repo.rules || {}).length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {Object.keys(repo.rules).map((ruleKey) => (
                <span
                  key={ruleKey}
                  className="px-2 py-0.5 rounded-md bg-white text-[#111111] border border-[#dcd8cc] font-mono text-[11px] shadow-2xs"
                >
                  {ruleKey}
                </span>
              ))}
            </div>
          ) : (
            <span className="text-[#8a8880] italic">No custom rules configured</span>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-[#e5e2d9] mt-2">
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => onEditRules(repo)}>
            <Settings2 className="w-3.5 h-3.5" />
            Rules
          </Button>
          {onDelete && (
            <button
              onClick={() => setIsConfirmOpen(true)}
              disabled={isDeleting}
              title="Disconnect repository"
              className="p-1.5 text-[#8a8880] hover:text-[#e11d48] rounded hover:bg-[#fff1f2] transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={handleIndexClick}
          disabled={isIndexing || repo.indexing_status === "INDEXING"}
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isIndexing ? "animate-spin" : ""}`} />
          {isIndexing ? "Indexing AST..." : "Index Codebase"}
        </Button>
      </div>

      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={executeDelete}
        title="Disconnect Repository"
        description={`Are you sure you want to disconnect ${repo.full_name}? Its vector embeddings and rule configurations will be removed.`}
        confirmText="Disconnect Repository"
        isLoading={isDeleting}
      />
    </Card>
  );
};
