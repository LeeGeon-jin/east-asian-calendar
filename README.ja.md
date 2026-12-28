# 旧暦こよみ

[简体中文](README.md) | [繁體中文](README.zh-TW.md) | [Tiếng Việt](README.vi.md) | [한국어](README.ko.md) | **日本語** | [English](README.en.md)

**旧暦と新暦をひと目で。旧暦の誕生日も、命日も、節句も、もう数え直す必要はありません。**

👉 **今すぐ使ってみる：<https://east-asian-calendar.vercel.app>** — 無料で広告はなく、登録も要りません。携帯電話でも大きな画面でも、開くだけですぐに使えます。Android をお使いなら、[GitHub の最新版](https://github.com/LeeGeon-jin/east-asian-calendar/releases/latest)から APK を入手すると、通信のない場所でも使えます。

旧暦こよみは、旧暦を中心に見る暦です。旧暦の日付のすぐ下に新暦の日付が並び、二十四節気や伝統の祝祭日もその日の欄に出ます。祝祭日を選べば、写真とともに由来や風習を読めます。家族の旧暦の誕生日は、一度書いておけば毎年正しい日に現れます。記録はすべて、お使いの端末の中だけに保存されます。

<p align="center">
  <table>
    <tr>
      <td align="center" width="33%">
        <img src="docs/screenshots/01-month-chinese-new-year.png" width="240" alt="月表示：丁未年の正月。春節、元宵節、節気が並ぶ">
      </td>
      <td align="center" width="33%">
        <img src="docs/screenshots/02-festival-detail-chinese-new-year.png" width="240" alt="春節の詳細：獅子舞の写真と祝祭日の紹介">
      </td>
      <td align="center" width="33%">
        <img src="docs/screenshots/03-year-view-vietnamese.png" width="240" alt="越南語の年表示：丁未年の各月と、併記された漢字・喃字">
      </td>
    </tr>
  </table>
</p>

