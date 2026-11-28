import React from "react";
import { IndexingStatus } from "@/types";
import { Badge } from "@/components/ui";
import { Loader2, CheckCircle2, Clock, AlertCircle } from "lucide-react";

interface IndexingBadgeProps {
  status: IndexingStatus;
}

export const IndexingBadge = ({ status }: IndexingBadgeProps) => {
  switch (status) {
    case "INDEXING":
      return (
        <Badge className="bg-[#fffbeb] text-[#d97706] border border-[#fde68a] gap-1.5 font-medium">
          <Loader2 className="w-3 h-3 animate-spin" />
          Indexing Codebase...
        </Badge>
      );
    case "COMPLETED":
      return (
        <Badge className="bg-[#ecfdf5] text-[#059669] border border-[#a7f3d0] gap-1.5 font-medium">
          <CheckCircle2 className="w-3 h-3" />
          Indexed
        </Badge>
      );
    case "FAILED":
      return (
        <Badge className="bg-[#fff1f2] text-[#e11d48] border border-[#fecdd3] gap-1.5 font-medium">
          <AlertCircle className="w-3 h-3" />
          Indexing Failed
        </Badge>
      );
    case "PENDING":
    default:
      return (
        <Badge className="bg-[#f4f1e8] text-[#666666] border border-[#e2ded2] gap-1.5 font-medium">
          <Clock className="w-3 h-3" />
          Not Indexed
        </Badge>
      );
  }
};
