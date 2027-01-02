(function (root, factory) {
  const inNode = typeof require === "function" && typeof module === "object";
  const api = factory(inNode ? require("./played.js") : root.BOBO.played);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.zyHouse = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (played) {
  // 拼注音蓋房子: one kind of question of 認識注音 (TY, 2026-12-25: 「我是想做在練習注音的題型中」).
  // The child hears a word, sees its picture, and puts its 聲母 (yellow arch) and 韻母 (blue
  // square) into the house. A word spelled right becomes one more floor.
  //   TY: 「挑戰10題就下個題型，答對才加一樓，下次開始又重新蓋，最後蓋到不同高度放不同的煙火」
  //   TY: 「疊起來的房子裡可以不用放注音，重點是讓房子開起來很厲害」 → a floor turns into a room.
  // This file has the words, the choices and the rules; js/house-art.js draws the house.

  // Every word is one character with a picture the app already has (img/zhuyin), named the way a
  // child names that picture. Each spelling was read in 教育部《國語辭典簡編本》
  // (dict.concised.moe.edu.tw) on 2026-12-25. Neutral-tone words are left out, and so are words
  // with no 聲母 (魚 雨 羊) or only a 聲母 (尺 四).
  const pack = (text) => text.trim().split(/\s*\|\s*/).map((row) => {
    const [word, pic, spell] = row.split(" ");
    return Object.assign({ word, pic, spell }, split(spell));
  });

  // 簡單 and 中等: 聲母 + 韻母.
  const TWO = pack(`狗 dog ㄍㄡˇ|鹿 deer ㄌㄨˋ|鼓 drum ㄍㄨˇ|雞 chicken ㄐㄧ|七 seven ㄑㄧ|豬 pig ㄓㄨ|車 car ㄔㄜ
    |書 book ㄕㄨ|樹 tree ㄕㄨˋ|草 grass ㄘㄠˇ|傘 umbrella ㄙㄢˇ|三 three ㄙㄢ|馬 horse ㄇㄚˇ|塔 tower ㄊㄚˇ
    |八 eight ㄅㄚ|蛇 snake ㄕㄜˊ|海 sea ㄏㄞˇ|豹 leopard ㄅㄠˋ|手 hand ㄕㄡˇ|蛋 egg ㄉㄢˋ|山 mountain ㄕㄢ
    |門 door ㄇㄣˊ|燈 lamp ㄉㄥ|針 needle ㄓㄣ|河 river ㄏㄜˊ|貓 cat ㄇㄠ|糖 candy ㄊㄤˊ|飯 rice-bowl ㄈㄢˋ
    |湯 miso-soup ㄊㄤ|筆 pencil ㄅㄧˇ|哭 crying ㄎㄨ|跑 running-fast ㄆㄠˇ|肉 meat ㄖㄡˋ|刀 knife ㄉㄠ|菜 bok-choy ㄘㄞˋ`);
  // 困難: 聲母 + ㄧㄨㄩ + 韻母.
  const THREE = pack(`龍 dragon ㄌㄨㄥˊ|花 flower ㄏㄨㄚ|腳 foot ㄐㄧㄠˇ|球 ball ㄑㄧㄡˊ|船 ship ㄔㄨㄢˊ|床 bed ㄔㄨㄤˊ
    |蔥 scallion ㄘㄨㄥ|鎖 lock ㄙㄨㄛˇ|火 fire ㄏㄨㄛˇ|水 water ㄕㄨㄟˇ|鳥 bird ㄋㄧㄠˇ|牛 cow ㄋㄧㄡˊ|九 nine ㄐㄧㄡˇ
    |六 six ㄌㄧㄡˋ|劍 sword ㄐㄧㄢˋ|熊 bear ㄒㄩㄥˊ|井 well ㄐㄧㄥˇ|鍋 pot ㄍㄨㄛ|鐘 wall-clock ㄓㄨㄥ|蟲 caterpillar ㄔㄨㄥˊ
    |蝦 shrimp ㄒㄧㄚ|雪 snowfield ㄒㄩㄝˇ|冰 ice-cubes ㄅㄧㄥ|麵 noodles ㄇㄧㄢˋ|鞋 shoes ㄒㄧㄝˊ|嘴 mouth ㄗㄨㄟˇ
    |錢 banknotes ㄑㄧㄢˊ|牆 brick-wall ㄑㄧㄤˊ|洞 cave ㄉㄨㄥˋ|笑 feel-happy ㄒㄧㄠˋ|信 envelope ㄒㄧㄣˋ
    |票 train-ticket ㄆㄧㄠˋ|田 farm-field ㄊㄧㄢˊ`);
  const WORDS = TWO.concat(THREE);

  // Words of two characters (TY, 2027-01-01: 「注音蓋大樓的詞是不是開始重複了」, then 「2」 of two
  // drawings): two windows, one a character. One is spelled already, the child spells the other.
  // Also picture words of 認識注音, each picture looked at again and each spelling read in 簡編本 on
  // 2027-01-01. Left out: neutral tones, two third tones in a row (the word is not said the way it is
  // spelled), 一 and 不, pictures with two common names, pictures of a word above, and words the
  // voice says another way than they are spelled (髮夾, 燈籠: every recording was compared).
  const DUO = `斑馬 zebra ㄅㄢ_ㄇㄚˇ|布丁 pudding ㄅㄨˋ_ㄉㄧㄥ|蝙蝠 bat ㄅㄧㄢ_ㄈㄨˊ|葡萄 grapes ㄆㄨˊ_ㄊㄠˊ|螃蟹 crab ㄆㄤˊ_ㄒㄧㄝˋ|泡麵 instant-noodles ㄆㄠˋ_ㄇㄧㄢˋ|皮帶 belt ㄆㄧˊ_ㄉㄞˋ|屁股 bottom ㄆㄧˋ_ㄍㄨˇ
    |爬山 hiking ㄆㄚˊ_ㄕㄢ|蜜蜂 bee ㄇㄧˋ_ㄈㄥ|毛巾 towel ㄇㄠˊ_ㄐㄧㄣ|馬車 horse-carriage ㄇㄚˇ_ㄔㄜ|毛筆 writing-brush ㄇㄠˊ_ㄅㄧˇ|眉毛 eyebrows ㄇㄟˊ_ㄇㄠˊ|迷宮 maze ㄇㄧˊ_ㄍㄨㄥ|飛機 plane ㄈㄟ_ㄐㄧ
    |鳳梨 pineapple ㄈㄥˋ_ㄌㄧˊ|風箏 kite ㄈㄥ_ㄓㄥ|番茄 tomato ㄈㄢ_ㄑㄧㄝˊ|風車 windmill ㄈㄥ_ㄔㄜ|風鈴 wind-chime ㄈㄥ_ㄌㄧㄥˊ|肥皂 soap ㄈㄟˊ_ㄗㄠˋ|飛盤 frisbee ㄈㄟ_ㄆㄢˊ|大象 elephant ㄉㄚˋ_ㄒㄧㄤˋ
    |蛋糕 cake ㄉㄢˋ_ㄍㄠ|地球 earth ㄉㄧˋ_ㄑㄧㄡˊ|袋鼠 kangaroo ㄉㄞˋ_ㄕㄨˇ|地圖 map ㄉㄧˋ_ㄊㄨˊ|燈泡 light-bulb ㄉㄥ_ㄆㄠˋ|豆花 douhua ㄉㄡˋ_ㄏㄨㄚ|地毯 rug ㄉㄧˋ_ㄊㄢˇ|肚臍 belly-button ㄉㄨˋ_ㄑㄧˊ
    |頭髮 hair ㄊㄡˊ_ㄈㄚˇ|湯匙 spoon ㄊㄤ_ㄔˊ|吐司 toast ㄊㄨˇ_ㄙ|太陽 sun ㄊㄞˋ_ㄧㄤˊ|湯圓 tangyuan ㄊㄤ_ㄩㄢˊ|奶瓶 baby-bottle ㄋㄞˇ_ㄆㄧㄥˊ|南瓜 pumpkin ㄋㄢˊ_ㄍㄨㄚ|鬧鐘 alarm-clock ㄋㄠˋ_ㄓㄨㄥ
    |泥巴 mud ㄋㄧˊ_ㄅㄚ|奶茶 milk-tea ㄋㄞˇ_ㄔㄚˊ|蠟燭 candle ㄌㄚˋ_ㄓㄨˊ|老鷹 eagle ㄌㄠˇ_ㄧㄥ|路燈 street-lamp ㄌㄨˋ_ㄉㄥ|禮物 gift ㄌㄧˇ_ㄨˋ|老師 teacher ㄌㄠˇ_ㄕ|荔枝 lychee ㄌㄧˋ_ㄓ
    |蓮霧 wax-apple ㄌㄧㄢˊ_ㄨˋ|卡車 truck ㄎㄚˇ_ㄔㄜ|烤箱 oven ㄎㄠˇ_ㄒㄧㄤ|口罩 mask ㄎㄡˇ_ㄓㄠˋ|卡片 card ㄎㄚˇ_ㄆㄧㄢˋ|咖啡 coffee ㄎㄚ_ㄈㄟ|苦瓜 bitter-melon ㄎㄨˇ_ㄍㄨㄚ|口袋 pocket ㄎㄡˇ_ㄉㄞˋ
    |咖哩 curry ㄎㄚ_ㄌㄧˇ|蝴蝶 butterfly ㄏㄨˊ_ㄉㄧㄝˊ|河馬 hippo ㄏㄜˊ_ㄇㄚˇ|海豚 dolphin ㄏㄞˇ_ㄊㄨㄣˊ|漢堡 hamburger ㄏㄢˋ_ㄅㄠˇ|海龜 sea-turtle ㄏㄞˇ_ㄍㄨㄟ|海盜 pirate ㄏㄞˇ_ㄉㄠˋ|護士 nurse ㄏㄨˋ_ㄕˋ
    |吉他 guitar ㄐㄧˊ_ㄊㄚ|巨人 giant ㄐㄩˋ_ㄖㄣˊ|氣球 balloons ㄑㄧˋ_ㄑㄧㄡˊ|企鵝 penguin ㄑㄧˋ_ㄜˊ|汽水 soda ㄑㄧˋ_ㄕㄨㄟˇ|西瓜 watermelon ㄒㄧ_ㄍㄨㄚ|吸管 straw ㄒㄧ_ㄍㄨㄢˇ|犀牛 rhino ㄒㄧ_ㄋㄧㄡˊ
    |章魚 octopus ㄓㄤ_ㄩˊ|蜘蛛 spider ㄓ_ㄓㄨ|帳篷 tent ㄓㄤˋ_ㄆㄥˊ|照片 photo ㄓㄠˋ_ㄆㄧㄢˋ|城堡 castle ㄔㄥˊ_ㄅㄠˇ|廚師 chef ㄔㄨˊ_ㄕ|炒飯 fried-rice ㄔㄠˇ_ㄈㄢˋ|超人 superhero ㄔㄠ_ㄖㄣˊ
    |茶杯 teacup ㄔㄚˊ_ㄅㄟ|翅膀 wings ㄔˋ_ㄅㄤˇ|抽屜 drawer ㄔㄡ_ㄊㄧˋ|沙發 sofa ㄕㄚ_ㄈㄚ|鯊魚 shark ㄕㄚ_ㄩˊ|書包 school-bag ㄕㄨ_ㄅㄠ|手機 phone ㄕㄡˇ_ㄐㄧ|山羊 goat ㄕㄢ_ㄧㄤˊ|壽司 sushi ㄕㄡˋ_ㄙ
    |薯條 french-fries ㄕㄨˇ_ㄊㄧㄠˊ|熱狗 hot-dog ㄖㄜˋ_ㄍㄡˇ|肉粽 zongzi ㄖㄡˋ_ㄗㄨㄥˋ|早餐 breakfast ㄗㄠˇ_ㄘㄢ|足球 soccer-ball ㄗㄨˊ_ㄑㄧㄡˊ|草莓 strawberry ㄘㄠˇ_ㄇㄟˊ|彩虹 rainbow ㄘㄞˇ_ㄏㄨㄥˊ
    |蒼蠅 fly ㄘㄤ_ㄧㄥˊ|廁所 restroom ㄘㄜˋ_ㄙㄨㄛˇ|森林 forest ㄙㄣ_ㄌㄧㄣˊ|衣服 shirt ㄧ_ㄈㄨˊ|眼鏡 glasses ㄧㄢˇ_ㄐㄧㄥˋ|煙火 fireworks ㄧㄢ_ㄏㄨㄛˇ|牙膏 toothpaste ㄧㄚˊ_ㄍㄠ|郵票 stamp ㄧㄡˊ_ㄆㄧㄠˋ
    |眼睛 eyes ㄧㄢˇ_ㄐㄧㄥ|櫻桃 cherries ㄧㄥ_ㄊㄠˊ|醫生 doctor ㄧ_ㄕㄥ|櫻花 cherry-blossom ㄧㄥ_ㄏㄨㄚ|油條 youtiao ㄧㄡˊ_ㄊㄧㄠˊ|烏龜 turtle ㄨ_ㄍㄨㄟ|圍巾 scarf ㄨㄟˊ_ㄐㄧㄣ|巫婆 witch ㄨ_ㄆㄛˊ
    |玉米 corn ㄩˋ_ㄇㄧˇ|羽毛 feather ㄩˇ_ㄇㄠˊ|綠色 color-green ㄌㄩˋ_ㄙㄜˋ|喇叭 trumpet ㄌㄚˇ_ㄅㄚ|茶壺 teapot ㄔㄚˊ_ㄏㄨˊ|蠟筆 crayons ㄌㄚˋ_ㄅㄧˇ|拉麵 ramen ㄌㄚ_ㄇㄧㄢˋ|拉鍊 zipper ㄌㄚ_ㄌㄧㄢˋ
    |芭樂 guava ㄅㄚ_ㄌㄜˋ|沙灘 beach ㄕㄚ_ㄊㄢ|沙拉 salad ㄕㄚ_ㄌㄚ|打針 injection ㄉㄚˇ_ㄓㄣ|抹布 rag ㄇㄛˇ_ㄅㄨˋ|蝌蚪 tadpole ㄎㄜ_ㄉㄡˇ|可樂 cola ㄎㄜˇ_ㄌㄜˋ|學校 school ㄒㄩㄝˊ_ㄒㄧㄠˋ|愛心 heart ㄞˋ_ㄒㄧㄣ
    |海星 starfish ㄏㄞˇ_ㄒㄧㄥ|賽車 race-car ㄙㄞˋ_ㄔㄜ|白板 whiteboard ㄅㄞˊ_ㄅㄢˇ|怪獸 monster ㄍㄨㄞˋ_ㄕㄡˋ|貝殼 shell ㄅㄟˋ_ㄎㄜˊ|黑板 blackboard ㄏㄟ_ㄅㄢˇ|睡衣 pajamas ㄕㄨㄟˋ_ㄧ
    |水牛 water-buffalo ㄕㄨㄟˇ_ㄋㄧㄡˊ|搖籃 cradle ㄧㄠˊ_ㄌㄢˊ|手套 gloves ㄕㄡˇ_ㄊㄠˋ|豆腐 tofu ㄉㄡˋ_ㄈㄨˇ|帆船 sailboat ㄈㄢˊ_ㄔㄨㄢˊ|籃球 basketball ㄌㄢˊ_ㄑㄧㄡˊ|電腦 computer ㄉㄧㄢˋ_ㄋㄠˇ
    |閃電 lightning ㄕㄢˇ_ㄉㄧㄢˋ|餐廳 restaurant ㄘㄢ_ㄊㄧㄥ|門鈴 doorbell ㄇㄣˊ_ㄌㄧㄥˊ|鋼琴 piano ㄍㄤ_ㄑㄧㄣˊ|螳螂 mantis ㄊㄤˊ_ㄌㄤˊ|棒球 baseball ㄅㄤˋ_ㄑㄧㄡˊ|蟑螂 cockroach ㄓㄤ_ㄌㄤˊ
    |商店 shop ㄕㄤ_ㄉㄧㄢˋ|燈塔 lighthouse ㄉㄥ_ㄊㄚˇ|玩具 toys ㄨㄢˊ_ㄐㄩˋ|網球 tennis-ball ㄨㄤˇ_ㄑㄧㄡˊ|冬瓜 winter-melon ㄉㄨㄥ_ㄍㄨㄚ|耳機 headphones ㄦˇ_ㄐㄧ|恐龍 dino ㄎㄨㄥˇ_ㄌㄨㄥˊ
    |蘋果 apple ㄆㄧㄥˊ_ㄍㄨㄛˇ|冰箱 fridge ㄅㄧㄥ_ㄒㄧㄤ|餅乾 cookie ㄅㄧㄥˇ_ㄍㄢ|冰棒 popsicle ㄅㄧㄥ_ㄅㄤˋ|鞭炮 firecrackers ㄅㄧㄢ_ㄆㄠˋ|牛奶 milk ㄋㄧㄡˊ_ㄋㄞˇ|檸檬 lemon ㄋㄧㄥˊ_ㄇㄥˊ
    |鳥籠 birdcage ㄋㄧㄠˇ_ㄌㄨㄥˊ|牛排 steak ㄋㄧㄡˊ_ㄆㄞˊ|青蛙 frog ㄑㄧㄥ_ㄨㄚ|剪刀 scissors ㄐㄧㄢˇ_ㄉㄠ|金魚 goldfish ㄐㄧㄣ_ㄩˊ|鯨魚 whale ㄐㄧㄥ_ㄩˊ|警車 police-car ㄐㄧㄥˇ_ㄔㄜ
    |警察 police-officer ㄐㄧㄥˇ_ㄔㄚˊ|火車 train ㄏㄨㄛˇ_ㄔㄜ|火箭 rocket ㄏㄨㄛˇ_ㄐㄧㄢˋ|火山 volcano ㄏㄨㄛˇ_ㄕㄢ|花生 peanut ㄏㄨㄚ_ㄕㄥ|紅包 red-envelope ㄏㄨㄥˊ_ㄅㄠ|滑板 skateboard ㄏㄨㄚˊ_ㄅㄢˇ
    |花瓶 vase ㄏㄨㄚ_ㄆㄧㄥˊ|滑雪 skiing ㄏㄨㄚˊ_ㄒㄩㄝˇ|青椒 green-pepper ㄑㄧㄥ_ㄐㄧㄠ|香蕉 banana ㄒㄧㄤ_ㄐㄧㄠ|香腸 sausage ㄒㄧㄤ_ㄔㄤˊ|仙女 fairy ㄒㄧㄢ_ㄋㄩˇ|新娘 bride ㄒㄧㄣ_ㄋㄧㄤˊ|窗戶 window ㄔㄨㄤ_ㄏㄨˋ
    |船長 ship-captain ㄔㄨㄢˊ_ㄓㄤˇ|水壺 kettle ㄕㄨㄟˇ_ㄏㄨˊ|乳牛 dairy-cow ㄖㄨˇ_ㄋㄧㄡˊ|松鼠 squirrel ㄙㄨㄥ_ㄕㄨˇ|松果 pinecone ㄙㄨㄥ_ㄍㄨㄛˇ|洋蔥 onion ㄧㄤˊ_ㄘㄨㄥ|拖鞋 slippers ㄊㄨㄛ_ㄒㄧㄝˊ
    |天鵝 swan ㄊㄧㄢ_ㄜˊ|天使 angel ㄊㄧㄢ_ㄕˇ|跳繩 jump-rope ㄊㄧㄠˋ_ㄕㄥˊ|電視 tv ㄉㄧㄢˋ_ㄕˋ|電話 telephone ㄉㄧㄢˋ_ㄏㄨㄚˋ|電梯 elevator ㄉㄧㄢˋ_ㄊㄧ|電池 battery ㄉㄧㄢˋ_ㄔˊ|麵包 bread ㄇㄧㄢˋ_ㄅㄠ
    |面具 party-mask ㄇㄧㄢˋ_ㄐㄩˋ|拼圖 jigsaw ㄆㄧㄣ_ㄊㄨˊ|披薩 pizza ㄆㄧ_ㄙㄚˋ|瓢蟲 ladybug ㄆㄧㄠˊ_ㄔㄨㄥˊ|雪人 snowman ㄒㄩㄝˇ_ㄖㄣˊ|雪花 snowflake ㄒㄩㄝˇ_ㄏㄨㄚ|下巴 chin ㄒㄧㄚˋ_ㄅㄚ
    |火鍋 hotpot ㄏㄨㄛˇ_ㄍㄨㄛ|果醬 jam ㄍㄨㄛˇ_ㄐㄧㄤˋ|果汁 juice ㄍㄨㄛˇ_ㄓ|果凍 jelly ㄍㄨㄛˇ_ㄉㄨㄥˋ|國王 king ㄍㄨㄛˊ_ㄨㄤˊ|公園 park ㄍㄨㄥ_ㄩㄢˊ|工人 worker ㄍㄨㄥ_ㄖㄣˊ|公車 bus ㄍㄨㄥ_ㄔㄜ
    |蝸牛 snail ㄍㄨㄚ_ㄋㄧㄡˊ|女王 queen ㄋㄩˇ_ㄨㄤˊ|龍蝦 lobster ㄌㄨㄥˊ_ㄒㄧㄚ|流星 shooting-star ㄌㄧㄡˊ_ㄒㄧㄥ|駱駝 camel ㄌㄨㄛˋ_ㄊㄨㄛˊ|陀螺 top ㄊㄨㄛˊ_ㄌㄨㄛˊ|公主 princess ㄍㄨㄥ_ㄓㄨˇ
    |熊貓 panda ㄒㄩㄥˊ_ㄇㄠ|紅色 color-red ㄏㄨㄥˊ_ㄙㄜˋ|黃色 color-yellow ㄏㄨㄤˊ_ㄙㄜˋ|學生 student ㄒㄩㄝˊ_ㄕㄥ|鞦韆 swing ㄑㄧㄡ_ㄑㄧㄢ|蚯蚓 earthworm ㄑㄧㄡ_ㄧㄣˇ|輪胎 tire ㄌㄨㄣˊ_ㄊㄞ
    |樓梯 stairs ㄌㄡˊ_ㄊㄧ`.trim().split(/\s*\|\s*/).map((text) => {
    const [word, pic, spell] = text.split(" ");
    return { word, pic, spell: spell.replace("_", " "), chars: spell.split("_").map(split) };
  });
  const BY_WORD = {};
  WORDS.concat(DUO).forEach((row) => { BY_WORD[row.word] = row; });

  const INITIALS = Array.from("ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄐㄑㄒㄓㄔㄕㄖㄗㄘㄙ");
  const MEDIALS = Array.from("ㄧㄨㄩ");
  const FINALS = Array.from("ㄚㄛㄜㄝㄞㄟㄠㄡㄢㄣㄤㄥ");
  const TONES = ["", "ˊ", "ˇ", "ˋ"]; // the first tone is not written

  function split(spell) {
    const chars = Array.from(spell);
    const tone = "ˊˇˋ".includes(chars[chars.length - 1]) ? chars.pop() : "";
    const base = chars.join("");
    const ini = /[ㄅ-ㄙ]/.test(chars[0]) ? chars.shift() : ""; // the window that is done may have none
    const fin = chars.pop() || "";
    return { ini, med: chars[0] || "", fin, tone, base };
  }

  // The four tones a child compares at 困難: a character the voice reads as that syllable in that
  // tone. "~" is a tone Mandarin does not use with that syllable (or only in characters with two
  // readings): it is made from the clip named after it by moving its pitch (generate_audio.py).
  // It is never the right answer; the right one is always the word's own character.
  const TONE_CHARS = {
    ㄌㄨ: "嚕爐魯鹿", ㄐㄧ: "雞急擠記", ㄑㄧ: "七騎起氣", ㄓㄨ: "豬竹煮住", ㄕㄨ: "書贖鼠樹", ㄇㄚ: "媽麻馬罵",
    ㄅㄚ: "八拔把爸", ㄕㄜ: "奢蛇捨射", ㄏㄞ: "嗨孩海害", ㄅㄠ: "包雹寶豹", ㄕㄡ: "收熟手瘦", ㄇㄠ: "貓毛卯帽",
    ㄊㄤ: "湯糖躺燙", ㄈㄢ: "翻煩反飯", ㄅㄧ: "逼鼻筆閉", ㄆㄠ: "拋袍跑泡", ㄘㄞ: "猜才踩菜",
    ㄌㄨㄥ: "~龍攏~", ㄏㄨㄚ: "花滑~畫", ㄐㄧㄠ: "交~腳叫", ㄑㄧㄡ: "秋球糗~", ㄔㄨㄢ: "穿船喘串", ㄔㄨㄤ: "窗床闖創",
    ㄘㄨㄥ: "蔥叢~~", ㄙㄨㄛ: "縮~鎖~", ㄏㄨㄛ: "~活火貨", ㄕㄨㄟ: "~~水睡", ㄋㄧㄠ: "~~鳥尿", ㄋㄧㄡ: "妞牛扭~",
    ㄐㄧㄡ: "揪~九舊", ㄌㄧㄡ: "溜流柳六", ㄐㄧㄢ: "尖~剪劍", ㄒㄩㄥ: "兄熊~~", ㄐㄧㄥ: "晶~井鏡", ㄍㄨㄛ: "鍋國果過",
    ㄓㄨㄥ: "鐘~腫眾", ㄔㄨㄥ: "充蟲寵~", ㄒㄧㄚ: "蝦霞~下", ㄒㄩㄝ: "靴學雪穴", ㄅㄧㄥ: "冰~餅病", ㄇㄧㄢ: "~棉免麵",
    ㄒㄧㄝ: "些鞋寫謝", ㄗㄨㄟ: "~~嘴最", ㄑㄧㄢ: "千錢淺欠", ㄑㄧㄤ: "槍牆搶嗆", ㄉㄨㄥ: "東~懂洞", ㄒㄧㄠ: "消~小笑",
    ㄒㄧㄣ: "心~~信", ㄆㄧㄠ: "飄瓢瞟票", ㄊㄧㄢ: "天田舔~",
    // Only asked in words of two characters.
    ㄉㄧㄢ: "顛~點電", ㄒㄧㄤ: "香祥想象", ㄍㄨㄚ: "瓜~寡掛", ㄍㄨㄥ: "公~拱共", ㄌㄧㄥ: "~鈴領另", ㄐㄧㄣ: "金~緊近",
    ㄆㄧㄥ: "乒瓶~~", ㄊㄧㄠ: "挑條窕跳", ㄏㄨㄥ: "烘紅~訌", ㄑㄧㄥ: "青晴請慶", ㄊㄨㄛ: "拖駝妥拓", ㄅㄧㄢ: "鞭~扁變",
    ㄌㄧㄢ: "~蓮臉鍊", ㄍㄨㄟ: "龜~鬼貴", ㄒㄧㄥ: "星行醒姓", ㄊㄧㄥ: "廳停挺~",
  };
  // 聲母＋韻母 words that can also ask the tone at 困難.
  const TONE_TWO = TWO.filter((row) => TONE_CHARS[row.base]);

  // Which characters of a two-character word can be asked: size 2 is 聲母＋韻母, size 3 has ㄧㄨㄩ too.
  // With the tone (困難) only syllables whose four tones are above.
  const canAsk = (row, size, withTone) => [0, 1].filter((at) => {
    const part = row.chars[at];
    return part.ini && part.fin && (part.med ? 3 : 2) === size && (!withTone || Boolean(TONE_CHARS[part.base]));
  });
  const DUO_TWO = DUO.filter((row) => canAsk(row, 2).length);
  const DUO_THREE = DUO.filter((row) => canAsk(row, 3, true).length);
  const DUO_TONE = DUO.filter((row) => canAsk(row, 2, true).length);
  // The asked character is said alone after the word (「草莓，莓」): a character the voice reads as
  // that syllable, where the tones above don't have it.
  const SAY_CHARS = {};
  `班ㄅㄢ布ㄅㄨˋ福ㄈㄨˊ葡ㄆㄨˊ桃ㄊㄠˊ旁ㄆㄤˊ皮ㄆㄧˊ袋ㄉㄞˋ屁ㄆㄧˋ古ㄍㄨˇ爬ㄆㄚˊ山ㄕㄢ蜜ㄇㄧˋ封ㄈㄥ車ㄔㄜ梅ㄇㄟˊ迷ㄇㄧˊ飛ㄈㄟ鳳ㄈㄥˋ梨ㄌㄧˊ蒸ㄓㄥ
    肥ㄈㄟˊ造ㄗㄠˋ法ㄈㄚˇ盤ㄆㄢˊ大ㄉㄚˋ蛋ㄉㄢˋ高ㄍㄠ弟ㄉㄧˋ圖ㄊㄨˊ燈ㄉㄥ豆ㄉㄡˋ毯ㄊㄢˇ杜ㄉㄨˋ頭ㄊㄡˊ土ㄊㄨˇ太ㄊㄞˋ奶ㄋㄞˇ男ㄋㄢˊ鬧ㄋㄠˋ尼ㄋㄧˊ
    茶ㄔㄚˊ辣ㄌㄚˋ老ㄌㄠˇ里ㄌㄧˇ立ㄌㄧˋ卡ㄎㄚˇ烤ㄎㄠˇ口ㄎㄡˇ照ㄓㄠˋ咖ㄎㄚ苦ㄎㄨˇ湖ㄏㄨˊ河ㄏㄜˊ漢ㄏㄢˋ到ㄉㄠˋ護ㄏㄨˋ他ㄊㄚ巨ㄐㄩˋ人ㄖㄣˊ場ㄔㄤˇ
    西ㄒㄧ蓋ㄍㄞˋ章ㄓㄤ帳ㄓㄤˋ朋ㄆㄥˊ真ㄓㄣ城ㄔㄥˊ廚ㄔㄨˊ炒ㄔㄠˇ超ㄔㄠ杯ㄅㄟ綁ㄅㄤˇ房ㄈㄤˊ抽ㄔㄡ替ㄊㄧˋ沙ㄕㄚ發ㄈㄚ墨ㄇㄛˋ熱ㄖㄜˋ狗ㄍㄡˇ
    肉ㄖㄡˋ早ㄗㄠˇ餐ㄘㄢ足ㄗㄨˊ草ㄘㄠˇ倉ㄘㄤ測ㄘㄜˋ操ㄘㄠ森ㄙㄣ生ㄕㄥ婆ㄆㄛˊ米ㄇㄧˇ綠ㄌㄩˋ澀ㄙㄜˋ喇ㄌㄚˇ拉ㄌㄚ樂ㄌㄜˋ貪ㄊㄢ打ㄉㄚˇ抹ㄇㄛˇ
    科ㄎㄜ抖ㄉㄡˇ渴ㄎㄜˇ賽ㄙㄞˋ白ㄅㄞˊ板ㄅㄢˇ貝ㄅㄟˋ殼ㄎㄜˊ黑ㄏㄟ藍ㄌㄢˊ套ㄊㄠˋ斧ㄈㄨˇ腦ㄋㄠˇ閃ㄕㄢˇ門ㄇㄣˊ鋼ㄍㄤ狼ㄌㄤˊ棒ㄅㄤˋ傷ㄕㄤ塔ㄊㄚˇ
    甘ㄍㄢ盟ㄇㄥˊ牌ㄆㄞˊ刀ㄉㄠ常ㄔㄤˊ女ㄋㄩˇ掌ㄓㄤˇ乳ㄖㄨˇ繩ㄕㄥˊ梯ㄊㄧ披ㄆㄧ薩ㄙㄚˋ柴ㄔㄞˊ噹ㄉㄤ胎ㄊㄞ樓ㄌㄡˊ`
    .replace(/([^\sㄅ-ㄩˊˇˋ])([ㄅ-ㄩ]+[ˊˇˋ]?)/g, (_, ch, spell) => { SAY_CHARS[spell] = ch; return ""; });

  const ROUND = 10;
  const TRIES = 2; // a miss gives a hint; a second one shows the answer and adds no floor
  const CARDS = 3;

  // Never side by side: pairs many people in Taiwan say alike (ㄓㄗ, ㄣㄥ …) or that are easily
  // heard as each other, so a child who listens well is never wrong.
  const TOO_CLOSE = ["ㄓㄗ", "ㄔㄘ", "ㄕㄙ", "ㄖㄌ", "ㄋㄌ", "ㄈㄏ", "ㄖㄙ", "ㄐㄓ", "ㄑㄔ", "ㄒㄕ", "ㄣㄥ", "ㄢㄤ", "ㄛㄡ", "ㄝㄟ", "ㄛㄜ", "ㄞㄟ", "ㄧㄩ"];
  const tooClose = (a, b) => TOO_CLOSE.some((pair) => pair.includes(a) && pair.includes(b) && a !== b);
  // Another name for the same picture: no mix of the choices may spell it.
  const ALSO = { 河: ["ㄒㄧ"], 飯: ["ㄇㄧ"], 肉: ["ㄊㄨㄟ"], 狗: ["ㄑㄩㄢ"], 田: ["ㄉㄧ"], 船: ["ㄊㄧㄥ"], 劍: ["ㄉㄠ"] };
  // 困難's wrong choices look or sound a little like the right one.
  const LIKE = {
    ㄅ: "ㄆㄉ", ㄆ: "ㄅㄊ", ㄇ: "ㄋㄈ", ㄈ: "ㄇㄆ", ㄉ: "ㄊㄅ", ㄊ: "ㄉㄎ", ㄋ: "ㄇㄉ", ㄌ: "ㄉㄍ", ㄍ: "ㄎㄉ", ㄎ: "ㄍㄊ",
    ㄏ: "ㄎㄍ", ㄐ: "ㄑㄒ", ㄑ: "ㄐㄒ", ㄒ: "ㄑㄐ", ㄓ: "ㄔㄕ", ㄔ: "ㄓㄕ", ㄕ: "ㄔㄓ", ㄖ: "ㄕㄓ", ㄗ: "ㄘㄙ", ㄘ: "ㄗㄙ", ㄙ: "ㄘㄗ",
    ㄚ: "ㄠㄞ", ㄛ: "ㄠㄚ", ㄜ: "ㄚㄡ", ㄝ: "ㄚㄞ", ㄞ: "ㄚㄠ", ㄟ: "ㄠㄡ", ㄠ: "ㄡㄚ", ㄡ: "ㄠㄢ", ㄢ: "ㄣㄞ", ㄣ: "ㄢㄡ", ㄤ: "ㄥㄠ", ㄥ: "ㄤㄡ",
  };

  const LINES = {
    ask: "怎麼拼？",
    rule: "拼對了，就蓋一層樓！",
    tone: "是哪一個聲音？",
    show: "我來拼給你看。",
    none: "沒關係，下次再一起蓋。",
    count: "三、二、一，發射！",
    duo: "拼白色窗戶裡的字。",
  };
  // Said when the tenth question is over: how high the house is, and its fireworks.
  const COUNT = ["", "一", "兩", "三", "四", "五", "六", "七", "八", "九", "十"];
  const TIERS = [
    { id: "none", from: 0 },
    { id: "sparkler", from: 1, line: "點仙女棒囉！" },
    { id: "small", from: 4, line: "放煙火囉！" },
    { id: "big", from: 7, line: "放大煙火囉！" },
    { id: "sky", from: 10, line: "變成城堡了！" },
  ];

  // What is built (TY, 2026-12-28: 「可以在原本的增加2」, 換大樓 = 每次蓋的不一樣). The words and the
  // rules are the same for all; js/house-kinds.js has the drawings. Each says how high it is in its
  // own way, and each height has its own ending. The house above keeps its lines.
  const KINDS = ["house", "tree", "cake", "sea", "rocket"];
  const ENDS = {
    tree: ["你蓋了#層樹屋", "螢火蟲來了！", "放煙火囉！", "放大煙火囉！", "大樹開花了！"],
    cake: ["你做了#層蛋糕", "點蠟燭囉！", "放煙火囉！", "放大煙火囉！", "變成彩虹蛋糕了！"],
    sea: ["你蓋了#層海底大樓", "水母發光了！", "放泡泡煙火囉！", "放大泡泡煙火囉！", "衝出海面了！"],
    rocket: ["你蓋了#節火箭", "飛過大樹了！", "飛進雲裡了！", "飛到雲上面了！", "飛上太空了！"],
  };
  const kindOf = (kind) => (KINDS.includes(kind) ? kind : "house");

  // Every kind once before one comes again, and never the same one twice in a row.
  function pickKind(seen, rng) {
    const rand = typeof rng === "function" ? rng : Math.random;
    const old = (Array.isArray(seen) ? seen : []).filter((kind) => KINDS.includes(kind));
    let open = KINDS.filter((kind) => !old.includes(kind));
    if (!open.length) open = KINDS.filter((kind) => kind !== old[old.length - 1]);
    return open[Math.floor(rand() * open.length)];
  }

  // The kinds built so far, this one last; after all of them the count starts over.
  function kindsAfter(seen, kind) {
    const old = (Array.isArray(seen) ? seen : []).filter((one) => KINDS.includes(one) && one !== kind);
    return old.length >= KINDS.length - 1 ? [kind] : old.concat(kind);
  }

  function tierOf(floors) {
    const n = Math.max(0, Math.min(ROUND, Number(floors) || 0));
    return TIERS.filter((tier) => n >= tier.from).pop().id;
  }

  function endLine(floors, kind) {
    const n = Math.max(0, Math.min(ROUND, Number(floors) || 0));
    if (!n) return LINES.none;
    const ends = ENDS[kind];
    if (ends) return `${ends[0].replace("#", COUNT[n])}，${ends[TIERS.filter((tier) => n >= tier.from).length - 1]}`;
    return `你蓋了${COUNT[n]}層樓，${TIERS.filter((tier) => n >= tier.from).pop().line}`;
  }

  function shuffle(list, rng) {
    const rand = typeof rng === "function" ? rng : Math.random;
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rand() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  // The right symbol and two wrong ones, never two that sound alike.
  function cards(right, pool, near, rng, bad) {
    const out = [right];
    near.concat(shuffle(pool, rng)).forEach((sym) => {
      if (out.length >= CARDS || out.includes(sym) || out.some((other) => tooClose(other, sym))) return;
      if (bad && bad(sym)) return;
      out.push(sym);
    });
    return shuffle(out, rng);
  }

  // One character of a two-character word, in the shape of a word above.
  const asked = (word, at) => {
    const row = BY_WORD[word];
    return row && row.chars ? Object.assign({ word, pic: row.pic }, row.chars[at]) : row;
  };

  // One question. slots: what the child picks, top to bottom; the rest is already in the house.
  // size: how many symbols the asked character of a two-character word has (canAsk); at is the one
  // asked, and mate the one that is spelled already.
  function question(word, levelId, rng, size) {
    const level = Number(levelId) || 1;
    let row = word;
    let more = {};
    if (word.chars) {
      const of = (n) => canAsk(word, n, level === 3);
      const at = shuffle(size ? of(size) : level === 3 && of(3).length ? of(3) : of(2), rng)[0];
      row = asked(word.word, at);
      more = { at, mate: Object.assign({}, word.chars[1 - at]) };
    }
    const slots = level === 1 ? ["fin"] : row.med ? ["ini", "med", "fin"] : ["ini", "fin"];
    const near = (sym) => (level === 3 ? shuffle(Array.from(LIKE[sym] || ""), rng) : []);
    const names = ALSO[row.word] || [];
    const step = { type: "house", word: row.word, pic: row.pic, spell: word.spell, ini: row.ini, med: row.med, fin: row.fin, tone: row.tone, base: row.base, slots, cards: {}, askTone: level === 3, ...more };
    step.cards.ini = level === 1 ? [row.ini] : cards(row.ini, INITIALS, near(row.ini), rng);
    if (row.med) step.cards.med = MEDIALS.slice();
    const pool = row.med ? FINALS : FINALS.concat(MEDIALS);
    const meds = step.cards.med || [""];
    step.cards.fin = cards(row.fin, pool, near(row.fin), rng, (fin) => step.cards.ini.some((ini) => meds.some((med) => names.includes(ini + med + fin))));
    return step;
  }

  // The words of one house: ten different ones, [word, size]. Two have one character, and the first
  // question is one of them. A word never asked comes before any other, then the ones asked lately
  // wait (played.js). 困難 asks mostly characters with ㄧㄨㄩ, and three of 聲母＋韻母.
  const SINGLE = 2;
  function pickWords(levelId, rng, times) {
    const box = times || {};
    const used = new Set();
    const take = (rows, n, size) => {
      const words = rows.map((row) => row.word).filter((word) => !used.has(word));
      const fresh = (word) => !(box[word] > 0);
      const order = played.order(words, box, rng);
      const list = order.filter(fresh).concat(order.filter((word) => !fresh(word))).slice(0, n);
      list.forEach((word) => used.add(word));
      return list.map((word) => [BY_WORD[word], size]);
    };
    const hard = Number(levelId) === 3;
    const one = shuffle(hard ? take(THREE, 1).concat(take(TONE_TWO, 1)) : take(TWO, SINGLE), rng);
    const two = hard ? take(DUO_THREE, 6, 3).concat(take(DUO_TONE, 2, 2)) : take(DUO_TWO, ROUND - SINGLE, 2);
    return one.slice(0, 1).concat(shuffle(one.slice(1).concat(two), rng));
  }

  // The rooms of one house, none twice; the ones not seen last time come first.
  function pickRooms(all, seen, rng) {
    const old = new Set(Array.isArray(seen) ? seen : []);
    const list = shuffle(all.filter((id) => !old.has(id)), rng).concat(shuffle(all.filter((id) => old.has(id)), rng));
    return shuffle(list.slice(0, ROUND), rng);
  }

  function steps(levelId, rng, times) {
    return pickWords(levelId, rng, times).map(([row, size]) => question(row, levelId, rng, size)).concat([{ type: "house-end" }]);
  }

  // Every slot filled: which ones are wrong.
  function wrongSlots(step, picks) {
    return step.slots.filter((slot) => picks[slot] !== step[slot]);
  }

  const parts = (step) => [step.ini, step.med, step.fin].filter(Boolean);
  const toneLine = (step, tone) => step.base + (tone || "");
  const fourLines = (step) => TONES.map((tone) => toneLine(step, tone));
  // What is asked: the word, and in a word of two characters the one to spell after it (「蘋果，果」).
  const wordLines = (step) => [step.word].concat(step.mate ? toneLine(step, step.tone) : []);
  // 「ㄇ、ㄚ，馬」: the symbols TY picked the recordings of, then the word. 「ㄍ、ㄨ、ㄛ，果，蘋果」.
  const spellLines = (step) => parts(step).concat(wordLines(step).reverse());
  // first: the very first question of a child; firstDuo: the first with two windows.
  const askLines = (prev, step, first, firstDuo) => {
    const rule = step.mate && firstDuo ? LINES.duo : [];
    if (prev && prev.type === "house") return wordLines(step).concat(rule);
    return wordLines(step).concat(LINES.ask, first ? LINES.rule : [], rule);
  };

  // The lines the unit says, for the recordings: { text, spoken }.
  function lines() {
    const out = Object.values(LINES).map((text) => ({ text }));
    KINDS.forEach((kind) => { for (let n = 1; n <= ROUND; n += 1) out.push({ text: endLine(n, kind) }); });
    WORDS.concat(DUO).forEach((row) => out.push({ text: row.word }));
    INITIALS.concat(MEDIALS, FINALS).forEach((sym) => out.push({ text: sym, spoken: `{~${sym}}` }));
    Object.keys(TONE_CHARS).forEach((base) => {
      const chars = Array.from(TONE_CHARS[base]);
      chars.forEach((ch, tone) => {
        // A made tone comes from the first tone when there is one (its pitch is flat), else
        // from the nearest real one.
        const from = [0, 3, 1, 2].map((at) => chars[at]).find((other) => other !== "~");
        out.push({ text: base + TONES[tone], spoken: ch === "~" ? `{=${from}${tone + 1}}` : ch });
      });
    });
    const said = new Set(out.map((line) => line.text));
    DUO_TWO.forEach((row) => canAsk(row, 2).forEach((at) => {
      const text = row.chars[at].base + row.chars[at].tone;
      if (!said.has(text)) out.push({ text, spoken: SAY_CHARS[text] });
      said.add(text);
    }));
    return out;
  }

  // Every second round of 認識注音 has a house (last: what the round before was).
  function turn(saved) {
    return !(saved && saved.last === "house");
  }

  // A house left halfway is kept in the child's settings (meta.zhuyinHouse) with the whole round,
  // so coming back the same day finds the same question and the same floors.
  function canResume(saved, today) {
    const round = saved && saved.round;
    return Boolean(round && round.day === today && Array.isArray(round.steps) && Array.isArray(round.rooms)
      && round.rooms.length === ROUND && round.at >= 0 && round.at < round.steps.length
      && round.floors >= 0 && round.floors <= ROUND
      && round.steps.every((step) => step && (step.type !== "house" || BY_WORD[step.word])));
  }

  return {
    TWO, THREE, WORDS, DUO, DUO_TWO, DUO_THREE, DUO_TONE, BY_WORD, TONE_TWO, canAsk, asked, SINGLE, TONES, TONE_CHARS, INITIALS, MEDIALS, FINALS, ROUND, TRIES, LINES, ALSO,
    KINDS, kindOf, pickKind, kindsAfter, split, tooClose, tierOf, endLine, question, pickWords, pickRooms, steps, wrongSlots, parts, wordLines, spellLines, toneLine, fourLines,
    askLines, lines, turn, canResume,
  };
});
