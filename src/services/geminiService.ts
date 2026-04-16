import { GoogleGenAI } from "@google/genai";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    // In AI Studio Build, GEMINI_API_KEY is injected into process.env for React/Vite
    this.ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
  }

  async fetchAndAnalyzeIndianNews(): Promise<any[]> {
    try {
      const prompt = `
        Fetch the latest 5-7 breaking news headlines from India (Indian News only).
        For each news item, perform a deep integrity analysis to determine if it is likely "Real" or "Fake/Misleading".
        
        Return the results as a JSON array of objects with the following structure:
        [
          {
            "id": "unique_id",
            "title": "News Headline",
            "summary": "Short summary of the news",
            "source": "Original Source Name",
            "timestamp": "ISO Timestamp",
            "veracity": "Real" | "Fake" | "Suspicious",
            "score": 0.0 to 1.0 (Risk Score),
            "explanation": "Brief AI explanation of why it is categorized this way"
          }
        ]
        
        Ensure the news is very recent (live).
      `;

      const response = await this.ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json"
        }
      });

      const text = response.text || "[]";
      return JSON.parse(text);
    } catch (error) {
      console.error("Gemini news fetch failed:", error);
      return [];
    }
  }
}

export const geminiService = new GeminiService();
