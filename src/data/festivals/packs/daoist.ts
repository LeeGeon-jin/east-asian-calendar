import { packFestival } from "./helpers";

/** Canonical Daoist feast days with fixed traditional-calendar dates. */
export const DAOIST_FESTIVALS = [
  packFestival({
    id: "daoist-shangyuan",
    pack: "daoist",
    traditionalMonth: 1,
    traditionalDay: 15,
    titles: {
      "zh-CN": "上元天官圣诞",
      "zh-TW": "上元天官聖誕",
      en: "Shangyuan · Heavenly Official Birthday",
      ja: "上元天官聖誕",
      ko: "상원 천관 성탄",
      vi: "Thượng nguyên Thiên Quan",
    },
    hanzi: {
      "zh-CN": "上元天官",
      "zh-TW": "上元天官",
      en: "上元天官聖誕",
      ja: "上元天官",
      ko: "上元 天官 聖誕",
      vi: "上元天官",
    },
    introductions: {
      "zh-CN":
        "正月十五上元，道教恭祝天官赐福圣诞。与民间元宵节同日并存：灯市团圆之外，道观建醮祈福，愿天官赦罪赐福。灯火与香火各表其意，互不取代。",
      "zh-TW":
        "正月十五上元，道教恭祝天官賜福聖誕。與民間元宵節同日並存：燈市團圓之外，道觀建醮祈福，願天官赦罪賜福。燈火與香火各表其意，互不取代。",
      en: "On the fifteenth of the first traditional month—Shangyuan—Daoist communities honor the Heavenly Official who bestows blessing. The day coexists with the Lantern Festival: besides lanterns and reunion, temples hold jiao rites for pardon and fortune. Lanterns and incense express the festive and devotional meanings of the day.",
      ja: "正月十五日の上元に、道教は天官賜福の聖誕を恭しく祝います。民間の元宵節と同じ日に並び立ち、灯と団らんのほか道観では建醮して赦罪と賜福を願います。灯火と香火は、それぞれ祝いと祈りの心を表します。",
      ko: "정월 보름 상원에 도교는 천관사복 성탄을 공손히 기립니다. 민간의 원소절과 같은 날에 함께 있어, 등불과 단란 외에 도관에서 재초를 올려 사죄와 사복을 빕니다. 등불과 향불은 각각 축하와 기도의 마음을 나타냅니다.",
      vi: "Rằm tháng Giêng Thượng nguyên, Đạo giáo kính mừng thánh đản Thiên Quan ban phúc. Ngày này song song với Tết Nguyên tiêu: ngoài đèn hoa đoàn viên, đạo quán lập trai cầu phúc, xin Thiên Quan xá tội ban ơn. Đèn và hương lần lượt thể hiện niềm vui và lòng cầu nguyện.",
    },
  }),
  packFestival({
    id: "daoist-laojun",
    pack: "daoist",
    traditionalMonth: 2,
    traditionalDay: 15,
    titles: {
      "zh-CN": "太上老君圣诞",
      "zh-TW": "太上老君聖誕",
      en: "Birthday of Taishang Laojun",
      ja: "太上老君聖誕",
      ko: "태상노군 성탄",
      vi: "Thánh đản Thái Thượng Lão Quân",
    },
    hanzi: {
      "zh-CN": "老君圣诞",
      "zh-TW": "老君聖誕",
      en: "太上老君聖誕",
      ja: "老君聖誕",
      ko: "太上老君 聖誕",
      vi: "聖誕太上老君",
    },
    introductions: {
      "zh-CN":
        "二月十五道祖太上老君圣诞。宫观诵经礼忏，信众悟道修真，感念道德经教与清静之理。把对道祖的敬意，安放在仲春的香火与功课里。",
      "zh-TW":
        "二月十五道祖太上老君聖誕。宮觀誦經禮懺，信眾悟道修真，感念道德經教與清靜之理。把對道祖的敬意，安放在仲春的香火與功課裡。",
      en: "The fifteenth of the second traditional month is the birthday of Lord Lao, the Daoist ancestor. Temples chant scripture and confession; devotees reflect on the teaching of the Dao De Jing and quiet clarity. Reverence for the ancestral master rests in mid-spring incense and practice.",
      ja: "二月十五日は道祖太上老君の聖誕です。宮観で誦経と礼懺が行われ、人々は道徳経の教えと清静の理を思い、悟道修真に励みます。道祖への敬意を仲春の香と修行の勤めに託します。",
      ko: "이월 보름은 도조 태상노군의 성탄입니다. 궁관에서 송경과 예참을 올리고, 신도들은 도덕경의 가르침과 청정의 이치를 새기며 수도합니다. 도조에 대한 공경을 중춘의 향불과 공부에 둡니다.",
      vi: "Rằm tháng Hai là thánh đản đạo tổ Thái Thượng Lão Quân. Cung quán tụng kinh lễ sám, tín đồ ngộ đạo tu chân, nhớ lời Đạo Đức Kinh và lẽ thanh tĩnh. Lòng kính đạo tổ gửi vào hương khói và công phu giữa xuân.",
    },
  }),
  packFestival({
    id: "daoist-zhenwu",
    pack: "daoist",
    traditionalMonth: 3,
    traditionalDay: 3,
    titles: {
      "zh-CN": "真武大帝圣诞",
      "zh-TW": "真武大帝聖誕",
      en: "Zhenwu Birthday",
      ja: "真武大帝聖誕",
      ko: "진무대제 성탄",
      vi: "Thánh đản Chân Vũ",
    },
    hanzi: {
      "zh-CN": "真武圣诞",
      "zh-TW": "真武聖誕",
      en: "真武大帝聖誕",
      ja: "真武聖誕",
      ko: "真武大帝 聖誕",
      vi: "聖誕真武",
    },
    introductions: {
      "zh-CN":
        "三月初三真武大帝（玄天上帝）圣诞。武当与各地真武庙建醮朝圣，祈愿北方镇护、灾厄远退。玄天信仰把刚正与清修，写进暮春的朝拜路上。",
      "zh-TW":
        "三月初三真武大帝（玄天上帝）聖誕。武當與各地真武廟建醮朝聖，祈願北方鎮護、災厄遠退。玄天信仰把剛正與清修，寫進暮春的朝拜路上。",
      en: "The third of the third traditional month is the birthday of Zhenwu, the Mysterious Heavenly Lord. Wudang and Zhenwu temples hold jiao rites and pilgrimages, asking northern guardianship and the retreat of calamity. Devotion writes uprightness and pure practice onto late-spring roads of homage.",
      ja: "三月三日は真武大帝（玄天上帝）の聖誕です。武当山や各地の真武廟で建醮と参拝が行われ、北方の鎮護と災いの退散を祈ります。玄天の信仰が、剛正と清修を晩春の礼拝の道に記します。",
      ko: "삼월 초사흘은 진무대제(현천상제)의 성탄입니다. 우당산과 각지의 진무묘에서 재초와 참배를 올려 북쪽의 진호와 재앙이 물러가기를 빕니다. 현천 신앙이 강정과 청수를 늦봄의 조배길에 적습니다.",
      vi: "Mùng ba tháng Ba là thánh đản Chân Vũ Đại Đế (Huyền Thiên Thượng Đế). Võ Đương và các miếu Chân Vũ lập trai hành hương, cầu trấn hộ phương Bắc, tai ách tránh xa. Tín ngưỡng Huyền Thiên ghi chính trực và thanh tu vào đường triều bái cuối xuân.",
    },
  }),
  packFestival({
    id: "daoist-luzu",
    pack: "daoist",
    traditionalMonth: 4,
    traditionalDay: 14,
    titles: {
      "zh-CN": "吕祖圣诞",
      "zh-TW": "呂祖聖誕",
      en: "Lü Dongbin Birthday",
      ja: "呂祖聖誕",
      ko: "여조 성탄",
      vi: "Thánh đản Lữ Tổ",
    },
    hanzi: {
      "zh-CN": "吕祖圣诞",
      "zh-TW": "呂祖聖誕",
      en: "呂祖聖誕",
      ja: "呂祖聖誕",
      ko: "呂祖 聖誕",
      vi: "聖誕呂祖",
    },
    introductions: {
      "zh-CN":
        "四月十四纯阳吕祖（吕洞宾）圣诞。全真道派与民间吕祖殿诵经祈福，感念剑济苍生、点化修真的故事。把慈悲与悟道的榜样，供奉在初夏的香案前。",
      "zh-TW":
        "四月十四純陽呂祖（呂洞賓）聖誕。全真道派與民間呂祖殿誦經祈福，感念劍濟蒼生、點化修真的故事。把慈悲與悟道的榜樣，供奉在初夏的香案前。",
      en: "The fourteenth of the fourth traditional month is the birthday of Patriarch Lü of Pure Yang (Lü Dongbin). Quanzhen lineages and folk halls chant for blessing, recalling tales of the sword that aids the people and guidance toward true cultivation. Compassion and awakening are offered before early-summer incense.",
      ja: "四月十四日は純陽呂祖（呂洞賓）の聖誕です。全真の道派と民間の呂祖殿で誦経祈福し、剣で民を救い修真へ導く物語を偲びます。慈悲と悟道の範を、初夏の香案の前に供えます。",
      ko: "사월 열나흘은 순양 여조(여동빈)의 성탄입니다. 전진 도파와 민간의 여조전에서 송경 기복하며, 검으로 창생을 돕고 수도를 깨우친 이야기를 기립니다. 자비와 오도의 모범을 초여름 향안 앞에 올립니다.",
      vi: "Mười bốn tháng Tư là thánh đản Lữ Tổ Thuần Dương (Lữ Động Tân). Phái Toàn Chân và điện Lữ Tổ dân gian tụng kinh cầu phúc, nhớ chuyện kiếm cứu chúng sinh, điểm hóa tu chân. Gương từ bi và ngộ đạo được thờ trước án hương đầu hè.",
    },
  }),
  packFestival({
    id: "daoist-zhongyuan",
    pack: "daoist",
    traditionalMonth: 7,
    traditionalDay: 15,
    titles: {
      "zh-CN": "中元地官圣诞",
      "zh-TW": "中元地官聖誕",
      en: "Zhongyuan · Earthly Official Birthday",
      ja: "中元地官聖誕",
      ko: "중원 지관 성탄",
      vi: "Trung nguyên Địa Quan",
    },
    hanzi: {
      "zh-CN": "中元地官",
      "zh-TW": "中元地官",
      en: "中元地官聖誕",
      ja: "中元地官",
      ko: "中元 地官 聖誕",
      vi: "中元地官",
    },
    introductions: {
      "zh-CN":
        "七月十五中元，道教恭祝地官赦罪圣诞。与民间祭祖、佛教盂兰盆同日并存：道观斋醮赦罪，各以教门礼仪安顿幽明。三元信仰中的中元，重在赦罪与济度。",
      "zh-TW":
        "七月十五中元，道教恭祝地官赦罪聖誕。與民間祭祖、佛教盂蘭盆同日並存：道觀齋醮赦罪，各以教門禮儀安頓幽明。三元信仰中的中元，重在赦罪與濟度。",
      en: "On the fifteenth of the seventh traditional month—Zhongyuan—Daoists honor the Earthly Official who pardons sins. The day coexists with folk ancestor rites and the Buddhist Ullambana: temples hold fasting jiao for pardon, each path settling the seen and unseen in its own liturgy. Among the Three Primes, Zhongyuan stresses pardon and deliverance.",
      ja: "七月十五日の中元に、道教は地官赦罪の聖誕を恭しく祝います。民間の祭祖や仏教の盂蘭盆と同じ日に並び、道観では斎醮して赦罪を願います。三元のうち中元は、赦罪と済度を重んじます。",
      ko: "칠월 보름 중원에 도교는 지관사죄 성탄을 공손히 기립니다. 민간의 조상 제사와 불교 우란분과 같은 날에 함께 있어, 도관에서 재초로 사죄를 빕니다. 삼원 가운데 중원은 사죄와 제도를 중히 여깁니다.",
      vi: "Rằm tháng Bảy Trung nguyên, Đạo giáo kính mừng thánh đản Địa Quan xá tội. Ngày này song song với tế tổ dân gian và lễ Vu Lan Phật giáo: đạo quán trai đàn xin xá tội, mỗi môn lấy lễ nghi an ủi cõi âm dương. Trong tam nguyên, Trung nguyên trọng xá tội và tế độ.",
    },
  }),
  packFestival({
    id: "daoist-taiyin",
    pack: "daoist",
    traditionalMonth: 8,
    traditionalDay: 15,
    titles: {
      "zh-CN": "太阴星君圣诞",
      "zh-TW": "太陰星君聖誕",
      en: "Birthday of the Taiyin Star Lord",
      ja: "太陰星君聖誕",
      ko: "태음성군 성탄",
      vi: "Thánh đản Thái Âm",
    },
    hanzi: {
      "zh-CN": "太阴圣诞",
      "zh-TW": "太陰聖誕",
      en: "太陰星君聖誕",
      ja: "太陰聖誕",
      ko: "太陰星君 聖誕",
      vi: "聖誕太陰",
    },
    introductions: {
      "zh-CN":
        "八月十五太阴星君圣诞，与中秋月圆同辉。道教礼月神、诵经祈清光护佑；民间赏月团圆并行不悖。月华之下，清虚与家国情怀各得其所。",
      "zh-TW":
        "八月十五太陰星君聖誕，與中秋月圓同輝。道教禮月神、誦經祈清光護佑；民間賞月團圓並行不悖。月華之下，清虛與家國情懷各得其所。",
      en: "The fifteenth of the eighth traditional month is the birthday of the Taiyin Star Lord, sharing the full moon with Mid-Autumn. Daoists honor the moon deity and chant for clear protective light, while folk moon-viewing and reunion continue beside them. Under moonlight, quiet emptiness and family feeling each have their place.",
      ja: "八月十五日は太陰星君の聖誕で、中秋の満月と同じ光を分かちます。道教は月神を礼し清光の加護を祈り、民間の賞月と団らんも並び立ちます。月華の下で、清虚と家の思いがそれぞれに居場所を得ます。",
      ko: "팔월 보름은 태음성군의 성탄으로, 중추의 보름달과 빛을 함께합니다. 도교는 월신을 예배하고 맑은 빛의 가호를 빌며, 민간의 달구경과 단란도 나란히 이어집니다. 달빛 아래 청허와 집안의 정이 저마다 자리를 얻습니다.",
      vi: "Rằm tháng Tám là thánh đản Thái Âm Tinh Quân, cùng sáng với trăng Trung thu. Đạo giáo lễ thần trăng, tụng kinh cầu ánh sáng thanh hộ trì; dân gian thưởng nguyệt đoàn viên song song không trở ngại. Dưới ánh trăng, thanh hư và tình nhà cửa mỗi bên có chỗ.",
    },
  }),
  packFestival({
    id: "daoist-doumu",
    pack: "daoist",
    traditionalMonth: 9,
    traditionalDay: 9,
    titles: {
      "zh-CN": "斗姆元君圣诞",
      "zh-TW": "斗姆元君聖誕",
      en: "Doumu Birthday",
      ja: "斗姆元君聖誕",
      ko: "두모원군 성탄",
      vi: "Thánh đản Đẩu Mẫu",
    },
    hanzi: {
      "zh-CN": "斗姆圣诞",
      "zh-TW": "斗姆聖誕",
      en: "斗姆元君聖誕",
      ja: "斗姆聖誕",
      ko: "斗姆元君 聖誕",
      vi: "聖誕斗母",
    },
    introductions: {
      "zh-CN":
        "九月初九斗姆元君圣诞，亦值九皇诞圆满与重阳。道门礼北斗之母，祈消灾延寿；与登高敬老民俗同日并存。北斗香火与菊花酒，各述秋日的敬意。",
      "zh-TW":
        "九月初九斗姆元君聖誕，亦值九皇誕圓滿與重陽。道門禮北斗之母，祈消災延壽；與登高敬老民俗同日並存。北斗香火與菊花酒，各述秋日的敬意。",
      en: "The ninth of the ninth traditional month is Doumu's birthday, also completing the Nine Emperor rites and sharing Double Ninth. Daoist halls honor the Mother of the Northern Dipper for long life and the clearing of harm, beside folk climbing and respect for elders. Dipper incense and chrysanthemum wine each speak autumn reverence.",
      ja: "九月九日は斗姆元君の聖誕で、九皇誕の円満と重陽にもあたります。道門は北斗の母を礼し災厄消除と延寿を祈り、登高や敬老の民俗と同じ日に並びます。北斗の香と菊花酒が、それぞれ秋の敬意を述べます。",
      ko: "구월 초아흐레는 두모원군의 성탄으로, 구황탄의 원만과 중양에도 해당합니다. 도문은 북두의 어머니를 예배하며 재앙을 없애고 수를 빌고, 등고·경로의 민속과 같은 날에 함께합니다. 북두의 향불과 국화술이 저마다 가을의 공경을 이야기합니다.",
      vi: "Mùng chín tháng Chín là thánh đản Đẩu Mẫu Nguyên Quân, cũng viên mãn Cửu Hoàng và trùng với Trùng Dương. Đạo môn lễ mẹ Bắc Đẩu, cầu tiêu tai kéo tuổi; song song tục lên cao kính lão. Hương Bắc Đẩu và rượu cúc mỗi bên kể lòng kính mùa thu.",
    },
  }),
  packFestival({
    id: "daoist-xiayuan",
    pack: "daoist",
    traditionalMonth: 10,
    traditionalDay: 15,
    titles: {
      "zh-CN": "下元水官圣诞",
      "zh-TW": "下元水官聖誕",
      en: "Xiayuan · Water Official Birthday",
      ja: "下元水官聖誕",
      ko: "하원 수관 성탄",
      vi: "Hạ nguyên Thủy Quan",
    },
    hanzi: {
      "zh-CN": "下元水官",
      "zh-TW": "下元水官",
      en: "下元水官聖誕",
      ja: "下元水官",
      ko: "下元 水官 聖誕",
      vi: "下元水官",
    },
    introductions: {
      "zh-CN":
        "十月十五下元，道教恭祝水官解厄圣诞。与民间下元节同日并存：宫观斋醮解厄消灾，祈水官慈悲济度。秋尽冬来，解厄之愿把一年的不安轻轻放下。",
      "zh-TW":
        "十月十五下元，道教恭祝水官解厄聖誕。與民間下元節同日並存：宮觀齋醮解厄消災，祈水官慈悲濟度。秋盡冬來，解厄之願把一年的不安輕輕放下。",
      en: "On the fifteenth of the tenth traditional month—Xiayuan—Daoists honor the Water Official who relieves hardship. The day coexists with the folk Xiayuan festival: temples hold fasting jiao to clear adversity and ask merciful deliverance. As autumn yields to winter, the wish to lift hardship sets the year's unease gently down.",
      ja: "十月十五日の下元に、道教は水官解厄の聖誕を恭しく祝います。民間の下元節と同じ日に並び、宮観では斎醮して災厄の解除と慈悲の済度を願います。秋が尽き冬が来るころ、解厄の願いが一年の不安を静かに置きます。",
      ko: "시월 보름 하원에 도교는 수관해액 성탄을 공손히 기립니다. 민간의 하원절과 같은 날에 함께 있어, 궁관에서 재초로 재앙을 풀고 자비로운 제도를 빕니다. 가을이 다하고 겨울이 올 때, 해액의 바람이 한 해의 불안을 가만히 내려놓습니다.",
      vi: "Rằm tháng Mười Hạ nguyên, Đạo giáo kính mừng thánh đản Thủy Quan giải ách. Ngày này song song với tiết Hạ nguyên dân gian: cung quán trai đàn cầu giải ách tiêu tai, xin Thủy Quan từ bi tế độ. Thu tàn đông tới, lời cầu giải ách nhẹ đặt xuống nỗi bất an cả năm.",
    },
  }),
];
