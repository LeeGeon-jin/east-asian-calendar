# 음력달력

[简体中文](README.md) | [繁體中文](README.zh-TW.md) | [Tiếng Việt](README.vi.md) | **한국어** | [日本語](README.ja.md) | [English](README.en.md)

**동아시아 전통력이 앞에 오고, 양력 날짜는 그 아래에 조용히 놓입니다.**

👉 **바로 써 보기: https://east-asian-calendar.vercel.app** — 무료, 공개 원본, 가입 없음, 광고 없음. 휴대전화·탁상 누리집에서 됩니다. Android에서 망 없이 쓰려면 [GitHub 최신 공표](https://github.com/LeeGeon-jin/east-asian-calendar/releases/latest)에서 APK를 받으십시오.

음력달력은 중국 전통력과 같은 뿌리의 동아시아 역법을 위한, 휴대전화를 앞세운 누리집 작품입니다. 음력 달로 훑고, 절기와 명절을 한눈에 보며, 명절 장에서 그림과 소개를 읽고, 음력 날짜로 되풀이되는 일정을 넣을 수 있습니다. 기록은 기기에만 남습니다 — 계정 없음, 구름 들임 없음.

<p align="center">
  <table>
    <tr>
      <td align="center" width="33%">
        <img src="docs/screenshots/01-month-chinese-new-year.png" width="240" alt="중국어 간체 월 보기, 설 무렵 명절과 절기">
      </td>
      <td align="center" width="33%">
        <img src="docs/screenshots/02-festival-detail-chinese-new-year.png" width="240" alt="중국 설날 상세, 사진과 소개">
      </td>
      <td align="center" width="33%">
        <img src="docs/screenshots/03-year-view-vietnamese.png" width="240" alt="월남어 연 보기, 한자 병기">
      </td>
    </tr>
  </table>
</p>

