import type { ChatPresentationDeck } from "@/components/chat-presentation-card";
import type { ChatSheetData } from "@/components/chat-spreadsheet-card";

/**
 * Checks if assistant message contains slides / presentation and extracts deck
 */
export function extractPresentationDeck(content: string): ChatPresentationDeck | null {
  if (!content) return null;
  const isSlideContent =
    /slide\s*1\s*:/i.test(content) ||
    /###\s*slide\s*\d+/i.test(content) ||
    /##\s*slide\s*\d+/i.test(content);

  if (!isSlideContent) return null;

  try {
    const lines = content.split("\n");
    let title = "AI Presentation Deck";
    for (const l of lines.slice(0, 5)) {
      if (l.startsWith("# ")) {
        title = l.replace("# ", "").trim();
        break;
      }
    }

    const slides: ChatPresentationDeck["slides"] = [];
    let currentSlide: { title: string; bullets: string[]; notes?: string } | null = null;

    for (const line of lines) {
      const trimmed = line.trim();
      const slideMatch = trimmed.match(/^#+\s*Slide\s*\d+[:-]?\s*(.*)$/i) || trimmed.match(/^Slide\s*\d+[:-]?\s*(.*)$/i);
      if (slideMatch) {
        if (currentSlide) slides.push(currentSlide);
        currentSlide = {
          title: slideMatch[1] || `Slide ${slides.length + 1}`,
          bullets: [],
        };
      } else if (currentSlide) {
        if (trimmed.startsWith("- ") || trimmed.startsWith("* ") || trimmed.startsWith("• ")) {
          currentSlide.bullets.push(trimmed.replace(/^[-*•]\s*/, ""));
        } else if (trimmed.toLowerCase().startsWith("notes:") || trimmed.toLowerCase().startsWith("speaker note:")) {
          currentSlide.notes = trimmed.replace(/^(notes|speaker note):\s*/i, "");
        }
      }
    }

    if (currentSlide) slides.push(currentSlide);

    if (slides.length >= 2) {
      return {
        id: `deck-${Date.now()}`,
        title,
        slides,
      };
    }
  } catch {
    // ignore
  }
  return null;
}

/**
 * Checks if assistant message contains a markdown table and extracts spreadsheet data
 */
export function extractSpreadsheetData(content: string): ChatSheetData | null {
  if (!content) return null;
  const tableRegex = /\|(.+)\|[\r\n]+\|[-:| ]+\|([\s\S]*?)(?=\n\n|$)/;
  const match = content.match(tableRegex);
  if (!match) return null;

  try {
    const headerLine = match[1];
    const columns = headerLine
      .split("|")
      .map((c) => c.trim())
      .filter((c) => c.length > 0);

    const bodyLines = match[2].trim().split("\n");
    const rows = bodyLines
      .map((line) =>
        line
          .split("|")
          .map((c) => c.trim())
          .filter((_, idx, arr) => idx > 0 && idx < arr.length - 1),
      )
      .filter((r) => r.length > 0);

    if (columns.length >= 2 && rows.length >= 2) {
      let title = "Data Spreadsheet";
      const titleMatch = content.match(/###?\s*([A-Za-z0-9\s]+(?:Sheet|Budget|Report|Table|Tracker|Inventory|List))/i);
      if (titleMatch) title = titleMatch[1].trim();

      return {
        title,
        columns,
        rows,
      };
    }
  } catch {
    // ignore
  }
  return null;
}
