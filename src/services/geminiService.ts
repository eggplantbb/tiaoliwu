import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface GiftRecommendation {
  name: string;
  price: string;
  reason: string;
}

export async function generateGiftRecommendations(profile: {
  gender: string;
  relationship: string;
  budget: number;
  tags: string[];
  details?: string;
}): Promise<GiftRecommendation[]> {
  const prompt = `
    As a professional gift consultant, recommend exactly 3 gift ideas based on the following profile:
    - Recipient Gender: ${profile.gender}
    - Relationship: ${profile.relationship}
    - Budget: Up to ${profile.budget} RMB
    - Interests/Personality: ${profile.tags.join(", ")}
    - Additional Details: ${profile.details || "None provided"}

    For each gift, provide:
    1. Name of the gift
    2. Estimated price (numeric value only, without currency symbols or "RMB")
    3. A personalized reason why it's perfect for them.

    Return the result as a JSON array of objects with keys: "name", "price", "reason".
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              price: { type: Type.STRING },
              reason: { type: Type.STRING },
            },
            required: ["name", "price", "reason"],
          },
        },
      },
    });

    const text = response.text;
    if (!text) return [];
    return JSON.parse(text);
  } catch (error) {
    console.error("Error generating recommendations:", error);
    return [];
  }
}
