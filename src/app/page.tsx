import { getSessions } from "@/app/actions/sessions";
import { getCategories } from "@/app/actions/categories";
import Timer from "@/components/Timer";

export default async function Home() {
  const [sessions, categories] = await Promise.all([
    getSessions(),
    getCategories(),
  ]);

  return <Timer initialSessions={sessions} initialCategories={categories} />;
}
