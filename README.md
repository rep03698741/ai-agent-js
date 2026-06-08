# [專案名稱]

一個計算機工具，讓AI可以進行數學運算

# [測試過程]

1. 直接定義messages測試是否回傳結果，但沒有觸發function-call
2. 加入while-loop後測試多種問題，發現過於簡單的問題模型自己就解出來
3. 強制定義system prompt，只要和計算相關問題都需要function-call (success)


## 📦 前置需求

- Node.js >= 22.0.0

## 🚀 安裝

1. 安裝套件
npm install

2. 設定環境變數
cp .env.example .env

3. 執行專案
node function_call.js