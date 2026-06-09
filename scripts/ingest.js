import { readFile } from "node:fs/promises";
import { qdrant, KNOWLEDGE_COLLECTION, embed } from "../lib/qdrant.js";

const DATA_PATH = "data/knowledge_base_data.json";

// 用於生成 Embedding
function itemToText(item) {
  return `${item.name} | ${item.description}`;
}

// 用哈希函數，將字符串 ID 轉換為數字
function hashCode(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return hash;
}


async function main() {
  // Step 1: 讀取資料
  const fileContent = await readFile(DATA_PATH, "utf8");
  const knowledgeData = JSON.parse(fileContent);

  // 扁平化資料（把各分類合併）
  const items = [];
  for (const categoryItems of Object.values(knowledgeData)) {
    if (Array.isArray(categoryItems)) {
      items.push(...categoryItems);
    }
  }
  console.log(`讀到 ${items.length} 筆資料`);

  // Step 2: 重建 Collection
  try {
    await qdrant.deleteCollection(KNOWLEDGE_COLLECTION);
    console.log(`已刪除舊的 collection: ${KNOWLEDGE_COLLECTION}`);
  } catch (error) {
    // Collection 不存在，忽略錯誤
  }

  await qdrant.createCollection(KNOWLEDGE_COLLECTION, {
    vectors: { size: 1536, distance: "Cosine" },
  });
  console.log(`已建立 collection: ${KNOWLEDGE_COLLECTION}`);

  // Step 3: 逐筆導入資料
  let processed = 0;
  for (const item of items) {
    const text = itemToText(item);
    const vector = await embed(text);

    // 將字符串 ID 轉為數字
    const numId = Math.abs(hashCode(item.id)) % Number.MAX_SAFE_INTEGER;

    await qdrant.upsert(KNOWLEDGE_COLLECTION, {
      wait: true,
      points: [
        {
          id: numId,
          vector,
          payload: {
            id: item.id,
            name: item.name,
            category: item.category,
            description: item.description,
          },
        },
      ],
    });

    processed++;
    console.log(`進度：${processed} / ${items.length}`);
  }

  console.log("完成！");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});