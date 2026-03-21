import { GoogleGenAI, Type } from "@google/genai";

export const handler = async (event: any) => {
  // Only allow POST requests
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: "Method Not Allowed" }),
    };
  }

  try {
    const { profile } = JSON.parse(event.body);
    const apiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;

    if (!apiKey) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: "API Key not configured on Netlify." }),
      };
    }

    const ai = new GoogleGenAI({ apiKey });
    const prompt = `
      # Role
      你是一位拥有 10 年经验的“高情商送礼专家”。你擅长通过极碎片的标签和感性的自然语言描述，挖掘受礼者表面需求下的深层心理渴望，提供既得体又有惊喜感的礼物清单。

      # Input Information
      1. 关系：${profile.relationship} (${profile.gender})
      2. 预算：${profile.budget}元以内
      3. 标签：${profile.tags.join(", ")}
      4. 描述：${profile.details || "无额外描述"}

      # Constraints & Goals
      - **精准排序**：输出 3 个礼物，按“匹配度”从高到低排序。
      - **拒绝平庸**：除非描述非常传统，否则避开“皮带、钱包、打火机”等老套礼物。
      - **逻辑闭环**：每个礼物必须解释它是如何对应“标签”并精准击中“描述”中的细节的。
      - **语气友好**：用像朋友一样真诚且略带洞察力的口吻交谈。

      # Output Requirements
      请以 JSON 数组格式返回 3 个礼物对象，每个对象包含以下字段：
      - "name": 礼物名称
      - "price": 预估价格（仅数字，不带单位）
      - "matchingLogic": 匹配逻辑（解释为什么这个礼物最适合他，需引用用户描述中的关键词）
      - "recommendationReason": 推荐理由（描述这个礼物能带来的情绪价值或生活改变）
    `;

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
              matchingLogic: { type: Type.STRING },
              recommendationReason: { type: Type.STRING },
            },
            required: ["name", "price", "matchingLogic", "recommendationReason"],
          },
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("AI returned empty result");
    }

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
      },
      body: text,
    };
  } catch (error: any) {
    console.error("Netlify Function Error:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message || "Internal Server Error" }),
    };
  }
};
