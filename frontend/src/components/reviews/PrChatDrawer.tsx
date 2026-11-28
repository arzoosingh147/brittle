"use client";

import React, { useState, useRef, useEffect } from "react";
import { apiClient } from "@/lib/api-client";
import { PullRequestReview } from "@/types";
import { Button } from "@/components/ui";
import {
  MessageSquare,
  X,
  Send,
  Loader2,
  Sparkles,
  Bot,
  User,
  Trash2,
  Copy,
  Check,
} from "lucide-react";

interface PrChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  review: PullRequestReview;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

const QUICK_PROMPTS = [
  "Explain line suggestions in detail",
  "Is this PR backward compatible?",
  "Summarize the security impact",
  "What edge cases should we test?",
];

export function PrChatDrawer({ isOpen, onClose, review }: PrChatDrawerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "initial",
      role: "assistant",
      content: `Hello! I have analyzed PR #${review.pr_number} (${review.title}). Ask me anything about the code changes, security risks, performance bottlenecks, or refactoring strategies.`,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  if (!isOpen) return null;

  const handleSend = async (messageText?: string) => {
    const textToSend = messageText || input.trim();
    if (!textToSend || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const history = messages.slice(-6).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await apiClient.chatWithReview(review.id, {
        message: textToSend,
        history,
      });

      const assistantMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: res.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content:
          err?.message && !err.message.includes("status 500")
            ? `Connection issue: ${err.message}`
            : "Sorry, I encountered an issue connecting to the AI agent pipeline. Please try asking again.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyMessage = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: "initial",
        role: "assistant",
        content: `Chat history cleared. You can ask fresh questions about PR #${review.pr_number}.`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[480px] bg-white border-l border-[#e5e2d9] shadow-2xl flex flex-col animate-in slide-in-from-right duration-200">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[#e5e2d9] bg-[#f8f6f0]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#111111] text-white flex items-center justify-center">
            <Bot className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-[#111111]">
              Ask Brittle AI
              <span className="ml-1.5 font-mono text-xs px-1.5 py-0.5 rounded bg-[#efece4] text-[#111111] border border-[#dcd8cc]">
                PR #{review.pr_number}
              </span>
            </h3>
            <p className="text-[11px] text-[#666666]">
              Real-time multi-agent codebase context
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={handleClearChat}
            title="Clear chat"
            className="p-1.5 text-[#8a8880] hover:text-[#111111] hover:bg-[#efece4] rounded-md transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onClose}
            className="p-1.5 text-[#8a8880] hover:text-[#111111] hover:bg-[#efece4] rounded-md transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Suggested Quick Prompts */}
      <div className="p-3 border-b border-[#f0ede6] bg-[#fcfbf9]">
        <div className="text-[11px] font-semibold text-[#8a8880] uppercase tracking-wider mb-1.5 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-[#111111]" />
          Quick Prompts
        </div>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              onClick={() => handleSend(prompt)}
              disabled={isLoading}
              className="text-[11px] px-2.5 py-1 rounded-md bg-white hover:bg-[#efece4] text-[#111111] border border-[#e5e2d9] transition-colors shadow-2xs cursor-pointer disabled:opacity-50 text-left"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#fbfaf7]">
        {messages.map((m) => {
          const isUser = m.role === "user";
          return (
            <div
              key={m.id}
              className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
            >
              <div className="flex items-center gap-1.5 mb-1 px-1 text-[10px] text-[#8a8880]">
                {isUser ? (
                  <>
                    <span>You</span>
                    <span>•</span>
                    <span>{m.timestamp}</span>
                  </>
                ) : (
                  <>
                    <Bot className="w-3 h-3 text-[#111111]" />
                    <span>Brittle Agent</span>
                    <span>•</span>
                    <span>{m.timestamp}</span>
                  </>
                )}
              </div>

              <div
                className={`group relative rounded-2xl p-3.5 text-xs leading-relaxed max-w-[90%] ${
                  isUser
                    ? "bg-[#111111] text-white shadow-sm rounded-tr-xs"
                    : "bg-white text-[#111111] border border-[#e5e2d9] shadow-[0_1px_2px_rgba(0,0,0,0.02)] rounded-tl-xs whitespace-pre-wrap"
                }`}
              >
                <div>{m.content}</div>

                {!isUser && (
                  <button
                    onClick={() => handleCopyMessage(m.id, m.content)}
                    className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity p-1 text-[#8a8880] hover:text-[#111111] bg-white border border-[#e5e2d9] rounded shadow-2xs"
                    title="Copy message"
                  >
                    {copiedId === m.id ? (
                      <Check className="w-3 h-3 text-[#059669]" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-center gap-2 text-xs text-[#666666] bg-white border border-[#e5e2d9] p-3 rounded-2xl w-fit shadow-2xs">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#111111]" />
            <span>Consulting specialist agents...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="p-3.5 border-t border-[#e5e2d9] bg-white flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question about this PR..."
          disabled={isLoading}
          className="flex-1 px-3.5 py-2.5 text-xs rounded-xl bg-[#f8f6f0] border border-[#dcd8cc] text-[#111111] placeholder-[#8a8880] focus:outline-none focus:ring-1 focus:ring-[#111111] disabled:opacity-50"
        />
        <Button
          type="submit"
          variant="primary"
          size="sm"
          disabled={!input.trim() || isLoading}
          className="h-9 px-3.5 rounded-xl gap-1.5"
        >
          {isLoading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Send className="w-3.5 h-3.5" />
          )}
        </Button>
      </form>
    </div>
  );
}