<sub>중국 설날 상세의 명절 그림: [불산 사자춤](https://commons.wikimedia.org/wiki/File:Lion_dance_in_Foshang.jpg), David Chen ([CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)) · Wikimedia Commons.</sub>

## 돋보이는 점

- 📅 **전통 월이 먼저** — 큰 음력 날짜, 아래는 양력; 주·연 보기도 같은 뼈대입니다.
- 🌏 **네 가지 역법 체계** — 중국 (UTC+8), 월남 (UTC+7), 한국 (UTC+9), 일본 구력 (UTC+9), 역사 역법 설명 포함.
- 🌿 **이십사절기 · 삼복·수구** — 격자 위 계절 표지; 명절·절기 상세를 열 수 있습니다.
- 🏮 **명절 그림과 소개** — 체계마다 기본 전통 명절; 선택 확장: 대승불교, 도교, 화하 지역 민속 여섯 묶음, 중국 소수민족 세 묶음.
- 🔁 **음력 날짜로 되풀이** — 음력 매년 / 매월 반복과 반복 종료; 기기 달력에 넣거나 `.ics`로 내보내기.
- 💾 **기기 우선** — Dexie 기기 보관; JSON 자료 보관 / 되돌리기; 기록 보관에서 색채 문서(Markdown)·인쇄 / PDF 저장.
- 🎨 **배경과 화면 색조** — 기기 기본값 / 밝은 화면 / 어두운 화면, 기본 그림·고른 사진 배경.
- ㊙ **전통 한자 병기** — 표시 언어가 영어·한국어·월남어일 때.
- 📱 **망 없는 Android 작품** — Capacitor APK, 기기 알림과 오늘 음력 월·일을 보이는 첫 화면의 작은 달력.
- 🆓 **무료 공개 원본** (Apache-2.0).

## 기능

- 전통력이 기본 보기(기본은 월); 각 음력일 아래 양력 표기; 주(시간표 / 목록)·연 보기
- 네 체계 순서: **중국 (UTC+8)**, **월남 (UTC+7)**, **한국 (UTC+9)**, **일본 구력 (UTC+9)**
- 중국·월남·한국 체계의 역사 역법 설명 (설정 → 역사 역법 설명)
- 이십사절기; 삼복·수구 (중국 / 월남 / 한국 기본 켜짐, 일본 구력 기본 꺼짐)
- 선택 일본 육요 (일본 구력 기본 켜짐)
- 체계별 기본 전통 명절에 그림과 여러 언어 소개
- 선택 확장(기본 꺼짐): 대승불교, 도교; 화하 지역 민속 — 조산, 민남·대만, 객가, 광부, 민동, 오월 지방; 중국 소수민족 — 중남, 서남, 북방
- 사용자 일정은 음력 해 / 달 / 날(윤달 포함)로 보관; 반복: 안 함 / 음력 매년 / 음력 매월; 반복 종료: 안 함 / 몇 번 후 / 날짜 지정
- 새 일정을 **기기 달력에 넣기** (누리집은 한 번 `.ics` 넘김; Android는 기기 달력에 씀) — 달력 구독이 아님; 누리집 밀어 알림 없음
- 설정에서 **.ics 내보내기 (십 년)**; **자료 보관 (.json)** / **자료 되돌리기 (.json)**; 기록 보관의 색채 문서(Markdown)·인쇄 / PDF 저장
- 화면 색조: 기기 기본값 / 밝은 화면 / 어두운 화면; 달력 배경: 없음, 기본 그림, 사진 고르기, 가림막·흐림 조절
- 영어·한국어·월남어 화면에서 전통 한자 병기 (월남어는 NomNaTong 글씨체의 일부를 씀)
- 기기 우선 Dexie(IndexedDB) — 일정·설정·고른 배경은 이 기기에만
- 망 없는 Android 작품(`io.github.leegeonjin.eastasiancalendar`): 기기 알림, 오늘 음력 월·일의 작은 달력, 나누기 / 인쇄 도움

## 언어

| 기호 | 이름 |
|--------|------|
| zh-CN | 农历宝 |
| zh-TW | 農曆寶 |
| vi | Lịch Âm Bảo |
| ko | 음력달력 |
| ja | 旧暦こよみ |
| en | Chinese Calendar |

## 바로 시작

```bash
npm install
npm run dev      # http://localhost:3000
npm test
npm run build
```

### 정적 내보내기 (Capacitor / 망 없음)

기본 `npm run build`는 뒷단 실행을 남겨 `/api/calendar-import`가 iOS Safari에 한 번 `.ics`를 넘길 수 있게 합니다. Capacitor Android 껍질에 넣는 순수 정적 내보내기는:

```bash
npm run build:static
```

이 명령은 `STATIC_EXPORT=1`(`output: "export"`)을 켜고 API 길을 잠시 빼둡니다. Android 작품은 `out/`을 APK에 넣어 망 없이 씁니다. Android에서 알림은 기기 알림이며, 기기 달력에 넣기는 전화의 달력에 씁니다(중계 기계 없음). 명절 그림과 명절 JSON은 `public/festivals` / `src/data/festivals`에만 두고 그 길에서만 읽습니다.

### Android (Capacitor)

```bash
# Capacitor CLI 9는 Node.js 24+가 필요합니다. 또한: Android SDK (API 37) + JDK 21.
npm run build:static
npx cap sync android
cd android && ./gradlew assembleDebug
```

작품 기호: `io.github.leegeonjin.eastasiancalendar`. 상점 글은 `fastlane/metadata/android/`에 있습니다. 판 꼬리표의 서명 공표 APK는 `docs/android-release-secrets.md`를 보십시오.

## 공사 뼈대

- `src/app/` — App Router 쪽, providers, `/api/calendar-import`(한 번 `.ics` 넘김)
- `src/components/` — 월 / 주 / 연 보기, 설정, 상세 장, 기록 보관, 검색, 틀
- `src/data/festivals/` — 명절 JSON 묶음(체계 기본 + 확장)과 묶음 설명
- `src/data/backgrounds.ts` — 달력 배경 기본 그림
- `src/i18n/` — 언어와 글 묶음(`zh-CN`, `zh-TW`, `vi`, `ko`, `ja`, `en`)
- `src/lib/calendar-engine/` — 역법 체계, 역사 규칙, 절기 / 삼복·수구, 한자 표시
- `src/lib/db/` — Dexie 뼈대, 설정, JSON 보관 / 되돌리기
- `src/lib/ics/` — `.ics` 내보내기와 기기 달력 넘김
- `src/lib/events/` — 음력 반복과 알림
- `src/lib/native/` — Capacitor Android(알림, 작은 달력, 기기 달력, 문서)
- `public/festivals/` — 명절·절기 그림
- `public/backgrounds/` — 기기 배경 그림
- `public/fonts/` — NomNaTong 남자 글씨체의 일부
- `android/` — Capacitor Android 공사
- `tests/` — Vitest 검사
- `scripts/` — 정적 짓기와 글씨체 도움
- `docs/screenshots/` — README용 제품 갈무리
- `fastlane/metadata/android/` — 상점 글

기술 묶음: Next.js 15 · React 19 · TypeScript 5 · Tailwind CSS v4 · Dexie · Zod · Vitest · `@nhatnguyet/am-lich`

## 올림 (Vercel)

기본 Next.js 짓기(`build:static` 말고)를 올려 `/api/calendar-import`가 iOS Safari의 한 번 달력 넣기에 남게 하십시오. 꼭 필요한 환경 변수는 없습니다 — 누리집 작품은 누리집 기기에 먼저 둡니다.

Vercel 사업을 이 곳간에 맞추고 뼈대 기본(`npm run build`)을 쓰십시오. 살아 있는 보기: https://east-asian-calendar.vercel.app

## 이용 허락

Apache-2.0
