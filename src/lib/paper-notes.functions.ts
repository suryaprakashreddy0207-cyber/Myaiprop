import { createServerFn } from "@tanstack/react-start";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

const extractNotesSchema = z.object({
  imageBase64: z.string(),
  mimeType: z.string().default("image/jpeg"),
  prompt: z.string().optional(),
});

export const extractHandwrittenNotes = createServerFn({ method: "POST" })
  .validator((d: unknown) => extractNotesSchema.parse(d))
  .handler(async ({ data }) => {
    try {
      const { imageBase64, mimeType, prompt } = data;

      // Clean base64 data if it contains data prefix
      const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, "");

      const userInstruction = prompt?.trim()
        ? prompt.trim()
        : "Accurately transcribe all handwritten text, notes, equations, lists, headers, and bullet points from this paper/A4 sheet. Maintain the original flow, paragraph breaks, and formatting.";

      const fullPrompt = `You are a high-accuracy handwriting recognition and document transcription engine.
Look carefully at the uploaded handwritten notes or paper sheet.
Task:
${userInstruction}

Instructions:
1. Transcribe the text word-for-word as written.
2. Preserve headers, numbered lists, bullet points, and paragraph divisions.
3. If there are dates, page numbers, or margin notes, include them in appropriate sections.
4. If a word is slightly smudged, use grammatical context to transcribe the correct intended word.
5. Do NOT add conversational banter or meta explanations (e.g. "Here is the transcription:"). Output ONLY the extracted text so it can be typed directly into the paper sheet.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: [
          {
            role: "user",
            parts: [
              {
                inlineData: {
                  mimeType: mimeType || "image/jpeg",
                  data: cleanBase64,
                },
              },
              {
                text: fullPrompt,
              },
            ],
          },
        ],
      });

      const extractedText = response.text?.trim() || "";
      return {
        success: true,
        text: extractedText,
      };
    } catch (err: any) {
      console.error("Error in extractHandwrittenNotes:", err);
      return {
        success: false,
        error: err?.message || "Failed to extract handwritten notes from image",
        text: "",
      };
    }
  });

const enhanceTextSchema = z.object({
  text: z.string(),
  mode: z.enum(["student_notes", "bullet_summary", "clean_grammar", "expand_lecture", "letter"]).default("student_notes"),
});

export const enhancePaperText = createServerFn({ method: "POST" })
  .validator((d: unknown) => enhanceTextSchema.parse(d))
  .handler(async ({ data }) => {
    try {
      const { text, mode } = data;

      let instruction = "Format and organize this text into neat, authentic handwritten study notes with clear headers and bullet points.";
      if (mode === "bullet_summary") {
        instruction = "Summarize the key takeaways into concise, easy-to-read handwritten bullet points.";
      } else if (mode === "clean_grammar") {
        instruction = "Fix all spelling, punctuation, and grammatical mistakes while preserving the original natural handwriting style and tone.";
      } else if (mode === "expand_lecture") {
        instruction = "Expand and structure these lecture notes with clear definitions, examples, and neat summary sections.";
      } else if (mode === "letter") {
        instruction = "Format this text into an authentic, heartfelt handwritten letter with greeting, well-spaced paragraphs, and sign-off.";
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `You are an assistant for creating realistic handwritten notebook and paper text.
Text to process:
"""
${text}
"""

Task:
${instruction}

Output ONLY the formatted text without quotes, markdown code blocks, or preamble. Keep it ready to be directly typed onto an A4 paper sheet.`,
              },
            ],
          },
        ],
      });

      return {
        success: true,
        text: response.text?.trim() || text,
      };
    } catch (err: any) {
      console.error("Error in enhancePaperText:", err);
      return {
        success: false,
        text,
        error: err?.message || "Failed to enhance paper text",
      };
    }
  });
