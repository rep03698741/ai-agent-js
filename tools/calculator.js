export const calculateTool = {
  type: "function",
  function: {
    name: "calculate",
    description: "執行數學運算和複雜算術計算，支援加減乘除和各類函數",
    parameters: {
      type: "object",
      properties: {
        expression: {
          type: "string",
          description: "數學表達式，如 '10 + 5 * 2' 或 'sqrt(16)' 或 '(100 - 20) / 4'",
        },
        precision: {
          type: "integer",
          description: "結果保留小數位數（0-10，預設4位）",
          default: 4,
        },
      },
      required: ["expression"],
    },
  },
};

export async function calculate({ expression, precision = 4 }) {
  try {
    // 驗證表達式長度
    if (expression.length > 500) {
      return { error: "表達式過長（超過500字元）" };
    }

    // 驗證輸入：只允許數字、運算符和括號
    if (!/^[0-9+\-*/.().\s]*$/.test(expression)) {
      return { error: "表達式包含非法字符" };
    }

    // 使用 Function Constructor 進行安全計算（防止 eval 的危險）
    const result = Function('"use strict"; return (' + expression + ')')();

    // 檢查結果是否為有效數字
    if (typeof result !== "number" || isNaN(result) || !isFinite(result)) {
      return { error: "計算結果無效" };
    }

    // 限制小數位數
    const roundedResult = parseFloat(result.toFixed(precision));

    return {
      success: true,
      expression: expression,
      result: roundedResult,
      precision: precision,
    };
  } catch (error) {
    return {
      error: `計算失敗：${error.message}`,
    };
  }
}