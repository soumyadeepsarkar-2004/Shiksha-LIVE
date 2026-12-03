/**
 * @module src/components/assistant/PlatformAssistantWidget.tsx
 * @description Floating role- and page-aware SikshaLive Platform AI Assistant across public,
 * student, and admin surfaces (defers gracefully inside /learn/ workspaces where the inline
 * Study Copilot runs).
 */
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles, X, Send, ArrowUpRight, ShieldAlert, Loader2 } from "lucide-react";

interface ChatTurn {
  sender: "user" | "assistant";
  text: string;
  links?: Array<{ label: string; href: string }>;
  approvalNote?: string;
}

export default function PlatformAssistantWidget() {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatTurn[]>([
    {
      sender: "assistant",
      text: "Hi! I am the SikshaLive Platform Assistant. Ask me about courses, leaderboards, verified credentials, your study progress, or admin queues.",
      links: [
        { label: "Explore Cohorts", href: "/courses" },
        { label: "Global Leaderboard", href: "/leaderboard" },
      ],
    },
  ]);

  // Inside active classroom player, dedicated Study Copilot tab already handles lesson Q&A
  if (pathname.startsWith("/learn/")) {
    return null;
  }

  const isAdminPath = pathname.startsWith("/admin");

  const quickPrompts = isAdminPath
    ? [
        "Summarize open queries & admin queue",
        "Suggest improvements across our courses",
        "Check platform readiness checklist",
      ]
    : [
        "Which cohorts are open right now?",
        "How do XP Leaderboards & ID Cards work?",
        "How do verified certificates work?",
      ];

  const sendQuestion = async (questionText: string) => {
    const clean = questionText.trim();
    if (clean.length < 2 || loading) return;

    setMessages((prev) => [...prev, { sender: "user", text: clean }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: clean, pathname }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || "Assistant temporarily busy");
      }

      setMessages((prev) => [
        ...prev,
        {
          sender: "assistant",
          text: json.data.answer,
          links: json.data.suggestedLinks,
          approvalNote: json.data.approvalNote,
        },
      ]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          sender: "assistant",
          text: err?.message || "Unable to reach assistant right now. Try again shortly.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 no-print">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open SikshaLive Platform AI Assistant"
          className="inline-flex items-center justify-center gap-2 w-11 h-11 sm:w-auto sm:h-auto sm:px-4 sm:py-2.5 rounded-full bg-[#084036] hover:bg-[#052E27] text-white border border-[#8EF3B8]/40 shadow-[0_14px_30px_-8px_rgba(8,64,54,0.45)] text-xs font-semibold transition-transform hover:-translate-y-0.5"
        >
          <span className="hidden sm:inline-block w-2 h-2 rounded-full bg-[#8EF3B8] animate-pulse" />
          <Sparkles className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[#8EF3B8]" />
          <span className="hidden sm:inline">Ask SikshaAI</span>
        </button>
      ) : (
        <div className="w-[calc(100vw-2rem)] sm:w-96 max-h-[75vh] rounded-3xl bg-white border border-[#E6E8E0] shadow-[0_24px_54px_-14px_rgba(8,64,54,0.35)] flex flex-col overflow-hidden text-[#084036]">
          {/* Header */}
          <div className="px-4 py-3.5 bg-[#084036] text-white flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-xl bg-[#8EF3B8] text-[#084036] flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-headline font-semibold block truncate">
                  SikshaLive Platform Assistant
                </span>
                <span className="text-[10px] text-[#C9E5DC] block">
                  Context-Aware • {isAdminPath ? "Admin Proposal Mode" : "Live Catalog & Help"}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close Platform Assistant"
              className="p-1.5 rounded-full hover:bg-white/15 text-[#C9E5DC] hover:text-white transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Chips */}
          <div className="px-3.5 py-2 bg-[#FAFBF8] border-b border-[#E6E8E0] flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {quickPrompts.map((q) => (
              <button
                key={q}
                type="button"
                disabled={loading}
                onClick={() => sendQuestion(q)}
                className="px-2.5 py-1 rounded-full bg-white hover:bg-[#E7FCEB] border border-[#E6E8E0] text-[10px] font-medium text-[#084036] whitespace-nowrap transition shrink-0"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#FAFBF8]/50">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${
                  msg.sender === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                    msg.sender === "user"
                      ? "bg-[#084036] text-white"
                      : "bg-white border border-[#E6E8E0] text-[#084036] shadow-sm"
                  }`}
                >
                  {msg.text}
                </div>

                {msg.approvalNote && (
                  <div className="mt-1.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-[10px] font-medium text-amber-900">
                    <ShieldAlert className="w-3 h-3 shrink-0" />
                    <span>{msg.approvalNote}</span>
                  </div>
                )}

                {msg.links && msg.links.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {msg.links.map((lk) => (
                      <Link
                        key={lk.href}
                        href={lk.href}
                        onClick={() => setOpen(false)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E7FCEB] hover:bg-[#8EF3B8] border border-[#A7EBC0] text-[10px] font-semibold text-[#084036] transition"
                      >
                        <span>{lk.label}</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="inline-flex items-center gap-2 px-3 py-2 rounded-2xl bg-white border border-[#E6E8E0] text-xs text-[#4B5B56]">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#147A65]" />
                <span>Checking live platform context...</span>
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendQuestion(input);
            }}
            className="p-3 bg-white border-t border-[#E6E8E0] flex gap-2"
          >
            <input
              type="text"
              maxLength={300}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything about SikshaLive..."
              className="flex-1 glass-input px-3 py-2 rounded-xl text-xs"
            />
            <button
              type="submit"
              disabled={loading || input.trim().length < 2}
              className="btn-forest px-3.5 py-2 text-xs disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
