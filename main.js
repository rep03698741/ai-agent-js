import { input } from "@inquirer/prompts";
import { searchKnowledge } from "./lib/qdrant.js";
import { spinner } from "./utils/spinner.js";

try {
  while (true) {
    const query = (
      await input({ message: "請輸入要搜尋的內容（或輸入 exit 退出）：" })
    ).trim();

    if (query === "") continue;
    if (query.toLowerCase() === "exit") {
      console.log("再會~");
      break;
    }

    const spin = spinner("搜尋中...").start();
    const results = await searchKnowledge(query, 1); // 預設是5，但由於資料量小設定改為1筆
    spin.stop();

    if (results.length === 0) {
      console.log("\n 找不到相關結果\n");
      continue;
    }

    for (const [i, r] of results.entries()) {
      console.log(`${i + 1}. ${r.name}`);
      console.log(`   分類：${r.category}`);
      console.log(`   相似度：${r.score.toFixed(3)}`);
      console.log(`   描述：${r.description}`);
      console.log();
    }
  }
} catch (err) {
  if (err.name === "ExitPromptError") {
    console.log("\n再會~");
  } else {
    throw err;
  }
}