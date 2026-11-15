import type { WorksheetData } from "@/components/worksheet-generator";
import type { ChatPresentationDeck } from "@/components/chat-presentation-card";
import type { ChatSheetData } from "@/components/chat-spreadsheet-card";
import type { A4PaperData, A4PaperItem, PaperStyle, HandwritingFont } from "@/components/a4-paper-card";

/**
 * Checks if assistant message contains an A4 Paper Sheet, Handwritten notes, or Worksheet
 */
export function extractA4PaperData(content: string): A4PaperData | null {
  if (!content) return null;
  const lower = content.toLowerCase();

  const isPaperOrWorksheet =
    lower.includes("a4") ||
    lower.includes("paper style") ||
    lower.includes("worksheet") ||
    lower.includes("handwrit") ||
    lower.includes("lined paper") ||
    lower.includes("ruled paper") ||
    lower.includes("legal pad") ||
    lower.includes("practice problems") ||
    lower.includes("study sheet") ||
    lower.includes("question paper") ||
    lower.includes("test paper") ||
    ((lower.includes("name:") || lower.includes("date:")) && (lower.includes("score:") || lower.includes("subject:")));

  if (!isPaperOrWorksheet) return null;

  try {
    const lines = content.split("\n");
    let title = "A4 Paper Document";
    let subject = "";
    let paperStyle: PaperStyle = "ruled";
    let font: HandwritingFont = "caveat";
    let isWorksheet = false;

    // Detect title from # or first prominent line
    for (const line of lines.slice(0, 10)) {
      const trimmed = line.trim();
      if (trimmed.startsWith("# ")) {
        title = trimmed.replace(/^#\s*/, "").replaceAll("[", "").replaceAll("]", "").trim();
        break;
      } else if (trimmed.startsWith("## ") && !trimmed.toLowerCase().includes("section")) {
        title = trimmed.replace(/^##\s*/, "").replaceAll("[", "").replaceAll("]", "").trim();
        break;
      }
    }

    // Detect paper style
    if (lower.includes("legal pad") || lower.includes("paper style: legal") || lower.includes("style: legal")) {
      paperStyle = "legal";
    } else if (lower.includes("grid") || lower.includes("math paper") || lower.includes("style: grid")) {
      paperStyle = "grid";
    } else if (lower.includes("vintage") || lower.includes("parchment") || lower.includes("style: vintage")) {
      paperStyle = "vintage";
    } else if (lower.includes("blank") || lower.includes("style: blank")) {
      paperStyle = "blank";
    } else {
      paperStyle = "ruled";
    }

    // Detect subject
    const subjMatch = content.match(/(?:subject|topic|course)\s*:\s*([^\n\r*]+)/i);
    if (subjMatch) {
      subject = subjMatch[1].trim();
    }

    // Detect worksheet mode
    if (
      lower.includes("worksheet") ||
      lower.includes("quiz") ||
      lower.includes("exam") ||
      lower.includes("practice problems") ||
      lower.includes("test paper") ||
      /\b(1\.|q1|question 1)\b/i.test(content)
    ) {
      isWorksheet = true;
    }

    // Extract items (headings, questions, options, paragraphs)
    const items: A4PaperItem[] = [];
    let currentQuestion: A4PaperItem | null = null;
    let itemIdCounter = 1;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      // Skip title line if already parsed
      if (line.startsWith("# ") && line.includes(title)) continue;

      // Section or Part Header
      if (line.startsWith("### ") || line.startsWith("## ")) {
        if (currentQuestion) {
          items.push(currentQuestion);
          currentQuestion = null;
        }
        items.push({
          id: `item-${itemIdCounter++}`,
          type: "heading",
          content: line.replace(/^#+\s*/, "").trim(),
        });
        continue;
      }

      // Check if it's a numbered question: "1. What is..." or "Q1. ..."
      const qMatch = line.match(/^(?:(\d+)\.|\(?[Qq](\d+)\)?[:.]?)\s*(.+)$/);
      if (qMatch) {
        if (currentQuestion) {
          items.push(currentQuestion);
        }
        currentQuestion = {
          id: `item-${itemIdCounter++}`,
          type: "question",
          content: qMatch[3].trim(),
          options: [],
        };
        continue;
      }

      // Check if it's multiple choice option: "A) Option" or "a. Option"
      const optMatch = line.match(/^[A-Da-d][).]\s*(.+)$/);
      if (optMatch && currentQuestion) {
        if (!currentQuestion.options) currentQuestion.options = [];
        currentQuestion.options.push(optMatch[1].trim());
        continue;
      }

      // Check if it's an answer key
      const ansMatch = line.match(/^(?:Answer|Correct Answer|Ans)[:.]?\s*([A-Da-d0-9\w\s]+)/i);
      if (ansMatch && currentQuestion) {
        currentQuestion.correctAnswer = ansMatch[1].trim();
        continue;
      }

      // If inside a question block and no new question yet, append text or options
      if (currentQuestion && !line.startsWith("---") && !line.startsWith("**Answer Key**")) {
        // If it's a short line or explanation, check
        if (line.toLowerCase().startsWith("explanation:")) {
          currentQuestion.explanation = line.replace(/^explanation:\s*/i, "").trim();
        } else {
          // Regular paragraph
          items.push(currentQuestion);
          currentQuestion = null;
          items.push({
            id: `item-${itemIdCounter++}`,
            type: "text",
            content: line,
          });
        }
        continue;
      }

      // General paragraph
      if (!currentQuestion && !line.startsWith("---") && !line.startsWith("**Paper Style")) {
        items.push({
          id: `item-${itemIdCounter++}`,
          type: "text",
          content: line,
        });
      }
    }

    if (currentQuestion) {
      items.push(currentQuestion);
    }

    // Only return if we have reasonable content
    if (items.length > 0 || content.length > 40) {
      return {
        title,
        subject: subject || (isWorksheet ? "Educational Worksheet" : "Study Paper"),
        paperStyle,
        handwritingFont: font,
        inkColor: "blue",
        isWorksheet,
        items,
        rawText: content,
      };
    }
  } catch {
    // ignore
  }
  return null;
}

/**
 * Checks if assistant message contains a worksheet and extracts structured data
 */
export function extractWorksheetData(content: string): WorksheetData | null {
  if (!content) return null;
  const lower = content.toLowerCase();
  const isWorksheet =
    (lower.includes("worksheet") ||
      lower.includes("practice problems") ||
      lower.includes("study sheet") ||
      lower.includes("quiz") ||
      lower.includes("exam")) &&
    (/\b(1\.|q1|question 1)\b/i.test(content) || lower.includes("fill in the blanks"));

  if (!isWorksheet) return null;

  try {
    const lines = content.split("\n");
    let title = "Practice Worksheet";
    let subject = "General Studies";

    for (const line of lines.slice(0, 8)) {
      if (line.startsWith("# ")) {
        title = line.replace("# ", "").trim();
        break;
      } else if (line.startsWith("## ")) {
        title = line.replace("## ", "").trim();
        break;
      }
    }

    const sections: WorksheetData["sections"] = [];
    let currentSection: WorksheetData["sections"][0] = {
      heading: "Questions",
      items: [],
    };

    let itemCounter = 1;
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith("### ") || trimmed.startsWith("## Section") || trimmed.startsWith("## Part")) {
        if (currentSection.items.length > 0) {
          sections.push(currentSection);
        }
        currentSection = {
          heading: trimmed.replace(/^#+\s*/, ""),
          items: [],
        };
      } else {
        const qMatch = trimmed.match(/^(\d+)\.\s+(.+)$/);
        if (qMatch) {
          currentSection.items.push({
            id: `q-${itemCounter++}`,
            question: qMatch[2],
          });
        }
      }
    }

    if (currentSection.items.length > 0) {
      sections.push(currentSection);
    }

    if (sections.length > 0 && sections.some((s) => s.items.length > 0)) {
      return {
        title,
        subject,
        sections,
      };
    }
  } catch {
    // ignore
  }
  return null;
}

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
