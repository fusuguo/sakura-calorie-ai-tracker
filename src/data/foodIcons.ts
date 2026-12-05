/**
 * An offline icon library for food: one entry per food/drink concept, each
 * carrying the emoji it is drawn from and the keywords that map a food name to
 * it. `resolveIcon()` returns the first entry whose keywords appear in the
 * text — no AI, no network, just string matching, deliberately coarse: a dish
 * only needs one recognisable picture.
 *
 * The pictures are **Twemoji** (CC-BY 4.0) SVGs, renamed after the category and
 * downloaded into `public/icons/food` so the app looks identical on every
 * platform and works offline. `scripts/fetch-food-emoji.ts` regenerates them
 * from the `emoji` column below; see ATTRIBUTION.txt in that folder.
 *
 * Coverage: every Unicode food & drink emoji (the whole `Food & Drink` group)
 * plus edible animals, seafood, grains, seasoning and kitchen kit — the app has
 * no emoji-only fallback, so a missing picture is a missing category.
 */

export type FoodTone = "grain" | "protein" | "produce" | "drink" | "sweet" | "neutral";

export interface FoodIconCategory {
  /** Stable id, also the SVG filename. */
  id: string;
  /** The emoji this icon was rendered from, for fallback and for docs. */
  emoji: string;
  /** Chinese label for the category. */
  label: string;
  /** Colour group, used to tint the tile behind the glyph. */
  tone: FoodTone;
  /** Substrings (case-insensitive) that map a food name to this category. */
  keywords: string[];
}

/** Tailwind classes per colour group: the soft tile behind the emoji. */
export const TONE_STYLES: Record<FoodTone, { bg: string }> = {
  grain: { bg: "bg-note-butter" },
  protein: { bg: "bg-note-rose" },
  produce: { bg: "bg-note-mint" },
  drink: { bg: "bg-note-sky" },
  sweet: { bg: "bg-note-lavender" },
  neutral: { bg: "bg-paper-deep" },
};

// id | emoji | label | tone | keywords (comma separated)
type Row = [string, string, string, FoodTone, string];

/**
 * Ordered by priority: the first entry with a match wins. Dishes come before
 * ingredients, and near-misses are ordered deliberately, e.g.
 * - 沙拉酱 before 沙拉, so the dressing is not a salad.
 * - 番茄酱 before 番茄, so ketchup is not a tomato.
 * - 煎蛋 before 鸡蛋, so 番茄炒蛋 is the fried-egg icon.
 * - 培根/内脏 before 猪, so 猪肝 is offal and 火腿肠 is bacon.
 * - 西兰花 before 蔬菜, so 花菜 is broccoli and 大白菜 is a leafy green.
 * - 牛奶 before 牛肉, 油条 before 油, 糖醋排骨 before 糖.
 * Bare single characters (菜/饭/肉/蛋/鱼/水/茶) only appear on the most
 * generic entry of their family, which is why those entries sit near the end.
 */
