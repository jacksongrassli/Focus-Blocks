"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Session, Category } from "@/lib/types";
import { COLOR_MAP } from "@/lib/types";

interface HistoryPanelProps {
  sessions: Session[];
  onUpdateSession: (sessionId: string, updates: { note?: string; categoryId?: string }) => Promise<void>;
  categories: Category[];
  onManageCategories: () => void;
}

function formatDuration(totalSeconds: number) {
  const minutes = Math.round(totalSeconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  return `${hours}h ${remaining}m`;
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

function formatTime(timestamp: number) {
  return new Date(timestamp).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatBlockDuration(session: Session): string | null {
  const seconds = session.blockDurationSeconds ?? session.blocks[0]?.durationSeconds;
  if (!seconds) return null;
  return `${Math.round(seconds / 60)}m blocks`;
}

export default function HistoryPanel({
  sessions,
  onUpdateSession,
  categories,
  onManageCategories,
}: HistoryPanelProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editNote, setEditNote] = useState("");
  const [editCategoryId, setEditCategoryId] = useState<string | undefined>(undefined);

  const sorted = [...sessions].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const handleExpand = (session: Session) => {
    if (expandedId === session.id) {
      setExpandedId(null);
    } else {
      setExpandedId(session.id);
      setEditNote(session.note ?? "");
      setEditCategoryId(session.categoryId);
    }
  };

  const handleSave = async (sessionId: string) => {
    await onUpdateSession(sessionId, {
      note: editNote.trim() || undefined,
      categoryId: editCategoryId,
    });
    setExpandedId(null);
  };

  return (
    <div className="w-full max-w-sm">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-medium text-zinc-400 uppercase tracking-wider">
          Recent Sessions
        </h2>
        <button
          onClick={onManageCategories}
          className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
        >
          Categories
        </button>
      </div>
      {sorted.length === 0 ? (
        <p className="text-sm text-zinc-600">No sessions yet. Start your first focus block!</p>
      ) : (
        <div className="space-y-2">
          <AnimatePresence>
            {sorted.slice(0, 10).map((session) => {
              const category = categories.find((c) => c.id === session.categoryId);
              const categoryColors = category ? COLOR_MAP[category.color] : null;
              const blockDuration = formatBlockDuration(session);
              const isExpanded = expandedId === session.id;

              return (
                <motion.div
                  key={session.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  layout
                  className="bg-zinc-900 rounded-lg border border-zinc-800 overflow-hidden"
                >
                  <button
                    onClick={() => handleExpand(session)}
                    className="w-full px-4 py-3 flex flex-col gap-1 text-left"
                  >
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-2">
                        {categoryColors && (
                          <div className={`w-2 h-2 rounded-full ${categoryColors.bg}`} />
                        )}
                        <span className="text-sm text-zinc-400">{formatDate(session.date)}</span>
                        <div className="flex gap-1">
                          {session.blocks.map((_, i) => (
                            <div key={i} className="w-2 h-2 rounded-full bg-blue-500" />
                          ))}
                        </div>
                        {blockDuration && (
                          <span className="text-xs text-zinc-600">{blockDuration}</span>
                        )}
                      </div>
                      <span className="text-sm font-mono text-zinc-300">
                        {formatDuration(session.totalFocusSeconds)}
                      </span>
                    </div>
                    {session.note && !isExpanded && (
                      <p className="text-xs text-zinc-500 truncate max-w-[280px]">
                        {session.note}
                      </p>
                    )}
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
                        <div className="px-4 pb-4 space-y-3 border-t border-zinc-800 pt-3">
                          {/* Block breakdown */}
                          <div>
                            <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Blocks</p>
                            <div className="space-y-1">
                              {session.blocks.map((block, i) => (
                                <div key={i} className="flex items-center justify-between text-xs">
                                  <span className="text-zinc-400">
                                    Block {i + 1} &middot; {formatTime(block.startedAt)}
                                  </span>
                                  <span className="text-zinc-500 font-mono">
                                    {formatDuration(block.durationSeconds)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Note */}
                          <div>
                            <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Note</p>
                            <textarea
                              value={editNote}
                              onChange={(e) => setEditNote(e.target.value)}
                              placeholder="What did you work on?"
                              rows={2}
                              maxLength={200}
                              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white text-xs placeholder-zinc-500 focus:outline-none focus:border-blue-500 resize-none"
                            />
                          </div>

                          {/* Category */}
                          <div>
                            <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Category</p>
                            <div className="flex flex-wrap gap-1.5">
                              {categories.map((cat) => {
                                const colors = COLOR_MAP[cat.color];
                                const isSelected = editCategoryId === cat.id;
                                return (
                                  <button
                                    key={cat.id}
                                    onClick={() =>
                                      setEditCategoryId(isSelected ? undefined : cat.id)
                                    }
                                    className={`px-2 py-1 rounded-full text-xs font-medium transition-all ${
                                      isSelected
                                        ? `${colors?.bg ?? "bg-zinc-600"} text-white ring-1 ring-white/30`
                                        : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
                                    }`}
                                  >
                                    <span
                                      className={`inline-block w-1.5 h-1.5 rounded-full mr-1 ${
                                        colors?.bg ?? "bg-zinc-500"
                                      }`}
                                    />
                                    {cat.name}
                                  </button>
                                );
                              })}
                              <button
                                onClick={onManageCategories}
                                className="px-2 py-1 rounded-full text-xs font-medium bg-zinc-800 text-zinc-500 hover:bg-zinc-700 hover:text-zinc-300 transition-colors"
                              >
                                +
                              </button>
                            </div>
                          </div>

                          {/* Save */}
                          <button
                            onClick={() => handleSave(session.id)}
                            className="w-full px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium rounded-lg transition-colors"
                          >
                            Save
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
