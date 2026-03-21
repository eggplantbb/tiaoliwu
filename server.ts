import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route for Gift Recommendations
  app.post("/api/recommendations", async (req, res) => {
    console.log("Incoming request to /api/recommendations");
    try {
      const { profile } = req.body;
      const apiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;

      if (!apiKey) {
        console.error("API Key missing in server environment");
        return res.status(500).json({ error: "API Key not configured on server." });
      }

      console.log("Using API Key (first 4 chars):", apiKey.substring(0, 4));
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
      res.json(JSON.parse(text));
    } catch (error: any) {
      console.error("Server Error:", error);
      res.status(500).json({ error: error.message || "Internal Server Error" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
