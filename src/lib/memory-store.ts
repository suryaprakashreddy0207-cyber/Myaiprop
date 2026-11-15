import { getActiveUserStorageKey, getActiveUserSession } from "@/lib/user-session";
import { getLocalThreads } from "@/lib/chat-store";

export interface MemoryItem {
  id: string;
  source: "chat" | "voice";
  topic: string;
  userStatement: string;
  assistantSummary?: string;
  timestamp: string;
  threadId?: string;
}

const MEMORY_STORAGE_PREFIX = "myaipro_long_term_memories_v1_";

function getMemoryKey(): string {
  const userKey = getActiveUserStorageKey();
  return `${MEMORY_STORAGE_PREFIX}${userKey}`;
}

/** Retrieve all remembered items across chats and voice sessions */
export function getLongTermMemories(): MemoryItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(getMemoryKey());
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/** Save a new memory from chat or voice interaction */
export function recordUserMemory(input: {
  source: "chat" | "voice";
  userStatement: string;
  assistantSummary?: string;
  topic?: string;
  threadId?: string;
}): void {
  if (typeof window === "undefined") return;
  const cleanStatement = input.userStatement.trim();
  if (!cleanStatement || cleanStatement.length < 3) return;

  // Don't record trivial greetings or short single words
  const lower = cleanStatement.toLowerCase();
  if (["hi", "hello", "hey", "ok", "yes", "no", "bye", "thanks", "thank you"].includes(lower)) {
    return;
  }

  try {
    const existing = getLongTermMemories();

    // Deduce topic if not provided
    let topic = input.topic;
    if (!topic) {
      if (cleanStatement.length > 60) {
        topic = cleanStatement.slice(0, 50) + "…";
      } else {
        topic = cleanStatement;
      }
    }

    const newItem: MemoryItem = {
      id: `mem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      source: input.source,
      topic,
      userStatement: cleanStatement.slice(0, 500),
      assistantSummary: input.assistantSummary?.slice(0, 500),
      timestamp: new Date().toISOString(),
      threadId: input.threadId,
    };

    // Keep the most recent 60 memories
    const updated = [newItem, ...existing.filter((m) => m.userStatement !== cleanStatement)].slice(0, 60);
    localStorage.setItem(getMemoryKey(), JSON.stringify(updated));

    window.dispatchEvent(new CustomEvent("myaipro_memory_updated", { detail: newItem }));
  } catch {
    /* ignore storage errors */
  }
}

/**
 * Format remembered topics & conversations into a structured context prompt
 * to inject into Gemini for cross-session continuity.
 */
export function getMemoryContextPrompt(): string {
  const session = getActiveUserSession();
  const memories = getLongTermMemories();
  const threads = getLocalThreads();
  const hasChattedBefore = threads.length > 0 || memories.length > 0;
  const userName = session?.displayName && session.displayName !== "User" ? session.displayName : "";
  const userEmail = session?.email || "";

  const recent = memories.slice(0, 15);
  const memoryLines = recent.map((m) => {
    const timeAgo = formatTimeAgo(m.timestamp);
    const channel = m.source === "voice" ? "Voice Assistant" : "AI Chat";
    return `- [${channel} • ${timeAgo}]: User discussed/said: "${m.userStatement}"${
      m.assistantSummary ? ` (Key takeaway: ${m.assistantSummary})` : ""
    }`;
  });

  return `
[USER PROFILE & CONVERSATIONAL MEMORY]
- User Name: ${userName ? `"${userName}"` : "Not provided yet"}
- User Email: ${userEmail ? `"${userEmail}"` : "Guest"}
- Has Chatted Before: ${hasChattedBefore ? "YES (User has previous conversations and history)" : "NO (This is a fresh new chat with no prior messages)"}

CRITICAL OPERATING DIRECTIVE:
1. IF WE CHATTED BEFORE (Returning User with History):
   - You already know them! Address the user by their name ("${userName || "there"}").
   - Remember their past topics, projects, code, and preferences seamlessly.
   - Do NOT ask for their name again if you already know it. Acknowledge past context smoothly.
2. IF THIS IS A BRAND NEW CHAT OR NEW USER (or Name Unknown):
   - Warmly introduce yourself: "Hello! Welcome to My AI Pro. May I know your name and what you'd like to work on today?"
   - When the user introduces themselves (e.g. "I am [Name]", "My name is [Name]", "Call me [Name]"), greet them warmly by their name and acknowledge that you will remember their details!
3. PAST CONVERSATION HIGHLIGHTS:
${memoryLines.length > 0 ? memoryLines.join("\n") : "- No past recorded topics yet."}

4. When the user asks "Do you remember?", "What was I speaking about?", or refers to earlier conversations:
   - Always confirm that you remember and summarize the details accurately!
`.trim();
}

function formatTimeAgo(isoString: string): string {
  try {
    const diffMs = Date.now() - new Date(isoString).getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    if (diffMins < 1) return "just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  } catch {
    return "earlier";
  }
}
