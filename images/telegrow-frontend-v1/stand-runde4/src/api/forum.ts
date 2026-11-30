import { ApiError, fetchLive, getDataMode, loadDemoJson } from "@/api/client";
import type { ForumThread } from "@/api/types";

function normalizeThreads(payload: unknown): ForumThread[] {
  if (Array.isArray(payload)) return payload as ForumThread[];
  if (
    payload &&
    typeof payload === "object" &&
    Array.isArray((payload as { items?: unknown }).items)
  ) {
    return (payload as { items: ForumThread[] }).items;
  }
  throw new ApiError(
    502,
    "Die Antwort der Forum-API hat ein unbekanntes Format.",
  );
}

export async function getForumThreads(): Promise<ForumThread[]> {
  if (getDataMode() === "demo")
    return loadDemoJson<ForumThread[]>("forum-threads.json");
  return normalizeThreads(await fetchLive<unknown>("/api/forum/threads/"));
}

export async function createForumReply(
  threadId: number,
  content: string,
): Promise<{ sent: true }> {
  if (getDataMode() === "demo") {
    throw new ApiError(
      501,
      "Beiträge lassen sich in der Demo noch nicht veröffentlichen.",
    );
  }
  await fetchLive<unknown>(`/api/forum/threads/${threadId}/replies/`, {
    method: "POST",
    body: { content },
  });
  return { sent: true };
}
