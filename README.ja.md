# 旧暦こよみ

[简体中文](README.md) | [繁體中文](README.zh-TW.md) | [Tiếng Việt](README.vi.md) | [한국어](README.ko.md) | **日本語** | [English](README.en.md)

**東亜の伝統暦を前面に。新暦の日付はその下に静かに並びます。**

👉 **いますぐ試す：https://east-asian-calendar.vercel.app** — 無料・公開の原典・登録不要・広告なし。携帯と卓上の閲覧器で使えます。Android で回線なしに使いたい場合は、[GitHub の最新公開](https://github.com/LeeGeon-jin/east-asian-calendar/releases/latest)から APK を受け取ってください。

旧暦こよみは、中国の伝統暦と同源の東亜暦向けに、携帯を先に据えた閲覧器上の作品です。旧暦の月で眺め、節気と祭日を格子上で確かめ、祭日の紙面で写真と紹介を読み、旧暦の日付で繰り返す予定を置けます。記録は端末にだけ残ります — 口座なし、雲への入り込みなし。

<p align="center">
  <table>
    <tr>
      <td align="center" width="33%">
        <img src="docs/screenshots/01-month-chinese-new-year.png" width="240" alt="中国語簡体字の月表示。春節前後に祭日と節気">
      </td>
      <td align="center" width="33%">
        <img src="docs/screenshots/02-festival-detail-chinese-new-year.png" width="240" alt="春節の詳細。写真と紹介付き">
      </td>
      <td align="center" width="33%">
        <img src="docs/screenshots/03-year-view-vietnamese.png" width="240" alt="越南語の年表示。漢字・喃字の併記">
      </td>
    </tr>
  </table>
</p>

