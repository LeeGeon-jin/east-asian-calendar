# 農曆寶

[简体中文](README.md) | **繁體中文** | [Tiếng Việt](README.vi.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [English](README.en.md)

**農曆和公曆放在一起看，過節、過生日、記紀念日，都不用再來回換算。**

👉 **立即試用：<https://east-asian-calendar.vercel.app>** — 免費開源，沒有廣告，也不用註冊，手機和電腦打開就能用。Android 使用者還可以到 [GitHub 最新版本](https://github.com/LeeGeon-jin/east-asian-calendar/releases/latest) 下載 APK，沒有網路也能用。

農曆寶是一本以農曆為主的日曆。翻開就是農曆月份，公曆日期標在每一天下面，節氣和傳統節日也都寫在當天。點開一個節日，可以看圖片、讀由來；家人的農曆生日只要記一次，以後每年都會出現在正確的日子上。所有內容都存在你自己的裝置裡。

<p align="center">
  <table>
    <tr>
      <td align="center" width="33%">
        <img src="docs/screenshots/01-month-chinese-new-year.png" width="240" alt="農曆寶月檢視：丁未年正月，標有春節、元宵節和節氣">
      </td>
      <td align="center" width="33%">
        <img src="docs/screenshots/02-festival-detail-chinese-new-year.png" width="240" alt="春節詳情：舞獅圖片與節日介紹">
      </td>
      <td align="center" width="33%">
        <img src="docs/screenshots/03-year-view-vietnamese.png" width="240" alt="越南語年檢視：丁未年各月，並列顯示漢喃字">
      </td>
    </tr>
  </table>
</p>

<sub>春節詳情中的圖片：[佛山舞獅](https://commons.wikimedia.org/wiki/File:Lion_dance_in_Foshang.jpg)，作者 David Chen，[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)，來自 Wikimedia Commons。</sub>

## 特色

- 📅 **農曆為主，公曆隨看** — 農曆日子寫得大大的，對應的公曆日期就在下面。
- 🌏 **四種曆法任選** — 中華、越南、韓國、日本舊曆，各按當地的時間推算。
- 🌿 **節氣時令不錯過** — 二十四節氣、數伏、數九，都標在日曆上。
- 🏮 **每個節日都有故事** — 點開就能讀到由來和習俗，多數還配有圖片。
- 🔁 **農曆生日，記一次就好** — 生日、忌日、紀念日按農曆每年或每月重複。
- 🔤 **漢字與漢喃字並列** — 越南語、韓語、英語介面可以同時顯示傳統漢字或漢喃字。
- 💾 **資料留在自己手裡** — 不用註冊帳號，內容只存在你的裝置上，隨時可以備份。
- 📱 **Android 版離線可用** — 準時提醒，主畫面小工具顯示今天的農曆月日。
- 🆓 **免費開源** — 沒有廣告，也不追蹤使用者。

## 功能

### 看日曆

- 按月、按週、按年翻看；月檢視和週檢視都會標出公曆日期，年檢視把全年的農曆月份排在一起
- 中華（UTC+8）、越南（UTC+7）、韓國（UTC+9）、日本舊曆（UTC+9）四種曆法
- 中華、越南、韓國曆法在部分歷史年份依照當年實際頒行的曆書修正，設定裡有詳細說明
- 二十四節氣、數伏、數九，以及日本六曜，都可以單獨開關

### 過節日

- 每種曆法都內建傳統節日，並有六種語言的介紹
- 依需要開啟更多節日：大乘佛教、道教；潮汕、閩南·臺灣、客家、廣府、閩東、吳越等地方民俗；中南、西南、北方的少數民族節日

### 記事情

- 按農曆日期新增事件，閏月也能記；可以每年或每月重複，並設定重複幾次或到哪天為止
- 新增事件時，可以順手加入手機或電腦的系統日曆
- Android 版會準時提醒，全天事件預設當天早上 9:00

### 存資料

- 一個檔案就能備份和還原全部內容
- 把未來十年的事件匯出為 `.ics` 日曆檔
- 選一段日子，存成彩色 Markdown，也可以列印或存為 PDF

### 換外觀

- 淺色、深色或跟隨系統；日曆背景可以選用內建圖片，也可以換成自己的照片

## 語言

| 語言 | 應用程式名稱 |
| --- | --- |
| 簡體中文 | 农历宝 |
| 繁體中文 | 農曆寶 |
| 越南語 | Lịch Âm Bảo |
| 韓語 | 음력달력 |
| 日語 | 旧暦宝典 |
| 英語 | East Asian Calendar |

## 快速開始

```bash
npm install
npm run dev      # http://localhost:3000
npm test
npm run build
```

### 靜態匯出

Android 版使用純靜態檔案，用下面的指令產生到 `out/`：

```bash
npm run build:static
```

建置時會暫時移開 `/api/calendar-import`，完成後自動放回。這個介面用於在 iOS Safari 中把事件交給系統日曆，只有預設的 `npm run build` 才包含它。

### Android 建置

需要 Node.js 24 以上、JDK 21 和 Android SDK（API 37）。

```bash
npm run build:static
npx cap sync android
cd android && ./gradlew assembleDebug
```

應用程式 ID 為 `io.github.leegeonjin.eastasiancalendar`。推送版本標籤即可自動建置簽章 APK，設定方法見 `docs/android-release-secrets.md`。

## 專案結構

- `src/app/` — 頁面入口、全域狀態，以及 `/api/calendar-import` 介面
- `src/components/` — 月、週、年檢視，以及設定、搜尋、事件表單等畫面
- `src/data/festivals/` — 各曆法的節日與擴充節日包
- `src/data/backgrounds.ts` — 內建日曆背景
- `src/i18n/` — 六種語言的介面文字
- `src/lib/calendar-engine/` — 曆法換算、歷史修正、節氣、數伏數九、漢喃字
- `src/lib/db/` — 本機資料庫（Dexie）、設定、備份與還原
- `src/lib/events/` — 農曆重複規則與提醒時間
- `src/lib/ics/` — `.ics` 匯出與加入系統日曆
- `src/lib/export/` — Markdown 匯出
- `src/lib/native/` — Android 功能（Capacitor）：通知、小工具、系統日曆、檔案
- `public/festivals/` — 節日與節氣圖片
- `public/backgrounds/` — 背景圖片
- `public/fonts/` — 漢喃字字型
- `android/` — Android 專案
- `tests/` — 自動化測試
- `scripts/` — 靜態建置與字型處理腳本
- `fastlane/metadata/android/` — 應用程式商店文案

技術組成：Next.js 15 · React 19 · TypeScript 5 · Tailwind CSS v4 · Dexie · Zod · Vitest · `@nhatnguyet/am-lich`

## 部署（Vercel）

在 Vercel 匯入本儲存庫，保持預設設定（`npm run build`）即可，不需要設定環境變數。請不要改用 `build:static`，否則 iOS Safari 無法把事件加入系統日曆。

## 授權條款

Apache-2.0
