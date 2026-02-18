"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import type { Block, Category } from "@/lib/types";
import { COLOR_MAP } from "@/lib/types";

interface SessionReviewProps {
  blocks: Block[];
  totalFocusSeconds: number;
  categories: Category[];
  onComplete: (note: string, categoryId?: string) => void;
  onManageCategories: () => void;
}

function formatDuration(totalSeconds: number) {
  const minutes = Math.round(totalSeconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  return `${hours}h ${remaining}m`;
}

export default function SessionReview({
  blocks,
  totalFocusSeconds,
  categories,
  onComplete,
  onManageCategories,
}: SessionReviewProps) {
  const [note, setNote] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | undefined>(undefined);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col items-center gap-6 w-full max-w-sm"
    >
      <h2 className="text-2xl font-bold">Session Complete</h2>

      <div className="flex gap-6 text-center">
        <div>
          <span className="text-white font-semibold text-xl">{blocks.length}</span>
          <p className="text-zinc-400 text-sm">{blocks.length === 1 ? "block" : "blocks"}</p>
        </div>
        <div>
          <span className="text-white font-semibold text-xl">{formatDuration(totalFocusSeconds)}</span>
          <p className="text-zinc-400 text-sm">focus time</p>
        </div>
      </div>

      <textarea
        autoFocus
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="What did you work on?"
        rows={3}
        maxLength={200}
        className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-3 text-white text-sm placeholder-zinc-500 focus:outline-none focus:border-blue-500 resize-none"
      />

      {(categories.length > 0 || true) && (
        <div className="w-full">
          <p className="text-zinc-400 text-xs uppercase tracking-wider mb-2">Category</p>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const colors = COLOR_MAP[cat.color];
              const isSelected = selectedCategoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategoryId(isSelected ? undefined : cat.id)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                    isSelected
                      ? `${colors?.bg ?? "bg-zinc-600"} text-white ring-2 ring-white/30`
                      : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                  }`}
                >
                  <span
                    className={`inline-block w-2 h-2 rounded-full mr-1.5 ${colors?.bg ?? "bg-zinc-500"}`}
                  />
                  {cat.name}
                </button>
              );
            })}
            <button
              onClick={onManageCategories}
              className="px-3 py-1.5 rounded-full text-sm font-medium bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-300 transition-colors"
            >
              +
            </button>
          </div>
        </div>
      )}

      <div className="flex gap-3 w-full mt-2">
        <button
          onClick={() => onComplete("", undefined)}
          className="flex-1 px-4 py-3 text-zinc-400 hover:text-zinc-200 text-sm font-medium transition-colors rounded-xl border border-zinc-800 hover:border-zinc-700"
        >
          Skip
        </button>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onComplete(note, selectedCategoryId)}
          className="flex-1 px-4 py-3 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-xl transition-colors"
        >
          Save
        </motion.button>
      </div>
    </motion.div>
  );
}
