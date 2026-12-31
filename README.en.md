# East Asian Calendar

[简体中文](README.md) | [繁體中文](README.zh-TW.md) | [Tiếng Việt](README.vi.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | **English**

**Traditional and Gregorian dates side by side, so festivals, birthdays and anniversaries never need converting again.**

👉 **Try it now: <https://east-asian-calendar.vercel.app>** — free, open source, no ads, no sign-up. Opens right in your phone or computer browser. On Android, you can also download the APK from the [latest GitHub release](https://github.com/LeeGeon-jin/east-asian-calendar/releases/latest) and use it without a connection.

East Asian Calendar puts the traditional date first. Each day shows the Gregorian date underneath, along with solar terms and traditional festivals. Tap a festival to see a photo and read where it comes from. Add a family birthday by its traditional date once, and it turns up on the right day every year. Everything you add stays on your device.

<p align="center">
  <table>
    <tr>
      <td align="center" width="33%">
        <img src="docs/screenshots/01-month-chinese-new-year.png" width="240" alt="Month view in Simplified Chinese: the first month of the 2027 traditional year, with Chinese New Year, the Lantern Festival and solar terms">
      </td>
      <td align="center" width="33%">
        <img src="docs/screenshots/02-festival-detail-chinese-new-year.png" width="240" alt="Chinese New Year details with a lion dance photo and introduction">
      </td>
      <td align="center" width="33%">
        <img src="docs/screenshots/03-year-view-vietnamese.png" width="240" alt="Year view in Vietnamese: the months of 2027 with Hán-Nôm characters alongside">
      </td>
    </tr>
  </table>
</p>

<sub>Photo in the Chinese New Year details: [Lion dance in Foshan](https://commons.wikimedia.org/wiki/File:Lion_dance_in_Foshang.jpg) by David Chen, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), via Wikimedia Commons.</sub>

## Highlights

- 📅 **Traditional date first** — shown large, with the Gregorian date right below.
- 🌏 **Four calendars to choose from** — Chinese, Vietnamese, Korean and Japanese old calendar, each calculated in its own local time.
- 🌿 **Follow the seasons** — the Twenty-Four Solar Terms, Sanfu and Shujiu are marked on the calendar.
- 🏮 **The story behind each festival** — tap to read its origins and customs, most with a photo.
- 🔁 **Add it once, see it every year** — birthdays and anniversaries repeat on their traditional date, yearly or monthly.
- 🔤 **Characters side by side** — show traditional Chinese characters or Hán-Nôm in the Vietnamese, Korean and English interfaces.
- 💾 **Your data stays yours** — no sign-up; everything is kept on your device and can be backed up at any time.
- 📱 **Works offline on Android** — timely reminders and a home-screen widget with today’s traditional date.
- 🆓 **Free and open source** — no ads, no tracking.

## Features

### Browse

- Month, week and year views; month and week views show Gregorian dates, and the year view lays out all the traditional months at once
- Four calendars: Chinese (UTC+8), Vietnamese (UTC+7), Korean (UTC+9) and Japanese old calendar (UTC+9)
- For some past years, Chinese, Vietnamese and Korean dates are corrected to match the almanac issued at the time; Settings explains how
- Solar terms, Sanfu & Shujiu and Japanese Rokuyo can each be turned on or off

### Festivals

- Every calendar comes with its traditional festivals, introduced in six languages
- Turn on more when you want them: Mahayana Buddhism and Taoist; regional folk festivals from Chaoshan, Minnan · Taiwan, Hakka, Guangfu, Min Dong and Wu-Yue; ethnic-minority festivals from Central-South, Southwest and North China

### Events

- Add events by traditional date, leap months included; repeat yearly or monthly, and end after a number of times or on a chosen day
- Copy a new event into your device’s own calendar as you create it
- Reminders on Android, by default at 9:00 on the day for all-day events

### Your data

- Back up and restore everything as one file
- Export the next ten years of events as an `.ics` file
- Save any period as colored Markdown, print it, or save it as PDF

### Appearance

- Light, dark or system theme; use a built-in calendar background or your own photo

## Languages

| Language | App name |
| --- | --- |
| Simplified Chinese | 农历宝 |
| Traditional Chinese | 農曆寶 |
| Vietnamese | Lịch Âm Bảo |
| Korean | 음력보감 |
| Japanese | 旧暦宝典 |
| English | East Asian Calendar |

## Quick start

```bash
npm install
npm run dev      # http://localhost:3000
npm test
npm run build
```

### Static export

The Android app uses a fully static build. This command writes it to `out/`:

```bash
npm run build:static
```

The build moves `/api/calendar-import` aside and restores it afterwards. iOS Safari uses that route to pass events to the system calendar, so it is only included in the default `npm run build`.

### Android build

Requires Node.js 24 or later, JDK 21 and the Android SDK (API 37).

```bash
npm run build:static
npx cap sync android
cd android && ./gradlew assembleDebug
```

The application ID is `io.github.leegeonjin.eastasiancalendar`. Pushing a version tag builds a signed APK automatically; see `docs/android-release-secrets.md` for setup.

## Project layout

- `src/app/` — page entry, app-wide providers and `/api/calendar-import`
- `src/components/` — month, week and year views, settings, search and event forms
- `src/data/festivals/` — festivals for each calendar, plus the optional packs
- `src/data/backgrounds.ts` — built-in calendar backgrounds
- `src/i18n/` — interface text in six languages
- `src/lib/calendar-engine/` — date conversion, historical corrections, solar terms, Sanfu & Shujiu, Hán-Nôm
- `src/lib/db/` — on-device database (Dexie), settings, backup and restore
- `src/lib/events/` — traditional repeat rules and reminder times
- `src/lib/ics/` — `.ics` export and adding events to the system calendar
- `src/lib/export/` — Markdown export
- `src/lib/native/` — Android features (Capacitor): notifications, widget, device calendar, files
- `public/festivals/` — festival and solar-term photos
- `public/backgrounds/` — background images
- `public/fonts/` — Hán-Nôm font
- `android/` — Android project
- `tests/` — automated tests
- `scripts/` — static build and font scripts
- `fastlane/metadata/android/` — store listing text

Built with Next.js 15 · React 19 · TypeScript 5 · Tailwind CSS v4 · Dexie · Zod · Vitest · `@nhatnguyet/am-lich`

## Deployment (Vercel)

Import this repository into Vercel and keep the defaults (`npm run build`); no environment variables are needed. Do not switch to `build:static`, or iOS Safari will no longer be able to add events to the system calendar.

## License

Apache-2.0
