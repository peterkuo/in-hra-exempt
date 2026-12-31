# in-hra-exempt 產品評審報告（多觀點評審團 2.0）

- **評審日期**：2026-12-27（批次 B8-A）
- **綜合評分**：**91 / 100**（🏆 推薦轉正候選｜補齊 `R105` 後建議過 `PERSONA-QA` 摘除 Beta）
- **核心定位（尊重 `KNOWLEDGE.md`）**：印度（`IN` 硬地區限定）Section 10(13A) / Rule 2A HRA 免稅額三取小試算與年租金 `> ₹1,00,000` 房東 PAN 強制門檻檢查，並明確釐清 Bengaluru/Hyderabad/Pune 屬 Non-Metro 40%。

## 五維評分表

| 維度 | 分數 | 關鍵評語 |
|---|---:|---|
| 價值與在地痛點 | 95 | 精準破解科技城 Non-Metro 40% 常見誤區、房東 PAN 嚴格大於 ₹1L 與 Old Regime 提醒 |
| 視覺克制與品味 | 93 | 主免稅額、琥珀色 `Landlord PAN required` 徽章與三取小長條圖層次分明 |
| 桌機與手機實機體驗 | 91 | 雙端零溢位、零重疊、零錯誤；Monthly/Annual 無損切換年化基準設計極佳 |
| 法規與合規底線 | 85 | `R110` 通過，僅缺 CSS `[hidden] { display: none !important; }`（實機零違規） |
| 留存與傳播設計 | 89 | 雙導流歸位「？」彈窗，守住純個人報稅工具隱私與極簡 |

## 底線與規範核查

- **`R105`（全域 `[hidden] !important`）**：⚠️ 靜態缺 `!important`（實機 `hidViol=0`）。
- **`R110` / `R053`（雙導流與分享分流）**：✅ 通過（`#moreApps` 放「？」底部，`#share` 放「？」頂端）。
- **`R042` / 離線與隱私**：✅ 通過（零外部 CDN、零報錯、離線單檔完整）。

## 實機截圖觀察（桌機 1280×800 ＋ 手機 390×844）

- **桌機端**：`₹2,04,000 / yr`、`Landlord PAN required` 徽章與 `Taxable HRA ₹96,000` 聚焦明確，Metro 50%（Delhi, Mumbai, Kolkata, Chennai）vs Non-Metro 40%（Bengaluru, Hyderabad, Pune & others）副標超直覺，下方 Rule 2A 三取小條狀圖易讀。
- **手機端**：頂列兩行 `97px` 整齊，各輸入欄右上同步顯示年化金額（如 `₹6,00,000 / yr`）非常貼心，無任何破版。

## Top 2 高槓桿建議

1. **補齊 `R105` 一行 CSS**：於全域樣式新增 `[hidden] { display: none !important; }`，即可進入 `PERSONA-QA` 摘除 Beta。
2. **評估轉正後進階選項**：依 `KNOWLEDGE.md` 未來可視需求於「？」評估是否提供「年度中調薪／搬家月份分段模式」，主畫面維持現有極簡。
