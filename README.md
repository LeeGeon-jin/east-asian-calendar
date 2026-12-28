# Chinese Calendar · 农历宝

East Asian traditional calendar Web App (Chinese / Korean / Vietnamese / Japanese old calendar).

Mobile-first phone web app. Free, open source (Apache 2.0). Deploy on Vercel.

## Localized names

| Locale | Name |
|--------|------|
| zh-CN | 农历宝 |
| zh-TW | 農曆寶 |
| en | Chinese Calendar |
| ja | 旧暦こよみ |
| ko | 음력달력 |
| vi | Lịch Âm Bảo |

> English copy never uses “Lunar” / “Lunar Calendar” / “Lunar New Year”. Prefer Chinese Traditional Calendar / Chinese New Year / East Asian New Year.

## Stack

Next.js 15 · React 19 · TypeScript 5 · Tailwind CSS v4 · Dexie · Zod · Vitest · `@nhatnguyet/am-lich`

## Develop

```bash
npm install
npm run dev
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

## License

Apache 2.0
