"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useTimer } from "@/hooks/useTimer";
import { useSound } from "@/hooks/useSound";
import { createSession, updateSession } from "@/app/actions/sessions";
import { createCategory, deleteCategory } from "@/app/actions/categories";
import ProgressRing from "./ProgressRing";
import SessionTracker from "./SessionTracker";
import BreakOverlay from "./BreakOverlay";
import HistoryPanel from "./HistoryPanel";
import SessionReview from "./SessionReview";
import CategoryManager from "./CategoryManager";
import SignOutButton from "./SignOutButton";
import type { Session, Category } from "@/lib/types";

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

interface TimerProps {
  initialSessions: Session[];
  initialCategories: Category[];
}

export default function Timer({ initialSessions, initialCategories }: TimerProps) {
  const playChime = useSound("/chime.wav");
  const [sessions, setSessions] = useState<Session[]>(initialSessions);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [focusMinutes, setFocusMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);
  const [showCategoryManager, setShowCategoryManager] = useState(false);

  const onPhaseEnd = useCallback(() => {
    playChime();
  }, [playChime]);

  const { phase, secondsLeft, blocks, progress, startSession, addBlock, endSession, cancelBlock, confirmReview } =
    useTimer(onPhaseEnd, focusMinutes * 60, breakMinutes * 60);

  const handleEndSession = useCallback(() => {
    endSession();
  }, [endSession]);

  const handleReviewComplete = useCallback(async (note: string, categoryId?: string) => {
    if (blocks.length > 0) {
      try {
        const newSession = await createSession({
          blocks,
          totalFocusSeconds: blocks.reduce((s, b) => s + b.durationSeconds, 0),
          blockDurationSeconds: focusMinutes * 60,
          note: note.trim() || undefined,
          categoryId,
        });
        setSessions((prev) => [newSession, ...prev]);
      } catch (err) {
        console.error("Failed to save session:", err);
      }
    }
    confirmReview();
  }, [blocks, focusMinutes, confirmReview]);

  const handleUpdateSession = useCallback(async (
    sessionId: string,
    updates: { note?: string; categoryId?: string }
  ) => {
    await updateSession(sessionId, updates);
    setSessions((prev) =>
      prev.map((s) =>
        s.id === sessionId
          ? { ...s, note: updates.note, categoryId: updates.categoryId }
          : s
      )
    );
  }, []);

  const handleCreateCategory = useCallback(async (name: string, color: string) => {
    const newCat = await createCategory({ name, color });
    setCategories((prev) => [...prev, newCat]);
  }, []);

  const handleDeleteCategory = useCallback(async (categoryId: string) => {
    await deleteCategory(categoryId);
    setCategories((prev) => prev.filter((c) => c.id !== categoryId));
  }, []);

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center px-4 py-12 gap-8">
      <AnimatePresence mode="wait">
        {/* IDLE STATE */}
        {phase === "idle" && (
          <motion.div
            key="idle"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col items-center gap-8"
          >
            <h1 className="text-3xl font-bold tracking-tight">Focus Block</h1>
            <p className="text-zinc-400 text-center max-w-xs">
              {focusMinutes} minutes of deep focus, followed by a {breakMinutes}-minute break. Chain blocks to build momentum.
            </p>
            <div className="flex gap-6">
              <label className="flex flex-col items-center gap-1">
                <span className="text-zinc-400 text-sm">Focus</span>
                <input
                  type="number"
                  min={1}
                  max={60}
                  step={1}
                  value={focusMinutes}
                  onChange={(e) => setFocusMinutes(Math.max(1, Math.min(60, Number(e.target.value))))}
                  className="w-20 text-center bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white text-lg font-mono focus:outline-none focus:border-blue-500"
                />
                <span className="text-zinc-500 text-xs">min</span>
              </label>
              <label className="flex flex-col items-center gap-1">
                <span className="text-zinc-400 text-sm">Break</span>
                <input
                  type="number"
                  min={1}
                  max={30}
                  step={1}
                  value={breakMinutes}
                  onChange={(e) => setBreakMinutes(Math.max(1, Math.min(30, Number(e.target.value))))}
                  className="w-20 text-center bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white text-lg font-mono focus:outline-none focus:border-blue-500"
                />
                <span className="text-zinc-500 text-xs">min</span>
              </label>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={startSession}
              className="px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white text-lg rounded-2xl font-semibold transition-colors shadow-lg shadow-blue-600/20"
            >
              Start Focus
            </motion.button>
            <HistoryPanel
              sessions={sessions}
              onUpdateSession={handleUpdateSession}
              categories={categories}
              onManageCategories={() => setShowCategoryManager(true)}
            />
            <div className="flex gap-4">
              <Link
                href="/stats"
                className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors"
              >
                View Stats
              </Link>
              <SignOutButton />
            </div>
          </motion.div>
        )}

        {/* FOCUS STATE */}
        {phase === "focus" && (
          <motion.div
            key="focus"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col items-center gap-6"
          >
            <motion.p
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="text-blue-400 text-lg font-medium tracking-wide uppercase"
            >
              Focus
            </motion.p>
            <ProgressRing progress={progress} phase={phase}>
              <div className="text-5xl font-mono font-bold tabular-nums">
                {formatTime(secondsLeft)}
              </div>
            </ProgressRing>
            <SessionTracker blocks={blocks} />
            <button
              onClick={cancelBlock}
              className="text-zinc-500 hover:text-zinc-300 text-sm font-medium transition-colors mt-2"
            >
              Cancel
            </button>
          </motion.div>
        )}

        {/* BREAK STATE */}
        {phase === "break" && (
          <motion.div
            key="break"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col items-center gap-6"
          >
            <SessionTracker blocks={blocks} />
            <BreakOverlay
              secondsLeft={secondsLeft}
              progress={progress}
              onAddBlock={addBlock}
              onEndSession={handleEndSession}
            />
          </motion.div>
        )}

        {/* REVIEW STATE */}
        {phase === "review" && (
          <motion.div
            key="review"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col items-center gap-6 w-full max-w-sm"
          >
            <SessionReview
              blocks={blocks}
              totalFocusSeconds={blocks.reduce((s, b) => s + b.durationSeconds, 0)}
              categories={categories}
              onComplete={handleReviewComplete}
              onManageCategories={() => setShowCategoryManager(true)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showCategoryManager && (
          <CategoryManager
            categories={categories}
            onCreateCategory={handleCreateCategory}
            onDeleteCategory={handleDeleteCategory}
            onClose={() => setShowCategoryManager(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
