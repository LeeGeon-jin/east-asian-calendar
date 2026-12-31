# 汉喃 / 韩文汉字并列字形审计报告

审计对象：农历宝（East Asian Calendar）中越南语并列 Hán Nôm / Chữ Nôm，以及韩语并列汉字（hanja）。  
原则：仅改正有权威出处可证伪的字形；合法异体保留；证据不足则标为存疑不改。不改 Quốc ngữ、谚文、节日日期或其他文案。

主要核对来源：

- [Wiktionary（en）](https://en.wiktionary.org/)
- [Từ điển Hán Nôm · hvdic.thivien.net](https://hvdic.thivien.net/)（含《Tự điển Chữ Nôm dẫn giải》）
- [표준국어대사전](https://stdict.korean.go.kr/) / [kdict.korean.go.kr](https://kdict.korean.go.kr/)
- [한국민속대백과사전](https://folkency.nfm.go.kr/)
- [한국민족문화대백과사전](https://encykorea.aks.ac.kr/)

---

## 已改正（错误已改）

| 位置 | 原形 | 判定 | 改正 | 出处 |
| --- | --- | --- | --- | --- |
| `vietnamese.json` `vn-ramgieng` hanzi.vi；`korean.json` `kr-daeboreum` hanzi.vi | `𨷈`（Rằm） | 错误已改 | `林` | Wiktionary：`𨷈` = Nôm **muôn**（[𨷈](https://en.wiktionary.org/wiki/%F0%A8%9F%88)）；rằm 正字首列 **林**（[rằm](https://en.wiktionary.org/wiki/rằm)、[hvdic/nom/rằm](https://hvdic.thivien.net/nom/rằm)） |
| `vietnamese.json` `vn-hungvuong` hanzi.vi | `𣐆`（Giỗ） | 错误已改 | `杜` | Wiktionary 无 `𣐆` 页；giỗ 正字首列 **杜**（[giỗ](https://en.wiktionary.org/wiki/giỗ)、[hvdic/nom/giỗ](https://hvdic.thivien.net/nom/gi%E1%BB%97)，《Tự điển Chữ Nôm dẫn giải》定义「Lễ dâng cúng…」） |
| 凡含 vía 的 hanzi.vi（道教包、中华包、吴越包等，见下表展开） | `𤽸` | 错误已改 | `𤽶` | Wiktionary：`𤽸` = Nôm **trắng**（[𤽸](https://en.wiktionary.org/wiki/%F0%A4%BD%B8)）；vía 作 **𤽶**（[vía](https://en.wiktionary.org/wiki/vía)、[hvdic/nom/vía](https://hvdic.thivien.net/nom/v%C3%ADa)） |
| `chinese.json` `cn-chuxi`；`korean.json` `kr-seotdal` hanzi.vi | `𣇞`（đêm） | 错误已改 | `店` | Wiktionary：`𣇞` = Nôm **giờ**（[𣇞](https://en.wiktionary.org/wiki/%F0%A3%87%9E)）；đêm 首列 **店**（[đêm](https://en.wiktionary.org/wiki/%C4%91%C3%AAm)、[hvdic/nom/đêm](https://hvdic.thivien.net/nom/%C4%91%C3%AAm)） |
| `chinese.json` `cn-yuefo` hanzi.vi | `𤂬`（tắm） | 错误已改 | `沁` | Wiktionary：`𤂬` = lối/lội/rối/suối（[𤂬](https://en.wiktionary.org/wiki/%F0%A4%82%AC)）；tắm 首列 **沁**（[tắm](https://en.wiktionary.org/wiki/t%E1%BA%AFm)、[hvdic/nom/tắm](https://hvdic.thivien.net/nom/t%E1%BA%AFm)） |
| `korean.json` `kr-daeboreum` hanzi.ko；`vietnamese.json` `vn-ramgieng` hanzi.ko | `正月 대보름` | 错误已改 | `正月大보름` | 표준국어대사전检索结果将 **정월대보름** 注为 **(正月大보름)**（[검색](https://stdict.korean.go.kr/search/searchResult.do?searchKeyword=%EC%A0%95%EC%9B%94%EB%8C%80%EB%B3%B4%EB%A6%84) → [kdict 条目](https://kdict.korean.go.kr/standard/search/searchView.do?wordNo=534847&searchKeywordTo=3)）；民俗百科亦称「정월 대보름 / 上元」（[대보름](https://folkency.nfm.go.kr/topic/detail/3580)） |
| `korean.json` `kr-yeongdeung` hanzi.ko | `靈登날` | 错误已改 | `""`（不并列汉字） | 표준국어대사전 **영등-날** 条无汉字括注（[검색](https://stdict.korean.go.kr/search/searchResult.do?searchKeyword=%EC%98%81%EB%93%B1%EB%82%A0)）；民俗百科词头亦为谚文「영등날」（[4554](https://folkency.nfm.go.kr/topic/detail/4554)）。按설날等同例，无惯用汉字则侧栏留空。灵登/燃燈异说见「存疑」 |
| `daoist.json` 全部条目 hanzi.ko | `천랍 · 天臘` 一类「谚文标题 · 汉字」整串 | 错误已改 | 仅保留汉字段（如 `天臘`） | 展示逻辑为 `title · hanzi`（`formatFestivalTitle`）；原字段把标题再写进 hanzi，导致「천랍 · 천랍 · 天臘」。属数据错误，非辞书字形争议 |

### vía：`𤽸` → `𤽶` 展开

| id | 原 hanzi.vi 片段 |
| --- | --- |
| `cn-shiyitian` | `𣈜𤽸石` → `𣈜𤽶石` |
| `cn-guanyin` | `𤽸觀音` → `𤽶觀音` |
| `cn-confucius` | `𤽸孔子` → `𤽶孔子` |
| `jn-hehua-shengri` | `𣈜𤽸蓮` → `𣈜𤽶蓮` |
| `dj-shangyuan` 等 16 条道教「vía …」 | `…𤽸…` → `…𤽶…` |

字体：`public/fonts/nom-subset.woff2` 已补入 **𤽶**（U+24F76），并顺带纳入 **店**、**沁**，来源 NomNaTong-Regular v5.20。

---

## 抽查正确或合法异体（正确）

| 位置 / 字形 | 当前形 | 判定 | 出处 |
| --- | --- | --- | --- |
| 日序 / 月名 Nôm：`𣈜` ngày、`𣎃` tháng、`𠬠` một、`𠄩` hai、`𠀧` ba、`𦊚` bốn、`𠄼` năm、`𦒹` sáu、`𦉱` bảy、`𠔭` tám、`𠃩` chín、`𨒒` mười、`𠄻`（十五之「lăm/rằm」） | 同上 | 正确 | 各字 Wiktionary 越南语条（如 [𣈜](https://en.wiktionary.org/wiki/%F0%A3%88%9C)、[𣎃](https://en.wiktionary.org/wiki/%F0%A3%8E%83)、[𠄻](https://en.wiktionary.org/wiki/%F0%A0%84%BB)） |
| `𠊚` người、`𢄂` chợ、`𦝄` trăng、`𡤓` mới、`達` đặt | 同上 | 正确 | Wiktionary 对应字页 |
| `曚`（mùng） | `曚` | 正确（异读/异写） | Wiktionary 字页越南读作 **mồng**（mùng 之异写）；沿用 |
| 二十四节气 vi/ko hanzi | 立春…大寒 | 正确 | 与传统汉字节气名一致；测试 `hanzi-display.test.ts` 已锁定 |
| 韩国节日：`寒食` `端午` `流頭` `七夕` `百中` `秋夕` `重陽節` `冬至` | 同上 | 正确 | 常用汉字词；설날/삼짇날/섣달그믐/부처님 오신 날 无汉字侧，符合「固有词不硬造」 |
| 韩 UI 混写（如 `달曆`、`陰曆 날짜`） | 混写 | 正确（体例） | 与注释「authentic mixed script」一致；非节日专名错误 |
| 中华包韩侧混写：`財神 맞이`、`北方 작은설` 等 | 混写 | 正确（体例） | 固有语素保留谚文，同 stdict「正月大보름」模式 |

---

## 存疑未改

| 位置 | 当前形 | 判定 | 说明与出处 |
| --- | --- | --- | --- |
| 用户点名嫌疑字 `𨧛`（Rằm）、`𣀆`（Giỗ） | 仓库中**未出现** | 存疑未改（不适用） | 现用误字实为 `𨷈` / `𣐆`，已改；`𨧛`/`𣀆` 无检索命中 |
| `korean.json` `kr-yeongdeung` hanzi.vi `𣈜靈登` | `靈登` | 存疑未改 | 韩侧已按词典去汉字并列。民俗百科济州相关又见 **燃燈**（如 연등제(燃燈祭)、영등당[燃燈堂]，[영등제](https://folkency.nfm.go.kr/topic/detail/4559)、[영등날](https://folkency.nfm.go.kr/topic/detail/4554)）；`靈登` 与 `燃燈` 何者为「영등」惯用汉字未在 stdict 中裁定，故不改越南侧转写 |
| 部分「vía」节日省略 vía 字（如 `vn-thantai`=`𣈜神財`，`cn-caishen`=`神財`） | 缺字而非错字 | 存疑未改 | 非可证伪错字；完整逐词对应可另议，本审计不扩写 |
| `𣆏`（phơi）、`𥉩`（ngắm）、`掑`（cài）等 UI/冷僻字 | 现形 | 存疑未改 | Wiktionary 或缺页、或无清晰 Nôm 注；无「读成别词」的反证则不改 |
| `𧵑`（của）等本次 API 限流未二次复核者 | 现形 | 存疑未改 | 属常用 Nôm，未见反证；未在本轮强制改动 |
| 韩侧其它混写节日汉字（如 `연꽃의 生日`） | 混写 | 存疑未改 | 符合「固有词保留谚文」体例；非错字 |

---

## 道教包韩名「重复」说明

- **现象**：`hanzi.ko` 写成 `「谚文全名」 · 「汉字」`，与 `titles.ko` 拼接后标题重复两遍。
- **处理**：全部改为纯汉字侧文（如 `天臘`、`上元天官賜福節·張道陵聖誕`）。
- **与其他节日包撞名**：包级名称仍为「도교 / 道教」，与佛教包等不冲突；本次「重复」指单条标题自重复，而非与另一节日同名。

---

## 测试与构建

- 更新：`tests/hanzi-display.test.ts`、`tests/supplemental-festivals.test.ts`、`tests/wuyue-pack.test.ts`
- 字体：`public/fonts/nom-subset.woff2`（含 𤽶）
- 命令：`npm run lint`、`npm test`、`npm run build`（见 PR 说明中的实测结果）
