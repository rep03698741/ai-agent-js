import { input } from "@inquirer/prompts";
import { client, DEFAULT_MODEL } from "./lib/openai.js";
import { calculateTool, calculate } from "./tools/calculator.js";
import { spinner } from "./utils/spinner.js";

const AVAILABLE_TOOLS = { 
  calculate: calculate 
};
const tools = [calculateTool];

const systemPrompt = {
  role: "system",
  content: `你是計算助手。任何含數字的問題，都必須使用 calculate 工具確保準確。`
};

try {
  while (true) {
    // 使用 @inquirer/prompts 取得使用者輸入
    const userQuestion = (
      await input({ message: "請輸入你的問題（或輸入 exit 退出）：" })
    ).trim();

    // 檢查是否為空
    if (userQuestion === "") {
      console.log("❌ 問題不能為空，請重新輸入");
      continue;
    }

    // 檢查是否要退出
    if (userQuestion.toLowerCase() === "exit") {
      console.log("再會~");
      break;
    }

  // const messages = [{ role: "user", content: "請計算 (100 + 50) * 2 等於多少？" }];
  // const messages = [{ role: "user", content: userQuestion }];
  const messages = [systemPrompt, { role: "user", content: userQuestion }];

  const askingSpinner = spinner("思考中...").start();

  let response = await client.chat.completions.create({
    model: DEFAULT_MODEL,
    messages,
    tools,
    tool_choice: "auto",
  });

  askingSpinner.stop();

  const message = response.choices[0].message;
  messages.push(message);

  if (message.tool_calls && message.tool_calls.length > 0) {
    for (const toolCall of message.tool_calls) {
      const fnName = toolCall.function.name;
      const args = JSON.parse(toolCall.function.arguments);
      console.log(`\n[呼叫 tool] ${fnName}(${JSON.stringify(args)})`);

      const fn = AVAILABLE_TOOLS[fnName];
      const result = await fn(args);

      messages.push({
        role: "tool",
        tool_call_id: toolCall.id,
        content: JSON.stringify(result),
      });
    }

    const replySpinner = spinner("思考中...").start();

    response = await client.chat.completions.create({
      model: DEFAULT_MODEL,
      messages,
    });

    replySpinner.stop();

    console.log(response.choices[0].message.content);
  } else {
    console.log(message.content);
  }
    }
} catch (err) {
  if (err.name === "ExitPromptError") {
    console.log("\n👋 再會~");
  } else {
    throw err;
  }
}
