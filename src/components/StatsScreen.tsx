"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  filterSessions,
  computeOverallStats,
  computeCategoryBreakdown,
  formatDuration,
} from "@/lib/stats";
import type { TimeFilter } from "@/lib/stats";
import type { Session, Category } from "@/lib/types";
import StatCard from "./StatCard";
import CategoryBreakdown from "./CategoryBreakdown";
import TimeFilterBar from "./TimeFilterBar";

interface StatsScreenProps {
  initialSessions: Session[];
  initialCategories: Category[];
}

export default function StatsScreen({ initialSessions, initialCategories }: StatsScreenProps) {
  const [filter, setFilter] = useState<TimeFilter>("week");

  const filteredSessions = useMemo(
    () => filterSessions(initialSessions, filter),
    [initialSessions, filter]
  );

  const overall = useMemo(
    () => computeOverallStats(filteredSessions),
    [filteredSessions]
  );

  const breakdown = useMemo(
    () => computeCategoryBreakdown(filteredSessions, initialCategories),
    [filteredSessions, initialCategories]
  );

  return (
    <div className="min-h-screen bg-zinc-950 text-white px-4 py-8">
      <div className="max-w-lg mx-auto space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <Link
            href="/"
            className="flex items-center gap-1.5 text-zinc-400 hover:text-zinc-200 transition-colors text-sm"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            Back
          </Link>
          <h1 className="text-xl font-bold">Stats</h1>
          <div className="w-12" />
        </motion.div>

        {/* Filter */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="flex justify-center"
        >
          <TimeFilterBar value={filter} onChange={setFilter} />
        </motion.div>

        {filteredSessions.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center gap-4 py-12 text-center"
          >
            <p className="text-zinc-500 text-lg">No sessions in this period</p>
            <p className="text-zinc-600 text-sm">
              Complete a focus block to see your stats here
            </p>
            <Link
              href="/"
              className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-medium transition-colors"
            >
              Start Focusing
            </Link>
          </motion.div>
        ) : (
          <>
            {/* Stat Cards */}
            <div className="flex gap-3">
              <StatCard
                label="Sessions"
                value={String(overall.totalSessions)}
                subtitle={`avg ${overall.averageBlocksPerSession.toFixed(1)} blocks`}
              />
              <StatCard
                label="Blocks"
                value={String(overall.totalBlocks)}
              />
              <StatCard
                label="Focus Time"
                value={formatDuration(overall.totalFocusSeconds)}
                subtitle={`avg ${formatDuration(overall.averageSessionSeconds)}/session`}
              />
            </div>

            {/* Category Breakdown */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <h2 className="text-sm font-medium text-zinc-400 uppercase tracking-wider mb-4">
                By Category
              </h2>
              <CategoryBreakdown
                categories={breakdown}
                sessions={filteredSessions}
              />
            </motion.div>
          </>
        )}
      </div>
    </div>
  );
}
