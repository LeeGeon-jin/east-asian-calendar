# 農曆寶

[简体中文](README.md) | **繁體中文** | [Tiếng Việt](README.vi.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [English](README.en.md)

**東亞傳統曆法置頂顯示，公曆日期安靜地列在下面。**

👉 **立即試用：https://east-asian-calendar.vercel.app** — 免費、開放原始碼、無需註冊、無廣告。支援手機與桌上型瀏覽器。想離線使用 Android 版？請從 [GitHub 最新發佈](https://github.com/LeeGeon-jin/east-asian-calendar/releases/latest) 下載 APK。

農曆寶是一款以手機為先的網頁應用，面向中華傳統曆法及其東亞同源曆法。依傳統月份瀏覽，節氣與節日一目瞭然；點開節日可看圖片與介紹；還可新增按農曆日期重複的事件。資料保存在本機——無需帳號，無需雲端登入。

<p align="center">
  <table>
    <tr>
      <td align="center" width="33%">
        <img src="docs/screenshots/01-month-chinese-new-year.png" width="240" alt="簡體中文月視圖，春節前後可見節日與節氣">
      </td>
      <td align="center" width="33%">
        <img src="docs/screenshots/02-festival-detail-chinese-new-year.png" width="240" alt="春節節日詳情，含圖片與介紹">
      </td>
      <td align="center" width="33%">
        <img src="docs/screenshots/03-year-view-vietnamese.png" width="240" alt="越南語年視圖，並列顯示漢喃字">
      </td>
    </tr>
  </table>
</p>

<sub>春節詳情中的節日圖片：[佛山樁獅](https://commons.wikimedia.org/wiki/File:Lion_dance_in_Foshang.jpg)，作者 David Chen（[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)）· Wikimedia Commons。</sub>

## 亮點

- 📅 **傳統月份優先** — 大號顯示農曆日，公曆日期在下方；週視圖與年視圖同一思路。
- 🌏 **四種曆法體系** — 中華（UTC+8）、越南（UTC+7）、韓國（UTC+9）、日本舊曆（UTC+9），並附歷史曆法說明。
- 🌿 **二十四節氣 · 數伏、數九** — 格線上的季節標記；節日與節氣可開啟詳情。
- 🏮 **節日圖片與介紹** — 各體系自帶傳統節日；可選擴充包：大乘佛教、道教，以及六套華夏地方民俗、三套中國少數民族曆注。
- 🔁 **按農曆重複的事件** — 每年／每月按農曆重複，可設結束重複；可加入系統日曆或匯出 `.ics`。
- 💾 **本機優先** — Dexie 本機儲存；備份／還原 JSON；檔案匯出彩色 Markdown 與列印／存為 PDF。
- 🎨 **背景與外觀主題** — 跟隨系統／淺色／深色，以及預設與上傳的日曆背景。
- ㊙ **並列傳統漢字／漢喃字** — 顯示語言為英語、韓語或越南語時可開啟。
- 📱 **離線 Android 應用** — Capacitor 打包的 APK，含本機提醒與主畫面小工具（今日農曆月日）。
- 🆓 **免費開放原始碼**（Apache-2.0）。

## 功能

- 以傳統曆法為主視圖（預設月視圖），每個農曆日下方標註公曆；另有週視圖（時間軸／列表）與年視圖
- 四種曆法體系，順序為：**中華（UTC+8）**、**越南（UTC+7）**、**韓國（UTC+9）**、**日本舊曆（UTC+9）**
- 中華、越南、韓國體系提供歷史曆法說明（設定 → 歷史曆法說明）
- 二十四節氣；數伏、數九（中華／越南／韓國預設開啟，日本舊曆預設關閉）
- 可選日本六曜（日本舊曆預設開啟）
- 各體系基礎傳統節日帶圖片與多語言介紹
- 可選擴充包（預設關閉）：大乘佛教、道教；華夏地方民俗 — 潮汕、閩南·臺灣、客家、廣府、閩東、吳越；中國少數民族 — 中南、西南、北方
- 使用者事件依農曆年／月／日儲存（含閏月）；重複：不重複／每年按農曆／每月按農曆；結束重複：永不／幾次後／於日期
- 新建事件可加入系統日曆（網頁為一次性 `.ics` 交接；Android 寫入本機日曆）— 不是日曆訂閱；網頁無推播
- 設定中可**匯出 .ics（十年）**；**備份 JSON**／**還原 JSON**；檔案匯出支援彩色 Markdown 與列印／存為 PDF
- 外觀主題：跟隨系統／淺色／深色；日曆背景：無、預設或上傳，可調遮罩與模糊
- 英語、韓語、越南語介面可並列顯示傳統漢字／漢喃字（越南語使用 NomNaTong 子集字型）
- 本機優先的 Dexie（IndexedDB）— 事件、設定與上傳背景保存在本機
- 離線 Android 應用（`io.github.leegeonjin.eastasiancalendar`）：本機通知提醒、主畫面小工具顯示今日農曆月日、分享／列印輔助

## 語言

| 語言代碼 | 名稱 |
|--------|------|
| zh-CN | 农历宝 |
| zh-TW | 農曆寶 |
| vi | Lịch Âm Bảo |
| ko | 음력달력 |
| ja | 旧暦こよみ |
| en | Chinese Calendar |

## 快速開始

```bash
npm install
npm run dev      # http://localhost:3000
npm test
npm run build
```

### 靜態匯出（Capacitor／離線）

預設 `npm run build` 保留伺服器執行時期，以便 `/api/calendar-import` 能向 iOS Safari 交接一次性 `.ics`。若要得到 Capacitor Android 殼使用的純靜態匯出：

```bash
npm run build:static
```

該命令設定 `STATIC_EXPORT=1`（`output: "export"`），並暫時排除 API 路由。Android 應用將 `out/` 打進 APK，可離線使用。在 Android 上，提醒為本機通知；加入系統日曆則寫入手機本機日曆（不經過伺服器）。節日圖片與節日 JSON 分別位於 `public/festivals`／`src/data/festivals`，僅從這些路徑讀取。

### Android（Capacitor）

```bash
# Capacitor CLI 9 需要 Node.js 24+。另需：Android SDK（API 37）+ JDK 21。
npm run build:static
npx cap sync android
cd android && ./gradlew assembleDebug
```

應用編號：`io.github.leegeonjin.eastasiancalendar`。商店文案見 `fastlane/metadata/android/`。版本標籤上的簽章發佈 APK：見 `docs/android-release-secrets.md`。

## 專案結構

- `src/app/` — App Router 頁面、providers，以及 `/api/calendar-import`（一次性 `.ics` 交接）
- `src/components/` — 月／週／年視圖、設定、詳情表單、檔案匯出、搜尋、外殼
- `src/data/festivals/` — 節日 JSON 包（各體系基礎包＋擴充包）與包中繼資料
- `src/data/backgrounds.ts` — 日曆背景預設
- `src/i18n/` — 語言與文案包（`zh-CN`、`zh-TW`、`vi`、`ko`、`ja`、`en`）
- `src/lib/calendar-engine/` — 曆法體系、歷史規則、節氣／數伏·數九、漢喃顯示
- `src/lib/db/` — Dexie 結構、設定、JSON 備份／還原
- `src/lib/ics/` — `.ics` 匯出與系統日曆交接
- `src/lib/events/` — 農曆重複與提醒輔助
- `src/lib/native/` — Capacitor Android（通知、小工具、本機日曆、檔案）
- `public/festivals/` — 節日與節氣圖片
- `public/backgrounds/` — 本機背景圖
- `public/fonts/` — NomNaTong 漢喃子集
- `android/` — Capacitor Android 專案
- `tests/` — Vitest 測試
- `scripts/` — 靜態建置與字型腳本
- `docs/screenshots/` — README 產品截圖
- `fastlane/metadata/android/` — 商店文案

技術棧：Next.js 15 · React 19 · TypeScript 5 · Tailwind CSS v4 · Dexie · Zod · Vitest · `@nhatnguyet/am-lich`

## 部署（Vercel）

請部署預設的 Next.js 建置（不要用 `build:static`），以便 iOS Safari 仍可使用 `/api/calendar-import` 做一次性日曆匯入。無需必填環境變數——網頁端資料保存在瀏覽器本機。

將 Vercel 專案指向本倉庫，使用框架預設設定（`npm run build`）。線上示範：https://east-asian-calendar.vercel.app

## 授權條款

Apache-2.0
