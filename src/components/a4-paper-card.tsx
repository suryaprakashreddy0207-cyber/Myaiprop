import React, { useState, useRef } from "react";
import {
  FileText,
  Printer,
  Copy,
  Check,
  Eye,
  EyeOff,
  Sparkles,
  Edit3,
  Palette,
  CheckCircle2,
  XCircle,
  HelpCircle,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export type PaperStyle = "ruled" | "legal" | "grid" | "vintage" | "blank";
export type HandwritingFont = "caveat" | "patrick" | "kalam" | "indie" | "clean";
export type InkColor = "blue" | "black" | "pencil" | "red";

export interface A4PaperItem {
  id: string;
  type: "text" | "question" | "heading" | "fill_blank";
  content: string;
  options?: string[];
  correctAnswer?: string;
  explanation?: string;
}

export interface A4PaperData {
  title: string;
  subtitle?: string;
  subject?: string;
  paperStyle?: PaperStyle;
  handwritingFont?: HandwritingFont;
  inkColor?: InkColor;
  dateStr?: string;
  studentName?: string;
  isWorksheet?: boolean;
  scoreTotal?: number;
  items: A4PaperItem[];
  rawText?: string;
}

interface A4PaperCardProps {
  data: A4PaperData;
  className?: string;
}

export function A4PaperCard({ data, className }: A4PaperCardProps) {
  const [paperStyle, setPaperStyle] = useState<PaperStyle>(data.paperStyle || "ruled");
  const [font, setFont] = useState<HandwritingFont>(data.handwritingFont || "caveat");
  const [inkColor, setInkColor] = useState<InkColor>(data.inkColor || "blue");
  const [isEditing, setIsEditing] = useState(false);
  const [editableTitle, setEditableTitle] = useState(data.title);
  const [editableItems, setEditableItems] = useState<A4PaperItem[]>(data.items);
  const [editableRawText, setEditableRawText] = useState(data.rawText || "");
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [fillAnswers, setFillAnswers] = useState<Record<string, string>>({});
  const [showAnswers, setShowAnswers] = useState(false);
  const [copied, setCopied] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);

  const fontClassMap: Record<HandwritingFont, string> = {
    caveat: "font-caveat text-xl sm:text-2xl leading-[28px]",
    patrick: "font-patrick text-lg sm:text-xl leading-[28px]",
    kalam: "font-kalam text-lg sm:text-xl leading-[28px]",
    indie: "font-indie text-lg sm:text-xl leading-[28px]",
    clean: "font-serif text-base sm:text-lg leading-[28px]",
  };

  const inkColorClassMap: Record<InkColor, string> = {
    blue: "text-[#1d4ed8]",
    black: "text-[#18181b]",
    pencil: "text-[#475569]",
    red: "text-[#b91c1c]",
  };

  const inkBorderMap: Record<InkColor, string> = {
    blue: "border-[#1d4ed8]/30",
    black: "border-black/30",
    pencil: "border-slate-500/30",
    red: "border-red-500/30",
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCopy = () => {
    let plain = `${editableTitle.toUpperCase()}\n`;
    if (data.subject) plain += `Subject: ${data.subject}\n`;
    plain += `Date: ____________________  Name: ____________________\n\n`;

    if (editableItems.length > 0) {
      editableItems.forEach((item, idx) => {
        if (item.type === "heading") {
          plain += `\n--- ${item.content} ---\n`;
        } else if (item.type === "question") {
          plain += `${idx + 1}. ${item.content}\n`;
          if (item.options) {
            item.options.forEach((opt, oIdx) => {
              plain += `   ${String.fromCharCode(65 + oIdx)}) ${opt}\n`;
            });
          }
          if (showAnswers && item.correctAnswer) {
            plain += `   [Correct Answer: ${item.correctAnswer}]\n`;
          }
        } else {
          plain += `${item.content}\n`;
        }
      });
    } else {
      plain += editableRawText;
    }

    navigator.clipboard.writeText(plain);
    setCopied(true);
    toast.success("A4 Paper text copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSelectOption = (itemId: string, optionLetter: string) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [itemId]: optionLetter,
    }));
  };

  const handleResetAnswers = () => {
    setSelectedAnswers({});
    setFillAnswers({});
    toast.info("Answers cleared.");
  };

  return (
    <div
      className={cn(
        "my-4 w-full max-w-2xl rounded-2xl border border-blue-500/40 bg-[#081228] p-3 sm:p-5 text-white shadow-2xl animate-in fade-in-0 slide-in-from-bottom-2",
        className,
      )}
    >
      {/* Top Banner Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-blue-900/40 pb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 to-cyan-500 text-white shadow-md shadow-blue-500/30">
            <FileText className="size-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-white tracking-wide">
                {data.isWorksheet ? "A4 Interactive Worksheet" : "A4 Handwritten Paper"}
              </span>
              <span className="inline-flex items-center gap-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/40 px-1.5 py-0.2 text-[9px] font-semibold text-cyan-300">
                <Sparkles className="size-2.5" />
                Live Model
              </span>
            </div>
            <span className="text-[10px] text-blue-300/70 block">
              Printable 210x297mm standard sheet • Editable & interactive
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          {data.isWorksheet && (
            <button
              type="button"
              onClick={() => setShowAnswers((v) => !v)}
              className={cn(
                "flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer border",
                showAnswers
                  ? "bg-amber-500/20 border-amber-500/40 text-amber-300"
                  : "bg-blue-950/50 border-blue-500/30 text-blue-300 hover:text-white",
              )}
              title="Show or hide answer key"
            >
              {showAnswers ? <EyeOff className="size-3" /> : <Eye className="size-3" />}
              <span>{showAnswers ? "Hide Answers" : "Answer Key"}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsEditing((v) => !v)}
            className={cn(
              "flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer border",
              isEditing
                ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300"
                : "bg-blue-950/50 border-blue-500/30 text-blue-300 hover:text-white",
            )}
            title="Edit text directly on the paper"
          >
            <Edit3 className="size-3" />
            <span>{isEditing ? "Finish Editing" : "Edit on Paper"}</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1 text-[11px] font-bold text-white shadow-md shadow-blue-500/25 hover:bg-blue-500 transition cursor-pointer"
            title="Print A4 sheet or save as PDF"
          >
            <Printer className="size-3" />
            <span>Print A4 / PDF</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1 rounded-lg border border-blue-500/30 bg-blue-950/50 px-2 py-1 text-[11px] font-semibold text-blue-300 hover:text-white transition cursor-pointer"
            title="Copy plain paper text"
          >
            {copied ? <Check className="size-3 text-emerald-400" /> : <Copy className="size-3" />}
          </button>
        </div>
      </div>

      {/* Style & Ink Controls Bar */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-blue-200/80">
        {/* Paper Style Selector */}
        <div className="flex items-center gap-1">
          <span className="text-blue-300/60 font-medium">Paper:</span>
          {(
            [
              { id: "ruled", label: "Ruled A4" },
              { id: "legal", label: "Legal Yellow" },
              { id: "grid", label: "Math Grid" },
              { id: "vintage", label: "Vintage" },
              { id: "blank", label: "Blank A4" },
            ] as const
          ).map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setPaperStyle(s.id)}
              className={cn(
                "rounded-md px-2 py-0.5 text-[10px] font-medium transition cursor-pointer",
                paperStyle === s.id
                  ? "bg-blue-600 text-white font-bold shadow-xs"
                  : "bg-blue-950/60 text-blue-300/70 hover:text-white",
              )}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Font & Ink Color */}
        <div className="flex items-center gap-2">
          {/* Font */}
          <div className="flex items-center gap-1">
            <span className="text-blue-300/60 font-medium">Font:</span>
            {(
              [
                { id: "caveat", label: "Cursive" },
                { id: "patrick", label: "Neat Print" },
                { id: "kalam", label: "Ink Script" },
                { id: "clean", label: "Type" },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFont(f.id)}
                className={cn(
                  "rounded-md px-1.5 py-0.5 text-[10px] font-medium transition cursor-pointer",
                  font === f.id
                    ? "bg-cyan-500/20 text-cyan-200 border border-cyan-400/40"
                    : "text-blue-300/60 hover:text-white",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Ink color dots */}
          <div className="flex items-center gap-1 border-l border-blue-900/60 pl-2">
            {(
              [
                { id: "blue", color: "#1d4ed8", title: "Blue Fountain Ink" },
                { id: "black", color: "#18181b", title: "Black Ballpoint" },
                { id: "pencil", color: "#475569", title: "Pencil Graphite" },
                { id: "red", color: "#dc2626", title: "Red Teacher Ink" },
              ] as const
            ).map((ink) => (
              <button
                key={ink.id}
                type="button"
                onClick={() => setInkColor(ink.id)}
                className={cn(
                  "size-3.5 rounded-full transition cursor-pointer ring-offset-1 ring-offset-[#081228]",
                  inkColor === ink.id ? "ring-2 ring-white scale-110" : "opacity-70 hover:opacity-100",
                )}
                style={{ backgroundColor: ink.color }}
                title={ink.title}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Realistic A4 Paper Sheet (Canvas) */}
      <div className="mt-3.5 overflow-hidden rounded-xl border border-blue-900/50 bg-[#030712] p-2 sm:p-4 shadow-2xl">
        <div
          ref={sheetRef}
          id="printable-paper-sheet"
          className={cn(
            "relative mx-auto w-full max-w-[620px] rounded-sm transition-all duration-200 shadow-[0_15px_40px_rgba(0,0,0,0.7),0_0_15px_rgba(30,58,138,0.2)]",
            paperStyle === "ruled" && "paper-ruled-pattern",
            paperStyle === "legal" && "paper-legal-pattern",
            paperStyle === "grid" && "paper-grid-pattern",
            paperStyle === "vintage" && "paper-vintage-pattern",
            paperStyle === "blank" && "paper-blank-pattern",
          )}
          style={{
            minHeight: "780px",
            padding: "36px 32px 48px 56px",
          }}
        >
          {/* 3 Physical Binder Punch Holes on the Left (Screen only) */}
          <div className="no-print pointer-events-none absolute left-3 top-0 bottom-0 flex flex-col justify-around py-16">
            <div className="size-4 rounded-full bg-[#1e293b]/20 shadow-inner border border-slate-300/40" />
            <div className="size-4 rounded-full bg-[#1e293b]/20 shadow-inner border border-slate-300/40" />
            <div className="size-4 rounded-full bg-[#1e293b]/20 shadow-inner border border-slate-300/40" />
          </div>

          {/* Red Left Margin Line (for ruled & legal sheets) */}
          {(paperStyle === "ruled" || paperStyle === "legal") && (
            <div
              className={cn(
                "pointer-events-none absolute top-0 bottom-0",
                paperStyle === "legal"
                  ? "left-12 w-[3px] border-l-2 border-r border-rose-400/80"
                  : "left-12 w-[1.5px] bg-rose-400/80",
              )}
            />
          )}

          {/* Paper Header Block */}
          <div className="mb-4 border-b-2 border-slate-700/60 pb-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              {isEditing ? (
                <input
                  type="text"
                  value={editableTitle}
                  onChange={(e) => setEditableTitle(e.target.value)}
                  className="font-serif text-lg sm:text-xl font-bold uppercase tracking-wider text-slate-900 bg-white/60 border border-blue-400/50 rounded px-1.5 outline-none w-full"
                />
              ) : (
                <h1 className="font-serif text-lg sm:text-xl font-extrabold uppercase tracking-wider text-slate-900">
                  {editableTitle}
                </h1>
              )}

              {data.subject && (
                <span className="font-serif text-xs font-semibold text-slate-600">
                  {data.subject}
                </span>
              )}
            </div>

            {/* Student Name / Date / Score line */}
            <div className="mt-2 flex flex-wrap items-center justify-between text-xs text-slate-600 font-serif gap-2">
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-slate-800">Name:</span>
                <span className="inline-block border-b border-slate-500 w-32 sm:w-44 text-slate-800 font-caveat text-lg">
                  {data.studentName || ""}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-slate-800">Date:</span>
                <span className="inline-block border-b border-slate-500 w-24 sm:w-28 text-slate-800 font-caveat text-lg">
                  {data.dateStr || new Date().toLocaleDateString()}
                </span>
              </div>
              {data.isWorksheet && (
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-slate-800">Score:</span>
                  <span className="inline-block border-b border-slate-500 w-16 text-center text-slate-800 font-bold">
                    {data.scoreTotal ? `___/${data.scoreTotal}` : "___/100"}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Paper Body Content (Rendered with Handwriting & Spacing) */}
          <div className={cn("select-text", fontClassMap[font], inkColorClassMap[inkColor])}>
            {isEditing ? (
              <textarea
                value={editableRawText}
                onChange={(e) => setEditableRawText(e.target.value)}
                rows={18}
                className={cn(
                  "w-full bg-transparent resize-y outline-none p-1 border rounded",
                  inkBorderMap[inkColor],
                )}
                placeholder="Type your notes or worksheet content directly on the paper lines..."
              />
            ) : editableItems.length > 0 ? (
              <div className="space-y-4">
                {editableItems.map((item, idx) => {
                  if (item.type === "heading") {
                    return (
                      <div key={item.id || idx} className="pt-2 pb-1">
                        <h2 className="font-serif text-base font-bold uppercase tracking-wide text-slate-800 underline decoration-slate-400">
                          {item.content}
                        </h2>
                      </div>
                    );
                  }

                  if (item.type === "question") {
                    const isSelected = selectedAnswers[item.id];
                    const isCorrect = showAnswers && isSelected === item.correctAnswer;
                    const isWrong = showAnswers && isSelected && isSelected !== item.correctAnswer;

                    return (
                      <div key={item.id || idx} className="rounded-lg p-1.5 transition">
                        <div className="flex items-start gap-2">
                          <span className="font-bold shrink-0">{idx + 1}.</span>
                          <div className="flex-1">
                            <p className="font-medium">{item.content}</p>

                            {/* Multiple choice options */}
                            {item.options && item.options.length > 0 && (
                              <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-1.5 pl-2 text-sm sm:text-base">
                                {item.options.map((opt, oIdx) => {
                                  const letter = String.fromCharCode(65 + oIdx);
                                  const optionSelected = selectedAnswers[item.id] === letter;
                                  const optionIsAnswer = showAnswers && item.correctAnswer === letter;

                                  return (
                                    <button
                                      key={oIdx}
                                      type="button"
                                      onClick={() => handleSelectOption(item.id, letter)}
                                      className={cn(
                                        "flex items-center gap-2 rounded-md px-2 py-1 text-left transition cursor-pointer border",
                                        optionSelected
                                          ? "bg-blue-500/15 border-blue-500 font-bold"
                                          : "border-slate-300/60 hover:bg-slate-500/10",
                                        optionIsAnswer && "bg-emerald-500/20 border-emerald-600 text-emerald-800 font-bold",
                                      )}
                                    >
                                      <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-current text-xs font-bold">
                                        {letter}
                                      </span>
                                      <span className="flex-1">{opt}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            )}

                            {/* Fill in the blanks input */}
                            {item.type === "fill_blank" && (
                              <div className="mt-1 flex items-center gap-2">
                                <span className="text-xs font-sans text-slate-600">Answer:</span>
                                <input
                                  type="text"
                                  value={fillAnswers[item.id] || ""}
                                  onChange={(e) =>
                                    setFillAnswers((p) => ({ ...p, [item.id]: e.target.value }))
                                  }
                                  placeholder="Write answer here..."
                                  className="border-b-2 border-slate-700 bg-transparent px-2 py-0.5 text-base font-caveat text-blue-900 outline-none w-48"
                                />
                              </div>
                            )}

                            {/* Answer key feedback */}
                            {showAnswers && item.correctAnswer && (
                              <div className="mt-2 rounded-md bg-emerald-50 border border-emerald-300 p-2 text-xs font-sans text-emerald-900">
                                <span className="font-bold">Correct Answer: {item.correctAnswer}</span>
                                {item.explanation && (
                                  <p className="mt-0.5 text-slate-600">{item.explanation}</p>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  }

                  // Default text paragraph
                  return (
                    <p key={item.id || idx} className="whitespace-pre-wrap leading-relaxed">
                      {item.content}
                    </p>
                  );
                })}
              </div>
            ) : (
              <div className="whitespace-pre-wrap leading-[28px]">
                {editableRawText}
              </div>
            )}
          </div>

          {/* Footer watermark / Grade line */}
          <div className="mt-8 border-t border-slate-400/50 pt-2 flex items-center justify-between text-[11px] font-serif text-slate-500">
            <span>My AI Pro Education Studio</span>
            <span>Page 1 of 1</span>
          </div>
        </div>
      </div>
    </div>
  );
}
