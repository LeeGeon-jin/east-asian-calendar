import { packFestival } from "./helpers";

/** Ethnic minority festivals with fixed traditional-calendar dates (optional pack). */
export const ETHNIC_FESTIVALS = [
  packFestival({
    id: "ethnic-sanyuesan",
    pack: "ethnic",
    traditionalMonth: 3,
    traditionalDay: 3,
    titles: {
      "zh-CN": "三月三",
      "zh-TW": "三月三",
      en: "Third Month Third Day Festival",
      ja: "壮族・黎族の三月三",
      ko: "장족·리족 삼월삼",
      vi: "Lễ mùng ba tháng Ba",
    },
    hanzi: {
      "zh-CN": "三月三",
      "zh-TW": "三月三",
      en: "三月三",
      ja: "三月三",
      ko: "三月三",
      vi: "禮𦆟𠀧𣎃𠀧",
    },
    introductions: {
      "zh-CN":
        "农历三月初三是壮族歌圩节、黎族三月三等民族的盛大传统节日。人们对歌传情、盛装聚会，祭祖祈丰，欢庆春回大地。歌圩场上的歌声与斑斓服饰，把族群记忆写进一年一度的欢聚。",
      "zh-TW":
        "農曆三月初三是壯族歌圩節、黎族三月三等民族的盛大傳統節日。人們對歌傳情、盛裝聚會，祭祖祈豐，歡慶春回大地。歌圩場上的歌聲與斑斕服飾，把族群記憶寫進一年一度的歡聚。",
      en: "The third day of the third traditional month is a major feast for the Zhuang Song Festival and the Li people's Third Month Festival. Communities gather in fine dress, exchange antiphonal songs, honor ancestors, and welcome spring's return. Song grounds and bright costumes renew shared memory each year.",
      ja: "伝統暦の三月三日は、壮族の歌圩や黎族の三月三など、諸民族にとって盛大な伝統の祭りです。装いを整え歌を交わし、祖先を祀り豊作を祈り、春の到来を祝います。歌の広場と色鮮やかな衣装が、一年に一度の集いに民族の記憶を刻みます。",
      ko: "전통력 삼월 초사흘은 장족 가우절과 리족 삼월삼 등 여러 민족의 큰 전통 명절입니다. 고운 옷을 입고 노래를 주고받으며 조상을 기리며 풍년을 빌고 봄이 돌아온 것을 축하합니다. 노래터의 가락과 화려한 옷차림이 해마다의 모임에 겨레의 기억을 담습니다.",
      vi: "Mùng ba tháng Ba theo lịch truyền thống là lễ hội lớn của người Choang (hát giao duyên) và người Lê. Dân chúng mặc đẹp, đối ca, tế tổ cầu mùa, mừng xuân về. Tiếng hát và trang phục rực rỡ ghi lại ký ức cộng đồng trong ngày hội thường niên.",
    },
  }),
  packFestival({
    id: "ethnic-zimeijie",
    pack: "ethnic",
    traditionalMonth: 3,
    traditionalDay: 15,
    titles: {
      "zh-CN": "姊妹节",
      "zh-TW": "姊妹節",
      en: "Sisters' Festival",
      ja: "姉妹節",
      ko: "자매절",
      vi: "Lễ Chị Em",
    },
    hanzi: {
      "zh-CN": "姊妹节",
      "zh-TW": "姊妹節",
      en: "姊妹節",
      ja: "姉妹節",
      ko: "姊妹節",
      vi: "禮姊㛪",
    },
    introductions: {
      "zh-CN":
        "农历三月十五的苗族姊妹节，是苗家姐妹们互赠姊妹饭、盛装对歌的日子。青年男女也借此结识交流。彩色糯米饭与银饰盛装，把友情与春日欢愉融在一处。",
      "zh-TW":
        "農曆三月十五的苗族姊妹節，是苗家姐妹們互贈姊妹飯、盛裝對歌的日子。青年男女也借此結識交流。彩色糯米飯與銀飾盛裝，把友情與春日歡愉融在一處。",
      en: "On the fifteenth of the third traditional month, the Miao Sisters' Festival is when young women exchange colorful sticky rice and gather in silver ornaments to sing. Young people also meet and converse. Bright rice and festive dress join friendship with springtime joy.",
      ja: "伝統暦の三月十五日の苗族姉妹節は、姉妹たちが色とりどりの糯米を贈り合い、盛装して歌を交わす日です。若い男女もこの日に出会い語らいます。彩りある飯と銀飾りの装いが、友情と春の喜びを一つにします。",
      ko: "전통력 삼월 보름의 묘족 자매절은 자매들이 오색 찰밥을 나누고 고운 차림으로 노래를 주고받는 날입니다. 젊은이들도 이날 만나 이야기를 나눕니다. 알록달록한 밥과 은장식이 우정과 봄날의 기쁨을 한데 모읍니다.",
      vi: "Rằm tháng Ba, Lễ Chị Em của người Miêu là ngày các chị em trao cơm nếp ngũ sắc, mặc đẹp đối ca. Thanh niên cũng nhân dịp làm quen. Cơm màu và trang sức bạc hòa tình chị em với niềm vui mùa xuân.",
    },
  }),
  packFestival({
    id: "ethnic-sanyuejie",
    pack: "ethnic",
    traditionalMonth: 3,
    traditionalDay: 15,
    titles: {
      "zh-CN": "三月街",
      "zh-TW": "三月街",
      en: "Third Month Fair",
      ja: "三月街",
      ko: "삼월가",
      vi: "Chợ tháng Ba",
    },
    hanzi: {
      "zh-CN": "三月街",
      "zh-TW": "三月街",
      en: "三月街",
      ja: "三月街",
      ko: "三月街",
      vi: "𢄂𣎃𠀧",
    },
    introductions: {
      "zh-CN":
        "农历三月十五起的白族三月街，源于大理苍山脚下的传统集市与节庆。各族商旅云集，赛马对歌、交易土产，兼有祭典祈福。街期把商贸往来与春日欢庆叠合在一起。",
      "zh-TW":
        "農曆三月十五起的白族三月街，源於大理蒼山腳下的傳統集市與節慶。各族商旅雲集，賽馬對歌、交易土產，兼有祭典祈福。街期把商貿往來與春日歡慶疊合在一起。",
      en: "From the fifteenth of the third traditional month, the Bai Third Month Fair gathers at the foot of Cangshan near Dali. Traders from many peoples meet for horse races, songs, local goods, and rites of blessing. The fair joins commerce with spring celebration.",
      ja: "伝統暦の三月十五日から始まる白族の三月街は、大理の蒼山のふもとに根ざす伝統の市と祭りです。諸族の商人が集い、競馬や歌、特産の取引、祭祀が行われます。市の期間が交易と春の祝いを重ねます。",
      ko: "전통력 삼월 보름부터 이어지는 바이족 삼월가는 다리 창산 기슭의 전통 장터와 축제에서 비롯합니다. 여러 민족 상인이 모여 경마와 노래, 특산물 거래, 제의를 올립니다. 장날이 교역과 봄 경사를 한데 겹칩니다.",
      vi: "Từ rằm tháng Ba, Chợ tháng Ba của người Bạch bắt nguồn từ phiên chợ và lễ hội dưới chân Thương Sơn ở Đại Lý. Thương nhân các dân tộc tụ hội, đua ngựa, đối ca, đổi hàng thổ sản, kiêm tế lễ cầu phúc. Kỳ chợ gắn giao thương với niềm vui xuân.",
    },
  }),
  packFestival({
    id: "ethnic-siyueba",
    pack: "ethnic",
    traditionalMonth: 4,
    traditionalDay: 8,
    titles: {
      "zh-CN": "苗族四月八",
      "zh-TW": "苗族四月八",
      en: "Miao Eighth of the Fourth Month",
      ja: "苗族の四月八日",
      ko: "묘족 사월 초파일",
      vi: "Mùng tám tháng Tư người Miêu",
    },
    hanzi: {
      "zh-CN": "四月八",
      "zh-TW": "四月八",
      en: "苗族四月八",
      ja: "四月八",
      ko: "苗族 四月 初八日",
      vi: "𦆟𠔭𣎃四𠊛苗",
    },
    introductions: {
      "zh-CN":
        "农历四月初八是苗族重要传统节日，纪念民族英雄与先祖恩德。人们吃乌米饭、盛装聚会、吹芦笙跳舞，缅怀历史、凝聚乡情。鼓声与笙歌把春末的田野连成一片欢庆。",
      "zh-TW":
        "農曆四月初八是苗族重要傳統節日，紀念民族英雄與先祖恩德。人們吃烏米飯、盛裝聚會、吹蘆笙跳舞，緬懷歷史、凝聚鄉情。鼓聲與笙歌把春末的田野連成一片歡慶。",
      en: "The eighth of the fourth traditional month is a major Miao feast honoring heroes and ancestral kindness. People eat dark sticky rice, gather in festival dress, play the lusheng pipes, and dance. Drums and pipe songs turn late-spring fields into shared celebration.",
      ja: "伝統暦の四月八日は、苗族にとって民族の英雄と祖先の恩を偲ぶ大切な祭りです。黒糯米を食べ、盛装して集い、芦笙を吹き踊ります。太鼓と笙の音が晩春の野を一つの祝いにつなぎます。",
      ko: "전통력 사월 초파일은 묘족이 민족 영웅과 조상의 은혜를 기리는 중요한 명절입니다. 검정 찰밥을 먹고 고운 옷을 입고 모여 노생을 불며 춤춥니다. 북소리와 피리 가락이 늦봄 들판을 하나의 경사로 잇습니다.",
      vi: "Mùng tám tháng Tư là ngày lễ quan trọng của người Miêu, tưởng nhớ anh hùng và ân tổ tiên. Người ta ăn cơm nếp đen, mặc đẹp họp mặt, thổi khèn lau, nhảy múa. Tiếng trống và khèn nối cánh đồng cuối xuân thành một ngày hội.",
    },
  }),
  packFestival({
    id: "ethnic-nadamu",
    pack: "ethnic",
    traditionalMonth: 6,
    traditionalDay: 4,
    titles: {
      "zh-CN": "那达慕",
      "zh-TW": "那達慕",
      en: "Naadam",
      ja: "那達慕",
      ko: "나담 축제",
      vi: "Hội Na Đạt Mộ",
    },
    hanzi: {
      "zh-CN": "那达慕",
      "zh-TW": "那達慕",
      en: "那達慕",
      ja: "那達慕",
      ko: "나담 祝祭",
      vi: "會那達慕",
    },
    introductions: {
      "zh-CN":
        "农历六月初四前后的那达慕，是蒙古族传统盛会，赛马、摔跤、射箭并举，兼有祭祀与聚会。草原上的竞技与欢歌，展现游牧生活的勇气、技艺与团结。",
      "zh-TW":
        "農曆六月初四前後的那達慕，是蒙古族傳統盛會，賽馬、摔跤、射箭並舉，兼有祭祀與聚會。草原上的競技與歡歌，展現遊牧生活的勇氣、技藝與團結。",
      en: "Around the fourth of the sixth traditional month, Naadam is a Mongol gathering of horse racing, wrestling, and archery, with rites and festivity. Contests and song on the steppe show the courage, skill, and fellowship of pastoral life.",
      ja: "伝統暦の六月四日前後の那達慕は、蒙古族の伝統の大祭で、競馬・相撲・弓射が行われ、祭祀と集いも伴います。草原の競技と歌声が、遊牧の暮らしの勇気・技・結束を示します。",
      ko: "전통력 유월 초나흘 무렵의 나담은 몽골족의 전통 큰잔치로, 경마·씨름·활쏘기가 함께 열리고 제의와 모임도 이어집니다. 초원의 경기와 노랫소리가 유목 생활의 용기와 솜씨, 단결을 드러냅니다.",
      vi: "Khoảng mùng bốn tháng Sáu, Hội Na Đạt Mộ là hội lớn truyền thống của người Mông Cổ, gồm đua ngựa, vật, bắn cung, kèm tế lễ và họp mặt. Thi đấu và tiếng hát trên thảo nguyên tỏ lòng dũng cảm, tài nghệ và đoàn kết của đời sống du mục.",
    },
  }),
  packFestival({
    id: "ethnic-guanmen",
    pack: "ethnic",
    traditionalMonth: 6,
    traditionalDay: 15,
    titles: {
      "zh-CN": "关门节",
      "zh-TW": "關門節",
      en: "Gate-Closing Festival",
      ja: "關門の節",
      ko: "관문절",
      vi: "Lễ đóng cửa",
    },
    hanzi: {
      "zh-CN": "关门节",
      "zh-TW": "關門節",
      en: "關門節",
      ja: "關門節",
      ko: "關門節",
      vi: "禮棟𨴦",
    },
    introductions: {
      "zh-CN":
        "农历六月十五傣族关门节，标志着雨安居的开始。僧俗持戒、礼佛听经，减少远行与嫁娶，专心修行与农事。佛寺钟鼓提醒人们在雨季守静、积善。",
      "zh-TW":
        "農曆六月十五傣族關門節，標誌著雨安居的開始。僧俗持戒、禮佛聽經，減少遠行與嫁娶，專心修行與農事。佛寺鐘鼓提醒人們在雨季守靜、積善。",
      en: "On the fifteenth of the sixth traditional month, the Dai Gate-Closing Festival opens the rains retreat. Monastics and laity keep precepts, honor the Buddha, and set aside long travel and weddings for practice and farm work. Temple drums ask for quiet virtue through the rainy season.",
      ja: "伝統暦の六月十五日の傣族關門の節は、雨安居の始まりを示します。僧俗が戒を守り仏を礼し経を聞き、遠出や婚儀を控え、修行と農に励みます。寺の鐘鼓が雨季の静けさと善行を促します。",
      ko: "전통력 유월 보름의 다이족 관문절은 우안거의 시작을 알립니다. 승려와 신도들이 계를 지키고 부처를 예배하며 경을 듣고, 먼 길과 혼례를 줄인 채 수행과 농사에 힘씁니다. 절의 종과 북이 장마철의 고요와 선행을 일깨웁니다.",
      vi: "Rằm tháng Sáu, Lễ đóng cửa của người Thái đánh dấu đầu mùa an cư. Tăng tục giữ giới, lễ Phật nghe kinh, giảm đi xa và cưới hỏi để chuyên tu và làm nông. Chuông trống chùa nhắc giữ tĩnh tâm, tích thiện trong mùa mưa.",
    },
  }),
  packFestival({
    id: "ethnic-huobajie",
    pack: "ethnic",
    traditionalMonth: 6,
    traditionalDay: 24,
    titles: {
      "zh-CN": "火把节",
      "zh-TW": "火把節",
      en: "Torch Festival",
      ja: "火把節",
      ko: "화파절",
      vi: "Lễ đuốc",
    },
    hanzi: {
      "zh-CN": "火把节",
      "zh-TW": "火把節",
      en: "火把節",
      ja: "火把節",
      ko: "火把節",
      vi: "禮燭",
    },
    introductions: {
      "zh-CN":
        "农历六月廿四是彝族、白族等民族的火把节。入夜后人们举火把巡游田间，歌舞欢庆，祈愿驱虫护稼、人畜平安。火光映照山寨，把盛夏的祈福燃成通宵的热闹。",
      "zh-TW":
        "農曆六月廿四是彝族、白族等民族的火把節。入夜後人們舉火把巡遊田間，歌舞歡慶，祈願驅蟲護稼、人畜平安。火光映照山寨，把盛夏的祈福燃成通宵的熱鬧。",
      en: "The twenty-fourth of the sixth traditional month is the Torch Festival of the Yi, Bai, and neighboring peoples. After dark, torches move through the fields with song and dance, asking protection for crops, people, and livestock. Firelight turns midsummer prayer into an all-night gathering.",
      ja: "伝統暦の六月二十四日は、彝族や白族などの火把節です。夜になると人々が松明を掲げ田畑を巡り、歌舞して虫を払い五穀と人畜の平安を祈ります。山里を照らす炎が、盛夏の願いを夜通しの喜びに変えます。",
      ko: "전통력 유월 스무나흘은 이족·바이족 등의 화파절입니다. 밤이 되면 횃불을 들고 밭을 돌며 노래하고 춤추며 해충을 쫓고 곡식과 사람과 가축의 평안을 빕니다. 산촌을 비추는 불빛이 한여름의 기원을 밤새 잔치로 만듭니다.",
      vi: "Hai mươi bốn tháng Sáu là Lễ đuốc của người Di, Bạch và các dân tộc gần. Đêm đến, mọi người cầm đuốc đi quanh đồng, múa hát, cầu trừ sâu hại, mùa màng và người vật bình an. Ánh lửa soi bản làng, biến lời cầu giữa hè thành hội thâu đêm.",
    },
  }),
  packFestival({
    id: "ethnic-kaimen",
    pack: "ethnic",
    traditionalMonth: 9,
    traditionalDay: 15,
    titles: {
      "zh-CN": "开门节",
      "zh-TW": "開門節",
      en: "Gate-Opening Festival",
      ja: "開門の節",
      ko: "개문절",
      vi: "Lễ mở cửa",
    },
    hanzi: {
      "zh-CN": "开门节",
      "zh-TW": "開門節",
      en: "開門節",
      ja: "開門節",
      ko: "開門節",
      vi: "禮𨷑𨴦",
    },
    introductions: {
      "zh-CN":
        "农历九月十五傣族开门节，标志雨安居结束。佛寺举行礼佛布施，恢复嫁娶与走访，欢庆收获与善功圆满。门扉重开，把雨季的静修化为秋日的团聚。",
      "zh-TW":
        "農曆九月十五傣族開門節，標誌雨安居結束。佛寺舉行禮佛布施，恢復嫁娶與走訪，歡慶收穫與善功圓滿。門扉重開，把雨季的靜修化為秋日的團聚。",
      en: "On the fifteenth of the ninth traditional month, the Dai Gate-Opening Festival ends the rains retreat. Temples hold offerings, weddings and visits resume, and communities celebrate harvest and completed merit. Opening the gate turns rainy-season stillness into autumn reunion.",
      ja: "伝統暦の九月十五日の傣族開門の節は、雨安居の終わりを示します。寺で礼仏と布施が行われ、婚儀や往来が再開し、収穫と善行の成就を祝います。門が再び開き、雨季の静修が秋の団らんに変わります。",
      ko: "전통력 구월 보름의 다이족 개문절은 우안거의 마침을 알립니다. 절에서 예불과 보시를 올리고 혼례와 왕래가 다시 이어지며 수확과 선행의 원만을 축하합니다. 문이 다시 열려 장마철의 고요한 수행이 가을의 모임으로 바뀝니다.",
      vi: "Rằm tháng Chín, Lễ mở cửa của người Thái đánh dấu hết mùa an cư. Chùa làm lễ dâng cúng, cưới hỏi và thăm viếng nối lại, mừng mùa gặt và công đức viên mãn. Cửa mở lại, biến sự tĩnh tu mùa mưa thành đoàn tụ mùa thu.",
    },
  }),
  packFestival({
    id: "ethnic-qiangnian",
    pack: "ethnic",
    traditionalMonth: 10,
    traditionalDay: 1,
    titles: {
      "zh-CN": "羌年",
      "zh-TW": "羌年",
      en: "Qiang New Year",
      ja: "羌年",
      ko: "강년",
      vi: "Tết người Khương",
    },
    hanzi: {
      "zh-CN": "羌年",
      "zh-TW": "羌年",
      en: "羌年",
      ja: "羌年",
      ko: "羌年",
      vi: "節𠊛羌",
    },
    introductions: {
      "zh-CN":
        "农历十月初一羌年，是羌族辞旧迎新的传统岁首。人们祭山神、跳萨朗、饮咂酒，感恩丰收与祖先护佑。碉楼与锅庄围起的欢庆，把一年的辛劳收束在感恩里。",
      "zh-TW":
        "農曆十月初一羌年，是羌族辭舊迎新的傳統歲首。人們祭山神、跳薩朗、飲咂酒，感恩豐收與祖先護佑。碉樓與鍋莊圍起的歡慶，把一年的辛勞收束在感恩裡。",
      en: "The first day of the tenth traditional month is Qiang New Year, the traditional year-opening of the Qiang people. Communities honor mountain deities, dance the Salang, drink zai wine, and give thanks for harvest and ancestral care. Celebration among watchtowers gathers a year's labor into gratitude.",
      ja: "伝統暦の十月一日の羌年は、羌族が旧を送り新を迎える伝統の歳首です。山の神を祀り円舞を踊り、咂酒を酌んで豊作と祖先の守りに感謝します。碉楼と輪踊りの祝いが、一年の労を感謝に集めます。",
      ko: "전통력 시월 초하루 강년은 강족이 묵은해를 보내고 새해를 맞는 전통 새해 명절입니다. 산신을 제사하고 살랑춤을 추며 술을 나누어 풍년과 조상의 가호에 감사드립니다. 누각과 둥근춤의 경사가 한 해의 수고를 감사로 모읍니다.",
      vi: "Mùng một tháng Mười là Tết người Khương, đầu năm truyền thống tiễn cũ đón mới. Người ta tế thần núi, nhảy Sa lang, uống rượu cảm tạ mùa màng và tổ tiên phù hộ. Niềm vui quanh tháp đá gom nhọc nhằn cả năm vào lòng biết ơn.",
    },
  }),
  packFestival({
    id: "ethnic-panwang",
    pack: "ethnic",
    traditionalMonth: 10,
    traditionalDay: 16,
    titles: {
      "zh-CN": "盘王节",
      "zh-TW": "盤王節",
      en: "King Pan Festival",
      ja: "盤王節",
      ko: "판왕절",
      vi: "Lễ Bàn Vương",
    },
    hanzi: {
      "zh-CN": "盘王节",
      "zh-TW": "盤王節",
      en: "盤王節",
      ja: "盤王節",
      ko: "盤王節",
      vi: "禮盤王",
    },
    introductions: {
      "zh-CN":
        "农历十月十六瑶族盘王节，纪念始祖盘王。人们唱盘王歌、跳长鼓舞，设宴祭祖，传承迁徙与开基的记忆。鼓点与古歌把族源故事传到下一代。",
      "zh-TW":
        "農曆十月十六瑤族盤王節，紀念始祖盤王。人們唱盤王歌、跳長鼓舞，設宴祭祖，傳承遷徙與開基的記憶。鼓點與古歌把族源故事傳到下一代。",
      en: "On the sixteenth of the tenth traditional month, the Yao King Pan Festival honors the ancestral King Pan. People sing King Pan songs, dance with long drums, and feast in ancestral rites that keep migration and founding memory alive. Drumbeats and old songs pass origin stories to the next generation.",
      ja: "伝統暦の十月十六日の瑶族盤王節は、始祖盤王を偲ぶ祭りです。盤王の歌を歌い長鼓の舞を舞い、宴を設けて祖先を祀り、移住と開基の記憶を伝えます。鼓の拍子と古歌が民族の源を次の世代へ届けます。",
      ko: "전통력 시월 열엿새의 야오족 판왕절은 시조 판왕을 기리는 날입니다. 판왕 노래를 부르고 장고춤을 추며 잔치를 차려 조상을 제사하고, 이주와 터전을 연 기억을 이어갑니다. 북장단과 옛노래가 겨레의 내력을 다음 세대에 전합니다.",
      vi: "Mười sáu tháng Mười, Lễ Bàn Vương của người Dao tưởng niệm thủy tổ Bàn Vương. Người ta hát bài Bàn Vương, múa trống dài, bày tiệc tế tổ, truyền nhớ chuyện thiên di và dựng nghiệp. Nhịp trống và cổ ca gửi câu chuyện nguồn gốc sang thế hệ sau.",
    },
  }),
];
