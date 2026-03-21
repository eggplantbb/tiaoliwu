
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
  try {
    const response = await fetch("/api/recommendations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ profile }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error: any) {
    console.error("Error generating recommendations:", error);
    const errorMessage = error?.message || "未知错误";
    throw new Error(`AI 服务调用失败: ${errorMessage}`);
  }
}
