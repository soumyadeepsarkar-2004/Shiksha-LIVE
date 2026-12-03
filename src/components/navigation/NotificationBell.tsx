"use client";

/**
 * @module src/components/navigation/NotificationBell.tsx
 * @description Frosted glass notification drawer connected to persistent database alerts.
 */

import React, { useState, useRef, useEffect, useCallback } from "react";
import { Bell, CheckCheck, Trash2, Radio, Info, Sparkles, X, Award, ExternalLink, MessageSquareText, BookOpenCheck } from "lucide-react";
import Link from "next/link";

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  createdAt?: string;
  read: boolean;
  type: string;
  linkUrl?: string | null;
}

export default function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.data)) {
          setNotifications(data.data);
        }
      }
    } catch {
      // Fallback silently if unauthenticated
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 45000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const markAllAsRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ all: true }),
      });
    } catch {}
  };

  const clearAll = async () => {
    setNotifications([]);
    try {
      await fetch("/api/notifications?all=true", { method: "DELETE" });
    } catch {}
  };

  const markAsRead = async (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
    } catch {}
  };

  const filteredNotifications = notifications.filter((n) => {
    if (filter === "unread") return !n.read;
    return true;
  });

  const formatTimestamp = (dateStr?: string) => {
    if (!dateStr) return "Just now";
    const date = new Date(dateStr);
    const now = new Date();
    const diffSec = Math.floor((now.getTime() - date.getTime()) / 1000);
    if (diffSec < 60) return "Just now";
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
    return date.toLocaleDateString([], { month: "short", day: "numeric" });
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-label="View notifications"
        aria-expanded={isOpen}
        className="relative p-2 text-[#4B5B56] hover:text-[#084036] bg-white hover:bg-[#F3F2E7] border border-[#E6E8E0] rounded-full transition focus:outline-none focus:ring-2 focus:ring-[#8EF3B8]"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full bg-[#084036] text-[9px] font-bold text-[#8EF3B8] shadow-sm">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Light Editorial Popover Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2.5 w-80 sm:w-96 bg-white rounded-2xl shadow-[0_24px_60px_-12px_rgba(8,64,54,0.18)] border border-[#E6E8E0] z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
          {/* Header */}
          <div className="p-3.5 bg-[#FAFBF8] border-b border-[#E6E8E0] flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="font-semibold text-xs text-[#084036] tracking-wide uppercase">
                Notifications
              </span>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-[#8EF3B8] text-[#084036] text-[10px] font-semibold">
                  {unreadCount} new
                </span>
              )}
            </div>

            <div className="flex items-center space-x-1">
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  title="Mark all as read"
                  className="p-1.5 text-[#4B5B56] hover:text-[#084036] hover:bg-[#F3F2E7] rounded-lg transition"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                </button>
              )}
              {notifications.length > 0 && (
                <button
                  onClick={clearAll}
                  title="Clear all"
                  className="p-1.5 text-[#4B5B56] hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 text-[#4B5B56] hover:text-[#084036] rounded-lg transition"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center space-x-2 px-3.5 py-2.5 border-b border-[#E6E8E0] bg-[#FAFBF8]/60">
            <button
              onClick={() => setFilter("all")}
              className={`px-3 py-0.5 rounded-full text-[11px] font-semibold transition ${
                filter === "all"
                  ? "bg-[#084036] text-white"
                  : "text-[#4B5B56] hover:bg-[#F3F2E7] hover:text-[#084036]"
              }`}
            >
              All ({notifications.length})
            </button>
            <button
              onClick={() => setFilter("unread")}
              className={`px-3 py-0.5 rounded-full text-[11px] font-semibold transition ${
                filter === "unread"
                  ? "bg-[#084036] text-white"
                  : "text-[#4B5B56] hover:bg-[#F3F2E7] hover:text-[#084036]"
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>

          {/* Notifications List */}
          <div className="max-h-[380px] overflow-y-auto divide-y divide-[#E6E8E0]/70">
            {loading && notifications.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#6D7D77]">Loading alerts...</div>
            ) : filteredNotifications.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-[#F3F2E7] border border-[#E6E8E0] text-[#084036] flex items-center justify-center mx-auto">
                  <Bell className="w-5 h-5 text-[#084036]/70" />
                </div>
                <p className="text-xs font-semibold text-[#084036]">No notifications</p>
                <p className="text-[11px] text-[#6D7D77] max-w-[220px] mx-auto">
                  {filter === "unread"
                    ? "You have no unread alerts at this time."
                    : "You are completely up to date with cohort masterclasses and announcements."}
                </p>
              </div>
            ) : (
              filteredNotifications.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => markAsRead(notif.id)}
                  className={`p-3.5 transition flex items-start space-x-3 cursor-pointer ${
                    notif.read ? "hover:bg-[#FAFBF8]" : "bg-[#8EF3B8]/20 hover:bg-[#8EF3B8]/30"
                  }`}
                >
                  {/* Icon Indicator */}
                  <div className="mt-0.5 shrink-0">
                    {notif.type === "cohort" ? (
                      <div className="w-7 h-7 rounded-full bg-[#8EF3B8]/50 text-[#084036] flex items-center justify-center">
                        <Radio className="w-3.5 h-3.5" />
                      </div>
                    ) : notif.type === "announcement" ? (
                      <div className="w-7 h-7 rounded-full bg-[#F3F2E7] text-[#084036] flex items-center justify-center">
                        <Sparkles className="w-3.5 h-3.5" />
                      </div>
                    ) : notif.type === "achievement" ? (
                      <div className="w-7 h-7 rounded-full bg-[#084036] text-[#8EF3B8] flex items-center justify-center">
                        <Award className="w-3.5 h-3.5" />
                      </div>
                    ) : notif.type === "doubt" ? (
                      <div className="w-7 h-7 rounded-full bg-[#E7FCEB] text-[#084036] border border-[#A7EBC0] flex items-center justify-center">
                        <MessageSquareText className="w-3.5 h-3.5" />
                      </div>
                    ) : notif.type === "enrollment" ? (
                      <div className="w-7 h-7 rounded-full bg-[#8EF3B8] text-[#084036] flex items-center justify-center">
                        <BookOpenCheck className="w-3.5 h-3.5" />
                      </div>
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-[#F3F2E7] text-[#4B5B56] flex items-center justify-center">
                        <Info className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </div>

                  {/* Body */}
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`text-xs font-semibold truncate ${
                          notif.read ? "text-[#084036]" : "text-[#052E27]"
                        }`}
                      >
                        {notif.title}
                      </span>
                      <span className="text-[10px] text-[#6D7D77] shrink-0">
                        {formatTimestamp(notif.createdAt)}
                      </span>
                    </div>

                    <p className="text-[11px] text-[#4B5B56] leading-relaxed line-clamp-2">
                      {notif.message}
                    </p>

                    {notif.linkUrl && (
                      <Link
                        href={notif.linkUrl}
                        className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#084036] hover:underline pt-0.5"
                      >
                        <span>View details</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </Link>
                    )}
                  </div>

                  {/* Unread dot */}
                  {!notif.read && (
                    <div className="w-2 h-2 rounded-full bg-[#084036] mt-1.5 shrink-0" />
                  )}
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="p-2.5 bg-[#FAFBF8] border-t border-[#E6E8E0] text-center">
            <span className="text-[10px] text-[#6D7D77] font-medium">
              SikshaLive Real-Time Cohort Dispatch
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
