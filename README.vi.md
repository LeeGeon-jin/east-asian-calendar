# Lịch Âm Bảo

[简体中文](README.md) | [繁體中文](README.zh-TW.md) | **Tiếng Việt** | [한국어](README.ko.md) | [日本語](README.ja.md) | [English](README.en.md)

**Lịch truyền thống Đông Á đứng trước — ngày dương lịch nằm lặng lẽ bên dưới.**

👉 **Dùng ngay: https://east-asian-calendar.vercel.app** — miễn phí, nguồn mở, không cần đăng ký, không quảng cáo. Chạy trên trình duyệt điện thoại và máy tính. Muốn dùng không cần mạng trên Android? Nhận APK từ [bản công bố mới nhất trên GitHub](https://github.com/LeeGeon-jin/east-asian-calendar/releases/latest).

Lịch Âm Bảo là tác phẩm trên trình duyệt, ưu tiên điện thoại, dành cho lịch truyền thống Trung Hoa và các lịch Đông Á cùng nguồn. Duyệt theo tháng âm lịch, xem tiết khí và lễ hội trên lưới, mở tờ chi tiết có ảnh và giới thiệu, rồi thêm sự kiện lặp lại theo ngày âm lịch. Ghi chép ở lại trên máy — không tài khoản, không vào mây.

<p align="center">
  <table>
    <tr>
      <td align="center" width="33%">
        <img src="docs/screenshots/01-month-chinese-new-year.png" width="240" alt="Giao diện tháng tiếng Trung giản thể quanh Tết, hiện lễ hội và tiết khí">
      </td>
      <td align="center" width="33%">
        <img src="docs/screenshots/02-festival-detail-chinese-new-year.png" width="240" alt="Chi tiết Tết Nguyên Đán với ảnh và giới thiệu">
      </td>
      <td align="center" width="33%">
        <img src="docs/screenshots/03-year-view-vietnamese.png" width="240" alt="Giao diện năm tiếng Việt với chữ Hán / Nôm song song">
      </td>
    </tr>
  </table>
</p>

