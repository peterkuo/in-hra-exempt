# in-hra-exempt 專案知識庫

> 最後壓縮日期：2026-12-27
> 本檔為 `in-hra-exempt` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行，不抄錄全域共通規範）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 為印度受薪族提供零上傳、離線可用的 Section 10(13A) HRA 免稅額試算工具：一秒對比「實領 HRA / 房租減 10% Basic / 50% Metro 或 40% Non-Metro」三取小結果，並即時檢查年租金 > ₹1,00,000 的房東 PAN 強制門檻。

### 🏛️ 不可動憲法原則
- **(A) 類硬地區限定 (`IN`)**：所有計算常數嚴格依印度 Income Tax Act Section 10(13A) / Rule 2A 與 CBDT Circular 8/2013；結果區與「？」必附免責聲明。
- **Metro 嚴格定義防誤導**：Rule 2A 下僅 Delhi、Mumbai、Kolkata、Chennai 享 50%，Bengaluru／Hyderabad／Pune 等科技重鎮仍為 40% Non-Metro，必須在按鈕副標與「？」明確點出。
- **雙導流與 R053**：`#share` 放「？」說明彈窗頂端；`#moreApps` 只放「？」底部（`#feedback` 旁），絕不放主頁。

### 🗣️ 真人關鍵原話摘錄
- 2026-12-27（第二期發想員派工規格）：「Section 10(13A) HRA exemption minimum-of-3 rule (actual HRA, rent minus 10% basic, 50% Metro / 40% Non-Metro) + landlord PAN > ₹1L/yr check；標記 `v001 · Beta` 與 `data-region="IN"`。」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- 2026-12-27｜**全年度固定月薪假設與儲存設計**｜本試算在 `localStorage` 統一儲存年化金額（`annualBasic`、`annualHra`、`annualRent`），切換 `Monthly / Annual` 按鈕只改變顯示與輸入倍率（×12 / ÷12），不遺失輸入基準；若受僱者年度中調薪或跨城搬家，實務報稅需逐月分段套用 Rule 2A｜未來轉正時可評估是否加選「月份分段模式」。
- 2026-12-27｜**Old vs New Tax Regime 適用性**｜Section 10(13A) HRA 免稅僅適用於 Old Tax Regime，在 New Tax Regime (Sec. 115BAC) 下為 0 免稅；介面在見解列與「？」說明頁清楚提示，避免使用者誤以為新制也可扣除。

## ⭐ 第三層：核心決策與踩坑解法（按重要度排序）

### 關鍵決策（為何這樣做）
- 2026-12-27｜**`en-IN` 印度盧比千分位格式**｜使用 `Intl.NumberFormat('en-IN')` 顯示 `₹1,00,000`（Lakh/Crore 進位），與印度薪資單與 Form 16 一致。
- 2026-12-27｜**房東 PAN 嚴格大於條件**｜CBDT Circular 8/2013 規定年租金「超過 ₹1,00,000（`annualRent > 100000`）」才強制要求房東 PAN，剛好 ₹1,00,000 不觸發。

### 踩坑與解法（防重踩）
- （目前無）

### 🚫 故意不做／已否決方案（Anti-Patterns）
- 2026-12-27｜不在主頁放 `#moreApps` 或 `#share`｜依 TASTE.md 與 R053 守住個人試算工具首屏極簡。

## 📥 第四層：近期討論收件區（待壓縮）

- （v001 · Beta 初版建立完成）
