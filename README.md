# 開心學園 Happy Campus

[![Deploy & Auto Update](https://github.com/okayell/okayell.github.io/actions/workflows/auto-update.yml/badge.svg)](https://github.com/okayell/okayell.github.io/actions/workflows/auto-update.yml)

**線上展示：<https://okayell.github.io/>**

一張可以逛的互動校園地圖，走進去是 35 個各自獨立的學習網站與數據戰情室，主題涵蓋語言、財經、棋類、程式、物聯網、影視與生活技能。整個網站不使用前端框架與打包工具，每個子站都是單一 HTML 檔；背後由一套自動化驗證與 GitHub Actions 排程持續把關和更新。

> **English summary** — Happy Campus is an illustrated, interactive campus map that serves as the portal to 35 self-contained learning apps and data dashboards (languages, finance, board games, coding, IoT, film and more). It is built with vanilla HTML/CSS/JS and no front-end framework: every app ships as a single HTML file. A custom QA harness (static layout lint, headless-Chrome DOM audit over CDP, data-quality checks and leak scanning) plus a scheduled GitHub Actions pipeline keep it verified and up to date.

## 專案規模（截至 2026 年 12 月）

| 項目 | 數量 |
|---|---|
| 學區 | 9 |
| 開放中的建築（學院、戰情室、多樓層大樓等） | 38 |
| 獨立子站（各為單一 `index.html`） | 35 |
| 會自動更新資料的子站 | 11 |
| GitHub Actions 排程 | 平日每天 10 個以上的時段 |
| 版本發佈 | 100+（2026-10-30 首版至今） |

## 逛校園

點地圖上的建築可以看介紹並進入學院，也可以用搜尋（快捷鍵 `/`）或目錄直接找。

| 學區 | 學院與戰情室 |
|---|---|
| 語言學區 | [英語學院](https://okayell.github.io/english-speak-listen/)、[日語學院](https://okayell.github.io/japanese/)、[韓語學院](https://okayell.github.io/korean/) |
| 財經學區 | [財經學院](https://okayell.github.io/finance/)、[美股戰情室](https://okayell.github.io/us-stock-insight/)、[區塊鏈學院](https://okayell.github.io/crypto/)、[期貨學院](https://okayell.github.io/futures/)、[台股戰情室](https://okayell.github.io/tw-stock-insight/) |
| 策略與賽事學區 | 賽局策略大樓：[德州撲克學院](https://okayell.github.io/poker-gto/)、[象棋學院](https://okayell.github.io/xiangqi/)、[圍棋學院](https://okayell.github.io/weiqi/)、[西洋棋學院](https://okayell.github.io/chess/)、[經典棋藝學院](https://okayell.github.io/board-games/)<br>賽事戰情大樓：[NBA 戰情室](https://okayell.github.io/nba-betting-iq/)、[台籃戰情室](https://okayell.github.io/tw-basketball/)、[英超戰情室](https://okayell.github.io/epl-odds-iq/)、[F1 戰情室](https://okayell.github.io/f1-odds-iq/)、MLB 戰情室（籌備中） |
| 運動與健康照護學區 | [藥癮個管師學院](https://okayell.github.io/addiction-cm/)、[醫療保健學院](https://okayell.github.io/health-care/)、[健身學院](https://okayell.github.io/fitness/) |
| 智慧科技學區 | [程式語言學院](https://okayell.github.io/coding/)、[智慧生活與物聯網學院](https://okayell.github.io/smart-iot/)、[雲端與系統維運學院](https://okayell.github.io/cloud-devops/)、[AI & Agent 實戰學院](https://okayell.github.io/ai-agent/) |
| 藝能生活學區 | [烹飪學院](https://okayell.github.io/cooking/)、[音樂學院](https://okayell.github.io/music/) |
| 通識學區 | [冷知識學院](https://okayell.github.io/trivia/)、[居家水電修繕學院](https://okayell.github.io/home-repair/)、[房地產學院](https://okayell.github.io/real-estate/) |
| 智慧生活聚落 | [開心宿舍](https://okayell.github.io/?dorm=1)、[塔麻可吉博物館](https://okayell.github.io/tamagotchi/) |
| 影視娛樂學區 | [電影學院](https://okayell.github.io/cinema/)<br>流行文化大樓：[串流與影集學院](https://okayell.github.io/series/)、[動漫與二次元學院](https://okayell.github.io/anime/)、[流行音樂學院](https://okayell.github.io/pop-music/) |

- 地圖上方的「發燒話題」另外通往[每日熱點新聞脈絡與專題](https://okayell.github.io/hot-topics/)。
- 五種主題風格：經典校園、未來科技、春櫻和風、賽博星夜、魔法羊皮紙，各有專屬的校園座駕。
- 遊戲化元素：點數錢包、車行、寵物屋、宿舍佈置與成就任務。

### 網址參數與短網址

所有連結都由同一份 `registry.json` 產生，所以每個學院都能用網址直接抵達：

| 寫法 | 效果 |
|---|---|
| `/?go=english` | 直接轉址到英語學院（可用 id 或別名） |
| `/?go=english&to=/words` | 轉址並打開指定頁面 |
| `/?b=poker` | 在地圖上打開該建築的介紹卡 |
| `/?d=finance` | 地圖聚焦到財經學區 |
| `/?q=Python` | 帶入搜尋關鍵字 |
| `/?theme=sakura` | 指定主題風格 |
| `/nba`、`/english` | 短網址：`404.html` 依別名轉址到對應學院 |

## 技術架構

- **單一資料來源**：`registry.json` 定義學區、建築、網址、別名與深連結，地圖、目錄、搜尋與短網址全部由它產生。
- **零框架前端**：純 HTML、CSS、JavaScript，校園地圖以 SVG 繪製。
- **單一檔打包**：自製的 Python 建置腳本把每個子站的 CSS、JS 與資料內嵌成一個 `index.html`，同一份產物可以在 GitHub Pages 執行，也能以 `file://` 離線開啟。全站 37 個頁面的 HTML 裡沒有任何外部 `<script src>`。
- **少量第三方元件**：股市戰情室的圖表使用 Lightweight Charts；棋類學院的線上對弈在執行時動態載入 Firebase（Auth 與 Realtime Database）；少數頁面使用網頁字型。
- **共用網域的隔離**：所有子站共用同一個網域，各自的 localStorage key 一律加前綴；根目錄不註冊 Service Worker（它的 scope 會攔截所有子站），打包時會自動檢查。

~~~text
原始碼與 registry.json
  → verify_all.sh    語法、排版 lint、洩漏掃描、資料檢查、無頭 Chrome 稽核（全部通過才發版）
  → build_dist.py    每個子站內嵌成單一 index.html，產出部署包
  → git push         推送前再做一次洩漏掃描
  → GitHub Actions   部署到 GitHub Pages，之後依排程更新資料並重新部署
~~~

## 自動化品質驗證

所有檢查由一個入口執行：`bash tools/verify_all.sh`（加上 `--full` 會再做瀏覽器實測）。每個步驟都有逾時上限，以結束碼 0／1 回報；任何一步失敗就不發版。

| 層級 | 工具 | 檢查內容 |
|---|---|---|
| 語法 | `node --check`、`py_compile` | 所有 JavaScript 與 Python 檔案 |
| 靜態排版 | `check_layout.js` | 不開瀏覽器、不到 1 秒：街廓重疊、建築超出街廓、建築互疊、標籤重疊、停靠點不在道路上、建築沒有位置、樓層關聯斷鏈（7 條錯誤規則、5 條警告規則） |
| 打包與洩漏 | `build_dist.py --check` | 在記憶體中完整渲染；掃描公開檔案是否含內部主機名、帳號或路徑；禁止在根目錄註冊 Service Worker |
| 真實 DOM | `cdp_audit.py` | 以無頭 Chrome 量測實際畫面：標籤重疊超過 2px、插畫超出街廓超過 10px、招牌壓到標籤、頁面拋出 JS 例外；輸出 1440×900 與 390×844 截圖 |
| 資料與內容 | 各學院的 `check_*.py`（25 支，自動發現並執行） | 爬蟲資料的最低筆數、與來源列表的涵蓋率（≥ 90%）、重複 id、必要欄位與新鮮度；棋類規則引擎的 perft 節點數、特殊規則與勝負判定；教材內容完整性。另有 14 支內容驗證器（`validate_*`） |
| 單元測試 | 4 個數據戰情室的 `tests/` | 180 個測試函式：預測模型、資料解析、技術指標 |

幾個設計上的取捨：

- **靜態估算與實測分工**：靜態檢查很快，但文字寬度是估算值；兩者結論衝突時，以真實 DOM 的量測為準。
- **不依賴 Puppeteer 或 Selenium**：`cdp_audit.py` 內建一個零相依的 WebSocket client，直接使用 Chrome DevTools Protocol。Chrome 以獨立的 process group 啟動並保證清除，每個呼叫都有 socket 逾時，所以腳本不會卡住。
- **壞資料不覆蓋好資料**：以院線片同步為例，新抓到的筆數若少於 `max(20, 上一版 × 60%)`，就保留上一版並留下記錄。
- **規則來自真實事故**：曾經漏抓一部院線片，原因是爬蟲只讀列表前 32 筆、又只保留 18 部，而「抓到 18 部」被當成成功。之後把「怎樣才算抓對」寫成規則（最低筆數、涵蓋率、大型院線片不得缺漏），同類問題就不會再無聲發生。

這些驗證工具屬於開發環境，沒有隨網站發佈。這個 repo 裡可以直接閱讀的是部署流程：[auto-update.yml](.github/workflows/auto-update.yml) 與 [ci_site_deploy.py](bundles/ci_site_deploy.py)。

## 持續更新與部署

- **觸發方式**：push 到 `main`、平日每天 10 多個 cron 時段、手動觸發（可指定要更新的子站與模式）。
- **統一調度**：`bundles/ci_site_deploy.py` 管理 11 個資料型子站（台股、美股、NBA、英超、F1、台灣職籃、院線電影、串流影集、當季動漫、加密貨幣與期貨報價）。
  - 不假設 cron 會準點執行（GitHub Actions 的排程常延遲數十分鐘到數小時）：賽事與報價類每次排程都更新，股市與影視類則依星期與快取資料的新舊判斷是否需要更新。
  - 沒有更新的子站沿用快取中的最新頁面，整站部署時不會把別的頁面退回舊版。
  - 歷史資料（SQLite 與 JSON 快照）以 Actions cache 跨次保存；發版時比較部署包與快取中的資料哪個新，資料不回退。
  - 由調度程式判斷這次是否需要部署。

## 這個 repo 裡有什麼

~~~text
index.html                         校園地圖（單一檔）
404.html                           短網址轉址頁
<子站>/index.html                  35 個子站，各自單一檔
bundles/ci_site_deploy.py          排程更新與部署的調度程式
bundles/*.tar.gz                   11 個資料型子站的更新套件
bundles/seed-*.json.xz             股市歷史資料種子檔
.github/workflows/auto-update.yml  GitHub Actions 流程
~~~

要離線瀏覽，可以下載後直接用瀏覽器開啟 `index.html`（`file://`）：

~~~bash
git clone --depth 1 https://github.com/okayell/okayell.github.io.git
~~~

請不要透過本機 HTTP 伺服器開啟：非 `github.io` 的 http 網域會被視為開發伺服器模式，連結會指向開發用的埠號。

## 開發方式

這個專案由我一人主導，日常開發大量交給 AI coding agent 執行，平均每天約 3 次發版。能這樣做而不把網站弄壞，靠的是三層護欄：

- **契約**：一份共同契約文件，定義單一資料來源、網址規則、localStorage 命名空間與公開檔案的安全規則。
- **作業程序**：把「新增學院」「資料同步」「視覺驗證」「發版」寫成可重複執行的步驟。
- **驗證 Harness**：上面的檢查全部一鍵執行、有逾時上限、以結束碼判定；沒有全部通過不算完成，是否發佈一律由人決定。

## 免責聲明

財經與賽事戰情室的內容僅供學習與研究參考，不構成任何投資或投注建議。資料來自公開資訊，可能有延遲或錯誤。

## 作者

Jeff Huang（[@okayell](https://github.com/okayell)）
