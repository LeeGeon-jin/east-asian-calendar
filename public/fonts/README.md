# NomNaTong subset (`nom-subset.woff2`)

Subset of **NomNaTong-Regular** (Vietnamese Nôm Preservation Foundation,
[`nomfoundation/font`](https://github.com/nomfoundation/font) v5.20).

- License: MIT
- Purpose: render Chữ Nôm / CJK Extension B glyphs used by Vietnamese
  `hanziSideBySide` labels (festival titles, Settings/Event form chrome,
  lunar days `DAY_NOM_VI` such as `曚𠬠` / `𨒒𠔭` / `𠄩𨒒`, months
  `𣎃` / `𠬠` / `𨒒`, form labels like `𣈜` / `𡋂` / `𢩮𠲤`, and
  `𡤓` in `Sự kiện mới · 事件𡤓`) where system fonts would otherwise show
  tofu boxes.
- Rebuild: download NomNaTong-Regular from the v5.20 release, then run
  `python3 scripts/build-nom-subset.py --source /path/to/NomNaTong-Regular.ttf`
  (requires `fonttools` + `brotli`). Glyphs absent from NomNaTong but required
  by `UI_LABEL_SIDE.vi` (currently `吤` U+5424, `碼` U+78BC, `電` U+96FB,
  and historical-settings labels `史` U+53F2 / `歷` U+6B77) are scale-merged
  from DroidSansFallback. Coverage is asserted by
  `tests/nom-font-glyphs.test.ts` via `scripts/check-nom-glyphs.py`.
