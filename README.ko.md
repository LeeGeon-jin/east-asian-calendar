# 음력보감

[简体中文](README.md) | [繁體中文](README.zh-TW.md) | [Tiếng Việt](README.vi.md) | **한국어** | [日本語](README.ja.md) | [English](README.en.md)

**음력과 양력을 나란히. 음력 생일도 제사도 명절도, 이제 날짜를 따로 헤아리지 마세요.**

👉 **바로 써 보기: <https://east-asian-calendar.vercel.app>** — 무료이고 광고가 없으며, 가입하지 않아도 됩니다. 휴대전화에서도 큰 화면에서도 주소만 열면 바로 쓸 수 있습니다. Android를 쓰신다면 [GitHub 최신 공개판](https://github.com/LeeGeon-jin/east-asian-calendar/releases/latest)에서 APK를 받아 통신이 끊긴 곳에서도 쓸 수 있습니다.

음력보감은 음력을 중심으로 보는 달력입니다. 음력 날짜 바로 아래에 양력 날짜가 있고, 절기와 전통 명절도 그날 자리에 함께 나옵니다. 명절을 누르면 사진과 함께 유래와 풍속을 읽을 수 있습니다. 가족의 음력 생일은 한 번만 적어 두면 해마다 제 날짜에 나타납니다. 모든 기록은 내 기기에만 저장됩니다.

<p align="center">
  <table>
    <tr>
      <td align="center" width="33%">
        <img src="docs/screenshots/01-month-chinese-new-year.png" width="240" alt="월 보기: 정미년 정월, 춘절과 원소절, 절기가 표시된 모습">
      </td>
      <td align="center" width="33%">
        <img src="docs/screenshots/02-festival-detail-chinese-new-year.png" width="240" alt="춘절 상세 화면: 사자춤 사진과 명절 소개">
      </td>
      <td align="center" width="33%">
        <img src="docs/screenshots/03-year-view-vietnamese.png" width="240" alt="월남어 연 보기: 정미년 열두 달과 나란히 표시된 한자·월남 옛 글자">
      </td>
    </tr>
  </table>
</p>

