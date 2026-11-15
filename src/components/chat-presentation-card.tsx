import React, { useState } from "react";
import {
  Presentation,
  Play,
  ArrowRight,
  ExternalLink,
  Sparkles,
  Layers,
  ChevronLeft,
  ChevronRight,
  Download,
} from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import {
  loadAllPresentations,
  saveAllPresentations,
  type PresentationDeckItem,
} from "@/lib/presentations-store";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export interface ChatPresentationDeck {
  id?: string;
  title: string;
  topic?: string;
  slides: Array<{
    title: string;
    bullets: string[];
    notes?: string;
    image_url?: string;
  }>;
}

interface ChatPresentationCardProps {
  deck: ChatPresentationDeck;
  className?: string;
}

export function ChatPresentationCard({ deck, className }: ChatPresentationCardProps) {
  const navigate = useNavigate();
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

  const slides = deck.slides && deck.slides.length > 0 ? deck.slides : [
    { title: deck.title || "Introduction", bullets: ["Key objective", "Strategic overview", "Next steps"] },
  ];

  const currentSlide = slides[currentSlideIndex] || slides[0];

  const handleContinueToEdit = () => {
    try {
      const all = loadAllPresentations();
      const existing = all.find((d) => d.id === deck.id);
      let targetId = deck.id;

      if (!existing) {
        targetId = `deck-${Date.now()}`;
        const newDeck: PresentationDeckItem = {
          id: targetId,
          title: deck.title || "AI Generated Presentation",
          topic: deck.topic || deck.title,
          sharedWith: [],
          slides: slides.map((s) => ({
            title: s.title,
            bullets: s.bullets,
            notes: s.notes,
            image_url: s.image_url,
            imageLayout: "side",
          })),
          slideCount: slides.length,
          updated_at: new Date().toISOString(),
        };
        saveAllPresentations([newDeck, ...all]);
      }

      toast.success("Opening full slide editor…");
      navigate({ to: `/presentations/${targetId}` as any });
    } catch (err) {
      console.error(err);
      toast.error("Failed to open slide editor");
    }
  };

  return (
    <div
      className={cn(
        "my-3 w-full max-w-2xl rounded-2xl border border-blue-500/30 bg-[#081228] p-4 text-white shadow-2xl",
        className,
      )}
    >
      {/* Header Bar */}
      <div className="flex items-center justify-between border-b border-blue-900/40 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 text-white shadow-md">
            <Presentation className="size-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
              {deck.title || "Generated Slide Presentation"}
              <Sparkles className="size-3 text-cyan-400" />
            </h4>
            <span className="text-[10px] text-blue-300/60">
              {slides.length} Interactive Slides Generated
            </span>
          </div>
        </div>

        {/* Continue to Edit Button */}
        <button
          type="button"
          onClick={handleContinueToEdit}
          className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-lg shadow-blue-500/30 hover:from-blue-500 hover:to-indigo-500 active:scale-95 transition cursor-pointer"
        >
          <span>Continue to Edit</span>
          <ArrowRight className="size-3.5" />
        </button>
      </div>

      {/* Slide Preview Deck */}
      <div className="mt-3 relative rounded-xl border border-blue-500/20 bg-gradient-to-br from-[#0c183b] to-[#070e24] p-5 shadow-inner min-h-[180px] flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-[11px] text-cyan-300 font-semibold mb-2">
            <span>Slide {currentSlideIndex + 1} of {slides.length}</span>
            <span className="rounded-full bg-blue-500/20 px-2 py-0.5 text-[9px] text-blue-300">
              16:9 HD Slide Deck
            </span>
          </div>

          <h3 className="text-sm font-bold text-white mb-3">
            {currentSlide.title}
          </h3>

          <ul className="space-y-1.5 pl-4 list-disc text-xs text-blue-200/90 leading-relaxed">
            {currentSlide.bullets.map((b, idx) => (
              <li key={idx}>{b}</li>
            ))}
          </ul>

          {currentSlide.notes && (
            <div className="mt-3 rounded-lg bg-blue-950/40 p-2 text-[10px] text-blue-300/70 border border-blue-900/30 italic">
              Speaker Note: {currentSlide.notes}
            </div>
          )}
        </div>

        {/* Navigation Controls */}
        <div className="mt-4 flex items-center justify-between border-t border-blue-900/30 pt-3">
          <div className="flex items-center gap-1">
            {slides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentSlideIndex(idx)}
                className={cn(
                  "size-2 rounded-full transition cursor-pointer",
                  currentSlideIndex === idx ? "bg-cyan-400 w-5" : "bg-blue-800/60 hover:bg-blue-600",
                )}
              />
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentSlideIndex === 0}
              onClick={() => setCurrentSlideIndex((i) => Math.max(0, i - 1))}
              className="rounded-lg p-1 text-blue-300/70 hover:bg-blue-800/40 hover:text-white disabled:opacity-30 cursor-pointer"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              disabled={currentSlideIndex === slides.length - 1}
              onClick={() => setCurrentSlideIndex((i) => Math.min(slides.length - 1, i + 1))}
              className="rounded-lg p-1 text-blue-300/70 hover:bg-blue-800/40 hover:text-white disabled:opacity-30 cursor-pointer"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
