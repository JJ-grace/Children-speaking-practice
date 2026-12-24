(function (root, factory) {
  const api = factory(typeof require === "function" ? require("./played.js") : root.BOBO.played);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.explore = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (played) {
  // 小小探險家: 自然 and 社會 for a child about to start school (TY, 2026-12-24: 「還是要往 社會 和 自然
  // 想」「先做自然」「可以開發」). The themes are the ones of the 生活課程 of 小一 and 小二; the questions
  // are our own, and each answer was checked with a source. 39 at first, then as many again (TY:
  // 「自然社會要增加一倍的題目」).
  //
  // The child guesses first, by tapping a picture, and then every guess plays the same reveal: a
  // small animation, what happened (now) and why. Nothing ever says a guess was wrong. A right
  // guess gets 「你猜對了！」 and a coin.
  //
  // The pictures are in js/explore-art.js: the scene, one for each guess, and the reveal.
  // Nothing that is only sometimes true is said as if it always were, and nothing a child could get
  // hurt by (TY: 「題目要限定乳牙掉了，不然會以為牙齒掉了永遠可以長出新牙齒」).
  // Only one picture can be the answer, also to a clever child (TY: 「吸管也可以沿著杯壁戳出來」).
  //   level    1 簡單, 2 中等, 3 困難
  //   say      what HsiaoChen asks; ask: the question on the screen, one line, which
  //            says by itself what is asked (TY: 「應該要說先看到閃電還是先聽到雷聲」)
  //   guesses  the pictures to pick from; right: the one that happens
  //   layout   how the cards lie: three beside each other under the scene (three), two under the
  //            scene (two), tall cards without a scene (tall), wide ones under each other (rows)
  //   order    the pictures are put in order instead
  //   all      the question counts its pictures, so 簡單 leaves none out
  //   fixed    the cards stay in this order (左 and 右)
  //   turn     the scene can be mirrored: what is asked then
  //   ways     看地圖: what is asked and why for left, ahead and right; nows: what happened, by building
  const QUESTIONS = [
    // 自然
    { id: "melon", theme: "浮沉", name: "西瓜和石頭", level: 1, layout: "three", say: "丟進水裡，誰會浮起來？", ask: "丟進水裡，誰會浮起來？", guesses: ["melon", "stone", "none"], right: "melon", now: "西瓜浮起來了！", why: "大的不一定會沉，小的不一定會浮。" },
    { id: "orange", theme: "浮沉", name: "剝皮的柳丁", level: 2, layout: "two", say: "剝掉皮的柳丁，會浮還是會沉？", ask: "剝掉皮的柳丁，會浮還是會沉？", guesses: ["float", "sink"], right: "sink", now: "沒有皮的柳丁沉下去了！", why: "柳丁皮裡面有好多小空氣，像穿了救生衣。" },
    { id: "clay", theme: "浮沉", name: "黏土船", level: 3, layout: "three", say: "黏土怎麼捏才會浮起來？", ask: "黏土怎麼捏才會浮起來？", guesses: ["long", "bowl", "balls"], right: "bowl", now: "捏成碗就浮起來了！", why: "碗中間空空的，可以推開好多水，水就把它托起來。" },
    { id: "shiny", theme: "磁鐵", name: "磁鐵吸誰", level: 2, layout: "three", all: true, say: "磁鐵會吸住誰？", ask: "磁鐵會吸住誰？", guesses: ["clip", "coin", "foil"], right: "clip", now: "吸住迴紋針了！", why: "迴紋針是鐵做的。亮亮的不一定是鐵。" },
    { id: "rescue", theme: "磁鐵", name: "瓶子裡的迴紋針", level: 3, layout: "three", say: "瓶子蓋著，用誰能讓迴紋針跑上來？", ask: "瓶子蓋著，誰能讓迴紋針上來？", guesses: ["straw", "magnet", "sticker"], right: "magnet", now: "磁鐵把它吸上來了！", why: "磁鐵貼在瓶子外面往上移，隔著瓶子也吸得到。" },
    { id: "redred", theme: "磁鐵", name: "紅色對紅色", level: 2, layout: "two", say: "磁鐵的紅色對紅色，會怎麼樣？", ask: "磁鐵的紅色對紅色，會怎麼樣？", guesses: ["stick", "push"], right: "push", now: "它們互相推開了！", why: "一樣的頭會推開，不一樣的頭才會黏在一起。" },
    { id: "side", theme: "影子", name: "影子在哪邊", level: 1, layout: "two", fixed: true, say: "太陽在左邊，影子會在哪一邊？", ask: "太陽在左邊，影子會在哪一邊？", guesses: ["left", "right"], right: "right", now: "影子在這裡！", why: "太陽在這一邊，影子就跑到另外一邊。", turn: { say: "太陽在右邊，影子會在哪一邊？", right: "left" } },
    { id: "noon", theme: "影子", name: "中午的影子", level: 2, layout: "rows", all: true, say: "哪一張是中午？", ask: "哪一張是中午？", guesses: ["morning", "noon", "evening"], right: "noon", now: "影子短短的，就是中午！", why: "中午太陽爬得最高，影子就變得最短。" },
    { id: "torch", theme: "影子", name: "小熊的影子", level: 3, layout: "three", say: "小熊走近手電筒，影子會怎麼樣？", ask: "走近手電筒，影子會怎麼樣？", guesses: ["bigger", "smaller", "same"], right: "bigger", now: "影子變大了！", why: "離燈越近，影子越大。" },
    { id: "bubble", theme: "泡泡", name: "三角形吹泡泡", level: 2, layout: "three", say: "三角形吹出來的泡泡，是什麼形狀？", ask: "三角形吹的泡泡，是什麼形狀？", guesses: ["three", "four", "round"], right: "round", now: "泡泡都是圓圓的！", why: "泡泡的皮會一直縮，縮成圓圓的球。" },
    { id: "wind", theme: "風", name: "誰的風最大", level: 1, layout: "tall", say: "哪一張的風最大？", ask: "哪一張的風最大？", guesses: ["still", "flying", "storm"], right: "storm", now: "這裡的風最大！", why: "看旗子、樹和雨傘，就知道風有多大。" },
    { id: "inside", theme: "種子", name: "種子在裡面", level: 2, layout: "tall", say: "誰裡面找不到種子？", ask: "誰裡面找不到種子？", guesses: ["tomato", "carrot", "cucumber"], right: "carrot", now: "紅蘿蔔裡面沒有種子！", why: "紅蘿蔔是根，長在土裡面。" },
    { id: "first", theme: "種子", name: "種子發芽", level: 2, layout: "three", say: "種子發芽，誰最先跑出來？", ask: "種子發芽，誰最先跑出來？", guesses: ["leaf", "root", "flower"], right: "root", now: "根最先跑出來！", why: "根先鑽出來喝水，再長出葉子。" },
    { id: "beans", theme: "種子", name: "三杯綠豆", level: 3, layout: "tall", all: true, say: "哪一杯不會發芽？", ask: "哪一杯不會發芽？", guesses: ["sun", "dark", "dry"], right: "dry", now: "沒有水的不會發芽！", why: "種子要喝水才會發芽，暗暗的地方也可以發芽。" },
    { id: "hooks", theme: "種子", name: "黏在小狗身上", level: 3, layout: "three", say: "小狗身上的種子是誰的？", ask: "小狗身上的種子是誰的？", guesses: ["dandelion", "bidens", "lotus"], right: "bidens", now: "是大花咸豐草的！", why: "它的種子有小鉤子，會勾住小狗的毛。蒲公英是用飛的。" },
    { id: "butterfly", theme: "小動物", name: "蝴蝶長大", level: 1, layout: "order", say: "排排看，蝴蝶是怎麼長大的？", ask: "排排看，蝴蝶怎麼長大？", order: ["eggs", "caterpillar", "pupa", "butterfly"], now: "蛋、毛毛蟲、蛹、蝴蝶！", why: "毛毛蟲先變成蛹，在裡面慢慢變成蝴蝶。" },
    { id: "tadpole", theme: "小動物", name: "蝌蚪變青蛙", level: 3, layout: "three", say: "小蝌蚪先長出哪一雙腳？", ask: "小蝌蚪先長出哪一雙腳？", guesses: ["front", "back", "both"], right: "back", now: "後腳先長出來！", why: "先長後腳，再長前腳。" },
    { id: "foot", theme: "小動物", name: "誰的腳印", level: 2, layout: "three", say: "這是誰的腳印？", ask: "這是誰的腳印？", guesses: ["chicken", "duck", "dog"], right: "duck", now: "是鴨子走過去！", why: "鴨子的腳趾中間有皮連著，像船槳，游泳好用。" },
    { id: "puddles", theme: "水", name: "兩灘水", level: 1, layout: "tall", say: "哪一灘水先不見？", ask: "哪一灘水先不見？", guesses: ["sun", "tree"], right: "sun", now: "太陽曬到的先不見了！", why: "太陽把水曬熱，水就跑到空氣裡了。" },
    { id: "towel", theme: "水", name: "濕毛巾", level: 2, layout: "three", say: "哪一條毛巾先乾？", ask: "哪一條毛巾先乾？", guesses: ["open", "wad", "same"], right: "open", now: "攤開的先乾了！", why: "攤開來，水比較容易跑到空氣裡。" },
    { id: "scarf", theme: "冷和熱", name: "冰塊圍圍巾", level: 3, layout: "tall", say: "哪一塊冰先變成水？", ask: "哪一塊冰先變成水？", guesses: ["scarf", "bare"], right: "bare", now: "沒有包的先變成水了！", why: "圍巾不會自己變熱，它把外面的熱擋住了。" },
    { id: "green", theme: "顏色", name: "變出綠色", level: 2, layout: "three", say: "哪兩個顏色可以變成綠色？", ask: "哪兩個顏色可以變成綠色？", guesses: ["redyellow", "yellowblue", "redblue"], right: "yellowblue", now: "黃色加藍色，變成綠色了！", why: "紅色加黃色會變橘色，紅色加藍色會變紫色。" },
    { id: "phone", theme: "聲音", name: "紙杯電話", level: 2, layout: "rows", say: "哪一個紙杯電話聽得清楚？", ask: "哪一個紙杯電話聽得清楚？", guesses: ["tight", "loose"], right: "tight", now: "線拉直就聽到了！", why: "線拉緊了，聲音才能沿著線跑過去。" },
    { id: "choco", theme: "冷和熱", name: "太陽下的巧克力", level: 1, layout: "three", say: "放在太陽下，誰會變軟？", ask: "放在太陽下，誰會變軟？", guesses: ["chocolate", "stone", "marbles"], right: "chocolate", now: "巧克力變軟了！", why: "巧克力一熱就變軟，冰起來又會變硬。" },
    { id: "icecup", theme: "冷和熱", name: "冰水的杯子", level: 3, layout: "two", say: "裝冰水的杯子，外面會怎麼樣？", ask: "裝冰水的杯子，外面會怎麼樣？", guesses: ["dry", "drops"], right: "drops", now: "杯子外面有小水珠！", why: "空氣裡有看不到的水，碰到冰冰的杯子就變成水珠。" },
    { id: "sugar", theme: "水", name: "糖不見了", level: 2, layout: "three", all: true, say: "放進水裡攪一攪，誰會不見？", ask: "放進水裡攪一攪，誰會不見？", guesses: ["sugar", "sand", "marbles"], right: "sugar", now: "糖不見了！", why: "糖還在水裡，只是看不到。不認識的水，不可以喝。" },
    { id: "dive", theme: "空氣", name: "杯子裡的紙", level: 3, layout: "two", say: "杯子倒過來壓進水裡，紙會濕掉嗎？", ask: "杯子倒著進水，紙會濕掉嗎？", guesses: ["wet", "dry"], right: "dry", now: "紙還是乾的！", why: "杯子裡有空氣，水跑不進去。" },
    { id: "balloon", theme: "空氣", name: "放開氣球", level: 1, layout: "three", say: "沒有綁的氣球，一放開會怎麼樣？", ask: "沒綁的氣球，一放開會怎麼樣？", guesses: ["fly", "fall", "pop"], right: "fly", now: "氣球飛出去了！", why: "裡面的空氣往後噴，氣球就往前飛。" },
    { id: "ramp", theme: "滾和滑", name: "斜斜的木板", level: 1, layout: "three", say: "誰會一直滾下去？", ask: "誰會一直滾下去？", guesses: ["ball", "block", "book"], right: "ball", now: "球滾下去了！", why: "圓圓的會滾，方方的不會滾。" },
    { id: "seesaw", theme: "翹翹板", name: "爸爸坐哪裡", level: 3, layout: "rows", say: "爸爸坐哪裡，翹翹板才會平？", ask: "爸爸坐哪裡，翹翹板才會平？", guesses: ["end", "near"], right: "near", now: "坐靠近中間的地方！", why: "重的人往中間坐，兩邊就可以平平的。" },
    { id: "through", theme: "光", name: "小貓躲起來", level: 1, layout: "three", say: "隔著誰還看得到小貓？", ask: "隔著誰還看得到小貓？", guesses: ["glass", "door", "box"], right: "glass", now: "隔著玻璃看得到！", why: "光可以穿過玻璃，穿不過木頭和紙箱。" },
    { id: "moon", theme: "月亮", name: "每天的月亮", level: 2, layout: "rows", say: "月亮每天的樣子都一樣嗎？", ask: "月亮每天的樣子都一樣嗎？", guesses: ["same", "change"], right: "change", now: "月亮的樣子會慢慢變！", why: "有時彎彎的，有時圓圓的，大約一個月輪一次。" },
    { id: "rainbow", theme: "天氣", name: "雨停了", level: 1, layout: "three", say: "雨停了，太陽出來，可能看到誰？", ask: "雨停了太陽出來，可能看到誰？", guesses: ["rainbow", "snowflake", "stars"], right: "rainbow", now: "天空有彩虹！", why: "太陽照到天上的小水滴，有時候就會出現彩虹。" },
    { id: "thunder", theme: "天氣", name: "閃電和雷聲", level: 2, layout: "two", say: "打雷了，先看到閃電還是先聽到雷聲？", ask: "先看到閃電，還是先聽到雷聲？", guesses: ["see", "hear"], right: "see", now: "先看到閃電！", why: "光跑得比聲音快。看到閃電，要趕快躲進屋子裡。" },
    { id: "clouds", theme: "天氣", name: "要下雨的雲", level: 1, layout: "tall", say: "哪一朵雲比較會下雨？", ask: "哪一朵雲比較會下雨？", guesses: ["white", "dark"], right: "dark", now: "黑黑的雲比較會下雨！", why: "雲裡的小水滴越來越多，雲就變得又厚又黑。" },
    { id: "legs", theme: "小動物", name: "誰的腳最多", level: 2, layout: "tall", all: true, say: "誰的腳最多？", ask: "誰的腳最多？", guesses: ["ant", "ladybug", "spider"], right: "spider", now: "蜘蛛的腳最多！", why: "蜘蛛有八隻腳，螞蟻和瓢蟲有六隻腳。" },
    { id: "hide", theme: "小動物", name: "躲在葉子上", level: 2, layout: "three", say: "躲在葉子上，誰最難找？", ask: "躲在葉子上，誰最難找？", guesses: ["mantis", "ladybug", "bee"], right: "mantis", now: "綠色的螳螂最難找！", why: "牠和葉子一樣是綠色，小鳥不容易看到。" },
    { id: "night", theme: "小動物", name: "晚上誰出來", level: 1, layout: "three", say: "晚上誰出來找東西吃？", ask: "晚上誰出來找東西吃？", guesses: ["owl", "rooster", "butterfly"], right: "owl", now: "貓頭鷹出來了！", why: "很多貓頭鷹白天睡覺，晚上才出來。" },
    { id: "hatch", theme: "小動物", name: "蛋裡面是誰", level: 2, layout: "three", say: "誰是從蛋裡面孵出來的？", ask: "誰是從蛋裡孵出來的？", guesses: ["dog", "turtle", "rabbit"], right: "turtle", now: "烏龜是從蛋裡孵出來的！", why: "小狗和小兔子是從媽媽肚子裡生出來的。" },
    { id: "whale", theme: "大海", name: "誰不是魚", level: 3, layout: "tall", all: true, say: "誰不是魚？", ask: "誰不是魚？", guesses: ["shark", "whale", "fish"], right: "whale", now: "鯨魚不是魚！", why: "鯨魚要浮上來吸氣，寶寶還會喝媽媽的奶。" },
    { id: "soil", theme: "植物", name: "從土裡挖出來", level: 2, layout: "tall", say: "誰是從土裡挖出來的？", ask: "誰是從土裡挖出來的？", guesses: ["corn", "peanut", "tomato"], right: "peanut", now: "花生是從土裡挖出來的！", why: "花生的花開在上面，果子會鑽進土裡。" },
    { id: "lean", theme: "植物", name: "窗邊的植物", level: 3, layout: "two", say: "小盆栽會往哪邊彎？", ask: "小盆栽會往哪邊彎？", guesses: ["toward", "away"], right: "toward", now: "往亮亮的窗戶那邊彎！", why: "植物喜歡陽光，會往亮的地方靠過去。" },
    { id: "dye", theme: "植物", name: "喝藍色水的花", level: 2, layout: "three", say: "白花喝藍色的水，會變什麼顏色？", ask: "白花喝藍水，會變什麼顏色？", guesses: ["white", "blue", "red"], right: "blue", now: "白色的花變藍了！", why: "花會喝水，藍色的水一直喝到花瓣裡。" },
    { id: "drum", theme: "聲音", name: "鼓上的米", level: 2, layout: "two", say: "敲一下鼓，鼓上的米會怎麼樣？", ask: "敲一下鼓，鼓上的米會怎麼樣？", guesses: ["jump", "still"], right: "jump", now: "米跳起來了！", why: "敲鼓的時候鼓皮會抖，聲音就是抖出來的。" },
    { id: "nose", theme: "身體", name: "矇著眼睛猜", level: 1, layout: "three", say: "看不到，怎麼知道是香蕉？", ask: "看不到，怎麼知道是香蕉？", guesses: ["nose", "ear", "eyes"], right: "nose", now: "用鼻子聞一聞！", why: "香蕉香香的，鼻子一聞就知道。" },
    { id: "tooth", theme: "身體", name: "乳牙掉了", level: 2, layout: "two", say: "乳牙掉了，以後會怎麼樣？", ask: "乳牙掉了，以後會怎麼樣？", guesses: ["grow", "gap"], right: "grow", now: "會長出新的牙齒！", why: "乳牙只換一次。新的牙齒掉了就不會再長，要好好刷牙。" },
    // 社會
    { id: "quake", theme: "地震", name: "地震了", level: 2, layout: "three", say: "地震了！第一件事做什麼？", ask: "地震了！第一件事做什麼？", guesses: ["run", "table", "window"], right: "table", now: "躲到桌子下面，抓住桌腳！", why: "先趴下、躲好、抓穩，保護頭和脖子。" },
    { id: "hurt", theme: "打電話", name: "阿公跌倒了", level: 2, layout: "two", say: "阿公跌倒站不起來，電話打哪一個？", ask: "阿公站不起來，電話打哪一個？", guesses: ["police", "ambulance"], right: "ambulance", now: "打 119！", why: "有人受傷很嚴重，或是失火，都打 119。" },
    { id: "light", theme: "過馬路", name: "小綠人在閃", level: 2, layout: "rows", say: "你在路邊，小綠人在閃，怎麼辦？", ask: "還沒走，小綠人在閃，怎麼辦？", guesses: ["run", "wait", "mid"], right: "wait", now: "在路邊等下一次綠燈！", why: "一閃一閃是說時間快到了，還沒走就先等。" },
    { id: "sign", theme: "看牌子", name: "小心的牌子", level: 2, layout: "tall", say: "哪一個牌子在說小心？", ask: "哪一個牌子在說小心？", guesses: ["way", "no", "care"], right: "care", now: "是這個三角形的牌子！", why: "三角形是小心，紅色斜線是不可以。" },
    { id: "lost", theme: "走失了", name: "找不到媽媽", level: 2, layout: "three", say: "找不到媽媽，先怎麼做？", ask: "找不到媽媽，先怎麼做？", guesses: ["escalator", "clerk", "stranger"], right: "clerk", now: "請店員幫忙！", why: "店員會幫你找媽媽，不要自己跑去找。" },
    { id: "rice", theme: "從哪裡來", name: "稻子變成飯", level: 2, layout: "order", say: "稻子怎麼變成飯？排排看。", ask: "稻子怎麼變成飯？", order: ["plant", "husk", "rice", "bowl"], now: "稻子、稻穀、白米、一碗飯！", why: "稻穀脫掉外面的殼，磨一磨，才變成白米。" },
    { id: "notrice", theme: "從哪裡來", name: "誰不是米做的", level: 3, layout: "tall", all: true, say: "誰不是米做的？", ask: "誰不是米做的？", guesses: ["niangao", "bun", "tangyuan"], right: "bun", now: "饅頭不是米做的！", why: "饅頭是麵粉做的，年糕和湯圓是米做的。" },
    { id: "tofu", theme: "從哪裡來", name: "豆腐是誰變的", level: 2, layout: "three", say: "豆腐是誰變的？", ask: "豆腐是誰變的？", guesses: ["milk", "bean", "rice"], right: "bean", now: "是黃豆變的！", why: "黃豆磨成豆漿，再變成一塊一塊的豆腐。" },
    { id: "boats", theme: "節日", name: "艾草和龍舟", level: 1, layout: "three", say: "掛艾草、划龍舟，要吃什麼？", ask: "掛艾草、划龍舟，要吃什麼？", guesses: ["mooncake", "zongzi", "tangyuan"], right: "zongzi", now: "大家會吃粽子！", why: "這是端午節，要吃粽子。" },
    { id: "year", theme: "節日", name: "節日排一排", level: 3, layout: "order", say: "從過年開始，把節日排一排。", ask: "從過年開始，把節日排一排", order: ["newyear", "dragon", "moon"], now: "過年、端午節、中秋節！", why: "先過年，再端午節，最後是中秋節。" },
    { id: "beast", theme: "節日", name: "年獸來了", level: 1, layout: "three", say: "用什麼把年獸嚇跑？", ask: "用什麼把年獸嚇跑？", guesses: ["candy", "flower", "firecrackers"], right: "firecrackers", now: "鞭炮把年獸嚇跑了！", why: "故事裡說，年獸怕紅色、怕火，也怕很大的聲音。" },
    { id: "paper", theme: "環保", name: "不能回收的紙", level: 3, layout: "tall", all: true, say: "哪一個不可以回收？", ask: "哪一個不可以回收？", guesses: ["newspaper", "tissue", "box"], right: "tissue", now: "用過的衛生紙不可以回收！", why: "用過的衛生紙髒了，不能再變成新的紙。" },
    { id: "bags", theme: "環保", name: "誰的垃圾最少", level: 1, layout: "three", say: "用哪個袋子，垃圾最少？", ask: "用哪個袋子，垃圾最少？", guesses: ["plastic", "tote", "paper"], right: "tote", now: "用家裡帶來的布袋！", why: "布袋用完帶回家，下次還可以用。" },
    { id: "hot", theme: "夏天", name: "太陽好大", level: 2, layout: "three", say: "太陽好大，頭暈暈，先做什麼？", ask: "太陽好大，頭暈暈，先做什麼？", guesses: ["sun", "play", "shade"], right: "shade", now: "去樹下涼涼的地方！", why: "先離開太陽，再告訴大人。" },
    { id: "mosquito", theme: "夏天", name: "蚊子生蛋", level: 2, layout: "three", say: "蚊子會去哪裡生蛋？", ask: "蚊子會去哪裡生蛋？", guesses: ["leaf", "pot", "sand"], right: "pot", now: "去花盆下面的積水！", why: "蚊子的寶寶住在水裡，所以要把積水倒掉。" },
    { id: "smoke", theme: "失火", name: "門外都是煙", level: 3, layout: "three", say: "門外都是煙，先怎麼做？", ask: "門外都是煙，先怎麼做？", guesses: ["run", "shut", "wardrobe"], right: "shut", now: "把門關好，擋住煙！", why: "門外有煙就不要出去。關上門，打 119，等人來救。" },
    { id: "stairs", theme: "失火", name: "走哪裡下樓", level: 2, layout: "two", say: "失火了，走哪裡下樓？", ask: "失火了，走哪裡下樓？", guesses: ["elevator", "stairs"], right: "stairs", now: "走樓梯！", why: "失火的時候，電梯可能會停住，把人關在裡面。" },
    { id: "carseat", theme: "坐車", name: "坐哪裡最安全", level: 1, layout: "three", say: "坐車的時候，坐哪裡最安全？", ask: "坐車的時候，坐哪裡最安全？", guesses: ["lap", "front", "back"], right: "back", now: "坐後面的安全座椅！", why: "扣好帶子，車子突然停下來，才不會撞到。" },
    { id: "metro", theme: "坐車", name: "捷運開門了", level: 1, layout: "rows", say: "捷運開門了，誰先走？", ask: "捷運開門了，誰先走？", guesses: ["in", "out"], right: "out", now: "讓裡面的人先出來！", why: "裡面的人出來了，才有位子讓我們進去。" },
    { id: "truck", theme: "過馬路", name: "大卡車轉彎", level: 3, layout: "rows", say: "大卡車轉彎，站哪裡安全？", ask: "大卡車轉彎，站哪裡安全？", guesses: ["near", "far"], right: "far", now: "往後退，離大車遠一點！", why: "大車轉彎的時候，後面的輪子會靠過來。" },
    { id: "peel", theme: "環保", name: "香蕉皮丟哪裡", level: 2, layout: "three", say: "香蕉皮要丟哪裡？", ask: "香蕉皮要丟哪裡？", guesses: ["recycle", "food", "trash"], right: "food", now: "丟到廚餘桶！", why: "果皮可以做成肥料，給花和菜用。" },
    { id: "garbage", theme: "社區", name: "聽到音樂", level: 1, layout: "three", say: "聽到音樂，是誰來了？", ask: "聽到音樂，是誰來了？", guesses: ["garbage", "ambulance", "fire"], right: "garbage", now: "垃圾車來了！", why: "台灣的垃圾車會放音樂，請大家出來丟垃圾。" },
    { id: "letter", theme: "社區", name: "寄信給阿嬤", level: 3, layout: "order", say: "排排看，信怎麼送到阿嬤家？", ask: "信怎麼送到阿嬤家？", order: ["write", "post", "carrier", "granny"], now: "寫信、寄信、送信、收到信！", why: "信封上寫了地址，郵差才知道要送到哪裡。" },
    { id: "cheese", theme: "從哪裡來", name: "起司是誰變的", level: 2, layout: "three", say: "黃黃的起司是誰變的？", ask: "起司是誰變的？", guesses: ["milk", "corn", "egg"], right: "milk", now: "起司是牛奶變的！", why: "牛奶變成一塊一塊，再壓得緊緊的，就是起司。" },
    { id: "sheet", theme: "從哪裡來", name: "紙是誰變的", level: 2, layout: "three", say: "畫畫用的紙是誰變的？", ask: "紙是誰變的？", guesses: ["tree", "sheep", "sand"], right: "tree", now: "大部分的紙是大樹變的！", why: "木頭弄得碎碎的，加水壓平，再弄乾就是紙。" },
    { id: "salt", theme: "從哪裡來", name: "鹽從哪裡來", level: 2, layout: "three", say: "鹽是從哪裡來的？", ask: "鹽是從哪裡來的？", guesses: ["sea", "cow", "tree"], right: "sea", now: "鹽可以從海水曬出來！", why: "太陽把海水曬乾，留下來白白的就是鹽。" },
    { id: "guide", theme: "幫助別人", name: "工作中的導盲犬", level: 2, layout: "three", say: "導盲犬在工作，我們怎麼做？", ask: "導盲犬在工作，我們怎麼做？", guesses: ["pet", "feed", "quiet"], right: "quiet", now: "靜靜的看，不要吵牠！", why: "牠正在工作。摸牠或餵牠，牠會分心。" },
    { id: "fullmoon", theme: "節日", name: "中秋節的月亮", level: 1, layout: "three", say: "中秋節的月亮是哪一個？", ask: "中秋節的月亮是哪一個？", guesses: ["full", "half", "thin"], right: "full", now: "中秋節的月亮圓圓的！", why: "中秋節是農曆八月十五，月亮圓圓的，像月餅。" },
    { id: "lantern", theme: "節日", name: "提燈籠", level: 2, layout: "three", say: "過完年提燈籠，要吃什麼？", ask: "過完年提燈籠，要吃什麼？", guesses: ["tangyuan", "zongzi", "mooncake"], right: "tangyuan", now: "要吃湯圓！", why: "這是元宵節，吃湯圓，提燈籠。" },
    { id: "germs", theme: "健康", name: "手上還有誰", level: 2, layout: "two", say: "玩完玩具，手上會有什麼？", ask: "玩完玩具，手上會有什麼？", guesses: ["none", "germs"], right: "germs", now: "手上有好多小細菌！", why: "細菌太小，眼睛看不到。用肥皂洗手，就可以洗掉。" },
    { id: "typhoon", theme: "颱風", name: "陽台的花盆", level: 2, layout: "three", say: "颱風要來了，花盆怎麼辦？", ask: "颱風要來了，花盆怎麼辦？", guesses: ["leave", "inside", "umbrella"], right: "inside", now: "請大人搬進家裡！", why: "颱風的風很大，花盆會被吹下去，打到人。" },
    // The buildings stand somewhere else each time, and the way goes left, ahead or right.
    { id: "map", theme: "看地圖", name: "看地圖走走看", level: 3, layout: "map", say: "走到公園再右轉，會到哪裡？", ask: "走到公園再右轉，會到哪裡？", guesses: ["school", "post", "library"], right: "library", now: "走到圖書館了！", why: "右轉，就是往右手這一邊走。",
      ways: [
        { say: "走到公園再左轉，會到哪裡？", why: "左轉，就是往左手這一邊走。" },
        { say: "走到公園再一直往前走，會到哪裡？", ask: "走到公園再往前走，會到哪裡？", why: "一直往前走，不用轉彎。" },
        { say: "走到公園再右轉，會到哪裡？", why: "右轉，就是往右手這一邊走。" },
      ],
      nows: { school: "走到學校了！", post: "走到郵局了！", library: "走到圖書館了！" } },
  ];
  const KEYS = QUESTIONS.map((row) => row.id);
  const byId = (id) => QUESTIONS.find((row) => row.id === id) || null;

  // A round is five questions. slots: the levels they come from.
  // 簡單: two pictures to pick from. 中等 and 困難: all of them.
  const LEVELS = [
    { id: 1, name: "簡單", slots: [1, 1, 1, 2, 2], guesses: 2, given: 1 },
    { id: 2, name: "中等", slots: [1, 2, 2, 2, 3], guesses: 3, given: 1 },
    { id: 3, name: "困難", slots: [2, 2, 3, 3, 3], guesses: 3, given: 0 },
  ];
  const ROUND = 5;
  function levelOf(id) {
    return LEVELS.find((level) => level.id === Number(id)) || LEVELS[0];
  }

  const LINES = {
    guessed: "你猜對了！",
    done: "你好棒，探險完成了！",
  };
  function lines() {
    const out = Object.values(LINES);
    QUESTIONS.forEach((row) => {
      out.push(row.say, row.now, row.why);
      if (row.turn) out.push(row.turn.say);
      if (row.ways) out.push(...row.ways.map((way) => way.say), ...row.ways.map((way) => way.why), ...Object.values(row.nows));
    });
    return Array.from(new Set(out));
  }

  const listOf = (value) => (Array.isArray(value) ? value : []);

  function shuffle(list, rand) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rand() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  // Which questions: ones never seen first, from the slot's own level and then from the levels
  // next to it, so nothing comes back while there is something new near the child's level. After
  // that the ones asked longest ago (js/played.js). A theme comes twice only when it has to.
  function pickQuestions(level, state, rand) {
    const met = new Set(listOf(state.met));
    const order = played.order(KEYS, state.times, rand);
    const wait = played.held(KEYS, state.times);
    const picked = [];
    level.slots.forEach((want) => {
      const cost = (id) => {
        const row = byId(id);
        const far = Math.abs(row.level - want);
        return (far > 1 ? 40 : far * 2) + (met.has(id) ? 5 : 0) + (wait.has(id) ? 10 : 0) + (picked.some((other) => byId(other).theme === row.theme) ? 1 : 0);
      };
      const best = order.filter((id) => !picked.includes(id)).sort((a, b) => cost(a) - cost(b))[0];
      picked.push(best);
    });
    return picked;
  }

  // One question as it is played: which cards, in what order, mirrored or not.
  function makeStep(id, level, rand) {
    const row = byId(id);
    const told = { now: row.now, why: row.why };
    if (row.order) {
      const given = level.given;
      return { id, theme: row.theme, ...told, layout: "order", say: row.say, ask: row.ask, order: row.order, given, cards: shuffle(row.order.slice(given), rand), right: row.order.join(), flip: false };
    }
    const flip = Boolean(row.turn) && rand() < 0.5;
    let say = flip ? row.turn.say : row.say;
    let ask = flip ? row.turn.say : row.ask;
    let right = flip ? row.turn.right : row.right;
    let places;
    if (row.ways) {
      places = shuffle(row.guesses, rand);
      const way = Math.floor(rand() * 3);
      right = places[way];
      say = row.ways[way].say;
      ask = row.ways[way].ask || say;
      told.now = row.nows[right];
      told.why = row.ways[way].why;
    }
    let cards = row.guesses.slice();
    if (!row.all && cards.length > level.guesses) {
      const wrong = shuffle(cards.filter((name) => name !== right), rand).slice(0, level.guesses - 1);
      cards = cards.filter((name) => name === right || wrong.includes(name));
    }
    return { id, theme: row.theme, ...told, layout: row.layout, say, ask, cards: row.fixed ? cards : shuffle(cards, rand), right, flip, places };
  }

  // state: { met, times (played.times) }
  function makeRound(levelId, state, rng) {
    const rand = typeof rng === "function" ? rng : Math.random;
    const level = levelOf(levelId);
    const steps = pickQuestions(level, state || {}, rand).map((id) => makeStep(id, level, rand));
    return { level: level.id, steps };
  }

  // How a guess's picture is sized (js/explore-art.js SIZES), which goes by how many there are.
  function sizeOf(step) {
    const n = step.cards.length;
    if (step.layout === "tall") return n === 2 ? "tall2" : "tall";
    if (step.layout === "rows") return n === 2 ? "rows2" : "rows3";
    if (step.layout === "order" || step.layout === "map") return step.layout;
    return n === 2 ? "two" : "three";
  }

  // What is said with the reveal: what happened, and why.
  function revealLines(step, own) {
    return [step.now].concat(own ? LINES.guessed : [], step.why);
  }
  const isRight = (step, guess) => (Array.isArray(guess) ? guess.join() : String(guess)) === step.right;

  // Three stars for a finished round: guessing is the point, so they do not go by right answers.
  // The level does, the same rule as 學英文: two rounds in a row with 80% or more right guesses
  // move up a level, a round under 40% moves down.
  const AUTO_UP = 0.8;
  const AUTO_DOWN = 0.4;
  const AUTO_KEEP = 10;
  function roundScore(log, levelId) {
    const rows = listOf(log);
    return { level: levelOf(levelId).id, right: rows.filter((row) => row.own).length, total: rows.length };
  }
  function nextAutoLevel(current, rounds) {
    const level = levelOf(current).id;
    const list = listOf(rounds);
    const rate = (row) => (row && row.total ? row.right / row.total : 0);
    const latest = list[list.length - 1];
    if (latest && latest.level === level && level > 1 && rate(latest) < AUTO_DOWN) return level - 1;
    const lastTwo = list.slice(-2);
    if (level < 3 && lastTwo.length === 2 && lastTwo.every((row) => row.level === level && rate(row) >= AUTO_UP)) return level + 1;
    return level;
  }
  function addRound(rounds, score) {
    return listOf(rounds).concat([score]).slice(-AUTO_KEEP);
  }

  return { QUESTIONS, KEYS, LEVELS, ROUND, LINES, byId, levelOf, lines, makeRound, makeStep, sizeOf, revealLines, isRight, roundScore, nextAutoLevel, addRound };
});
