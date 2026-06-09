import { calculateSimilarity } from "../lib/similarity.js";
import { spinner } from "../utils/spinner.js";

const testSets = [
  {
    name: "意思相近的句子",
    sentences: ["我喜歡貓", "貓咪很可愛", "我養了一隻貓"],
  },
  {
    name: "意思不同句子",
    sentences: ["今天天氣很好", "我要去買菜", "電腦壞了"],
  },
  {
    name: "設計案例測試",
    sentences: [
      "JavaScript 是網頁開發語言",
      "Java 用於開發應用程式",
      "Python 是數據科學工具",
    ],
  },
];

async function testSimilarity() {
  console.log("\n 開始測試向量相似度...\n");

  for (const testSet of testSets) {
    console.log(testSet.name);
    const sentences = testSet.sentences;

    for (let i = 0; i < sentences.length; i++) {
      for (let j = i + 1; j < sentences.length; j++) {
        const spin = spinner(`計算中...`).start();
        const similarity = await calculateSimilarity(
          sentences[i],
          sentences[j]
        );
        spin.stop();
        console.log(
          `  ✓ 「${sentences[i]}」vs「${sentences[j]}」: ${similarity.toFixed(4)}`
        );
      }
    }
    console.log();
  }

  console.log("測試完成！\n");
}

testSimilarity().catch(console.error);