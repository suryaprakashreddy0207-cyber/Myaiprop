import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState, useMemo, useCallback } from "react";
import {
  getPresentation,
  updatePresentation,
  illustrateDeck,
  generateSlideImage,
  editSlideImage,
  generateSlideVideo,
  chatWithSlideCopilot,
  publishPresentationUrl,
  editPresentationDeck,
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
  Square as StopIcon,
  LayoutGrid,
  LayoutTemplate,
  Shapes,
  Type as TypeIcon,
  Palette,
  Upload,
  PenTool,
  Folder,
  Music,
  Mic,
  Plus,
  Trash2,
  X,
  Loader2,
  Save,
  Copy,
  Sparkles,
  Wand2,
  AlignLeft,
  AlignCenter,
  AlignRight,
  CheckCircle,
  Globe,
  Undo2,
  Redo2,
  Columns,
  Quote,
  TrendingUp,
  Send,
  FileText,
  Pencil,
  Columns2,
  Calendar,
  Sparkle,
  ExternalLink,
  MoreHorizontal,
  Presentation,
  Image as ImageIcon,
  Video as VideoIcon,
  Layers,
  StickyNote,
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
import { useImageModelsCatalog } from "@/lib/image-model-store";
import { ImageModelTrainerModal } from "@/components/image-model-trainer-modal";
import {
  PresentationTemplatePicker,
  TemplateMotifBackdrop,
} from "@/components/presentation-template-picker";
import {
  getTemplateById,
  type PresentationTemplateSpec,
} from "@/lib/presentation-templates";

export const Route = createFileRoute("/_authenticated/presentations/$id")({
  validateSearch: (
    search: Record<string, unknown>,
  ): {
    share?: string;
    image?: string;
    img?: string;
    forwardedImage?: string;
  } => ({
    share: typeof search.share === "string" ? search.share : undefined,
    image: typeof search.image === "string" ? search.image : undefined,
    img: typeof search.img === "string" ? search.img : undefined,
    forwardedImage: typeof search.forwardedImage === "string" ? search.forwardedImage : undefined,
  }),
  component: DeckPage,
});

interface ThemeSpec {
  id: string;
  name: string;
  bg: string;
  fg: string;
  mutedFg: string;
  accent: string;
  cardBg: string;
  surfaceBg: string;
  border: string;
  isLight: boolean;
  pptBg: string;
  pptFg: string;
  pptAccent: string;
}

const THEMES: ThemeSpec[] = [
  {
    id: "midnight",
    name: "Midnight Sapphire (MyGen)",
    bg: "linear-gradient(135deg, #070e20 0%, #0c1938 52%, #15224e 100%)",
    fg: "#ffffff",
    mutedFg: "rgba(191, 219, 254, 0.86)",
    accent: "#38bdf8",
    cardBg: "rgba(12, 25, 56, 0.88)",
    surfaceBg: "rgba(56, 189, 248, 0.12)",
    border: "rgba(96, 165, 250, 0.28)",
    isLight: false,
    pptBg: "070E20",
    pptFg: "FFFFFF",
    pptAccent: "38BDF8",
  },
  {
    id: "cobalt",
    name: "Cobalt Horizon",
    bg: "linear-gradient(135deg, #081226 0%, #102a5c 50%, #1d4ed8 100%)",
    fg: "#ffffff",
    mutedFg: "rgba(219, 234, 254, 0.88)",
    accent: "#60a5fa",
    cardBg: "rgba(8, 18, 38, 0.78)",
    surfaceBg: "rgba(255, 255, 255, 0.1)",
    border: "rgba(147, 197, 253, 0.3)",
    isLight: false,
    pptBg: "081226",
    pptFg: "FFFFFF",
    pptAccent: "60A5FA",
  },
  {
    id: "slate",
    name: "Obsidian Slate",
    bg: "linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%)",
    fg: "#ffffff",
    mutedFg: "rgba(226, 232, 240, 0.85)",
    accent: "#38bdf8",
    cardBg: "rgba(30, 41, 59, 0.88)",
    surfaceBg: "rgba(255, 255, 255, 0.08)",
    border: "rgba(203, 213, 225, 0.24)",
    isLight: false,
    pptBg: "0F172A",
    pptFg: "FFFFFF",
    pptAccent: "38BDF8",
  },
  {
    id: "teal",
    name: "Deep Teal",
    bg: "linear-gradient(135deg, #053b3b 0%, #0a4f4d 50%, #0d5c5a 100%)",
    fg: "#ffffff",
    mutedFg: "rgba(204, 251, 241, 0.85)",
    accent: "#5eead4",
    cardBg: "rgba(10, 79, 77, 0.85)",
    surfaceBg: "rgba(255, 255, 255, 0.08)",
    border: "rgba(94, 234, 212, 0.25)",
    isLight: false,
    pptBg: "053B3B",
    pptFg: "FFFFFF",
    pptAccent: "5EEAD4",
  },
  {
    id: "forest",
    name: "Emerald Forest",
    bg: "linear-gradient(135deg, #062c1d 0%, #0e442d 50%, #166534 100%)",
    fg: "#ffffff",
    mutedFg: "rgba(220, 252, 231, 0.86)",
    accent: "#86efac",
    cardBg: "rgba(14, 68, 45, 0.85)",
    surfaceBg: "rgba(255, 255, 255, 0.08)",
    border: "rgba(134, 239, 172, 0.25)",
    isLight: false,
    pptBg: "062C1D",
    pptFg: "FFFFFF",
    pptAccent: "86EFAC",
  },
  {
    id: "cyber",
    name: "Cyber Neon",
    bg: "linear-gradient(135deg, #09090b 0%, #18181b 50%, #27272a 100%)",
    fg: "#ecfdf5",
    mutedFg: "rgba(167, 243, 208, 0.8)",
    accent: "#4ade80",
    cardBg: "rgba(24, 24, 27, 0.9)",
    surfaceBg: "rgba(74, 222, 128, 0.1)",
    border: "rgba(74, 222, 128, 0.3)",
    isLight: false,
    pptBg: "09090B",
    pptFg: "ECFDF5",
    pptAccent: "4ADE80",
  },
  {
    id: "ivory",
    name: "Editorial Ivory",
    bg: "linear-gradient(135deg, #faf8f5 0%, #f5f2eb 50%, #ede8dc 100%)",
    fg: "#18181b",
    mutedFg: "#52525b",
    accent: "#0f766e",
    cardBg: "rgba(255, 255, 255, 0.88)",
    surfaceBg: "rgba(24, 24, 27, 0.06)",
    border: "rgba(24, 24, 27, 0.14)",
    isLight: true,
    pptBg: "FAF8F5",
    pptFg: "18181B",
    pptAccent: "0F766E",
  },
  {
    id: "paper",
    name: "Clean Paper",
    bg: "linear-gradient(135deg, #ffffff 0%, #f8fafc 50%, #f1f5f9 100%)",
    fg: "#0f172a",
    mutedFg: "#475569",
    accent: "#0284c7",
    cardBg: "rgba(255, 255, 255, 0.94)",
    surfaceBg: "rgba(15, 23, 42, 0.05)",
    border: "rgba(15, 23, 42, 0.14)",
    isLight: true,
    pptBg: "FFFFFF",
    pptFg: "0F172A",
    pptAccent: "0284C7",
  },
];

const SLIDE_LAYOUT_TEMPLATES = [
  {
    id: "hero" as const,
    name: "Cover & Title",
    desc: "Bold centered headline with subtitle and visual backdrop",
    icon: Sparkle,
    initial: {
      title: "Executive Strategic Overview",
      subtitle: "Accelerating Growth & Next-Gen Innovation",
      bullets: ["Core Vision & Opportunity", "Key Deliverables & Action Items"],
      slide_layout: "hero" as const,
    },
  },
  {
    id: "split" as const,
    name: "Two-Column Split",
    desc: "Structured bullets on left, visual showcase on right",
    icon: Columns2,
    initial: {
      title: "Core Architecture & Capabilities",
      bullets: [
        "**Scalable Foundation**: Modular, high-throughput backend services",
        "**Intuitive Interface**: Seamless user experience and accessibility",
        "**Real-Time Sync**: Persistent state across devices",
      ],
      slide_layout: "split" as const,
    },
  },
  {
    id: "cards" as const,
    name: "Three-Card Grid",
    desc: "Three clean glass cards highlighting value pillars",
    icon: LayoutGrid,
    initial: {
      title: "Three Pillars of Innovation",
      bullets: [
        "**Speed to Market**: Faster execution cycles with automated delivery",
        "**Enterprise Security**: Clean isolation and access controls",
        "**Actionable Insights**: Predictive metrics & reporting",
      ],
      slide_layout: "cards" as const,
    },
  },
  {
    id: "timeline" as const,
    name: "Timeline & Roadmap",
    desc: "Chronological milestone sequence with phase badges",
    icon: Calendar,
    initial: {
      title: "Strategic Rollout Roadmap",
      bullets: [
        "**Phase 1**: Foundation & scoping",
        "**Phase 2**: Core delivery & validation",
        "**Phase 3**: Global scale & measurement",
      ],
      timeline_steps: [
        { date: "Q1 2026", label: "Architecture", text: "Foundation setup & verification" },
        { date: "Q2 2026", label: "Beta Pilot", text: "Targeted customer rollout & feedback" },
        { date: "Q3 2026", label: "Enterprise Scale", text: "Full production availability" },
      ],
      slide_layout: "timeline" as const,
    },
  },
  {
    id: "stats" as const,
    name: "Metrics & Big Number",
    desc: "Bold KPI callout for impact and growth benchmarks",
    icon: TrendingUp,
    initial: {
      title: "Measurable Business Impact",
      stat_number: "94.8%",
      stat_label: "Efficiency & Speed Increase",
      bullets: [
        "**Reduced Overhead**: Automated end-to-end pipelines",
        "**Stronger Retention**: Record engagement across cohorts",
      ],
      slide_layout: "stats" as const,
    },
  },
  {
    id: "comparison" as const,
    name: "Comparison Matrix",
    desc: "Side-by-side comparison columns",
    icon: Columns,
    initial: {
      title: "Market Approach Comparison",
      bullets: ["Comparing legacy workflows with modern unified architecture"],
      comparison_columns: [
        {
          title: "Legacy Workflow",
          points: ["Manual static edits", "Fragmented tooling", "Delayed turnarounds"],
        },
        {
          title: "Modern Solution",
          points: ["Real-time automated workflow", "Interactive 16:9 canvas", "Instant PPTX/PDF export"],
          accent: "#38bdf8",
        },
      ],
      slide_layout: "comparison" as const,
    },
  },
  {
    id: "quote" as const,
    name: "Quote & Proof",
    desc: "Featured quote callout with attribution",
    icon: Quote,
    initial: {
      title: "Leadership Perspective",
      bullets: [
        "“Clarity of storytelling paired with disciplined execution is the fastest multiplier for any team.”",
      ],
      quote_author: "Executive Strategy Council",
      quote_role: "Annual Summit",
      slide_layout: "quote" as const,
    },
  },
  {
    id: "standard" as const,
    name: "Standard Classic",
    desc: "Universal slide with headline, bullets, and media",
    icon: FileText,
    initial: {
      title: "Key Takeaways & Next Steps",
      bullets: [
        "Align stakeholders around top Q1 priorities",
        "Track core KPIs across execution phases",
        "Confirm immediate action owners",
      ],
      slide_layout: "standard" as const,
    },
  },
];

const WORLD_CLASS_DECK_FRAMEWORKS = [
  {
    id: "sequoia",
    name: "Sequoia 10-Slide Pitch",
    desc: "Investor arc: Purpose -> Problem -> Solution -> Traction -> Roadmap",
    instruction:
      "Restructure this entire presentation using the Sequoia Capital & YC Investor Pitch framework: crisp action titles, strong quantified proof, clear comparison vs legacy alternatives, and concrete milestones.",
  },
  {
    id: "apple",
    name: "Apple Keynote Rule-of-Three",
    desc: "Ultra-punchy headlines, high contrast, minimal bullet density",
    instruction:
      "Restructure this entire presentation in Apple Keynote style: ultra-short punchy headlines (3-6 words), Rule-of-Three card pillars, crisp dramatic stats, and natural conversational presenter notes.",
  },
  {
    id: "mckinsey",
    name: "McKinsey Pyramid Strategy",
    desc: "Every slide title states the executive takeaway & proof",
    instruction:
      "Restructure this entire presentation using the McKinsey Pyramid Principle: rewrite every slide title into a complete insight-driven Action Title, quantify impact on stats slides, and tighten bullets for boardroom clarity.",
  },
  {
    id: "qbr",
    name: "SaaS QBR & Metrics Story",
    desc: "ROI wins, adoption benchmarks, and next-quarter priorities",
    instruction:
      "Restructure this presentation into a SaaS Quarterly Business Review (QBR) covering executive wins, ROI KPIs, comparison progress, and a 3-phase next-quarter roadmap.",
  },
];

type DockTab =
  | "templates"
  | "elements"
  | "text"
  | "brand"
  | "upload"
  | "tools"
  | "projects"
  | "apps"
  | "audio"
  | "voice"
  | null;

function hexToPptColor(hex: string | undefined, fallback: string): string {
  const clean = (hex || "").replace(/^#/, "").trim();
  return /^[0-9a-fA-F]{6}$/.test(clean) ? clean.toUpperCase() : fallback;
}

function isHexLight(hex: string | undefined): boolean | null {
  const clean = (hex || "").replace(/^#/, "").trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62;
}

function renderFormattedBullet(text: string, accentColor?: string) {
  if (!text) return null;
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong
          key={idx}
          className="font-bold"
          style={accentColor ? { color: accentColor } : undefined}
        >
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function DeckPage() {
  const { id } = Route.useParams();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const getFn = useServerFn(getPresentation);
  const updFn = useServerFn(updatePresentation);
  const copilotFn = useServerFn(chatWithSlideCopilot);
  const illustrateFn = useServerFn(illustrateDeck);
  const genSlideImgFn = useServerFn(generateSlideImage);
  const editSlideImgFn = useServerFn(editSlideImage);
  const genSlideVideoFn = useServerFn(generateSlideVideo);
  const publishDeckFn = useServerFn(publishPresentationUrl);
  const editDeckFn = useServerFn(editPresentationDeck);

  const localTarget = useMemo(
    () => loadAllPresentations().find((d) => d.id === id),
    [id],
  );

  const { data: serverData } = useQuery({
    queryKey: ["presentation", id],
    queryFn: () => getFn({ data: { id } }),
    initialData: localTarget
      ? {
          id: localTarget.id,
          title: localTarget.title,
          topic: localTarget.topic || localTarget.title,
          slides: localTarget.slides,
          template_id: localTarget.templateId ?? null,
          video_url: localTarget.video_url ?? null,
          updated_at: localTarget.updated_at,
        }
      : undefined,
  });

  const [currentDeck, setCurrentDeck] = useState<PresentationDeckItem | null>(() => {
    if (localTarget) return localTarget;
    if (!serverData) return null;
    const normalizedSlides = Array.isArray(serverData.slides)
      ? (serverData.slides as unknown as PresentationDeckItem["slides"])
      : [];
    return {
      id: serverData.id,
      title: serverData.title,
      slides: normalizedSlides,
      sharedWith: [],
      updated_at: serverData.updated_at || new Date().toISOString(),
    };
  });

  const [slides, setSlides] = useState<Slide[]>(() => {
    return (localTarget?.slides ||
      serverData?.slides || [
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

  // Template Engine & Brand Kit state
  const [templateId, setTemplateId] = useState<string>(
    () => localTarget?.templateId || localTarget?.themeId || "tpl_midnight__executive__mesh__executive_brief",
  );
  const activeTemplate = useMemo<PresentationTemplateSpec>(
    () => getTemplateById(templateId),
    [templateId],
  );
  const [theme, setTheme] = useState<ThemeSpec>(() => {
    const saved = localTarget?.themeId ? THEMES.find((t) => t.id === localTarget.themeId) : undefined;
    return saved || THEMES[0];
  });
  const [customBgColor, setCustomBgColor] = useState<string>(() => localTarget?.customBgColor || "");
  const [customTextColor, setCustomTextColor] = useState<string>(() => localTarget?.customTextColor || "");
  const [customAccentColor, setCustomAccentColor] = useState<string>(() => localTarget?.customAccentColor || "");

  const effectiveTheme = useMemo<ThemeSpec>(() => {
    const tp = activeTemplate.palette;
    const base: ThemeSpec = {
      id: activeTemplate.id,
      name: activeTemplate.name,
      bg: activeTemplate.bgCss,
      fg: tp.fg,
      mutedFg: tp.mutedFg,
      accent: tp.accent,
      cardBg: tp.cardBg,
      surfaceBg: tp.surfaceBg,
      border: tp.border,
      isLight: tp.isLight,
      pptBg: tp.pptBg,
      pptFg: tp.pptFg,
      pptAccent: tp.pptAccent,
    };
    if (!customBgColor && !customTextColor && !customAccentColor) return base;
    const bgLight = customBgColor ? isHexLight(customBgColor) : null;
    const resolvedLight = bgLight !== null ? bgLight : base.isLight;
    const resolvedFg = customTextColor || (bgLight !== null ? (bgLight ? "#0f172a" : "#ffffff") : base.fg);
    return {
      ...base,
      isLight: resolvedLight,
      bg: customBgColor || base.bg,
      fg: resolvedFg,
      mutedFg:
        bgLight !== null
          ? bgLight
            ? "rgba(15, 23, 42, 0.72)"
            : "rgba(219, 234, 254, 0.86)"
          : base.mutedFg,
      cardBg:
        bgLight !== null
          ? bgLight
            ? "rgba(255, 255, 255, 0.88)"
            : "rgba(12, 25, 56, 0.82)"
          : base.cardBg,
      surfaceBg:
        bgLight !== null
          ? bgLight
            ? "rgba(15, 23, 42, 0.06)"
            : "rgba(56, 189, 248, 0.12)"
          : base.surfaceBg,
      border:
        bgLight !== null
          ? bgLight
            ? "rgba(15, 23, 42, 0.16)"
            : "rgba(148, 163, 184, 0.28)"
          : base.border,
      accent: customAccentColor || base.accent,
      pptBg: customBgColor ? hexToPptColor(customBgColor, base.pptBg) : base.pptBg,
      pptFg: hexToPptColor(resolvedFg, base.pptFg),
      pptAccent: customAccentColor ? hexToPptColor(customAccentColor, base.pptAccent) : base.pptAccent,
    };
  }, [activeTemplate, customBgColor, customTextColor, customAccentColor]);

  // Dock & Menus
  const [activeDock, setActiveDock] = useState<DockTab>(null);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const [showNotesBar, setShowNotesBar] = useState(true);
  const [textAlign, setTextAlign] = useState<"left" | "center" | "right">("left");
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  // Undo / Redo History
  const [history, setHistory] = useState<Slide[][]>([slides]);
  const [historyIdx, setHistoryIdx] = useState(0);

  // Copilot + Full-Deck AI Editor state (MyGen)
  const [copilotInput, setCopilotInput] = useState("");
  const [isCopilotThinking, setIsCopilotThinking] = useState(false);
  const [copilotMessages, setCopilotMessages] = useState<Array<{ role: "user" | "assistant"; text: string }>>([
    {
      role: "assistant",
      text: "Ask me to rewrite this slide, add a timeline/comparison layout, generate slide art or video, or edit your whole presentation at once.",
    },
  ]);
  const [deckEditInstruction, setDeckEditInstruction] = useState("");
  const [isEditingWholeDeck, setIsEditingWholeDeck] = useState(false);

  // Visual, Video & publishing state (Imagination Studio connected)
  const [visualStudioMode, setVisualStudioMode] = useState<"image" | "video">("image");
  const [isIllustratingAll, setIsIllustratingAll] = useState(false);
  const [slideImagePrompt, setSlideImagePrompt] = useState("");
  const [isGeneratingSlideImg, setIsGeneratingSlideImg] = useState(false);
  const [slideVideoPrompt, setSlideVideoPrompt] = useState("");
  const [isGeneratingSlideVideo, setIsGeneratingSlideVideo] = useState(false);
  const [isTrainerOpen, setIsTrainerOpen] = useState(false);
  const {
    allSelectableModels: imageModels,
    trainedModels,
    activeModelId: activeImageModelId,
    selectModel: selectImageModel,
  } = useImageModelsCatalog();
  const activeTrainedModel = useMemo(
    () =>
      activeImageModelId.startsWith("trained:")
        ? trainedModels.find((m) => `trained:${m.id}` === activeImageModelId)
        : undefined,
    [activeImageModelId, trainedModels],
  );
  const [publishingUrl, setPublishingUrl] = useState(false);
  const [publishedDeckUrl, setPublishedDeckUrl] = useState<string | null>(null);
  const [savedAssets, setSavedAssets] = useState(() => loadAllPresentationAssets());

  // Audio & AI Voice state
  const [speaking, setSpeaking] = useState(false);
  const [voiceRate, setVoiceRate] = useState<number>(1.0);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceUri, setSelectedVoiceUri] = useState<string>("");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const copilotScrollRef = useRef<HTMLDivElement>(null);
  const prevDeckIdRef = useRef<string>(id);
  const appliedForwardedRef = useRef<string | null>(null);

  const isViewOnly = Boolean(search.share === "view");
  const slide = slides[currentIdx] || slides[0] || { title: "", bullets: [] };

  // Load saved assets listener
  useEffect(() => {
    const refresh = () => setSavedAssets(loadAllPresentationAssets());
    window.addEventListener("myaipro_presentation_assets_updated", refresh);
    return () => window.removeEventListener("myaipro_presentation_assets_updated", refresh);
  }, []);

  // Load speechSynthesis voices
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      if (list.length > 0) setAvailableVoices(list);
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  // Reset all deck state when navigating between decks
  useEffect(() => {
    if (prevDeckIdRef.current === id) return;
    prevDeckIdRef.current = id;
    appliedForwardedRef.current = null;

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
    setPresent(false);
    setActiveDock(null);
    setIsMoreMenuOpen(false);
    setPublishedDeckUrl(null);
    setDirty(false);
    setCurrentIdx(0);

    const freshTarget = loadAllPresentations().find((d) => d.id === id);
    if (freshTarget) {
      const targetSlides = (
        freshTarget.slides?.length
          ? freshTarget.slides
          : [
              {
                title: "Executive Strategic Overview",
                subtitle: "Accelerating Innovation",
                bullets: ["Add key strategy point or research finding"],
                slide_layout: "hero" as const,
              },
            ]
      ) as Slide[];
      setCurrentDeck(freshTarget);
      setSlides(targetSlides);
      setTitle(freshTarget.title || "Presentation Deck");
      setTheme(THEMES.find((t) => t.id === freshTarget.themeId) || THEMES[0]);
      setTemplateId(freshTarget.templateId || freshTarget.themeId || "tpl_midnight__executive__mesh__executive_brief");
      setCustomBgColor(freshTarget.customBgColor || "");
      setCustomTextColor(freshTarget.customTextColor || "");
      setCustomAccentColor(freshTarget.customAccentColor || "");
      setHistory([targetSlides]);
      setHistoryIdx(0);
    } else {
      setCurrentDeck(null);
      setTheme(THEMES[0]);
      setTemplateId("tpl_midnight__executive__mesh__executive_brief");
      setCustomBgColor("");
      setCustomTextColor("");
      setCustomAccentColor("");
    }
  }, [id]);

  // Sync async serverData when deck isn't loaded locally
  useEffect(() => {
    if (!serverData || dirty || serverData.id !== id) return;
    const serverSlides = Array.isArray(serverData.slides) ? (serverData.slides as Slide[]) : [];
    if (serverSlides.length > 0 && (!localTarget || currentDeck?.id !== serverData.id)) {
      setSlides(serverSlides);
      setTitle(serverData.title || "Presentation Deck");
      if ((serverData as any).template_id) {
        setTemplateId(String((serverData as any).template_id));
      }
      setHistory([serverSlides]);
      setHistoryIdx(0);
      setCurrentDeck({
        id: serverData.id,
        title: serverData.title || "Presentation Deck",
        topic: serverData.topic || serverData.title,
        slides: serverSlides,
        templateId: (serverData as any).template_id || undefined,
        sharedWith: [],
        updated_at: serverData.updated_at || new Date().toISOString(),
      });
    }
  }, [serverData, dirty, localTarget, currentDeck?.id, id]);

  // Accept forwarded image URLs from Chat/Canvas once per navigation
  useEffect(() => {
    const incoming =
      search.forwardedImage || search.image || search.img || getPendingForwardedImage();
    const key = incoming ? `${id}:${incoming}` : null;
    if (incoming && key && appliedForwardedRef.current !== key && slides[currentIdx]) {
      appliedForwardedRef.current = key;
      clearPendingForwardedImage();
      if (slides[currentIdx].image_url !== incoming) {
        const next = [...slides];
        next[currentIdx] = {
          ...next[currentIdx],
          image_url: incoming,
          image_scale: 85,
          image_align: "center",
          image_fit: "cover",
        };
        setSlides(next);
        setHistory((prev) => [...prev.slice(0, historyIdx + 1), next]);
        setHistoryIdx((prev) => prev + 1);
        setDirty(true);
        toast.success("Inserted forwarded image onto slide!");
      }
    }
  }, [id, search.forwardedImage, search.image, search.img, currentIdx, slides, historyIdx]);

  // History management
  const pushHistory = useCallback(
    (nextSlides: Slide[]) => {
      setHistory((prev) => [...prev.slice(0, historyIdx + 1), nextSlides]);
      setHistoryIdx((prev) => prev + 1);
    },
    [historyIdx],
  );

  const handleUndo = useCallback(() => {
    if (historyIdx > 0) {
      const prevIdx = historyIdx - 1;
      setHistoryIdx(prevIdx);
      setSlides(history[prevIdx]);
      setDirty(true);
      toast.info("Undid change");
    }
  }, [history, historyIdx]);

  const handleRedo = useCallback(() => {
    if (historyIdx < history.length - 1) {
      const nextIdx = historyIdx + 1;
      setHistoryIdx(nextIdx);
      setSlides(history[nextIdx]);
      setDirty(true);
      toast.info("Redid change");
    }
  }, [history, historyIdx]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (present) {
        if (e.key === "ArrowRight" || e.key === " ") {
          e.preventDefault();
          setCurrentIdx((i) => Math.min(slides.length - 1, i + 1));
          return;
        }
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          setCurrentIdx((i) => Math.max(0, i - 1));
          return;
        }
        if (e.key === "Escape") {
          setPresent(false);
          return;
        }
      }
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
        setIsMoreMenuOpen(false);
        setActiveDock(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleUndo, handleRedo, present, slides.length]);

  useEffect(() => {
    if (copilotScrollRef.current) {
      copilotScrollRef.current.scrollTop = copilotScrollRef.current.scrollHeight;
    }
  }, [copilotMessages, activeDock]);

  function updateCurrentSlide(patch: Partial<Slide>) {
    if (isViewOnly) return;
    const next = [...slides];
    next[currentIdx] = { ...next[currentIdx], ...patch };
    setSlides(next);
    pushHistory(next);
    setDirty(true);
  }

  function addSlideWithTemplate(template: (typeof SLIDE_LAYOUT_TEMPLATES)[number]) {
    if (isViewOnly) return;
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
    toast.success(`Inserted "${template.name}" slide`);
  }

  function duplicateSlide(idx = currentIdx) {
    if (isViewOnly || !slides[idx]) return;
    const clone = JSON.parse(JSON.stringify(slides[idx])) as Slide;
    clone.title = `${clone.title || "Slide"} (Copy)`;
    const next = [...slides];
    next.splice(idx + 1, 0, clone);
    setSlides(next);
    pushHistory(next);
    setCurrentIdx(idx + 1);
    setDirty(true);
    toast.success("Slide duplicated");
  }

  function removeSlide(idx = currentIdx) {
    if (isViewOnly) return;
    if (slides.length <= 1) {
      toast.error("Presentations must have at least one slide.");
      return;
    }
    const next = slides.filter((_, i) => i !== idx);
    setSlides(next);
    pushHistory(next);
    setCurrentIdx(Math.max(0, Math.min(idx, next.length - 1)));
    setDirty(true);
    toast.success("Slide deleted");
  }

  function moveSlide(idx: number, direction: "up" | "down") {
    if (isViewOnly) return;
    if ((direction === "up" && idx === 0) || (direction === "down" && idx === slides.length - 1)) return;
    const targetIdx = direction === "up" ? idx - 1 : idx + 1;
    const next = [...slides];
    const tmp = next[idx];
    next[idx] = next[targetIdx];
    next[targetIdx] = tmp;
    setSlides(next);
    pushHistory(next);
    setCurrentIdx(targetIdx);
    setDirty(true);
  }

  // Save changes to server + local storage
  const saveMut = useMutation({
    mutationFn: async (override?: { title?: string; slides?: Slide[] }) => {
      const saveTitle = override?.title ?? title;
      const saveSlides = override?.slides ?? slides;
      setIsSaving(true);
      await updFn({
        data: {
          id,
          title: saveTitle,
          slides: saveSlides,
          templateId,
        },
      }).catch(() => {});

      const freshLocal = loadAllPresentations();
      const updatedItem: PresentationDeckItem = {
        id,
        title: saveTitle,
        slides: saveSlides,
        topic: currentDeck?.topic || saveTitle,
        ownerEmail: currentDeck?.ownerEmail || getCurrentUserEmail(),
        templateId,
        themeId: activeTemplate.palette.id || theme.id,
        customBgColor: customBgColor || undefined,
        customTextColor: customTextColor || undefined,
        customAccentColor: customAccentColor || undefined,
        cover: saveSlides[0]?.image_url || currentDeck?.cover || null,
        slideCount: saveSlides.length,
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
      toast.success("Presentation saved!");
    },
    onError: (err: any) => {
      setIsSaving(false);
      toast.error(err?.message || "Failed to save presentation");
    },
  });

  // Full-deck AI editor (edits entire presentation coherently)
  async function handleEditWholeDeck(customInstruction?: string) {
    const instruction = (customInstruction ?? deckEditInstruction).trim();
    if (!instruction || isEditingWholeDeck) return;
    setIsEditingWholeDeck(true);
    try {
      const res = await editDeckFn({
        data: {
          id,
          title,
          slides,
          instruction,
        },
      });
      if (res?.slides?.length) {
        setTitle(res.title || title);
        setSlides(res.slides);
        pushHistory(res.slides);
        setCurrentIdx((idx) => Math.min(idx, res.slides.length - 1));
        setDeckEditInstruction("");
        setDirty(false);
        saveMut.mutate({ title: res.title || title, slides: res.slides });
        toast.success(res.summary || "Entire deck updated by MyGen!");
      }
    } catch (err: any) {
      toast.error(err?.message || "Could not apply deck-wide AI edit");
    } finally {
      setIsEditingWholeDeck(false);
    }
  }

  // Single-slide AI Copilot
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
          imageModel: activeImageModelId,
          trainedStyleProfile: activeTrainedModel?.styleProfile,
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
          { role: "assistant", text: res.message || "Applied changes to this slide." },
        ]);
        toast.success("Slide updated with AI Copilot!");
      } else {
        setCopilotMessages((prev) => [
          ...prev,
          { role: "assistant", text: res.message || "Could not apply changes. Try another instruction." },
        ]);
      }
    } catch {
      setCopilotMessages((prev) => [
        ...prev,
        { role: "assistant", text: "AI connection issue — please try again." },
      ]);
    } finally {
      setIsCopilotThinking(false);
    }
  }

  // Upload image to active slide
  async function handleUploadImage(file: File) {
    try {
      const compressed = await compressImageToDataUrl(file, 1280, 0.85);
      savePresentationAsset({ url: compressed.dataUrl, name: file.name, source: "upload" });
      updateCurrentSlide({
        image_url: compressed.dataUrl,
        image_size: "medium",
        image_scale: 85,
        image_align: "center",
        image_fit: "cover",
      });
      toast.success("Added image to active slide!");
    } catch {
      toast.error("Could not process image upload");
    }
  }

  // Rasterize SVG or WebP to PNG for reliable PPTX embedding
  async function rasterizeDataUrlToPng(url: string): Promise<string | null> {
    if (typeof window === "undefined") return null;
    if (/^data:image\/(png|jpeg|jpg);/i.test(url)) return url;
    if (!url.startsWith("data:image/svg+xml") && !url.startsWith("data:image/webp")) return null;
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement("canvas");
          canvas.width = 960;
          canvas.height = 540;
          const ctx = canvas.getContext("2d");
          if (!ctx) return resolve(null);
          ctx.drawImage(img, 0, 0, 960, 540);
          resolve(canvas.toDataURL("image/png"));
        } catch {
          resolve(null);
        }
      };
      img.onerror = () => resolve(null);
      img.src = url;
    });
  }

  // Export PPTX across all 8 structured layouts
  async function downloadPPT() {
    try {
      const { default: PptxGenJS } = await import("pptxgenjs");
      const pptx = new PptxGenJS();
      pptx.title = title;
      pptx.layout = "LAYOUT_16x9";

      const cardFillColor = customBgColor
        ? (effectiveTheme.isLight ? "F8FAFC" : "0C1938")
        : activeTemplate.palette.pptCardBg;
      const mutedColor = customBgColor
        ? (effectiveTheme.isLight ? "475569" : "CBD5E1")
        : activeTemplate.palette.pptMuted;
      const hFont = activeTemplate.typography.pptHeadingFont || "Calibri";
      const bFont = activeTemplate.typography.pptBodyFont || "Calibri";

      for (let idx = 0; idx < slides.length; idx++) {
        const s = slides[idx];
        const pSlide = pptx.addSlide();
        pSlide.background = { color: effectiveTheme.pptBg };

        // Subtle motif accent element matching web template
        if (activeTemplate.motif.id === "sidebar") {
          pSlide.addShape(pptx.ShapeType.rect, {
            x: 0,
            y: 0,
            w: 0.14,
            h: 5.625,
            fill: { color: effectiveTheme.pptAccent },
            line: { type: "none" },
          });
        } else if (activeTemplate.motif.id === "frame") {
          pSlide.addShape(pptx.ShapeType.rect, {
            x: 0.25,
            y: 0.22,
            w: 9.5,
            h: 5.18,
            fill: { type: "none" },
            line: { color: effectiveTheme.pptAccent, pt: 0.75, transparency: 55 },
          });
        } else {
          pSlide.addShape(pptx.ShapeType.rect, {
            x: 0.65,
            y: 0.26,
            w: 0.55,
            h: 0.05,
            fill: { color: effectiveTheme.pptAccent },
            line: { type: "none" },
          });
        }

        const isHero = s.slide_layout === "hero";
        const slidePptAlign = s.text_align || (isHero ? "center" : "left");
        pSlide.addText(s.title || `Slide ${idx + 1}`, {
          x: 0.65,
          y: isHero ? 1.65 : 0.42,
          w: 8.7,
          h: 0.85,
          fontSize: isHero ? 34 : 23,
          bold: true,
          color: effectiveTheme.pptFg,
          fontFace: hFont,
          align: slidePptAlign,
        });

        if (s.subtitle) {
          pSlide.addText(s.subtitle, {
            x: 0.65,
            y: isHero ? 2.6 : 1.16,
            w: 8.7,
            h: 0.45,
            fontSize: 13.5,
            color: effectiveTheme.pptAccent,
            fontFace: bFont,
            align: slidePptAlign,
          });
        }

        const bodyTopY = s.subtitle ? 1.75 : 1.45;

        if (s.slide_layout === "cards" && (s.bullets?.length || 0) > 0) {
          const cardItems = (s.bullets || []).slice(0, 4);
          const countCards = cardItems.length;
          const totalW = 8.7;
          const gap = 0.22;
          const cardW = (totalW - gap * (countCards - 1)) / countCards;

          cardItems.forEach((b, cIdx) => {
            const cx = 0.65 + cIdx * (cardW + gap);
            pSlide.addShape(pptx.ShapeType.roundRect, {
              x: cx,
              y: bodyTopY,
              w: cardW,
              h: 2.95,
              fill: { color: cardFillColor },
              line: { color: effectiveTheme.pptAccent, pt: 1 },
              rectRadius: 0.12,
            });
            pSlide.addText(`0${cIdx + 1}`, {
              x: cx + 0.18,
              y: bodyTopY + 0.18,
              w: 0.8,
              h: 0.35,
              fontSize: 13,
              bold: true,
              color: effectiveTheme.pptAccent,
              fontFace: "Calibri",
            });
            pSlide.addText(b.replace(/\*\*/g, ""), {
              x: cx + 0.18,
              y: bodyTopY + 0.65,
              w: cardW - 0.36,
              h: 2.1,
              fontSize: countCards === 4 ? 11.5 : 12.5,
              color: effectiveTheme.pptFg,
              fontFace: "Calibri",
              valign: "top",
            });
          });
        } else if (s.slide_layout === "timeline") {
          const steps =
            s.timeline_steps && s.timeline_steps.length > 0
              ? s.timeline_steps.slice(0, 4)
              : (s.bullets || []).slice(0, 4).map((b, i) => ({
                  date: `Phase ${i + 1}`,
                  label: `Stage ${i + 1}`,
                  text: b.replace(/\*\*/g, ""),
                }));
          const countSteps = Math.max(1, steps.length);
          const totalW = 8.7;
          const gap = 0.22;
          const stepW = (totalW - gap * (countSteps - 1)) / countSteps;

          steps.forEach((step, tIdx) => {
            const sx = 0.65 + tIdx * (stepW + gap);
            pSlide.addShape(pptx.ShapeType.roundRect, {
              x: sx,
              y: bodyTopY,
              w: stepW,
              h: 2.95,
              fill: { color: cardFillColor },
              line: { color: effectiveTheme.pptAccent, pt: 1 },
              rectRadius: 0.12,
            });
            pSlide.addText((step.date || `Phase ${tIdx + 1}`).toUpperCase(), {
              x: sx + 0.18,
              y: bodyTopY + 0.18,
              w: stepW - 0.36,
              h: 0.35,
              fontSize: 10.5,
              bold: true,
              color: effectiveTheme.pptAccent,
              fontFace: "Calibri",
            });
            pSlide.addText(step.label || "", {
              x: sx + 0.18,
              y: bodyTopY + 0.6,
              w: stepW - 0.36,
              h: 0.45,
              fontSize: 13.5,
              bold: true,
              color: effectiveTheme.pptFg,
              fontFace: "Calibri",
            });
            pSlide.addText((step.text || "").replace(/\*\*/g, ""), {
              x: sx + 0.18,
              y: bodyTopY + 1.15,
              w: stepW - 0.36,
              h: 1.65,
              fontSize: 11.5,
              color: mutedColor,
              fontFace: "Calibri",
              valign: "top",
            });
          });
        } else if (s.slide_layout === "comparison") {
          const cols =
            s.comparison_columns && s.comparison_columns.length > 0
              ? s.comparison_columns.slice(0, 2)
              : [
                  { title: "Baseline", points: (s.bullets || []).slice(0, 2) },
                  { title: "Modern Solution", points: (s.bullets || []).slice(1, 3), accent: "#38BDF8" },
                ];
          const colW = 4.2;
          cols.forEach((col, cIdx) => {
            const cx = 0.65 + cIdx * (colW + 0.3);
            pSlide.addShape(pptx.ShapeType.roundRect, {
              x: cx,
              y: bodyTopY,
              w: colW,
              h: 3.1,
              fill: { color: cardFillColor },
              line: { color: col.accent ? effectiveTheme.pptAccent : mutedColor, pt: 1 },
              rectRadius: 0.12,
            });
            pSlide.addText(col.title || "", {
              x: cx + 0.22,
              y: bodyTopY + 0.18,
              w: colW - 0.44,
              h: 0.45,
              fontSize: 15,
              bold: true,
              color: effectiveTheme.pptAccent,
              fontFace: "Calibri",
            });
            const pts = (col.points || []).map((pt) => ({
              text: pt.replace(/\*\*/g, ""),
              options: { fontSize: 12, color: effectiveTheme.pptFg, bullet: true },
            }));
            if (pts.length > 0) {
              pSlide.addText(pts, {
                x: cx + 0.22,
                y: bodyTopY + 0.72,
                w: colW - 0.44,
                h: 2.2,
                valign: "top",
              });
            }
          });
        } else if (s.slide_layout === "quote") {
          pSlide.addText(`“${(s.bullets?.[0] || "").replace(/^[“"]|[”"]$/g, "")}”`, {
            x: 1.0,
            y: 1.85,
            w: 8.0,
            h: 1.8,
            fontSize: 22,
            italic: true,
            color: effectiveTheme.pptFg,
            fontFace: "Georgia",
            align: "center",
            valign: "middle",
          });
          if (s.quote_author) {
            pSlide.addText(
              `${s.quote_author}${s.quote_role ? ` — ${s.quote_role}` : ""}`,
              {
                x: 1.0,
                y: 3.8,
                w: 8.0,
                h: 0.45,
                fontSize: 13,
                bold: true,
                color: effectiveTheme.pptAccent,
                align: "center",
              },
            );
          }
        } else {
          if (s.stat_number) {
            pSlide.addText(s.stat_number, {
              x: 0.65,
              y: 1.75,
              w: 4.5,
              h: 0.9,
              fontSize: 44,
              bold: true,
              color: effectiveTheme.pptAccent,
            });
            if (s.stat_label) {
              pSlide.addText(s.stat_label, {
                x: 0.65,
                y: 2.65,
                w: 5.0,
                h: 0.4,
                fontSize: 13,
                bold: true,
                color: effectiveTheme.pptFg,
              });
            }
          }

          if (s.bullets && s.bullets.length > 0) {
            const bulletTexts = s.bullets.map((b) => ({
              text: b.replace(/\*\*/g, ""),
              options: { fontSize: 13, color: effectiveTheme.pptFg, bullet: true },
            }));
            pSlide.addText(bulletTexts, {
              x: 0.65,
              y: s.stat_number ? 3.2 : isHero ? 3.25 : bodyTopY,
              w: s.image_url && !isHero ? 4.95 : 8.7,
              h: 3.2,
              valign: "top",
            });
          }

          if (s.image_url) {
            try {
              const imgBox = isHero
                ? { x: 0, y: 0, w: 10, h: 5.625 }
                : { x: 5.85, y: 1.75, w: 3.55, h: 2.55 };
              if (s.image_url.startsWith("http")) {
                pSlide.addImage({ path: s.image_url, ...imgBox });
              } else if (s.image_url.startsWith("data:image/")) {
                const pngData = await rasterizeDataUrlToPng(s.image_url);
                if (pngData) pSlide.addImage({ data: pngData, ...imgBox });
              }
            } catch {
              // ignore image embed errors
            }
          }
        }

        // Slide footer
        pSlide.addText(title, {
          x: 0.65,
          y: 5.18,
          w: 6.5,
          h: 0.28,
          fontSize: 9.5,
          color: mutedColor,
          fontFace: "Calibri",
        });
        pSlide.addText(`${idx + 1} / ${slides.length}`, {
          x: 7.5,
          y: 5.18,
          w: 1.85,
          h: 0.28,
          fontSize: 9.5,
          bold: true,
          color: effectiveTheme.pptAccent,
          align: "right",
          fontFace: "Calibri",
        });

        if (s.notes) pSlide.addNotes(s.notes);
      }

      await pptx.writeFile({ fileName: `${title.replace(/[^\w]+/g, "-") || "presentation"}.pptx` });
      toast.success("Downloaded PowerPoint (.pptx)!");
    } catch (e: any) {
      toast.error("Export failed: " + (e?.message || "Unknown error"));
    }
  }

  // Publish live URL
  async function handlePublishUrl() {
    setPublishingUrl(true);
    try {
      const res = await publishDeckFn({
        data: {
          id,
          title,
          slides,
          themeBg: effectiveTheme.bg,
          themeFg: effectiveTheme.fg,
          themeAccent: effectiveTheme.accent,
          themeCardBg: effectiveTheme.cardBg,
          themeBorder: effectiveTheme.border,
        },
      });
      setPublishedDeckUrl(res.url);
      toast.success(`Live URL published: ${res.url}`);
    } catch (err: any) {
      toast.error(err?.message || "Failed to publish URL");
    } finally {
      setPublishingUrl(false);
    }
  }

  // Generate or Edit Slide Visual with Selected Image Model
  async function handleGenerateOrEditSlideVisual(mode: "generate" | "edit") {
    const promptText =
      slideImagePrompt.trim() ||
      slide.visual_prompt ||
      `High-resolution editorial illustration for "${slide.title || title}"`;
    if (!promptText || isGeneratingSlideImg || isViewOnly) return;
    setIsGeneratingSlideImg(true);
    try {
      const res =
        mode === "edit" && slide.image_url
          ? await editSlideImgFn({
              data: {
                id,
                slideIndex: currentIdx,
                currentImageUrl: slide.image_url,
                editPrompt: promptText,
                imageModel: activeImageModelId,
                trainedStyleProfile: activeTrainedModel?.styleProfile,
              },
            })
          : await genSlideImgFn({
              data: {
                id,
                slideIndex: currentIdx,
                prompt: promptText,
                aspectRatio: "16:9",
                imageModel: activeImageModelId,
                trainedStyleProfile: activeTrainedModel?.styleProfile,
              },
            });
      if (res?.image_url) {
        updateCurrentSlide({
          image_url: res.image_url,
          image_size: slide.image_size || "medium",
          image_scale: slide.image_scale ?? 85,
          image_align: slide.image_align || "center",
          image_fit: slide.image_fit || "cover",
        });
        savePresentationAsset({
          url: res.image_url,
          name: `${slide.title || "Slide"} (${mode})`,
          source: "ai",
        });
        setSlideImagePrompt("");
        toast.success(mode === "edit" ? "Slide visual edited with AI!" : "Slide visual generated!");
      }
    } catch (err: any) {
      toast.error(err?.message || "Could not generate slide image");
    } finally {
      setIsGeneratingSlideImg(false);
    }
  }

  // Generate Slide Video via connected Imagination Studio video pipeline
  async function handleGenerateSlideVideo() {
    const promptText =
      slideVideoPrompt.trim() ||
      slide.video_prompt ||
      slide.visual_prompt ||
      `Cinematic motion backdrop illustrating "${slide.title || title}"`;
    if (!promptText || isGeneratingSlideVideo || isViewOnly) return;
    setIsGeneratingSlideVideo(true);
    try {
      const res = await genSlideVideoFn({
        data: {
          id,
          slideIndex: currentIdx,
          prompt: promptText,
        },
      });
      if (res?.ok && res.video_url) {
        updateCurrentSlide({
          video_url: res.video_url,
          video_prompt: promptText,
        });
        setSlideVideoPrompt("");
        toast.success("Slide video generated and embedded!");
      } else {
        toast.error(res?.error || "Could not generate slide video");
      }
    } catch (err: any) {
      toast.error(err?.message || "Could not generate slide video");
    } finally {
      setIsGeneratingSlideVideo(false);
    }
  }

  // AI Voice / Audio Narration
  function speakSlide(targetIndex = currentIdx) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      toast.error("Speech narration not supported in this browser.");
      return;
    }
    window.speechSynthesis.cancel();
    const s = slides[targetIndex] || slide;
    const textToSpeak = s.notes || `${s.title}. ${(s.bullets || []).map((b) => b.replace(/\*\*/g, "")).join(". ")}`;
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.rate = voiceRate;
    if (selectedVoiceUri) {
      const match = availableVoices.find((v) => v.voiceURI === selectedVoiceUri);
      if (match) utterance.voice = match;
    }
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }

  function stopSpeaking() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }

  function toggleDock(tab: DockTab) {
    setIsMoreMenuOpen(false);
    setActiveDock((prev) => (prev === tab ? null : tab));
  }

  const otherDecks = useMemo(
    () => loadAllPresentations().filter((d) => d.id !== id).slice(0, 8),
    [id],
  );

  const DOCK_TOOLS: Array<{ id: Exclude<DockTab, null>; label: string; icon: typeof LayoutTemplate }> = [
    { id: "templates", label: "Templates", icon: LayoutTemplate },
    { id: "elements", label: "Elements", icon: Shapes },
    { id: "text", label: "Text", icon: TypeIcon },
    { id: "brand", label: "Brand", icon: Palette },
    { id: "upload", label: "Upload", icon: Upload },
    { id: "tools", label: "Tools", icon: PenTool },
    { id: "projects", label: "Projects", icon: Folder },
    { id: "apps", label: "Apps", icon: LayoutGrid },
    { id: "audio", label: "Audio", icon: Music },
    { id: "voice", label: "AI Voice", icon: Mic },
  ];

  return (
    <div className="flex h-[100dvh] w-screen flex-col overflow-hidden bg-[#141414] text-neutral-100 font-sans select-none">
      {/* Hidden global file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleUploadImage(f);
          e.currentTarget.value = "";
        }}
      />

      {/* ======================================================================== */}
      {/* 1. COMPACT TOP STRIP                                                     */}
      {/* ======================================================================== */}
      <header className="relative z-30 flex h-14 shrink-0 items-center justify-between border-b border-white/[0.08] bg-[#1b1b1b] px-3 sm:px-4 shadow-sm">
        {/* Left: Back Chevron + Inline Title + Saved Indicator */}
        <div className="flex items-center gap-2 min-w-0">
          <Link
            to="/presentations"
            className="flex size-9 shrink-0 items-center justify-center rounded-xl text-neutral-300 hover:bg-[#242424] hover:text-white transition"
            title="Back to Presentation Maker"
          >
            <ChevronLeft className="size-5" />
          </Link>

          <input
            value={title}
            disabled={isViewOnly}
            onChange={(e) => {
              setTitle(e.target.value);
              setDirty(true);
            }}
            onBlur={() => {
              if (dirty && !isViewOnly) saveMut.mutate(undefined);
            }}
            placeholder="Untitled Presentation"
            className="min-w-0 max-w-[140px] sm:max-w-xs md:max-w-sm truncate rounded-lg bg-transparent px-1.5 py-1 text-sm font-bold text-white outline-none hover:bg-white/5 focus:bg-[#242424] focus:ring-1 focus:ring-white/30"
          />

          {!isViewOnly && (
            <div className="flex items-center gap-1.5 shrink-0">
              {isSaving ? (
                <span className="flex items-center gap-1 rounded-full bg-[#242424] px-2 py-0.5 text-[10px] font-semibold text-neutral-300">
                  <Loader2 className="size-3 animate-spin" />
                  <span className="hidden sm:inline">Saving</span>
                </span>
              ) : dirty ? (
                <button
                  type="button"
                  onClick={() => saveMut.mutate(undefined)}
                  className="flex items-center gap-1 rounded-full border border-white/[0.15] bg-[#242424] px-2.5 py-0.5 text-[10px] font-bold text-white hover:bg-[#2a2a2a] transition cursor-pointer"
                  title="Save presentation changes"
                >
                  <Save className="size-3 text-neutral-300" />
                  <span>Save</span>
                </button>
              ) : (
                <span
                  className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400/90"
                  title="All changes saved"
                >
                  <span className="size-1.5 rounded-full bg-emerald-400" />
                  <span>Saved</span>
                </span>
              )}
            </div>
          )}
        </div>

        {/* Right Actions: Undo/Redo, More, Present, Share */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 relative">
          {!isViewOnly && (
            <div className="hidden md:flex items-center gap-0.5 mr-1">
              <button
                type="button"
                onClick={handleUndo}
                disabled={historyIdx === 0}
                className="flex size-8 items-center justify-center rounded-lg text-neutral-300 hover:bg-[#242424] hover:text-white disabled:opacity-30 cursor-pointer"
                title="Undo (Ctrl+Z)"
              >
                <Undo2 className="size-4" />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={historyIdx >= history.length - 1}
                className="flex size-8 items-center justify-center rounded-lg text-neutral-300 hover:bg-[#242424] hover:text-white disabled:opacity-30 cursor-pointer"
                title="Redo (Ctrl+Y)"
              >
                <Redo2 className="size-4" />
              </button>
            </div>
          )}

          {/* More (...) Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsMoreMenuOpen((v) => !v)}
              className="flex size-9 items-center justify-center rounded-xl text-neutral-200 hover:bg-[#242424] hover:text-white transition cursor-pointer"
              title="More options, export & publish"
            >
              <MoreHorizontal className="size-5" />
            </button>

            {isMoreMenuOpen && (
              <div className="absolute right-0 top-full mt-2 w-60 rounded-2xl border border-white/[0.12] bg-[#1b1b1b] p-1.5 shadow-2xl z-50 animate-in fade-in zoom-in-95">
                {!isViewOnly && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setIsMoreMenuOpen(false);
                        saveMut.mutate(undefined);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-white hover:bg-[#242424] text-left cursor-pointer"
                    >
                      <Save className="size-4 text-neutral-300" />
                      <span>Save Presentation</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsMoreMenuOpen(false);
                        handleUndo();
                      }}
                      disabled={historyIdx === 0}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-neutral-200 hover:bg-[#242424] disabled:opacity-35 text-left cursor-pointer"
                    >
                      <Undo2 className="size-4 text-neutral-400" />
                      <span>Undo Change</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsMoreMenuOpen(false);
                        setShowNotesBar((v) => !v);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-neutral-200 hover:bg-[#242424] text-left cursor-pointer"
                    >
                      <StickyNote className="size-4 text-neutral-400" />
                      <span>{showNotesBar ? "Hide Speaker Notes Bar" : "Show Speaker Notes Bar"}</span>
                    </button>
                    <div className="my-1 border-t border-white/[0.08]" />
                  </>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setIsMoreMenuOpen(false);
                    downloadPPT();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-white hover:bg-[#242424] text-left cursor-pointer"
                >
                  <Download className="size-4 text-neutral-300" />
                  <span>Download PowerPoint (.pptx)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsMoreMenuOpen(false);
                    window.print();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-white hover:bg-[#242424] text-left cursor-pointer"
                >
                  <FileText className="size-4 text-emerald-400" />
                  <span>Print / Save as PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsMoreMenuOpen(false);
                    const jsonStr = JSON.stringify({ id, title, slides }, null, 2);
                    const blob = new Blob([jsonStr], { type: "application/json" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `${title.replace(/\s+/g, "_")}.json`;
                    a.click();
                    URL.revokeObjectURL(url);
                    toast.success("Exported presentation JSON!");
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-white hover:bg-[#242424] text-left cursor-pointer"
                >
                  <Layers className="size-4 text-neutral-300" />
                  <span>Export JSON Schema</span>
                </button>
                <div className="my-1 border-t border-white/[0.08]" />
                <button
                  type="button"
                  onClick={() => {
                    setIsMoreMenuOpen(false);
                    handlePublishUrl();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-white hover:bg-[#242424] text-left cursor-pointer"
                >
                  <Globe className="size-4 text-neutral-300" />
                  <span>{publishedDeckUrl ? "Republish Live URL" : "Publish Live Web URL"}</span>
                </button>
              </div>
            )}
          </div>

          {/* Present Slideshow Button */}
          <button
            type="button"
            onClick={() => setPresent(true)}
            className="flex size-9 sm:w-auto sm:px-3 items-center justify-center gap-1.5 rounded-xl text-neutral-200 hover:bg-[#242424] hover:text-white transition cursor-pointer"
            title="Present full screen"
          >
            <Presentation className="size-5 text-neutral-200" />
            <span className="hidden sm:inline text-xs font-bold">Present</span>
          </button>

          {/* Share / Publish Button */}
          <button
            type="button"
            onClick={() => setIsShareModalOpen(true)}
            className="flex size-9 sm:w-auto sm:px-3 items-center justify-center gap-1.5 rounded-xl bg-white hover:bg-neutral-200 text-neutral-950 shadow-sm transition cursor-pointer"
            title="Share presentation"
          >
            <Share2 className="size-4" />
            <span className="hidden sm:inline text-xs font-bold">Share</span>
          </button>
        </div>
      </header>

      {/* ======================================================================== */}
      {/* 2. CENTER STAGE (Matte Dark Viewport Framing User Presentation)          */}
      {/* ======================================================================== */}
      <main className="relative flex-1 min-h-0 flex flex-col items-center justify-center overflow-y-auto px-3 sm:px-8 py-4 bg-[#141414]">
        {/* Slide Stage Row with Hover Prev / Next Arrows */}
        <div className="relative z-10 flex w-full max-w-4xl items-center justify-center gap-2 sm:gap-4 my-auto">
          <button
            type="button"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            className="hidden sm:flex size-10 shrink-0 items-center justify-center rounded-full border border-white/[0.1] bg-[#1b1b1b] text-neutral-300 hover:bg-[#242424] hover:text-white disabled:opacity-20 transition cursor-pointer"
            title="Previous slide"
          >
            <ChevronLeft className="size-5" />
          </button>

          {/* 16:9 USER PRESENTATION CANVAS */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingOver(true);
            }}
            onDragLeave={() => setIsDraggingOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDraggingOver(false);
              const imgFile = Array.from(e.dataTransfer.files).find((f) => f.type.startsWith("image/"));
              if (imgFile) handleUploadImage(imgFile);
            }}
            className={cn(
              "relative min-h-[340px] sm:min-h-0 sm:aspect-video w-full rounded-2xl sm:rounded-3xl p-5 sm:p-9 shadow-2xl shadow-black/60 flex flex-col justify-between transition-all duration-200 border overflow-hidden",
              isDraggingOver && "ring-4 ring-sky-400 border-sky-400",
            )}
            style={{
              background: effectiveTheme.bg,
              color: effectiveTheme.fg,
              borderColor: isDraggingOver ? undefined : effectiveTheme.border,
              textAlign: slide.text_align || textAlign,
              fontFamily: activeTemplate.typography.bodyCss,
            }}
          >
            {/* Template Motif Backdrop (Grid / Mesh / Diagonal / Spine / Frame / Spotlight) */}
            <TemplateMotifBackdrop template={activeTemplate} />

            {isDraggingOver && (
              <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-[#141414]/90 backdrop-blur-xs text-white">
                <Upload className="size-9 text-neutral-300 animate-bounce mb-2" />
                <p className="text-xs sm:text-sm font-bold">Drop image onto slide</p>
              </div>
            )}

            {/* Hero Background Video / Image */}
            {slide.slide_layout === "hero" && slide.video_url ? (
              <video
                src={slide.video_url}
                autoPlay
                loop
                muted
                playsInline
                className="absolute inset-0 size-full object-cover opacity-30 pointer-events-none"
              />
            ) : slide.slide_layout === "hero" && slide.image_url ? (
              <img
                src={slide.image_url}
                alt=""
                referrerPolicy="no-referrer"
                className="absolute inset-0 size-full object-cover opacity-25 pointer-events-none"
              />
            ) : null}

            {/* Top Header: Inline Editable Title + Subtitle */}
            <div className="relative z-10 space-y-1.5">
              <div
                className={cn(
                  "h-1 w-10 rounded-full mb-1",
                  slide.slide_layout === "hero" && "mx-auto",
                )}
                style={{ background: effectiveTheme.accent }}
              />
              <input
                value={slide.title || ""}
                disabled={isViewOnly}
                onChange={(e) => updateCurrentSlide({ title: e.target.value })}
                placeholder="Slide Title..."
                className={cn(
                  "w-full border-none bg-transparent font-black outline-none focus:ring-1 focus:ring-sky-400/50 rounded px-1",
                  slide.slide_layout === "hero" ? "text-2xl sm:text-5xl text-center" : "text-lg sm:text-3xl",
                )}
                style={{
                  color: effectiveTheme.fg,
                  fontFamily: activeTemplate.typography.headingCss,
                  letterSpacing: activeTemplate.typography.tracking,
                }}
              />
              {(slide.subtitle !== undefined || slide.slide_layout === "hero") && (
                <input
                  value={slide.subtitle || ""}
                  disabled={isViewOnly}
                  onChange={(e) => updateCurrentSlide({ subtitle: e.target.value })}
                  placeholder="Subtitle or takeaway context..."
                  className={cn(
                    "w-full border-none bg-transparent font-sans text-xs sm:text-base outline-none focus:ring-1 focus:ring-sky-400/40 rounded px-1",
                    slide.slide_layout === "hero" && "text-center",
                  )}
                  style={{ color: effectiveTheme.mutedFg }}
                />
              )}
            </div>

            {/* Body Canvas matching all 8 Layouts */}
            <div className="relative z-10 my-auto py-2">
              {slide.slide_layout === "stats" && (
                <div className="my-2 flex flex-col items-center justify-center text-center space-y-1.5">
                  <input
                    value={slide.stat_number || "85%"}
                    disabled={isViewOnly}
                    onChange={(e) => updateCurrentSlide({ stat_number: e.target.value })}
                    className="w-full text-center border-none bg-transparent font-sans text-4xl sm:text-7xl font-black outline-none focus:ring-1 focus:ring-sky-400/40 rounded tabular-nums"
                    style={{ color: effectiveTheme.accent }}
                  />
                  <input
                    value={slide.stat_label || "Measurable Impact"}
                    disabled={isViewOnly}
                    onChange={(e) => updateCurrentSlide({ stat_label: e.target.value })}
                    className="w-full text-center border-none bg-transparent text-[11px] sm:text-sm font-bold uppercase tracking-wider outline-none focus:ring-1 focus:ring-sky-400/40 rounded"
                    style={{ color: effectiveTheme.mutedFg }}
                  />
                </div>
              )}

              {slide.slide_layout === "cards" ? (
                <div
                  className={cn(
                    "grid grid-cols-1 gap-2.5 sm:gap-3",
                    (slide.bullets || []).length === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-3",
                  )}
                >
                  {(slide.bullets || []).slice(0, 4).map((bullet, bIdx) => (
                    <div
                      key={bIdx}
                      className="rounded-xl sm:rounded-2xl p-3 sm:p-4 shadow-lg backdrop-blur-md border space-y-2 flex flex-col justify-between"
                      style={{ background: effectiveTheme.cardBg, borderColor: effectiveTheme.border }}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className="size-6 rounded-md flex items-center justify-center font-bold text-[11px] font-mono"
                          style={{ background: effectiveTheme.surfaceBg, color: effectiveTheme.accent }}
                        >
                          0{bIdx + 1}
                        </span>
                        <div className="h-1 w-8 rounded-full" style={{ background: effectiveTheme.accent }} />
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
                        className="w-full resize-none border-none bg-transparent text-xs sm:text-sm leading-snug outline-none focus:ring-1 focus:ring-sky-400/40 rounded"
                        style={{ color: effectiveTheme.fg }}
                      />
                    </div>
                  ))}
                </div>
              ) : slide.slide_layout === "timeline" ? (
                <div className="space-y-2">
                  <div
                    className={cn(
                      "grid grid-cols-1 gap-2.5 sm:gap-3",
                      (slide.timeline_steps?.length || 3) >= 4 ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-3",
                    )}
                  >
                    {(slide.timeline_steps && slide.timeline_steps.length > 0
                      ? slide.timeline_steps
                      : [
                          { date: "Phase 1", label: "Kickoff", text: slide.bullets?.[0] || "Discovery" },
                          { date: "Phase 2", label: "Delivery", text: slide.bullets?.[1] || "Implementation" },
                          { date: "Phase 3", label: "Scale", text: slide.bullets?.[2] || "Rollout" },
                        ]
                    ).map((step, tIdx, arr) => (
                      <div
                        key={tIdx}
                        className="relative rounded-xl sm:rounded-2xl p-3 border backdrop-blur-md shadow-lg space-y-1 group"
                        style={{ background: effectiveTheme.cardBg, borderColor: effectiveTheme.border }}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <input
                            value={step.date || `Phase ${tIdx + 1}`}
                            disabled={isViewOnly}
                            onChange={(e) => {
                              const next = arr.map((item, i) => (i === tIdx ? { ...item, date: e.target.value } : item));
                              updateCurrentSlide({ timeline_steps: next });
                            }}
                            className="w-24 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider outline-none"
                            style={{ background: effectiveTheme.surfaceBg, color: effectiveTheme.accent }}
                          />
                          {!isViewOnly && arr.length > 1 && (
                            <button
                              type="button"
                              onClick={() => updateCurrentSlide({ timeline_steps: arr.filter((_, i) => i !== tIdx) })}
                              className="opacity-0 group-hover:opacity-100 p-0.5 text-red-400 hover:text-red-300 cursor-pointer transition-opacity"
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
                          className="w-full bg-transparent text-xs font-bold outline-none rounded"
                          style={{ color: effectiveTheme.fg }}
                        />
                        <textarea
                          value={step.text}
                          disabled={isViewOnly}
                          rows={2}
                          onChange={(e) => {
                            const next = arr.map((item, i) => (i === tIdx ? { ...item, text: e.target.value } : item));
                            updateCurrentSlide({ timeline_steps: next });
                          }}
                          className="w-full resize-none bg-transparent text-[11px] leading-snug outline-none rounded"
                          style={{ color: effectiveTheme.mutedFg }}
                        />
                      </div>
                    ))}
                  </div>
                  {!isViewOnly && (slide.timeline_steps?.length || 3) < 4 && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          const base =
                            slide.timeline_steps && slide.timeline_steps.length > 0
                              ? slide.timeline_steps
                              : [
                                  { date: "Phase 1", label: "Kickoff", text: slide.bullets?.[0] || "Discovery" },
                                  { date: "Phase 2", label: "Delivery", text: slide.bullets?.[1] || "Implementation" },
                                  { date: "Phase 3", label: "Scale", text: slide.bullets?.[2] || "Rollout" },
                                ];
                          updateCurrentSlide({
                            timeline_steps: [
                              ...base,
                              { date: `Phase ${base.length + 1}`, label: "Next Step", text: "Key deliverable" },
                            ],
                          });
                        }}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[10px] font-bold opacity-75 hover:opacity-100 cursor-pointer"
                        style={{ background: effectiveTheme.surfaceBg, color: effectiveTheme.accent }}
                      >
                        <Plus className="size-2.5" /> Add Milestone
                      </button>
                    </div>
                  )}
                </div>
              ) : slide.slide_layout === "comparison" ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  {(slide.comparison_columns && slide.comparison_columns.length > 0
                    ? slide.comparison_columns
                    : [
                        { title: "Baseline", points: ["Manual workflow", "Higher turnaround", "Fragmented visibility"] },
                        { title: "Modern", points: ["Automated execution", "Unified studio", "Instant export"], accent: "#38bdf8" },
                      ]
                  ).map((col, cIdx, colsArr) => (
                    <div
                      key={cIdx}
                      className="rounded-xl sm:rounded-2xl p-3 sm:p-4 border backdrop-blur-md shadow-lg space-y-2"
                      style={{
                        background: effectiveTheme.cardBg,
                        borderColor: col.accent ? effectiveTheme.accent : effectiveTheme.border,
                      }}
                    >
                      <div className="flex items-center justify-between border-b pb-1.5" style={{ borderColor: effectiveTheme.border }}>
                        <input
                          value={col.title}
                          disabled={isViewOnly}
                          onChange={(e) => {
                            const next = colsArr.map((item, i) => (i === cIdx ? { ...item, title: e.target.value } : item));
                            updateCurrentSlide({ comparison_columns: next });
                          }}
                          className="w-full bg-transparent text-xs sm:text-sm font-bold outline-none"
                          style={{ color: effectiveTheme.fg }}
                        />
                        {col.accent && <CheckCircle className="size-4 shrink-0" style={{ color: effectiveTheme.accent }} />}
                      </div>
                      <ul className="space-y-1 text-xs">
                        {col.points.map((pt, pIdx) => (
                          <li key={pIdx} className="group/pt flex items-center gap-2">
                            <span className="size-1.5 rounded-full shrink-0" style={{ background: effectiveTheme.accent }} />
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
                              className="w-full bg-transparent text-xs outline-none"
                              style={{ color: effectiveTheme.mutedFg }}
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
                                className="opacity-0 group-hover/pt:opacity-100 p-0.5 text-red-400 hover:text-red-300 cursor-pointer"
                                title="Remove point"
                              >
                                <X className="size-3" />
                              </button>
                            )}
                          </li>
                        ))}
                      </ul>
                      {!isViewOnly && col.points.length < 6 && (
                        <button
                          type="button"
                          onClick={() => {
                            const next = colsArr.map((item, i) =>
                              i === cIdx ? { ...item, points: [...item.points, "New comparison point"] } : item,
                            );
                            updateCurrentSlide({ comparison_columns: next });
                          }}
                          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold opacity-75 hover:opacity-100 cursor-pointer"
                          style={{ color: effectiveTheme.accent }}
                        >
                          <Plus className="size-2.5" /> Add Point
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ) : slide.slide_layout === "quote" ? (
                <div className="my-auto text-center space-y-2 px-4">
                  <Quote className="size-7 mx-auto opacity-75" style={{ color: effectiveTheme.accent }} />
                  <textarea
                    value={slide.bullets?.[0] || "“Design is how clarity meets momentum.”"}
                    disabled={isViewOnly}
                    rows={2}
                    onChange={(e) => updateCurrentSlide({ bullets: [e.target.value] })}
                    className="w-full text-center border-none bg-transparent font-serif italic text-base sm:text-xl outline-none resize-none"
                    style={{ color: effectiveTheme.fg }}
                  />
                  <input
                    value={slide.quote_author || "Leadership Voice"}
                    disabled={isViewOnly}
                    onChange={(e) => updateCurrentSlide({ quote_author: e.target.value })}
                    placeholder="Author name"
                    className="w-full bg-transparent text-center text-xs font-bold outline-none"
                    style={{ color: effectiveTheme.accent }}
                  />
                  <input
                    value={slide.quote_role || ""}
                    disabled={isViewOnly}
                    onChange={(e) => updateCurrentSlide({ quote_role: e.target.value })}
                    placeholder="Role or Organization (optional)"
                    className="w-full bg-transparent text-center text-[11px] outline-none"
                    style={{ color: effectiveTheme.mutedFg }}
                  />
                </div>
              ) : (
                <div
                  className={cn(
                    "grid gap-4 items-center",
                    (slide.image_url || slide.video_url) && slide.slide_layout !== "hero"
                      ? "grid-cols-1 sm:grid-cols-2"
                      : "grid-cols-1",
                  )}
                >
                  <div className="space-y-2">
                    {(slide.bullets || []).map((b, bIdx) => (
                      <div key={bIdx} className="group flex items-start gap-2">
                        <span
                          className="size-2 rounded-full mt-1.5 shrink-0"
                          style={{ background: effectiveTheme.accent }}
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
                          className="w-full resize-none border-none bg-transparent text-xs sm:text-sm outline-none focus:ring-1 focus:ring-sky-400/30 rounded leading-snug"
                          style={{ color: effectiveTheme.fg }}
                        />
                        {!isViewOnly && (
                          <button
                            type="button"
                            onClick={() => updateCurrentSlide({ bullets: (slide.bullets || []).filter((_, i) => i !== bIdx) })}
                            className="p-0.5 opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 cursor-pointer"
                            title="Delete bullet"
                          >
                            <X className="size-3" />
                          </button>
                        )}
                      </div>
                    ))}
                    {!isViewOnly && (
                      <button
                        type="button"
                        onClick={() =>
                          updateCurrentSlide({ bullets: [...(slide.bullets || []), "New key insight"] })
                        }
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[10px] font-bold opacity-65 hover:opacity-100 cursor-pointer"
                        style={{ color: effectiveTheme.accent }}
                      >
                        <Plus className="size-3" /> Add bullet
                      </button>
                    )}
                  </div>

                  {(slide.video_url || slide.image_url) && slide.slide_layout !== "hero" && (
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
                        style={{ width: `${slide.image_scale ?? 100}%`, borderColor: effectiveTheme.border }}
                        className="relative rounded-2xl overflow-hidden border shadow-xl group/img max-h-56 transition-all"
                      >
                        {slide.video_url ? (
                          <video
                            src={slide.video_url}
                            controls
                            autoPlay
                            loop
                            muted
                            playsInline
                            className={cn(
                              "size-full max-h-56",
                              slide.image_fit === "contain" ? "object-contain bg-black/60" : "object-cover",
                            )}
                          />
                        ) : (
                          <img
                            src={slide.image_url}
                            alt={slide.title || "Slide visual"}
                            className={cn(
                              "size-full",
                              slide.image_fit === "contain" ? "object-contain bg-black/40" : "object-cover",
                            )}
                          />
                        )}
                        {!isViewOnly && (
                          <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover/img:opacity-100 transition-opacity bg-[#1b1b1b]/95 backdrop-blur-md rounded-lg p-1 border border-white/[0.15]">
                            <button
                              type="button"
                              onClick={() => {
                                setVisualStudioMode(slide.video_url ? "video" : "image");
                                setActiveDock("upload");
                              }}
                              className="px-1.5 py-0.5 text-[9px] font-bold rounded bg-white text-neutral-950 hover:bg-neutral-200 cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateCurrentSlide({
                                  image_fit: slide.image_fit === "contain" ? "cover" : "contain",
                                })
                              }
                              className="px-1.5 py-0.5 text-[9px] font-bold rounded bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                            >
                              {slide.image_fit === "contain" ? "Cover" : "Fit"}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateCurrentSlide(
                                  slide.video_url ? { video_url: undefined } : { image_url: undefined },
                                )
                              }
                              className="p-0.5 text-red-400 hover:text-red-300 cursor-pointer"
                              title={slide.video_url ? "Remove video" : "Remove image"}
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

            {/* Slide Footer */}
            <div
              className="relative z-10 flex items-center justify-between text-[10px] sm:text-[11px] border-t pt-2 gap-3"
              style={{ color: effectiveTheme.mutedFg, borderColor: effectiveTheme.border }}
            >
              <span className="truncate max-w-xs font-medium">{title}</span>
              <span className="font-mono font-bold tabular-nums" style={{ color: effectiveTheme.accent }}>
                {currentIdx + 1} / {slides.length}
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={currentIdx >= slides.length - 1}
            onClick={() => setCurrentIdx((i) => Math.min(slides.length - 1, i + 1))}
            className="hidden sm:flex size-10 shrink-0 items-center justify-center rounded-full border border-white/[0.1] bg-[#1b1b1b] text-neutral-300 hover:bg-[#242424] hover:text-white disabled:opacity-20 transition cursor-pointer"
            title="Next slide"
          >
            <ChevronRight className="size-5" />
          </button>
        </div>

        {/* 3. PAGINATION DOTS INDICATOR ROW */}
        <div className="relative z-10 mt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            className="sm:hidden flex size-7 items-center justify-center rounded-full border border-white/[0.1] bg-[#1b1b1b] text-neutral-300 disabled:opacity-30"
          >
            <ChevronLeft className="size-4" />
          </button>

          <div className="flex items-center gap-2 rounded-full border border-white/[0.1] bg-[#1b1b1b] px-3.5 py-2 shadow-sm">
            {slides.map((s, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentIdx(idx)}
                className={cn(
                  "h-2 rounded-full transition-all duration-200 cursor-pointer",
                  idx === currentIdx
                    ? "w-7 bg-white shadow-xs"
                    : "w-2 bg-neutral-600 hover:bg-neutral-400",
                )}
                title={`Slide ${idx + 1}: ${s.title || "Slide"}`}
              />
            ))}
          </div>

          {!isViewOnly && (
            <button
              type="button"
              onClick={() => setActiveDock("templates")}
              className="flex items-center gap-1 rounded-full border border-white/[0.12] bg-[#1b1b1b] px-2.5 py-1 text-[11px] font-bold text-neutral-200 hover:bg-[#242424] hover:text-white transition cursor-pointer"
              title="Add new slide"
            >
              <Plus className="size-3" />
              <span>Add</span>
            </button>
          )}

          <button
            type="button"
            disabled={currentIdx >= slides.length - 1}
            onClick={() => setCurrentIdx((i) => Math.min(slides.length - 1, i + 1))}
            className="sm:hidden flex size-7 items-center justify-center rounded-full border border-white/[0.1] bg-[#1b1b1b] text-neutral-300 disabled:opacity-30"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>

        {/* Collapsible Speaker Notes Strip */}
        {showNotesBar && !isViewOnly && (
          <div className="relative z-10 mt-3 w-full max-w-4xl rounded-2xl border border-white/[0.1] bg-[#1b1b1b] px-3.5 py-2 flex items-center gap-2.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 shrink-0">
              Notes
            </span>
            <input
              value={slide.notes || ""}
              onChange={(e) => updateCurrentSlide({ notes: e.target.value })}
              placeholder="Presenter script / notes for this slide..."
              className="w-full bg-transparent text-xs text-neutral-100 placeholder:text-neutral-500 outline-none"
            />
            {speaking ? (
              <button
                type="button"
                onClick={stopSpeaking}
                className="flex items-center gap-1 rounded-lg bg-red-600/80 px-2 py-1 text-[10px] font-bold text-white cursor-pointer shrink-0"
              >
                <StopIcon className="size-3" /> Stop
              </button>
            ) : (
              <button
                type="button"
                onClick={() => speakSlide(currentIdx)}
                className="flex items-center gap-1 rounded-lg border border-white/[0.1] bg-[#242424] px-2 py-1 text-[10px] font-bold text-neutral-200 hover:bg-[#2a2a2a] cursor-pointer shrink-0"
              >
                <Volume2 className="size-3" /> Speak
              </button>
            )}
          </div>
        )}
      </main>

      {/* ======================================================================== */}
      {/* 4. TOOL DRAWER OVERLAY                                                   */}
      {/* ======================================================================== */}
      {activeDock && (
        <section className="relative z-30 border-t border-white/[0.1] bg-[#1b1b1b]/98 backdrop-blur-xl shadow-2xl animate-in slide-in-from-bottom-4 duration-200">
          <div className="max-w-5xl mx-auto px-4 py-3.5 max-h-[46vh] overflow-y-auto space-y-3">
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-white">
                  {DOCK_TOOLS.find((t) => t.id === activeDock)?.label}
                </span>
                <span className="text-[11px] text-neutral-400">
                  · Slide #{currentIdx + 1} of {slides.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveDock(null)}
                className="rounded-lg p-1 text-neutral-400 hover:bg-[#242424] hover:text-white cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* TAB 1: TEMPLATES */}
            {activeDock === "templates" && (
              <div className="space-y-4">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-2">
                    World-Class Presentation Frameworks (AI Deck Transform)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                    {WORLD_CLASS_DECK_FRAMEWORKS.map((fw) => (
                      <button
                        key={fw.id}
                        type="button"
                        disabled={isEditingWholeDeck || isViewOnly}
                        onClick={() => handleEditWholeDeck(fw.instruction)}
                        className="rounded-xl border border-white/[0.1] bg-[#242424] p-2.5 text-left hover:border-white/30 hover:bg-[#2a2a2a] transition cursor-pointer disabled:opacity-50"
                      >
                        <div className="text-xs font-bold text-white flex items-center gap-1.5">
                          <Sparkles className="size-3.5 text-neutral-300 shrink-0" />
                          <span className="truncate">{fw.name}</span>
                        </div>
                        <p className="text-[11px] text-neutral-400 mt-1 line-clamp-2">{fw.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-2">
                    Add New Slide or Switch Active Slide Layout
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {SLIDE_LAYOUT_TEMPLATES.map((tmpl) => {
                      const Icon = tmpl.icon;
                      return (
                        <div
                          key={tmpl.id}
                          className="rounded-xl border border-white/[0.1] bg-[#141414] p-2.5 flex flex-col justify-between gap-2"
                        >
                          <div className="flex items-start gap-2">
                            <Icon className="size-4 text-neutral-300 shrink-0 mt-0.5" />
                            <div>
                              <div className="text-xs font-bold text-white">{tmpl.name}</div>
                              <div className="text-[10px] text-neutral-400 leading-tight">{tmpl.desc}</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={isViewOnly}
                              onClick={() => updateCurrentSlide({ slide_layout: tmpl.id })}
                              className="flex-1 rounded-lg border border-white/[0.1] bg-[#242424] py-1 text-[10px] font-bold text-neutral-200 hover:bg-[#2a2a2a] cursor-pointer"
                            >
                              Apply Layout
                            </button>
                            <button
                              type="button"
                              disabled={isViewOnly}
                              onClick={() => addSlideWithTemplate(tmpl)}
                              className="rounded-lg bg-white px-2 py-1 text-[10px] font-bold text-neutral-950 hover:bg-neutral-200 cursor-pointer"
                            >
                              + Slide
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: ELEMENTS */}
            {activeDock === "elements" && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                <button
                  type="button"
                  disabled={isViewOnly}
                  onClick={() => {
                    updateCurrentSlide({
                      slide_layout: "stats",
                      stat_number: slide.stat_number || "3.4x",
                      stat_label: slide.stat_label || "Performance Multiplier",
                    });
                    toast.success("Added KPI Metric Callout!");
                  }}
                  className="rounded-xl border border-white/[0.1] bg-[#242424] p-3 text-left hover:border-white/30 cursor-pointer space-y-1"
                >
                  <TrendingUp className="size-4 text-neutral-200" />
                  <div className="text-xs font-bold text-white">Stat Callout</div>
                  <div className="text-[10px] text-neutral-400">Big KPI badge</div>
                </button>
                <button
                  type="button"
                  disabled={isViewOnly}
                  onClick={() => {
                    updateCurrentSlide({
                      slide_layout: "cards",
                      bullets:
                        (slide.bullets || []).length >= 3
                          ? slide.bullets
                          : [
                              slide.bullets?.[0] || "**Pillar 1**: Core capability",
                              slide.bullets?.[1] || "**Pillar 2**: Speed & reliability",
                              "**Pillar 3**: Measurable outcome",
                            ],
                    });
                    toast.success("Switched to Three-Pillar Cards!");
                  }}
                  className="rounded-xl border border-white/[0.1] bg-[#242424] p-3 text-left hover:border-white/30 cursor-pointer space-y-1"
                >
                  <LayoutGrid className="size-4 text-neutral-200" />
                  <div className="text-xs font-bold text-white">3-Card Grid</div>
                  <div className="text-[10px] text-neutral-400">Bento pillar cards</div>
                </button>
                <button
                  type="button"
                  disabled={isViewOnly}
                  onClick={() => {
                    const existing = slide.timeline_steps || [];
                    updateCurrentSlide({
                      slide_layout: "timeline",
                      timeline_steps:
                        existing.length > 0
                          ? [...existing, { date: `Phase ${existing.length + 1}`, label: "Milestone", text: "Key deliverable" }]
                          : [
                              { date: "Phase 1", label: "Discovery", text: "Define scope & goals" },
                              { date: "Phase 2", label: "Execution", text: "Build & validate" },
                              { date: "Phase 3", label: "Launch", text: "Scale & measure" },
                            ],
                    });
                    toast.success("Inserted Timeline Milestone!");
                  }}
                  className="rounded-xl border border-white/[0.1] bg-[#242424] p-3 text-left hover:border-white/30 cursor-pointer space-y-1"
                >
                  <Calendar className="size-4 text-neutral-200" />
                  <div className="text-xs font-bold text-white">Timeline Step</div>
                  <div className="text-[10px] text-neutral-400">Roadmap cards</div>
                </button>
                <button
                  type="button"
                  disabled={isViewOnly}
                  onClick={() => {
                    updateCurrentSlide({
                      slide_layout: "comparison",
                      comparison_columns: slide.comparison_columns || [
                        { title: "Before", points: ["Manual workflow", "Slow iteration"] },
                        { title: "With MyGen", points: ["Automated speed", "Unified editing"], accent: "#38bdf8" },
                      ],
                    });
                    toast.success("Inserted Comparison Matrix!");
                  }}
                  className="rounded-xl border border-white/[0.1] bg-[#242424] p-3 text-left hover:border-white/30 cursor-pointer space-y-1"
                >
                  <Columns className="size-4 text-neutral-200" />
                  <div className="text-xs font-bold text-white">Comparison</div>
                  <div className="text-[10px] text-neutral-400">2-column contrast</div>
                </button>
                <button
                  type="button"
                  disabled={isViewOnly}
                  onClick={() => {
                    updateCurrentSlide({
                      slide_layout: "quote",
                      quote_author: slide.quote_author || "Leadership Voice",
                    });
                    toast.success("Inserted Quote Callout!");
                  }}
                  className="rounded-xl border border-white/[0.1] bg-[#242424] p-3 text-left hover:border-white/30 cursor-pointer space-y-1"
                >
                  <Quote className="size-4 text-neutral-200" />
                  <div className="text-xs font-bold text-white">Quote Block</div>
                  <div className="text-[10px] text-neutral-400">Editorial pullquote</div>
                </button>
                <button
                  type="button"
                  disabled={isViewOnly}
                  onClick={() => {
                    updateCurrentSlide({
                      bullets: [...(slide.bullets || []), "**Key Point**: Add structured strategic takeaway"],
                    });
                    toast.success("Added highlighted bullet!");
                  }}
                  className="rounded-xl border border-white/[0.1] bg-[#242424] p-3 text-left hover:border-white/30 cursor-pointer space-y-1"
                >
                  <Plus className="size-4 text-emerald-400" />
                  <div className="text-xs font-bold text-white">Bullet Point</div>
                  <div className="text-[10px] text-neutral-400">Append insight row</div>
                </button>
              </div>
            )}

            {/* TAB 3: TEXT */}
            {activeDock === "text" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                      Slide Headline &amp; Alignment
                    </label>
                    <div className="flex items-center gap-1">
                      {(
                        [
                          { id: "left", icon: AlignLeft },
                          { id: "center", icon: AlignCenter },
                          { id: "right", icon: AlignRight },
                        ] as const
                      ).map((a) => {
                        const Icon = a.icon;
                        const activeAlign = slide.text_align || textAlign;
                        return (
                          <button
                            key={a.id}
                            type="button"
                            onClick={() => {
                              setTextAlign(a.id);
                              updateCurrentSlide({ text_align: a.id });
                            }}
                            className={cn(
                              "rounded-md p-1 cursor-pointer",
                              activeAlign === a.id ? "bg-white text-neutral-950" : "text-neutral-400 hover:bg-[#242424] hover:text-white",
                            )}
                          >
                            <Icon className="size-3.5" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <input
                    value={slide.title || ""}
                    disabled={isViewOnly}
                    onChange={(e) => updateCurrentSlide({ title: e.target.value })}
                    placeholder="Slide Title"
                    className="w-full rounded-xl border border-white/[0.1] bg-[#242424] px-3 py-2 text-xs text-white outline-none focus:border-white/30"
                  />
                  <input
                    value={slide.subtitle || ""}
                    disabled={isViewOnly}
                    onChange={(e) => updateCurrentSlide({ subtitle: e.target.value })}
                    placeholder="Subtitle / Context"
                    className="w-full rounded-xl border border-white/[0.1] bg-[#242424] px-3 py-2 text-xs text-neutral-100 outline-none focus:border-white/30"
                  />
                  <textarea
                    rows={2}
                    value={slide.notes || ""}
                    disabled={isViewOnly}
                    onChange={(e) => updateCurrentSlide({ notes: e.target.value })}
                    placeholder="Speaker notes / presenter script..."
                    className="w-full rounded-xl border border-white/[0.1] bg-[#242424] p-2.5 text-xs text-neutral-100 outline-none focus:border-white/30"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                      Bullet Points ({(slide.bullets || []).length})
                    </label>
                    {!isViewOnly && (
                      <button
                        type="button"
                        onClick={() =>
                          updateCurrentSlide({ bullets: [...(slide.bullets || []), "New key insight"] })
                        }
                        className="flex items-center gap-1 text-[11px] font-bold text-neutral-200 hover:text-white cursor-pointer"
                      >
                        <Plus className="size-3" /> Add Bullet
                      </button>
                    )}
                  </div>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                    {(slide.bullets || []).map((b, bIdx) => (
                      <div key={bIdx} className="flex items-center gap-1.5">
                        <input
                          value={b}
                          disabled={isViewOnly}
                          onChange={(e) => {
                            const next = [...(slide.bullets || [])];
                            next[bIdx] = e.target.value;
                            updateCurrentSlide({ bullets: next });
                          }}
                          className="flex-1 rounded-xl border border-white/[0.1] bg-[#242424] px-2.5 py-1.5 text-xs text-white outline-none focus:border-white/30"
                        />
                        {!isViewOnly && (
                          <button
                            type="button"
                            onClick={() =>
                              updateCurrentSlide({ bullets: (slide.bullets || []).filter((_, i) => i !== bIdx) })
                            }
                            className="p-1 text-red-400 hover:text-red-300 cursor-pointer"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: BRAND (Themes + Custom Colors) */}
            {activeDock === "brand" && (
              <div className="space-y-4">
                <PresentationTemplatePicker
                  value={templateId}
                  onChange={(nextId) => {
                    setTemplateId(nextId);
                    setCustomBgColor("");
                    setCustomTextColor("");
                    setCustomAccentColor("");
                    setDirty(true);
                    const picked = getTemplateById(nextId);
                    toast.success(`Applied "${picked.name}" template!`);
                  }}
                />

                <div className="flex flex-wrap items-center gap-3 rounded-xl border border-white/[0.1] bg-[#141414] p-3">
                  <span className="text-xs font-bold text-white">Override Brand Colors:</span>
                  <label className="flex items-center gap-1.5 text-xs text-neutral-300 cursor-pointer">
                    <span>Background</span>
                    <input
                      type="color"
                      value={customBgColor || activeTemplate.palette.bg1}
                      onChange={(e) => {
                        setCustomBgColor(e.target.value);
                        setDirty(true);
                      }}
                      className="size-6 rounded border-0 bg-transparent cursor-pointer"
                    />
                  </label>
                  <label className="flex items-center gap-1.5 text-xs text-neutral-300 cursor-pointer">
                    <span>Text</span>
                    <input
                      type="color"
                      value={customTextColor || activeTemplate.palette.fg}
                      onChange={(e) => {
                        setCustomTextColor(e.target.value);
                        setDirty(true);
                      }}
                      className="size-6 rounded border-0 bg-transparent cursor-pointer"
                    />
                  </label>
                  <label className="flex items-center gap-1.5 text-xs text-neutral-300 cursor-pointer">
                    <span>Accent</span>
                    <input
                      type="color"
                      value={customAccentColor || activeTemplate.palette.accent}
                      onChange={(e) => {
                        setCustomAccentColor(e.target.value);
                        setDirty(true);
                      }}
                      className="size-6 rounded border-0 bg-transparent cursor-pointer"
                    />
                  </label>
                  {(customBgColor || customTextColor || customAccentColor) && (
                    <button
                      type="button"
                      onClick={() => {
                        setCustomBgColor("");
                        setCustomTextColor("");
                        setCustomAccentColor("");
                        setDirty(true);
                      }}
                      className="ml-auto rounded-lg border border-white/[0.12] bg-[#242424] px-2.5 py-1 text-[11px] font-semibold text-neutral-200 hover:bg-[#2a2a2a] cursor-pointer"
                    >
                      Reset Overrides
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* TAB 5: UPLOAD & IMAGINATION MEDIA STUDIO (IMAGES + VIDEOS) */}
            {activeDock === "upload" && (
              <div className="rounded-2xl border border-white/[0.1] bg-[#141414] p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white">Slide #{currentIdx + 1} Media</span>
                    <div className="inline-flex rounded-lg border border-white/[0.1] bg-[#1b1b1b] p-0.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setVisualStudioMode("image")}
                        className={cn(
                          "inline-flex items-center gap-1 rounded px-2 py-0.5 font-semibold transition cursor-pointer",
                          visualStudioMode === "image"
                            ? "bg-white text-neutral-950"
                            : "text-neutral-400 hover:text-white",
                        )}
                      >
                        <ImageIcon className="size-3" />
                        Image
                      </button>
                      <button
                        type="button"
                        onClick={() => setVisualStudioMode("video")}
                        className={cn(
                          "inline-flex items-center gap-1 rounded px-2 py-0.5 font-semibold transition cursor-pointer",
                          visualStudioMode === "video"
                            ? "bg-white text-neutral-950"
                            : "text-neutral-400 hover:text-white",
                        )}
                      >
                        <VideoIcon className="size-3" />
                        Video
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {visualStudioMode === "image" && (
                      <>
                        <select
                          value={activeImageModelId}
                          onChange={(e) => selectImageModel(e.target.value)}
                          className="rounded-xl border border-white/[0.1] bg-[#242424] px-2.5 py-1 text-[11px] font-semibold text-white outline-none focus:border-white/30 cursor-pointer"
                        >
                          {imageModels.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.name} ({m.badge})
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => setIsTrainerOpen(true)}
                          className="rounded-xl border border-white/[0.12] bg-[#242424] px-2.5 py-1 text-[11px] font-bold text-neutral-200 hover:bg-[#2a2a2a] cursor-pointer"
                        >
                          + Train Style
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-1.5 rounded-xl bg-white hover:bg-neutral-200 px-3 py-1 text-xs font-bold text-neutral-950 cursor-pointer"
                    >
                      <Upload className="size-3.5" /> Upload Image
                    </button>
                  </div>
                </div>

                {/* Direct Imagination Generate / Edit Bar */}
                {!isViewOnly && visualStudioMode === "image" && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <input
                      value={slideImagePrompt}
                      onChange={(e) => setSlideImagePrompt(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleGenerateOrEditSlideVisual(slide.image_url ? "edit" : "generate");
                        }
                      }}
                      placeholder={
                        slide.image_url
                          ? "Describe a new image or edit instruction for this slide visual..."
                          : "Describe an editorial image to generate for this slide..."
                      }
                      className="flex-1 min-w-[200px] rounded-xl border border-white/[0.1] bg-[#242424] px-3 py-1.5 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-white/30"
                    />
                    <button
                      type="button"
                      disabled={isGeneratingSlideImg}
                      onClick={() => handleGenerateOrEditSlideVisual("generate")}
                      className="flex items-center gap-1 rounded-xl bg-white hover:bg-neutral-200 px-3 py-1.5 text-xs font-bold text-neutral-950 disabled:opacity-50 cursor-pointer"
                    >
                      {isGeneratingSlideImg ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="size-3.5" />
                      )}
                      <span>Generate</span>
                    </button>
                    {slide.image_url && (
                      <button
                        type="button"
                        disabled={isGeneratingSlideImg}
                        onClick={() => handleGenerateOrEditSlideVisual("edit")}
                        className="flex items-center gap-1 rounded-xl border border-white/[0.12] bg-[#242424] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#2a2a2a] disabled:opacity-50 cursor-pointer"
                      >
                        <Wand2 className="size-3.5" />
                        <span>Edit Visual</span>
                      </button>
                    )}
                  </div>
                )}

                {!isViewOnly && visualStudioMode === "video" && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <input
                      value={slideVideoPrompt}
                      onChange={(e) => setSlideVideoPrompt(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          void handleGenerateSlideVideo();
                        }
                      }}
                      placeholder={`Describe a video clip to generate for "${slide.title || "this slide"}"...`}
                      className="flex-1 min-w-[200px] rounded-xl border border-white/[0.1] bg-[#242424] px-3 py-1.5 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-white/30"
                    />
                    <button
                      type="button"
                      disabled={isGeneratingSlideVideo}
                      onClick={() => void handleGenerateSlideVideo()}
                      className="flex items-center gap-1 rounded-xl bg-white hover:bg-neutral-200 px-3 py-1.5 text-xs font-bold text-neutral-950 disabled:opacity-50 cursor-pointer"
                    >
                      {isGeneratingSlideVideo ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <VideoIcon className="size-3.5" />
                      )}
                      <span>{isGeneratingSlideVideo ? "Generating..." : "Generate Video"}</span>
                    </button>
                    {slide.video_url && (
                      <button
                        type="button"
                        onClick={() => updateCurrentSlide({ video_url: undefined })}
                        className="flex items-center gap-1 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-bold text-red-200 hover:bg-red-500/20 cursor-pointer"
                      >
                        <Trash2 className="size-3.5" />
                        <span>Remove Video</span>
                      </button>
                    )}
                  </div>
                )}

                {(slide.image_url || slide.video_url) && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="text-[11px] text-neutral-400">Scale:</span>
                    <input
                      type="range"
                      min={45}
                      max={100}
                      step={5}
                      value={slide.image_scale ?? 100}
                      onChange={(e) => updateCurrentSlide({ image_scale: Number(e.target.value) })}
                      className="w-24 accent-white"
                    />
                    {(["left", "center", "right"] as const).map((al) => (
                      <button
                        key={al}
                        type="button"
                        onClick={() => updateCurrentSlide({ image_align: al })}
                        className={cn(
                          "rounded px-2 py-0.5 text-[10px] font-bold capitalize cursor-pointer border",
                          (slide.image_align || "center") === al
                            ? "bg-white border-white text-neutral-950"
                            : "bg-[#242424] border-white/[0.1] text-neutral-300",
                        )}
                      >
                        {al}
                      </button>
                    ))}
                  </div>
                )}
                {savedAssets.length > 0 && (
                  <div className="flex items-center gap-2 overflow-x-auto pt-1">
                    {savedAssets.slice(0, 6).map((asset) => (
                      <button
                        key={asset.id}
                        type="button"
                        onClick={() =>
                          updateCurrentSlide({
                            image_url: asset.url,
                            image_scale: 85,
                            image_fit: "cover",
                          })
                        }
                        className="relative h-12 w-20 shrink-0 rounded-lg overflow-hidden border border-white/[0.12] hover:border-white/40 cursor-pointer"
                      >
                        <img src={asset.url} alt={asset.name || "Asset"} className="size-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 6: TOOLS (Full-Deck AI Editor + Single-Slide Copilot) */}
            {activeDock === "tools" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {/* 1. Full-Deck AI Editor */}
                <div className="rounded-2xl border border-white/[0.1] bg-[#141414] p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Sparkles className="size-3.5 text-neutral-300" /> AI Edit Entire Presentation
                    </span>
                    <span className="text-[11px] font-medium text-neutral-400">MyGen</span>
                  </div>
                  <textarea
                    rows={2}
                    value={deckEditInstruction}
                    onChange={(e) => setDeckEditInstruction(e.target.value)}
                    placeholder="e.g. Tighten all bullets for executives, add a metrics slide & roadmap..."
                    className="w-full rounded-xl border border-white/[0.1] bg-[#242424] p-2 text-xs text-white outline-none focus:border-white/30"
                  />
                  <button
                    type="button"
                    disabled={!deckEditInstruction.trim() || isEditingWholeDeck || isViewOnly}
                    onClick={() => handleEditWholeDeck()}
                    className="w-full rounded-xl bg-white hover:bg-neutral-200 py-1.5 text-xs font-bold text-neutral-950 disabled:opacity-45 cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    {isEditingWholeDeck ? <Loader2 className="size-3.5 animate-spin" /> : <Wand2 className="size-3.5" />}
                    <span>{isEditingWholeDeck ? "Editing Whole Deck..." : "Apply AI Edit to All Slides"}</span>
                  </button>
                </div>

                {/* 2. Slide Copilot */}
                <div className="rounded-2xl border border-white/[0.1] bg-[#141414] p-3 flex flex-col justify-between space-y-2">
                  <div className="text-xs font-bold text-white">AI Copilot (Slide #{currentIdx + 1})</div>
                  <div ref={copilotScrollRef} className="max-h-24 overflow-y-auto space-y-1.5 pr-1">
                    {copilotMessages.slice(-4).map((msg, mIdx) => (
                      <div
                        key={mIdx}
                        className={cn(
                          "rounded-xl px-2.5 py-1.5 text-[11px]",
                          msg.role === "user" ? "bg-[#2a2a2a] text-white ml-4" : "bg-[#1b1b1b] text-neutral-200 mr-4 border border-white/[0.08]",
                        )}
                      >
                        {msg.text}
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      value={copilotInput}
                      onChange={(e) => setCopilotInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleSendCopilotPrompt();
                        }
                      }}
                      placeholder="Edit this slide with AI..."
                      className="flex-1 rounded-xl border border-white/[0.1] bg-[#242424] px-2.5 py-1.5 text-xs text-white outline-none focus:border-white/30"
                    />
                    <button
                      type="button"
                      disabled={!copilotInput.trim() || isCopilotThinking || isViewOnly}
                      onClick={() => handleSendCopilotPrompt()}
                      className="rounded-xl bg-white p-2 text-neutral-950 hover:bg-neutral-200 disabled:opacity-45 cursor-pointer"
                    >
                      {isCopilotThinking ? <Loader2 className="size-3.5 animate-spin" /> : <Send className="size-3.5" />}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 7: PROJECTS (Slide Organizer + Switch User Decks) */}
            {activeDock === "projects" && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {slides.map((s, idx) => (
                    <div
                      key={idx}
                      onClick={() => setCurrentIdx(idx)}
                      className={cn(
                        "w-44 shrink-0 rounded-xl border p-2 cursor-pointer transition space-y-1.5",
                        idx === currentIdx
                          ? "border-white/50 bg-[#2a2a2a]"
                          : "border-white/[0.08] bg-[#141414] hover:border-white/25",
                      )}
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono text-neutral-300">
                        <span>#{idx + 1} · {s.slide_layout || "standard"}</span>
                        {!isViewOnly && (
                          <div className="flex items-center gap-0.5">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                moveSlide(idx, "up");
                              }}
                              disabled={idx === 0}
                              className="p-0.5 hover:text-white disabled:opacity-25 cursor-pointer"
                              title="Move Left"
                            >
                              <ChevronUp className="size-3 -rotate-90" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                moveSlide(idx, "down");
                              }}
                              disabled={idx === slides.length - 1}
                              className="p-0.5 hover:text-white disabled:opacity-25 cursor-pointer"
                              title="Move Right"
                            >
                              <ChevronDown className="size-3 -rotate-90" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                duplicateSlide(idx);
                              }}
                              className="p-0.5 hover:text-white cursor-pointer"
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
                              className="p-0.5 text-red-400 hover:text-red-300 cursor-pointer"
                              title="Delete"
                            >
                              <Trash2 className="size-3" />
                            </button>
                          </div>
                        )}
                      </div>
                      <div className="text-xs font-bold text-white truncate">{s.title || "Untitled Slide"}</div>
                    </div>
                  ))}
                </div>

                {otherDecks.length > 0 && (
                  <div className="flex items-center gap-2 overflow-x-auto pt-2 border-t border-white/[0.08]">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 shrink-0">
                      Your Decks:
                    </span>
                    {otherDecks.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => navigate({ to: `/presentations/${d.id}` })}
                        className="rounded-lg border border-white/[0.1] bg-[#242424] px-2.5 py-1 text-xs font-semibold text-neutral-200 hover:border-white/30 hover:text-white shrink-0 cursor-pointer"
                      >
                        {d.title}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 8: APPS (Export PPTX, Print PDF, Live Web URL, Illustrate All) */}
            {activeDock === "apps" && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <button
                  type="button"
                  onClick={downloadPPT}
                  className="rounded-xl border border-white/[0.1] bg-[#242424] p-3 text-left hover:border-white/30 cursor-pointer space-y-1"
                >
                  <Download className="size-4 text-neutral-200" />
                  <div className="text-xs font-bold text-white">PowerPoint (.pptx)</div>
                  <div className="text-[10px] text-neutral-400">Native editable slides</div>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="rounded-xl border border-white/[0.1] bg-[#242424] p-3 text-left hover:border-white/30 cursor-pointer space-y-1"
                >
                  <FileText className="size-4 text-emerald-400" />
                  <div className="text-xs font-bold text-white">Print / Save PDF</div>
                  <div className="text-[10px] text-neutral-400">Clean printable deck</div>
                </button>
                <button
                  type="button"
                  disabled={publishingUrl}
                  onClick={handlePublishUrl}
                  className="rounded-xl border border-white/[0.1] bg-[#242424] p-3 text-left hover:border-white/30 cursor-pointer space-y-1"
                >
                  {publishedDeckUrl ? (
                    <ExternalLink className="size-4 text-emerald-400" />
                  ) : (
                    <Globe className="size-4 text-neutral-200" />
                  )}
                  <div className="text-xs font-bold text-white">
                    {publishingUrl ? "Publishing..." : publishedDeckUrl ? "Published Web URL" : "Publish Live URL"}
                  </div>
                  <div className="text-[10px] text-neutral-400 truncate">
                    {publishedDeckUrl || "Share interactive link"}
                  </div>
                </button>
                <button
                  type="button"
                  disabled={isIllustratingAll || isViewOnly}
                  onClick={async () => {
                    setIsIllustratingAll(true);
                    try {
                      const res = await illustrateFn({
                        data: {
                          id,
                          imageModel: activeImageModelId,
                          trainedStyleProfile: activeTrainedModel?.styleProfile,
                        },
                      });
                      if (res?.slides?.length) {
                        setSlides(res.slides);
                        pushHistory(res.slides);
                        setDirty(true);
                        toast.success(`Added slide visuals to ${res.added} slide(s)!`);
                      }
                    } catch {
                      toast.error("Could not illustrate remaining slides.");
                    } finally {
                      setIsIllustratingAll(false);
                    }
                  }}
                  className="rounded-xl border border-white/[0.1] bg-[#242424] p-3 text-left hover:border-white/30 cursor-pointer space-y-1 disabled:opacity-50"
                >
                  <ImageIcon className="size-4 text-neutral-200" />
                  <div className="text-xs font-bold text-white">
                    {isIllustratingAll ? "Illustrating..." : "Illustrate All Slides"}
                  </div>
                  <div className="text-[10px] text-neutral-400 truncate">
                    Engine: {imageModels.find((m) => m.id === activeImageModelId)?.name || "MyGen Auto"}
                  </div>
                </button>
              </div>
            )}

            {/* TAB 9: AUDIO */}
            {activeDock === "audio" && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.1] bg-[#141414] p-3.5">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => (speaking ? stopSpeaking() : speakSlide(currentIdx))}
                    className={cn(
                      "flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold cursor-pointer",
                      speaking ? "bg-red-600 hover:bg-red-500 text-white" : "bg-white hover:bg-neutral-200 text-neutral-950",
                    )}
                  >
                    {speaking ? <StopIcon className="size-3.5" /> : <Play className="size-3.5" />}
                    <span>{speaking ? "Stop Audio" : "Play Slide Audio"}</span>
                  </button>
                  <span className="text-xs text-neutral-300">Narration Speed:</span>
                  {[0.85, 1.0, 1.2, 1.4].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setVoiceRate(r)}
                      className={cn(
                        "rounded-lg px-2.5 py-1 text-xs font-mono font-bold cursor-pointer border",
                        voiceRate === r
                          ? "bg-white border-white text-neutral-950"
                          : "bg-[#242424] border-white/[0.1] text-neutral-300",
                      )}
                    >
                      {r}x
                    </button>
                  ))}
                </div>
                {publishedDeckUrl && (
                  <a
                    href={publishedDeckUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs font-bold text-neutral-200 hover:text-white"
                  >
                    <ExternalLink className="size-3.5" /> Open Live URL
                  </a>
                )}
              </div>
            )}

            {/* TAB 10: AI VOICE */}
            {activeDock === "voice" && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.1] bg-[#141414] p-3.5">
                <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[220px]">
                  <span className="text-xs font-bold text-white">AI Presenter Voice:</span>
                  <select
                    value={selectedVoiceUri}
                    onChange={(e) => setSelectedVoiceUri(e.target.value)}
                    className="flex-1 max-w-xs rounded-xl border border-white/[0.1] bg-[#242424] px-3 py-1.5 text-xs text-white outline-none"
                  >
                    <option value="">System Default Voice</option>
                    {availableVoices.slice(0, 20).map((v) => (
                      <option key={v.voiceURI} value={v.voiceURI}>
                        {v.name} ({v.lang})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => (speaking ? stopSpeaking() : speakSlide(currentIdx))}
                    className="flex items-center gap-1.5 rounded-xl bg-white hover:bg-neutral-200 px-4 py-2 text-xs font-bold text-neutral-950 cursor-pointer"
                  >
                    <Mic className="size-3.5" />
                    <span>{speaking ? "Stop AI Voice" : `Speak Slide #${currentIdx + 1}`}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPresent(true);
                      speakSlide(currentIdx);
                    }}
                    className="flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#242424] px-3 py-2 text-xs font-bold text-white hover:bg-[#2a2a2a] cursor-pointer"
                  >
                    <Pencil className="size-3.5" /> Present + Voice
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ======================================================================== */}
      {/* 5. BOTTOM TOOL DOCK                                                      */}
      {/* ======================================================================== */}
      <footer className="relative z-30 shrink-0 border-t border-white/[0.08] bg-[#1b1b1b] px-2 py-2 shadow-2xl">
        <div className="mx-auto flex max-w-4xl items-center gap-1 overflow-x-auto scrollbar-none sm:justify-around">
          {DOCK_TOOLS.map((tool) => {
            const Icon = tool.icon;
            const isActive = activeDock === tool.id;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => toggleDock(tool.id)}
                className={cn(
                  "flex min-w-[68px] shrink-0 flex-col items-center justify-center gap-1 rounded-xl px-2.5 py-1.5 transition cursor-pointer",
                  isActive
                    ? "bg-white text-neutral-950"
                    : "text-neutral-400 hover:bg-[#242424] hover:text-white",
                )}
              >
                <Icon className={cn("size-5", isActive ? "text-neutral-950" : "text-neutral-300")} />
                <span className="text-[11px] font-medium whitespace-nowrap">{tool.label}</span>
              </button>
            );
          })}
        </div>
      </footer>

      {/* ======================================================================== */}
      {/* 6. FULL-SCREEN PRESENTATION MODE                                         */}
      {/* ======================================================================== */}
      {present && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0c0c0c] p-4 select-none animate-in fade-in">
          <div
            className="relative aspect-video w-full max-w-6xl rounded-3xl p-8 sm:p-14 shadow-2xl flex flex-col justify-between border overflow-hidden"
            style={{
              background: effectiveTheme.bg,
              color: effectiveTheme.fg,
              borderColor: effectiveTheme.border,
              textAlign: slide.text_align || textAlign,
            }}
          >
            {slide.slide_layout === "hero" && slide.video_url ? (
              <video
                src={slide.video_url}
                autoPlay
                loop
                muted
                playsInline
                className="absolute inset-0 size-full object-cover opacity-25 pointer-events-none"
              />
            ) : slide.slide_layout === "hero" && slide.image_url ? (
              <img
                src={slide.image_url}
                alt=""
                className="absolute inset-0 size-full object-cover opacity-20 pointer-events-none"
              />
            ) : null}

            <div className="relative z-10 space-y-3">
              <h1
                className={cn(
                  "font-serif font-black",
                  slide.slide_layout === "hero" ? "text-4xl sm:text-6xl text-center" : "text-3xl sm:text-4xl",
                )}
                style={{ color: effectiveTheme.fg }}
              >
                {slide.title}
              </h1>
              {slide.subtitle && (
                <p
                  className={cn("text-lg sm:text-xl", slide.slide_layout === "hero" && "text-center")}
                  style={{ color: effectiveTheme.mutedFg }}
                >
                  {slide.subtitle}
                </p>
              )}
            </div>

            <div className="relative z-10 my-auto py-4">
              {slide.slide_layout === "stats" && (
                <div className="text-center space-y-2 mb-4">
                  <div
                    className="text-6xl sm:text-8xl font-black tracking-tight tabular-nums"
                    style={{ color: effectiveTheme.accent }}
                  >
                    {slide.stat_number}
                  </div>
                  <div
                    className="text-sm sm:text-base font-bold uppercase tracking-wider"
                    style={{ color: effectiveTheme.mutedFg }}
                  >
                    {slide.stat_label}
                  </div>
                </div>
              )}

              {slide.slide_layout === "cards" ? (
                <div
                  className={cn(
                    "grid grid-cols-1 gap-4",
                    (slide.bullets || []).length === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-3",
                  )}
                >
                  {(slide.bullets || []).slice(0, 4).map((b, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl p-5 border backdrop-blur-md space-y-2"
                      style={{ background: effectiveTheme.cardBg, borderColor: effectiveTheme.border }}
                    >
                      <div
                        className="size-8 rounded-lg font-bold font-mono flex items-center justify-center mb-2"
                        style={{ background: effectiveTheme.surfaceBg, color: effectiveTheme.accent }}
                      >
                        0{idx + 1}
                      </div>
                      <p className="text-sm leading-relaxed" style={{ color: effectiveTheme.fg }}>
                        {renderFormattedBullet(b, effectiveTheme.accent)}
                      </p>
                    </div>
                  ))}
                </div>
              ) : slide.slide_layout === "timeline" ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {(slide.timeline_steps && slide.timeline_steps.length > 0
                    ? slide.timeline_steps
                    : [
                        { date: "Phase 1", label: "Foundation", text: slide.bullets?.[0] || "Initial setup" },
                        { date: "Phase 2", label: "Build", text: slide.bullets?.[1] || "Core execution" },
                        { date: "Phase 3", label: "Launch", text: slide.bullets?.[2] || "Delivery" },
                      ]
                  ).map((step, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl p-5 border backdrop-blur-md space-y-2"
                      style={{ background: effectiveTheme.cardBg, borderColor: effectiveTheme.border }}
                    >
                      <span
                        className="inline-block rounded-md px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider"
                        style={{ background: effectiveTheme.surfaceBg, color: effectiveTheme.accent }}
                      >
                        {step.date || `Phase ${idx + 1}`}
                      </span>
                      <div className="text-base font-bold" style={{ color: effectiveTheme.fg }}>
                        {step.label}
                      </div>
                      <p className="text-sm leading-relaxed" style={{ color: effectiveTheme.mutedFg }}>
                        {step.text}
                      </p>
                    </div>
                  ))}
                </div>
              ) : slide.slide_layout === "comparison" ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {(slide.comparison_columns && slide.comparison_columns.length > 0
                    ? slide.comparison_columns
                    : [
                        { title: "Baseline", points: (slide.bullets || []).slice(0, 2) },
                        { title: "Enhanced", points: (slide.bullets || []).slice(1, 3) },
                      ]
                  ).map((col, cIdx) => (
                    <div
                      key={cIdx}
                      className="rounded-2xl p-6 border backdrop-blur-md space-y-3"
                      style={{ background: effectiveTheme.cardBg, borderColor: effectiveTheme.border }}
                    >
                      <h4
                        className="text-lg font-bold border-b pb-2"
                        style={{ color: effectiveTheme.fg, borderColor: effectiveTheme.border }}
                      >
                        {col.title}
                      </h4>
                      <ul className="space-y-2 text-sm" style={{ color: effectiveTheme.mutedFg }}>
                        {(col.points || []).map((pt, pIdx) => (
                          <li key={pIdx} className="flex items-start gap-2.5">
                            <span
                              className="size-2 rounded-full mt-1.5 shrink-0"
                              style={{ background: effectiveTheme.accent }}
                            />
                            <span>{renderFormattedBullet(pt, effectiveTheme.accent)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ) : slide.slide_layout === "quote" ? (
                <div className="text-center space-y-4 px-8">
                  <Quote className="size-10 mx-auto opacity-75" style={{ color: effectiveTheme.accent }} />
                  <p className="font-serif italic text-2xl sm:text-3xl leading-relaxed" style={{ color: effectiveTheme.fg }}>
                    {slide.bullets?.[0]}
                  </p>
                  {slide.quote_author && (
                    <div className="text-sm font-bold" style={{ color: effectiveTheme.accent }}>
                      {slide.quote_author}
                      {slide.quote_role ? ` — ${slide.quote_role}` : ""}
                    </div>
                  )}
                </div>
              ) : (
                <div
                  className={cn(
                    "grid gap-6 items-center",
                    (slide.image_url || slide.video_url) && slide.slide_layout !== "hero"
                      ? "grid-cols-1 md:grid-cols-2"
                      : "grid-cols-1",
                  )}
                >
                  <ul className="space-y-4">
                    {(slide.bullets || []).map((b, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-base sm:text-lg" style={{ color: effectiveTheme.fg }}>
                        <span
                          className="size-2.5 rounded-full mt-2.5 shrink-0"
                          style={{ background: effectiveTheme.accent }}
                        />
                        <span>{renderFormattedBullet(b, effectiveTheme.accent)}</span>
                      </li>
                    ))}
                  </ul>
                  {slide.video_url && slide.slide_layout !== "hero" ? (
                    <video
                      src={slide.video_url}
                      controls
                      autoPlay
                      loop
                      muted
                      playsInline
                      className={cn(
                        "rounded-2xl max-h-80 w-full border shadow-xl",
                        slide.image_fit === "contain" ? "object-contain bg-black/60" : "object-cover",
                      )}
                      style={{ borderColor: effectiveTheme.border }}
                    />
                  ) : slide.image_url && slide.slide_layout !== "hero" ? (
                    <img
                      src={slide.image_url}
                      alt=""
                      className={cn(
                        "rounded-2xl max-h-80 w-full border shadow-xl",
                        slide.image_fit === "contain" ? "object-contain bg-black/40" : "object-cover",
                      )}
                      style={{ borderColor: effectiveTheme.border }}
                    />
                  ) : null}
                </div>
              )}
            </div>

            <div
              className="relative z-10 flex items-center justify-between gap-4 text-xs border-t pt-3"
              style={{ color: effectiveTheme.mutedFg, borderColor: effectiveTheme.border }}
            >
              <span className="truncate max-w-xl">{slide.notes ? slide.notes : title}</span>
              <span className="font-mono font-bold tabular-nums shrink-0" style={{ color: effectiveTheme.accent }}>
                {currentIdx + 1} / {slides.length}
              </span>
            </div>
          </div>

          <div className="fixed bottom-6 flex items-center gap-3 rounded-full bg-[#1b1b1b]/95 border border-white/[0.12] px-4 py-2 backdrop-blur-md shadow-2xl">
            <button
              type="button"
              onClick={() => setCurrentIdx(Math.max(0, currentIdx - 1))}
              disabled={currentIdx === 0}
              className="p-1.5 text-white hover:text-neutral-300 disabled:opacity-30 cursor-pointer"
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
              className="p-1.5 text-white hover:text-neutral-300 disabled:opacity-30 cursor-pointer"
            >
              <ChevronRight className="size-5" />
            </button>
            <div className="h-4 w-px bg-white/[0.15]" />
            <button
              type="button"
              onClick={() => (speaking ? stopSpeaking() : speakSlide(currentIdx))}
              className={cn("p-1.5 text-white transition cursor-pointer", speaking && "text-emerald-400")}
              title="Narrate Slide"
            >
              <Volume2 className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => setPresent(false)}
              className="rounded-full bg-[#242424] border border-white/[0.12] px-3 py-1 text-xs font-bold text-white hover:bg-[#2a2a2a] cursor-pointer"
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

      {/* Custom Image Model Studio & Trainer */}
      <ImageModelTrainerModal
        open={isTrainerOpen}
        onClose={() => setIsTrainerOpen(false)}
        onSelectModelForChat={(modelId) => selectImageModel(modelId)}
      />
    </div>
  );
}
