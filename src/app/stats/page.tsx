import type { Metadata } from "next";
import { getSessions } from "@/app/actions/sessions";
import { getCategories } from "@/app/actions/categories";
import StatsScreen from "@/components/StatsScreen";

export const metadata: Metadata = {
  title: "Stats - Focus Block",
  description: "Focus session analytics and statistics",
};

export default async function StatsPage() {
  const [sessions, categories] = await Promise.all([
    getSessions(),
    getCategories(),
  ]);

  return <StatsScreen initialSessions={sessions} initialCategories={categories} />;
}
