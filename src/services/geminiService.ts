import { GoogleGenAI, Type } from "@google/genai";

export interface GiftRecommendation {
  name: string;
  price: string;
  matchingLogic: string;
  recommendationReason: string;
}

export async function generateGiftRecommendations(profile: {
  gender: string;
  relationship: string;
  budget: number;
  tags: string[];
  details?: string;
}): Promise<GiftRecommendation[]> {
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

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === '') {
      throw new Error("API Key 未配置。请在 Netlify 中设置 VITE_GEMINI_API_KEY 环境变量并重新部署。");
    }
    
    // 延迟初始化，确保获取到最新的 apiKey
    const ai = new GoogleGenAI({ apiKey });
    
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
    if (!text) throw new Error("AI 返回了空结果，请重试。");
    return JSON.parse(text);
  } catch (error: any) {
    console.error("Error generating recommendations:", error);
    const errorMessage = error?.message || "未知错误";
    throw new Error(`AI 服务调用失败: ${errorMessage}`);
  }
}
