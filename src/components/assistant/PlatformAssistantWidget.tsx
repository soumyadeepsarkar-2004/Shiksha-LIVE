/**
 * @module src/components/assistant/PlatformAssistantWidget.tsx
 * @description Precision architectural SikshaLive AI Assistant launcher & expandable
 * side-dock / popover interface featuring formatted Markdown rendering, AbortController
 * stop controls, context-aware starter prompts, copy/retry actions, and ⌘J / Ctrl+J toggle.
 */
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { SikshaBrandMark } from "@/components/brand/SikshaLogo";
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  LifeBuoy,
  Maximize2,
  Minimize2,
  RotateCcw,
  ShieldAlert,
  Square,
  X,
} from "lucide-react";

interface ChatTurn {
  id: string;
  sender: "user" | "assistant";
  text: string;
  links?: Array<{ label: string; href: string }>;
  approvalNote?: string;
}

function resolvePageContextLabel(pathname: string): string {
  if (pathname.startsWith("/admin")) return "Admin Operations Context";
  if (pathname.startsWith("/dashboard")) return "Scholar Workspace Context";
  if (pathname.startsWith("/courses/")) return "Cohort Curriculum Context";
  if (pathname.startsWith("/courses")) return "Course Catalog Context";
  if (pathname.startsWith("/leaderboard")) return "Leaderboard & XP Context";
  if (pathname.startsWith("/id-card") || pathname.startsWith("/pass/"))
    return "Scholar Pass Context";
  if (pathname.startsWith("/verify")) return "Credential Verification Context";
  return "Live Platform Context";
}

