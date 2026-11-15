import React, { useState } from "react";
import {
  FileText,
  Printer,
  Download,
  Eye,
  EyeOff,
  Sparkles,
  Copy,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export interface WorksheetData {
  title: string;
  subject?: string;
  gradeLevel?: string;
  paperType?: "lined" | "grid" | "cornell" | "standard";
  sections: {
    heading: string;
    instructions?: string;
    items: {
      id: string;
      question: string;
      options?: string[];
      answer?: string;
      explanation?: string;
    }[];
  }[];
}

interface WorksheetCardProps {
  data: WorksheetData;
  className?: string;
}

export function WorksheetCard({ data, className }: WorksheetCardProps) {
  const [showAnswers, setShowAnswers] = useState(false);
  const [paperStyle, setPaperStyle] = useState<"lined" | "grid" | "cornell" | "standard">(
    data.paperType || "lined",
  );
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);

  const handlePrint = () => {
    window.print();
  };

  const handleCopyText = () => {
    let plain = `${data.title.toUpperCase()}\n`;
    if (data.subject) plain += `Subject: ${data.subject}\n`;
    plain += `Date: ______________   Name: _____________________\n\n`;

    data.sections.forEach((sec, sIdx) => {
      plain += `--- ${sec.heading} ---\n`;
      if (sec.instructions) plain += `Note: ${sec.instructions}\n`;
      sec.items.forEach((item, qIdx) => {
        plain += `${qIdx + 1}. ${item.question}\n`;
        if (item.options) {
          item.options.forEach((opt, oIdx) => {
            plain += `   ${String.fromCharCode(65 + oIdx)}) ${opt}\n`;
          });
        }
        if (showAnswers && item.answer) {
          plain += `   Answer: ${item.answer}\n`;
        }
        plain += `\n`;
      });
    });

    navigator.clipboard.writeText(plain);
    setCopied(true);
    toast.success("Worksheet text copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className={cn(
        "my-3 w-full max-w-2xl rounded-2xl border border-blue-500/30 bg-[#081228] p-4 text-white shadow-xl",
        className,
      )}
    >
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blue-900/40 pb-3">
        <div className="flex items-center gap-2">
          <div className="flex size-7 items-center justify-center rounded-lg bg-blue-600/30 text-blue-400 border border-blue-500/40">
            <FileText className="size-4" />
          </div>
          <div>
            <span className="text-xs font-bold text-white flex items-center gap-1.5">
              Interactive Paper Worksheet
              <Sparkles className="size-3 text-cyan-400" />
            </span>
            <span className="text-[10px] text-blue-300/60 block">Ready to print or solve</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowAnswers((v) => !v)}
            className="flex items-center gap-1 rounded-lg border border-blue-500/30 bg-blue-950/40 px-2.5 py-1 text-[11px] font-semibold text-blue-300 hover:text-white transition cursor-pointer"
          >
            {showAnswers ? <EyeOff className="size-3" /> : <Eye className="size-3" />}
            <span>{showAnswers ? "Hide Answers" : "Show Answers"}</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center gap-1 rounded-lg border border-blue-500/30 bg-blue-600/20 px-2.5 py-1 text-[11px] font-semibold text-blue-200 hover:bg-blue-600/30 hover:text-white transition cursor-pointer"
          >
            <Printer className="size-3" />
            <span>Print</span>
          </button>

          <button
            type="button"
            onClick={handleCopyText}
            className="flex items-center gap-1 rounded-lg border border-blue-500/30 bg-blue-950/40 px-2.5 py-1 text-[11px] font-semibold text-blue-300 hover:text-white transition cursor-pointer"
          >
            {copied ? <Check className="size-3 text-emerald-400" /> : <Copy className="size-3" />}
            <span>{copied ? "Copied" : "Copy"}</span>
          </button>
        </div>
      </div>

      {/* Paper Style Selector */}
      <div className="mt-2.5 flex items-center justify-between text-[11px] text-blue-300/70">
        <span>Paper Style:</span>
        <div className="flex items-center gap-1">
          {(
            [
              { id: "lined", label: "Lined Notebook" },
              { id: "grid", label: "Math Grid" },
              { id: "standard", label: "Clean Exam" },
            ] as const
          ).map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setPaperStyle(s.id)}
              className={cn(
                "rounded-md px-2 py-0.5 font-medium transition cursor-pointer",
                paperStyle === s.id
                  ? "bg-blue-600 text-white"
                  : "bg-blue-950/40 text-blue-300/60 hover:text-white",
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Paper Canvas Sheet */}
      <div
        className={cn(
          "mt-3 rounded-xl p-6 text-slate-800 shadow-inner select-text transition-all",
          paperStyle === "lined" &&
            "bg-[#fdfbf7] relative border-l-4 border-l-rose-400 border border-amber-200/60 shadow-md",
          paperStyle === "grid" &&
            "bg-[#fcfdfa] border border-slate-300 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:16px_16px]",
          paperStyle === "standard" && "bg-white border border-slate-200 shadow-md",
        )}
        style={
          paperStyle === "lined"
            ? {
                backgroundImage: "repeating-linear-gradient(transparent, transparent 27px, #e2e8f0 28px)",
                lineHeight: "28px",
              }
            : undefined
        }
      >
        {/* Header Block */}
        <div className="border-b-2 border-slate-800 pb-2 mb-4">
          <div className="flex items-center justify-between">
            <h1 className="text-base font-extrabold uppercase tracking-wide text-slate-900 font-serif">
              {data.title}
            </h1>
            <span className="text-[11px] font-medium text-slate-600">
              {data.subject || "My AI Pro Study Sheet"}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-slate-600 font-serif">
            <div>
              Name: <span className="inline-block border-b border-slate-400 w-36"></span>
            </div>
            <div>
              Date: <span className="inline-block border-b border-slate-400 w-24"></span>
            </div>
            <div>
              Score: <span className="inline-block border-b border-slate-400 w-16"></span>
            </div>
          </div>
        </div>

        {/* Sections & Questions */}
        <div className="space-y-5">
          {data.sections.map((section, secIdx) => (
            <div key={secIdx} className="space-y-3">
              <div className="font-bold text-xs uppercase tracking-wider text-slate-700 font-sans border-b border-slate-300 pb-1">
                Part {secIdx + 1}: {section.heading}
              </div>
              {section.instructions && (
                <div className="text-[11px] italic text-slate-600">
                  Instructions: {section.instructions}
                </div>
              )}

              <div className="space-y-3 pt-1">
                {section.items.map((item, itemIdx) => (
                  <div key={item.id || itemIdx} className="space-y-1.5 text-xs text-slate-800">
                    <div className="font-semibold flex items-start gap-1.5">
                      <span>{itemIdx + 1}.</span>
                      <span className="flex-1">{item.question}</span>
                    </div>

                    {item.options && item.options.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pl-4 pt-1">
                        {item.options.map((opt, optIdx) => {
                          const optLetter = String.fromCharCode(65 + optIdx);
                          const isSelected = answers[item.id] === optLetter;
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              onClick={() => setAnswers((prev) => ({ ...prev, [item.id]: optLetter }))}
                              className={cn(
                                "flex items-center gap-2 rounded-lg border px-2.5 py-1 text-left text-xs transition cursor-pointer",
                                isSelected
                                  ? "border-blue-600 bg-blue-50 font-bold text-blue-900"
                                  : "border-slate-300 bg-white/70 hover:bg-slate-100 text-slate-700",
                              )}
                            >
                              <span className="size-4 rounded-full border border-slate-400 flex items-center justify-center text-[10px]">
                                {optLetter}
                              </span>
                              <span>{opt}</span>
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="pl-4 pt-1">
                        <input
                          type="text"
                          placeholder="Write your answer..."
                          value={answers[item.id] || ""}
                          onChange={(e) => setAnswers((prev) => ({ ...prev, [item.id]: e.target.value }))}
                          className="w-full border-b border-dashed border-slate-400 bg-transparent px-1 py-0.5 text-xs text-slate-800 outline-none focus:border-blue-600"
                        />
                      </div>
                    )}

                    {showAnswers && item.answer && (
                      <div className="mt-1 ml-4 rounded-md bg-emerald-50 border border-emerald-300 p-2 text-[11px] text-emerald-900 font-medium">
                        <span className="font-bold">Answer: </span>
                        {item.answer}
                        {item.explanation && (
                          <span className="text-emerald-700 block mt-0.5">Note: {item.explanation}</span>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
