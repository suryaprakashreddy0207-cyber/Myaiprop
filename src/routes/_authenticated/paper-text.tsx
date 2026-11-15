import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import React, { useState, useRef, useEffect } from "react";
import { toast } from "sonner";
import {
  FileText,
  Upload,
  Camera,
  Sparkles,
  Printer,
  Download,
  Copy,
  Check,
  RotateCcw,
  Sliders,
  Type,
  Palette,
  Eye,
  BookOpen,
  SplitSquareVertical,
  Maximize2,
  Trash2,
  HelpCircle,
  FileCheck,
  RefreshCw,
  FolderOpen,
} from "lucide-react";
import { TopTabs } from "@/components/top-tabs";
import { FeatureNavBar } from "@/components/feature-nav-bar";
import { extractHandwrittenNotes, enhancePaperText } from "@/lib/paper-notes.functions";

export const Route = createFileRoute("/_authenticated/paper-text")({
  component: PaperTextPage,
});

type PaperStyle = "ruled" | "legal" | "grid" | "vintage" | "blank";

interface HandwritingFont {
  id: string;
  name: string;
  className: string;
}

const FONTS: HandwritingFont[] = [
  { id: "caveat", name: "Caveat (Natural Cursive)", className: "font-caveat" },
  { id: "kalam", name: "Kalam (Organic Pen)", className: "font-kalam" },
  { id: "shadows", name: "Shadows (Ballpoint Gel)", className: "font-shadows" },
  { id: "indie", name: "Indie Flower (Casual)", className: "font-indie" },
  { id: "patrick", name: "Patrick Hand (Neat Classroom)", className: "font-patrick" },
  { id: "reenie", name: "Reenie Beanie (Quick Scribe)", className: "font-reenie" },
  { id: "architect", name: "Architect Daughter (Drafter)", className: "font-architect" },
];

interface InkColor {
  id: string;
  name: string;
  colorHex: string;
  twClass: string;
}

const INK_COLORS: InkColor[] = [
  { id: "blue", name: "Classic Blue Ballpoint", colorHex: "#1e3a8a", twClass: "text-[#1e3a8a]" },
  { id: "darkblue", name: "Royal Blue Ink", colorHex: "#1d4ed8", twClass: "text-[#1d4ed8]" },
  { id: "black", name: "Gel Pen Black", colorHex: "#18181b", twClass: "text-[#18181b]" },
  { id: "pencil", name: "Graphite Pencil", colorHex: "#4b5563", twClass: "text-[#4b5563]" },
  { id: "red", name: "Teacher / Red Ink", colorHex: "#b91c1c", twClass: "text-[#b91c1c]" },
  { id: "green", name: "Emerald Green", colorHex: "#047857", twClass: "text-[#047857]" },
];

const DEFAULT_SAMPLE_TEXT = `Physics 101: Newton's Laws & Mechanics
Date: Today | Topic: Summary Notes

1. Newton's First Law (Law of Inertia)
   An object remains at rest, or in uniform motion in a straight line, unless acted upon by an external net force.
   - Example: A puck sliding on frictionless ice continues moving indefinitely.

2. Newton's Second Law: F = m · a
   The rate of change of momentum of an object is directly proportional to the applied force.
   - Mass (m) in kilograms (kg)
   - Acceleration (a) in m/s²
   - Force (F) measured in Newtons (N)

3. Newton's Third Law (Action & Reaction)
   For every action, there is an equal and opposite reaction force.
   - Walking: Feet push backward on the pavement, ground pushes forward on feet.
   - Rocket propulsion: Fuel exhausts downward, propelling the spacecraft upwards into orbit.

Key Formulas to Memorize:
• v = u + at
• s = ut + ½at²
• v² = u² + 2as

Next class: Momentum conservation and elastic collisions!`;

