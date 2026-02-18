"use client";

import { motion } from "framer-motion";
import type { Block } from "@/lib/types";

interface SessionTrackerProps {
  blocks: Block[];
}

export default function SessionTracker({ blocks }: SessionTrackerProps) {
  if (blocks.length === 0) return null;

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-zinc-400">Blocks:</span>
      <div className="flex gap-1.5">
        {blocks.map((_, i) => (
          <motion.div
            key={i}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 20 }}
            className="w-3 h-3 rounded-full bg-blue-500"
          />
        ))}
      </div>
    </div>
  );
}
