import { GoogleGenAI, Type } from "@google/genai";
import { AIResponse } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function estimateCalories(input: string | { data: string; mimeType: string }): Promise<AIResponse> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured. Please add it to your .env file.");
  }

  const model = "gemini-1.5-flash";
  
  const prompt = "Analyze this food item and estimate its nutritional content (calories, protein, carbs, fat). Be as accurate as possible. If it's a photo, identify the food first. Provide a detailed breakdown of ingredients with their individual nutritional values and amounts.";

  const response = await ai.models.generateContent({
    model,
    contents: typeof input === 'string' 
      ? [{ role: 'user', parts: [{ text: `${prompt}\nFood: ${input}` }] }]
      : [{ role: 'user', parts: [{ inlineData: input }, { text: prompt }] }],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          foodName: { type: Type.STRING },
          calories: { type: Type.NUMBER },
          protein: { type: Type.NUMBER },
          carbs: { type: Type.NUMBER },
          fat: { type: Type.NUMBER },
          explanation: { type: Type.STRING },
          ingredients: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                calories: { type: Type.NUMBER },
                protein: { type: Type.NUMBER },
                carbs: { type: Type.NUMBER },
                fat: { type: Type.NUMBER },
                amount: { type: Type.STRING }
              },
              required: ["name", "calories", "protein", "carbs", "fat", "amount"]
            }
          }
        },
        required: ["foodName", "calories", "protein", "carbs", "fat", "explanation", "ingredients"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
}
