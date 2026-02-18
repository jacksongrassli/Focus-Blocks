"use client";

import { motion } from "framer-motion";
import type { TimeFilter } from "@/lib/stats";

interface TimeFilterBarProps {
  value: TimeFilter;
  onChange: (filter: TimeFilter) => void;
}

const FILTERS: { key: TimeFilter; label: string }[] = [
  { key: "week", label: "Week" },
  { key: "month", label: "Month" },
  { key: "year", label: "Year" },
  { key: "all", label: "All Time" },
];

export default function TimeFilterBar({ value, onChange }: TimeFilterBarProps) {
  return (
    <div className="flex gap-1">
      {FILTERS.map((f) => (
        <button
          key={f.key}
          onClick={() => onChange(f.key)}
          className={`relative px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
            value === f.key ? "text-white" : "text-zinc-400 hover:text-zinc-200"
          }`}
        >
          {value === f.key && (
            <motion.div
              layoutId="activeFilter"
              className="absolute inset-0 bg-blue-600 rounded-full"
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
            />
          )}
          <span className="relative z-10">{f.label}</span>
        </button>
      ))}
    </div>
  );
}
