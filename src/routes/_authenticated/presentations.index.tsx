import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  FileText,
  FolderOpen,
  FolderUp,
  Image as ImageIcon,
  Loader2,
  Plus,
  Share2,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  deletePresentation,
  generatePresentation,
  listPresentations,
} from "@/lib/presentations.functions";
import {
  getCurrentUserEmail,
  loadAllPresentations,
  saveAllPresentations,
  type PresentationDeckItem,
} from "@/lib/presentations-store";
import { SharePresentationModal } from "@/components/share-presentation-modal";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/presentations/")({
  component: PresentationsHomePage,
});

type UploadedImageAttachment = {
  id: string;
  name: string;
  dataUrl: string;
};

type UploadedTextAttachment = {
  id: string;
  name: string;
  content: string;
};

const SLIDE_COUNTS = [4, 5, 6, 8, 10] as const;

const TEXT_EXTENSIONS = new Set([
  "txt",
  "md",
  "markdown",
  "csv",
  "json",
  "ts",
  "tsx",
  "js",
  "jsx",
  "py",
  "html",
  "css",
  "yml",
  "yaml",
  "xml",
  "sql",
  "env",
  "log",
  "rtf",
]);

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
    reader.readAsDataURL(file);
  });
}

async function readTextLikeFile(file: File): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase() || "";
  if (TEXT_EXTENSIONS.has(ext) || file.type.startsWith("text/") || file.type.includes("json")) {
    const text = await file.text();
    return text.slice(0, 24_000);
  }
  // Best-effort readable extraction for lightweight docs
  try {
    const buf = await file.slice(0, 80_000).arrayBuffer();
    const decoded = new TextDecoder("utf-8", { fatal: false }).decode(buf);
    const printable = decoded.replace(/[^\x20-\x7E\n\r\t]/g, " ").replace(/\s+/g, " ").trim();
    if (printable.length > 40) return printable.slice(0, 12_000);
  } catch {
    // ignore binary read errors
  }
  return `Attached file: ${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)`;
}