export default function PlatformAssistantWidget() {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatTurn[]>([]);

  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const isAdminPath = pathname.startsWith("/admin");
  const isClassroom = pathname.startsWith("/learn/");
  const isCourseDetail = pathname.startsWith("/courses/") && pathname !== "/courses";
  const pageContextLabel = resolvePageContextLabel(pathname);

  // Global keyboard shortcut: Cmd/Ctrl + J to toggle, Escape to close
  useEffect(() => {
    if (isClassroom) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "j") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape" && open) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isClassroom, open]);

  // Auto-focus composer when opened
  useEffect(() => {
    if (open) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 60);
      return () => window.clearTimeout(id);
    }
  }, [open]);

  // Smooth smart scroll on new message
  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  // Inside active classroom player, the inline Study Copilot handles lesson Q&A
  if (isClassroom) {
    return null;
  }

  const starterCards = isAdminPath
    ? [
        {
          title: "Open Admin Queue Summary",
          hint: "Review unresolved scholar doubts & contact backlog",
          prompt: "Summarize our open queries and active cohorts requiring admin review.",
        },
        {
          title: "Course Quality & Watch-Gate Tips",
          hint: "Validate curriculum completeness & completion rules",
          prompt: "What governance checks should we verify before publishing a cohort?",
        },
        {
          title: "Operations Readiness Check",
          hint: "Inspect live platform services & promotional status",
          prompt: "Give me an overview of active cohorts and promotional coupon counts.",
        },
      ]
    : [
        {
          title: "Explore Live & Hybrid Cohorts",
          hint: "Compare pricing, duration & delivery schedule",
          prompt: "Which cohorts are open right now and how do they work?",
        },
        {
          title: "Scholar XP, Leaderboard & ID Card",
          hint: "Learn how rank points & Verified Passes are earned",
          prompt: "How do the XP Leaderboard and Verified Scholar ID Cards work?",
        },
        {
          title: "Certificate Verification Process",
          hint: "Understand SHA-256 verification & passing criteria",
          prompt: "How do students earn and verify SikshaLive certificates?",
        },
      ];

  const handleStop = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setLoading(false);
  };

  const sendQuestion = async (questionText: string) => {
    const clean = questionText.trim();
    if (clean.length < 2 || loading) return;

    const userMsgId = `u-${Date.now()}`;
    setMessages((prev) => [...prev, { id: userMsgId, sender: "user", text: clean }]);
    setInput("");
    setLoading(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: clean, pathname }),
        signal: controller.signal,
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || "Assistant temporarily busy");
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          sender: "assistant",
          text: json.data.answer,
          links: json.data.suggestedLinks,
          approvalNote: json.data.approvalNote,
        },
      ]);
    } catch (err: any) {
      if (err?.name === "AbortError") {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            sender: "assistant",
            text: "_Response stopped._ Ask another question anytime.",
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            sender: "assistant",
            text: err?.message || "Unable to reach assistant right now. Please try again.",
          },
        ]);
      }
    } finally {
      abortRef.current = null;
      setLoading(false);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 2000);
    } catch {
      // Ignore clipboard failures cleanly
    }
  };

  const handleRegenerateLast = () => {
    if (loading) return;
    const lastUser = [...messages].reverse().find((m) => m.sender === "user");
    if (lastUser) {
      void sendQuestion(lastUser.text);
    }
  };

  const handleReset = () => {
    handleStop();
    setMessages([]);
    setInput("");
  };

  return (
    <div
      className={`fixed z-40 no-print transition-all duration-200 ${
        open && expanded
          ? "inset-3 sm:inset-auto sm:top-4 sm:right-4 sm:bottom-4"
          : isCourseDetail
          ? "bottom-[88px] right-3 sm:bottom-5 sm:right-5"
          : "bottom-4 right-3 sm:bottom-5 sm:right-5"
      }`}
    >
      {!open ? (
        <div className="group relative flex items-center">
          {/* Desktop Silent Hover Caption */}
          <span
            aria-hidden="true"
            className="hidden sm:inline-flex items-center gap-1.5 mr-2.5 px-2.5 py-1.5 rounded-lg bg-[#084036] text-white text-[11px] font-medium shadow-md opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 pointer-events-none transition-all duration-150 whitespace-nowrap border border-[#195E51]"
          >
            <span>SikshaLive Assistant</span>
            <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-white/15 rounded text-[#8EF3B8]">
              Ctrl+J
            </kbd>
          </span>

          {/* Precision Architectural Squircle Launcher */}
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open SikshaLive Assistant (Ctrl+J)"
            className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#084036]/95 hover:bg-[#052E27] text-white border border-[#1E6A5C] shadow-[0_14px_30px_-8px_rgba(8,64,54,0.42)] ring-1 ring-white/10 flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-10px_rgba(8,64,54,0.5)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8EF3B8]"
          >
            <SikshaBrandMark
              variant="light"
              className="w-6 h-6 transition-transform duration-200 group-hover:scale-105"
            />
          </button>
        </div>
      ) : (
        <section
          role="dialog"
          aria-label="SikshaLive AI Assistant"
          className={`flex flex-col overflow-hidden bg-[#FAFBF8] text-[#084036] border border-[#D7DDD7] shadow-[0_24px_64px_-16px_rgba(8,64,54,0.28)] transition-all duration-200 ${
            expanded
              ? "w-full h-full sm:w-[460px] rounded-2xl"
              : "w-[calc(100vw-2rem)] sm:w-[410px] h-[540px] max-h-[80vh] rounded-2xl"
          }`}
        >
          {/* Editorial Neutral Header */}
          <header className="px-4 py-3 bg-white border-b border-[#E6E8E0] flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-[#084036] flex items-center justify-center shrink-0 border border-[#195E51]">
                <SikshaBrandMark variant="light" className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h2 className="text-xs font-headline font-semibold text-[#084036] truncate">
                    SikshaLive Assistant
                  </h2>
                  <span className="px-1.5 py-0.5 rounded bg-[#E7FCEB] border border-[#C6DFCE] text-[9px] font-semibold uppercase tracking-wider text-[#147A65]">
                    {isAdminPath ? "Admin" : "AI"}
                  </span>
                </div>
                <p className="text-[10px] text-[#6D7D77] truncate">{pageContextLabel}</p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleReset}
                  title="New conversation"
                  aria-label="Start new conversation"
                  className="p-1.5 rounded-lg text-[#4B5B56] hover:text-[#084036] hover:bg-[#F3F2E7] transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setExpanded((e) => !e)}
                title={expanded ? "Compact view" : "Expand side panel"}
                aria-label={expanded ? "Switch to compact view" : "Expand to full side panel"}
                className="hidden sm:inline-flex p-1.5 rounded-lg text-[#4B5B56] hover:text-[#084036] hover:bg-[#F3F2E7] transition"
              >
                {expanded ? (
                  <Minimize2 className="w-3.5 h-3.5" />
                ) : (
                  <Maximize2 className="w-3.5 h-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                title="Close (Esc)"
                aria-label="Close assistant"
                className="p-1.5 rounded-lg text-[#4B5B56] hover:text-[#084036] hover:bg-[#F3F2E7] transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </header>

          {/* Conversation Canvas */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            {messages.length === 0 ? (
              <div className="space-y-4 pt-2">
                <div className="space-y-1.5">
                  <h3 className="font-headline font-semibold text-base text-[#084036] tracking-tight">
                    {isAdminPath
                      ? "How can I assist with workspace review?"
                      : "What would you like to explore?"}
                  </h3>
                  <p className="text-xs text-[#4B5B56] leading-relaxed">
                    {isAdminPath
                      ? "Ask for operational context, cohort audits, or draft proposals—nothing changes without your explicit approval."
                      : "Ask about live cohorts, study progress, leaderboard rankings, or credential verification."}
                  </p>
                </div>

                <div className="space-y-2">
                  {starterCards.map((card) => (
                    <button
                      key={card.title}
                      type="button"
                      disabled={loading}
                      onClick={() => void sendQuestion(card.prompt)}
                      className="w-full text-left p-3 rounded-xl bg-white hover:bg-[#F3F2E7]/70 border border-[#E6E8E0] hover:border-[#084036]/30 transition group flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <span className="text-xs font-semibold text-[#084036] block truncate">
                          {card.title}
                        </span>
                        <span className="text-[11px] text-[#6D7D77] block truncate">
                          {card.hint}
                        </span>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-[#6D7D77] group-hover:text-[#084036] group-hover:translate-x-0.5 transition shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg, idx) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.sender === "user" ? "items-end" : "items-start"
                  }`}
                >
                  {msg.sender === "user" ? (
                    <div className="max-w-[85%] px-3.5 py-2.5 rounded-2xl rounded-br-md bg-[#084036] text-white text-xs leading-relaxed shadow-sm">
                      {msg.text}
                    </div>
                  ) : (
                    <div className="w-full space-y-2">
                      <div className="px-3.5 py-3 rounded-2xl rounded-tl-md bg-white border border-[#E6E8E0] shadow-[0_2px_10px_-4px_rgba(8,64,54,0.06)] text-xs text-[#1A3830] leading-relaxed [&_p]:my-1.5 [&_p:first-child]:mt-0 [&_p:last-child]:mb-0 [&_h1]:font-headline [&_h1]:text-xs [&_h1]:font-semibold [&_h1]:text-[#084036] [&_h2]:font-headline [&_h2]:text-xs [&_h2]:font-semibold [&_h2]:text-[#084036] [&_h3]:font-headline [&_h3]:text-xs [&_h3]:font-semibold [&_h3]:text-[#084036] [&_ul]:list-disc [&_ul]:pl-4 [&_ul]:my-1.5 [&_ol]:list-decimal [&_ol]:pl-4 [&_ol]:my-1.5 [&_li]:my-0.5 [&_strong]:font-semibold [&_strong]:text-[#084036] [&_a]:text-[#147A65] [&_a]:underline [&_code]:bg-[#F3F2E7] [&_code]:px-1 [&_code]:py-0.5 [&_code]:rounded [&_code]:text-[11px]">
                        <ReactMarkdown>{msg.text}</ReactMarkdown>
                      </div>

                      {msg.approvalNote && (
                        <div className="flex items-start gap-1.5 px-3 py-2 rounded-xl bg-amber-50/80 border-l-2 border-amber-500 text-[11px] text-amber-900">
                          <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>{msg.approvalNote}</span>
                        </div>
                      )}

                      {/* Structured Destination Chips */}
                      {msg.links && msg.links.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {msg.links.map((lk) => (
                            <Link
                              key={lk.href}
                              href={lk.href}
                              onClick={() => setOpen(false)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-[#E7FCEB] border border-[#E6E8E0] hover:border-[#8EF3B8] text-[11px] font-medium text-[#084036] transition"
                            >
                              <span>{lk.label}</span>
                              <ArrowUpRight className="w-3 h-3 text-[#147A65]" />
                            </Link>
                          ))}
                        </div>
                      )}

                      {/* Discrete Assistant Micro-Actions */}
                      <div className="flex items-center gap-2 text-[10px] text-[#6D7D77] pl-1">
                        <button
                          type="button"
                          onClick={() => handleCopy(msg.id, msg.text)}
                          className="inline-flex items-center gap-1 hover:text-[#084036] transition"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="w-3 h-3 text-[#147A65]" />
                              <span className="text-[#147A65]">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>

                        {idx === messages.length - 1 && (
                          <button
                            type="button"
                            onClick={handleRegenerateLast}
                            disabled={loading}
                            className="inline-flex items-center gap-1 hover:text-[#084036] transition disabled:opacity-50"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Retry</span>
                          </button>
                        )}

                        <Link
                          href={isAdminPath ? "/admin/queries" : "/contact"}
                          onClick={() => setOpen(false)}
                          className="inline-flex items-center gap-1 hover:text-[#084036] transition ml-auto"
                        >
                          <LifeBuoy className="w-3 h-3" />
                          <span>{isAdminPath ? "Query Desk" : "Support"}</span>
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}

            {loading && (
              <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white border border-[#E6E8E0] text-xs text-[#4B5B56] w-fit">
                <span className="w-1.5 h-1.5 rounded-full bg-[#147A65] animate-ping" />
                <span>Analyzing live context...</span>
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          {/* Unified Prompt Composer Footer */}
          <footer className="p-3 bg-white border-t border-[#E6E8E0] shrink-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendQuestion(input);
              }}
              className="rounded-xl bg-[#FAFBF8] border border-[#D7DDD7] focus-within:border-[#084036] focus-within:ring-2 focus-within:ring-[#8EF3B8]/40 transition p-2 space-y-2"
            >
              <textarea
                ref={inputRef}
                rows={2}
                maxLength={300}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void sendQuestion(input);
                  }
                }}
                placeholder={
                  isAdminPath
                    ? "Ask for operational context or proposal..."
                    : "Ask anything about cohorts, streaks, or credentials..."
                }
                className="w-full resize-none bg-transparent px-1.5 py-0.5 text-base sm:text-xs text-[#084036] placeholder:text-[#6D7D77] focus:outline-none"
              />

              <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#E6E8E0]/70">
                <span className="text-[10px] text-[#6D7D77] pl-1">
                  Enter to send · Shift+Enter newline
                </span>

                {loading ? (
                  <button
                    type="button"
                    onClick={handleStop}
                    aria-label="Stop response"
                    className="w-7 h-7 rounded-lg bg-[#084036] text-[#8EF3B8] hover:bg-[#052E27] flex items-center justify-center transition"
                  >
                    <Square className="w-3 h-3 fill-current" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={input.trim().length < 2}
                    aria-label="Send question"
                    className="w-7 h-7 rounded-lg bg-[#084036] text-[#8EF3B8] hover:bg-[#052E27] disabled:bg-[#E6E8E0] disabled:text-[#6D7D77] flex items-center justify-center transition"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </form>
          </footer>
        </section>
      )}
    </div>
  );
}
