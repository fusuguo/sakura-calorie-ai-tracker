/**
 * Extra rows imported from USDA FoodData Central (SR Legacy, public domain /
 * CC0). Values are per 100 g edible portion. Kept in a separate file so the
 * hand-checked Chinese table above stays readable.
 *
 * Imported once from the SR Legacy CSV dump (public domain, CC0); the English
 * source row is kept in the trailing comment so each value stays traceable.
 * Regenerate with the CSV download + the mapping in the git history if needed.
 */
import type { Row } from "./foods";

export const USDA_ROWS: Row[] = [
  ["牛肉(瘦,生)", "牛肉,牛里脊,瘦牛肉,beef", 133, 22, 0, 5], // Beef, composite of trimmed retail cuts, separable lean only, trimmed to 0" fat, select, raw
  ["牛肉(肥瘦,生)", "牛腩块,牛肉块", 176, 21.3, 0, 10.1], // Beef, composite of trimmed retail cuts, separable lean and fat, trimmed to 0" fat, choice, raw
  ["牛肉(炖)", "炖牛肉,牛肉煲", 194, 32.5, 0, 7.1], // Beef, chuck for stew, separable lean and fat, choice, cooked, braised
  ["牛排(煎)", "牛排,西冷,steak", 170, 28.4, 0.2, 6.1], // Beef, loin, top sirloin cap steak, boneless, separable lean only, trimmed to 1/8" fat, select, c
  ["牛肉馅(瘦)", "牛肉末,牛肉馅,ground beef", 176, 20, 0, 10], // Beef, ground, 90% lean meat / 10% fat, raw
  ["牛腩", "牛腩,brisket", 253, 18.4, 0.6, 19.1], // Beef, brisket, whole, separable lean and fat, trimmed to 1/8" fat, all grades, raw
  ["牛腱", "牛腱子,牛展", 116, 20.1, 1.4, 3.4], // Beef, New Zealand, imported, eye round, separable lean only, raw
  ["牛里脊", "牛柳,菲力,tenderloin", 140, 21.2, 0, 6.1], // Beef, New Zealand, imported, tenderloin, separable lean only, raw
  ["牛肝", "牛肝", 191, 29.1, 5.1, 5.3], // Beef, variety meats and by-products, liver, cooked, braised
  ["牛舌", "牛舌", 284, 19.3, 0, 22.3], // Beef, variety meats and by-products, tongue, cooked, simmered
  ["牛肚", "牛肚,毛肚", 85, 12.1, 0, 3.7], // Beef, variety meats and by-products, tripe, raw
  ["肥牛卷", "肥牛,雪花牛肉", 174, 20.9, 0, 10.1], // Beef, plate steak, boneless, inside skirt, separable lean and fat, trimmed to 0" fat, select, ra
  ["猪肉(瘦,生)", "猪瘦肉,瘦肉,pork", 143, 21.4, 0, 5.7], // Pork, fresh, loin, whole, separable lean only, raw
  ["猪肉(肥瘦,生)", "猪肉,五花肉", 198, 19.7, 0, 12.6], // Pork, fresh, loin, whole, separable lean and fat, raw
  ["猪里脊", "里脊肉,猪柳", 109, 20.9, 0, 2.2], // Pork, fresh, loin, tenderloin, separable lean only, raw
  ["猪五花", "五花肉,猪五花", 518, 9.3, 0, 53], // Pork, fresh, belly, raw
  ["猪排骨", "排骨,肋排,spareribs", 277, 15.5, 0, 23.4], // Pork, fresh, spareribs, separable lean and fat, raw
  ["猪蹄", "猪脚,猪手", 212, 23.2, 0, 12.6], // Pork, fresh, variety meats and by-products, feet, raw
  ["猪肝", "猪肝", 134, 21.4, 2.5, 3.6], // Pork, fresh, variety meats and by-products, liver, raw
  ["猪腰", "猪腰,腰花", 100, 16.5, 0, 3.3], // Pork, fresh, variety meats and by-products, kidneys, raw
  ["猪大肠", "肥肠,大肠", 182, 7.6, 0, 16.6], // Pork, fresh, variety meats and by-products, chitterlings, raw
  ["培根", "培根,咸肉,bacon", 393, 13.7, 0, 37.1], // Pork, cured, bacon, unprepared
  ["火腿", "火腿,ham", 246, 18.5, 0.1, 18.5], // Pork, cured, ham, whole, separable lean and fat, unheated
  ["腊肠", "香肠,腊肠,sausage", 396, 13.8, 2.7, 36.3], // Sausage, pork and beef, fresh, cooked
  ["午餐肉", "午餐肉,罐头肉,spam", 315, 13.4, 4.6, 26.6], // Luncheon meat, pork with ham, minced, canned, includes Spam (Hormel)
  ["羊肉(瘦)", "羊肉,瘦羊肉,lamb", 134, 20.3, 0, 5.3], // Lamb, composite of trimmed retail cuts, separable lean only, trimmed to 1/4" fat, choice, raw
  ["羊排", "羊排,法式羊排", 342, 15.3, 0, 30.7], // Lamb, rib, separable lean and fat, trimmed to 1/8" fat, choice, raw
  ["羊腿", "羊腿,羊后腿", 125, 20.5, 0, 4.2], // Lamb, leg, shank half, separable lean only, trimmed to 1/4" fat, choice, raw
  ["羊蝎子", "羊蝎子,羊脖", 151, 19.8, 0, 8], // Lamb, New Zealand, imported, neck chops, separable lean only, raw
  ["鸡胸肉(生)", "鸡胸,鸡脯肉,chicken breast", 108, 20.3, 0, 3], // Chicken, broilers or fryers, breast, skinless, boneless, meat only, with added solution, raw
  ["鸡胸肉(熟)", "熟鸡胸,水煮鸡胸", 165, 31, 0, 3.6], // Chicken, broilers or fryers, breast, meat only, cooked, roasted
  ["鸡腿肉", "鸡腿,鸡大腿,chicken thigh", 121, 19.7, 0, 4.1], // Chicken, broilers or fryers, dark meat, thigh, meat only, raw
  ["鸡腿(带皮)", "鸡腿带皮", 221, 16.5, 0.3, 16.6], // Chicken, broilers or fryers, thigh, meat and skin, raw
  ["鸡翅", "鸡翅,鸡中翅,wings", 191, 17.5, 0, 12.8], // Chicken, broilers or fryers, wing, meat and skin, raw
  ["鸡爪", "鸡爪,凤爪", 215, 19.4, 0.2, 14.6], // Chicken, feet, boiled
  ["鸡肝", "鸡肝", 119, 16.9, 0.7, 4.8], // Chicken, liver, all classes, raw
  ["整鸡", "整鸡,三黄鸡,whole chicken", 215, 18.6, 0, 15.1], // Chicken, broilers or fryers, meat and skin, raw
  ["鸭肉", "鸭肉,鸭胸,duck", 135, 18.3, 0.9, 6], // Duck, domesticated, meat only, raw
  ["烤鸭", "烤鸭,北京烤鸭", 337, 19, 0, 28.4], // Duck, domesticated, meat and skin, cooked, roasted
  ["鸭腿", "鸭腿", 217, 26.8, 0, 11.4], // Duck, young duckling, domesticated, White Pekin, leg, meat and skin, bone in, cooked, roasted
  ["鹅肉", "鹅肉,goose", 161, 22.8, 0, 7.1], // Goose, domesticated, meat only, raw
  ["火鸡肉", "火鸡,turkey", 115, 22.6, 0.1, 1.9], // Turkey, whole, meat only, raw
  ["三文鱼", "三文鱼,大西洋鲑,salmon", 179, 19.9, 0, 10.4], // Fish, salmon, chinook, raw
  ["金枪鱼", "金枪鱼,吞拿鱼,tuna", 116, 25.5, 0, 0.8], // Fish, tuna, light, canned in water, without salt, drained solids
  ["鲈鱼", "鲈鱼,海鲈", 97, 17.7, 0, 2.3], // Fish, bass, striped, raw
  ["鳕鱼", "鳕鱼,cod", 82, 17.8, 0, 0.7], // Fish, cod, Atlantic, raw
  ["草鱼", "草鱼,鲩鱼", 127, 17.8, 0, 5.6], // Fish, carp, raw
  ["鳗鱼", "鳗鱼,鳝,eel", 184, 18.4, 0, 11.7], // Fish, eel, mixed species, raw
  ["沙丁鱼", "沙丁鱼,sardine", 208, 24.6, 0, 11.4], // Fish, sardine, Atlantic, canned in oil, drained solids with bone
  ["龙利鱼", "龙利鱼,比目鱼,flounder", 70, 12.4, 0, 1.9], // Fish, flatfish (flounder and sole species), raw
  ["虾仁", "虾,基围虾,shrimp", 85, 20.1, 0, 0.5], // Crustaceans, shrimp, raw
  ["虾(熟)", "熟虾,白灼虾", 99, 24, 0.2, 0.3], // Crustaceans, shrimp, cooked
  ["小龙虾", "小龙虾,crayfish", 77, 16, 0, 0.9], // Crustaceans, crayfish, mixed species, wild, raw
  ["蟹肉", "螃蟹,蟹肉,crab", 87, 18.1, 0, 1.1], // Crustaceans, crab, blue, raw
  ["扇贝", "扇贝,带子,scallop", 69, 12.1, 3.2, 0.5], // Mollusks, scallop, mixed species, raw
  ["蛤蜊", "蛤蜊,花甲,clam", 86, 14.7, 3.6, 1], // Mollusks, clam, mixed species, raw
  ["生蚝", "牡蛎,生蚝,oyster", 81, 9.4, 5, 2.3], // Mollusks, oyster, Pacific, raw
  ["鱿鱼", "鱿鱼,墨鱼,squid", 92, 15.6, 3.1, 1.4], // Mollusks, squid, mixed species, raw
  ["章鱼", "章鱼,八爪鱼,octopus", 82, 14.9, 2.2, 1], // Mollusks, octopus, common, raw
  ["海参", "海参", 56, 13, 0, 0.4], // Sea cucumber, yane (Alaska Native)
  ["鲍鱼", "鲍鱼,abalone", 105, 17.1, 6, 0.8], // Mollusks, abalone, mixed species, raw
  ["海带", "海带,昆布,kelp", 43, 1.7, 9.6, 0.6], // Seaweed, kelp, raw
  ["紫菜", "紫菜,海苔,nori", 35, 5.8, 5.1, 0.3], // Seaweed, laver, raw
  ["鸡蛋(生)", "鸡蛋,全蛋,egg", 143, 12.6, 0.7, 9.5], // Egg, whole, raw, fresh
  ["鸡蛋(煮)", "水煮蛋,白煮蛋,boiled egg", 155, 12.6, 1.1, 10.6], // Egg, whole, cooked, hard-boiled
  ["鸡蛋(煎)", "煎蛋,荷包蛋,fried egg", 196, 13.6, 0.8, 14.8], // Egg, whole, cooked, fried
  ["鸭蛋", "鸭蛋,duck egg", 185, 12.8, 1.4, 13.8], // Egg, duck, whole, fresh, raw
  ["鹌鹑蛋", "鹌鹑蛋,quail egg", 158, 13.1, 0.4, 11.1], // Egg, quail, whole, fresh, raw
  ["蛋白", "蛋清,蛋白,egg white", 52, 10.9, 0.7, 0.2], // Egg, white, raw, fresh
  ["蛋黄", "蛋黄,egg yolk", 322, 15.9, 3.6, 26.5], // Egg, yolk, raw, fresh
  ["全脂牛奶", "牛奶,鲜奶,milk", 61, 3.1, 4.8, 3.3], // Milk, whole, 3.25% milkfat, with added vitamin D
  ["脱脂牛奶", "脱脂奶,skim milk", 34, 3.4, 5, 0.1], // Milk, nonfat, fluid, with added vitamin A and vitamin D (fat free or skim)
  ["低脂牛奶", "低脂奶", 42, 3.4, 5, 1], // Milk, lowfat, fluid, 1% milkfat, with added vitamin A and vitamin D
  ["酸奶(原味)", "酸奶,酸奶酪,yogurt", 61, 3.5, 4.7, 3.3], // Yogurt, plain, whole milk
  ["希腊酸奶", "希腊酸奶,greek yogurt", 73, 9.9, 3.9, 1.9], // Yogurt, Greek, plain, lowfat
  ["淡奶油", "奶油,淡奶油,cream", 340, 2.8, 2.8, 36.1], // Cream, fluid, heavy whipping
  ["黄油", "黄油,butter", 717, 0.8, 0.1, 81.1], // Butter, salted
  ["奶酪", "奶酪,芝士,cheese", 410, 24.3, 2.1, 33.8], // Cheese, cheddar, sharp, sliced
  ["马苏里拉", "马苏里拉,披萨芝士", 141, 31.7, 3.5, 0], // Cheese, mozzarella, nonfat
  ["奶粉", "奶粉,全脂奶粉", 496, 26.3, 38.4, 26.7], // Milk, dry, whole, with added vitamin D
  ["大米(生)", "大米,白米,生米,raw rice", 365, 7.1, 80, 0.7], // Rice, white, long-grain, regular, raw, enriched
  ["米饭(熟)", "米饭,白饭,熟米饭", 130, 2.7, 28.2, 0.3], // Rice, white, long-grain, regular, enriched, cooked
  ["糙米(生)", "糙米,brown rice", 367, 7.5, 76.3, 3.2], // Rice, brown, long-grain, raw (Includes foods for USDA's Food Distribution Program)
  ["糯米(生)", "糯米,江米,glutinous rice", 370, 6.8, 81.7, 0.6], // Rice, white, glutinous, unenriched, uncooked
  ["小米(生)", "小米,millet", 378, 11, 72.8, 4.2], // Millet, raw
  ["燕麦片(干)", "燕麦,燕麦片,oats", 371, 13.7, 68.2, 6.9], // Cereals, QUAKER, Quick Oats, Dry
  ["面粉(中筋)", "面粉,小麦粉,flour", 364, 10.3, 76.3, 1], // Wheat flour, white, all-purpose, enriched, bleached
  ["全麦面粉", "全麦粉,whole wheat flour", 332, 9.6, 74.5, 1.9], // Wheat flour, whole-grain, soft wheat
  ["荞麦(干)", "荞麦,buckwheat", 346, 11.7, 75, 2.7], // Buckwheat groats, roasted, dry
  ["藜麦(干)", "藜麦,quinoa", 368, 14.1, 64.2, 6.1], // Quinoa, uncooked
  ["大麦(干)", "大麦,薏米? no,barley", 352, 9.9, 77.7, 1.2], // Barley, pearled, raw
  ["干意面", "意面,意大利面,pasta", 371, 13, 74.7, 1.5], // Pasta, dry, enriched
  ["熟意面", "熟意面,cooked pasta", 157, 5.8, 30.6, 0.9], // Pasta, cooked, enriched, with added salt
  ["全麦面包", "全麦面包,whole wheat bread", 252, 12.4, 42.7, 3.5], // Bread, whole-wheat, commercially prepared
  ["苏打饼干", "苏打饼干,咸饼干,crackers", 418, 9.5, 74, 8.6], // Crackers, saltines (includes oyster, soda, soup)
  ["玉米片", "玉米片,corn flakes", 384, 5.9, 88, 0.9], // Cereals ready-to-eat, RALSTON Corn Flakes
  ["薯片", "薯片,chips,crisps", 532, 6.4, 53.8, 34], // Snacks, potato chips, plain, salted
  ["黄豆(熟)", "黄豆,大豆,soybean", 172, 18.2, 8.4, 9], // Soybeans, mature seeds, cooked, boiled, with salt
  ["黑豆(熟)", "黑豆,black bean", 132, 8.9, 23.7, 0.5], // Beans, black, mature seeds, cooked, boiled, with salt
  ["红豆(熟)", "红豆,赤小豆,adzuki", 128, 7.5, 24.8, 0.1], // Beans, adzuki, mature seeds, cooked, boiled, without salt
  ["绿豆(熟)", "绿豆,mung bean", 105, 7, 19.1, 0.4], // Mung beans, mature seeds, cooked, boiled, with salt
  ["鹰嘴豆(熟)", "鹰嘴豆,chickpea", 164, 8.9, 27.4, 2.6], // Chickpeas (garbanzo beans, bengal gram), mature seeds, cooked, boiled, with salt
  ["扁豆(熟)", "扁豆,小扁豆,lentil", 114, 9, 19.5, 0.4], // Lentils, mature seeds, cooked, boiled, with salt
  ["干豌豆(熟)", "豌豆,干豌豆,split peas", 116, 8.3, 20.5, 0.4], // Peas, split, mature seeds, cooked, boiled, with salt
  ["毛豆", "毛豆,枝豆,edamame", 147, 12.9, 11.1, 6.8], // Soybeans, green, raw
  ["北豆腐", "豆腐,老豆腐,firm tofu", 144, 17.3, 2.8, 8.7], // Tofu, raw, firm, prepared with calcium sulfate
  ["南豆腐", "嫩豆腐,南豆腐,soft tofu", 61, 7.2, 1.2, 3.7], // Tofu, soft, prepared with calcium sulfate and magnesium chloride (nigari)
  ["豆浆", "豆浆,豆奶,soymilk", 54, 3.3, 6.3, 1.8], // Soymilk, original and vanilla, unfortified
  ["花生酱", "花生酱,peanut butter", 598, 22.2, 22.3, 51.4], // Peanut butter, smooth style, without salt
  ["西兰花", "西兰花,绿花菜,broccoli", 34, 2.8, 6.6, 0.4], // Broccoli, raw
  ["花菜", "花菜,菜花,cauliflower", 25, 1.9, 5, 0.3], // Cauliflower, raw
  ["菠菜", "菠菜,spinach", 23, 2.9, 3.6, 0.4], // Spinach, raw
  ["生菜", "生菜,球生菜,lettuce", 14, 0.9, 3, 0.1], // Lettuce, iceberg (includes crisphead types), raw
  ["大白菜", "大白菜,白菜,napa cabbage", 16, 1.2, 3.2, 0.2], // Cabbage, chinese (pe-tsai), raw
  ["卷心菜", "卷心菜,圆白菜,包菜,cabbage", 25, 1.3, 5.8, 0.1], // Cabbage, raw
  ["番茄", "番茄,西红柿,tomato", 18, 0.9, 3.9, 0.2], // Tomatoes, red, ripe, raw, year round average
  ["黄瓜", "黄瓜,cucumber", 15, 0.7, 3.6, 0.1], // Cucumber, with peel, raw
  ["胡萝卜", "胡萝卜,carrot", 41, 0.9, 9.6, 0.2], // Carrots, raw
  ["白萝卜", "白萝卜,萝卜,daikon", 18, 0.6, 4.1, 0.1], // Radishes, oriental, raw
  ["青椒", "青椒,green pepper", 20, 0.9, 4.6, 0.2], // Peppers, sweet, green, raw
  ["彩椒", "彩椒,红椒,red pepper", 26, 1, 6, 0.3], // Peppers, sweet, red, raw
  ["茄子", "茄子,eggplant", 25, 1, 5.9, 0.2], // Eggplant, raw
  ["南瓜", "南瓜,pumpkin", 26, 1, 6.5, 0.1], // Pumpkin, raw
  ["冬瓜", "冬瓜,wax gourd", 13, 0.4, 3, 0.2], // Waxgourd, (chinese preserving melon), raw
  ["苦瓜", "苦瓜,bitter melon", 17, 1, 3.7, 0.2], // Balsam-pear (bitter gourd), pods, raw
  ["西葫芦", "西葫芦,zucchini", 17, 1.2, 3.1, 0.3], // Squash, summer, zucchini, includes skin, raw
  ["蘑菇", "蘑菇,口蘑,button mushroom", 22, 3.1, 3.3, 0.3], // Mushrooms, white, raw
  ["香菇", "香菇,shiitake", 34, 2.2, 6.8, 0.5], // Mushrooms, shiitake, raw
  ["金针菇", "金针菇,enoki", 37, 2.7, 7.8, 0.3], // Mushrooms, enoki, raw
  ["木耳(干)", "木耳,黑木耳,wood ear", 284, 9.3, 73, 0.7], // Fungi, Cloud ears, dried
  ["豆芽", "豆芽,绿豆芽,bean sprouts", 30, 3, 5.9, 0.2], // Mung beans, mature seeds, sprouted, raw
  ["洋葱", "洋葱,onion", 40, 1.1, 9.3, 0.1], // Onions, raw
  ["大葱", "大葱,小葱,葱,scallion", 32, 1.8, 7.3, 0.2], // Onions, spring or scallions (includes tops and bulb), raw
  ["大蒜", "蒜,大蒜,garlic", 149, 6.4, 33.1, 0.5], // Garlic, raw
  ["姜", "姜,生姜,ginger", 80, 1.8, 17.8, 0.8], // Ginger root, raw
  ["韭菜", "韭菜,chive", 30, 3.3, 4.3, 0.7], // Chives, raw
  ["芹菜", "芹菜,celery", 14, 0.7, 3, 0.2], // Celery, raw
  ["香菜", "香菜,芫荽,coriander", 23, 2.1, 3.7, 0.5], // Coriander (cilantro) leaves, raw
  ["竹笋", "竹笋,笋,bamboo shoot", 27, 2.6, 5.2, 0.3], // Bamboo shoots, raw
  ["芦笋", "芦笋,asparagus", 20, 2.2, 3.9, 0.1], // Asparagus, raw
  ["莲藕", "莲藕,藕,lotus root", 74, 2.6, 17.2, 0.1], // Lotus root, raw
  ["甜玉米(煮)", "甜玉米,玉米,corn", 96, 3.4, 21, 1.5], // Corn, sweet, yellow, cooked, boiled, drained, with salt
  ["土豆(煮)", "土豆,马铃薯,potato", 87, 1.9, 20.1, 0.1], // Potatoes, boiled, cooked in skin, flesh, with salt
  ["红薯(烤)", "红薯,地瓜,烤红薯", 100, 1.7, 23.4, 0.1], // Sweet potato, frozen, cooked, baked, with salt
  ["芋头", "芋头,芋艿,taro", 112, 1.5, 26.5, 0.2], // Taro, raw
  ["豌豆(鲜)", "青豆,豌豆,green peas", 81, 5.4, 14.4, 0.4], // Peas, green, raw
  ["四季豆", "四季豆,豆角,green beans", 31, 1.8, 7, 0.2], // Beans, snap, green, raw
  ["苹果", "苹果,apple", 57, 0.3, 13.6, 0.1], // Apples, raw, golden delicious, with skin
  ["香蕉", "香蕉,banana", 89, 1.1, 22.8, 0.3], // Bananas, raw
  ["橙子", "橙,橙子,orange", 47, 0.9, 11.8, 0.1], // Oranges, raw, all commercial varieties
  ["橘子", "橘子,蜜橘,tangerine", 53, 0.8, 13.3, 0.3], // Tangerines, (mandarin oranges), raw
  ["葡萄", "葡萄,提子,grape", 69, 0.7, 18.1, 0.2], // Grapes, red or green (European type, such as Thompson seedless), raw
  ["西瓜", "西瓜,watermelon", 30, 0.6, 7.5, 0.1], // Watermelon, raw
  ["草莓", "草莓,strawberry", 32, 0.7, 7.7, 0.3], // Strawberries, raw
  ["蓝莓", "蓝莓,blueberry", 57, 0.7, 14.5, 0.3], // Blueberries, raw
  ["猕猴桃", "猕猴桃,奇异果,kiwi", 61, 1.1, 14.7, 0.5], // Kiwifruit, green, raw
  ["芒果", "芒果,mango", 60, 0.8, 15, 0.4], // Mangos, raw
  ["梨", "梨,雪梨,pear", 57, 0.4, 15.2, 0.1], // Pears, raw
  ["桃", "桃,水蜜桃,peach", 39, 0.9, 9.5, 0.3], // Peaches, yellow, raw
  ["荔枝", "荔枝,lychee", 66, 0.8, 16.5, 0.4], // Litchis, raw
  ["龙眼", "龙眼,桂圆,longan", 60, 1.3, 15.1, 0.1], // Longans, raw
  ["菠萝", "菠萝,凤梨,pineapple", 50, 0.5, 13.1, 0.1], // Pineapple, raw, all varieties
  ["石榴", "石榴,pomegranate", 83, 1.7, 18.7, 1.2], // Pomegranates, raw
  ["柿子", "柿子,persimmon", 70, 0.6, 18.6, 0.2], // Persimmons, japanese, raw
  ["樱桃", "樱桃,车厘子,cherry", 63, 1.1, 16, 0.2], // Cherries, sweet, raw
  ["李子", "李子,plum", 46, 0.7, 11.4, 0.3], // Plums, raw
  ["杏", "杏,杏子,apricot", 48, 1.4, 11.1, 0.4], // Apricots, raw
  ["柠檬", "柠檬,lemon", 29, 1.1, 9.3, 0.3], // Lemons, raw, without peel
  ["柚子", "柚子,文旦,pomelo", 38, 0.8, 9.6, 0], // Pummelo, raw
  ["哈密瓜", "哈密瓜,甜瓜,melon", 34, 0.8, 8.2, 0.2], // Melons, cantaloupe, raw
  ["木瓜", "木瓜,papaya", 43, 0.5, 10.8, 0.3], // Papayas, raw
  ["椰子肉", "椰肉,椰子,coconut", 354, 3.3, 15.2, 33.5], // Nuts, coconut meat, raw
  ["榴莲", "榴莲,durian", 147, 1.5, 27.1, 5.3], // Durian, raw or frozen
  ["核桃", "核桃,walnut", 654, 15.2, 13.7, 65.2], // Nuts, walnuts, english
  ["杏仁", "杏仁,almond", 579, 21.1, 21.6, 49.9], // Nuts, almonds
  ["腰果", "腰果,cashew", 553, 18.2, 30.2, 43.9], // Nuts, cashew nuts, raw
  ["开心果", "开心果,pistachio", 560, 20.2, 27.2, 45.3], // Nuts, pistachio nuts, raw
  ["榛子", "榛子,hazelnut", 628, 14.9, 16.7, 60.8], // Nuts, hazelnuts or filberts
  ["松子", "松子,pine nut", 673, 13.7, 13.1, 68.4], // Nuts, pine nuts, dried
  ["芝麻", "芝麻,sesame", 573, 17.7, 23.4, 49.7], // Seeds, sesame seeds, whole, dried
  ["南瓜子", "南瓜子,pumpkin seed", 559, 30.2, 10.7, 49], // Seeds, pumpkin and squash seed kernels, dried
  ["葵花籽", "瓜子,葵花籽,sunflower seed", 584, 20.8, 20, 51.5], // Seeds, sunflower seed kernels, dried
  ["亚麻籽", "亚麻籽,flaxseed", 534, 18.3, 28.9, 42.2], // Seeds, flaxseed
  ["奇亚籽", "奇亚籽,chia", 486, 16.5, 42.1, 30.7], // Seeds, chia seeds, dried
  ["橄榄油", "橄榄油,olive oil", 884, 0, 0, 100], // Oil, olive, salad or cooking
  ["花生油", "花生油,peanut oil", 884, 0, 0, 100], // Oil, peanut, salad or cooking
  ["菜籽油", "菜籽油,canola oil", 884, 0, 0, 100], // Oil, canola
  ["玉米油", "玉米油,corn oil", 900, 0, 0, 100], // Oil, corn, industrial and retail, all purpose salad or cooking
  ["猪油", "猪油,lard", 902, 0, 0, 100], // Lard
  ["椰子油", "椰子油,coconut oil", 892, 0, 0, 99.1], // Oil, coconut
  ["酱油", "酱油,生抽,老抽,soy sauce", 53, 8.1, 4.9, 0.6], // Soy sauce made from soy and wheat (shoyu)
  ["醋", "醋,米醋,vinegar", 18, 0, 0, 0], // Vinegar, distilled
  ["蚝油", "蚝油,oyster sauce", 51, 1.4, 10.9, 0.3], // Sauce, oyster, ready-to-serve
  ["番茄酱", "番茄酱,ketchup", 101, 1, 27.4, 0.1], // Catsup
  ["蛋黄酱", "蛋黄酱,沙拉酱,mayonnaise", 680, 1, 0.6, 74.8], // Salad dressing, mayonnaise, regular
  ["蜂蜜", "蜂蜜,honey", 304, 0.3, 82.4, 0], // Honey
  ["白砂糖", "白糖,砂糖,sugar", 387, 0, 100, 0], // Sugars, granulated
  ["红糖", "红糖,brown sugar", 380, 0.1, 98.1, 0], // Sugars, brown
  ["可乐", "可乐,coke,cola", 42, 0, 10.4, 0.3], // Beverages, carbonated, cola, regular
  ["橙汁", "橙汁,orange juice", 45, 0.7, 10.4, 0.2], // Orange juice, raw (Includes foods for USDA's Food Distribution Program)
  ["苹果汁", "苹果汁,apple juice", 46, 0.1, 11.3, 0.1], // Apple juice, canned or bottled, unsweetened, with added ascorbic acid
  ["啤酒", "啤酒,beer", 43, 0.5, 3.5, 0], // Alcoholic beverage, beer, regular, all
  ["红酒", "红酒,葡萄酒,red wine", 85, 0.1, 2.6, 0], // Alcoholic beverage, wine, table, red
  ["白酒", "白酒,烈酒,liquor", 231, 0, 0, 0], // Alcoholic beverage, distilled, rum, 80 proof
  ["黑咖啡", "咖啡,美式,coffee", 2, 0.3, 0.2, 0], // Beverages, coffee, brewed, breakfast blend
  ["茶(泡)", "茶,绿茶,tea", 1, 0, 0.1, 0], // Beverages, tea, Oolong, brewed
  ["黑巧克力", "黑巧,巧克力,chocolate", 556, 5.5, 60.5, 32.4], // Candies, SPECIAL DARK Chocolate Bar
  ["冰淇淋", "冰淇淋,雪糕,ice cream", 207, 3.5, 23.6, 11], // Ice creams, vanilla
  ["海绵蛋糕", "蛋糕,sponge cake", 297, 7.3, 57.7, 4.3], // Cake, sponge, prepared from recipe
];
