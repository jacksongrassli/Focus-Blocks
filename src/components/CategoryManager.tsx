"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Category } from "@/lib/types";
import { CATEGORY_COLORS, COLOR_MAP } from "@/lib/types";

interface CategoryManagerProps {
  categories: Category[];
  onCreateCategory: (name: string, color: string) => Promise<void>;
  onDeleteCategory: (id: string) => Promise<void>;
  onClose: () => void;
}

export default function CategoryManager({ categories, onCreateCategory, onDeleteCategory, onClose }: CategoryManagerProps) {
  const [newName, setNewName] = useState("");
  const [newColor, setNewColor] = useState<string>(CATEGORY_COLORS[0]);

  const handleAdd = async () => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    await onCreateCategory(trimmed, newColor);
    setNewName("");
  };

  const handleDelete = async (id: string) => {
    await onDeleteCategory(id);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative bg-zinc-900 border border-zinc-700 rounded-2xl p-6 w-full max-w-sm z-10"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Manage Categories</h3>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-white transition-colors text-xl leading-none"
          >
            &times;
          </button>
        </div>

        <div className="space-y-2 mb-6 max-h-48 overflow-y-auto">
          <AnimatePresence>
            {categories.map((cat) => {
              const colors = COLOR_MAP[cat.color];
              return (
                <motion.div
                  key={cat.id}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-center justify-between px-3 py-2 bg-zinc-800 rounded-lg"
                >
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${colors?.bg ?? "bg-zinc-500"}`} />
                    <span className="text-sm text-white">{cat.name}</span>
                  </div>
                  <button
                    onClick={() => handleDelete(cat.id)}
                    className="text-zinc-500 hover:text-red-400 transition-colors text-sm"
                  >
                    &times;
                  </button>
                </motion.div>
              );
            })}
          </AnimatePresence>
          {categories.length === 0 && (
            <p className="text-zinc-500 text-sm text-center py-2">No categories yet</p>
          )}
        </div>

        <div className="space-y-3">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            placeholder="Category name"
            maxLength={30}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white text-sm placeholder-zinc-500 focus:outline-none focus:border-blue-500"
          />

          <div className="flex items-center gap-2">
            <span className="text-zinc-400 text-xs">Color:</span>
            <div className="flex gap-1.5">
              {CATEGORY_COLORS.map((color) => {
                const colors = COLOR_MAP[color];
                return (
                  <button
                    key={color}
                    onClick={() => setNewColor(color)}
                    className={`w-6 h-6 rounded-full transition-all ${colors?.bg ?? "bg-zinc-500"} ${
                      newColor === color ? "ring-2 ring-white ring-offset-2 ring-offset-zinc-900" : ""
                    }`}
                  />
                );
              })}
            </div>
          </div>

          <button
            onClick={handleAdd}
            disabled={!newName.trim()}
            className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:bg-zinc-700 disabled:text-zinc-500 text-white text-sm font-medium rounded-lg transition-colors"
          >
            Add Category
          </button>
        </div>
      </motion.div>
    </div>
  );
}