<sub>Ảnh lễ hội trong tờ chi tiết Tết Nguyên Đán: [Múa lân Phật Sơn](https://commons.wikimedia.org/wiki/File:Lion_dance_in_Foshang.jpg) của David Chen ([CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)) · Wikimedia Commons.</sub>

## Điểm nổi bật

- 📅 **Tháng âm lịch đứng trước** — ngày âm lớn, ngày dương lịch phía dưới; giao diện tuần và năm cùng cách bố trí.
- 🌏 **Bốn hệ lịch** — Trung Hoa (UTC+8), Việt Nam (UTC+7), Hàn Quốc (UTC+9), Nhật Bản lịch cũ (UTC+9), kèm giải thích lịch pháp lịch sử.
- 🌿 **Hai mươi tư tiết khí · Tam phục · Sổ cửu** — dấu mùa trên lưới; mở tờ chi tiết cho lễ hội và tiết khí.
- 🏮 **Lễ hội có ảnh và giới thiệu** — lễ hội truyền thống sẵn có theo từng hệ; gói mở rộng tùy chọn: Phật giáo Đại thừa, Đạo giáo, sáu gói dân gian địa phương Hoa Hạ và ba gói dân tộc thiểu số Trung Quốc.
- 🔁 **Sự kiện theo ngày âm lịch** — lặp hàng năm / hàng tháng theo âm lịch, có kết thúc lặp lại; đưa vào lịch máy hoặc viết ra `.ics`.
- 💾 **Ưu tiên trên máy** — giữ bằng Dexie trên thiết bị; sao lưu / khôi phục JSON; xuất lưu trữ văn bản có màu (Markdown) và In / Lưu PDF.
- 🎨 **Hình nền và sắc thái** — mặc định thiết bị / sáng / tối, cùng hình nền gợi ý hoặc ảnh đã chọn.
- ㊙ **Chữ Hán / Nôm song song** — khi ngôn ngữ hiển thị là tiếng Anh, tiếng Hàn hoặc tiếng Việt.
- 📱 **Tác phẩm Android không cần mạng** — APK Capacitor với nhắc sự kiện trên máy và ô nhỏ trên màn hình chính cho tháng · ngày âm hôm nay.
- 🆓 **Miễn phí và nguồn mở** (Apache-2.0).

## Tính năng

- Lịch truyền thống là giao diện chính (mặc định tháng), mỗi ngày âm có nhãn dương lịch bên dưới; thêm giao diện tuần (dòng thời gian / danh sách) và năm
- Bốn hệ lịch, theo thứ tự: **Trung Hoa (UTC+8)**, **Việt Nam (UTC+7)**, **Hàn Quốc (UTC+9)**, **Nhật Bản lịch cũ (UTC+9)**
- Giải thích lịch pháp lịch sử cho Trung Hoa, Việt Nam và Hàn Quốc (Cài đặt → Giải thích lịch pháp lịch sử)
- Hai mươi tư tiết khí; Tam phục · Sổ cửu (bật mặc định với Trung Hoa / Việt Nam / Hàn Quốc; tắt với Nhật Bản lịch cũ)
- Lục Diệu Nhật Bản tùy chọn (bật mặc định với Nhật Bản lịch cũ)
- Lễ hội truyền thống cơ bản của mỗi hệ có ảnh và giới thiệu nhiều ngôn ngữ
- Gói mở rộng tùy chọn (tắt mặc định): Phật giáo Đại thừa, Đạo giáo; dân gian địa phương Hoa Hạ — Triều Sán, Mân Nam · Đài Loan, Khách Gia, Quảng Phủ, Mân Đông, Ngô Việt; dân tộc thiểu số Trung Quốc — Trung Nam, Tây Nam, Bắc Phương
- Sự kiện người dùng giữ theo năm / tháng / ngày âm lịch (gồm tháng nhuận); lặp lại: không / hàng năm theo âm lịch / hàng tháng theo âm lịch; kết thúc lặp lại: không bao giờ / sau vài lần / vào ngày
- Sự kiện mới có thể **Đưa vào lịch máy** (trên trình duyệt là giao một lần tệp `.ics`; trên Android ghi vào lịch máy) — không phải đăng ký lịch; trình duyệt không đẩy thông báo
- Trong Cài đặt: **Xuất .ics (mười năm)**; **Sao lưu dữ liệu (.json)** / **Khôi phục dữ liệu (.json)**; xuất lưu trữ văn bản có màu (Markdown) và In / Lưu PDF
- Sắc thái giao diện: mặc định thiết bị / sáng / tối; hình nền lịch: không dùng, hình nền gợi ý hoặc chọn ảnh, chỉnh độ phủ và mờ nền
- Giao diện tiếng Anh, tiếng Hàn, tiếng Việt có thể hiện chữ Hán / Nôm song song (tiếng Việt dùng kiểu chữ NomNaTong rút gọn)
- Ưu tiên trên máy với Dexie (IndexedDB) — sự kiện, cài đặt và ảnh nền đã chọn ở lại trên thiết bị
- Tác phẩm Android không cần mạng (`io.github.leegeonjin.eastasiancalendar`): nhắc sự kiện trên máy, ô nhỏ trên màn hình chính cho tháng · ngày âm hôm nay, trợ giúp chia sẻ / in

## Ngôn ngữ

| Mã | Tên |
|--------|------|
| zh-CN | 农历宝 |
| zh-TW | 農曆寶 |
| vi | Lịch Âm Bảo |
| ko | 음력달력 |
| ja | 旧暦こよみ |
| en | Chinese Calendar |

## Bắt đầu nhanh

```bash
npm install
npm run dev      # http://localhost:3000
npm test
npm run build
```

### Viết ra bản tĩnh (Capacitor / không cần mạng)

Lệnh `npm run build` mặc định giữ phần chạy phía máy để `/api/calendar-import` giao một lần tệp `.ics` cho iOS Safari. Để có bản tĩnh thuần dùng trong vỏ Android Capacitor:

```bash
npm run build:static
```

Lệnh này đặt `STATIC_EXPORT=1` (`output: "export"`) và tạm loại bỏ đường API. Tác phẩm Android đóng gói `out/` vào APK và chạy không cần mạng. Trên Android, nhắc nhở là thông báo trên máy; đưa sự kiện vào lịch máy thì ghi vào lịch trên điện thoại (không qua máy chủ). Ảnh lễ hội và JSON lễ hội nằm ở `public/festivals` / `src/data/festivals` và chỉ đọc từ các đường dẫn đó.

### Android (Capacitor)

```bash
# Capacitor CLI 9 cần Node.js 24+. Thêm: Android SDK (API 37) + JDK 21.
npm run build:static
npx cap sync android
cd android && ./gradlew assembleDebug
```

Mã tác phẩm: `io.github.leegeonjin.eastasiancalendar`. Lời cửa hàng nằm trong `fastlane/metadata/android/`. APK công bố có chữ ký trên thẻ phiên bản: xem `docs/android-release-secrets.md`.

## Bố cục kho

- `src/app/` — trang App Router, providers và `/api/calendar-import` (giao `.ics` một lần)
- `src/components/` — giao diện tháng / tuần / năm, cài đặt, tờ chi tiết, lưu trữ, tìm kiếm, khung
- `src/data/festivals/` — gói JSON lễ hội (gói cơ bản từng hệ + gói mở rộng) và siêu dữ liệu
- `src/data/backgrounds.ts` — hình nền lịch gợi ý
- `src/i18n/` — ngôn ngữ và gói văn bản (`zh-CN`, `zh-TW`, `vi`, `ko`, `ja`, `en`)
- `src/lib/calendar-engine/` — hệ lịch, quy tắc lịch sử, tiết khí / Tam phục·Sổ cửu, hiện chữ Nôm
- `src/lib/db/` — khung Dexie, cài đặt, sao lưu / khôi phục JSON
- `src/lib/ics/` — viết ra `.ics` và giao lịch máy
- `src/lib/events/` — lặp theo âm lịch và nhắc nhở
- `src/lib/native/` — Capacitor Android (thông báo, ô nhỏ, lịch máy, tài liệu)
- `public/festivals/` — ảnh lễ hội và tiết khí
- `public/backgrounds/` — ảnh nền trên máy
- `public/fonts/` — tập con NomNaTong cho chữ Nôm
- `android/` — công trình Android Capacitor
- `tests/` — bộ kiểm Vitest
- `scripts/` — dựng tĩnh và kiểu chữ
- `docs/screenshots/` — ảnh chụp sản phẩm cho README
- `fastlane/metadata/android/` — lời cửa hàng

Khung kỹ thuật: Next.js 15 · React 19 · TypeScript 5 · Tailwind CSS v4 · Dexie · Zod · Vitest · `@nhatnguyet/am-lich`

## Đặt lên (Vercel)

Hãy đặt bản dựng Next.js mặc định (không dùng `build:static`) để `/api/calendar-import` vẫn sẵn sàng cho việc đưa lịch một lần trên iOS Safari. Không cần biến môi trường bắt buộc — tác phẩm trên trình duyệt ưu tiên giữ trên máy.

Trỏ công trình Vercel vào kho này và dùng mặc định khung (`npm run build`). Bản dùng thử đang chạy: https://east-asian-calendar.vercel.app

## Giấy phép

Apache-2.0
