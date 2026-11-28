"use client";

import React, { useEffect } from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";

export interface ToastMessage {
  id?: string;
  type?: "success" | "error" | "info";
  message: string;
}

interface ToastProps {
  toast: ToastMessage | null;
  onClose: () => void;
  duration?: number;
}

export function Toast({ toast, onClose, duration = 3500 }: ToastProps) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [toast, onClose, duration]);

  if (!toast) return null;

  return (
    <div className="fixed top-5 right-5 z-50 animate-in slide-in-from-top-3 fade-in duration-200">
      <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white border border-[#e5e2d9] shadow-xl text-xs font-medium text-[#111111] max-w-sm">
        {toast.type === "error" ? (
          <AlertCircle className="w-4 h-4 text-[#e11d48] shrink-0" />
        ) : (
          <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
        )}
        <span className="flex-1">{toast.message}</span>
        <button
          onClick={onClose}
          className="text-[#8a8880] hover:text-[#111111] p-1 rounded transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
