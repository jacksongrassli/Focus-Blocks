"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { Block, Session } from "@/lib/types";

function rowToSession(row: {
  id: string;
  date: string;
  blocks: unknown;
  total_focus_seconds: number;
  block_duration_seconds: number;
  note: string | null;
  category_id: string | null;
}): Session {
  return {
    id: row.id,
    date: row.date,
    blocks: row.blocks as Block[],
    totalFocusSeconds: row.total_focus_seconds,
    blockDurationSeconds: row.block_duration_seconds,
    note: row.note ?? undefined,
    categoryId: row.category_id ?? undefined,
  };
}

export async function getSessions(): Promise<Session[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("sessions")
    .select("*")
    .eq("user_id", user.id)
    .order("date", { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []).map(rowToSession);
}

export async function createSession(session: {
  blocks: Block[];
  totalFocusSeconds: number;
  blockDurationSeconds: number;
  note?: string;
  categoryId?: string;
}): Promise<Session> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data, error } = await supabase
    .from("sessions")
    .insert({
      user_id: user.id,
      blocks: session.blocks as unknown as Record<string, unknown>[],
      total_focus_seconds: session.totalFocusSeconds,
      block_duration_seconds: session.blockDurationSeconds,
      note: session.note || null,
      category_id: session.categoryId || null,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  revalidatePath("/");
  revalidatePath("/stats");
  return rowToSession(data);
}

export async function updateSession(
  sessionId: string,
  updates: { note?: string; categoryId?: string }
): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("sessions")
    .update({
      note: updates.note || null,
      category_id: updates.categoryId || null,
    })
    .eq("id", sessionId)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);
  revalidatePath("/");
  revalidatePath("/stats");
}
