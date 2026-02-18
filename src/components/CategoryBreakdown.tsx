"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Session } from "@/lib/types";
import { COLOR_MAP } from "@/lib/types";
import type { CategoryStat } from "@/lib/stats";
import { formatDuration } from "@/lib/stats";

interface CategoryBreakdownProps {
  categories: CategoryStat[];
  sessions: Session[];
}

function formatDate(iso: string) {
  const date = new Date(iso);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function formatBlockDuration(session: Session): string | null {
  const seconds = session.blockDurationSeconds ?? session.blocks[0]?.durationSeconds;
  if (!seconds) return null;
  return `${Math.round(seconds / 60)}m blocks`;
}

export default function CategoryBreakdown({ categories, sessions }: CategoryBreakdownProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (categories.length === 0) {
    return (
      <p className="text-sm text-zinc-600 text-center py-4">
        No category data for this period
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {categories.map((cat, i) => {
        const colors = COLOR_MAP[cat.color] ?? { bg: "bg-zinc-600", text: "text-zinc-400" };
        const expandKey = cat.categoryId ?? "__uncategorized";
        const isExpanded = expandedId === expandKey;

        const categorySessions = sessions
          .filter((s) =>
            cat.categoryId === null
              ? !s.categoryId
              : s.categoryId === cat.categoryId
          )
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

        return (
          <motion.div
            key={expandKey}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <button
              onClick={() => setExpandedId(isExpanded ? null : expandKey)}
              className="w-full text-left"
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${colors.bg}`} />
                  <span className="text-sm text-zinc-300">{cat.categoryName}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-zinc-500">
                    {cat.sessionCount} {cat.sessionCount === 1 ? "session" : "sessions"}
                  </span>
                  <span className="text-sm font-mono text-zinc-300">
                    {formatDuration(cat.totalFocusSeconds)}
                  </span>
                </div>
              </div>
              <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                <motion.div
                  className={`h-full rounded-full ${colors.bg}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(cat.percentage, 2)}%` }}
                  transition={{ duration: 0.6, delay: i * 0.05, ease: "easeOut" }}
                />
              </div>
            </button>

            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="mt-2 max-h-[200px] overflow-y-auto space-y-1 pl-5">
                    {categorySessions.map((session) => {
                      const blockDuration = formatBlockDuration(session);
                      return (
                        <div
                          key={session.id}
                          className="flex items-center justify-between px-3 py-2 bg-zinc-800/50 rounded-lg"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-xs text-zinc-400 shrink-0">
                              {formatDate(session.date)}
                            </span>
                            <div className="flex gap-0.5 shrink-0">
                              {session.blocks.map((_, j) => (
                                <div key={j} className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                              ))}
                            </div>
                            {blockDuration && (
                              <span className="text-xs text-zinc-600 shrink-0">{blockDuration}</span>
                            )}
                            {session.note && (
                              <span className="text-xs text-zinc-500 truncate">
                                {session.note}
                              </span>
                            )}
                          </div>
                          <span className="text-xs font-mono text-zinc-400 shrink-0 ml-2">
                            {formatDuration(session.totalFocusSeconds)}
                          </span>
                        </div>
                      );
                    })}
                    {categorySessions.length === 0 && (
                      <p className="text-xs text-zinc-600 py-2">No sessions</p>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}
