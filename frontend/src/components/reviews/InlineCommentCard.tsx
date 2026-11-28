import React from "react";
import { ReviewComment } from "@/types";
import { Badge, Card } from "@/components/ui";
import { getSeverityStyle } from "@/utils";
import { Shield, Zap, Code2, Sparkles, FileCode } from "lucide-react";

interface InlineCommentCardProps {
  comment: ReviewComment;
}

export const InlineCommentCard = ({ comment }: InlineCommentCardProps) => {
  const sevStyle = getSeverityStyle(comment.severity);

  const getAgentIcon = (agent: string) => {
    switch (agent) {
      case "security":
        return <Shield className="w-3.5 h-3.5 text-[#e11d48]" />;
      case "performance":
        return <Zap className="w-3.5 h-3.5 text-[#d97706]" />;
      case "quality":
      default:
        return <Code2 className="w-3.5 h-3.5 text-[#4338ca]" />;
    }
  };

  return (
    <Card className={`border-l-4 ${sevStyle.border} ${sevStyle.bg} bg-white border-t border-r border-b border-[#e5e2d9] mb-3 shadow-[0_1px_2px_rgba(0,0,0,0.02)]`}>
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge className={sevStyle.badge}>{comment.severity}</Badge>
          <div className="flex items-center gap-1.5 text-xs text-[#666666] capitalize font-medium">
            {getAgentIcon(comment.agent_name)}
            <span>{comment.agent_name} Agent</span>
          </div>
          <span className="text-[#dcd8cc]">•</span>
          <div className="flex items-center gap-1 font-mono text-xs text-[#111111] bg-[#efece4] px-2 py-0.5 rounded border border-[#e2ded2]">
            <FileCode className="w-3.5 h-3.5 text-[#111111]" />
            <span>
              {comment.file_path}:{comment.line_number}
            </span>
          </div>
        </div>
      </div>

      <h4 className="font-bold text-sm text-[#111111] mb-1">{comment.title}</h4>
      <p className="text-xs text-[#444444] leading-relaxed whitespace-pre-wrap">{comment.comment}</p>

      {comment.suggestion && (
        <div className="mt-3 rounded-lg border border-[#e5e2d9] bg-[#f8f6f0] p-3">
          <div className="flex items-center gap-1 text-[11px] font-semibold text-[#059669] mb-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Suggested Code Fix</span>
          </div>
          <pre className="font-mono text-xs text-[#111111] overflow-x-auto p-2.5 bg-white border border-[#dcd8cc] rounded-md">
            <code>{comment.suggestion}</code>
          </pre>
        </div>
      )}
    </Card>
  );
};
