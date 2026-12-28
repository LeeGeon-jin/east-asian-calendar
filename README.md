# 农历宝

**简体中文** | [繁體中文](README.zh-TW.md) | [Tiếng Việt](README.vi.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [English](README.en.md)

**东亚传统历法置顶显示，公历日期安静地列在下面。**

👉 **立即试用：https://east-asian-calendar.vercel.app** — 免费、开源、无需注册、无广告。支持手机与桌面浏览器。想离线使用安卓版？请从 [GitHub 最新发布](https://github.com/LeeGeon-jin/east-asian-calendar/releases/latest) 下载 APK。

农历宝是一款以手机为先的网页应用，面向中华传统历法及其东亚同源历法。按传统月份浏览，节气与节日一目了然；点开节日可看图片与简介；还可添加按农历日期重复的事件。数据保存在本机——无需账号，无需云端登录。

<p align="center">
  <table>
    <tr>
      <td align="center" width="33%">
        <img src="docs/screenshots/01-month-chinese-new-year.png" width="240" alt="简体中文月视图，春节前后可见节日与节气">
      </td>
      <td align="center" width="33%">
        <img src="docs/screenshots/02-festival-detail-chinese-new-year.png" width="240" alt="春节节日详情，含图片与介绍">
      </td>
      <td align="center" width="33%">
        <img src="docs/screenshots/03-year-view-vietnamese.png" width="240" alt="越南语年视图，并列显示汉喃字">
      </td>
    </tr>
  </table>
</p>

<sub>春节详情中的节日图片：[佛山桩狮](https://commons.wikimedia.org/wiki/File:Lion_dance_in_Foshang.jpg)，作者 David Chen（[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)）· Wikimedia Commons。</sub>

## 亮点

- 📅 **传统月份优先** — 大号显示农历日，公历日期在下方；周视图与年视图同一思路。
- 🌏 **四种历法体系** — 中华（UTC+8）、越南（UTC+7）、韩国（UTC+9）、日本旧历（UTC+9），并附历史历法说明。
- 🌿 **二十四节气 · 数伏、数九** — 格线上的季节标记；节日与节气可打开详情。
- 🏮 **节日图片与介绍** — 各体系自带传统节日；可选扩展包：大乘佛教、道教，以及六套华夏地方民俗、三套中国少数民族历注。
- 🔁 **按农历重复的事件** — 每年 / 每月按农历重复，可设结束重复；可加入系统日历或导出 `.ics`。
- 💾 **本机优先** — Dexie 本地存储；备份 / 恢复 JSON；档案导出彩色 Markdown 与打印 / 存为 PDF。
- 🎨 **背景与外观主题** — 跟随系统 / 浅色 / 深色，以及预设与上传的日历背景。
- ㊙ **并列传统汉字 / 汉喃字** — 显示语言为英语、韩语或越南语时可开启。
- 📱 **离线安卓应用** — Capacitor 打包的 APK，含本地提醒与主屏小组件（今日农历月日）。
- 🆓 **免费开源**（Apache-2.0）。

## 功能

- 以传统历法为主视图（默认月视图），每个农历日下方标注公历；另有周视图（时间轴 / 列表）与年视图
- 四种历法体系，顺序为：**中华（UTC+8）**、**越南（UTC+7）**、**韩国（UTC+9）**、**日本旧历（UTC+9）**
- 中华、越南、韩国体系提供历史历法说明（设置 → 历史历法说明）
- 二十四节气；数伏、数九（中华 / 越南 / 韩国默认开启，日本旧历默认关闭）
- 可选日本六曜（日本旧历默认开启）
- 各体系基础传统节日带图片与多语言介绍
- 可选扩展包（默认关闭）：大乘佛教、道教；华夏地方民俗 — 潮汕、闽南·台湾、客家、广府、闽东、吴越；中国少数民族 — 中南、西南、北方
- 用户事件按农历年 / 月 / 日存储（含闰月）；重复：不重复 / 每年按农历 / 每月按农历；结束重复：永不 / 几次后 / 于日期
- 新建事件可加入系统日历（网页为一键 `.ics` 交接；安卓写入本机日历）— 不是日历订阅；网页无推送
- 设置中可**导出 .ics（十年）**；**备份 JSON** / **恢复 JSON**；档案导出支持彩色 Markdown 与打印 / 存为 PDF
- 外观主题：跟随系统 / 浅色 / 深色；日历背景：无、预设或上传，可调遮罩与模糊
- 英语、韩语、越南语界面可并列显示传统汉字 / 汉喃字（越南语使用 NomNaTong 子集字体）
- 本机优先的 Dexie（IndexedDB）— 事件、设置与上传背景保存在本机
- 离线安卓应用（`io.github.leegeonjin.eastasiancalendar`）：本地通知提醒、主屏小组件显示今日农历月日、分享 / 打印辅助

## 语言

| 语言代码 | 名称 |
|--------|------|
| zh-CN | 农历宝 |
| zh-TW | 農曆寶 |
| vi | Lịch Âm Bảo |
| ko | 음력달력 |
| ja | 旧暦こよみ |
| en | Chinese Calendar |

## 快速开始

```bash
npm install
npm run dev      # http://localhost:3000
npm test
npm run build
```

### 静态导出（Capacitor / 离线）

默认 `npm run build` 保留服务端运行时，以便 `/api/calendar-import` 能向 iOS Safari 交接一次性 `.ics`。若要得到 Capacitor 安卓壳使用的纯静态导出：

```bash
npm run build:static
```

该命令设置 `STATIC_EXPORT=1`（`output: "export"`），并临时排除 API 路由。安卓应用将 `out/` 打进 APK，可离线使用。在安卓上，提醒为本地通知；加入系统日历则写入手机本地日历（不经过服务器）。节日图片与节日 JSON 分别位于 `public/festivals` / `src/data/festivals`，仅从这些路径读取。

### 安卓（Capacitor）

```bash
# Capacitor CLI 9 需要 Node.js 24+。另需：Android SDK（API 37）+ JDK 21。
npm run build:static
npx cap sync android
cd android && ./gradlew assembleDebug
```

应用编号：`io.github.leegeonjin.eastasiancalendar`。商店文案见 `fastlane/metadata/android/`。版本标签上的签名发布 APK：见 `docs/android-release-secrets.md`。

## 项目结构

- `src/app/` — App Router 页面、providers，以及 `/api/calendar-import`（一次性 `.ics` 交接）
- `src/components/` — 月 / 周 / 年视图、设置、详情表单、档案导出、搜索、外壳
- `src/data/festivals/` — 节日 JSON 包（各体系基础包 + 扩展包）与包元数据
- `src/data/backgrounds.ts` — 日历背景预设
- `src/i18n/` — 语言与文案包（`zh-CN`、`zh-TW`、`vi`、`ko`、`ja`、`en`）
- `src/lib/calendar-engine/` — 历法体系、历史规则、节气 / 数伏·数九、汉喃显示
- `src/lib/db/` — Dexie 结构、设置、JSON 备份 / 恢复
- `src/lib/ics/` — `.ics` 导出与系统日历交接
- `src/lib/events/` — 农历重复与提醒辅助
- `src/lib/native/` — Capacitor 安卓（通知、小组件、本机日历、文件）
- `public/festivals/` — 节日与节气图片
- `public/backgrounds/` — 本地背景图
- `public/fonts/` — NomNaTong 汉喃子集
- `android/` — Capacitor 安卓工程
- `tests/` — Vitest 测试
- `scripts/` — 静态构建与字体脚本
- `docs/screenshots/` — README 产品截图
- `fastlane/metadata/android/` — 商店文案

技术栈：Next.js 15 · React 19 · TypeScript 5 · Tailwind CSS v4 · Dexie · Zod · Vitest · `@nhatnguyet/am-lich`

## 部署（Vercel）

请部署默认的 Next.js 构建（不要用 `build:static`），以便 iOS Safari 仍可使用 `/api/calendar-import` 做一次性日历导入。无需必填环境变量——网页端数据保存在浏览器本机。

将 Vercel 项目指向本仓库，使用框架默认设置（`npm run build`）。在线演示：https://east-asian-calendar.vercel.app

## 许可证

Apache-2.0