<sub>춘절 상세 화면의 사진: [불산의 사자춤](https://commons.wikimedia.org/wiki/File:Lion_dance_in_Foshang.jpg), 찍은 이 David Chen, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), 출처 Wikimedia Commons.</sub>

## 돋보이는 점

- 📅 **음력을 크게, 양력은 바로 아래에** — 두 날짜를 한눈에 견주어 볼 수 있습니다.
- 🌏 **네 가지 역법** — 중국, 월남, 한국, 일본 구력 가운데 골라 쓰며, 각 지역의 시각에 맞추어 계산합니다.
- 🌿 **철을 놓치지 않게** — 이십사절기와 삼복·수구를 달력에서 바로 볼 수 있습니다.
- 🏮 **명절마다 담긴 이야기** — 누르면 유래와 풍속이 나오고, 대부분 사진도 함께 실려 있습니다.
- 🔁 **한 번 적으면 해마다** — 생일, 제사, 기념일이 음력 날짜에 맞추어 해마다 또는 달마다 되풀이됩니다.
- 🔤 **한자와 나란히** — 월남어, 한국어, 영어 화면에서는 전통 한자나 월남 옛 글자(喃字)를 함께 볼 수 있습니다.
- 💾 **기록은 내 손안에** — 가입할 필요가 없고, 기록은 내 기기에만 저장되며 언제든 따로 보관할 수 있습니다.
- 📱 **Android에서는 통신 없이도** — 제때 알려 주고, 바탕 화면에 오늘의 음력 월일을 작게 보여 줍니다.
- 🆓 **무료, 모두 공개** — 광고도 추적도 없으며, 설계 내용을 모두 공개합니다.

## 기능

### 달력 보기

- 달, 주, 해 단위로 볼 수 있습니다. 월 보기와 주 보기에는 양력 날짜가 함께 나오고, 연 보기에서는 한 해의 음력 달을 한꺼번에 볼 수 있습니다
- 중국 (UTC+8), 월남 (UTC+7), 한국 (UTC+9), 일본 구력 (UTC+9)의 네 가지 역법
- 중국, 월남, 한국 역법의 일부 옛 해는 당시 실제로 반포된 역서에 맞추어 바로잡았으며, 자세한 설명은 설정에 있습니다
- 이십사절기, 삼복·수구, 일본 육요는 따로따로 켜고 끌 수 있습니다

### 명절

- 역법마다 전통 명절이 들어 있고, 여섯 가지 언어로 소개를 읽을 수 있습니다
- 원하면 더 켤 수 있습니다: 대승불교와 도교, 조산·민남·대만·객가·광부·민동·오월 지방의 민속, 중국 중남·서남·북방 소수민족의 명절

### 일정

- 음력 날짜로 일정을 적습니다. 윤달도 되고, 해마다 또는 달마다 되풀이하며, 횟수나 끝나는 날을 정할 수 있습니다
- 새 일정을 적을 때 기기 달력에도 함께 넣을 수 있습니다
- Android에서는 제때 알려 드립니다. 하루 종일 일정은 당일 아침 9:00이 기본입니다

### 기록 보관

- 모든 내용을 한 번에 보관하고 되돌릴 수 있습니다
- 앞으로 십 년 동안의 일정을 `.ics`로 내보냅니다
- 원하는 기간을 골라 색을 입힌 Markdown으로 저장하거나, 인쇄하거나, PDF로 저장합니다

### 화면 꾸미기

- 밝은 화면과 어두운 화면을 고르거나 기기 설정을 따르게 할 수 있고, 달력 배경은 준비된 그림이나 내 사진으로 바꿀 수 있습니다

## 언어

| 언어 | 이름 |
| --- | --- |
| 중국어 간체 | 农历宝 |
| 중국어 번체 | 農曆寶 |
| 월남어 | Lịch Âm Bảo |
| 한국어 | 음력보감 |
| 일본어 | 旧暦宝典 |
| 영어 | East Asian Calendar |

## 바로 시작하기

```bash
npm install
npm run dev      # http://localhost:3000
npm test
npm run build
```

### 정적 내보내기

Android용 음력보감은 정적 결과물을 씁니다. 아래 명령을 실행하면 `out/`에 만들어집니다.

```bash
npm run build:static
```

실행하는 동안 `/api/calendar-import`를 잠시 빼 두었다가 끝나면 되돌려 놓습니다. iOS Safari에서 일정을 기기 달력으로 넘길 때 쓰는 경로로, 기본 명령인 `npm run build`의 결과물에만 들어 있습니다.

### Android용 만들기

Node.js 24 이상, JDK 21, Android SDK (API 37)가 필요합니다.

```bash
npm run build:static
npx cap sync android
cd android && ./gradlew assembleDebug
```

고유 이름은 `io.github.leegeonjin.eastasiancalendar`입니다. `v0.1.0`처럼 판 번호를 붙여 GitHub에 올리면 서명된 APK가 자동으로 만들어집니다. 준비 방법은 `docs/android-release-secrets.md`에 있습니다.

## 저장소 구성

- `src/app/` — 첫 화면, 화면 전체가 함께 쓰는 상태, `/api/calendar-import`
- `src/components/` — 월·주·연 보기, 설정, 찾기, 일정 입력 화면
- `src/data/festivals/` — 역법별 명절과 추가 명절 묶음
- `src/data/backgrounds.ts` — 준비된 달력 배경
- `src/i18n/` — 여섯 언어의 화면 문구
- `src/lib/calendar-engine/` — 날짜 환산, 역사 역법 보정, 절기, 삼복·수구, 한자 표시
- `src/lib/db/` — 기기 안 저장소(Dexie), 설정, 자료 보관과 되돌리기
- `src/lib/events/` — 음력 반복 규칙과 알림 시각
- `src/lib/ics/` — `.ics` 내보내기와 기기 달력에 넣기
- `src/lib/export/` — Markdown 내보내기
- `src/lib/native/` — Android 전용 기능(Capacitor): 알림, 바탕 화면 표시, 기기 달력, 문서 저장
- `public/festivals/` — 명절과 절기 사진
- `public/backgrounds/` — 배경 그림
- `public/fonts/` — 월남 옛 글자(喃字) 글꼴
- `android/` — Android용 구성
- `tests/` — 자동 검사
- `scripts/` — 정적 결과물과 글꼴을 만드는 도구
- `fastlane/metadata/android/` — 상점 소개 글

쓰인 기술: Next.js 15 · React 19 · TypeScript 5 · Tailwind CSS v4 · Dexie · Zod · Vitest · `@nhatnguyet/am-lich`

## 배포 (Vercel)

Vercel에서 이 저장소를 불러와 기본 설정(`npm run build`) 그대로 배포하면 됩니다. 따로 정할 환경 변수는 없습니다. `build:static`으로 바꾸면 iOS Safari에서 일정을 기기 달력에 넣을 수 없으니 주의하세요.

## 이용 허락

Apache-2.0