<sub>春節の詳細にある祭日の写真：[仏山の獅子舞](https://commons.wikimedia.org/wiki/File:Lion_dance_in_Foshang.jpg)、David Chen（[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)）· Wikimedia Commons。</sub>

## 見どころ

- 📅 **旧暦の月が先** — 大きな旧暦の日、下に新暦。週・年の見方も同じ骨組みです。
- 🌏 **四つの暦法** — 中国（UTC+8）、越南（UTC+7）、韓国（UTC+9）、日本旧暦（UTC+9）。過去の暦法の説明付き。
- 🌿 **二十四節気 · 三伏・数九** — 格子上の季節の印。祭日・節気の詳細を開けます。
- 🏮 **祭日の写真と紹介** — 各暦法の伝統祭日。任意の拡充：大乗仏教、道教、華夏地方民俗六種、中国少数民族三種。
- 🔁 **旧暦の日付で繰り返す予定** — 旧暦で毎年／毎月、繰り返し終了あり。端末の暦に入れる、または `.ics` 書き出し。
- 💾 **端末を先に** — Dexie による端末内の保管。控え保存／控えの復元（JSON）。記録の書き出しで色付き Markdown、印刷／PDF 保存。
- 🎨 **背景と配色** — 端末既定／明るい画面／暗い画面。定番の背景と選んだ写真。
- ㊙ **伝統漢字の併記** — 表示言語が英語・韓国語・越南語のとき。
- 📱 **回線なしの Android 作品** — Capacitor の APK。端末の知らせと、今日の旧暦の月・日を示す最初の画面の小さな暦。
- 🆓 **無料で公開の原典**（Apache-2.0）。

## 働き

- 伝統暦が主な見方（既定は月）。各旧暦日の下に新暦。週（時間表／一覧）と年の見方もあり
- 四つの暦法、この順：**中国（UTC+8）**、**越南（UTC+7）**、**韓国（UTC+9）**、**日本旧暦（UTC+9）**
- 中国・越南・韓国の過去の暦法の説明（設定 → 過去の暦法の説明）
- 二十四節気。三伏・数九（中国／越南／韓国は既定で表示、日本旧暦は既定で非表示）
- 任意の六曜（日本旧暦は既定で表示）
- 各暦法の基礎の伝統祭日に写真と多言語の紹介
- 任意の拡充（既定は非表示）：大乗仏教、道教；華夏地方民俗 — 潮汕、閩南・台湾、客家、広府、閩東、呉越；中国少数民族 — 中南、西南、北方
- 自分の予定は旧暦の年／月／日（閏月を含む）で保存。繰り返し：なし／旧暦で毎年／旧暦で毎月。繰り返し終了：なし／回数を指定／日付指定
- 新規予定を**端末の暦に入れる**（閲覧器では一度きりの `.ics` 渡し、Android では端末の暦へ書き込み）— 暦の購読ではない。閲覧器からの押し知らせなし
- 設定で **.ics 書き出し（10年）**、**控え保存（JSON）**／**控えの復元（JSON）**。記録の書き出しで色付き Markdown、印刷／PDF 保存
- 配色：端末既定／明るい画面／暗い画面。暦の背景：なし、定番、写真を選ぶ。重ねの濃さとぼかしを調整
- 英語・韓国語・越南語の画面で伝統漢字を併記（越南語は NomNaTong 書体の一部を使用）
- 端末を先にする Dexie（IndexedDB）— 予定・設定・選んだ背景はこの端末にのみ
- 回線なしの Android 作品（`io.github.leegeonjin.eastasiancalendar`）：端末の知らせ、今日の旧暦の月・日の小さな暦、共有／印刷の助け

## 言語

| 符号 | 名称 |
|--------|------|
| zh-CN | 农历宝 |
| zh-TW | 農曆寶 |
| vi | Lịch Âm Bảo |
| ko | 음력달력 |
| ja | 旧暦こよみ |
| en | Chinese Calendar |

## はじめの手順

```bash
npm install
npm run dev      # http://localhost:3000
npm test
npm run build
```

### 静的な書き出し（Capacitor／回線なし）

既定の `npm run build` は後段の実行を残し、`/api/calendar-import` が iOS Safari へ一度きりの `.ics` を渡せるようにします。Capacitor の Android 外殻向けの純静的な書き出しは：

```bash
npm run build:static
```

これは `STATIC_EXPORT=1`（`output: "export"`）を立て、API の道を一時的に外します。Android 作品は `out/` を APK に包み、回線なしで動きます。Android では知らせは端末の知らせであり、端末の暦に入れると電話の暦へ書きます（中継の機械なし）。祭日の画像と祭日 JSON は `public/festivals`／`src/data/festivals` に置き、その道からのみ読みます。

### Android（Capacitor）

```bash
# Capacitor CLI 9 には Node.js 24+ が要ります。あわせて：Android SDK（API 37）+ JDK 21。
npm run build:static
npx cap sync android
cd android && ./gradlew assembleDebug
```

作品の符号：`io.github.leegeonjin.eastasiancalendar`。店頭の文は `fastlane/metadata/android/` にあります。版の印の署名付き公開 APK は `docs/android-release-secrets.md` を見てください。

## 構成

- `src/app/` — App Router の頁、providers、`/api/calendar-import`（一度きりの `.ics` 渡し）
- `src/components/` — 月／週／年の見方、設定、詳細の紙面、記録保管、検索、外枠
- `src/data/festivals/` — 祭日 JSON の束（各暦法の基礎＋拡充）と束の説明
- `src/data/backgrounds.ts` — 暦の定番の背景
- `src/i18n/` — 言語と文の束（`zh-CN`、`zh-TW`、`vi`、`ko`、`ja`、`en`）
- `src/lib/calendar-engine/` — 暦法、過去の定め、節気／三伏・数九、漢字の示し方
- `src/lib/db/` — Dexie の骨組み、設定、JSON の控え保存／復元
- `src/lib/ics/` — `.ics` 書き出しと端末の暦への渡し
- `src/lib/events/` — 旧暦の繰り返しと知らせ
- `src/lib/native/` — Capacitor Android（知らせ、小さな暦、端末の暦、文書）
- `public/festivals/` — 祭日・節気の写真
- `public/backgrounds/` — 端末内の背景画
- `public/fonts/` — NomNaTong 喃字書体の一部
- `android/` — Capacitor Android の工事
- `tests/` — Vitest の検証
- `scripts/` — 静的な組み立てと書体の助け
- `docs/screenshots/` — README 用の製品の写し
- `fastlane/metadata/android/` — 店頭の文

技術の束：Next.js 15 · React 19 · TypeScript 5 · Tailwind CSS v4 · Dexie · Zod · Vitest · `@nhatnguyet/am-lich`

## 置き方（Vercel）

既定の Next.js 組み立て（`build:static` ではない）を置き、`/api/calendar-import` が iOS Safari の一度きりの暦入れに残るようにしてください。必須の環境の変数はありません — 閲覧器上の作品は端末を先にします。

Vercel の事業をこの倉に向け、枠の既定（`npm run build`）を使ってください。生きた試し場：https://east-asian-calendar.vercel.app

## 利用許諾

Apache-2.0
