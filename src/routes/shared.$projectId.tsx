import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  Folder,
  Globe,
  MessageSquare,
  Send,
  Copy,
  Check,
  FileText,
  ExternalLink,
  Loader2,
  User,
  Sparkles,
  ArrowLeft,
} from "lucide-react";
import { withBasePath } from "@/lib/base-path";
import { toast } from "sonner";

interface SharedProjectData {
  id: string;
  title: string;
  description?: string;
  instructions?: string;
  category?: string;
  ownerName?: string;
  sharedByName?: string;
  createdAt?: string;
  updatedAt?: string;
  sources?: Array<{
    id: string;
    title: string;
    type?: string;
    snippet?: string;
    link?: string;
  }>;
}

interface SharedMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  created_at: string;
  senderName?: string;
}

export const Route = createFileRoute("/shared/$projectId")({
  head: () => ({
    meta: [
      { title: "Shared Project — My AI Pro" },
      { name: "description", content: "Public shared project workspace on My AI Pro." },
    ],
  }),
  component: PublicSharedProjectPage,
});

function PublicSharedProjectPage() {
  const { projectId } = Route.useParams();
  const decodedId = decodeURIComponent(projectId);

  const [loading, setLoading] = useState(true);
  const [project, setProject] = useState<SharedProjectData | null>(null);
  const [messages, setMessages] = useState<SharedMessage[]>([]);
  const [copied, setCopied] = useState(false);
  const [senderName, setSenderName] = useState("Guest");
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      try {
        const [projRes, msgsRes] = await Promise.all([
          fetch(withBasePath("/api/projects/share"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "get_project", projectId: decodedId }),
          }),
          fetch(withBasePath("/api/projects/share"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "list_messages", projectId: decodedId }),
          }),
        ]);
        const projJson = await projRes.json().catch(() => ({}));
        const msgsJson = await msgsRes.json().catch(() => ({}));
        if (!active) return;
        if (projJson?.project) {
          setProject(projJson.project);
        }
        if (Array.isArray(msgsJson?.messages)) {
          setMessages(msgsJson.messages);
        }
      } catch {
        // handled cleanly in empty state
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    const timer = setInterval(() => {
      fetch(withBasePath("/api/projects/share"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "list_messages", projectId: decodedId }),
      })
        .then((r) => r.json())
        .then((d) => {
          if (active && Array.isArray(d?.messages)) {
            setMessages(d.messages);
          }
        })
        .catch(() => {});
    }, 4500);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [decodedId]);

  async function handleCopyLink() {
    const url = typeof window !== "undefined" ? window.location.href : "";
    if (!url) return;
    await navigator.clipboard?.writeText(url);
    setCopied(true);
    toast.success("Public project link copied!");
    setTimeout(() => setCopied(false), 2000);
  }

  async function handlePostMessage(e: React.FormEvent) {
    e.preventDefault();
    const text = newMessage.trim();
    if (!text) return;

    setSending(true);
    const msg: SharedMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      role: "user",
      content: text,
      created_at: new Date().toISOString(),
      senderName: senderName.trim() || "Guest",
    };

    try {
      const res = await fetch(withBasePath("/api/projects/share"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add_message",
          projectId: decodedId,
          message: msg,
        }),
      });
      if (!res.ok) throw new Error("Failed to post message");
      setMessages((prev) => [...prev, msg]);
      setNewMessage("");
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 60);
    } catch (err: any) {
      toast.error(err?.message || "Could not send message.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="min-h-[100dvh] bg-[#070e20] text-slate-100 flex flex-col font-sans">
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-blue-500/20 bg-[#081226]/95 px-4 backdrop-blur-md">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to="/"
            className="flex items-center gap-1.5 rounded-xl border border-blue-500/30 bg-[#0c1938] px-3 py-1.5 text-xs font-medium text-blue-200 hover:text-white transition"
          >
            <ArrowLeft className="size-3.5" />
            <span>Home</span>
          </Link>
          <div className="flex items-center gap-2 min-w-0">
            <Globe className="size-4 text-emerald-400 shrink-0" />
            <h1 className="font-serif text-base font-bold text-white truncate">
              {project?.title || "Shared Project"}
            </h1>
            <span className="hidden sm:inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
              Public Access
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopyLink}
          className="flex items-center gap-1.5 rounded-xl border border-blue-500/30 bg-[#0c1938] px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-600/20 transition cursor-pointer"
        >
          {copied ? <Check className="size-3.5 text-emerald-400" /> : <Copy className="size-3.5" />}
          <span>{copied ? "Copied" : "Copy Link"}</span>
        </button>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 space-y-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 text-blue-200">
            <Loader2 className="size-7 animate-spin text-blue-400" />
            <p className="text-sm">Loading shared project…</p>
          </div>
        ) : !project ? (
          <div className="rounded-2xl border border-blue-500/25 bg-[#0c1938]/80 p-8 text-center space-y-3">
            <Folder className="size-10 mx-auto text-blue-400/70" />
            <h2 className="text-lg font-semibold text-white">Project Link Unavailable</h2>
            <p className="text-xs text-blue-200/75 max-w-md mx-auto">
              This shared project could not be found or link sharing has not been enabled yet. Ask the project owner to click Share and copy the link again.
            </p>
            <Link
              to="/chat/$threadId"
              params={{ threadId: "default" }}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 px-4 py-2 text-xs font-semibold text-white transition"
            >
              <Sparkles className="size-3.5" />
              Open My AI Pro
            </Link>
          </div>
        ) : (
          <>
            <section className="rounded-2xl border border-blue-500/25 bg-[#0c1938]/90 p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-xl font-bold text-white">{project.title}</h2>
                  <p className="text-xs text-blue-300/80 mt-0.5">
                    Shared by {project.sharedByName || project.ownerName || "My AI Pro User"}
                    {project.category ? ` · ${project.category}` : ""}
                  </p>
                </div>
              </div>
              {project.description && (
                <p className="text-sm text-slate-200 leading-relaxed">{project.description}</p>
              )}
              {project.instructions && (
                <div className="rounded-xl border border-blue-500/20 bg-[#070e20] p-3.5 text-xs text-blue-100 whitespace-pre-wrap">
                  {project.instructions}
                </div>
              )}
            </section>

            {Array.isArray(project.sources) && project.sources.length > 0 && (
              <section className="rounded-2xl border border-blue-500/25 bg-[#0c1938]/80 p-5 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-blue-300">
                  Attached Sources ({project.sources.length})
                </h3>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {project.sources.map((src) => (
                    <div
                      key={src.id}
                      className="rounded-xl border border-blue-500/20 bg-[#070e20] p-3 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-white flex items-center gap-1.5 truncate">
                          <FileText className="size-3.5 text-cyan-400 shrink-0" />
                          <span className="truncate">{src.title}</span>
                        </span>
                        {src.link && (
                          <a
                            href={src.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-cyan-300 hover:underline shrink-0"
                          >
                            <ExternalLink className="size-3.5" />
                          </a>
                        )}
                      </div>
                      {src.snippet && (
                        <p className="text-[11px] text-slate-400 line-clamp-2">{src.snippet}</p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section className="rounded-2xl border border-blue-500/25 bg-[#0c1938]/80 flex flex-col overflow-hidden">
              <div className="flex items-center justify-between border-b border-blue-500/20 px-4 py-3">
                <div className="flex items-center gap-2">
                  <MessageSquare className="size-4 text-cyan-400" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                    Shared Discussion ({messages.length})
                  </h3>
                </div>
              </div>

              <div className="max-h-96 overflow-y-auto p-4 space-y-3">
                {messages.length === 0 ? (
                  <p className="text-center text-xs text-slate-400 py-8">
                    No discussion messages yet. Leave a note for collaborators below.
                  </p>
                ) : (
                  messages.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-xl border border-blue-500/20 bg-[#070e20] p-3 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-cyan-300 flex items-center gap-1">
                          <User className="size-3" />
                          {m.senderName || (m.role === "assistant" ? "My AI Pro" : "Member")}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {new Date(m.created_at).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                      <p className="text-slate-200 whitespace-pre-wrap leading-relaxed">
                        {m.content}
                      </p>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              <form
                onSubmit={handlePostMessage}
                className="border-t border-blue-500/20 p-3 bg-[#050b18] flex flex-wrap sm:flex-nowrap items-center gap-2"
              >
                <input
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Your name"
                  className="w-full sm:w-36 rounded-xl border border-blue-500/30 bg-[#09142b] px-3 py-2 text-xs text-cyan-200 placeholder:text-slate-500 outline-none"
                />
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Write a comment or note…"
                  className="flex-1 rounded-xl border border-blue-500/30 bg-[#09142b] px-3 py-2 text-xs text-white placeholder:text-slate-400 outline-none focus:border-cyan-400"
                />
                <button
                  type="submit"
                  disabled={sending || !newMessage.trim()}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 px-4 py-2 text-xs font-semibold text-white transition disabled:opacity-40 cursor-pointer shrink-0"
                >
                  {sending ? <Loader2 className="size-3.5 animate-spin" /> : <Send className="size-3.5" />}
                  <span>Send</span>
                </button>
              </form>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
