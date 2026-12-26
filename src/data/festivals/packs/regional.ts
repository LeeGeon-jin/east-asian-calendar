import { packFestival } from "./helpers";

/** Regional Chinese folk festivals with fixed traditional-calendar dates. */
export const REGIONAL_FESTIVALS = [
  packFestival({
    id: "regional-powu",
    pack: "regional",
    traditionalMonth: 1,
    traditionalDay: 5,
    titles: {
      "zh-CN": "破五",
      "zh-TW": "破五",
      en: "Welcoming the God of Wealth",
      ja: "破五",
      ko: "파오",
      vi: "Phá Ngũ",
    },
    hanzi: {
      "zh-CN": "破五",
      "zh-TW": "破五",
      en: "破五",
      ja: "破五",
      ko: "破五",
      vi: "破五",
    },
    introductions: {
      "zh-CN":
        "正月初五俗称破五，许多地方迎财神、开市营业，结束新年头几天的禁忌。人们吃饺子、祭拜财神，祈求新岁财源畅通。破除正月前几日的忌讳，把新年正式推向日常生计。",
      "zh-TW":
        "正月初五俗稱破五，許多地方迎財神、開市營業，結束新年前幾天的禁忌。人們吃餃子、祭拜財神，祈求新歲財源暢通。破除正月前幾日的忌諱，把新年正式推向日常生計。",
      en: "The fifth day of the first traditional month is called Breaking of the Fifth, when many regions welcome the God of Wealth and reopen shops after New Year taboos. Families eat dumplings and make offerings, asking for a prosperous year. The day lifts early-month restraints and returns the year to ordinary work.",
      ja: "正月五日は破五と呼ばれ、多くの土地で財神を迎え店を開き、年始の禁忌を解きます。餃子を食べて財神を祀り、新しい年の財の道が開くよう願います。正月初めの忌みを破って、日常の生業へ年を戻す日です。",
      ko: "정월 초닷새는 파오로 불리며, 많은 고장에서 재신을 맞이하고 가게를 열어 설 금기를 풉니다. 만두를 먹고 재신에게 빌어 새해 재물이 통하기를 바랍니다. 정월 초의 꺼림을 풀어 한 해를 일상 생업으로 되돌리는 날입니다.",
      vi: "Mùng năm tháng Giêng gọi là Phá Ngũ; nhiều nơi đón Thần Tài, mở cửa hàng, hết kỳ kiêng cữ đầu năm. Người ta ăn sủi cảo, cúng Thần Tài cầu nguồn lợi hanh thông. Ngày này phá những điều kiêng đầu tháng Giêng, đưa năm mới trở lại sinh kế thường ngày.",
    },
  }),
  packFestival({
    id: "regional-renri",
    pack: "regional",
    traditionalMonth: 1,
    traditionalDay: 7,
    titles: {
      "zh-CN": "人日·人胜节",
      "zh-TW": "人日·人勝節",
      en: "Renri Festival",
      ja: "人日（人勝節）",
      ko: "인승절",
      vi: "Ngày Người",
    },
    hanzi: {
      "zh-CN": "人日",
      "zh-TW": "人日",
      en: "人日·人勝節",
      ja: "人日",
      ko: "人勝節",
      vi: "𣈜𠊛",
    },
    introductions: {
      "zh-CN":
        "正月初七为人日，又称人胜节。古人以这天为人的生日，戴人胜、吃七宝羹，占天气以卜年成。把对人的珍重写进新年的第七日，祈愿人寿年丰。",
      "zh-TW":
        "正月初七為人日，又稱人勝節。古人以這天為人的生日，戴人勝、吃七寶羹，占天氣以卜年成。把對人的珍重寫進新年的第七日，祈願人壽年豐。",
      en: "The seventh of the first traditional month is People's Day, also called the Festival of Human Splendor. Tradition treats it as humanity's birthday: people wear paper ornaments, eat a seven-treasure broth, and read the weather for the harvest. Care for human life is written into the seventh day of the new year.",
      ja: "正月七日は人日、また人勝節とも呼ばれます。古くはこの日を人の誕生日とし、人勝を戴き七宝の羹を食べ、天候を占って年の実りを見ました。人を大切にする心を新年の七日に託し、長寿と豊年を願います。",
      ko: "정월 초이레는 인일, 또는 인승절이라 합니다. 옛사람은 이날을 사람의 생일로 여겨 인승을 달고 칠보죽을 먹으며 날씨로 한 해 농사를 점쳤습니다. 사람을 아끼는 마음을 새해 이렛날에 담아 장수와 풍년을 빕니다.",
      vi: "Mùng bảy tháng Giêng là Ngày Người, còn gọi Tiết Nhân Thắng. Xưa xem đây là sinh nhật của loài người: đeo nhân thắng, ăn canh thất bảo, xem trời đoán mùa. Lòng trân trọng con người được gửi vào ngày thứ bảy năm mới, cầu người sống lâu, năm được mùa.",
    },
  }),
  packFestival({
    id: "regional-tiangong",
    pack: "regional",
    traditionalMonth: 1,
    traditionalDay: 9,
    titles: {
      "zh-CN": "天公生",
      "zh-TW": "天公生",
      en: "Birthday of the Jade Emperor",
      ja: "天公生",
      ko: "천공생",
      vi: "Vía Ngọc Hoàng",
    },
    hanzi: {
      "zh-CN": "天公生",
      "zh-TW": "天公生",
      en: "天公生",
      ja: "天公生",
      ko: "天公生",
      vi: "𤽸玉皇",
    },
    introductions: {
      "zh-CN":
        "正月初九闽南、台湾等地称为天公生，纪念玉皇大帝诞辰。家户斋戒、搭天公坛、燃香点烛，祈求风调雨顺、阖家平安。与北方天仓习俗同日而意涵不同，沿海民间尤为郑重。",
      "zh-TW":
        "正月初九閩南、臺灣等地稱為天公生，紀念玉皇大帝誕辰。家戶齋戒、搭天公壇、燃香點燭，祈求風調雨順、闔家平安。與北方天倉習俗同日而意涵不同，沿海民間尤為鄭重。",
      en: "In Minnan, Taiwan, and nearby coasts, the ninth of the first traditional month is the Jade Emperor's birthday. Households keep a vegetarian day, raise an altar, and light incense for fair weather and family peace. It shares the date with northern granary customs but carries a distinct coastal devotion.",
      ja: "正月九日は福建南部や台湾などで天公生と呼ばれ、玉皇大帝の誕生日を記念します。家々は精進し祭壇を設け香を焚き、天候と一家の平安を祈ります。北方の天倉の習わしと同じ日でも意味が異なり、沿海ではとりわけ鄭重に行われます。",
      ko: "정월 초아흐레는 민남·대만 등지에서 천공생이라 하여 옥황대제의 탄신을 기립니다. 집집마다 재계하고 단을 차려 향을 피워 순조로운 날씨와 집안 평안을 빕니다. 북쪽의 천창 풍습과 같은 날이지만 뜻이 다르며, 바닷가 민간에서는 특히 정중히 지냅니다.",
      vi: "Mùng chín tháng Giêng, miền Mân Nam và Đài Loan gọi là vía Ngọc Hoàng. Nhà nhà trai giới, dựng bàn thiên công, thắp hương cầu mưa thuận gió hòa, gia đình bình an. Cùng ngày với tục Thiên Thương phương Bắc nhưng ý nghĩa khác, dân duyên hải giữ rất trang trọng.",
    },
  }),
  packFestival({
    id: "regional-zoubaibing",
    pack: "regional",
    traditionalMonth: 1,
    traditionalDay: 16,
    titles: {
      "zh-CN": "走百病",
      "zh-TW": "走百病",
      en: "Walking Off a Hundred Ills",
      ja: "走百病",
      ko: "주백병",
      vi: "Đi trăm bệnh",
    },
    hanzi: {
      "zh-CN": "走百病",
      "zh-TW": "走百病",
      en: "走百病",
      ja: "走百病",
      ko: "走百病",
      vi: "𠫾百病",
    },
    introductions: {
      "zh-CN":
        "正月十六许多地方有走百病、烤百病之俗。人们夜游桥梁街巷，或熏灸祛疾，祈求一年少病少灾。脚步与灯火把元宵后的余庆，化作对康健的祝愿。",
      "zh-TW":
        "正月十六許多地方有走百病、烤百病之俗。人們夜遊橋梁街巷，或燻灸祛疾，祈求一年少病少災。腳步與燈火把元宵後的餘慶，化作對康健的祝願。",
      en: "On the sixteenth of the first traditional month, many regions keep the custom of walking off a hundred ills, sometimes with warming fires. People stroll bridges and lanes at night, hoping for a year with little sickness. Steps and lamplight turn the days after the Lantern Festival into a wish for health.",
      ja: "正月十六日には、多くの土地で走百病や烤百病の習わしがあります。夜に橋や街路を歩き、あるいは火で患いを払って、一年の無病息災を願います。足音と灯火が元宵節のあとの余慶を、健康への祈りに変えます。",
      ko: "정월 열엿새에는 많은 고장에서 주백병·고백병의 풍습이 있습니다. 밤에 다리와 골목을 걷거나 불기운으로 병을 쫓아 한 해의 무병을 빕니다. 발걸음과 등불이 원소절 뒤의 남은 기쁨을 건강의 기원으로 바꿉니다.",
      vi: "Mười sáu tháng Giêng, nhiều nơi có tục đi trăm bệnh, hơ trăm bệnh. Người ta dạo cầu và phố đêm, hoặc hun lửa trừ bệnh, cầu cả năm ít ốm ít tai. Bước chân và ánh đèn hóa dư vui sau Nguyên tiêu thành lời cầu khỏe mạnh.",
    },
  }),
  packFestival({
    id: "regional-tianchuan",
    pack: "regional",
    traditionalMonth: 1,
    traditionalDay: 20,
    titles: {
      "zh-CN": "天穿日",
      "zh-TW": "天穿日",
      en: "Heaven-Mending Day",
      ja: "天穿日",
      ko: "천천일",
      vi: "Ngày Vá Trời",
    },
    hanzi: {
      "zh-CN": "天穿日",
      "zh-TW": "天穿日",
      en: "天穿日",
      ja: "天穿日",
      ko: "天穿日",
      vi: "𣈜𦀪𡗶",
    },
    introductions: {
      "zh-CN":
        "正月二十客家等地过天穿日，传说女娲补天。人家煎糕敬天、停针线，纪念补天之功，也寓意修补一年的缺口。甜香的煎堆里，藏着对圆满与安稳的期盼。",
      "zh-TW":
        "正月二十客家等地過天穿日，傳說女媧補天。人家煎糕敬天、停針線，紀念補天之功，也寓意修補一年的缺口。甜香的煎堆裡，藏著對圓滿與安穩的期盼。",
      en: "On the twentieth of the first traditional month, Hakka and neighboring communities keep Heaven-Mending Day, recalling Nüwa repairing the sky. Families fry cakes as offerings and pause needlework, honoring that repair and wishing gaps in the year be mended. Sweet fried cakes hold a hope for wholeness and calm.",
      ja: "正月二十日は客家などで天穿日とされ、女媧が天を補ったと伝えます。家々は揚げ菓子を供えて天を祭り針仕事を休み、補天の功を偲び一年の欠けを直す願いを込めます。甘い香りの菓子に、円満と安寧への望みがあります。",
      ko: "정월 스무날은 객가 등지에서 천천일로 지내며, 여와가 하늘을 기운 이야기를 전합니다. 집집마다 지짐을 부쳐 하늘에 올리고 바느질을 멈추어 보천의 공을 기리고 한 해의 빈틈을 메우기를 빕니다. 달콤한 지짐에 원만과 평안의 기대가 담깁니다.",
      vi: "Hai mươi tháng Giêng, người Khách Gia và nhiều nơi giữ Ngày Vá Trời, kể Nữ Oa vá trời. Nhà nhà chiên bánh cúng trời, nghỉ may vá, nhớ công vá trời và mong hàn gắn chỗ khuyết trong năm. Hương ngọt bánh chiên gửi ước mong viên mãn, an ổn.",
    },
  }),
  packFestival({
    id: "regional-mazu",
    pack: "regional",
    traditionalMonth: 3,
    traditionalDay: 23,
    titles: {
      "zh-CN": "妈祖诞",
      "zh-TW": "媽祖誕",
      en: "Mazu Birthday",
      ja: "媽祖誕",
      ko: "마조 탄신",
      vi: "Vía Thiên Hậu",
    },
    hanzi: {
      "zh-CN": "妈祖诞",
      "zh-TW": "媽祖誕",
      en: "媽祖誕",
      ja: "媽祖誕",
      ko: "媽祖 誕辰",
      vi: "𤽸天后",
    },
    introductions: {
      "zh-CN":
        "三月廿三妈祖诞辰，闽粤台及沿海渔商虔敬庆祝。庙会进香、抬轿巡境，祈求海不扬波、行旅平安。妈祖信仰把对海上生计的托付，写成一年一度的香火与锣鼓。",
      "zh-TW":
        "三月廿三媽祖誕辰，閩粵臺及沿海漁商虔敬慶祝。廟會進香、抬轎巡境，祈求海不揚波、行旅平安。媽祖信仰把對海上生計的託付，寫成一年一度的香火與鑼鼓。",
      en: "The twenty-third of the third traditional month is Mazu's birthday, kept devoutly in Fujian, Guangdong, Taiwan, and coastal fishing towns. Temple fairs, incense, and processions ask for calm seas and safe travel. Devotion to Mazu turns trust in seafaring livelihood into yearly drums and fragrant smoke.",
      ja: "三月二十三日は媽祖の誕生日で、福建・広東・台湾と沿海の漁師や商人が敬虔に祝います。廟会で進香し神輿を巡幸し、海の平穏と旅の平安を祈ります。媽祖への信仰が、海の生業への託しを一年一度の香と銅鑼、太鼓にします。",
      ko: "삼월 스무사흘은 마조 탄신으로, 복건·광둥·대만과 바닷가 어민·상인이 공경히 지냅니다. 묘회에서 향을 올리고 가마를 메고 돌며 바다가 잔잔하고 길이 평안하기를 빕니다. 마조 신앙이 바다 생업에 대한 부탁을 해마다의 향불과 징북으로 적습니다.",
      vi: "Hai mươi ba tháng Ba là vía Thiên Hậu (Mã Tổ); Phúc Kiến, Quảng Đông, Đài Loan và ngư dân, thương nhân duyên hải thành kính kỷ niệm. Hội đền dâng hương, rước kiệu cầu biển lặng, đường đi bình an. Tín ngưỡng Mã Tổ gửi sinh kế biển cả vào hương khói và trống chiêng thường niên.",
    },
  }),
  packFestival({
    id: "regional-shennong",
    pack: "regional",
    traditionalMonth: 4,
    traditionalDay: 26,
    titles: {
      "zh-CN": "神农大帝诞",
      "zh-TW": "神農大帝誕",
      en: "Shennong Birthday",
      ja: "神農大帝誕",
      ko: "신농대제 탄신",
      vi: "Vía Thần Nông",
    },
    hanzi: {
      "zh-CN": "神农诞",
      "zh-TW": "神農誕",
      en: "神農大帝誕",
      ja: "神農誕",
      ko: "神農大帝 誕辰",
      vi: "𤽸神農",
    },
    introductions: {
      "zh-CN":
        "四月廿六相传为神农大帝诞辰。药行、农户与庙宇祭拜尝百草的先农，祈求药食平安、五谷丰登。把对农耕与医药源头的感念，安放在春末夏初的香火里。",
      "zh-TW":
        "四月廿六相傳為神農大帝誕辰。藥行、農戶與廟宇祭拜嘗百草的先農，祈求藥食平安、五穀豐登。把對農耕與醫藥源頭的感念，安放在春末夏初的香火裡。",
      en: "The twenty-sixth of the fourth traditional month is kept as Shennong's birthday. Herb shops, farm households, and temples honor the farming ancestor who tasted the herbs, asking safe medicine and a rich harvest. Gratitude for the roots of farming and healing rests in late-spring incense.",
      ja: "四月二十六日は神農大帝の誕生日と伝えられます。薬舗や農家、廟が百草を味わった先農を祀り、薬食の平安と五穀の豊穣を祈ります。農と医の源への思いを、晩春初夏の香に託します。",
      ko: "사월 스물여섯은 신농대제의 탄신으로 전합니다. 약방과 농가, 사묘가 백초를 맛본 선농을 제사하며 약과 음식의 평안과 오곡 풍년을 빕니다. 농사와 의약의 뿌리에 대한 감사를 늦봄 초여름의 향불에 둡니다.",
      vi: "Hai mươi sáu tháng Tư tương truyền là vía Thần Nông. Hàng thuốc, nhà nông và đền miếu tế vị tiên nông nếm trăm cỏ, cầu thuốc ăn bình an, ngũ cốc bội thu. Lòng nhớ nguồn nông nghiệp và y dược gửi vào hương khói cuối xuân đầu hè.",
    },
  }),
  packFestival({
    id: "regional-guandimolao",
    pack: "regional",
    traditionalMonth: 5,
    traditionalDay: 13,
    titles: {
      "zh-CN": "关帝磨刀日",
      "zh-TW": "關帝磨刀日",
      en: "Guan Yu Sharpening Day",
      ja: "關帝磨刀の日",
      ko: "관제 마도일",
      vi: "Ngày mài đao Quan Đế",
    },
    hanzi: {
      "zh-CN": "关帝磨刀",
      "zh-TW": "關帝磨刀",
      en: "關帝磨刀日",
      ja: "關帝磨刀",
      ko: "關帝磨刀日",
      vi: "𣈜磨刀關帝",
    },
    introductions: {
      "zh-CN":
        "五月十三民间有关帝磨刀日之说，与关圣忠义护佑相连。商家行会祭关、整备器具，祈愿公道畅行、邪祟远避。磨刀之喻，提醒行事锋利而心存信义。",
      "zh-TW":
        "五月十三民間有關帝磨刀日之說，與關聖忠義護佑相連。商家行會祭關、整備器具，祈願公道暢行、邪祟遠避。磨刀之喻，提醒行事鋒利而心存信義。",
      en: "The thirteenth of the fifth traditional month is kept in folk custom as Guan Yu Sharpening Day, linked to Lord Guan's loyal protection. Guilds and shops honor Guan Yu and ready their tools, asking fairness and the warding off of harm. The sharpening image urges keen action kept within trust and righteousness.",
      ja: "五月十三日は民間で關帝磨刀の日とされ、關聖の忠義と加護に結びつきます。商家や同行が関公を祀り道具を整え、公道が通り災いが遠ざかるよう願います。刀を研ぐたとえは、鋭く働きつつ信義を失わないよう戒めます。",
      ko: "오월 열사흘은 민간에서 관제 마도일로 전하며, 관성제군의 충의와 가호에 이어집니다. 상점과 동업조합이 관공을 제사하고 연장을 닦아 공정이 통하고 사귀가 물러가기를 빕니다. 칼을 가는 비유는 날카롭게 일하되 신의를 지키라는 가르침입니다.",
      vi: "Mười ba tháng Năm, dân gian gọi Ngày mài đao Quan Đế, gắn với trung nghĩa và che chở của Quan Thánh. Thương hội cúng Quan, sửa soạn đồ nghề, cầu công đạo được nêu, tà khí tránh xa. Ví mài đao nhắc làm việc sắc bén mà giữ chữ tín.",
    },
  }),
  packFestival({
    id: "regional-shaiyi",
    pack: "regional",
    traditionalMonth: 6,
    traditionalDay: 6,
    titles: {
      "zh-CN": "晒衣节",
      "zh-TW": "曬衣節",
      en: "Festival of Airing Clothes and Books",
      ja: "晒衣節",
      ko: "쇄의절",
      vi: "Tiết Sái Y",
    },
    hanzi: {
      "zh-CN": "晒衣节",
      "zh-TW": "曬衣節",
      en: "曬衣節",
      ja: "晒衣節",
      ko: "曬衣節",
      vi: "節曬衣",
    },
    introductions: {
      "zh-CN":
        "六月初六是各地民间的晒衣节，与天贶节同日。江南等地在梅雨过后晾晒衣物、被褥、书籍和字画，寺院也会晒经，以去除潮气、防止虫蛀。许多地方还在这天制作酱料、晒制药材，借盛夏阳光保存一年所需的物品。",
      "zh-TW":
        "六月初六是各地民間的曬衣節，與天貺節同日。江南等地在梅雨過後晾曬衣物、被褥、書籍和字畫，寺院也會曬經，以去除潮氣、防止蟲蛀。許多地方還在這天製作醬料、曬製藥材，藉盛夏陽光保存一年所需的物品。",
      en: "The sixth day of the sixth traditional month is a regional day for airing clothes, observed on the same date as the Tiankuang Festival. After the rainy season, households in Jiangnan and elsewhere put clothing, bedding, books, calligraphy, and paintings out in the sun, while temples air their scriptures to prevent dampness and insect damage. Some communities also make fermented sauces or dry medicinal herbs, using the summer sunlight to preserve goods for the coming year.",
      ja: "六月六日は各地の民間で晒衣節と呼ばれ、天貺節と同じ日にあたります。江南などでは梅雨のあとに衣服や寝具、書物、書画を干し、寺院では経典を干して湿気や虫を防ぎます。味噌などの調味料を仕込み、薬草を干す土地もあり、夏の日差しを利用して一年分の品々を整えます。",
      ko: "유월 초엿새는 여러 지방에서 지내는 쇄의절로, 천황절과 같은 날입니다. 강남 등지에서는 장마가 끝난 뒤 옷과 이불, 책과 서화를 햇볕에 말리고, 절에서는 경전을 말려 습기와 벌레를 막습니다. 이날 장을 담그거나 약초를 말리는 곳도 있어, 한여름 햇볕으로 한 해 동안 쓸 물건을 간수합니다.",
      vi: "Mùng sáu tháng Sáu là Tiết Sái Y của nhiều vùng, trùng ngày với Tiết Thiên huống. Sau mùa mưa, các gia đình ở Giang Nam và nhiều nơi khác đem quần áo, chăn đệm, sách vở, tranh chữ ra phơi; chùa chiền cũng phơi kinh để tránh ẩm mốc và mối mọt. Có nơi còn làm tương hoặc phơi dược liệu, tận dụng nắng hè để bảo quản đồ dùng cho cả năm.",
    },
  }),
  packFestival({
    id: "regional-kaiguimen",
    pack: "regional",
    traditionalMonth: 7,
    traditionalDay: 1,
    titles: {
      "zh-CN": "开鬼门",
      "zh-TW": "開鬼門",
      en: "Opening of the Ghost Gate",
      ja: "開鬼門",
      ko: "개귀문",
      vi: "Mở cửa quỷ",
    },
    hanzi: {
      "zh-CN": "开鬼门",
      "zh-TW": "開鬼門",
      en: "開鬼門",
      ja: "開鬼門",
      ko: "開鬼門",
      vi: "𨷑𨴦鬼",
    },
    introductions: {
      "zh-CN":
        "七月初一民间称为开鬼门，鬼月由此开始。人家谨慎言行、祭祖施食，以礼安顿先人与无祀孤魂。开门之喻提醒慎终追远，以敬意度过整个七月。",
      "zh-TW":
        "七月初一民間稱為開鬼門，鬼月由此開始。人家謹慎言行、祭祖施食，以禮安頓先人與無祀孤魂。開門之喻提醒慎終追遠，以敬意度過整個七月。",
      en: "The first of the seventh traditional month is called Opening of the Ghost Gate, when the ghost month begins. Households speak carefully, offer to ancestors, and give food to unsettled spirits. The open-gate image asks reverence for the dead through the whole seventh month.",
      ja: "七月一日は民間で開鬼門と呼ばれ、鬼月の始まりです。家々は言行を慎み、祖先を祀り施食して、祀られぬ魂を礼をもって安んじます。門を開くたとえは、慎終追遠の心で七月を過ごすよう促します。",
      ko: "칠월 초하루는 민간에서 개귀문이라 하여 귀월이 시작됩니다. 집집마다 말과 행동을 삼가고 조상을 제사하며 시식을 베풀어 제사 없는 혼을 예로 위로합니다. 문을 연다는 비유는 신종추원의 마음으로 칠월을 보내라는 뜻입니다.",
      vi: "Mùng một tháng Bảy, dân gian gọi Mở cửa quỷ, khởi đầu tháng cô hồn. Nhà nhà thận trọng lời nói việc làm, tế tổ thí thực, lấy lễ an ủi tiên nhân và cô hồn vô tự. Ví mở cửa nhắc thận chung truy viễn, giữ lòng kính suốt tháng Bảy.",
    },
  }),
];