export function PaperTextPage() {
  const [text, setText] = useState<string>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("paper_text_draft") || DEFAULT_SAMPLE_TEXT;
    }
    return DEFAULT_SAMPLE_TEXT;
  });

  const [dateHeader, setDateHeader] = useState<string>(() => {
    const d = new Date();
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  });
  const [pageNumber, setPageNumber] = useState<string>("Page 1");

  // Paper styling state
  const [paperStyle, setPaperStyle] = useState<PaperStyle>("ruled");
  const [selectedFont, setSelectedFont] = useState<string>("caveat");
  const [selectedInk, setSelectedInk] = useState<string>("blue");
  const [fontSize, setFontSize] = useState<number>(18);
  const [lineHeight, setLineHeight] = useState<number>(28);
  const [letterSpacing, setLetterSpacing] = useState<number>(0);
  const [showHoles, setShowHoles] = useState<boolean>(true);
  const [showMarginLine, setShowMarginLine] = useState<boolean>(true);
  const [showTopHeader, setShowTopHeader] = useState<boolean>(true);
  const [inkPressure, setInkPressure] = useState<number>(95); // opacity percentage

  // UI state
  const [viewMode, setViewMode] = useState<"split" | "paper" | "editor">("split");
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [isEnhancing, setIsEnhancing] = useState<boolean>(false);
  const [uploadedImagePreview, setUploadedImagePreview] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const paperSheetRef = useRef<HTMLDivElement>(null);

  // Server functions
  const runExtractNotes = useServerFn(extractHandwrittenNotes);
  const runEnhanceText = useServerFn(enhancePaperText);

  // Save draft locally
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("paper_text_draft", text);
    }
  }, [text]);

  const activeFontObj = FONTS.find((f) => f.id === selectedFont) || FONTS[0];
  const activeInkObj = INK_COLORS.find((c) => c.id === selectedInk) || INK_COLORS[0];

  // Process uploaded image file for OCR
  const handleProcessImageFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file (PNG, JPG, HEIC, WebP).");
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      setUploadedImagePreview(dataUrl);

      setIsScanning(true);
      toast.loading("Analyzing handwritten notes with AI...", { id: "scan-loading" });

      try {
        const result = await runExtractNotes({
          data: {
            imageBase64: dataUrl,
            mimeType: file.type || "image/jpeg",
          },
        });

        if (result.success && result.text) {
          setText(result.text);
          toast.success("Handwritten notes transcribed successfully into paper text!", {
            id: "scan-loading",
          });
        } else {
          toast.error(result.error || "Could not transcribe image. Please try again with a clearer photo.", {
            id: "scan-loading",
          });
        }
      } catch (err: any) {
        toast.error("Failed to transcribe image: " + (err?.message || "Unknown error"), {
          id: "scan-loading",
        });
      } finally {
        setIsScanning(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleEnhance = async (mode: "student_notes" | "bullet_summary" | "clean_grammar" | "expand_lecture" | "letter") => {
    if (!text.trim()) {
      toast.error("Type some text first before enhancing.");
      return;
    }

    setIsEnhancing(true);
    toast.loading("Polishing notes with AI...", { id: "enhance-loading" });

    try {
      const result = await runEnhanceText({
        data: {
          text,
          mode,
        },
      });

      if (result.success && result.text) {
        setText(result.text);
        toast.success("Notes formatted and updated!", { id: "enhance-loading" });
      } else {
        toast.error("Could not enhance text: " + (result.error || "Unknown error"), {
          id: "enhance-loading",
        });
      }
    } catch (err: any) {
      toast.error("Enhance failed: " + (err?.message || "Unknown error"), {
        id: "enhance-loading",
      });
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleCopyText = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Text copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleResetToSample = () => {
    setText(DEFAULT_SAMPLE_TEXT);
    setUploadedImagePreview(null);
    toast.info("Restored sample handwritten notes.");
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#070e20] text-blue-100 font-sans">
      {/* Top navigation tabs */}
      <div className="no-print border-b border-blue-900/30">
        <TopTabs />
      </div>

      {/* Feature navbar */}
      <div className="no-print">
        <FeatureNavBar activeTab="paper" />
      </div>

      {/* Subheader Toolbar */}
      <header className="no-print border-b border-blue-500/20 bg-[#0a1530]/90 backdrop-blur-md px-4 py-3 sticky top-0 z-30 shadow-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-pink-500 shadow-md shadow-pink-500/20">
              <FileText className="size-5 text-white" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                Paper Text & Handwritten Notes
                <span className="rounded-full bg-blue-500/20 px-2 py-0.5 text-[10px] font-semibold text-blue-300 border border-blue-500/30">
                  A4 Generator & Scanner
                </span>
              </h1>
              <p className="text-xs text-blue-300/80">
                Upload handwritten notes to transcribe, or type text to generate realistic A4 notebook paper
              </p>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            {/* View Mode Toggle */}
            <div className="flex items-center rounded-lg bg-blue-950/70 p-1 border border-blue-800/40 text-xs">
              <button
                type="button"
                onClick={() => setViewMode("split")}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium transition ${
                  viewMode === "split"
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-blue-300 hover:text-white"
                }`}
                title="Split View (Editor + Paper Sheet)"
              >
                <SplitSquareVertical className="size-3.5" />
                <span className="hidden sm:inline">Split</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("paper")}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium transition ${
                  viewMode === "paper"
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-blue-300 hover:text-white"
                }`}
                title="Paper Sheet View Only"
              >
                <Eye className="size-3.5" />
                <span className="hidden sm:inline">Paper Sheet</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("editor")}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium transition ${
                  viewMode === "editor"
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-blue-300 hover:text-white"
                }`}
                title="Type/Edit Text View Only"
              >
                <Type className="size-3.5" />
                <span className="hidden sm:inline">Editor</span>
              </button>
            </div>

            {/* Print button */}
            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-md hover:from-blue-500 hover:to-indigo-500 transition active:scale-95 cursor-pointer"
              title="Print real A4 paper sheet or Save to PDF"
            >
              <Printer className="size-3.5" />
              <span>Print A4</span>
            </button>

            {/* Copy button */}
            <button
              type="button"
              onClick={handleCopyText}
              className="flex items-center gap-1.5 rounded-lg bg-blue-900/60 border border-blue-700/40 px-3 py-1.5 text-xs font-medium text-blue-200 hover:bg-blue-800/80 hover:text-white transition active:scale-95"
            >
              {copied ? <Check className="size-3.5 text-emerald-400" /> : <Copy className="size-3.5" />}
              <span className="hidden sm:inline">{copied ? "Copied" : "Copy Text"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 gap-6">
        {/* Style Controls Bar (no-print) */}
        <section className="no-print rounded-2xl border border-blue-500/20 bg-[#0c1938]/80 p-4 shadow-xl backdrop-blur-xl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Paper Template Selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-300 flex items-center gap-1">
                <BookOpen className="size-3.5 text-blue-400" />
                Paper Style:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "ruled", label: "Ruled Notebook" },
                  { id: "legal", label: "Yellow Legal Pad" },
                  { id: "grid", label: "Grid Graph Paper" },
                  { id: "vintage", label: "Vintage Parchment" },
                  { id: "blank", label: "Clean Blank A4" },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPaperStyle(item.id as PaperStyle)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                      paperStyle === item.id
                        ? "bg-blue-500 text-white shadow-sm"
                        : "bg-blue-950/60 text-blue-300 hover:bg-blue-900/80"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Handwriting Font Selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-300 flex items-center gap-1">
                <Type className="size-3.5 text-blue-400" />
                Handwriting Font:
              </span>
              <select
                value={selectedFont}
                onChange={(e) => setSelectedFont(e.target.value)}
                className="rounded-lg bg-[#08122c] border border-blue-500/30 px-3 py-1 text-xs text-white focus:outline-none focus:ring-1 focus:ring-blue-400"
              >
                {FONTS.map((font) => (
                  <option key={font.id} value={font.id} className="bg-[#08122c] text-white">
                    {font.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Ink Color Selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-300 flex items-center gap-1">
                <Palette className="size-3.5 text-blue-400" />
                Ink Pen:
              </span>
              <div className="flex items-center gap-1.5">
                {INK_COLORS.map((ink) => (
                  <button
                    key={ink.id}
                    type="button"
                    onClick={() => setSelectedInk(ink.id)}
                    className={`size-6 rounded-full border-2 transition-transform cursor-pointer ${
                      selectedInk === ink.id ? "scale-110 border-white shadow-[0_0_10px_rgba(255,255,255,0.4)]" : "border-transparent opacity-80 hover:opacity-100"
                    }`}
                    style={{ backgroundColor: ink.colorHex }}
                    title={ink.name}
                  />
                ))}
              </div>
            </div>

            {/* Adjustments: Font Size & Spacing */}
            <div className="flex items-center gap-4 text-xs">
              <label className="flex items-center gap-1.5 text-blue-300">
                <span>Size:</span>
                <input
                  type="range"
                  min="13"
                  max="26"
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                  className="w-16 accent-blue-500 cursor-pointer"
                />
                <span className="w-5 text-white">{fontSize}</span>
              </label>

              <label className="flex items-center gap-1.5 text-blue-300">
                <span>Ink:</span>
                <input
                  type="range"
                  min="70"
                  max="100"
                  value={inkPressure}
                  onChange={(e) => setInkPressure(Number(e.target.value))}
                  className="w-16 accent-blue-500 cursor-pointer"
                />
                <span className="w-7 text-white">{inkPressure}%</span>
              </label>

              <div className="flex items-center gap-2 border-l border-blue-800/40 pl-3">
                <label className="flex items-center gap-1 text-[11px] text-blue-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showMarginLine}
                    onChange={(e) => setShowMarginLine(e.target.checked)}
                    className="accent-blue-500 rounded"
                  />
                  Margin
                </label>
                <label className="flex items-center gap-1 text-[11px] text-blue-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showHoles}
                    onChange={(e) => setShowHoles(e.target.checked)}
                    className="accent-blue-500 rounded"
                  />
                  Holes
                </label>
                <label className="flex items-center gap-1 text-[11px] text-blue-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showTopHeader}
                    onChange={(e) => setShowTopHeader(e.target.checked)}
                    className="accent-blue-500 rounded"
                  />
                  Header
                </label>
              </div>
            </div>
          </div>
        </section>

        {/* Content Area: Split View, Editor, or Paper Sheet */}
        <div
          className={`grid gap-6 ${
            viewMode === "split"
              ? "grid-cols-1 lg:grid-cols-12"
              : viewMode === "editor"
              ? "grid-cols-1"
              : "grid-cols-1"
          }`}
        >
          {/* Left Column: Input / Editor / Scanner (Hidden if viewMode === 'paper') */}
          {viewMode !== "paper" && (
            <div className={`flex flex-col gap-4 ${viewMode === "split" ? "lg:col-span-5" : ""}`}>
              {/* Scan / Upload Box */}
              <div className="rounded-2xl border border-blue-500/20 bg-[#0c1938]/80 p-4 shadow-xl backdrop-blur-xl">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="size-4 text-pink-400" />
                    <h2 className="text-sm font-semibold text-white">Scan Handwritten Notes</h2>
                  </div>
                  <span className="text-[11px] text-blue-300/80">AI Multimodal OCR</span>
                </div>

                <p className="text-xs text-blue-200/70 mb-3">
                  Upload a photo of your handwritten paper or A4 sheet. AI will transcribe the handwriting into editable paper text.
                </p>

                <div className="grid grid-cols-2 gap-2 mb-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isScanning}
                    className="flex items-center justify-center gap-2 rounded-xl border border-blue-500/30 bg-blue-950/60 p-2.5 text-xs font-semibold text-blue-100 hover:bg-blue-900/60 transition cursor-pointer disabled:opacity-50"
                  >
                    <Upload className="size-4 text-blue-400" />
                    <span>Upload Photo</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    disabled={isScanning}
                    className="flex items-center justify-center gap-2 rounded-xl border border-blue-500/30 bg-blue-950/60 p-2.5 text-xs font-semibold text-blue-100 hover:bg-blue-900/60 transition cursor-pointer disabled:opacity-50"
                  >
                    <Camera className="size-4 text-pink-400" />
                    <span>Take Picture</span>
                  </button>
                </div>

                {/* Hidden Inputs */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleProcessImageFile(file);
                  }}
                />
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleProcessImageFile(file);
                  }}
                />

                {/* Image Preview & Status */}
                {isScanning && (
                  <div className="flex items-center justify-center gap-2 rounded-xl bg-blue-900/40 p-3 text-xs text-blue-200 border border-blue-700/50">
                    <RefreshCw className="size-4 animate-spin text-pink-400" />
                    <span>Transcribing handwritten notes with Gemini Vision...</span>
                  </div>
                )}

                {uploadedImagePreview && !isScanning && (
                  <div className="relative rounded-xl overflow-hidden border border-blue-500/30 bg-black/40 p-2 mt-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <img
                        src={uploadedImagePreview}
                        alt="Scanned Notes"
                        className="size-12 object-cover rounded-lg border border-blue-400/30"
                      />
                      <div className="text-xs">
                        <div className="text-white font-medium">Scanned Paper Image</div>
                        <div className="text-emerald-400 flex items-center gap-1">
                          <Check className="size-3" /> Transcribed into sheet
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setUploadedImagePreview(null)}
                      className="text-blue-400 hover:text-red-400 p-1"
                      title="Clear photo"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Text Input / Type-In Editor Box */}
              <div className="rounded-2xl border border-blue-500/20 bg-[#0c1938]/80 p-4 shadow-xl backdrop-blur-xl flex-1 flex flex-col">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Type className="size-4 text-blue-400" />
                    <h2 className="text-sm font-semibold text-white">Type In Text</h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleResetToSample}
                      className="text-[11px] text-blue-400 hover:text-blue-200 flex items-center gap-1"
                      title="Reset to sample notes"
                    >
                      <RotateCcw className="size-3" /> Reset Sample
                    </button>
                    <button
                      type="button"
                      onClick={() => setText("")}
                      className="text-[11px] text-red-400 hover:text-red-300"
                    >
                      Clear
                    </button>
                  </div>
                </div>

                <p className="text-xs text-blue-200/70 mb-2">
                  Type, edit, or paste whatever you want to appear on the paper. Changes reflect live on the paper sheet.
                </p>

                {/* Header Inputs (Date & Page) */}
                {showTopHeader && (
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    <div>
                      <label className="text-[10px] uppercase font-semibold text-blue-300/80 mb-1 block">
                        Date Label:
                      </label>
                      <input
                        type="text"
                        value={dateHeader}
                        onChange={(e) => setDateHeader(e.target.value)}
                        placeholder="e.g. Oct 29, 2026"
                        className="w-full rounded-lg bg-[#08122c] border border-blue-500/30 px-2.5 py-1 text-xs text-white focus:outline-none focus:ring-1 focus:ring-blue-400"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-semibold text-blue-300/80 mb-1 block">
                        Page Label:
                      </label>
                      <input
                        type="text"
                        value={pageNumber}
                        onChange={(e) => setPageNumber(e.target.value)}
                        placeholder="e.g. Page 1"
                        className="w-full rounded-lg bg-[#08122c] border border-blue-500/30 px-2.5 py-1 text-xs text-white focus:outline-none focus:ring-1 focus:ring-blue-400"
                      />
                    </div>
                  </div>
                )}

                {/* Main Textarea */}
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Type your notes here... (e.g., lecture summary, todo list, study notes, letter, meeting points)"
                  rows={14}
                  className="w-full flex-1 rounded-xl bg-[#08122c] border border-blue-500/30 p-3 text-xs sm:text-sm text-blue-100 placeholder:text-blue-500/50 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono leading-relaxed resize-y"
                />

                {/* AI Polish & Enhancements */}
                <div className="mt-3 pt-3 border-t border-blue-800/40">
                  <div className="text-[11px] font-semibold text-blue-300 mb-2 flex items-center gap-1">
                    <Sparkles className="size-3 text-pink-400" />
                    AI Note Enhancer:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      disabled={isEnhancing}
                      onClick={() => handleEnhance("student_notes")}
                      className="rounded-lg bg-blue-950/70 border border-blue-700/40 px-2 py-1 text-[11px] text-blue-200 hover:bg-blue-900/80 hover:text-white transition cursor-pointer disabled:opacity-50"
                    >
                      🎓 Student Notes
                    </button>
                    <button
                      type="button"
                      disabled={isEnhancing}
                      onClick={() => handleEnhance("bullet_summary")}
                      className="rounded-lg bg-blue-950/70 border border-blue-700/40 px-2 py-1 text-[11px] text-blue-200 hover:bg-blue-900/80 hover:text-white transition cursor-pointer disabled:opacity-50"
                    >
                      📝 Bullet Summary
                    </button>
                    <button
                      type="button"
                      disabled={isEnhancing}
                      onClick={() => handleEnhance("clean_grammar")}
                      className="rounded-lg bg-blue-950/70 border border-blue-700/40 px-2 py-1 text-[11px] text-blue-200 hover:bg-blue-900/80 hover:text-white transition cursor-pointer disabled:opacity-50"
                    >
                      ✨ Fix Grammar
                    </button>
                    <button
                      type="button"
                      disabled={isEnhancing}
                      onClick={() => handleEnhance("expand_lecture")}
                      className="rounded-lg bg-blue-950/70 border border-blue-700/40 px-2 py-1 text-[11px] text-blue-200 hover:bg-blue-900/80 hover:text-white transition cursor-pointer disabled:opacity-50"
                    >
                      📚 Lecture Format
                    </button>
                    <button
                      type="button"
                      disabled={isEnhancing}
                      onClick={() => handleEnhance("letter")}
                      className="rounded-lg bg-blue-950/70 border border-blue-700/40 px-2 py-1 text-[11px] text-blue-200 hover:bg-blue-900/80 hover:text-white transition cursor-pointer disabled:opacity-50"
                    >
                      💌 Letter Format
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Right Column: Authentic A4 Paper Sheet Preview (Hidden if viewMode === 'editor') */}
          {viewMode !== "editor" && (
            <div className={`flex flex-col items-center ${viewMode === "split" ? "lg:col-span-7" : ""}`}>
              {/* Paper Preview Card */}
              <div className="w-full flex flex-col items-center">
                <div className="w-full flex items-center justify-between mb-2 px-1 text-xs text-blue-300">
                  <div className="flex items-center gap-1.5 font-medium">
                    <Eye className="size-4 text-blue-400" />
                    <span>A4 Paper Sheet View (Standard 210mm × 297mm Ratio)</span>
                  </div>
                  <div className="text-[11px] text-blue-400/80">
                    Font: {activeFontObj.name.split(" ")[0]} • Ink: {activeInkObj.name.split(" ")[0]}
                  </div>
                </div>

                {/* Outer Paper Canvas Container */}
                <div className="w-full overflow-x-auto pb-6 flex justify-center">
                  <div
                    ref={paperSheetRef}
                    id="printable-paper-sheet"
                    className={`relative w-full max-w-[650px] min-h-[920px] rounded-sm transition-all duration-200 shadow-[0_15px_40px_rgba(0,0,0,0.7),0_0_15px_rgba(30,58,138,0.2)] ${
                      paperStyle === "ruled"
                        ? "paper-ruled-pattern"
                        : paperStyle === "legal"
                        ? "paper-legal-pattern"
                        : paperStyle === "grid"
                        ? "paper-grid-pattern"
                        : paperStyle === "vintage"
                        ? "paper-vintage-pattern"
                        : "paper-blank-pattern"
                    }`}
                    style={{
                      aspectRatio: "1 / 1.414", // Exact standard A4 aspect ratio
                    }}
                  >
                    {/* 3 Hole Punch Cutouts (Left Edge) */}
                    {showHoles && (
                      <div className="absolute left-3 top-0 bottom-0 flex flex-col justify-between py-24 pointer-events-none select-none z-10">
                        <div className="size-4 rounded-full bg-[#1e293b]/70 border border-gray-400/60 shadow-inner" />
                        <div className="size-4 rounded-full bg-[#1e293b]/70 border border-gray-400/60 shadow-inner" />
                        <div className="size-4 rounded-full bg-[#1e293b]/70 border border-gray-400/60 shadow-inner" />
                      </div>
                    )}

                    {/* Red / Pink Left Vertical Margin Line */}
                    {showMarginLine && (
                      <div
                        className={`absolute top-0 bottom-0 pointer-events-none select-none z-10 ${
                          paperStyle === "legal"
                            ? "left-14 border-r-2 border-red-400/80"
                            : "left-12 border-r border-rose-400/80"
                        }`}
                      />
                    )}

                    {/* Paper Sheet Content Body */}
                    <div
                      className={`relative w-full h-full p-8 ${
                        showMarginLine ? "pl-16 sm:pl-18" : "pl-8"
                      } ${showHoles ? "pl-16" : ""}`}
                    >
                      {/* Top Header (Date & Page Number) */}
                      {showTopHeader && (
                        <div
                          className={`flex items-center justify-between pb-3 mb-4 border-b border-rose-300/60 ${activeFontObj.className}`}
                          style={{
                            color: activeInkObj.colorHex,
                            opacity: inkPressure / 100,
                            fontSize: `${fontSize + 2}px`,
                          }}
                        >
                          <div className="flex items-center gap-1">
                            <span className="font-semibold">Date:</span>
                            <span>{dateHeader || "_____________"}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="font-semibold">Page:</span>
                            <span>{pageNumber || "1"}</span>
                          </div>
                        </div>
                      )}

                      {/* Handwritten Text Lines */}
                      <div
                        className={`${activeFontObj.className} whitespace-pre-wrap select-text transition-all`}
                        style={{
                          color: activeInkObj.colorHex,
                          fontSize: `${fontSize}px`,
                          lineHeight: paperStyle === "ruled" ? "28px" : paperStyle === "legal" ? "30px" : `${lineHeight}px`,
                          opacity: inkPressure / 100,
                          letterSpacing: `${letterSpacing}px`,
                          textRendering: "geometricPrecision",
                        }}
                      >
                        {text || (
                          <span className="opacity-40 italic">
                            (Type in your text on the left, or upload a photo of handwritten paper to see it written here...)
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