const RAW: Row[] = [
  // ---- 调味（最先，避免 番茄酱→番茄、沙拉酱→沙拉）----
  [
    "sauce",
    "🥫",
    "酱料/调味",
    "neutral",
    "酱料,酱油,生抽,老抽,蚝油,番茄酱,辣椒酱,沙拉酱,芝麻酱,豆瓣酱,甜面酱,蒜蓉酱,咖喱酱,调味,佐料,seasoning,sauce,ketchup,soy sauce,mayo,vinegar",
  ],
  ["salt", "🧂", "盐", "neutral", "盐,食盐,salt"],
  [
    "oil",
    "🫗",
    "食用油",
    "neutral",
    "食用油,橄榄油,花生油,菜籽油,玉米油,大豆油,葵花籽油,芝麻油,植物油,香油,调和油,猪油,oil",
  ],

  // ---- 中式/亚洲主食与菜品 ----
  [
    "dumpling",
    "🥟",
    "饺子/包子",
    "grain",
    "饺子,水饺,蒸饺,煎饺,锅贴,馄饨,云吞,抄手,小笼包,小笼,包子,肉包,菜包,生煎,烧卖,烧麦,汤圆,元宵,dumpling,wonton,baozi,jiaozi,xiaolongbao",
  ],
  ["sushi", "🍣", "寿司/刺身", "grain", "寿司,刺身,生鱼片,手卷,sushi,sashimi"],
  ["onigiri", "🍙", "饭团", "grain", "饭团,紫菜包饭,onigiri,rice ball"],
  ["curry", "🍛", "咖喱饭", "grain", "咖喱,curry"],
  ["rice-cracker", "🍘", "米饼/锅巴", "grain", "米饼,仙贝,锅巴,米果,rice cracker"],
  ["fish-cake", "🍥", "鱼丸/鱼饼", "protein", "鱼丸,鱼饼,鱼豆腐,鱼糕,fish cake"],
  [
    "dango",
    "🍡",
    "团子/糖葫芦",
    "sweet",
    "糖葫芦,团子,糯米糍,麻薯,大福,dango,年糕,麻团,糖油粑粑,驴打滚,汤圆,元宵",
  ],
  ["oden", "🍢", "关东煮/烤串", "protein", "关东煮,串串,烤串,撸串,串,oden,skewer,kebab"],
  [
    "bento",
    "🍱",
    "便当/盒饭",
    "grain",
    "便当,盒饭,套餐,快餐,自热,工作餐,bento,lunch box,meal prep",
  ],
  ["takeout", "🥡", "外卖/打包", "grain", "外卖,打包,外带,takeout,takeaway"],
  ["mooncake", "🥮", "月饼", "sweet", "月饼,mooncake"],
  ["zongzi", "🫔", "粽子", "grain", "粽子,zongzi"],
  [
    "meatball",
    "🧆",
    "丸子/炸物",
    "protein",
    "肉丸,丸子,素丸,炸丸,狮子头,四喜丸,meatball,falafel,鸡米花",
  ],
  ["wrap", "🥙", "卷饼/肉夹馍", "grain", "卷饼,肉夹馍,手抓饼,wrap,shawarma,doner,烤包子"],
  ["taco", "🌮", "塔可", "grain", "塔可,玉米卷,taco"],
  ["burrito", "🌯", "墨西哥卷", "grain", "burrito,墨西哥卷饼,春卷"],
  [
    "congee",
    "🥣",
    "粥/汤/麦片",
    "grain",
    "粥,稀饭,汤,羹,浓汤,煲,燕麦粥,麦片粥,早餐麦片,congee,porridge,soup,broth,granola,腌笃鲜,老鸭汤,罗宋汤,酸辣汤,味噌汤,紫菜蛋花汤",
  ],
  ["rice", "🍚", "米饭", "grain", "米饭,白饭,盖饭,炒饭,拌饭,煲仔饭,饭,rice,扬州炒饭"],
  [
    "noodles",
    "🍜",
    "面条/粉",
    "grain",
    "面条,拉面,米线,米粉,炒面,拌面,汤面,焖面,凉面,凉皮,面片,刀削面,乌冬,方便面,螺蛳粉,酸辣粉,牛肉面,挂面,肠粉,河粉,粿条,粉丝,宽粉,红薯粉,noodle,ramen,pho,udon,拉皮,炸酱面,热干面,担担面,小面",
  ],
  ["spaghetti", "🍝", "意面", "grain", "意面,意大利面,通心粉,pasta,spaghetti,macaroni"],
  [
    "stirfry",
    "🥘",
    "炒菜/干锅",
    "grain",
    "炒菜,小炒,干锅,铁板,家常菜,stir fry,stir-fry,saute,地三鲜",
  ],
  [
    "hotpot",
    "🫕",
    "火锅",
    "protein",
    "火锅,麻辣烫,冒菜,砂锅,焖锅,香锅,打边炉,hotpot,hot pot,fondue",
  ],
  [
    "stew",
    "🍲",
    "炖菜/卤味",
    "protein",
    "炖,焖,卤,煲汤,卤味,stew,braise,curry pot,卤煮,铁锅炖,猪肉炖粉条,酸菜白肉",
  ],

  // ---- 西式主食与快餐 ----
  ["popcorn", "🍿", "爆米花/薯片", "sweet", "爆米花,薯片,虾片,膨化,零食,popcorn,chips"],
  ["fries", "🍟", "薯条", "grain", "薯条,炸薯,fries"],
  ["pizza", "🍕", "披萨", "grain", "披萨,比萨,匹萨,pizza"],
  ["burger", "🍔", "汉堡", "grain", "汉堡,汉堡包,巨无霸,burger,hamburger"],
  ["hotdog", "🌭", "热狗", "grain", "热狗,hot dog"],
  ["sandwich", "🥪", "三明治", "grain", "三明治,帕尼尼,sandwich"],
  [
    "bread",
    "🍞",
    "面包/吐司",
    "grain",
    "面包,吐司,全麦面包,白吐司,馒头,花卷,toast,bread,bun,mantou",
  ],
  ["baguette", "🥖", "法棍/油条", "grain", "法棍,长棍,欧包,油条,baguette,ciabatta"],
  ["bagel", "🥯", "贝果", "grain", "贝果,bagel"],
  ["croissant", "🥐", "可颂/牛角包", "grain", "可颂,牛角包,起酥,croissant"],
  [
    "flatbread",
    "🫓",
    "饼/馕/煎饼",
    "grain",
    "煎饼,烙饼,葱油饼,手抓饼,鸡蛋灌饼,馕,烧饼,春饼,馅饼,大饼,锅盔,flatbread,naan,pita,roti,煎饼果子",
  ],
  ["pretzel", "🥨", "麻花/椒盐卷", "grain", "麻花,椒盐卷,pretzel"],
  ["pancake", "🥞", "松饼/煎饼果子", "grain", "松饼,煎饼果子,铜锣烧,pancake,hotcake"],
  ["waffle", "🧇", "华夫饼", "grain", "华夫,waffle"],
  [
    "wheat",
    "🌾",
    "燕麦/杂粮/面粉",
    "grain",
    "全麦,燕麦,麦片,面粉,荞麦,杂粮,粗粮,谷物,青稞,oat,cereal,flour,wheat,grain,小米,藜麦,大麦,薏米",
  ],
  ["corn", "🌽", "玉米", "grain", "玉米,苞米,玉米粒,corn"],
  ["sunflower", "🌻", "葵花籽/瓜子", "protein", "葵花籽,瓜子,葵瓜子,sunflower seed"],
  ["sweet-potato", "🍠", "红薯/紫薯", "grain", "红薯,地瓜,番薯,紫薯,芋头,山药,sweet potato,yam"],
  ["potato", "🥔", "土豆", "grain", "土豆,马铃薯,薯泥,potato"],

  // ---- 沙拉（在酱料之后）----
  ["salad", "🥗", "沙拉/凉拌", "produce", "沙拉,色拉,凉拌,轻食,salad,凉皮,大拉皮"],

  // ---- 甜点与零食 ----
  ["birthday-cake", "🎂", "生日蛋糕", "sweet", "生日蛋糕,birthday cake"],
  ["cake", "🍰", "蛋糕", "sweet", "蛋糕,慕斯,提拉米苏,千层,芝士蛋糕,舒芙蕾,cake,cheesecake,泡芙"],
  ["cupcake", "🧁", "纸杯蛋糕", "sweet", "纸杯蛋糕,马芬,杯子蛋糕,cupcake,muffin"],
  ["pie", "🥧", "派/挞", "sweet", "蛋挞,派,挞,pie,tart"],
  ["cookie", "🍪", "饼干", "sweet", "饼干,曲奇,威化,苏打饼,cookie,biscuit"],
  ["donut", "🍩", "甜甜圈", "sweet", "甜甜圈,多拿滋,donut,doughnut"],
  ["chocolate", "🍫", "巧克力", "sweet", "巧克力,黑巧,白巧,脏脏包,可可,chocolate"],
  [
    "candy",
    "🍬",
    "糖果",
    "sweet",
    "糖果,软糖,硬糖,牛轧糖,棉花糖,太妃糖,果冻,白糖,白砂糖,红糖,冰糖,砂糖,糖霜,candy,gummy",
  ],
  ["lollipop", "🍭", "棒棒糖", "sweet", "棒棒糖,lollipop"],
  ["ice-cream", "🍨", "冰淇淋", "sweet", "冰淇淋,冰激凌,圣代,ice cream"],
  ["soft-serve", "🍦", "甜筒/雪糕", "sweet", "甜筒,雪糕,蛋筒,soft serve"],
  [
    "shaved-ice",
    "🍧",
    "刨冰/冰沙",
    "sweet",
    "刨冰,冰沙,沙冰,思慕雪,奶昔,西米露,杨枝甘露,shaved ice,smoothie,milkshake",
  ],
  [
    "custard",
    "🍮",
    "布丁/奶冻",
    "sweet",
    "布丁,奶冻,焦糖布丁,flan,pudding,custard,烧仙草,龟苓膏,双皮奶,豆花",
  ],
  ["honey", "🍯", "蜂蜜", "sweet", "蜂蜜,蜜糖,蜂糖,honey"],
  ["fortune-cookie", "🥠", "蛋卷/幸运饼", "sweet", "幸运饼,蛋卷,瑞士卷,蛋糕卷,fortune cookie"],

  // ---- 蛋奶豆与坚果 ----
  [
    "fried-egg",
    "🍳",
    "煎蛋/炒蛋",
    "protein",
    "煎蛋,炒蛋,荷包蛋,蛋饼,蒸蛋,蛋羹,蛋花,厚蛋烧,omelette,scrambled egg",
  ],
  ["egg", "🥚", "鸡蛋", "protein", "鸡蛋,鸭蛋,鹌鹑蛋,水煮蛋,溏心蛋,茶叶蛋,蛋,egg"],
  ["cheese", "🧀", "奶酪", "protein", "奶酪,芝士,起司,干酪,cheese"],
  ["butter", "🧈", "黄油/奶油", "protein", "黄油,奶油,淡奶油,butter"],
  [
    "sprout",
    "🌱",
    "豆芽/芽菜/笋",
    "produce",
    "豆芽,芽菜,芦笋,笋,香椿,蒜苗,sprout,asparagus,bamboo shoot",
  ],
  [
    "beans",
    "🫘",
    "豆制品/豆类",
    "protein",
    "豆腐,豆干,豆皮,腐竹,豆花,黄豆,黑豆,红豆,绿豆,鹰嘴豆,扁豆,豆腐脑,tofu,soy,edamame,lentil",
  ],
  [
    "milk",
    "🥛",
    "牛奶/酸奶",
    "protein",
    "牛奶,羊奶,鲜奶,纯奶,奶粉,酸奶,优格,乳饮,乳清,milk,yogurt,yoghurt,dairy",
  ],
  [
    "peanuts",
    "🥜",
    "花生/坚果",
    "protein",
    "花生,杏仁,坚果,花生酱,瓜子,葵花籽,peanut,nut,almond,亚麻籽,奇亚籽,南瓜子,松子,榛子,开心果,腰果,芝麻",
  ],
  [
    "chestnut",
    "🌰",
    "栗子/核桃",
    "protein",
    "栗子,板栗,核桃,榛子,腰果,松子,开心果,夏威夷果,chestnut,walnut,hazelnut,cashew,pistachio",
  ],
  ["formula", "🍼", "奶粉/蛋白粉", "neutral", "奶粉冲,蛋白粉,代餐,增肌粉,formula,protein powder"],
  ["supplement", "💊", "补剂/维生素", "neutral", "维生素,钙片,鱼油,保健品,补剂,supplement,vitamin"],

  [
    "bubble-tea",
    "🧋",
    "奶茶",
    "drink",
    "奶茶,波霸,奶盖,珍珠奶茶,杨枝甘露,boba,bubble tea,milk tea",
  ],
  // ---- 肉与家禽（培根/内脏在 猪 之前）----
  [
    "bacon",
    "🥓",
    "培根/香肠/火腿",
    "protein",
    "培根,香肠,腊肠,火腿,火腿肠,午餐肉,肉肠,sausage,bacon,ham,salami",
  ],
  [
    "offal",
    "🫀",
    "内脏",
    "protein",
    "内脏,猪肝,鸡肝,鸭肝,腰花,猪肚,肥肠,猪心,毛肚,百叶,offal,liver,牛肝,牛舌,牛肚,肺片,夫妻肺片",
  ],
  [
    "pork",
    "🍖",
    "猪肉/排骨",
    "protein",
    "猪,排骨,五花,里脊,红烧肉,回锅肉,肉丝,肉片,叉烧,猪蹄,水煮肉,pork,rib,锅包肉,溜肉段,咕咾肉,木须肉,东坡肉,红烧排骨,糖醋里脊",
  ],
  [
    "poultry",
    "🍗",
    "鸡腿/烤鸡",
    "protein",
    "鸡腿,鸡翅,鸡排,炸鸡,烤鸡,白切鸡,鸡爪,鸡柳,鸡块,鸡丁,宫保鸡丁,鸡胸,鸡丝,鸡米花,chicken,drumstick,大盘鸡,黄焖鸡,辣子鸡,口水鸡,叫花鸡,盐焗鸡,小鸡炖蘑菇",
  ],
  ["chicken", "🐔", "鸡肉/整鸡", "protein", "鸡肉,土鸡,三黄鸡,公鸡,母鸡,整鸡,鸡汤,hen,rooster"],
  ["steak", "🥩", "牛排", "protein", "牛排,牛柳,西冷,菲力,肉眼,steak"],
  ["beef", "🐄", "牛肉", "protein", "牛肉,牛腩,肥牛,beef,牛腱,牛展,牛柳"],
  ["lamb", "🐑", "羊肉", "protein", "羊肉,羔羊,羊排,羊蝎子,lamb,mutton,羊腿,羊脖"],
  ["goat", "🐐", "山羊肉/羊奶", "protein", "山羊肉,山羊,goat"],
  ["duck", "🦆", "鸭肉", "protein", "鸭,烤鸭,鸭腿,鸭脖,duck"],
  ["goose", "🦢", "鹅肉", "protein", "鹅,goose"],
  ["turkey", "🦃", "火鸡", "protein", "火鸡,turkey"],
  ["rabbit", "🐇", "兔肉", "protein", "兔肉,兔,rabbit"],
  ["venison", "🦌", "鹿肉", "protein", "鹿肉,鹿,venison"],
  ["boar", "🐗", "野味/野猪", "protein", "野猪,野味,boar,game meat"],
  ["camel", "🐫", "骆驼肉", "protein", "骆驼,驼肉,camel"],
  ["llama", "🦙", "羊驼肉", "protein", "羊驼,llama,alpaca"],
  ["bison", "🦬", "野牛肉", "protein", "野牛,bison,buffalo"],
  ["bone", "🦴", "骨汤/骨头", "protein", "骨汤,骨头,大骨,牛骨,猪骨,bone broth"],
  ["blood", "🩸", "血制品", "protein", "鸭血,猪血,血豆腐,毛血旺,blood"],
  ["frog", "🐸", "牛蛙", "protein", "牛蛙,田鸡,frog"],
  ["turtle", "🐢", "甲鱼", "protein", "甲鱼,乌龟,王八,turtle"],
  ["snake", "🐍", "蛇肉", "protein", "蛇肉,蛇,snake"],
  ["lizard", "🦎", "蜥蜴", "protein", "蜥蜴,四脚蛇,lizard"],
  ["scorpion", "🦂", "蝎子", "protein", "蝎子,scorpion"],
  ["insect", "🦗", "昆虫食品", "protein", "昆虫,蝗虫,蚂蚱,蜂蛹,insect,cricket"],
  ["silkworm", "🐛", "蚕蛹/虫草", "protein", "蚕蛹,虫草,竹虫,silkworm"],
  ["bee", "🐝", "蜂产品", "protein", "蜂王浆,蜂花粉,蜂巢,蜂产品,bee"],
  ["ant", "🐜", "蚂蚁上树", "protein", "蚂蚁上树,ant"],
  ["pigeon", "🕊️", "乳鸽", "protein", "乳鸽,鸽子,鸽,pigeon,squab"],
  ["crocodile", "🐊", "鳄鱼肉", "protein", "鳄鱼,crocodile,alligator"],

  // ---- 水产 ----
  ["squid", "🦑", "鱿鱼", "protein", "鱿鱼,墨鱼,花枝,squid,cuttlefish"],
  ["octopus", "🐙", "章鱼", "protein", "章鱼,八爪鱼,octopus"],
  [
    "fish",
    "🐟",
    "鱼类",
    "protein",
    "鱼,三文鱼,金枪鱼,带鱼,鲈鱼,鲫鱼,鳕鱼,秋刀鱼,草鱼,fish,salmon,tuna,cod,清蒸鲈鱼,水煮鱼,酸菜鱼,剁椒鱼头",
  ],
  ["sea-fish", "🐠", "海鱼", "protein", "海鱼,石斑,鲳鱼,黄花鱼,多宝鱼,sea fish,grouper"],
  ["blowfish", "🐡", "河豚", "protein", "河豚,puffer,blowfish"],
  ["shark", "🦈", "鲨鱼/鱼翅", "protein", "鲨鱼,鱼翅,shark,fin"],
  ["whale", "🐳", "鲸", "protein", "鲸鱼,鲸肉,whale"],
  ["shrimp", "🍤", "虾", "protein", "虾,虾仁,皮皮虾,prawn,shrimp"],
  ["crab", "🦀", "蟹", "protein", "蟹,大闸蟹,蟹黄,蟹肉,crab"],
  ["lobster", "🦞", "龙虾", "protein", "龙虾,lobster"],
  ["oyster", "🦪", "生蚝", "protein", "生蚝,牡蛎,oyster"],
  [
    "shellfish",
    "🐚",
    "贝类",
    "protein",
    "蛤,贝,扇贝,海虹,蚬,花甲,海参,鲍鱼,shellfish,clam,mussel,scallop,abalone",
  ],
  ["snail", "🐌", "螺", "protein", "螺,田螺,螺蛳,snail,conch"],
  ["jellyfish", "🪼", "海蜇", "protein", "海蜇,水母,jellyfish"],
  ["seaweed", "🍃", "海带/紫菜", "produce", "海带,紫菜,裙带,海藻,海苔,seaweed,nori,kelp"],

  // ---- 蔬菜与菌藻（西兰花在 蔬菜 之前）----
  ["broccoli", "🥦", "西兰花/花菜", "produce", "西兰花,花菜,菜花,broccoli,cauliflower"],
  [
    "leafy-green",
    "🥬",
    "青菜/叶菜",
    "produce",
    "青菜,菠菜,生菜,白菜,油菜,卷心菜,芹菜,韭菜,菜心,空心菜,茼蒿,苋菜,芥蓝,油麦菜,蔬菜,菜,leafy,spinach,lettuce,cabbage,kale,西芹,百合,手撕包菜,醋溜白菜,蒜蓉菠菜",
  ],
  ["carrot", "🥕", "萝卜", "produce", "胡萝卜,白萝卜,萝卜,carrot,radish"],
  ["tomato", "🍅", "番茄", "produce", "番茄,西红柿,tomato"],
  ["eggplant", "🍆", "茄子", "produce", "茄子,eggplant"],
  ["cucumber", "🥒", "黄瓜", "produce", "黄瓜,青瓜,cucumber,南瓜,冬瓜,西葫芦,丝瓜,苦瓜"],
  ["bell-pepper", "🫑", "青椒/彩椒", "produce", "青椒,彩椒,柿子椒,尖椒,bell pepper"],
  ["chili", "🌶️", "辣椒", "produce", "辣椒,小米辣,泡椒,剁椒,朝天椒,chili,chilli,jalapeno"],
  ["onion", "🧅", "洋葱/葱", "produce", "洋葱,大葱,小葱,香葱,葱,onion,scallion,leek"],
  ["garlic", "🧄", "蒜", "produce", "蒜,garlic"],
  ["ginger", "🫚", "姜", "produce", "姜,ginger"],
  ["peas", "🫛", "豌豆/豆角", "produce", "豌豆,豆角,四季豆,荷兰豆,毛豆,pea,green bean"],
  ["avocado", "🥑", "牛油果", "produce", "牛油果,鳄梨,avocado"],
  ["olive", "🫒", "橄榄", "produce", "橄榄,olive"],
  [
    "mushroom",
    "🍄",
    "菌菇/木耳",
    "produce",
    "蘑菇,香菇,木耳,银耳,菌,金针菇,平菇,杏鲍菇,口蘑,茶树菇,mushroom,fungus",
  ],
  ["porcini", "🍄‍🟫", "牛肝菌/松茸", "produce", "牛肝菌,松茸,干香菇,菌干,porcini,truffle"],
  [
    "root-veg",
    "🫜",
    "根茎/甜菜",
    "produce",
    "甜菜,芜菁,根芹,根茎类,beet,turnip,parsnip,莲藕,藕,山药,芋头",
  ],
  [
    "herb",
    "🌿",
    "香草/香菜",
    "produce",
    "香草,香菜,罗勒,薄荷,迷迭香,九层塔,herb,basil,mint,cilantro",
  ],

  // ---- 饮品（在水果之前，方便橙汁→果汁）----
  [
    "coffee",
    "☕",
    "咖啡",
    "drink",
    "咖啡,拿铁,美式,摩卡,卡布,浓缩,冷萃,意式,coffee,latte,espresso,americano,cappuccino",
  ],
  ["tea", "🍵", "茶", "drink", "茶,绿茶,红茶,乌龙,普洱,茉莉,tea,matcha"],
  ["teapot", "🫖", "花草茶/茶具", "drink", "花茶,水果茶,茶包,茶壶,teapot"],
  [
    "soda",
    "🥤",
    "汽水/可乐",
    "drink",
    "可乐,雪碧,汽水,芬达,美年达,饮料,苏打水,cola,soda,soft drink,sparkling",
  ],
  ["juice", "🧃", "果汁", "drink", "果汁,橙汁,苹果汁,蔬菜汁,椰汁,juice,nectar"],
  [
    "water",
    "🚰",
    "水",
    "drink",
    "白开水,矿泉水,纯净水,饮用水,白水,凉白开,喝水,water,mineral water",
  ],
  ["beer", "🍺", "啤酒", "drink", "啤酒,扎啤,精酿,果啤,beer,ale,lager"],
  ["beers", "🍻", "干杯/畅饮", "drink", "干杯,畅饮,酒局,cheers"],
  ["wine", "🍷", "葡萄酒", "drink", "红酒,葡萄酒,白葡萄酒,wine"],
  ["champagne", "🥂", "香槟/起泡酒", "drink", "香槟,起泡酒,气泡酒,champagne,prosecco"],
  ["champagne-bottle", "🍾", "开瓶/庆祝", "drink", "开瓶,庆祝,庆功,champagne bottle"],
  ["cocktail", "🍸", "鸡尾酒", "drink", "鸡尾酒,调酒,cocktail,mocktail"],
  ["tropical", "🍹", "热带特调", "drink", "莫吉托,热带饮,果味酒,mojito,tropical drink"],
  [
    "whiskey",
    "🥃",
    "烈酒",
    "drink",
    "威士忌,伏特加,白兰地,烈酒,朗姆,金酒,whisky,whiskey,vodka,brandy,rum,gin",
  ],
  ["sake", "🍶", "白酒/清酒", "drink", "白酒,黄酒,米酒,清酒,烧酒,泡酒,药酒,sake,baijiu"],
  ["mate", "🧉", "能量饮/运动饮", "drink", "能量饮,运动饮料,马黛,mate,energy drink"],
  ["ice", "🧊", "冰块/冰饮", "drink", "冰块,加冰,冰饮,冰镇,iced,ice cube"],

  // ---- 水果 ----
  [
    "apple",
    "🍎",
    "苹果/水果",
    "produce",
    "苹果,水果,荔枝,柿子,石榴,枇杷,火龙果,杨梅,apple,fruit,龙眼,桂圆,山楂,无花果",
  ],
  ["green-apple", "🍏", "青苹果", "produce", "青苹果,green apple"],
  ["pear", "🍐", "梨", "produce", "梨,雪梨,香梨,pear"],
  ["kiwi", "🥝", "猕猴桃", "produce", "猕猴桃,奇异果,kiwi"],
  ["peach", "🍑", "桃", "produce", "桃,水蜜桃,油桃,黄桃,peach,nectarine,李子,杏,杏子,梅子"],
  ["cherry", "🍒", "樱桃", "produce", "樱桃,车厘子,cherry"],
  ["strawberry", "🍓", "草莓", "produce", "草莓,strawberry"],
  ["blueberry", "🫐", "蓝莓/莓果", "produce", "蓝莓,树莓,桑葚,蔓越莓,莓,blueberry,berry,raspberry"],
  ["grapes", "🍇", "葡萄", "produce", "葡萄,提子,葡萄干,grape,raisin"],
  ["melon", "🍈", "蜜瓜/香瓜", "produce", "哈密瓜,甜瓜,香瓜,蜜瓜,melon,honeydew"],
  ["watermelon", "🍉", "西瓜", "produce", "西瓜,watermelon"],
  [
    "tangerine",
    "🍊",
    "橙/橘",
    "produce",
    "橙,橘,柑,柑橘,tangerine,orange,mandarin,柚子,文旦,pomelo",
  ],
  ["lemon", "🍋", "柠檬", "produce", "柠檬,lemon"],
  ["lime", "🍋‍🟩", "青柠", "produce", "青柠,lime"],
  ["banana", "🍌", "香蕉", "produce", "香蕉,banana"],
  ["pineapple", "🍍", "菠萝", "produce", "菠萝,凤梨,pineapple"],
  [
    "mango",
    "🥭",
    "芒果",
    "produce",
    "芒果,榴莲,菠萝蜜,山竹,百香果,番石榴,释迦,杨桃,mango,durian,jackfruit,mangosteen,木瓜,番木瓜",
  ],
  ["coconut", "🥥", "椰子", "produce", "椰子,椰肉,椰奶,椰浆,coconut"],

  // ---- 容器、厨具与其他 ----
  ["jar", "🫙", "罐装/果酱", "neutral", "罐头,罐装,果酱,腌渍,蜜饯,canned,jar,jam"],
  [
    "amphora",
    "🏺",
    "腌菜/坛子",
    "neutral",
    "腌菜,酸菜,泡菜,咸菜,酸黄瓜,腌黄瓜,坛子,amphora,kimchi,gherkin",
  ],
  ["basket", "🧺", "食材/备菜", "neutral", "食材,备菜,采购,basket,grocery"],
  ["cart", "🛒", "超市/买菜", "neutral", "超市,买菜,购物,grocery,supermarket"],
  ["bottle", "🧴", "瓶装饮料", "neutral", "瓶装,瓶,罐装,bottle,bottled"],
  ["fire", "🔥", "烧烤/烤肉", "neutral", "烧烤,烤肉,烤,bbq,barbecue,grill,roast,charcoal"],
  ["steam", "♨️", "蒸/热食", "neutral", "蒸,热食,清淡,steam,steamed,烧麦,肠粉,小笼包"],
  ["drop", "💧", "补水", "neutral", "补水,水分,hydration,hydrate"],
  ["plate", "🍽️", "餐盘/餐具", "neutral", "餐盘,餐,拼盘,plate,tableware,dish"],
  ["cutlery", "🍴", "刀叉", "neutral", "刀叉,餐具,cutlery,fork"],
  ["spoon", "🥄", "勺子", "neutral", "勺,汤匙,spoon"],
  ["chopsticks", "🥢", "筷子", "neutral", "筷子,chopsticks"],
  ["knife", "🔪", "刀具/切", "neutral", "刀,切,剁,knife"],
  ["cook", "🧑‍🍳", "做饭/烹饪", "neutral", "做饭,烹饪,下厨,自制,homemade,cook"],
];

