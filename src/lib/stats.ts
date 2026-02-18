import type { Session, Category } from "./types";

export type TimeFilter = "week" | "month" | "year" | "all";

export interface OverallStats {
  totalSessions: number;
  totalBlocks: number;
  totalFocusSeconds: number;
  averageBlocksPerSession: number;
  averageSessionSeconds: number;
}

export interface CategoryStat {
  categoryId: string | null;
  categoryName: string;
  color: string;
  totalFocusSeconds: number;
  sessionCount: number;
  percentage: number;
}

export function formatDuration(totalSeconds: number): string {
  const minutes = Math.round(totalSeconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  if (remaining === 0) return `${hours}h`;
  return `${hours}h ${remaining}m`;
}

function getFilterCutoff(filter: TimeFilter): number {
  if (filter === "all") return 0;
  const ms = {
    week: 7 * 24 * 60 * 60 * 1000,
    month: 30 * 24 * 60 * 60 * 1000,
    year: 365 * 24 * 60 * 60 * 1000,
  };
  return Date.now() - ms[filter];
}

export function filterSessions(sessions: Session[], filter: TimeFilter): Session[] {
  const cutoff = getFilterCutoff(filter);
  return sessions.filter((s) => {
    const time = new Date(s.date).getTime();
    return !isNaN(time) && time >= cutoff;
  });
}

export function computeOverallStats(sessions: Session[]): OverallStats {
  let totalBlocks = 0;
  let totalFocusSeconds = 0;

  for (const s of sessions) {
    totalBlocks += s.blocks.length;
    totalFocusSeconds += s.totalFocusSeconds;
  }

  const totalSessions = sessions.length;
  return {
    totalSessions,
    totalBlocks,
    totalFocusSeconds,
    averageBlocksPerSession: totalSessions > 0 ? totalBlocks / totalSessions : 0,
    averageSessionSeconds: totalSessions > 0 ? totalFocusSeconds / totalSessions : 0,
  };
}

export function computeCategoryBreakdown(
  sessions: Session[],
  categories: Category[]
): CategoryStat[] {
  const groups = new Map<string | null, { focusSeconds: number; count: number }>();

  for (const s of sessions) {
    const key = s.categoryId ?? null;
    const existing = groups.get(key) ?? { focusSeconds: 0, count: 0 };
    existing.focusSeconds += s.totalFocusSeconds;
    existing.count += 1;
    groups.set(key, existing);
  }

  const totalFocus = sessions.reduce((sum, s) => sum + s.totalFocusSeconds, 0);

  const result: CategoryStat[] = [];
  for (const [categoryId, data] of groups) {
    const category = categoryId ? categories.find((c) => c.id === categoryId) : null;
    result.push({
      categoryId,
      categoryName: category?.name ?? "Uncategorized",
      color: category?.color ?? "zinc",
      totalFocusSeconds: data.focusSeconds,
      sessionCount: data.count,
      percentage: totalFocus > 0 ? (data.focusSeconds / totalFocus) * 100 : 0,
    });
  }

  return result.sort((a, b) => b.totalFocusSeconds - a.totalFocusSeconds);
}