<sub>春節の詳細に使った写真：[仏山の獅子舞](https://commons.wikimedia.org/wiki/File:Lion_dance_in_Foshang.jpg)、撮影 David Chen、[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)、出典 Wikimedia Commons。</sub>

## 見どころ

- 📅 **旧暦を大きく、新暦はすぐ下に** — 二つの日付をひと目で見比べられます。
- 🌏 **四つの暦法** — 中国、越南、韓国、日本旧暦から選べ、それぞれ現地の時刻で計算します。
- 🌿 **季節の節目を逃さない** — 二十四節気、三伏・数九を暦の上で確かめられます。
- 🏮 **祝祭日の物語も** — 選ぶと由来や風習が読め、多くには写真も付いています。
- 🔁 **一度書けば、毎年その日に** — 誕生日、命日、記念日を旧暦の日付で毎年または毎月くり返せます。
- 🔤 **漢字を並べて表示** — 越南語、韓国語、英語の画面では、伝統漢字や喃字を併記できます。
- 💾 **記録は手もとに** — 登録は不要。記録は端末の中だけに保存され、いつでも控えを取れます。
- 📱 **Android 版は通信なしで使える** — 時刻どおりにお知らせし、待ち受け画面に今日の旧暦の月日を小さく表示します。
- 🆓 **無料で、すべて公開** — 広告も追跡もなく、作りもすべて公開しています。

## 機能

### 暦を見る

- 月・週・年ごとに眺められます。月と週の表示には新暦の日付が添えられ、年の表示では一年分の旧暦の月を見渡せます
- 中国（UTC+8）、越南（UTC+7）、韓国（UTC+9）、日本旧暦（UTC+9）の四つの暦法
- 中国・越南・韓国の暦法では、過去の一部の年を、当時実際に公布された暦に合わせて補正しています。詳しい説明は設定にあります
- 二十四節気、三伏・数九、六曜は、それぞれ表示を切り替えられます

### 祝祭日

- どの暦法にも伝統の祝祭日が入っていて、紹介は六つの言語で読めます
- 必要に応じて追加できます：大乗仏教、道教、潮汕・閩南・台湾・客家・広府・閩東・呉越の地方民俗、中国の中南・西南・北方の少数民族の祝祭日

### 予定

- 旧暦の日付で予定を書けます。閏月にも対応し、毎年または毎月くり返し、回数や終わりの日も決められます
- 新しい予定は、端末の暦にも一緒に入れられます
- Android 版は時刻どおりにお知らせします。終日の予定は当日の朝 9:00 が初めの設定です

### 記録の保管

- すべての内容を一つの控えにまとめ、いつでも元に戻せます
- この先十年分の予定を `.ics` で書き出せます
- 期間を選んで、色付きの Markdown で保存、印刷、PDF での保存ができます

### 見た目

- 明るい画面、暗い画面、端末の設定に合わせる表示から選べます。暦の背景は、用意された絵や自分の写真に替えられます

## 言語

| 言語 | 名前 |
| --- | --- |
| 中国語（簡体字） | 农历宝 |
| 中国語（繁体字） | 農曆寶 |
| 越南語 | Lịch Âm Bảo |
| 韓国語 | 음력달력 |
| 日本語 | 旧暦こよみ |
| 英語 | Chinese Calendar |

## はじめかた

```bash
npm install
npm run dev      # http://localhost:3000
npm test
npm run build
```

### 静的な書き出し

Android 版は静的な書き出しを使います。次の命令で `out/` に作られます。

```bash
npm run build:static
```

実行中は `/api/calendar-import` を一時的に外し、終わると元に戻します。これは iOS Safari から端末の暦へ予定を渡すための窓口で、通常の `npm run build` にだけ含まれます。

### Android 版の作成

Node.js 24 以降、JDK 21、Android SDK（API 37）が必要です。

```bash
npm run build:static
npx cap sync android
cd android && ./gradlew assembleDebug
```

識別名は `io.github.leegeonjin.eastasiancalendar` です。`v0.1.0` のような版番号を付けて GitHub に送ると、署名済みの APK が自動で作られます。準備の方法は `docs/android-release-secrets.md` にあります。

## 構成

- `src/app/` — 最初の画面、全体で共有する状態、`/api/calendar-import`
- `src/components/` — 月・週・年の表示、設定、検索、予定の入力画面
- `src/data/festivals/` — 暦法ごとの祝祭日と追加の祝祭日
- `src/data/backgrounds.ts` — 用意された暦の背景
- `src/i18n/` — 六つの言語の画面の文言
- `src/lib/calendar-engine/` — 日付の換算、過去の暦法の補正、節気、三伏・数九、漢字の併記
- `src/lib/db/` — 端末内の保存（Dexie）、設定、控えの保存と復元
- `src/lib/events/` — 旧暦でのくり返しとお知らせの時刻
- `src/lib/ics/` — `.ics` の書き出しと、端末の暦への受け渡し
- `src/lib/export/` — Markdown の書き出し
- `src/lib/native/` — Android 専用の機能（Capacitor）：お知らせ、待ち受け画面の表示、端末の暦、文書の保存
- `public/festivals/` — 祝祭日と節気の写真
- `public/backgrounds/` — 背景の絵
- `public/fonts/` — 喃字の書体
- `android/` — Android 版の一式
- `tests/` — 自動検証
- `scripts/` — 静的な書き出しと書体の作成に使う道具
- `fastlane/metadata/android/` — 配信元に載せる紹介文

使用技術：Next.js 15 · React 19 · TypeScript 5 · Tailwind CSS v4 · Dexie · Zod · Vitest · `@nhatnguyet/am-lich`

## 公開の手順（Vercel）

Vercel でこの GitHub の内容を取り込み、初めの設定（`npm run build`）のまま公開できます。環境変数の設定は要りません。`build:static` に変えると、iOS Safari から端末の暦へ予定を入れられなくなるのでご注意ください。

## 利用許諾

Apache-2.0
