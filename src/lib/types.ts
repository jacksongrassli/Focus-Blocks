export type TimerPhase = "idle" | "focus" | "break" | "review" | "done";

export interface Block {
  startedAt: number;
  endedAt: number;
  durationSeconds: number;
}

export interface Session {
  id: string;
  date: string;
  blocks: Block[];
  totalFocusSeconds: number;
  blockDurationSeconds: number;
  note?: string;
  categoryId?: string;
}

export interface Category {
  id: string;
  name: string;
  color: string;
}

export const CATEGORY_COLORS = ["blue", "emerald", "amber", "rose", "purple", "cyan"] as const;

export const COLOR_MAP: Record<string, { bg: string; text: string }> = {
  blue: { bg: "bg-blue-500", text: "text-blue-400" },
  emerald: { bg: "bg-emerald-500", text: "text-emerald-400" },
  amber: { bg: "bg-amber-500", text: "text-amber-400" },
  rose: { bg: "bg-rose-500", text: "text-rose-400" },
  purple: { bg: "bg-purple-500", text: "text-purple-400" },
  cyan: { bg: "bg-cyan-500", text: "text-cyan-400" },
};
