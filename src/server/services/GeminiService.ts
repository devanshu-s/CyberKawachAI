import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Modality } from "../../shared/types";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY is not defined in the environment.");
    }
    this.ai = new GoogleGenAI({ apiKey: apiKey || '' });
  }

  async analyzeContent(type: Modality, data: string, context: string = ""): Promise<string> {
    try {
      const prompt = `
        You are an expert forensic analyst for CyberKawach.AI.
        Analyze the following ${type} content for signs of deepfakes, AI manipulation, or misinformation.
        
        Content: ${data}
        Context: ${context}
        
        Provide a structured analysis including:
        1. Risk Score (0-1)
        2. Confidence (0-1)
        3. Specific artifacts detected
        4. Detailed explanation
      `;

      const response = await this.ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });

      return response.text || "No analysis available.";
    } catch (error) {
      console.error("Gemini analysis failed:", error);
      throw error;
    }
  }
}
