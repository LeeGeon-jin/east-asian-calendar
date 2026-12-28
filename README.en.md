# Chinese Calendar

[简体中文](README.md) | [繁體中文](README.zh-TW.md) | [Tiếng Việt](README.vi.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | **English**

**The traditional East Asian calendar, front and center — Gregorian dates stay quietly underneath.**

👉 **Try it now: https://east-asian-calendar.vercel.app** — free, open source, no sign-up, no ads. Works in mobile and desktop browsers. Prefer offline on Android? Download the APK from the [latest GitHub release](https://github.com/LeeGeon-jin/east-asian-calendar/releases/latest).

Chinese Calendar is a mobile-first web app for the Chinese Traditional Calendar and its East Asian cousins. Browse by traditional month, keep solar terms and festivals in view, open a festival sheet with a photo and short introduction, and add events that repeat on traditional dates. Your data stays on the device — no account, no cloud login.

<p align="center">
  <table>
    <tr>
      <td align="center" width="33%">
        <img src="docs/screenshots/01-month-chinese-new-year.png" width="240" alt="Month view in Simplified Chinese around Chinese New Year, with festivals and solar terms">
      </td>
      <td align="center" width="33%">
        <img src="docs/screenshots/02-festival-detail-chinese-new-year.png" width="240" alt="Chinese New Year festival detail sheet with photo and introduction">
      </td>
      <td align="center" width="33%">
        <img src="docs/screenshots/03-year-view-vietnamese.png" width="240" alt="Vietnamese year view with Hán-Nôm characters side by side">
      </td>
    </tr>
  </table>
</p>

<sub>Festival photo in the Chinese New Year detail sheet: [Lion dance in Foshan](https://commons.wikimedia.org/wiki/File:Lion_dance_in_Foshang.jpg) by David Chen ([CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)) · Wikimedia Commons.</sub>

## Highlights

- 📅 **Traditional month first** — large traditional days, Gregorian dates underneath; week and year views follow the same idea.
- 🌏 **Four calendar systems** — Chinese (UTC+8), Vietnamese (UTC+7), Korean (UTC+9), Japanese old calendar (UTC+9), with historical calendar rules where they matter.
- 🌿 **Twenty-Four Solar Terms + Sanfu & Shujiu** — seasonal markers on the grid, with detail sheets for festivals and solar terms.
- 🏮 **Festivals with photos & intros** — built-in traditional festivals; optional expansion packs for Mahayana Buddhism, Taoist, six Chinese regional folk packs, and three Chinese ethnic-minority packs.
- 🔁 **Events on traditional dates** — yearly or monthly traditional repeat, with end-repeat options; add to the system calendar or export `.ics`.
- 💾 **Local-first** — Dexie on-device storage; JSON backup/restore; archive Markdown / PDF export.
- 🎨 **Backgrounds & themes** — light / dark / system, plus preset and uploaded calendar backdrops.
- ㊙ **Side-by-side traditional characters / Hán-Nôm** — when the UI language is English, Korean, or Vietnamese.
- 📱 **Offline Android app** — Capacitor APK with local reminders and a home-screen widget for today’s traditional date.
- 🆓 **Free and open source** (Apache-2.0).

## Features

- Traditional calendar as the main view (month by default), with Gregorian day labels below each traditional day; week (timeline / list) and year views
- Four systems, in this order: **Chinese (UTC+8)**, **Vietnamese (UTC+7)**, **Korean (UTC+9)**, **Japanese old calendar (UTC+9)**
- Historical calendar rules for Chinese, Vietnamese, and Korean systems (Settings → Historical calendar rules)
- Twenty-Four Solar Terms; Sanfu & Shujiu seasonal markers (on by default for Chinese / Vietnamese / Korean; off for Japanese)
- Optional Japanese Rokuyo day labels (on by default for the Japanese old calendar)
- Traditional festivals with photos and multilingual introductions for each system’s base pack
- Optional expansion packs (off by default): Mahayana Buddhism, Taoist; Chinese Regional Folk — Chaoshan, Minnan · Taiwan, Hakka, Guangfu, Min Dong, Wu-Yue; Chinese Ethnic Minorities — Central-South China, Southwest China, North China
- User events stored as traditional year / month / day (including leap months); repeat never / every traditional year / every traditional month; end repeat never / after N / on a traditional date
- Add a new event to the system calendar (one-shot `.ics` handoff on the web; device calendar write on Android) — not a calendar subscription; no web push
- Bulk **Export .ics (10 years)** from Settings; JSON **Backup** / **Restore**; archive sheet for colored Markdown and Print / Save as PDF
- Themes: system / light / dark; calendar backgrounds: none, presets, or upload, with overlay and blur
- Side-by-side traditional Hanzi / Hán-Nôm for English, Korean, and Vietnamese UIs (Vietnamese uses a NomNaTong subset font)
- Local-first Dexie (IndexedDB) — events, settings, and uploaded backgrounds stay on this device
- Offline Android app (`io.github.leegeonjin.eastasiancalendar`): local notification reminders, home-screen widget for today’s traditional month and day, share/print helpers

## Languages

| Locale | Name |
|--------|------|
| zh-CN | 农历宝 |
| zh-TW | 農曆寶 |
| vi | Lịch Âm Bảo |
| ko | 음력달력 |
| ja | 旧暦こよみ |
| en | Chinese Calendar |

## Quick start

```bash
npm install
npm run dev      # http://localhost:3000
npm test
npm run build
```

### Static export (Capacitor / offline)

Default `npm run build` keeps the server runtime so `/api/calendar-import` can hand one-shot `.ics` files to iOS Safari. For a pure static export used by the Capacitor Android shell:

```bash
npm run build:static
```

That sets `STATIC_EXPORT=1` (`output: "export"`) and temporarily excludes the API route. The Android app packages `out/` into the APK and works offline. On Android, reminders are local notifications, and adding an event to the system calendar writes to a local calendar on the phone (no server). Festival images and festival JSON stay under `public/festivals` / `src/data/festivals` and are read from those paths only.

### Android (Capacitor)

```bash
# Capacitor CLI 9 needs Node.js 24+. Also: Android SDK (API 37) + JDK 21.
npm run build:static
npx cap sync android
cd android && ./gradlew assembleDebug
```

Application id: `io.github.leegeonjin.eastasiancalendar`. Store listing copy lives under `fastlane/metadata/android/`. Signed release APKs on version tags: see `docs/android-release-secrets.md`.

## Project layout

- `src/app/` — App Router page, providers, and `/api/calendar-import` (one-shot `.ics` handoff)
- `src/components/` — month / week / year views, settings, sheets, archive, search, chrome
- `src/data/festivals/` — festival JSON packs (base systems + expansion packs) and pack metadata
- `src/data/backgrounds.ts` — calendar backdrop presets
- `src/i18n/` — locales and message packs (`zh-CN`, `zh-TW`, `vi`, `ko`, `ja`, `en`)
- `src/lib/calendar-engine/` — systems, historical rules, solar terms / Sanfu·Shujiu, Hán-Nôm display
- `src/lib/db/` — Dexie schema, settings, JSON backup/restore
- `src/lib/ics/` — `.ics` export and system-calendar handoff
- `src/lib/events/` — traditional repeat and reminder helpers
- `src/lib/native/` — Capacitor Android (notifications, widget, device calendar, files)
- `public/festivals/` — festival and solar-term photos
- `public/backgrounds/` — local backdrop images
- `public/fonts/` — NomNaTong Hán-Nôm subset
- `android/` — Capacitor Android project
- `tests/` — Vitest suite
- `scripts/` — static build and font helpers
- `docs/screenshots/` — README product shots
- `fastlane/metadata/android/` — store listing copy

Stack: Next.js 15 · React 19 · TypeScript 5 · Tailwind CSS v4 · Dexie · Zod · Vitest · `@nhatnguyet/am-lich`

## Deployment (Vercel)

Deploy the default Next.js build (not `build:static`) so `/api/calendar-import` remains available for iOS Safari’s one-shot calendar import. No required environment variables — the web app is local-first in the browser.

Point the Vercel project at this repository and use the framework defaults (`npm run build`). The live demo: https://east-asian-calendar.vercel.app

## License

Apache-2.0
