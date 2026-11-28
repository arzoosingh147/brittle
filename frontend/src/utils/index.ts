import { CommentSeverity, ReviewRecommendation } from "@/types";

export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return "Never";
  try {
    const d = new Date(dateString);
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return dateString;
  }
}

export function getSeverityStyle(severity: CommentSeverity): { badge: string; border: string; bg: string } {
  switch (severity) {
    case "CRITICAL":
      return {
        badge: "bg-[#fff1f2] text-[#e11d48] border border-[#fecdd3]",
        border: "border-[#e11d48]",
        bg: "bg-[#fff1f2]/40",
      };
    case "HIGH":
      return {
        badge: "bg-[#fffbeb] text-[#d97706] border border-[#fde68a]",
        border: "border-[#d97706]",
        bg: "bg-[#fffbeb]/40",
      };
    case "MEDIUM":
      return {
        badge: "bg-[#eef2ff] text-[#4338ca] border border-[#c7d2fe]",
        border: "border-[#4338ca]",
        bg: "bg-[#eef2ff]/40",
      };
    case "LOW":
      return {
        badge: "bg-[#f4f1e8] text-[#555555] border border-[#e2ded2]",
        border: "border-[#dcd8cc]",
        bg: "bg-[#f8f6f0]/50",
      };
    case "INFO":
    default:
      return {
        badge: "bg-[#ecfdf5] text-[#059669] border border-[#a7f3d0]",
        border: "border-[#059669]",
        bg: "bg-[#ecfdf5]/40",
      };
  }
}

export function getRiskScoreDetails(score: number): {
  badge: string;
  dot: string;
  text: string;
  label: string;
} {
  if (score >= 7) {
    return {
      badge: "bg-[#fff1f2] text-[#be123c] border border-[#fecdd3] shadow-2xs",
      dot: "bg-[#e11d48]",
      text: "text-[#be123c]",
      label: "High Risk",
    };
  }
  if (score >= 4) {
    return {
      badge: "bg-[#fffbeb] text-[#b45309] border border-[#fde68a] shadow-2xs",
      dot: "bg-[#d97706]",
      text: "text-[#b45309]",
      label: "Moderate",
    };
  }
  return {
    badge: "bg-[#ecfdf5] text-[#047857] border border-[#a7f3d0] shadow-2xs",
    dot: "bg-[#059669]",
    text: "text-[#047857]",
    label: "Safe",
  };
}

export function getRiskScoreColor(score: number): string {
  return getRiskScoreDetails(score).badge;
}

export function getRecommendationBadge(rec: ReviewRecommendation): {
  text: string;
  style: string;
  dot: string;
} {
  switch (rec) {
    case "APPROVE":
      return {
        text: "Approved",
        style: "bg-[#ecfdf5] text-[#047857] border border-[#a7f3d0] shadow-2xs font-semibold",
        dot: "bg-[#059669]",
      };
    case "REQUEST_CHANGES":
      return {
        text: "Changes Requested",
        style: "bg-[#fff1f2] text-[#be123c] border border-[#fecdd3] shadow-2xs font-semibold",
        dot: "bg-[#e11d48]",
      };
    case "COMMENT":
    default:
      return {
        text: "Commented",
        style: "bg-[#f4f1e8] text-[#111111] border border-[#dcd8cc] shadow-2xs font-semibold",
        dot: "bg-[#666666]",
      };
  }
}
