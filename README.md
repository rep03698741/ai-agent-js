# [專案說明]

使用Embeddings API，實驗不同文字之間的相似度計算

## 📖 模型細節

- Model = gpt-5-mini
- 生成向量使用: text-embedding-3-small
- 計算相似度使用: cosine (餘弦)


## 📦 前置需求

- Node.js >= 22.0.0

## 🚀 安裝

1. 安裝套件
npm install

2. 設定環境變數
cp .env.example .env

3. 執行專案
node scripts/test-similarity.js

# [測試結果]
 
 ### 意思相近的句子：
 ```bash
  ✓ 「我喜歡貓」vs「貓咪很可愛」: 0.6991
  ✓ 「我喜歡貓」vs「我養了一隻貓」: 0.6746
  ✓ 「貓咪很可愛」vs「我養了一隻貓」: 0.5538
```

 ### 意思不同的句子：
 ```bash
✔ 請輸入要搜尋的內容（或輸入 exit 退出）： 台灣的首都?
  ✓ 「今天天氣很好」vs「我要去買菜」: 0.2873
  ✓ 「今天天氣很好」vs「電腦壞了」: 0.2356
  ✓ 「我要去買菜」vs「電腦壞了」: 0.2414
```

 ### 設計案例測試：
 ```bash
  ✓ 「JavaScript 是網頁開發語言」vs「Java 用於開發應用程式」: 0.5742
  ✓ 「JavaScript 是網頁開發語言」vs「Python 是數據科學工具」: 0.2910
  ✓ 「Java 用於開發應用程式」vs「Python 是數據科學工具」: 0.3470
```