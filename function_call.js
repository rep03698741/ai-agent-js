import { input } from "@inquirer/prompts";
import { client, DEFAULT_MODEL } from "./lib/openai.js";
import { spinner } from "./utils/spinner.js";
import { toOpenAITool } from "./utils/func-tool.js";
import * as allTools from "./tools/index.js";

const toolList = Object.values(allTools);
const tools = toolList.map(toOpenAITool);
const AVAILABLE_TOOLS = Object.fromEntries(toolList.map((t) => [t.name, t.fn]));

try {
  while (true) {
    const userQuestion = (
      await input({ message: "請輸入你的問題（或輸入 exit 退出）：" })
    ).trim();

    if (userQuestion === "") {
      console.log("\n 問題不能為空，請重新輸入");
      continue;
    }

    if (userQuestion.toLowerCase() === "exit") {
      console.log("再會~");
      break;
    }

    const messages = [{ role: "user", content: userQuestion }];

    // 內層迴圈：處理工具呼叫
    while (true) {
      const spin = spinner("思考中...").start();

      const response = await client.chat.completions.create({
        model: DEFAULT_MODEL,
        messages,
        tools,
        tool_choice: "auto",
      });

      spin.stop();

      const message = response.choices[0].message;
      messages.push(message);

      // 沒有工具呼叫 = 最終答案
      if (!message.tool_calls || message.tool_calls.length === 0) {
        console.log("\n [AI 回應]");
        console.log(message.content);
        break;  // 結束內層迴圈，回到外層
      }

      // 執行工具
      for (const toolCall of message.tool_calls) {
        const fnName = toolCall.function.name;
        const args = JSON.parse(toolCall.function.arguments);
        console.log(`\n [呼叫 tool] ${fnName}(${JSON.stringify(args)})`);

        const fn = AVAILABLE_TOOLS[fnName];
        const result = await fn(args);

        messages.push({
          role: "tool",
          tool_call_id: toolCall.id,
          content: JSON.stringify(result),
        });
      }
    }

    console.log("\n" + "=".repeat(50) + "\n");
  }
} catch (err) {
  if (err.name === "ExitPromptError") {
    console.log("\n 再會~");
  } else {
    throw err;
  }
}