function PresentationsHomePage() {
  const navigate = useNavigate();

  const [prompt, setPrompt] = useState("");
  const [slideCount, setSlideCount] = useState<number>(6);
  const [generating, setGenerating] = useState(false);
  const [statusLabel, setStatusLabel] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Clean '+' attachment state (folders, files, images)
  const [attachMenuOpen, setAttachMenuOpen] = useState(false);
  const [uploadedImages, setUploadedImages] = useState<UploadedImageAttachment[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedTextAttachment[]>([]);

  // Discrete Saved Decks Drawer
  const [decksOpen, setDecksOpen] = useState(false);
  const [decks, setDecks] = useState<PresentationDeckItem[]>([]);
  const [sharingDeck, setSharingDeck] = useState<PresentationDeckItem | null>(null);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const menuWrapperRef = useRef<HTMLDivElement>(null);

  const currentUserEmail = useMemo(() => getCurrentUserEmail(), []);

  useEffect(() => {
    const refreshDecks = async () => {
      const localList = loadAllPresentations();
      try {
        const remote = await listPresentations();
        if (Array.isArray(remote) && remote.length > 0) {
          const merged = [...localList];
          for (const r of remote) {
            if (!merged.some((d) => d.id === r.id)) {
              merged.push({
                id: r.id,
                title: r.title,
                topic: r.topic || r.title,
                ownerEmail: currentUserEmail,
                sharedWith: [],
                slides: Array.isArray(r.slides) ? (r.slides as PresentationDeckItem["slides"]) : [],
                slideCount: r.slideCount || (Array.isArray(r.slides) ? r.slides.length : 0),
                cover: r.cover || null,
                templateId: r.template_id || undefined,
                updated_at: r.updated_at || new Date().toISOString(),
                video_url: r.video_url || null,
              });
            }
          }
          setDecks(
            merged.sort(
              (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
            ),
          );
          return;
        }
      } catch {
        // use local fallback
      }
      setDecks(localList);
    };
    void refreshDecks();
  }, [currentUserEmail]);

  useEffect(() => {
    const onOutsideClick = (e: MouseEvent) => {
      if (menuWrapperRef.current && !menuWrapperRef.current.contains(e.target as Node)) {
        setAttachMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutsideClick);
    return () => document.removeEventListener("mousedown", onOutsideClick);
  }, []);

  const handleIncomingFiles = async (fileList: FileList | File[] | null) => {
    if (!fileList) return;
    const arr = Array.from(fileList);
    if (arr.length === 0) return;

    const newImages: UploadedImageAttachment[] = [];
    const newFiles: UploadedTextAttachment[] = [];

    for (const file of arr) {
      const displayName = (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name;
      if (displayName.includes("node_modules/") || displayName.includes(".git/")) continue;

      if (file.type.startsWith("image/")) {
        if (uploadedImages.length + newImages.length >= 10) continue;
        try {
          const dataUrl = await readFileAsDataUrl(file);
          if (dataUrl) {
            newImages.push({
              id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              name: displayName,
              dataUrl,
            });
          }
        } catch {
          // ignore unreadable image
        }
      } else {
        if (uploadedFiles.length + newFiles.length >= 20) continue;
        try {
          const content = await readTextLikeFile(file);
          newFiles.push({
            id: `file-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            name: displayName,
            content,
          });
        } catch {
          // ignore unreadable file
        }
      }
    }

    if (newImages.length > 0) setUploadedImages((prev) => [...prev, ...newImages].slice(0, 10));
    if (newFiles.length > 0) setUploadedFiles((prev) => [...prev, ...newFiles].slice(0, 20));
    setAttachMenuOpen(false);
  };

  const handleGenerate = async () => {
    const cleanPrompt = prompt.trim();
    if (!cleanPrompt && uploadedFiles.length === 0 && uploadedImages.length === 0) {
      setErrorMsg("Enter a topic or attach files/images first.");
      return;
    }

    setErrorMsg(null);
    setGenerating(true);
    setStatusLabel("Designing narrative & visuals...");

    const effectiveTopic =
      cleanPrompt ||
      (uploadedFiles.length > 0
        ? `Presentation synthesized from ${uploadedFiles.map((f) => f.name).slice(0, 3).join(", ")}`
        : "Visual Storytelling Presentation");

    try {
      const result = await generatePresentation({
        data: {
          topic: effectiveTopic,
          slideCount,
          includeImages: true,
          uploadedFiles: uploadedFiles.map((f) => ({ name: f.name, content: f.content })),
          uploadedImages: uploadedImages.map((img) => ({ name: img.name, dataUrl: img.dataUrl })),
        },
      });

      const createdDeck: PresentationDeckItem = {
        id: result.id,
        title: result.title || effectiveTopic,
        topic: effectiveTopic,
        ownerEmail: currentUserEmail,
        sharedWith: [],
        slides: (result.slides || []) as PresentationDeckItem["slides"],
        slideCount: result.slides?.length || slideCount,
        cover: result.slides?.[0]?.image_url || null,
        templateId: result.templateId,
        updated_at: new Date().toISOString(),
      };

      const nextList = [createdDeck, ...loadAllPresentations().filter((d) => d.id !== createdDeck.id)];
      saveAllPresentations(nextList);

      navigate({ to: "/presentations/$id", params: { id: result.id } });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not generate presentation. Please try again.");
      setGenerating(false);
      setStatusLabel("");
    }
  };

  const handleDeleteDeck = async (id: string) => {
    const filtered = decks.filter((d) => d.id !== id);
    setDecks(filtered);
    saveAllPresentations(filtered);
    try {
      await deletePresentation({ data: { id } });
    } catch {
      // ignore remote delete failure
    }
  };

  const totalAttachments = uploadedImages.length + uploadedFiles.length;

  return (
    <div className="relative flex min-h-screen w-full flex-col bg-[#080a0f] text-slate-100">
      {/* Subtle atmospheric studio wash */}
      <div
        className="pointer-events-none fixed inset-0 opacity-75"
        style={{
          background:
            "radial-gradient(ellipse 75% 45% at 50% 0%, rgba(37, 99, 235, 0.14), transparent 70%)",
        }}
      />

      {/* Minimal Top Bar */}
      <header className="relative z-20 flex items-center justify-between px-4 sm:px-8 py-4 border-b border-white/[0.06]">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to="/chat"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/[0.08] hover:text-white transition whitespace-nowrap"
          >
            <ArrowLeft className="size-3.5" />
            <span>Back</span>
          </Link>
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-blue-600/20 border border-blue-500/30 text-blue-400">
              <Sparkles className="size-3.5" />
            </div>
            <span className="text-sm font-semibold tracking-tight text-white truncate">
              MyGen
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setDecksOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/[0.08] transition whitespace-nowrap cursor-pointer"
        >
          <FolderOpen className="size-3.5 text-slate-400" />
          <span>My Decks ({decks.length})</span>
        </button>
      </header>

      {/* Main Prompt-First Studio Canvas */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-2xl space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
              What would you like to present?
            </h1>
            <p className="text-sm text-slate-400">
              Describe your presentation or attach folders, documents, and images.
            </p>
          </div>

          {/* Prompt Composer Box with integrated '+' Upload Button */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              void handleIncomingFiles(e.dataTransfer.files);
            }}
            className="relative rounded-2xl border border-white/[0.1] bg-[#10131c] shadow-2xl shadow-black/50 focus-within:border-blue-500/50 transition"
          >
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && !generating) {
                  e.preventDefault();
                  void handleGenerate();
                }
              }}
              onPaste={(e) => {
                const files = e.clipboardData?.files;
                if (files && files.length > 0) {
                  void handleIncomingFiles(files);
                }
              }}
              rows={4}
              disabled={generating}
              placeholder="e.g. Series A pitch deck for our autonomous solar grid platform, or upload project files and ask MyGen to turn them into slides..."
              className="w-full resize-none bg-transparent px-5 pt-5 pb-3 text-[15px] leading-relaxed text-white placeholder:text-slate-500 outline-none disabled:opacity-60"
            />

            {/* Attached Files & Images Preview Strip inside Composer */}
            {totalAttachments > 0 && (
              <div className="flex flex-wrap items-center gap-2 px-4 pb-3">
                {uploadedImages.map((img) => (
                  <div
                    key={img.id}
                    className="group relative flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] pl-1.5 pr-2 py-1"
                  >
                    <img
                      src={img.dataUrl}
                      alt={img.name}
                      referrerPolicy="no-referrer"
                      className="size-6 rounded object-cover"
                    />
                    <span className="max-w-[120px] truncate text-[11px] text-slate-300">
                      {img.name}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setUploadedImages((prev) => prev.filter((item) => item.id !== img.id))
                      }
                      aria-label={`Remove ${img.name}`}
                      className="text-slate-400 hover:text-white cursor-pointer"
                    >
                      <X className="size-3" />
                    </button>
                  </div>
                ))}

                {uploadedFiles.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[11px] text-slate-300"
                  >
                    <FileText className="size-3.5 text-blue-400 shrink-0" />
                    <span className="max-w-[140px] truncate">{file.name}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setUploadedFiles((prev) => prev.filter((item) => item.id !== file.id))
                      }
                      aria-label={`Remove ${file.name}`}
                      className="text-slate-400 hover:text-white cursor-pointer"
                    >
                      <X className="size-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Composer Footer with '+' Upload Trigger */}
            <div className="flex items-center justify-between gap-3 border-t border-white/[0.06] px-4 py-2.5">
              <div ref={menuWrapperRef} className="relative flex items-center gap-2">
                <button
                  type="button"
                  disabled={generating}
                  onClick={() => setAttachMenuOpen((o) => !o)}
                  aria-label="Upload folders, images, or files"
                  className="inline-flex size-8 items-center justify-center rounded-lg border border-white/[0.1] bg-white/[0.04] text-slate-200 hover:bg-white/[0.1] hover:text-white transition cursor-pointer disabled:opacity-50"
                >
                  <Plus className="size-4" />
                </button>
                <span className="text-xs text-slate-500">
                  {totalAttachments > 0
                    ? `${totalAttachments} attached`
                    : "Upload images, files, or folders"}
                </span>

                {attachMenuOpen && (
                  <div className="absolute left-0 bottom-11 z-30 w-52 rounded-xl border border-white/10 bg-[#151926] p-1.5 shadow-2xl">
                    <button
                      type="button"
                      onClick={() => imageInputRef.current?.click()}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-200 hover:bg-white/[0.08] cursor-pointer"
                    >
                      <ImageIcon className="size-3.5 text-sky-400" />
                      <span>Upload Images</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-200 hover:bg-white/[0.08] cursor-pointer"
                    >
                      <FileText className="size-3.5 text-emerald-400" />
                      <span>Upload Documents / Files</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => folderInputRef.current?.click()}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-200 hover:bg-white/[0.08] cursor-pointer"
                    >
                      <FolderUp className="size-3.5 text-amber-400" />
                      <span>Upload Folder</span>
                    </button>
                  </div>
                )}

                {/* Hidden inputs */}
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    void handleIncomingFiles(e.target.files);
                    e.target.value = "";
                  }}
                />
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".txt,.md,.markdown,.csv,.json,.pdf,.ts,.tsx,.js,.jsx,.py,.html,.css,.yml,.yaml,.xml"
                  className="hidden"
                  onChange={(e) => {
                    void handleIncomingFiles(e.target.files);
                    e.target.value = "";
                  }}
                />
                <input
                  ref={folderInputRef}
                  type="file"
                  multiple
                  {...({ webkitdirectory: "", directory: "" } as Record<string, string>)}
                  className="hidden"
                  onChange={(e) => {
                    void handleIncomingFiles(e.target.files);
                    e.target.value = "";
                  }}
                />
              </div>

              <span className="hidden sm:inline text-[11px] font-mono text-slate-500">
                MyGen Canvas
              </span>
            </div>
          </div>

          {/* Slide Count Selector */}
          <div className="flex flex-col items-center gap-2.5">
            <span className="text-xs font-medium text-slate-400">Number of slides</span>
            <div className="inline-flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#10131c] p-1">
              {SLIDE_COUNTS.map((n) => (
                <button
                  key={n}
                  type="button"
                  disabled={generating}
                  onClick={() => setSlideCount(n)}
                  className={cn(
                    "min-w-[44px] rounded-lg px-3 py-1.5 text-xs font-semibold tabular-nums transition cursor-pointer",
                    slideCount === n
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-slate-400 hover:bg-white/[0.06] hover:text-white",
                  )}
                >
                  {n}
                </button>
              ))}
              <label className="flex items-center gap-1 pl-2 pr-2.5 text-xs text-slate-400 border-l border-white/[0.08]">
                <span>Custom</span>
                <input
                  type="number"
                  min={2}
                  max={15}
                  disabled={generating}
                  value={slideCount}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    if (!Number.isNaN(val)) {
                      setSlideCount(Math.max(2, Math.min(15, val)));
                    }
                  }}
                  className="w-11 rounded-md border border-white/10 bg-black/40 px-1.5 py-0.5 text-center text-xs font-semibold tabular-nums text-white outline-none focus:border-blue-500"
                />
              </label>
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-center text-xs text-red-200">
              {errorMsg}
            </div>
          )}

          {/* Generate Presentation CTA */}
          <div className="flex justify-center">
            <button
              type="button"
              disabled={generating}
              onClick={() => void handleGenerate()}
              className="inline-flex w-full sm:w-auto min-w-[240px] items-center justify-center gap-2.5 rounded-xl bg-blue-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 hover:bg-blue-500 active:scale-[0.99] disabled:opacity-60 transition cursor-pointer"
            >
              {generating ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  <span>{statusLabel || "Generating Presentation..."}</span>
                </>
              ) : (
                <>
                  <Sparkles className="size-4" />
                  <span>Generate Presentation</span>
                </>
              )}
            </button>
          </div>
        </div>
      </main>

      {/* Clean Slide-Over Drawer for Saved Presentations */}
      {decksOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm">
          <div className="flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#0d1018] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
              <h2 className="text-sm font-semibold text-white">
                Saved Presentations ({decks.length})
              </h2>
              <button
                type="button"
                onClick={() => setDecksOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-white cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
              {decks.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-500">
                  No saved presentations yet.
                </div>
              ) : (
                decks.map((deck) => (
                  <div
                    key={deck.id}
                    className="group flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#131724] p-3 hover:border-blue-500/40 transition"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setDecksOpen(false);
                        navigate({ to: "/presentations/$id", params: { id: deck.id } });
                      }}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left cursor-pointer"
                    >
                      <div className="size-12 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-black/40">
                        {deck.cover ? (
                          <img
                            src={deck.cover}
                            alt={deck.title}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-slate-600">
                            <Sparkles className="size-4" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-white group-hover:text-blue-300 transition">
                          {deck.title}
                        </p>
                        <p className="text-[11px] font-mono text-slate-400 tabular-nums">
                          {deck.slideCount || deck.slides?.length || 0} slides
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => setSharingDeck(deck)}
                        title="Share presentation"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-white/[0.08] hover:text-white cursor-pointer"
                      >
                        <Share2 className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteDeck(deck.id)}
                        title="Delete presentation"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-500/15 hover:text-red-300 cursor-pointer"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      <SharePresentationModal
        isOpen={Boolean(sharingDeck)}
        deck={sharingDeck}
        onClose={() => setSharingDeck(null)}
        onDeckUpdated={(updated) => {
          setDecks((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
        }}
      />
    </div>
  );
}
