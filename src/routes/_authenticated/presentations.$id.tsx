import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState, useMemo, useCallback } from "react";
import {
  getPresentation,
  updatePresentation,
  generateSlideImage,
  editSlideImage,
  enhanceSlidePrompt,
  illustrateDeck,
  chatWithSlideCopilot,
  type Slide,
} from "@/lib/presentations.functions";
import {
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Download,
  Share2,
  Play,
  Volume2,
  LayoutGrid,
  Type as TypeIcon,
  Image as ImageIcon,
  Shapes,
  Palette,
  Plus,
  Trash2,
  X,
  Loader2,
  Save,
  Copy,
  Sparkles,
  Wand2,
  Sliders,
  Upload,
  Eye,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Circle,
  Square,
  Triangle,
  Hexagon,
  Star,
  Heart,
  ArrowRight,
  Shield,
  Zap,
  Bookmark,
  Smile,
  Sun,
  Moon,
  Cloud,
  CheckCircle,
  Clock,
  Radio,
  Globe,
  Undo2,
  Redo2,
  Columns,
  ListOrdered,
  Quote,
  TrendingUp,
  Send,
  FileText,
  Pencil,
  Columns2,
  Calendar,
  Layers,
  Sparkle,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { compressImageToDataUrl } from "@/lib/image-compressor";
import {
  loadAllPresentations,
  saveAllPresentations,
  getCurrentUserEmail,
  loadAllPresentationAssets,
  savePresentationAsset,
  getPendingForwardedImage,
  clearPendingForwardedImage,
  type PresentationDeckItem,
} from "@/lib/presentations-store";
import { SharePresentationModal } from "@/components/share-presentation-modal";

export const Route = createFileRoute("/_authenticated/presentations/$id")({
  validateSearch: (search: Record<string, unknown>) => ({
    share: typeof search.share === "string" ? search.share : undefined,
    image: typeof search.image === "string" ? search.image : undefined,
    img: typeof search.img === "string" ? search.img : undefined,
    forwardedImage: typeof search.forwardedImage === "string" ? search.forwardedImage : undefined,
  }),
  component: DeckPage,
});

/** Presenton-Inspired Color & Style Themes */
const THEMES = [
  {
    id: "midnight",
    name: "Midnight Sapphire",
    bg: "linear-gradient(135deg, #070e20 0%, #0c1938 50%, #15224e 100%)",
    fg: "#ffffff",
    accent: "#60a5fa",
    cardBg: "rgba(12, 25, 56, 0.85)",
    border: "rgba(96, 165, 250, 0.25)",
  },
  {
    id: "teal",
    name: "Deep Teal",
    bg: "linear-gradient(135deg, #053b3b 0%, #0a4f4d 50%, #0d5c5a 100%)",
    fg: "#ffffff",
    accent: "#5eead4",
    cardBg: "rgba(10, 79, 77, 0.85)",
    border: "rgba(94, 234, 212, 0.25)",
  },
  {
    id: "royal",
    name: "Royal Purple",
    bg: "linear-gradient(135deg, #2e1065 0%, #3b0764 50%, #581c87 100%)",
    fg: "#ffffff",
    accent: "#d8b4fe",
    cardBg: "rgba(59, 7, 100, 0.85)",
    border: "rgba(216, 180, 254, 0.25)",
  },
  {
    id: "sunset",
    name: "Sunset Ember",
    bg: "linear-gradient(135deg, #451a03 0%, #78350f 50%, #b45309 100%)",
    fg: "#ffffff",
    accent: "#fde68a",
    cardBg: "rgba(120, 53, 15, 0.85)",
    border: "rgba(253, 230, 138, 0.25)",
  },
  {
    id: "forest",
    name: "Emerald Forest",
    bg: "linear-gradient(135deg, #062c1d 0%, #0e442d 50%, #166534 100%)",
    fg: "#ffffff",
    accent: "#86efac",
    cardBg: "rgba(14, 68, 45, 0.85)",
    border: "rgba(134, 239, 172, 0.25)",
  },
  {
    id: "crimson",
    name: "Crimson Velvet",
    bg: "linear-gradient(135deg, #4c0519 0%, #881337 50%, #9f1239 100%)",
    fg: "#ffffff",
    accent: "#fda4af",
    cardBg: "rgba(136, 19, 55, 0.85)",
    border: "rgba(253, 164, 175, 0.25)",
  },
  {
    id: "cyber",
    name: "Cyber Neon",
    bg: "linear-gradient(135deg, #09090b 0%, #18181b 50%, #27272a 100%)",
    fg: "#22c55e",
    accent: "#4ade80",
    cardBg: "rgba(24, 24, 27, 0.9)",
    border: "rgba(74, 222, 128, 0.3)",
  },
  {
    id: "slate",
    name: "Slate Minimal",
    bg: "linear-gradient(135deg, #1e293b 0%, #334155 50%, #475569 100%)",
    fg: "#ffffff",
    accent: "#cbd5e1",
    cardBg: "rgba(51, 65, 85, 0.85)",
    border: "rgba(203, 213, 225, 0.25)",
  },
  {
    id: "paper",
    name: "Clean Paper",
    bg: "linear-gradient(135deg, #ffffff 0%, #f8fafc 50%, #f1f5f9 100%)",
    fg: "#0f172a",
    accent: "#0284c7",
    cardBg: "rgba(248, 250, 252, 0.95)",
    border: "rgba(2, 132, 199, 0.25)",
  },
] as const;

/** Presenton Slide Layout Templates for New Slides */
const PRESENTON_SLIDE_TEMPLATES = [
  {
    id: "hero",
    name: "Cover & Title",
    desc: "Bold centered headline with subtitle and badge",
    icon: Sparkle,
    initial: {
      title: "Executive Strategic Overview",
      subtitle: "Accelerating Growth & Next-Gen Innovation",
      bullets: ["Q1 Blueprint & Strategic Vision", "Key Deliverables & Action Items"],
      slide_layout: "hero" as const,
    },
  },
  {
    id: "split",
    name: "Two-Column Split",
    desc: "Structured bullet points on left, featured media on right",
    icon: Columns2,
    initial: {
      title: "Core Architecture & Capabilities",
      bullets: [
        "**Scalable Foundation**: Modular, high-throughput backend services",
        "**Intuitive Interface**: Seamless user experience and accessibility",
        "**Real-time Synchronization**: Persistent state across all client nodes",
      ],
      slide_layout: "split" as const,
    },
  },
  {
    id: "cards",
    name: "Three-Card Grid",
    desc: "3 distinctive glass cards highlight core value pillars",
    icon: LayoutGrid,
    initial: {
      title: "Three Pillars of Innovation",
      bullets: [
        "**Speed to Market**: 10x faster execution cycles with automated delivery",
        "**Enterprise Security**: Military-grade encryption and access controls",
        "**Actionable Insights**: AI-powered telemetry and predictive analytics",
      ],
      slide_layout: "cards" as const,
    },
  },
  {
    id: "timeline",
    name: "Timeline & Roadmap",
    desc: "Chronological milestone sequence with date badges",
    icon: Calendar,
    initial: {
      title: "Strategic Rollout Roadmap",
      bullets: [
        "**Phase 1: Architecture**: Foundation design and core API deployment",
        "**Phase 2: Beta Launch**: Closed pilot with early adopters",
        "**Phase 3: Global Scale**: Full production rollout with enterprise SLA",
      ],
      timeline_steps: [
        { date: "Q1 2026", label: "Architecture", text: "Foundation setup & protocol verification" },
        { date: "Q2 2026", label: "Beta Pilot", text: "Targeted customer rollout & testing" },
        { date: "Q3 2026", label: "Enterprise Scale", text: "Full commercial availability & SLA" },
      ],
      slide_layout: "timeline" as const,
    },
  },
  {
    id: "stats",
    name: "Metrics & Big Number",
    desc: "Massive stat callout for KPI impact and growth benchmarks",
    icon: TrendingUp,
    initial: {
      title: "Measurable Business Impact",
      stat_number: "94.8%",
      stat_label: "Efficiency & Speed Increase",
      bullets: [
        "**Reduced Operational Overhead**: Streamlined automated pipelines",
        "**Customer Retention**: Record-high Net Promoter Scores across cohorts",
      ],
      slide_layout: "stats" as const,
    },
  },
  {
    id: "comparison",
    name: "Comparison Matrix",
    desc: "Side-by-side comparative table (Current vs Future)",
    icon: Columns,
    initial: {
      title: "Market Approach Comparison",
      bullets: ["Comparing legacy workflow with next-generation automated suite"],
      comparison_columns: [
        {
          title: "Legacy Alternative",
          points: ["Manual file uploads & static edits", "Fragmented disconnected tooling", "Delayed turnarounds"],
        },
        {
          title: "My AI Studio Platform",
          points: ["Automated real-time AI generation", "Interactive 16:9 visual canvas", "Instant native PPTX/PDF export"],
          accent: "#38bdf8",
        },
      ],
      slide_layout: "comparison" as const,
    },
  },
  {
    id: "quote",
    name: "Quote & Testimonial",
    desc: "Prominent quote statement with author credential",
    icon: Quote,
    initial: {
      title: "Leadership Voice",
      bullets: [
        "“The convergence of automated design systems with real-time intelligence changes how modern organizations communicate ideas.”",
      ],
      quote_author: "Executive Advisory Council",
      quote_role: "Global Innovation Summit",
      slide_layout: "quote" as const,
    },
  },
  {
    id: "standard",
    name: "Standard Classic",
    desc: "Universal presentation slide with title, bullets, and media",
    icon: FileText,
    initial: {
      title: "Key Takeaways & Strategic Next Steps",
      bullets: [
        "Align cross-functional leads around Q1 milestone deliverables",
        "Establish unified KPI tracking across core service modules",
        "Finalize integration roadmap with technical partners",
      ],
      slide_layout: "standard" as const,
    },
  },
];

const SHAPE_CATEGORIES = [
  {
    name: "Geometric",
    shapes: [
      { name: "Circle", icon: Circle },
      { name: "Square", icon: Square },
      { name: "Triangle", icon: Triangle },
      { name: "Hexagon", icon: Hexagon },
      { name: "Star", icon: Star },
      { name: "Heart", icon: Heart },
    ],
  },
  {
    name: "Badges & UI",
    shapes: [
      { name: "Arrow", icon: ArrowRight },
      { name: "Shield", icon: Shield },
      { name: "Zap", icon: Zap },
      { name: "Bookmark", icon: Bookmark },
      { name: "Check", icon: CheckCircle },
      { name: "Clock", icon: Clock },
    ],
  },
  {
    name: "Status & Nature",
    shapes: [
      { name: "Sun", icon: Sun },
      { name: "Moon", icon: Moon },
      { name: "Cloud", icon: Cloud },
      { name: "Radio", icon: Radio },
      { name: "Globe", icon: Globe },
      { name: "Smile", icon: Smile },
    ],
  },
];

type ToolType = "slides" | "text" | "image" | "voice" | "shapes" | "theme" | null;

function DeckPage() {
  const { id } = Route.useParams();
  const search = Route.useSearch();
  const qc = useQueryClient();

  const getFn = useServerFn(getPresentation);
  const updFn = useServerFn(updatePresentation);
  const imgFn = useServerFn(generateSlideImage);
  const editImgFn = useServerFn(editSlideImage);
  const enhanceImgFn = useServerFn(enhanceSlidePrompt);
  const copilotFn = useServerFn(chatWithSlideCopilot);

  // Load from local store
  const allLocalDecks = useMemo(() => loadAllPresentations(), []);
  const localTarget = allLocalDecks.find((d) => d.id === id);

  const { data: serverData } = useQuery({
    queryKey: ["presentation", id],
    queryFn: () => getFn({ data: { id } }),
    initialData: localTarget ? { id: localTarget.id, title: localTarget.title, slides: localTarget.slides } : undefined,
  });

  const [currentDeck, setCurrentDeck] = useState<PresentationDeckItem | null>(() => {
    return localTarget || (serverData ? {
      id: serverData.id,
      title: serverData.title,
      slides: serverData.slides,
      sharedWith: [],
      updated_at: new Date().toISOString(),
    } : null);
  });

  const [slides, setSlides] = useState<Slide[]>(() => {
    return (localTarget?.slides || serverData?.slides || [
      {
        title: "Executive Strategic Overview",
        subtitle: "Accelerating Innovation",
        bullets: ["Add key strategy point or research finding"],
        slide_layout: "hero",
      },
    ]) as Slide[];
  });

  const [title, setTitle] = useState(() => localTarget?.title || serverData?.title || "Presentation Deck");
  const [currentIdx, setCurrentIdx] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [present, setPresent] = useState(false);
  const [theme, setTheme] = useState<(typeof THEMES)[number]>(THEMES[0]);
  const [zoomLevel, setZoomLevel] = useState<"fit" | "100" | "75">("fit");
  const [textAlign, setTextAlign] = useState<"left" | "center" | "right">("left");
  const [isNewSlideOpen, setIsNewSlideOpen] = useState(false);
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);
  const [inspectorTab, setInspectorTab] = useState<"content" | "media">("content");
  const [sidebarWidth, setSidebarWidth] = useState<number>(264);
  const [isResizingSidebar, setIsResizingSidebar] = useState(false);
  const [copilotInput, setCopilotInput] = useState("");
  const [isCopilotThinking, setIsCopilotThinking] = useState(false);
  const [copilotMessages, setCopilotMessages] = useState<Array<{ role: "user" | "assistant"; text: string }>>([
    {
      role: "assistant",
      text: "I'm your AI Slide Copilot. Ask me to rephrase bullets, build a timeline roadmap, generate visuals, format metrics, or polish slide layouts.",
    },
  ]);

  // Undo / Redo History Stack
  const [history, setHistory] = useState<Slide[][]>([slides]);
  const [historyIdx, setHistoryIdx] = useState(0);

  // Presenter voice narration
  const [speaking, setSpeaking] = useState(false);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  const [isThemeMenuOpen, setIsThemeMenuOpen] = useState(false);

  // AI Visual Generator / Editor Modal inside Canvas
  const [isAiImageModalOpen, setIsAiImageModalOpen] = useState(false);
  const [aiImageMode, setAiImageMode] = useState<"generate" | "edit">("generate");
  const [aiImagePrompt, setAiImagePrompt] = useState("");
  const [aiImageStyle, setAiImageStyle] = useState("photorealistic");
  const [isGeneratingAiImage, setIsGeneratingAiImage] = useState(false);
  const [isEnhancingPrompt, setIsEnhancingPrompt] = useState(false);
  const [inlineEditImgPrompt, setInlineEditImgPrompt] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const copilotScrollRef = useRef<HTMLDivElement>(null);

  const isViewOnly = Boolean(search.share === "view");
  const slide = slides[currentIdx] || slides[0] || { title: "", bullets: [] };

  // Smooth drag-resize for left slide sidebar
  useEffect(() => {
    if (!isResizingSidebar) return;
    const handlePointerMove = (e: PointerEvent) => {
      const next = Math.min(440, Math.max(210, e.clientX));
      setSidebarWidth(next);
    };
    const handlePointerUp = () => setIsResizingSidebar(false);
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, [isResizingSidebar]);

  // Sync state into undo history
  const pushHistory = useCallback((nextSlides: Slide[]) => {
    setHistory((prev) => {
      const sliced = prev.slice(0, historyIdx + 1);
      return [...sliced, nextSlides];
    });
    setHistoryIdx((prev) => prev + 1);
  }, [historyIdx]);

  const handleUndo = useCallback(() => {
    if (historyIdx > 0) {
      const prevIdx = historyIdx - 1;
      setHistoryIdx(prevIdx);
      setSlides(history[prevIdx]);
      setDirty(true);
      toast.info("Undo: Reverted slide change");
    }
  }, [history, historyIdx]);

  const handleRedo = useCallback(() => {
    if (historyIdx < history.length - 1) {
      const nextIdx = historyIdx + 1;
      setHistoryIdx(nextIdx);
      setSlides(history[nextIdx]);
      setDirty(true);
      toast.info("Redo: Restored slide change");
    }
  }, [history, historyIdx]);

  // Keyboard shortcut listeners (Undo: Ctrl+Z, Redo: Ctrl+Y / Shift+Ctrl+Z, Esc: exit modal)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "z") {
        if (e.shiftKey) {
          e.preventDefault();
          handleRedo();
        } else {
          e.preventDefault();
          handleUndo();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key === "y") {
        e.preventDefault();
        handleRedo();
      } else if (e.key === "Escape") {
        if (present) setPresent(false);
        setIsNewSlideOpen(false);
        setIsExportMenuOpen(false);
        setIsThemeMenuOpen(false);
        setIsAiImageModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleUndo, handleRedo, present]);

  // Auto-scroll copilot messages
  useEffect(() => {
    if (copilotScrollRef.current) {
      copilotScrollRef.current.scrollTop = copilotScrollRef.current.scrollHeight;
    }
  }, [copilotMessages, isCopilotOpen]);

  // Update slide helper
  function updateCurrentSlide(patch: Partial<Slide>) {
    if (isViewOnly) return;
    const next = [...slides];
    next[currentIdx] = { ...next[currentIdx], ...patch };
    setSlides(next);
    pushHistory(next);
    setDirty(true);
  }

  // Slide Management
  function addSlideWithTemplate(template: (typeof PRESENTON_SLIDE_TEMPLATES)[number]) {
    const newSlide: Slide = {
      ...template.initial,
      notes: `Speaker notes for ${template.initial.title}`,
    };
    const next = [...slides];
    next.splice(currentIdx + 1, 0, newSlide);
    setSlides(next);
    pushHistory(next);
    setCurrentIdx(currentIdx + 1);
    setDirty(true);
    setIsNewSlideOpen(false);
    toast.success(`Added new "${template.name}" slide!`);
  }

  function duplicateSlide(idx = currentIdx) {
    const target = slides[idx];
    if (!target) return;
    const clone = JSON.parse(JSON.stringify(target));
    clone.title = `${clone.title || "Slide"} (Copy)`;
    const next = [...slides];
    next.splice(idx + 1, 0, clone);
    setSlides(next);
    pushHistory(next);
    setCurrentIdx(idx + 1);
    setDirty(true);
    toast.success("Duplicated slide!");
  }

  function removeSlide(idx = currentIdx) {
    if (slides.length <= 1) {
      toast.error("Presentations must have at least one slide.");
      return;
    }
    const next = slides.filter((_, i) => i !== idx);
    setSlides(next);
    pushHistory(next);
    setCurrentIdx(Math.max(0, idx - 1));
    setDirty(true);
    toast.success("Slide deleted.");
  }

  function moveSlide(idx: number, direction: "up" | "down") {
    if ((direction === "up" && idx === 0) || (direction === "down" && idx === slides.length - 1)) {
      return;
    }
    const targetIdx = direction === "up" ? idx - 1 : idx + 1;
    const next = [...slides];
    const temp = next[idx];
    next[idx] = next[targetIdx];
    next[targetIdx] = temp;
    setSlides(next);
    pushHistory(next);
    setCurrentIdx(targetIdx);
    setDirty(true);
  }

  // Save Deck to local & server
  const saveMut = useMutation({
    mutationFn: async () => {
      setIsSaving(true);
      await updFn({
        data: {
          id,
          title,
          slides,
        },
      });

      // Save locally using fresh snapshot so prior edits are never lost
      const freshLocal = loadAllPresentations();
      const updatedItem: PresentationDeckItem = {
        id,
        title,
        slides,
        topic: currentDeck?.topic || title,
        sharedWith: currentDeck?.sharedWith || [],
        updated_at: new Date().toISOString(),
      };
      saveAllPresentations([updatedItem, ...freshLocal.filter((d) => d.id !== id)]);
      setCurrentDeck(updatedItem);
      return updatedItem;
    },
    onSuccess: () => {
      setDirty(false);
      setIsSaving(false);
      qc.invalidateQueries({ queryKey: ["presentation", id] });
      qc.invalidateQueries({ queryKey: ["presentations"] });
      toast.success("All presentation changes saved!");
    },
    onError: (err: any) => {
      setIsSaving(false);
      toast.error(err?.message || "Failed to save presentation changes");
    },
  });

  // Call Slide Copilot
  async function handleSendCopilotPrompt(customText?: string) {
    const textToSend = (customText ?? copilotInput).trim();
    if (!textToSend || isCopilotThinking) return;

    setCopilotMessages((prev) => [...prev, { role: "user", text: textToSend }]);
    setCopilotInput("");
    setIsCopilotThinking(true);

    try {
      const res = await copilotFn({
        data: {
          deckId: id,
          slideIndex: currentIdx,
          userPrompt: textToSend,
          currentSlide: slide,
          deckTitle: title,
        },
      });

      if (res.success && res.updatedSlide) {
        const next = [...slides];
        next[currentIdx] = {
          ...next[currentIdx],
          ...res.updatedSlide,
        };
        setSlides(next);
        pushHistory(next);
        setDirty(true);
        setCopilotMessages((prev) => [
          ...prev,
          { role: "assistant", text: res.message || "Slide updated with your instructions!" },
        ]);
        toast.success("Applied AI changes to current slide!");
      } else {
        setCopilotMessages((prev) => [
          ...prev,
          { role: "assistant", text: res.message || "Could not apply changes. Please try a different instruction." },
        ]);
      }
    } catch (e: any) {
      setCopilotMessages((prev) => [
        ...prev,
        { role: "assistant", text: "Encountered an issue communicating with AI. Please try again." },
      ]);
    } finally {
      setIsCopilotThinking(false);
    }
  }

  // AI Image Generator & Image Editor for current slide
  async function handleGenerateAiImage(overridePrompt?: string) {
    const promptToRun = (overridePrompt ?? aiImagePrompt).trim();
    if (!promptToRun || isGeneratingAiImage) return;
    setIsGeneratingAiImage(true);
    try {
      if (aiImageMode === "edit" && slide.image_url) {
        const res = await editImgFn({
          data: {
            id,
            slideIndex: currentIdx,
            currentImageUrl: slide.image_url,
            editPrompt: promptToRun,
            style: aiImageStyle,
          },
        });
        if (res?.image_url) {
          updateCurrentSlide({ image_url: res.image_url });
          setIsAiImageModalOpen(false);
          setAiImagePrompt("");
          setInlineEditImgPrompt("");
          toast.success("Slide image edited with AI!");
        }
      } else {
        const res = await imgFn({
          data: {
            id,
            slideIndex: currentIdx,
            prompt: promptToRun,
            style: aiImageStyle,
            aspectRatio: "16:9",
          },
        });
        if (res?.image_url) {
          updateCurrentSlide({
            image_url: res.image_url,
            image_size: "medium",
            image_scale: 80,
            image_align: "center",
            image_fit: "cover",
          });
          setIsAiImageModalOpen(false);
          setAiImagePrompt("");
          toast.success("AI visual generated & placed onto slide!");
        }
      }
    } catch {
      toast.error("Failed to process AI visual. Please try again.");
    } finally {
      setIsGeneratingAiImage(false);
    }
  }

  async function handleEnhanceImagePrompt() {
    if (!aiImagePrompt.trim() || isEnhancingPrompt) return;
    setIsEnhancingPrompt(true);
    try {
      const res = await enhanceImgFn({
        data: { prompt: aiImagePrompt.trim(), style: aiImageStyle },
      });
      if (res?.enhancedPrompt) {
        setAiImagePrompt(res.enhancedPrompt);
        toast.success("Prompt enhanced for sharper visual quality!");
      }
    } catch {
      // ignore
    } finally {
      setIsEnhancingPrompt(false);
    }
  }

  // Handle image upload from disk
  async function handleUploadImage(file: File) {
    try {
      const compressed = await compressImageToDataUrl(file, 1280, 0.85);
      savePresentationAsset(compressed.dataUrl);
      updateCurrentSlide({
        image_url: compressed.dataUrl,
        image_size: "medium",
        image_scale: 75,
        image_align: "center",
      });
      toast.success("Image placed onto slide!");
    } catch {
      toast.error("Could not process uploaded image");
    }
  }

  // Download PPTX via pptxgenjs
  async function downloadPPT() {
    try {
      const { default: PptxGenJS } = await import("pptxgenjs");
      const pptx = new PptxGenJS();
      pptx.title = title;
      pptx.layout = "LAYOUT_16x9";

      slides.forEach((s, idx) => {
        const pSlide = pptx.addSlide();
        pSlide.background = { color: idx === 0 ? "070E20" : "0C1938" };

        // Title
        pSlide.addText(s.title || `Slide ${idx + 1}`, {
          x: 0.8,
          y: s.slide_layout === "hero" ? 2.0 : 0.6,
          w: 8.5,
          h: 1.0,
          fontSize: s.slide_layout === "hero" ? 34 : 26,
          bold: true,
          color: "FFFFFF",
          fontFace: "Calibri",
        });

        // Subtitle
        if (s.subtitle) {
          pSlide.addText(s.subtitle, {
            x: 0.8,
            y: 3.1,
            w: 8.5,
            h: 0.6,
            fontSize: 18,
            color: "60A5FA",
            fontFace: "Calibri",
          });
        }

        // Stat callout
        if (s.stat_number) {
          pSlide.addText(s.stat_number, {
            x: 0.8,
            y: 1.8,
            w: 4.0,
            h: 0.9,
            fontSize: 44,
            bold: true,
            color: "38BDF8",
          });
          if (s.stat_label) {
            pSlide.addText(s.stat_label, {
              x: 0.8,
              y: 2.7,
              w: 5.0,
              h: 0.5,
              fontSize: 14,
              bold: true,
              color: "E2E8F0",
            });
          }
        }

        // Bullets
        if (s.bullets && s.bullets.length > 0) {
          const bulletTexts = s.bullets.map((b) => ({
            text: b.replace(/\*\*/g, ""),
            options: { fontSize: 14, color: "E2E8F0", bullet: true },
          }));
          pSlide.addText(bulletTexts, {
            x: 0.8,
            y: s.stat_number ? 3.3 : s.slide_layout === "hero" ? 3.8 : 1.8,
            w: s.image_url ? 4.8 : 8.5,
            h: 3.5,
            valign: "top",
          });
        }

        // Image
        if (s.image_url && s.image_url.startsWith("http")) {
          try {
            pSlide.addImage({
              path: s.image_url,
              x: 5.8,
              y: 1.8,
              w: 3.5,
              h: 2.5,
            });
          } catch {
            // ignore remote image fetch issues
          }
        }
      });

      await pptx.writeFile({ fileName: `${title.replace(/[^\w]+/g, "-") || "presentation"}.pptx` });
      toast.success("PowerPoint presentation (.pptx) downloaded!");
    } catch (e: any) {
      toast.error("Export to PPTX failed: " + (e?.message || "Unknown error"));
    }
  }

  // Voice narration playback
  function speakSlide() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      toast.error("Speech narration not supported in this browser.");
      return;
    }
    window.speechSynthesis.cancel();
    const textToSpeak = slide.notes || `${slide.title}. ${(slide.bullets || []).join(". ")}`;
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.rate = 1.0;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
    toast.success("Playing AI Voice Narration...");
  }

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#060c1d] text-white font-sans select-none">
      {/* ============================================================== */}
      {/* 1. PRESENTON PRESENTATION HEADER */}
      {/* ============================================================== */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-blue-900/40 bg-[#081226]/95 px-3 sm:px-5 backdrop-blur-md z-30">
        {/* Left: Back button & Title with Saved Status */}
        <div className="flex items-center gap-3">
          <Link
            to="/presentations"
            className="flex items-center gap-2 rounded-xl border border-blue-500/30 bg-[#0c1938] px-2.5 py-1.5 text-xs font-semibold text-blue-200 hover:text-white hover:bg-blue-600/25 transition cursor-pointer"
            title="Back to Presentations Library"
          >
            <img src="/logo.png" alt="My AI Pro" className="size-5 shrink-0 object-cover rounded-md" />
            <ChevronLeft className="size-3.5" />
            <span className="hidden sm:inline">Decks</span>
          </Link>

          <div className="flex items-center gap-2">
            <input
              value={title}
              disabled={isViewOnly}
              onChange={(e) => {
                setTitle(e.target.value);
                setDirty(true);
              }}
              onBlur={() => {
                if (dirty) saveMut.mutate();
              }}
              placeholder="Presentation title..."
              className="max-w-[140px] sm:max-w-xs md:max-w-md truncate border-none bg-transparent font-serif text-sm sm:text-base font-bold text-white outline-none focus:ring-1 focus:ring-blue-400/50 rounded px-1.5 py-0.5 hover:bg-white/5 transition"
            />
            <Pencil className="size-3 text-blue-400/60 hidden sm:inline" />
          </div>

          {/* Status & Explicit Save Button */}
          <div className="hidden md:flex items-center gap-2 text-[11px] font-medium text-blue-300/80 border-l border-blue-500/20 pl-3">
            {isSaving ? (
              <>
                <Loader2 className="size-3 animate-spin text-blue-400" />
                <span>Saving...</span>
              </>
            ) : dirty ? (
              <button
                type="button"
                onClick={() => saveMut.mutate()}
                className="flex items-center gap-1.5 rounded-full bg-amber-500/20 border border-amber-400/40 px-2.5 py-0.5 text-[11px] font-bold text-amber-300 hover:bg-amber-500/30 transition cursor-pointer"
                title="Save all changes now"
              >
                <Save className="size-3" />
                <span>Save changes</span>
              </button>
            ) : (
              <span className="text-emerald-300/90">All changes saved</span>
            )}
          </div>
        </div>

        {/* Center / Right Controls: Undo/Redo, Edit Slide, Theme, Copilot, Present, Export */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Explicit Edit Slide Inspector Button */}
          {!isViewOnly && (
            <button
              type="button"
              onClick={() => {
                setIsInspectorOpen((v) => !v);
                if (isCopilotOpen) setIsCopilotOpen(false);
              }}
              className={cn(
                "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition cursor-pointer",
                isInspectorOpen
                  ? "bg-blue-600 text-white shadow-sm shadow-blue-500/30 ring-2 ring-blue-400/50"
                  : "border border-blue-500/40 bg-blue-600/15 text-blue-100 hover:bg-blue-600/30 hover:text-white",
              )}
              title="Open Slide & Image Editor Panel"
            >
              <Sliders className="size-3.5 text-cyan-300" />
              <span>Edit Slide</span>
            </button>
          )}

          {/* Undo & Redo */}
          {!isViewOnly && (
            <div className="hidden sm:flex items-center rounded-full border border-blue-500/30 bg-[#0c1938] p-0.5">
              <button
                type="button"
                onClick={handleUndo}
                disabled={historyIdx === 0}
                className="rounded-full p-1.5 text-blue-300 hover:text-white disabled:opacity-30 transition cursor-pointer"
                title="Undo (Ctrl+Z)"
              >
                <Undo2 className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={historyIdx >= history.length - 1}
                className="rounded-full p-1.5 text-blue-300 hover:text-white disabled:opacity-30 transition cursor-pointer"
                title="Redo (Ctrl+Y)"
              >
                <Redo2 className="size-3.5" />
              </button>
            </div>
          )}

          {/* Theme Selector Popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsThemeMenuOpen(!isThemeMenuOpen)}
              className="flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-[#0c1938] px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-blue-200 hover:text-white hover:bg-blue-600/20 transition cursor-pointer"
              title="Theme Palette"
            >
              <Palette className="size-3.5 text-blue-400" />
              <span className="hidden md:inline">{theme.name}</span>
            </button>

            {isThemeMenuOpen && (
              <div className="absolute right-0 top-full mt-2 w-64 rounded-2xl border border-blue-500/30 bg-[#0c1938] p-2 shadow-2xl z-50 animate-in fade-in zoom-in-95">
                <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-blue-300">
                  Select Theme Palette
                </div>
                <div className="space-y-1 mt-1 max-h-60 overflow-y-auto pr-1">
                  {THEMES.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        setTheme(t);
                        setIsThemeMenuOpen(false);
                        setDirty(true);
                      }}
                      className={cn(
                        "flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-xs transition cursor-pointer",
                        theme.id === t.id ? "bg-blue-600 text-white font-bold" : "text-blue-200 hover:bg-blue-600/20",
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <span className="size-3.5 rounded-full shadow-xs" style={{ background: t.accent }} />
                        <span>{t.name}</span>
                      </div>
                      <span className="size-4 rounded border border-white/20" style={{ background: t.bg }} />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* AI Slide Copilot Button */}
          <button
            type="button"
            onClick={() => {
              setIsCopilotOpen((v) => !v);
              if (isInspectorOpen) setIsInspectorOpen(false);
            }}
            className={cn(
              "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition shadow-sm cursor-pointer",
              isCopilotOpen
                ? "bg-gradient-to-r from-indigo-600 to-blue-600 text-white ring-2 ring-blue-400/50"
                : "bg-[#0c1938] border border-blue-500/40 text-blue-200 hover:text-white hover:bg-blue-600/20",
            )}
            title="Chat with AI Slide Copilot"
          >
            <Sparkles className="size-3.5 text-cyan-300" />
            <span className="hidden sm:inline">AI Copilot</span>
          </button>

          {/* Present Slideshow */}
          <button
            type="button"
            onClick={() => setPresent(true)}
            className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-3.5 sm:px-4 py-1.5 text-xs font-bold text-white shadow-md shadow-blue-500/30 hover:brightness-110 active:scale-95 transition cursor-pointer"
            title="Start Full-Screen Presentation"
          >
            <Play className="size-3.5 fill-current" />
            <span className="hidden sm:inline">Present</span>
          </button>

          {/* Export & Download Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsExportMenuOpen(!isExportMenuOpen)}
              className="flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-[#0c1938] px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-blue-200 hover:text-white hover:bg-blue-600/20 transition cursor-pointer"
              title="Export Deck"
            >
              <Download className="size-3.5" />
              <span className="hidden md:inline">Export</span>
            </button>

            {isExportMenuOpen && (
              <div className="absolute right-0 top-full mt-2 w-56 rounded-2xl border border-blue-500/30 bg-[#0c1938] p-1.5 shadow-2xl z-50 animate-in fade-in zoom-in-95">
                <button
                  type="button"
                  onClick={() => {
                    setIsExportMenuOpen(false);
                    downloadPPT();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-white hover:bg-blue-600/20 transition text-left cursor-pointer"
                >
                  <Download className="size-4 text-blue-400" />
                  <div>
                    <div className="font-semibold">Download PowerPoint</div>
                    <div className="text-[10px] text-blue-300/60">Editable native .pptx deck</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsExportMenuOpen(false);
                    window.print();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-white hover:bg-blue-600/20 transition text-left cursor-pointer"
                >
                  <FileText className="size-4 text-emerald-400" />
                  <div>
                    <div className="font-semibold">Print / Save as PDF</div>
                    <div className="text-[10px] text-blue-300/60">High quality printable document</div>
                  </div>
                </button>

                <div className="my-1 border-t border-blue-500/20" />

                <button
                  type="button"
                  onClick={() => {
                    setIsExportMenuOpen(false);
                    const jsonStr = JSON.stringify({ id, title, slides }, null, 2);
                    const blob = new Blob([jsonStr], { type: "application/json" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `${title.replace(/\s+/g, "_")}.json`;
                    a.click();
                    URL.revokeObjectURL(url);
                    toast.success("Presentation JSON exported!");
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-white hover:bg-blue-600/20 transition text-left cursor-pointer"
                >
                  <Share2 className="size-4 text-cyan-400" />
                  <div>
                    <div className="font-semibold">Export JSON Data</div>
                    <div className="text-[10px] text-blue-300/60">Raw presentation schema</div>
                  </div>
                </button>
              </div>
            )}
          </div>

          {/* Share Modal Trigger */}
          <button
            type="button"
            onClick={() => setIsShareModalOpen(true)}
            className="flex size-8 items-center justify-center rounded-full border border-blue-500/30 bg-[#0c1938] text-blue-200 hover:text-white hover:bg-blue-600/25 transition cursor-pointer"
            title="Share Presentation"
          >
            <Share2 className="size-3.5 text-blue-300" />
          </button>
        </div>
      </header>

      {/* ============================================================== */}
      {/* 2. BODY: LEFT SIDEPANEL + MAIN CANVAS + RIGHT COPILOT CHAT */}
      {/* ============================================================== */}
      <div className="flex flex-1 min-h-0 overflow-hidden relative">
        {/* ------------------------------------------------------------ */}
        {/* LEFT SIDEPANEL: Resizable, Scrollable Slide Thumbnails        */}
        {/* ------------------------------------------------------------ */}
        <aside
          style={{ width: `${sidebarWidth}px` }}
          className="shrink-0 border-r border-blue-900/40 bg-[#070e20]/95 flex flex-col justify-between overflow-hidden relative"
        >
          {/* Header + Width / Slide Size Adjuster Bar */}
          <div className="border-b border-blue-900/40 px-3 py-2.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-300 flex items-center gap-1.5">
                <LayoutGrid className="size-3.5 text-blue-400" />
                <span>Slides ({slides.length})</span>
              </span>

              {!isViewOnly && (
                <button
                  type="button"
                  onClick={() => setIsNewSlideOpen(true)}
                  className="flex items-center gap-1 rounded-lg bg-blue-600 px-2 py-1 text-[11px] font-bold text-white hover:bg-blue-500 transition cursor-pointer"
                  title="Add New Slide with Layout Template"
                >
                  <Plus className="size-3" />
                  <span>New</span>
                </button>
              )}
            </div>

            {/* Slide Sidebar Size & Increase Bar */}
            <div className="flex items-center gap-2 rounded-xl bg-[#0c1938] border border-blue-500/20 px-2.5 py-1.5">
              <span className="text-[10px] font-semibold text-blue-300/80 shrink-0">Size</span>
              <input
                type="range"
                min={210}
                max={440}
                step={4}
                value={sidebarWidth}
                onChange={(e) => setSidebarWidth(Number(e.target.value))}
                className="flex-1 h-1.5 accent-blue-500 cursor-pointer"
                title="Increase or decrease slide sidebar & preview size"
              />
              <span className="font-mono text-[10px] text-blue-200 tabular-nums shrink-0">{sidebarWidth}px</span>
            </div>
          </div>

          {/* Scrollable Thumbnail List (vertical + horizontal scrollbars enabled) */}
          <div className="flex-1 overflow-y-auto overflow-x-auto p-2.5 space-y-2.5 slide-sidebar-scroll">
            {slides.map((s, idx) => (
              <div
                key={idx}
                onClick={() => setCurrentIdx(idx)}
                className={cn(
                  "group relative rounded-xl border p-2 text-left transition-all cursor-pointer shadow-xs min-w-[180px]",
                  idx === currentIdx
                    ? "border-blue-400 ring-2 ring-blue-500/60 bg-[#0c1938] shadow-md shadow-blue-950"
                    : "border-blue-900/40 bg-[#060c18] hover:border-blue-500/40 hover:bg-[#0c1938]/40",
                )}
              >
                {/* 16:9 Mini Canvas Preview */}
                <div
                  className="relative aspect-video w-full rounded-lg overflow-hidden border border-white/10 p-2 flex flex-col justify-between"
                  style={{ background: theme.bg, color: theme.fg }}
                >
                  {s.image_url && (
                    <img
                      src={s.image_url}
                      alt=""
                      className="absolute inset-0 size-full object-cover opacity-30 pointer-events-none"
                    />
                  )}
                  <div className="relative z-10 font-bold truncate text-xs leading-tight">{s.title || "Slide"}</div>
                  {s.stat_number && (
                    <div className="relative z-10 text-sm font-black text-cyan-300 tabular-nums">{s.stat_number}</div>
                  )}
                  <div className="relative z-10 flex items-center justify-between text-[9px] text-white/75">
                    <span className="capitalize">{s.slide_layout || "standard"}</span>
                    <span>{(s.bullets || []).length} pts</span>
                  </div>
                </div>

                {/* Footer bar: slide number & quick buttons */}
                <div className="mt-1.5 flex items-center justify-between text-[11px]">
                  <span className="font-mono text-xs font-bold text-blue-400 tabular-nums">#{idx + 1}</span>

                  {!isViewOnly && (
                    <div className="flex items-center gap-0.5 opacity-80 group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setCurrentIdx(idx);
                          setIsInspectorOpen(true);
                        }}
                        className="p-1 text-cyan-300 hover:text-white cursor-pointer"
                        title="Edit this slide"
                      >
                        <Pencil className="size-3" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          moveSlide(idx, "up");
                        }}
                        disabled={idx === 0}
                        className="p-1 text-blue-300 hover:text-white disabled:opacity-20 cursor-pointer"
                        title="Move Up"
                      >
                        <ChevronUp className="size-3" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          moveSlide(idx, "down");
                        }}
                        disabled={idx === slides.length - 1}
                        className="p-1 text-blue-300 hover:text-white disabled:opacity-20 cursor-pointer"
                        title="Move Down"
                      >
                        <ChevronDown className="size-3" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          duplicateSlide(idx);
                        }}
                        className="p-1 text-blue-300 hover:text-white cursor-pointer"
                        title="Duplicate"
                      >
                        <Copy className="size-3" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeSlide(idx);
                        }}
                        className="p-1 text-red-400 hover:text-red-300 cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="size-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Bottom SidePanel Actions */}
          {!isViewOnly && (
            <div className="p-3 border-t border-blue-900/40 bg-[#060c18]">
              <button
                type="button"
                onClick={() => setIsNewSlideOpen(true)}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-dashed border-blue-500/40 bg-blue-500/10 py-2 text-xs font-bold text-blue-200 hover:text-white hover:bg-blue-600/20 transition cursor-pointer"
              >
                <Plus className="size-3.5" />
                <span>Add Slide Layout</span>
              </button>
            </div>
          )}

          {/* Drag-to-resize Bar along right edge of slide sidebar */}
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize slide panel"
            onPointerDown={() => setIsResizingSidebar(true)}
            className={cn(
              "absolute top-0 right-0 bottom-0 w-1.5 cursor-col-resize z-30 transition-colors",
              isResizingSidebar ? "bg-blue-400" : "hover:bg-blue-500/70 bg-transparent",
            )}
            title="Drag to resize slide sidebar"
          />
        </aside>

        {/* ------------------------------------------------------------ */}
        {/* CENTER STAGE: Canvas, Floating Action Bar & Slide Elements   */}
        {/* ------------------------------------------------------------ */}
        <main className="flex-1 flex flex-col min-w-0 overflow-y-auto bg-[#040814] p-3 sm:p-6 items-center justify-center relative">
          {/* Floating Action Bar (Docked above Slide Canvas) */}
          {!isViewOnly && (
            <div className="mb-3.5 flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-blue-500/30 bg-[#081226]/95 px-3 py-1.5 shadow-xl backdrop-blur-md z-20">
              {/* Open Full Edit Inspector */}
              <button
                type="button"
                onClick={() => {
                  setIsInspectorOpen(true);
                  setInspectorTab("content");
                  if (isCopilotOpen) setIsCopilotOpen(false);
                }}
                className="flex items-center gap-1 rounded-full bg-blue-600/25 border border-blue-400/40 px-2.5 py-1 text-xs font-bold text-white hover:bg-blue-600/40 transition cursor-pointer"
                title="Open Slide Content & Media Editor"
              >
                <Pencil className="size-3 text-cyan-300" />
                <span>Edit</span>
              </button>

              {/* Insert Text */}
              <button
                type="button"
                onClick={() => {
                  updateCurrentSlide({
                    bullets: [...(slide.bullets || []), "New strategic objective or takeaway point"],
                  });
                  toast.success("Added new bullet point to slide!");
                }}
                className="flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold text-blue-200 hover:bg-blue-600/20 hover:text-white transition cursor-pointer"
                title="Insert Bullet Point"
              >
                <TypeIcon className="size-3.5 text-blue-400" />
                <span>+ Text</span>
              </button>

              {/* Insert Image */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold text-blue-200 hover:bg-blue-600/20 hover:text-white transition cursor-pointer"
                title="Upload Image from Disk"
              >
                <Upload className="size-3.5 text-emerald-400" />
                <span>Upload Img</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleUploadImage(f);
                }}
              />

              {/* Generate or Edit AI Visual */}
              <button
                type="button"
                onClick={() => {
                  setAiImageMode(slide.image_url ? "edit" : "generate");
                  setAiImagePrompt(
                    slide.image_url
                      ? ""
                      : `${slide.title}. Clean atmospheric editorial presentation illustration, 16:9, no embedded text`,
                  );
                  setIsAiImageModalOpen(true);
                }}
                className="flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20 hover:text-white transition cursor-pointer"
                title={slide.image_url ? "Generate or Edit Slide Visual with AI" : "Generate Visual with AI"}
              >
                <Wand2 className="size-3.5 text-cyan-400" />
                <span>{slide.image_url ? "Edit/New Img" : "AI Visual"}</span>
              </button>

              <div className="h-4 w-px bg-blue-500/25 mx-1" />

              {/* Text Align Controls */}
              <div className="flex items-center gap-0.5">
                {(
                  [
                    { id: "left", icon: AlignLeft },
                    { id: "center", icon: AlignCenter },
                    { id: "right", icon: AlignRight },
                  ] as const
                ).map((a) => {
                  const Icon = a.icon;
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => setTextAlign(a.id)}
                      className={cn(
                        "rounded-full p-1 transition cursor-pointer",
                        textAlign === a.id ? "bg-blue-600 text-white" : "text-blue-300/70 hover:text-white",
                      )}
                      title={`Align ${a.id}`}
                    >
                      <Icon className="size-3" />
                    </button>
                  );
                })}
              </div>

              <div className="h-4 w-px bg-blue-500/25 mx-1" />

              {/* Layout Switcher Selector */}
              <div className="flex items-center gap-1 text-xs">
                <span className="text-[10px] font-semibold uppercase text-blue-300/70 mr-1">Layout:</span>
                {(["hero", "split", "cards", "timeline", "stats", "comparison", "quote", "standard"] as const).map(
                  (lay) => (
                    <button
                      key={lay}
                      type="button"
                      onClick={() => {
                        updateCurrentSlide({ slide_layout: lay });
                        toast.success(`Switched slide layout to ${lay}!`);
                      }}
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase transition cursor-pointer",
                        (slide.slide_layout === lay || (!slide.slide_layout && lay === "standard"))
                          ? "bg-blue-600 text-white shadow-xs"
                          : "text-blue-300/70 hover:bg-blue-600/15 hover:text-white",
                      )}
                    >
                      {lay}
                    </button>
                  ),
                )}
              </div>

              <div className="h-4 w-px bg-blue-500/25 mx-1" />

              {/* Voice narration preview */}
              <button
                type="button"
                onClick={speakSlide}
                className={cn(
                  "flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold transition cursor-pointer",
                  speaking ? "bg-emerald-600 text-white" : "text-emerald-300 hover:bg-emerald-600/20",
                )}
                title="Play Audio Narration"
              >
                <Volume2 className="size-3.5" />
                <span>{speaking ? "Speaking…" : "Narrate"}</span>
              </button>
            </div>
          )}

          {/* ---------------------------------------------------------- */}
          {/* 16:9 PRESENTATION SLIDE CANVAS (1280x720 Geometry)         */}
          {/* ---------------------------------------------------------- */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingOver(true);
            }}
            onDragLeave={() => setIsDraggingOver(false)}
            onDrop={async (e) => {
              e.preventDefault();
              setIsDraggingOver(false);
              const files = Array.from(e.dataTransfer.files);
              const imgFile = files.find((f) => f.type.startsWith("image/"));
              if (imgFile) handleUploadImage(imgFile);
            }}
            className={cn(
              "relative aspect-video w-full max-w-4xl rounded-3xl p-6 sm:p-10 shadow-2xl flex flex-col justify-between transition-all duration-200 border overflow-hidden",
              isDraggingOver ? "ring-4 ring-cyan-400 border-cyan-400" : "border-white/10",
            )}
            style={{
              background: theme.bg,
              color: theme.fg,
              textAlign,
            }}
          >
            {/* Drag & Drop Overlay */}
            {isDraggingOver && (
              <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-blue-950/85 backdrop-blur-xs text-white">
                <Upload className="size-10 text-cyan-400 animate-bounce mb-2" />
                <p className="text-sm font-bold">Drop image here to place onto this slide</p>
              </div>
            )}

            {/* Background subtle visual watermark if image exists in Hero layout */}
            {slide.slide_layout === "hero" && slide.image_url && (
              <img
                src={slide.image_url}
                alt=""
                className="absolute inset-0 size-full object-cover opacity-20 pointer-events-none"
              />
            )}

            {/* TOP HEADER OF SLIDE: Title & Subtitle Inline Editable */}
            <div className="relative z-10 space-y-2">
              <input
                value={slide.title || ""}
                disabled={isViewOnly}
                onChange={(e) => updateCurrentSlide({ title: e.target.value })}
                placeholder="Slide Title..."
                className={cn(
                  "w-full border-none bg-transparent font-serif font-black outline-none focus:ring-1 focus:ring-blue-400/40 rounded px-1 transition",
                  slide.slide_layout === "hero" ? "text-3xl sm:text-5xl text-center" : "text-xl sm:text-3xl",
                )}
                style={{ color: theme.fg }}
              />

              {/* Subtitle */}
              {(slide.subtitle !== undefined || slide.slide_layout === "hero") && (
                <input
                  value={slide.subtitle || ""}
                  disabled={isViewOnly}
                  onChange={(e) => updateCurrentSlide({ subtitle: e.target.value })}
                  placeholder="Subtitle or strategic context..."
                  className={cn(
                    "w-full border-none bg-transparent font-sans text-sm sm:text-base outline-none focus:ring-1 focus:ring-blue-400/40 rounded px-1 text-blue-200/90",
                    slide.slide_layout === "hero" && "text-center",
                  )}
                />
              )}
            </div>

            {/* DYNAMIC CONTENT AREA BASED ON PRESENTON LAYOUT */}
            <div className="relative z-10 my-auto py-3">
              {/* Layout 1: STATS (Big KPI Counter) */}
              {slide.slide_layout === "stats" && (
                <div className="my-2 flex flex-col items-center justify-center text-center space-y-2">
                  <input
                    value={slide.stat_number || "85%"}
                    disabled={isViewOnly}
                    onChange={(e) => updateCurrentSlide({ stat_number: e.target.value })}
                    className="w-full text-center border-none bg-transparent font-sans text-5xl sm:text-7xl font-black text-cyan-300 outline-none focus:ring-1 focus:ring-cyan-400/40 rounded tracking-tight"
                  />
                  <input
                    value={slide.stat_label || "Growth & Operational Impact"}
                    disabled={isViewOnly}
                    onChange={(e) => updateCurrentSlide({ stat_label: e.target.value })}
                    className="w-full text-center border-none bg-transparent font-sans text-xs sm:text-sm font-bold uppercase tracking-wider text-white/90 outline-none focus:ring-1 focus:ring-blue-400/40 rounded"
                  />
                </div>
              )}

              {/* Layout 2: CARDS (Three-Pillar Glass Cards) */}
              {slide.slide_layout === "cards" ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(slide.bullets || []).slice(0, 3).map((bullet, bIdx) => (
                    <div
                      key={bIdx}
                      className="rounded-2xl p-4 shadow-lg backdrop-blur-md border border-white/15 space-y-2 flex flex-col justify-between"
                      style={{ background: theme.cardBg }}
                    >
                      <div className="size-7 rounded-xl bg-blue-500/20 flex items-center justify-center font-bold text-xs text-blue-300">
                        0{bIdx + 1}
                      </div>
                      <textarea
                        value={bullet}
                        disabled={isViewOnly}
                        rows={3}
                        onChange={(e) => {
                          const next = [...(slide.bullets || [])];
                          next[bIdx] = e.target.value;
                          updateCurrentSlide({ bullets: next });
                        }}
                        className="w-full resize-none border-none bg-transparent text-xs sm:text-sm leading-relaxed text-white outline-none focus:ring-1 focus:ring-blue-400/40 rounded"
                      />
                    </div>
                  ))}
                </div>
              ) : slide.slide_layout === "timeline" ? (
                /* Layout 3: TIMELINE / ROADMAP (Fully Inline Editable) */
                <div className="space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 relative">
                    {(slide.timeline_steps && slide.timeline_steps.length > 0
                      ? slide.timeline_steps
                      : [
                          { date: "Phase 1", label: "Kickoff", text: slide.bullets?.[0] || "Architecture & Discovery" },
                          { date: "Phase 2", label: "Delivery", text: slide.bullets?.[1] || "Core Implementation" },
                          { date: "Phase 3", label: "Scale", text: slide.bullets?.[2] || "Enterprise Deployment" },
                        ]
                    ).map((step, tIdx, arr) => (
                      <div
                        key={tIdx}
                        className="rounded-2xl p-3.5 border border-blue-400/30 backdrop-blur-md shadow-lg space-y-1.5 relative group"
                        style={{ background: theme.cardBg }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <input
                            value={step.date || `Q${tIdx + 1}`}
                            disabled={isViewOnly}
                            onChange={(e) => {
                              const next = arr.map((item, i) => (i === tIdx ? { ...item, date: e.target.value } : item));
                              updateCurrentSlide({ timeline_steps: next });
                            }}
                            className="w-24 rounded-full bg-blue-500/25 px-2.5 py-0.5 text-[10px] font-bold text-cyan-300 outline-none focus:ring-1 focus:ring-cyan-400/50"
                          />
                          {!isViewOnly && arr.length > 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                const next = arr.filter((_, i) => i !== tIdx);
                                updateCurrentSlide({ timeline_steps: next });
                              }}
                              className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 p-0.5 cursor-pointer transition"
                              title="Remove milestone"
                            >
                              <X className="size-3" />
                            </button>
                          )}
                        </div>
                        <input
                          value={step.label}
                          disabled={isViewOnly}
                          onChange={(e) => {
                            const next = arr.map((item, i) => (i === tIdx ? { ...item, label: e.target.value } : item));
                            updateCurrentSlide({ timeline_steps: next });
                          }}
                          className="w-full bg-transparent text-xs font-bold text-white outline-none focus:ring-1 focus:ring-blue-400/40 rounded px-0.5"
                          placeholder="Milestone title"
                        />
                        <textarea
                          value={step.text}
                          disabled={isViewOnly}
                          rows={2}
                          onChange={(e) => {
                            const next = arr.map((item, i) => (i === tIdx ? { ...item, text: e.target.value } : item));
                            updateCurrentSlide({ timeline_steps: next });
                          }}
                          className="w-full resize-none bg-transparent text-[11px] text-blue-200/85 leading-relaxed outline-none focus:ring-1 focus:ring-blue-400/40 rounded px-0.5"
                          placeholder="Milestone details..."
                        />
                      </div>
                    ))}
                  </div>
                  {!isViewOnly && (
                    <button
                      type="button"
                      onClick={() => {
                        const base = slide.timeline_steps && slide.timeline_steps.length > 0
                          ? slide.timeline_steps
                          : [
                              { date: "Phase 1", label: "Kickoff", text: slide.bullets?.[0] || "Architecture & Discovery" },
                              { date: "Phase 2", label: "Delivery", text: slide.bullets?.[1] || "Core Implementation" },
                              { date: "Phase 3", label: "Scale", text: slide.bullets?.[2] || "Enterprise Deployment" },
                            ];
                        updateCurrentSlide({
                          timeline_steps: [...base, { date: `Phase ${base.length + 1}`, label: "Next Milestone", text: "Key deliverable" }],
                        });
                      }}
                      className="text-[11px] font-semibold text-cyan-300 hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="size-3" /> Add Milestone
                    </button>
                  )}
                </div>
              ) : slide.slide_layout === "comparison" ? (
                /* Layout 4: COMPARISON MATRIX (Fully Inline Editable) */
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(slide.comparison_columns && slide.comparison_columns.length > 0
                    ? slide.comparison_columns
                    : [
                        { title: "Standard Workflow", points: ["Static documents", "Slow revisions", "Manual errors"] },
                        { title: "My AI Studio", points: ["AI Generation in seconds", "Visual slide canvas", "Instant PPTX & PDF"], accent: "#38bdf8" },
                      ]
                  ).map((col, cIdx, colsArr) => (
                    <div
                      key={cIdx}
                      className={cn(
                        "rounded-2xl p-4 border backdrop-blur-md shadow-lg space-y-2",
                        col.accent ? "border-cyan-400/50 bg-cyan-950/30" : "border-white/15",
                      )}
                      style={{ background: theme.cardBg }}
                    >
                      <div className="flex items-center justify-between border-b border-white/10 pb-1.5 gap-2">
                        <input
                          value={col.title}
                          disabled={isViewOnly}
                          onChange={(e) => {
                            const next = colsArr.map((item, i) => (i === cIdx ? { ...item, title: e.target.value } : item));
                            updateCurrentSlide({ comparison_columns: next });
                          }}
                          className="w-full bg-transparent text-sm font-bold text-white outline-none focus:ring-1 focus:ring-blue-400/40 rounded px-0.5"
                        />
                        {col.accent && <CheckCircle className="size-4 text-cyan-400 shrink-0" />}
                      </div>
                      <ul className="space-y-1.5 text-xs text-blue-200/90">
                        {col.points.map((pt, pIdx) => (
                          <li key={pIdx} className="group/pt flex items-center gap-2">
                            <span className="size-1.5 rounded-full bg-cyan-400 shrink-0" />
                            <input
                              value={pt}
                              disabled={isViewOnly}
                              onChange={(e) => {
                                const next = colsArr.map((item, i) =>
                                  i === cIdx
                                    ? { ...item, points: item.points.map((p, j) => (j === pIdx ? e.target.value : p)) }
                                    : item,
                                );
                                updateCurrentSlide({ comparison_columns: next });
                              }}
                              className="w-full bg-transparent text-xs text-blue-100 outline-none focus:ring-1 focus:ring-blue-400/40 rounded px-0.5"
                            />
                            {!isViewOnly && col.points.length > 1 && (
                              <button
                                type="button"
                                onClick={() => {
                                  const next = colsArr.map((item, i) =>
                                    i === cIdx ? { ...item, points: item.points.filter((_, j) => j !== pIdx) } : item,
                                  );
                                  updateCurrentSlide({ comparison_columns: next });
                                }}
                                className="opacity-0 group-hover/pt:opacity-100 text-red-400 hover:text-red-300 cursor-pointer"
                              >
                                <X className="size-3" />
                              </button>
                            )}
                          </li>
                        ))}
                      </ul>
                      {!isViewOnly && (
                        <button
                          type="button"
                          onClick={() => {
                            const next = colsArr.map((item, i) =>
                              i === cIdx ? { ...item, points: [...item.points, "New comparison point"] } : item,
                            );
                            updateCurrentSlide({ comparison_columns: next });
                          }}
                          className="text-[11px] font-semibold text-blue-300 hover:text-white flex items-center gap-1 cursor-pointer pt-1"
                        >
                          <Plus className="size-3" /> Add Point
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ) : slide.slide_layout === "quote" ? (
                /* Layout 5: QUOTE / TESTIMONIAL */
                <div className="my-auto text-center space-y-3 px-4">
                  <Quote className="size-8 text-cyan-400 mx-auto opacity-70" />
                  <textarea
                    value={slide.bullets?.[0] || "“Elevating ideas through intuitive design and intelligence.”"}
                    disabled={isViewOnly}
                    rows={2}
                    onChange={(e) => updateCurrentSlide({ bullets: [e.target.value] })}
                    className="w-full text-center border-none bg-transparent font-serif italic text-base sm:text-xl text-white outline-none focus:ring-1 focus:ring-cyan-400/40 rounded leading-relaxed resize-none"
                  />
                  <div className="space-y-1">
                    <input
                      value={slide.quote_author || "Executive Committee"}
                      disabled={isViewOnly}
                      onChange={(e) => updateCurrentSlide({ quote_author: e.target.value })}
                      placeholder="Author..."
                      className="w-full border-none bg-transparent text-center text-xs font-bold text-cyan-300 outline-none"
                    />
                    <input
                      value={slide.quote_role || ""}
                      disabled={isViewOnly}
                      onChange={(e) => updateCurrentSlide({ quote_role: e.target.value })}
                      placeholder="Role / Organization (optional)..."
                      className="w-full border-none bg-transparent text-center text-[11px] text-blue-200/70 outline-none"
                    />
                  </div>
                </div>
              ) : (
                /* Layout 6 & 7: STANDARD / SPLIT BULLETS & MEDIA */
                <div className={cn("grid gap-4 items-center", slide.image_url ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1")}>
                  {/* Bullets */}
                  <div className="space-y-2.5">
                    {(slide.bullets || []).map((b, bIdx) => (
                      <div key={bIdx} className="group flex items-start gap-2.5">
                        <span
                          className="size-2 rounded-full mt-2 shrink-0 shadow-xs"
                          style={{ background: theme.accent }}
                        />
                        <textarea
                          value={b}
                          disabled={isViewOnly}
                          rows={2}
                          onChange={(e) => {
                            const next = [...(slide.bullets || [])];
                            next[bIdx] = e.target.value;
                            updateCurrentSlide({ bullets: next });
                          }}
                          className="w-full resize-none border-none bg-transparent text-xs sm:text-sm text-white outline-none focus:ring-1 focus:ring-blue-400/30 rounded leading-relaxed"
                        />
                        {!isViewOnly && (
                          <button
                            type="button"
                            onClick={() => {
                              const next = (slide.bullets || []).filter((_, i) => i !== bIdx);
                              updateCurrentSlide({ bullets: next });
                            }}
                            className="p-1 text-white/30 hover:text-red-400 opacity-0 group-hover:opacity-100 transition cursor-pointer"
                            title="Remove bullet"
                          >
                            <X className="size-3" />
                          </button>
                        )}
                      </div>
                    ))}

                    {!isViewOnly && (
                      <button
                        type="button"
                        onClick={() => updateCurrentSlide({ bullets: [...(slide.bullets || []), "Key strategic takeaway point"] })}
                        className="flex items-center gap-1.5 text-xs font-semibold text-blue-300 hover:text-white pt-1 transition cursor-pointer"
                      >
                        <Plus className="size-3" /> Add bullet point
                      </button>
                    )}
                  </div>

                  {/* Media / Image Box with Scale, Align & AI Edit Overlay */}
                  {slide.image_url && (
                    <div
                      className={cn(
                        "flex w-full",
                        slide.image_align === "left"
                          ? "justify-start"
                          : slide.image_align === "right"
                            ? "justify-end"
                            : "justify-center",
                      )}
                    >
                      <div
                        style={{ width: `${slide.image_scale ?? 100}%` }}
                        className="relative rounded-2xl overflow-hidden border border-white/20 shadow-xl group/img max-h-60 transition-all"
                      >
                        <img
                          src={slide.image_url}
                          alt={slide.title || "Slide visual"}
                          className={cn(
                            "size-full",
                            slide.image_fit === "contain" ? "object-contain bg-black/40" : "object-cover",
                          )}
                        />
                        {!isViewOnly && (
                          <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover/img:opacity-100 transition-opacity bg-black/85 backdrop-blur-md rounded-lg p-1 border border-white/20">
                            <button
                              type="button"
                              onClick={() => {
                                setAiImageMode("edit");
                                setAiImagePrompt("");
                                setIsAiImageModalOpen(true);
                              }}
                              className="px-1.5 py-0.5 text-[9px] font-bold rounded bg-cyan-600/80 text-white hover:bg-cyan-500 cursor-pointer flex items-center gap-1"
                              title="Edit image with AI"
                            >
                              <Wand2 className="size-2.5" /> AI Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setIsInspectorOpen(true);
                                setInspectorTab("media");
                              }}
                              className="px-1.5 py-0.5 text-[9px] font-bold rounded bg-white/15 text-white hover:bg-white/25 cursor-pointer"
                              title="Adjust image scale, fit & alignment"
                            >
                              Adjust
                            </button>
                            <button
                              type="button"
                              onClick={() => updateCurrentSlide({ image_fit: slide.image_fit === "contain" ? "cover" : "contain" })}
                              className="px-1.5 py-0.5 text-[9px] font-bold rounded bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                            >
                              {slide.image_fit === "contain" ? "Cover" : "Contain"}
                            </button>
                            <button
                              type="button"
                              onClick={() => updateCurrentSlide({ image_url: undefined })}
                              className="p-1 text-red-400 hover:text-red-300 cursor-pointer"
                              title="Remove image"
                            >
                              <Trash2 className="size-3" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* SLIDE FOOTER: Speaker Notes Preview & Slide Index */}
            <div className="relative z-10 flex items-center justify-between text-[11px] text-white/60 border-t border-white/10 pt-2.5 gap-3">
              <span className="font-serif italic truncate max-w-xs">{title}</span>
              <span className="font-mono font-bold text-blue-300 tabular-nums">
                {currentIdx + 1} / {slides.length}
              </span>
            </div>
          </div>
        </main>

        {/* ------------------------------------------------------------ */}
        {/* RIGHT SLIDE & MEDIA INSPECTOR DRAWER (Full Manual Editing)   */}
        {/* ------------------------------------------------------------ */}
        {isInspectorOpen && !isViewOnly && (
          <aside className="w-80 sm:w-96 shrink-0 border-l border-blue-900/40 bg-[#081226] flex flex-col justify-between shadow-2xl z-20">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-blue-900/40">
              <div className="flex items-center gap-2">
                <Sliders className="size-4 text-cyan-400" />
                <span className="text-xs font-bold text-white">Edit Slide #{currentIdx + 1}</span>
              </div>
              <button
                type="button"
                onClick={() => setIsInspectorOpen(false)}
                className="rounded-lg p-1 text-blue-300 hover:bg-blue-600/20 hover:text-white transition cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Inspector Tabs */}
            <div className="grid grid-cols-2 gap-1 p-2 bg-[#060c18] border-b border-blue-900/30">
              <button
                type="button"
                onClick={() => setInspectorTab("content")}
                className={cn(
                  "rounded-xl py-1.5 text-xs font-bold transition cursor-pointer",
                  inspectorTab === "content" ? "bg-blue-600 text-white" : "text-blue-300/70 hover:text-white",
                )}
              >
                Content &amp; Notes
              </button>
              <button
                type="button"
                onClick={() => setInspectorTab("media")}
                className={cn(
                  "rounded-xl py-1.5 text-xs font-bold transition cursor-pointer",
                  inspectorTab === "media" ? "bg-blue-600 text-white" : "text-blue-300/70 hover:text-white",
                )}
              >
                Image &amp; Visuals
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 slide-sidebar-scroll">
              {inspectorTab === "content" ? (
                <>
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-blue-300 block mb-1">
                      Slide Title
                    </label>
                    <input
                      value={slide.title || ""}
                      onChange={(e) => updateCurrentSlide({ title: e.target.value })}
                      className="w-full rounded-xl border border-blue-500/30 bg-[#070e20] px-3 py-2 text-xs text-white outline-none focus:border-blue-400"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-blue-300 block mb-1">
                      Subtitle
                    </label>
                    <input
                      value={slide.subtitle || ""}
                      onChange={(e) => updateCurrentSlide({ subtitle: e.target.value })}
                      placeholder="Optional subtitle..."
                      className="w-full rounded-xl border border-blue-500/30 bg-[#070e20] px-3 py-2 text-xs text-white outline-none focus:border-blue-400"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-blue-300 block mb-1">
                      Layout Template
                    </label>
                    <select
                      value={slide.slide_layout || "standard"}
                      onChange={(e) => updateCurrentSlide({ slide_layout: e.target.value as Slide["slide_layout"] })}
                      className="w-full rounded-xl border border-blue-500/30 bg-[#070e20] px-3 py-2 text-xs text-white outline-none focus:border-blue-400"
                    >
                      <option value="hero">Hero Title Cover</option>
                      <option value="split">Two-Column Split</option>
                      <option value="cards">Three-Card Pillars</option>
                      <option value="timeline">Timeline &amp; Roadmap</option>
                      <option value="stats">KPI &amp; Big Metric</option>
                      <option value="comparison">Comparison Matrix</option>
                      <option value="quote">Executive Quote</option>
                      <option value="standard">Standard Classic</option>
                    </select>
                  </div>

                  {slide.slide_layout === "stats" && (
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] font-bold text-blue-300 block mb-1">Big Metric</label>
                        <input
                          value={slide.stat_number || ""}
                          onChange={(e) => updateCurrentSlide({ stat_number: e.target.value })}
                          placeholder="e.g. 94%"
                          className="w-full rounded-xl border border-blue-500/30 bg-[#070e20] px-2.5 py-1.5 text-xs text-white outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-blue-300 block mb-1">Metric Label</label>
                        <input
                          value={slide.stat_label || ""}
                          onChange={(e) => updateCurrentSlide({ stat_label: e.target.value })}
                          placeholder="Impact label"
                          className="w-full rounded-xl border border-blue-500/30 bg-[#070e20] px-2.5 py-1.5 text-xs text-white outline-none"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-blue-300">
                        Bullet Points ({(slide.bullets || []).length})
                      </label>
                      <button
                        type="button"
                        onClick={() => updateCurrentSlide({ bullets: [...(slide.bullets || []), "New key insight"] })}
                        className="text-[11px] font-bold text-cyan-300 hover:text-white flex items-center gap-0.5 cursor-pointer"
                      >
                        <Plus className="size-3" /> Add
                      </button>
                    </div>
                    <div className="space-y-2">
                      {(slide.bullets || []).map((b, bIdx) => (
                        <div key={bIdx} className="flex items-start gap-1.5">
                          <textarea
                            rows={2}
                            value={b}
                            onChange={(e) => {
                              const next = [...(slide.bullets || [])];
                              next[bIdx] = e.target.value;
                              updateCurrentSlide({ bullets: next });
                            }}
                            className="flex-1 rounded-xl border border-blue-500/25 bg-[#070e20] p-2 text-xs text-white outline-none focus:border-blue-400"
                          />
                          <button
                            type="button"
                            onClick={() => updateCurrentSlide({ bullets: (slide.bullets || []).filter((_, i) => i !== bIdx) })}
                            className="p-1.5 text-red-400 hover:text-red-300 cursor-pointer"
                            title="Delete bullet"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-blue-300 block mb-1">
                      Speaker Notes
                    </label>
                    <textarea
                      rows={4}
                      value={slide.notes || ""}
                      onChange={(e) => updateCurrentSlide({ notes: e.target.value })}
                      placeholder="Presenter notes & talking points..."
                      className="w-full rounded-xl border border-blue-500/30 bg-[#070e20] p-2.5 text-xs text-white outline-none focus:border-blue-400"
                    />
                  </div>
                </>
              ) : (
                <>
                  {/* Media & Image Editor */}
                  {slide.image_url ? (
                    <div className="space-y-3">
                      <div className="aspect-video w-full rounded-2xl overflow-hidden border border-blue-500/30 bg-black">
                        <img
                          src={slide.image_url}
                          alt=""
                          className={cn(
                            "size-full",
                            slide.image_fit === "contain" ? "object-contain" : "object-cover",
                          )}
                        />
                      </div>

                      {/* Edit Existing Image with AI */}
                      <div className="space-y-1.5 rounded-2xl border border-cyan-500/30 bg-[#070e20] p-3">
                        <label className="text-[11px] font-bold text-cyan-300 flex items-center gap-1.5">
                          <Wand2 className="size-3.5" /> Edit Current Image with AI
                        </label>
                        <textarea
                          rows={2}
                          value={inlineEditImgPrompt}
                          onChange={(e) => setInlineEditImgPrompt(e.target.value)}
                          placeholder="e.g. Make background darker midnight blue, add soft volumetric rim light..."
                          className="w-full rounded-xl border border-blue-500/25 bg-[#0c1938] p-2 text-xs text-white outline-none focus:border-cyan-400"
                        />
                        <button
                          type="button"
                          disabled={!inlineEditImgPrompt.trim() || isGeneratingAiImage}
                          onClick={async () => {
                            setIsGeneratingAiImage(true);
                            try {
                              const res = await editImgFn({
                                data: {
                                  id,
                                  slideIndex: currentIdx,
                                  currentImageUrl: slide.image_url!,
                                  editPrompt: inlineEditImgPrompt.trim(),
                                  style: aiImageStyle,
                                },
                              });
                              if (res?.image_url) {
                                updateCurrentSlide({ image_url: res.image_url });
                                setInlineEditImgPrompt("");
                                toast.success("Slide image updated with AI!");
                              }
                            } catch {
                              toast.error("Could not edit slide image.");
                            } finally {
                              setIsGeneratingAiImage(false);
                            }
                          }}
                          className="w-full rounded-xl bg-cyan-600 hover:bg-cyan-500 py-1.5 text-xs font-bold text-white disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          {isGeneratingAiImage ? <Loader2 className="size-3.5 animate-spin" /> : <Sparkles className="size-3.5" />}
                          <span>{isGeneratingAiImage ? "Editing Image..." : "Apply AI Edit"}</span>
                        </button>
                      </div>

                      {/* Scale Slider */}
                      <div>
                        <div className="flex justify-between text-[11px] font-semibold text-blue-200 mb-1">
                          <span>Image Width Scale</span>
                          <span className="font-mono tabular-nums">{slide.image_scale ?? 100}%</span>
                        </div>
                        <input
                          type="range"
                          min={40}
                          max={100}
                          step={5}
                          value={slide.image_scale ?? 100}
                          onChange={(e) => updateCurrentSlide({ image_scale: Number(e.target.value) })}
                          className="w-full accent-blue-500 cursor-pointer"
                        />
                      </div>

                      {/* Fit & Align */}
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] font-bold text-blue-300 block mb-1">Fit</label>
                          <div className="grid grid-cols-2 gap-1">
                            {(["cover", "contain"] as const).map((f) => (
                              <button
                                key={f}
                                type="button"
                                onClick={() => updateCurrentSlide({ image_fit: f })}
                                className={cn(
                                  "rounded-lg py-1 text-[11px] font-semibold capitalize cursor-pointer border",
                                  (slide.image_fit || "cover") === f
                                    ? "bg-blue-600 border-blue-400 text-white"
                                    : "bg-[#070e20] border-blue-500/20 text-blue-200",
                                )}
                              >
                                {f}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-blue-300 block mb-1">Align</label>
                          <div className="grid grid-cols-3 gap-1">
                            {(["left", "center", "right"] as const).map((al) => (
                              <button
                                key={al}
                                type="button"
                                onClick={() => updateCurrentSlide({ image_align: al })}
                                className={cn(
                                  "rounded-lg py-1 text-[10px] font-semibold capitalize cursor-pointer border",
                                  (slide.image_align || "center") === al
                                    ? "bg-blue-600 border-blue-400 text-white"
                                    : "bg-[#070e20] border-blue-500/20 text-blue-200",
                                )}
                              >
                                {al}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => updateCurrentSlide({ image_url: undefined })}
                        className="w-full rounded-xl border border-red-500/30 bg-red-500/10 py-2 text-xs font-bold text-red-300 hover:bg-red-500/20 cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <Trash2 className="size-3.5" /> Remove Image
                      </button>
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-dashed border-blue-500/30 bg-[#070e20] p-6 text-center space-y-3">
                      <ImageIcon className="size-8 text-blue-400 mx-auto" />
                      <p className="text-xs text-blue-200/80">No image placed on this slide yet.</p>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-blue-900/40">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="rounded-xl border border-blue-500/30 bg-[#0c1938] py-2 text-xs font-semibold text-white hover:bg-blue-600/20 cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Upload className="size-3.5 text-emerald-400" /> Upload
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAiImageMode("generate");
                        setAiImagePrompt(`${slide.title}. Clean atmospheric editorial visual, 16:9, no text`);
                        setIsAiImageModalOpen(true);
                      }}
                      className="rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 py-2 text-xs font-bold text-white hover:brightness-110 cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Wand2 className="size-3.5" /> Generate AI
                    </button>
                  </div>
                </>
              )}
            </div>

            <div className="p-3 border-t border-blue-900/40 bg-[#060c18]">
              <button
                type="button"
                onClick={() => saveMut.mutate()}
                disabled={isSaving}
                className="w-full rounded-xl bg-blue-600 hover:bg-blue-500 py-2 text-xs font-bold text-white transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                {isSaving ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
                <span>Save Slide Changes</span>
              </button>
            </div>
          </aside>
        )}

        {/* ------------------------------------------------------------ */}
        {/* RIGHT COPILOT PANEL: Chat with AI to Edit Slides             */}
        {/* ------------------------------------------------------------ */}
        {isCopilotOpen && !isViewOnly && (
          <aside className="w-72 sm:w-80 shrink-0 border-l border-blue-900/40 bg-[#081226] flex flex-col justify-between shadow-2xl animate-in slide-in-from-right-4 z-20">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-blue-900/40">
              <div className="flex items-center gap-2">
                <Sparkles className="size-4 text-cyan-400" />
                <span className="text-xs font-bold text-white">AI Slide Copilot</span>
              </div>
              <button
                type="button"
                onClick={() => setIsCopilotOpen(false)}
                className="rounded-lg p-1 text-blue-300 hover:bg-blue-600/20 hover:text-white transition cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Quick Prompt Suggestions */}
            <div className="p-3 border-b border-blue-900/30 bg-[#060c18] space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-300/70">Quick Actions</span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  "Make bullets punchier",
                  "Turn into 3-card layout",
                  "Turn into timeline roadmap",
                  "Add comparison matrix",
                  "Add high-impact speaker notes",
                ].map((sug, sIdx) => (
                  <button
                    key={sIdx}
                    type="button"
                    onClick={() => handleSendCopilotPrompt(sug)}
                    className="rounded-full bg-blue-950/80 border border-blue-500/30 px-2.5 py-1 text-[10px] font-semibold text-blue-200 hover:text-white hover:bg-blue-600/30 transition cursor-pointer"
                  >
                    {sug}
                  </button>
                ))}
              </div>
            </div>

            {/* Conversation Log */}
            <div ref={copilotScrollRef} className="flex-1 overflow-y-auto p-3 space-y-3">
              {copilotMessages.map((msg, mIdx) => (
                <div
                  key={mIdx}
                  className={cn(
                    "rounded-2xl p-3 text-xs leading-relaxed",
                    msg.role === "user"
                      ? "ml-6 bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm"
                      : "mr-4 bg-white/5 border border-white/10 text-blue-100",
                  )}
                >
                  {msg.text}
                </div>
              ))}
              {isCopilotThinking && (
                <div className="flex items-center gap-2 rounded-2xl bg-white/5 border border-white/10 p-3 text-xs text-cyan-300">
                  <Loader2 className="size-3.5 animate-spin text-cyan-400" />
                  <span>AI Copilot is modifying slide...</span>
                </div>
              )}
            </div>

            {/* Prompt Input */}
            <div className="p-3 border-t border-blue-900/40 bg-[#060c18]">
              <div className="flex items-center rounded-2xl border border-blue-500/30 bg-[#081226] px-3 py-1.5 focus-within:border-blue-400 transition">
                <input
                  value={copilotInput}
                  onChange={(e) => setCopilotInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendCopilotPrompt();
                    }
                  }}
                  placeholder="Ask AI to rephrase, add timeline, metrics..."
                  className="w-full bg-transparent text-xs text-white placeholder:text-blue-300/40 outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleSendCopilotPrompt()}
                  disabled={!copilotInput.trim() || isCopilotThinking}
                  className="p-1 rounded-xl bg-blue-600 text-white hover:bg-blue-500 disabled:opacity-40 transition cursor-pointer shrink-0"
                >
                  <Send className="size-3.5" />
                </button>
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* ============================================================== */}
      {/* 3. PRESENTON NEW SLIDE TEMPLATE SELECTOR MODAL                  */}
      {/* ============================================================== */}
      {isNewSlideOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="w-full max-w-2xl rounded-3xl border border-blue-500/30 bg-[#081226] p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-blue-500/20 pb-3">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Plus className="size-4 text-blue-400" />
                  <span>Choose Presenton Slide Template</span>
                </h3>
                <p className="text-xs text-blue-300/70 mt-0.5">Select a layout designed for executive presentations</p>
              </div>
              <button
                type="button"
                onClick={() => setIsNewSlideOpen(false)}
                className="rounded-full p-1.5 text-blue-300 hover:bg-blue-600/20 hover:text-white cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto pr-1">
              {PRESENTON_SLIDE_TEMPLATES.map((tmpl) => {
                const Icon = tmpl.icon;
                return (
                  <button
                    key={tmpl.id}
                    type="button"
                    onClick={() => addSlideWithTemplate(tmpl)}
                    className="flex items-start gap-3 rounded-2xl border border-blue-500/20 bg-[#0c1938]/60 p-3.5 text-left hover:border-blue-400 hover:bg-blue-600/15 transition cursor-pointer group"
                  >
                    <div className="size-9 rounded-xl bg-blue-600/20 border border-blue-400/30 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
                      <Icon className="size-4 text-blue-300" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">{tmpl.name}</div>
                      <div className="text-[11px] text-blue-200/70 mt-0.5 leading-relaxed">{tmpl.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 4. AI IMAGE GENERATION & EDITING MODAL                          */}
      {/* ============================================================== */}
      {isAiImageModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="w-full max-w-md rounded-3xl border border-cyan-500/30 bg-[#081226] p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-blue-500/20 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Wand2 className="size-4 text-cyan-400" />
                <span>{aiImageMode === "edit" ? "Edit Slide Image with AI" : "Generate Slide Visual with AI"}</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsAiImageModalOpen(false)}
                className="rounded-full p-1 text-blue-300 hover:bg-blue-600/20 hover:text-white cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            {slide.image_url && (
              <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#070e20] p-1 border border-blue-500/20 text-xs">
                <button
                  type="button"
                  onClick={() => setAiImageMode("generate")}
                  className={cn(
                    "rounded-lg py-1.5 font-semibold cursor-pointer transition",
                    aiImageMode === "generate" ? "bg-blue-600 text-white" : "text-blue-300/70 hover:text-white",
                  )}
                >
                  Generate New
                </button>
                <button
                  type="button"
                  onClick={() => setAiImageMode("edit")}
                  className={cn(
                    "rounded-lg py-1.5 font-semibold cursor-pointer transition",
                    aiImageMode === "edit" ? "bg-cyan-600 text-white" : "text-blue-300/70 hover:text-white",
                  )}
                >
                  Edit Existing
                </button>
              </div>
            )}

            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-blue-200">
                    {aiImageMode === "edit" ? "What would you like to change?" : "Visual Prompt:"}
                  </label>
                  <button
                    type="button"
                    onClick={handleEnhanceImagePrompt}
                    disabled={!aiImagePrompt.trim() || isEnhancingPrompt}
                    className="text-[11px] font-semibold text-cyan-300 hover:text-white disabled:opacity-40 cursor-pointer flex items-center gap-1"
                  >
                    {isEnhancingPrompt ? <Loader2 className="size-3 animate-spin" /> : <Sparkles className="size-3" />}
                    <span>Enhance Prompt</span>
                  </button>
                </div>
                <textarea
                  value={aiImagePrompt}
                  onChange={(e) => setAiImagePrompt(e.target.value)}
                  placeholder={
                    aiImageMode === "edit"
                      ? "e.g. Shift color palette to deep cobalt blue, soften lighting, remove background clutter..."
                      : "Describe the image (e.g. sleek modern glass architecture at twilight, editorial lighting)..."
                  }
                  rows={3}
                  className="w-full rounded-2xl border border-blue-500/30 bg-[#070e20] p-3 text-xs text-white placeholder:text-blue-300/40 outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-blue-200 block mb-1">Style:</label>
                <select
                  value={aiImageStyle}
                  onChange={(e) => setAiImageStyle(e.target.value)}
                  className="w-full rounded-xl border border-blue-500/30 bg-[#070e20] p-2 text-xs text-white outline-none focus:border-cyan-400"
                >
                  <option value="photorealistic">Photorealistic</option>
                  <option value="cinematic">Cinematic Shot</option>
                  <option value="3d_render">3D Isometric Render</option>
                  <option value="vector">Vector Flat Art</option>
                  <option value="minimalist">Minimalist Studio</option>
                  <option value="cyberpunk">Cyberpunk Tech</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAiImageModalOpen(false)}
                  className="rounded-xl px-4 py-2 text-xs font-semibold text-blue-200 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleGenerateAiImage()}
                  disabled={!aiImagePrompt.trim() || isGeneratingAiImage}
                  className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2 text-xs font-bold text-white shadow-md hover:brightness-110 disabled:opacity-50 cursor-pointer"
                >
                  {isGeneratingAiImage ? <Loader2 className="size-3.5 animate-spin" /> : <Sparkles className="size-3.5" />}
                  <span>
                    {isGeneratingAiImage
                      ? aiImageMode === "edit"
                        ? "Editing Image…"
                        : "Generating Visual…"
                      : aiImageMode === "edit"
                        ? "Apply AI Edit"
                        : "Generate & Insert"}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 5. FULL-SCREEN PRESENTATION MODE                                */}
      {/* ============================================================== */}
      {present && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black p-4 select-none animate-in fade-in">
          {/* Main 16:9 Slide in Presentation Mode */}
          <div
            className="relative aspect-video w-full max-w-6xl rounded-3xl p-8 sm:p-14 shadow-2xl flex flex-col justify-between border border-white/10"
            style={{ background: theme.bg, color: theme.fg }}
          >
            {slide.slide_layout === "hero" && slide.image_url && (
              <img
                src={slide.image_url}
                alt=""
                className="absolute inset-0 size-full object-cover opacity-20 pointer-events-none"
              />
            )}

            <div className="relative z-10 space-y-3">
              <h1 className={cn("font-serif font-black", slide.slide_layout === "hero" ? "text-4xl sm:text-6xl text-center" : "text-3xl sm:text-4xl")}>
                {slide.title}
              </h1>
              {slide.subtitle && (
                <p className={cn("text-lg sm:text-xl text-blue-200/90", slide.slide_layout === "hero" && "text-center")}>
                  {slide.subtitle}
                </p>
              )}
            </div>

            {/* Content Display */}
            <div className="relative z-10 my-auto py-4">
              {slide.slide_layout === "stats" && (
                <div className="text-center space-y-2 mb-4">
                  <div className="text-6xl sm:text-8xl font-black text-cyan-300 tracking-tight tabular-nums">{slide.stat_number}</div>
                  <div className="text-sm sm:text-base font-bold uppercase tracking-wider text-white/90">{slide.stat_label}</div>
                </div>
              )}

              {slide.slide_layout === "cards" ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {(slide.bullets || []).map((b, idx) => (
                    <div key={idx} className="rounded-2xl p-5 border border-white/20 backdrop-blur-md" style={{ background: theme.cardBg }}>
                      <div className="size-8 rounded-xl bg-blue-500/20 font-bold flex items-center justify-center text-blue-300 mb-2">
                        0{idx + 1}
                      </div>
                      <p className="text-sm leading-relaxed text-white">{b}</p>
                    </div>
                  ))}
                </div>
              ) : slide.slide_layout === "timeline" ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {(slide.timeline_steps || []).map((step, idx) => (
                    <div key={idx} className="rounded-2xl p-5 border border-blue-400/30 backdrop-blur-md space-y-2" style={{ background: theme.cardBg }}>
                      <span className="inline-block rounded-full bg-blue-500/30 px-2.5 py-0.5 text-xs font-bold text-cyan-300">
                        {step.date || `Phase ${idx + 1}`}
                      </span>
                      <div className="text-base font-bold text-white">{step.label}</div>
                      <p className="text-sm text-blue-200/85 leading-relaxed">{step.text}</p>
                    </div>
                  ))}
                </div>
              ) : slide.slide_layout === "comparison" ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {(slide.comparison_columns || []).map((col, cIdx) => (
                    <div key={cIdx} className="rounded-2xl p-6 border border-white/20 backdrop-blur-md space-y-3" style={{ background: theme.cardBg }}>
                      <h4 className="text-lg font-bold text-white border-b border-white/10 pb-2">{col.title}</h4>
                      <ul className="space-y-2 text-sm text-blue-100">
                        {col.points.map((pt, pIdx) => (
                          <li key={pIdx} className="flex items-start gap-2.5">
                            <span className="size-2 rounded-full bg-cyan-400 mt-1.5 shrink-0" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ) : slide.slide_layout === "quote" ? (
                <div className="text-center space-y-4 px-8">
                  <Quote className="size-10 text-cyan-400 mx-auto opacity-75" />
                  <p className="font-serif italic text-2xl sm:text-3xl text-white leading-relaxed">
                    {slide.bullets?.[0]}
                  </p>
                  {slide.quote_author && (
                    <div className="text-sm font-bold text-cyan-300">
                      {slide.quote_author}{slide.quote_role ? ` — ${slide.quote_role}` : ""}
                    </div>
                  )}
                </div>
              ) : (
                <div className={cn("grid gap-6 items-center", slide.image_url ? "grid-cols-2" : "grid-cols-1")}>
                  <ul className="space-y-4">
                    {(slide.bullets || []).map((b, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-base sm:text-lg">
                        <span className="size-2.5 rounded-full mt-2.5 shrink-0" style={{ background: theme.accent }} />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                  {slide.image_url && (
                    <img
                      src={slide.image_url}
                      alt=""
                      className={cn(
                        "rounded-2xl max-h-80 w-full border border-white/20 shadow-xl",
                        slide.image_fit === "contain" ? "object-contain bg-black/40" : "object-cover",
                      )}
                    />
                  )}
                </div>
              )}
            </div>

            <div className="relative z-10 flex items-center justify-between text-xs text-white/60 border-t border-white/10 pt-3">
              <span className="font-serif italic">{title}</span>
              <span className="font-mono font-bold text-blue-300 tabular-nums">
                {currentIdx + 1} / {slides.length}
              </span>
            </div>
          </div>

          {/* Floating Presentation Controls */}
          <div className="fixed bottom-6 flex items-center gap-3 rounded-full bg-black/80 border border-white/20 px-4 py-2 backdrop-blur-md shadow-2xl">
            <button
              type="button"
              onClick={() => setCurrentIdx(Math.max(0, currentIdx - 1))}
              disabled={currentIdx === 0}
              className="p-1.5 text-white hover:text-cyan-400 disabled:opacity-30 cursor-pointer"
            >
              <ChevronLeft className="size-5" />
            </button>
            <span className="font-mono text-xs font-bold text-white px-2">
              {currentIdx + 1} of {slides.length}
            </span>
            <button
              type="button"
              onClick={() => setCurrentIdx(Math.min(slides.length - 1, currentIdx + 1))}
              disabled={currentIdx === slides.length - 1}
              className="p-1.5 text-white hover:text-cyan-400 disabled:opacity-30 cursor-pointer"
            >
              <ChevronRight className="size-5" />
            </button>
            <div className="h-4 w-px bg-white/20" />
            <button
              type="button"
              onClick={speakSlide}
              className={cn("p-1.5 text-white transition", speaking && "text-emerald-400 animate-pulse")}
              title="Narrate Slide"
            >
              <Volume2 className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => setPresent(false)}
              className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white hover:bg-white/20 cursor-pointer"
            >
              Exit (Esc)
            </button>
          </div>
        </div>
      )}

      {/* Share Presentation Modal */}
      <SharePresentationModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        deck={currentDeck}
        onDeckUpdated={(updated) => {
          setCurrentDeck(updated);
        }}
      />
    </div>
  );
}
