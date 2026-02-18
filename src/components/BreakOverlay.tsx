"use client";

import { motion } from "framer-motion";

interface BreakOverlayProps {
  secondsLeft: number;
  progress: number;
  onAddBlock: () => void;
  onEndSession: () => void;
}

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

export default function BreakOverlay({
  secondsLeft,
  progress,
  onAddBlock,
  onEndSession,
}: BreakOverlayProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col items-center gap-8"
    >
      <motion.p
        initial={{ y: -10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-green-400 text-lg font-medium tracking-wide uppercase"
      >
        Break Time
      </motion.p>

      <div className="text-6xl font-mono font-bold text-white tabular-nums">
        {formatTime(secondsLeft)}
      </div>

      {/* Simple progress bar */}
      <div className="w-48 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-green-500 rounded-full"
          animate={{ width: `${progress * 100}%` }}
          transition={{ duration: 0.4, ease: "easeInOut" }}
        />
      </div>

      <div className="flex gap-4 mt-4">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onAddBlock}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-medium transition-colors"
        >
          Add Another Block
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onEndSession}
          className="px-6 py-3 bg-zinc-700 hover:bg-zinc-600 text-white rounded-xl font-medium transition-colors"
        >
          End Session
        </motion.button>
      </div>
    </motion.div>
  );
}
