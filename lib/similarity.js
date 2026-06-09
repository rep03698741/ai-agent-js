import { client } from "./openai.js";

// 生成向量
export async function embed(text) {
  const response = await client.embeddings.create({
    model: "text-embedding-3-small",
    input: text,
  });
  return response.data[0].embedding;
}

// 計算相似度（餘弦相似度）
export function cosineSimilarity(vec1, vec2) {
  let dotProduct = 0;
  for (let i = 0; i < vec1.length; i++) {
    dotProduct += vec1[i] * vec2[i];
  }
  const mag1 = Math.sqrt(vec1.reduce((sum, val) => sum + val * val, 0));
  const mag2 = Math.sqrt(vec2.reduce((sum, val) => sum + val * val, 0));
  return dotProduct / (mag1 * mag2);
}

// 計算兩個文本的相似度
export async function calculateSimilarity(text1, text2) {
  const vec1 = await embed(text1);
  const vec2 = await embed(text2);
  return cosineSimilarity(vec1, vec2);
}