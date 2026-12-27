# in-hra-exempt 專案交接

## 專案定位與地區標記
- **產品名稱**：IN HRA Exemption Calc（中文：印度 HRA 房租津貼免稅額）
- **Slug / 預定 Repo**：`in-hra-exempt` / `peterkuo/in-hra-exempt`
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`IN`**（公開清單 `webApps` 投遞標記 `data-region="IN"`）。
- **語系政策**：產品內文 UI 支援 `hi`（印地文）與 `en`（英文），其餘語系自動回退 `en`；`tools/directory-names.json` 已填齊全部 18 語系簡短名稱並註明適用印度。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首純文字低調顯示 `v001 · Beta by TaiOne`）。

## 檔案分工與離線打包
- `calc.js`：純計算引擎（Section 10(13A) / Rule 2A 三取小公式、Metro 50% vs Non-Metro 40%、年租金 > ₹1,00,000 房東 PAN 檢核、月租 > ₹50,000 Section 194-IB 提醒、輸入邊界正規化）。
- `locales.js`：`hi` + `en` 雙語字典與主語系回退邏輯。
- `app.js`：本機狀態持久化（`localStorage`）、`en-IN` 盧比格式顯示、3 柱狀視覺對比、複製摘要與 Reset + Undo Toast。
- `index.html` / `style.css` / `offline.html`：零外部 CDN、單檔離線版保留 `#moreApps` 與 `#feedback` 精確白名單並內嵌完整 MIT License。

## 本機預覽、測試與驗收指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs in-hra-exempt --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs in-hra-exempt
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **本機狀態**：已完成 `git init -b main` 與乾淨本機提交（`v001 · Beta`），並已透過 `catalog.mjs --add in-hra-exempt "IN HRA Exemption Calc"` 登記 Local 清單。
- **待辦狀態**：**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**（依單線解耦規範，開發對話不自行執行 `gh repo create` 或 `git push`）。
  - 預定公開儲存庫：`https://github.com/peterkuo/in-hra-exempt`（Public，主分支 `main`）
  - 預定 Pages 網址：`https://peterkuo.github.io/in-hra-exempt/`（`main` `/` 根目錄部署）
  - 投遞 `webApps` 公開清單須附帶：`data-region="IN"` 與 `Beta` 標籤。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`192.png`、`512.png`）
- `node tools/prepare-preview.mjs`：PASS（確認 `v001`，建置零 CDN 單檔 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 Section 10(13A) / Rule 2A 三取小邊界測試、PAN > ₹1,00,000 邊界、`hi`+`en` 語系回退、18 語系 `directory-names.json`、離線單檔 `#moreApps`+`#feedback` 白名單、SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs in-hra-exempt --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs in-hra-exempt`：PASS（5/5 gates，於 `concurrency-gate` 槽位保護下完成並釋放槽位）
- 無頭 Edge 深度互動與 Hit-Test（`1280x800`、`390x844`、`en`/`hi`、`file://offline.html`、Metro/Non-Metro 切換、租金微調、Reset+Undo、「？」彈窗 `#share`/`#moreApps`）：PASS（0 溢位、0 遮擋、手機按鈕全數 ≥ 44×44px）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 法規依據（FY 2025–26 / AY 2026–27）：Income Tax Act, 1961 Section 10(13A) & Rule 2A（Old Tax Regime 適用，New Tax Regime u/s 115BAC 不適用）；Metro 50% 嚴格限 Delhi / Mumbai / Kolkata / Chennai，其餘城市（如 Bengaluru / Hyderabad / Pune）為 Non-Metro 40%；CBDT Circular No. 8/2013 & Form 12BB 年租金超過 `₹1,00,000` 須附房東 PAN；月租超過 `₹50,000` 觸發 Section 194-IB 提醒。

## 已知限制與下一步
- 本試算假設全年度薪資、房租與居住城市類別固定；若年度中調薪或搬遷，實務上須依 Rule 2A 按月分段計算。
- 待轉正（移除 `Beta` 標記）前須補齊全 18 語系 UI 與 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T02:13:20.324Z
- **GitHub 儲存庫**：https://github.com/peterkuo/in-hra-exempt（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/in-hra-exempt/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs in-hra-exempt --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