export const FOOD_ICON_CATEGORIES: FoodIconCategory[] = RAW.map(
  ([id, emoji, label, tone, keywords]) => ({
    id,
    emoji,
    label,
    tone,
    keywords: keywords.split(",").map((k) => k.trim()),
  }),
);

/** The plate-and-cutlery icon, used when nothing matches. */
export const DEFAULT_ICON = "plate";

const DEFAULT_CATEGORY: FoodIconCategory = {
  id: DEFAULT_ICON,
  emoji: "🍽️",
  label: "餐食",
  tone: "neutral",
  keywords: [],
};

/** Web path to a category's SVG, relative to the app's base. */
export function iconPath(id: string): string {
  return `./icons/food/${id}.svg`;
}

const ASCII_WORD = /^[\w .'-]+$/;

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Chinese keywords are substrings; English ones are whole words, otherwise
 * "eggplant" would hit "egg", "pear" would hit "pea" and "watermelon" would hit
 * "water". Built once per category, lazily.
 */
const MATCHERS = new Map<string, (haystack: string) => boolean>();

function matcherFor(keyword: string): (haystack: string) => boolean {
  const cached = MATCHERS.get(keyword);
  if (cached) return cached;
  const lower = keyword.toLowerCase();
  const matcher = ASCII_WORD.test(lower)
    ? (haystack: string) => new RegExp(`(?<![\\w-])${escapeRegExp(lower)}(?![\\w-])`).test(haystack)
    : (haystack: string) => haystack.includes(lower);
  MATCHERS.set(keyword, matcher);
  return matcher;
}

/**
 * Pick the category for a food name (or a whole meal's text). Matching is
 * case-insensitive and stops at the first category hit.
 */
export function resolveIcon(text: string | undefined): FoodIconCategory {
  const haystack = text?.trim().toLowerCase();
  if (!haystack) return DEFAULT_CATEGORY;
  for (const category of FOOD_ICON_CATEGORIES) {
    if (category.keywords.some((k) => k && matcherFor(k)(haystack))) return category;
  }
  return DEFAULT_CATEGORY;
}

/** How many pictures one meal tile shows at most. */
export const MAX_GLYPHS = 4;

/**
 * Pictures for a meal made of several foods. Each food is resolved on its own,
 * duplicates collapse (a bowl of rice plus fried rice is still one rice bowl),
 * and unmatched foods are skipped rather than eating a slot — a side of "套餐"
 * should not push out the actual dish. Caps at `MAX_GLYPHS`.
 */
export function iconsForNames(names: readonly string[]): FoodIconCategory[] {
  const picked: FoodIconCategory[] = [];
  const seen = new Set<string>();
  for (const name of names) {
    const category = resolveIcon(name);
    if (category.id === DEFAULT_ICON || seen.has(category.id)) continue;
    seen.add(category.id);
    picked.push(category);
    if (picked.length === MAX_GLYPHS) break;
  }
  return picked.length > 0 ? picked : [DEFAULT_CATEGORY];
}

/** SVG path for a food name, for a plain <img>. */
export function iconFor(text: string | undefined): string {
  return iconPath(resolveIcon(text).id);
}

/** The emoji behind a food name — a zero-network fallback if the SVG is gone. */
export function iconEmojiFor(text: string | undefined): string {
  return resolveIcon(text).emoji;
}

/** The category label for a food name, for tooltips / alt text. */
export function iconLabelFor(text: string | undefined): string {
  return resolveIcon(text).label;
}

/** Tile tint for a food name. */
export function iconToneFor(text: string | undefined): { bg: string } {
  return TONE_STYLES[resolveIcon(text).tone];
}

const BY_ID = new Map(FOOD_ICON_CATEGORIES.map((c) => [c.id, c]));

/** Look a category up by its stable id, for a hand-picked icon override. */
export function iconById(id: string): FoodIconCategory | undefined {
  return BY_ID.get(id);
}

/**
 * The categories behind a saved icon override, in the order they were picked.
 * Unknown ids are dropped; an empty or all-unknown list yields null so the
 * caller falls back to the photo / auto collage. Capped at `MAX_GLYPHS`.
 */
export function categoriesForIds(ids: readonly string[] | undefined): FoodIconCategory[] | null {
  if (!ids || ids.length === 0) return null;
  const picked: FoodIconCategory[] = [];
  const seen = new Set<string>();
  for (const id of ids) {
    const category = BY_ID.get(id);
    if (!category || seen.has(id)) continue;
    seen.add(id);
    picked.push(category);
    if (picked.length === MAX_GLYPHS) break;
  }
  return picked.length > 0 ? picked : null;
}
