# 农历宝

**简体中文** | [繁體中文](README.zh-TW.md) | [Tiếng Việt](README.vi.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [English](README.en.md)

**农历和公历放在一起看，过节、过生日、记纪念日，都不用再来回换算。**

👉 **立即试用：<https://east-asian-calendar.vercel.app>** — 免费开源，没有广告，也不用注册，手机和电脑打开就能用。安卓用户还可以到 [GitHub 最新发布](https://github.com/LeeGeon-jin/east-asian-calendar/releases/latest) 下载 APK，没有网络也能用。

农历宝是一本以农历为主的日历。翻开就是农历月份，公历日期标在每一天下面，节气和传统节日也都写在当天。点开一个节日，可以看图片、读来历；家人的农历生日只要记一次，以后每年都会出现在正确的日子上。所有内容都存在你自己的设备里。

<p align="center">
  <table>
    <tr>
      <td align="center" width="33%">
        <img src="docs/screenshots/01-month-chinese-new-year.png" width="240" alt="农历宝月视图：丁未年正月，标有春节、元宵节和节气">
      </td>
      <td align="center" width="33%">
        <img src="docs/screenshots/02-festival-detail-chinese-new-year.png" width="240" alt="春节详情：舞狮图片与节日介绍">
      </td>
      <td align="center" width="33%">
        <img src="docs/screenshots/03-year-view-vietnamese.png" width="240" alt="越南语年视图：丁未年各月，并列显示汉喃字">
      </td>
    </tr>
  </table>
</p>

<sub>春节详情中的图片：[佛山舞狮](https://commons.wikimedia.org/wiki/File:Lion_dance_in_Foshang.jpg)，作者 David Chen，[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)，来自 Wikimedia Commons。</sub>

## 亮点

- 📅 **农历为主，公历随看** — 农历日子写得大大的，对应的公历日期就在下面。
- 🌏 **四种历法任选** — 中华、越南、韩国、日本旧历，各按当地的时间推算。
- 🌿 **节气时令不错过** — 二十四节气、数伏、数九，都标在日历上。
- 🏮 **每个节日都有故事** — 点开就能读到来历和习俗，多数还配有图片。
- 🔁 **农历生日，记一次就好** — 生日、忌日、纪念日按农历每年或每月重复。
- 🔤 **汉字与汉喃字并列** — 越南语、韩语、英语界面可以同时显示传统汉字或汉喃字。
- 💾 **数据留在自己手里** — 不用注册账号，内容只存在你的设备上，随时可以备份。
- 📱 **安卓版离线可用** — 到点提醒，主屏小部件显示今天的农历月日。
- 🆓 **免费开源** — 没有广告，也不追踪用户。

## 功能

### 看日历

- 按月、按周、按年翻看；月视图和周视图都会标出公历日期，年视图把全年的农历月份排在一起
- 中华（UTC+8）、越南（UTC+7）、韩国（UTC+9）、日本旧历（UTC+9）四种历法
- 中华、越南、韩国历法在部分历史年份依照当年实际颁行的历书修正，设置里有详细说明
- 二十四节气、数伏、数九，以及日本六曜，都可以单独开关

### 过节日

- 每种历法都自带传统节日，并有六种语言的介绍
- 按需打开更多节日：大乘佛教、道教；潮汕、闽南·台湾、客家、广府、闽东、吴越等地方民俗；中南、西南、北方的少数民族节日

### 记事情

- 按农历日期添加事件，闰月也能记；可以每年或每月重复，并设定重复几次或到哪天为止
- 新建事件时，可以顺手加入手机或电脑的系统日历
- 安卓版会准时提醒，全天事件默认当天早上 9:00

### 存数据

- 一个文件就能备份和恢复全部内容
- 把未来十年的事件导出为 `.ics` 日历文件
- 选一段日子，存成彩色 Markdown，也可以打印或存为 PDF

### 换外观

- 浅色、深色或跟随系统；日历背景可以选用内置图片，也可以换成自己的照片

## 语言

| 语言 | 应用名称 |
| --- | --- |
| 简体中文 | 农历宝 |
| 繁体中文 | 農曆寶 |
| 越南语 | Lịch Âm Bảo |
| 韩语 | 음력보감 |
| 日语 | 旧暦宝典 |
| 英语 | East Asian Calendar |

## 快速开始

```bash
npm install
npm run dev      # http://localhost:3000
npm test
npm run build
```

### 静态导出

安卓版使用纯静态文件，用下面的命令生成到 `out/`：

```bash
npm run build:static
```

构建时会暂时移开 `/api/calendar-import`，完成后自动放回。这个接口用于在 iOS Safari 中把事件交给系统日历，只有默认的 `npm run build` 才包含它。

### 安卓构建

需要 Node.js 24 以上、JDK 21 和 Android SDK（API 37）。

```bash
npm run build:static
npx cap sync android
cd android && ./gradlew assembleDebug
```

应用 ID 为 `io.github.leegeonjin.eastasiancalendar`。推送版本标签即可自动构建签名 APK，配置方法见 `docs/android-release-secrets.md`。

## 项目结构

- `src/app/` — 页面入口、全局状态，以及 `/api/calendar-import` 接口
- `src/components/` — 月、周、年视图，以及设置、搜索、事件表单等界面
- `src/data/festivals/` — 各历法的节日与扩展节日包
- `src/data/backgrounds.ts` — 内置日历背景
- `src/i18n/` — 六种语言的界面文字
- `src/lib/calendar-engine/` — 历法换算、历史修正、节气、数伏数九、汉喃字
- `src/lib/db/` — 本机数据库（Dexie）、设置、备份与恢复
- `src/lib/events/` — 农历重复规则与提醒时间
- `src/lib/ics/` — `.ics` 导出与加入系统日历
- `src/lib/export/` — Markdown 导出
- `src/lib/native/` — 安卓功能（Capacitor）：通知、小部件、系统日历、文件
- `public/festivals/` — 节日与节气图片
- `public/backgrounds/` — 背景图片
- `public/fonts/` — 汉喃字字体
- `android/` — 安卓工程
- `tests/` — 自动化测试
- `scripts/` — 静态构建与字体处理脚本
- `fastlane/metadata/android/` — 应用商店文案

技术栈：Next.js 15 · React 19 · TypeScript 5 · Tailwind CSS v4 · Dexie · Zod · Vitest · `@nhatnguyet/am-lich`

## 部署（Vercel）

在 Vercel 中导入本仓库，保持默认设置（`npm run build`）即可，不需要配置环境变量。请不要改用 `build:static`，否则 iOS Safari 无法把事件加入系统日历。

## 许可证

Apache-2.0
