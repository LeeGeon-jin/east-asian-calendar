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

Default `npm run build` keeps the server runtime so `/api/calendar-import` can hand one-shot `.ics` files to iOS Safari. For a pure static export (e.g. future Capacitor Android packaging):

```bash
npm run build:static
```

That sets `STATIC_EXPORT=1` (`output: "export"`) and temporarily excludes the API route. Offline Android uses the local blob calendar handoff and does not need the GET route.

## License

Apache 2.0
