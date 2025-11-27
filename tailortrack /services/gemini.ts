import { GoogleGenAI } from "@google/genai";

// Try to get key from standard process.env (Node/Compat) or Vite specific env
// Note: In Vite/Vercel, we will configure define: { 'process.env.API_KEY': ... } so this works.
const apiKey = process.env.API_KEY || ''; 

// Initialize strictly according to guidelines
const ai = new GoogleGenAI({ apiKey });

export const analyzeClothingImage = async (base64Image: string): Promise<string> => {
  if (!apiKey) {
    console.warn("No Google Gemini API Key found. Please set the VITE_API_KEY environment variable in Vercel.");
    // Return empty string instead of failing to allow the app to work without AI
    return "";
  }

  try {
    // Remove header if present to get pure base64
    const base64Data = base64Image.replace(/^data:image\/\w+;base64,/, "");

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Data
            }
          },
          {
            text: "Identify this clothing item concisely for a tailor's log. Mention color, type, and distinct pattern. Max 15 words. (Chinese)"
          }
        ]
      }
    });

    return response.text || "";
  } catch (error) {
    console.error("Gemini analysis failed:", error);
    return "";
  }
};