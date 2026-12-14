import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowLeft,
  Folder,
  BookOpen,
  DollarSign,
  PenTool,
  Loader2,
} from "lucide-react";
import { createProject } from "@/lib/projects-store";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/projects/new")({
  component: NewProjectPage,
});

const SUGGESTIONS = [
  {
    label: "Homework",
    icon: BookOpen,
    category: "Homework" as const,
    color: "text-blue-400 border-blue-500/40 bg-blue-500/10",
    defaultTitle: "Math & Science Homework",
    instructions: "You are an expert tutor. Break down problem steps clearly, explain underlying formulas, and encourage critical thinking.",
  },
  {
    label: "Investing",
    icon: DollarSign,
    category: "Investing" as const,
    color: "text-emerald-400 border-emerald-500/40 bg-emerald-500/10",
    defaultTitle: "Investment Portfolio & Research",
    instructions: "Analyze financial concepts, market dynamics, and portfolio allocation strategies with balanced, data-driven reasoning.",
  },
  {
    label: "Writing",
    icon: PenTool,
    category: "Writing" as const,
    color: "text-purple-400 border-purple-500/40 bg-purple-500/10",
    defaultTitle: "Creative Story & Copywriting",
    instructions: "Act as an experienced editor and creative writer. Provide engaging narrative hooks, punchy structure, and refined prose.",
  },
];

function NewProjectPage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<"Homework" | "Investing" | "Writing" | "General">("General");
  const [instructions, setInstructions] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  function applySuggestion(s: (typeof SUGGESTIONS)[number]) {
    setTitle(s.defaultTitle);
    setCategory(s.category);
    setInstructions(s.instructions);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    setIsCreating(true);
    try {
      const proj = await createProject({
        title: title.trim(),
        category,
        instructions: instructions.trim(),
      });
      toast.success(`Project "${proj.title}" created!`);
      navigate({
        to: "/projects/$projectId",
        params: { projectId: proj.id },
      });
    } catch (err: any) {
      toast.error(err.message || "Failed to create project");
      setIsCreating(false);
    }
  }

  return (
    <div className="relative flex min-h-[100dvh] w-full flex-col bg-[#141414] text-neutral-100 font-sans overflow-x-hidden">
      {/* Top Header */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between px-4 bg-[#1b1b1b]/95 backdrop-blur-md border-b border-white/[0.08]">
        <button
          onClick={() => navigate({ to: "/projects" })}
          className="flex size-10 items-center justify-center rounded-full bg-[#242424] border border-white/[0.1] text-neutral-300 hover:text-white hover:bg-[#2a2a2a] transition active:scale-95 cursor-pointer"
          aria-label="Back"
        >
          <ArrowLeft className="size-5" />
        </button>

        <h1 className="text-base font-semibold text-white">New Project</h1>

        <div className="size-10" aria-hidden="true" />
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex flex-col justify-between px-4 py-6 max-w-xl mx-auto w-full">
        <form onSubmit={handleCreate} className="space-y-4">
          {/* Main Title Input Card */}
          <div className="flex items-center gap-3 rounded-2xl bg-[#1b1b1b] px-4 py-3.5 border border-white/[0.1] focus-within:border-white/30 transition shadow-sm">
            <Folder className="size-5 text-neutral-400 shrink-0" />
            <input
              type="text"
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="E.g. Party planning, E-commerce app, Machine Learning…"
              className="w-full bg-transparent text-sm text-white placeholder:text-neutral-500 outline-none"
            />
          </div>

          {/* Quick Suggestion Chips */}
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-1">
            {SUGGESTIONS.map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => applySuggestion(s)}
                className="flex shrink-0 items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#1b1b1b] hover:border-white/25 hover:bg-[#242424] px-3.5 py-1.5 text-xs font-medium text-neutral-300 hover:text-white transition active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <s.icon className="size-3.5 text-neutral-400" />
                <span>{s.label}</span>
              </button>
            ))}
          </div>

          {/* Context Explainer text */}
          <p className="text-xs text-neutral-400 leading-relaxed pt-2 px-1">
            Projects give MyGen shared context across chats and files, all in one place.
          </p>
        </form>

        {/* Bottom Create Button */}
        <div className="pt-8 pb-4">
          <button
            type="button"
            onClick={handleCreate}
            disabled={!title.trim() || isCreating}
            className={`flex w-full items-center justify-center gap-2 rounded-full py-3.5 px-6 text-sm font-semibold transition shadow-sm active:scale-95 cursor-pointer whitespace-nowrap ${
              title.trim()
                ? "bg-white hover:bg-neutral-200 text-neutral-950"
                : "bg-[#242424] border border-white/[0.08] text-neutral-500 cursor-not-allowed"
            }`}
          >
            {isCreating ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Creating...
              </>
            ) : (
              "Create Project"
            )}
          </button>
        </div>
      </main>
    </div>
  );
}
