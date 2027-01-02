(function (root, factory) {
  // The questions that were added later stand in files of their own, one for each batch, so several can be
  // written at the same time (TY, 2026-12-25: 「開多個支線出題」).
  const names = ["dino", "sea", "listen", "body", "ride", "grow", "wild", "feel", "daily", "roam", "rescue"];
  const parts = names.map((name) => (typeof require === "function" ? require(`./explore-parts/${name}.js`) : root.BOBO.exploreParts[name]));
  const api = factory(typeof require === "function" ? require("./played.js") : root.BOBO.played, parts);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.explore = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (played, parts) {
  // 小小探險家: 自然 and 社會 for a child about to start school (TY, 2026-12-24: 「還是要往 社會 和 自然
  // 想」「先做自然」「可以開發」). The themes are the ones of the 生活課程 of 小一 and 小二; the questions
  // are our own, and each answer was checked with a source. 39 at first, then as many again (TY:
  // 「自然社會要增加一倍的題目」).
  //
  // The child guesses first, by tapping a picture, and then every guess plays the same reveal: a
  // small animation, what happened (now) and why. Nothing ever says a guess was wrong. A right
  // guess gets 「你答對了！」 and a coin.
  //
  // The pictures are in js/explore-art.js: the scene, one for each guess, and the reveal.
  // Nothing that is only sometimes true is said as if it always were, and nothing a child could get
  // hurt by (TY: 「題目要限定乳牙掉了，不然會以為牙齒掉了永遠可以長出新牙齒」).
  // Only one picture can be the answer, also to a clever child (TY: 「吸管也可以沿著杯壁戳出來」), and
  // going by the name said for it alone (SAYS). What to do for somebody: the others are plainly not
  // nice, never something meant well (TY, 2026-12-25, of 叫同學別哭: 「這題1和3感覺都可以」).
  //   level    1 簡單, 2 中等, 3 困難
  // The one sentence tells what happened by itself, to a child who hears it for the first time: no
  // names nobody knows, no 還 or 他 that points at something never told (TY, 2026-12-25, of 小安還不想
  // 說話: 「這個題目沒上問 沒頭沒腦」).
  //   say      what HsiaoChen asks; ask: the question on the screen, one line, which
  //            says by itself what is asked (TY: 「應該要說先看到閃電還是先聽到雷聲」)
  //   guesses  the pictures to pick from; right: the one that happens
  //   layout   how the cards lie: three beside each other under the scene (three), two under the
  //            scene (two), tall cards without a scene (tall), wide ones under each other (rows)
  //   order    the pictures are put in order instead
  //   all      the question counts its pictures, so 簡單 leaves none out
  //   fixed    the cards stay in this order (左 and 右)
  //   turn     the scene can be mirrored: what is asked then
  //   sound    聽聲音: a real sound (audio/sounds/), played after the question and by the big button in the scene
  //   ways     看地圖: what is asked and why for left, ahead and right; nows: what happened, by building
  const QUESTIONS = [
    // 自然
    { id: "melon", theme: "浮沉", name: "西瓜和石頭", level: 1, layout: "three", say: "丟進水裡，誰會浮起來？", ask: "丟進水裡，誰會浮起來？", guesses: ["melon", "stone", "none"], right: "melon", now: "西瓜浮起來了！", why: "大的不一定會沉，小的不一定會浮。" },
    { id: "orange", theme: "浮沉", name: "剝皮的柳丁", level: 2, layout: "two", say: "剝掉皮的柳丁，會浮還是會沉？", ask: "剝掉皮的柳丁，會浮還是會沉？", guesses: ["float", "sink"], right: "sink", now: "沒有皮的柳丁沉下去了！", why: "柳丁皮裡面有好多小空氣，像穿了救生衣。" },
    { id: "clay", theme: "浮沉", name: "黏土船", level: 3, layout: "three", say: "黏土沉下去了，捏成什麼樣會浮起來？", ask: "黏土捏成什麼樣子會浮起來？", guesses: ["long", "bowl", "balls"], right: "bowl", now: "捏成碗就浮起來了！", why: "碗中間空空的，可以推開好多水，水就把它托起來。" },
    { id: "shiny", theme: "磁鐵", name: "磁鐵吸誰", level: 2, layout: "three", all: true, say: "磁鐵會吸住誰？", ask: "磁鐵會吸住誰？", guesses: ["clip", "coin", "foil"], right: "clip", now: "吸住迴紋針了！", why: "迴紋針是鐵做的。亮亮的不一定是鐵。" },
    { id: "rescue", theme: "磁鐵", name: "瓶子裡的迴紋針", level: 3, layout: "three", say: "瓶子蓋著，用什麼讓裡面的迴紋針上來？", ask: "瓶子蓋著，什麼讓迴紋針上來？", guesses: ["straw", "magnet", "sticker"], right: "magnet", now: "磁鐵把它吸上來了！", why: "磁鐵貼在瓶子外面往上移，隔著瓶子也吸得到。" },
    { id: "redred", theme: "磁鐵", name: "紅色對紅色", level: 2, layout: "two", say: "磁鐵的紅色對紅色，會怎麼樣？", ask: "磁鐵的紅色對紅色，會怎麼樣？", guesses: ["stick", "push"], right: "push", now: "它們互相推開了！", why: "一樣的頭會推開，不一樣的頭才會黏在一起。" },
    { id: "side", theme: "影子", name: "影子在哪邊", level: 1, layout: "two", fixed: true, say: "太陽在左邊，影子會在哪一邊？", ask: "太陽在左邊，影子會在哪一邊？", guesses: ["left", "right"], right: "right", now: "影子在這裡！", why: "太陽在這一邊，影子就跑到另外一邊。", turn: { say: "太陽在右邊，影子會在哪一邊？", right: "left" } },
    { id: "noon", theme: "影子", name: "中午的影子", level: 2, layout: "rows", all: true, say: "哪一張是中午？", ask: "哪一張是中午？", guesses: ["morning", "noon", "evening"], right: "noon", now: "影子短短的，就是中午！", why: "中午太陽爬得最高，影子就變得最短。" },
    { id: "torch", theme: "影子", name: "小熊的影子", level: 3, layout: "three", say: "小熊走近手電筒，影子會怎麼樣？", ask: "走近手電筒，影子會怎麼樣？", guesses: ["bigger", "smaller", "same"], right: "bigger", now: "影子變大了！", why: "離燈越近，影子越大。" },
    { id: "bubble", theme: "泡泡", name: "三角形吹泡泡", level: 2, layout: "three", say: "三角形吹出來的泡泡，是什麼形狀？", ask: "三角形吹的泡泡，是什麼形狀？", guesses: ["three", "four", "round"], right: "round", now: "泡泡都是圓圓的！", why: "泡泡的皮會一直縮，縮成圓圓的球。" },
    { id: "wind", theme: "風", name: "誰的風最大", level: 1, layout: "tall", say: "哪一張的風最大？", ask: "哪一張的風最大？", guesses: ["still", "flying", "storm"], right: "storm", now: "這裡的風最大！", why: "看旗子、樹和雨傘，就知道風有多大。" },
    { id: "inside", theme: "種子", name: "種子在裡面", level: 2, layout: "tall", say: "誰裡面找不到種子？", ask: "誰裡面找不到種子？", guesses: ["tomato", "carrot", "cucumber"], right: "carrot", now: "紅蘿蔔裡面沒有種子！", why: "紅蘿蔔是根，長在土裡面。" },
    { id: "first", theme: "種子", name: "種子發芽", level: 2, layout: "three", say: "種子發芽，誰最先跑出來？", ask: "種子發芽，誰最先跑出來？", guesses: ["leaf", "root", "flower"], right: "root", now: "根最先跑出來！", why: "根先鑽出來喝水，再長出葉子。" },
    { id: "beans", theme: "種子", name: "三杯綠豆", level: 3, layout: "tall", all: true, say: "哪一杯綠豆不會發芽？", ask: "哪一杯綠豆不會發芽？", guesses: ["sun", "dark", "dry"], right: "dry", now: "沒有水的不會發芽！", why: "種子要喝水才會發芽，暗暗的地方也可以發芽。" },
    { id: "hooks", theme: "種子", name: "黏在小狗身上", level: 3, layout: "three", say: "小狗身上黏著種子，是誰的？", ask: "小狗身上黏著種子，是誰的？", guesses: ["dandelion", "bidens", "lotus"], right: "bidens", now: "是咸豐草的！", why: "它的種子有小鉤子，會勾住小狗的毛。蒲公英是用飛的。" },
    { id: "butterfly", theme: "小動物", name: "蝴蝶長大", level: 1, layout: "order", say: "從蛋開始，蝴蝶怎麼長大？一張一張排。", ask: "從蛋開始，蝴蝶怎麼長大？", order: ["eggs", "caterpillar", "pupa", "butterfly"], now: "蛋、毛毛蟲、蛹、蝴蝶！", why: "毛毛蟲先變成蛹，在裡面慢慢變成蝴蝶。" },
    { id: "tadpole", theme: "小動物", name: "蝌蚪變青蛙", level: 3, layout: "three", say: "小蝌蚪先長出哪一雙腳？", ask: "小蝌蚪先長出哪一雙腳？", guesses: ["front", "back", "both"], right: "back", now: "後腳先長出來！", why: "先長後腳，再長前腳。" },
    { id: "foot", theme: "小動物", name: "誰的腳印", level: 2, layout: "three", say: "這是誰的腳印？", ask: "這是誰的腳印？", guesses: ["chicken", "duck", "dog"], right: "duck", now: "是鴨子走過去！", why: "鴨子的腳趾中間有皮連著，像船槳，游泳好用。" },
    { id: "puddles", theme: "水", name: "兩灘水", level: 1, layout: "tall", say: "雨停了，哪一灘水先乾掉？", ask: "雨停了，哪一灘水先乾掉？", guesses: ["sun", "tree"], right: "sun", now: "太陽曬到的先乾了！", why: "太陽把水曬熱，水就跑到空氣裡了。" },
    { id: "towel", theme: "水", name: "濕毛巾", level: 2, layout: "three", say: "哪一條毛巾先乾？", ask: "哪一條毛巾先乾？", guesses: ["open", "wad", "same"], right: "open", now: "攤開的先乾了！", why: "攤開來，水比較容易跑到空氣裡。" },
    { id: "scarf", theme: "冷和熱", name: "冰塊圍圍巾", level: 3, layout: "tall", say: "哪一塊冰先變成水？", ask: "哪一塊冰先變成水？", guesses: ["scarf", "bare"], right: "bare", now: "沒有包的先變成水了！", why: "圍巾不會自己變熱，它把外面的熱擋住了。" },
    { id: "green", theme: "顏色", name: "變出綠色", level: 2, layout: "three", say: "哪兩個顏色可以變成綠色？", ask: "哪兩個顏色可以變成綠色？", guesses: ["redyellow", "yellowblue", "redblue"], right: "yellowblue", now: "黃色加藍色，變成綠色了！", why: "紅色加黃色會變橘色，紅色加藍色會變紫色。" },
    { id: "phone", theme: "聲音", name: "紙杯電話", level: 2, layout: "rows", say: "哪一個紙杯電話聽得清楚？", ask: "哪一個紙杯電話聽得清楚？", guesses: ["tight", "loose"], right: "tight", now: "線拉直就聽到了！", why: "線拉緊了，聲音才能沿著線跑過去。" },
    { id: "choco", theme: "冷和熱", name: "太陽下的巧克力", level: 1, layout: "three", say: "放在太陽下，誰會變軟？", ask: "放在太陽下，誰會變軟？", guesses: ["chocolate", "stone", "marbles"], right: "chocolate", now: "巧克力變軟了！", why: "巧克力一熱就變軟，冰起來又會變硬。" },
    { id: "icecup", theme: "冷和熱", name: "冰水的杯子", level: 3, layout: "two", say: "裝冰水的杯子，外面會怎麼樣？", ask: "裝冰水的杯子，外面會怎麼樣？", guesses: ["dry", "drops"], right: "drops", now: "杯子外面有小水珠！", why: "空氣裡有看不到的水，碰到冰冰的杯子就變成水珠。" },
    { id: "sugar", theme: "水", name: "糖不見了", level: 2, layout: "three", all: true, say: "放進水裡攪一攪，誰會不見？", ask: "放進水裡攪一攪，誰會不見？", guesses: ["sugar", "sand", "marbles"], right: "sugar", now: "糖不見了！", why: "糖還在水裡，只是看不到。不認識的水，不可以喝。" },
    { id: "dive", theme: "空氣", name: "杯子裡的紙", level: 3, layout: "two", say: "杯子裡有紙，倒著壓進水裡，紙會濕嗎？", ask: "杯裡有紙，倒著進水會濕嗎？", guesses: ["wet", "dry"], right: "dry", now: "紙還是乾的！", why: "杯子裡有空氣，水跑不進去。" },
    { id: "balloon", theme: "空氣", name: "放開氣球", level: 1, layout: "three", say: "吹飽的氣球沒綁，一放開會先怎麼樣？", ask: "氣球沒綁，一放開會先怎樣？", guesses: ["fly", "fall", "pop"], right: "fly", now: "氣球飛出去了！", why: "裡面的空氣往後噴，氣球就往前飛。" },
    { id: "ramp", theme: "滾和滑", name: "斜斜的木板", level: 1, layout: "three", say: "斜斜的木板上，誰會滾下去？", ask: "斜斜的木板上，誰會滾下去？", guesses: ["ball", "block", "book"], right: "ball", now: "球滾下去了！", why: "圓圓的會滾，方方的不會滾。" },
    { id: "seesaw", theme: "翹翹板", name: "爸爸坐哪裡", level: 3, layout: "rows", say: "爸爸坐哪裡，翹翹板才會平？", ask: "爸爸坐哪裡，翹翹板才會平？", guesses: ["end", "near"], right: "near", now: "坐靠近中間的地方！", why: "重的人往中間坐，兩邊就可以平平的。" },
    { id: "through", theme: "光", name: "小貓躲起來", level: 1, layout: "three", say: "小貓躲起來，隔著誰看得到？", ask: "小貓躲起來，隔著誰看得到？", guesses: ["glass", "door", "box"], right: "glass", now: "隔著玻璃看得到！", why: "光可以穿過玻璃，穿不過木頭和紙箱。" },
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
    { id: "lean", theme: "植物", name: "窗邊的植物", level: 3, layout: "two", say: "盆栽放在窗邊，會往哪邊彎？", ask: "盆栽放在窗邊，會往哪邊彎？", guesses: ["toward", "away"], right: "toward", now: "往亮亮的窗戶那邊彎！", why: "植物喜歡陽光，會往亮的地方靠過去。" },
    { id: "dye", theme: "植物", name: "喝藍色水的花", level: 2, layout: "three", say: "白花喝藍色的水，會變什麼顏色？", ask: "白花喝藍水，會變什麼顏色？", guesses: ["white", "blue", "red"], right: "blue", now: "白色的花變藍了！", why: "花會喝水，藍色的水一直喝到花瓣裡。" },
    { id: "drum", theme: "聲音", name: "鼓上的米", level: 2, layout: "two", say: "敲一下鼓，鼓上的米會怎麼樣？", ask: "敲一下鼓，鼓上的米會怎麼樣？", guesses: ["jump", "still"], right: "jump", now: "米跳起來了！", why: "敲鼓的時候鼓皮會抖，聲音就是抖出來的。" },
    { id: "nose", theme: "身體", name: "矇著眼睛猜", level: 1, layout: "three", say: "眼睛矇起來，怎麼知道是香蕉？", ask: "眼睛矇起來，怎麼知道是香蕉？", guesses: ["nose", "ear", "eyes"], right: "nose", now: "用鼻子聞一聞！", why: "香蕉香香的，鼻子一聞就知道。" },
    { id: "tooth", theme: "身體", name: "乳牙掉了", level: 2, layout: "two", say: "乳牙掉了，以後會怎麼樣？", ask: "乳牙掉了，以後會怎麼樣？", guesses: ["grow", "gap"], right: "grow", now: "會長出新的牙齒！", why: "乳牙只換一次。新的牙齒掉了就不會再長，要好好刷牙。" },
    // 自然, as many again (TY, 2026-12-25: 「自然再加一倍的題目 要驗證正確性 和難易度是幼兒園到小學二年級左右」).
    // Each fact was read on the page of a museum, a university or a government office; what is only
    // mostly true says so (大部分, 常常, 現在).
    { id: "pouch", theme: "動物", name: "肚子有口袋", level: 1, layout: "tall", say: "誰的肚子有口袋，可以放寶寶？", ask: "誰的肚子有口袋放寶寶？", guesses: ["kangaroo", "elephant", "giraffe"], right: "kangaroo", now: "袋鼠媽媽有口袋！", why: "袋鼠寶寶在媽媽的口袋裡喝奶、長大。" },
    { id: "snail", theme: "小動物", name: "背著殼走路", level: 1, layout: "tall", say: "誰把家背在背上走？", ask: "誰把家背在背上走？", guesses: ["snail", "worm", "caterpillar"], right: "snail", now: "蝸牛背著自己的殼！", why: "蝸牛的殼和身體連在一起，遇到危險就躲進去。" },
    { id: "web", theme: "小動物", name: "織網抓蟲", level: 1, layout: "three", say: "誰會吐絲織網抓蟲吃？", ask: "誰會吐絲織網抓蟲吃？", guesses: ["spider", "ant", "butterfly"], right: "spider", now: "蜘蛛織好網了！", why: "小蟲黏在網子上，蜘蛛就來吃。" },
    { id: "hang", theme: "動物", name: "倒掛著睡", level: 1, layout: "tall", say: "誰睡覺的時候倒掛著？", ask: "誰睡覺的時候倒掛著？", guesses: ["bat", "dog", "hen"], right: "bat", now: "蝙蝠倒掛著睡覺！", why: "大部分的蝙蝠用腳鉤住，頭下腳上睡覺。" },
    { id: "nofly", theme: "動物", name: "不會飛的鳥", level: 1, layout: "tall", say: "誰是鳥，可是不會飛？", ask: "誰是鳥，可是不會飛？", guesses: ["penguin", "sparrow", "eagle"], right: "penguin", now: "企鵝不會飛！", why: "企鵝的翅膀像船槳，用來游泳。" },
    { id: "glow", theme: "小動物", name: "會發光的蟲", level: 1, layout: "tall", say: "晚上，哪隻蟲會一閃一閃發光？", ask: "晚上，哪隻蟲會發光？", guesses: ["firefly", "bee", "ladybug"], right: "firefly", now: "螢火蟲發光了！", why: "螢火蟲的肚子會發光，跟同伴打招呼。" },
    { id: "bigegg", theme: "動物", name: "最大的蛋", level: 1, layout: "tall", say: "誰生的蛋最大？", ask: "誰生的蛋最大？", guesses: ["ostrich", "hen", "duck"], right: "ostrich", now: "鴕鳥的蛋最大！", why: "鴕鳥是現在最大的鳥，一顆蛋差不多有二十四顆雞蛋那麼重。" },
    { id: "mimosa", theme: "植物", name: "含羞草", level: 1, layout: "three", say: "摸一下含羞草，葉子會怎麼樣？", ask: "摸含羞草，葉子會怎麼樣？", guesses: ["fold", "bigger", "red"], right: "fold", now: "葉子合起來了！", why: "一碰到就合起來，不碰它，過一會兒又會打開。" },
    { id: "holes", theme: "植物", name: "好多洞洞", level: 1, layout: "tall", say: "切開來，誰有好多洞洞？", ask: "切開來，誰有好多洞洞？", guesses: ["lotus", "carrot", "potato"], right: "lotus", now: "蓮藕有好多洞洞！", why: "蓮藕長在水底的泥巴裡，洞洞可以讓空氣通過。" },
    { id: "sunflower", theme: "植物", name: "向日葵長大", level: 1, layout: "order", say: "從種子開始，花怎麼長大？一張一張排。", ask: "從種子開始，花怎麼長大？", order: ["seed", "sprout", "tall", "flower"], now: "種子、小芽、長高、開花！", why: "種子先發芽，再長高、長出很多葉子，最後才開花。" },
    { id: "chick", theme: "小動物", name: "小雞長大", level: 1, layout: "order", say: "從蛋開始，小雞怎麼長大？一張一張排。", ask: "從蛋開始，小雞怎麼長大？", order: ["egg", "crack", "chick", "rooster"], now: "雞蛋、蛋殼裂開、小雞、大公雞！", why: "小雞在蛋裡慢慢長大，再自己啄破蛋殼出來。" },
    { id: "rain", theme: "天氣", name: "雨從哪裡來", level: 1, layout: "three", say: "雨是從哪裡掉下來的？", ask: "雨是從哪裡掉下來的？", guesses: ["cloud", "sun", "moon"], right: "cloud", now: "雨從雲裡掉下來！", why: "雲裡有好多小水滴，碰在一起變大變重，就掉下來變成雨。" },
    { id: "feather", theme: "力氣", name: "皮球和羽毛", level: 1, layout: "two", say: "從一樣高的地方放手，誰先到地上？", ask: "從一樣高放手，誰先到地上？", guesses: ["ball", "feather"], right: "ball", now: "皮球先到地上！", why: "羽毛又輕又寬，空氣會托住它，慢慢飄下來。" },
    { id: "lens", theme: "光", name: "放大鏡看螞蟻", level: 1, layout: "three", say: "用放大鏡靠近看，螞蟻看起來怎麼樣？", ask: "用放大鏡看，螞蟻怎麼樣？", guesses: ["bigger", "smaller", "gone"], right: "bigger", now: "螞蟻看起來變大了！", why: "只是看起來變大，螞蟻還是一樣小。不可以用放大鏡看太陽，眼睛會受傷。" },
    { id: "pink", theme: "顏色", name: "紅色加白色", level: 1, layout: "three", say: "紅色水彩加白色水彩，變成什麼顏色？", ask: "紅色加白色，變什麼顏色？", guesses: ["pink", "green", "black"], right: "pink", now: "變成粉紅色了！", why: "白色讓紅色變淡，就變成粉紅色。" },
    { id: "sail", theme: "風", name: "帆船往前跑", level: 1, layout: "three", say: "帆船靠什麼往前跑？", ask: "帆船靠什麼往前跑？", guesses: ["wind", "moon", "rain"], right: "wind", now: "風推著帆船跑！", why: "風吹在帆上，推著船走。" },
    { id: "hermit", theme: "大海", name: "寄居蟹換殼", level: 2, layout: "three", say: "寄居蟹長大了，殼太小怎麼辦？", ask: "寄居蟹長大了，殼太小怎麼辦？", guesses: ["big", "small", "none"], right: "big", now: "換一個大的殼！", why: "寄居蟹住在撿來的空殼裡，長大了就換大一點的。" },
    { id: "silkworm", theme: "小動物", name: "蠶寶寶吃什麼", level: 2, layout: "three", say: "蠶寶寶最愛吃什麼？", ask: "蠶寶寶最愛吃什麼？", guesses: ["mulberry", "grass", "carrot"], right: "mulberry", now: "蠶寶寶吃桑葉！", why: "蠶寶寶吃桑葉長大，再吐絲做繭。" },
    { id: "noteeth", theme: "動物", name: "沒有牙齒", level: 2, layout: "tall", say: "誰的嘴巴裡沒有牙齒？", ask: "誰的嘴巴裡沒有牙齒？", guesses: ["hen", "shark", "crocodile"], right: "hen", now: "母雞沒有牙齒！", why: "鳥沒有牙齒，不能嚼，東西吃下去，在肚子裡磨碎。" },
    { id: "sprouts", theme: "種子", name: "豆芽菜", level: 2, layout: "three", say: "豆芽菜是什麼發芽長出來的？", ask: "豆芽菜是什麼發芽長出來的？", guesses: ["mung", "rice", "melon"], right: "mung", now: "綠豆變成豆芽菜了！", why: "綠豆泡過水，放在暗暗的地方，就會長出白白的豆芽。" },
    { id: "biggest", theme: "天空", name: "誰最大", level: 2, layout: "tall", say: "太陽、地球、月亮，誰最大？", ask: "太陽、地球、月亮，誰最大？", guesses: ["sun", "earth", "moon"], right: "sun", now: "太陽最大！", why: "太陽看起來小小的，是因為離我們很遠很遠。" },
    { id: "thermo", theme: "冷和熱", name: "溫度計", level: 2, layout: "two", say: "溫度計的紅線變高，是變熱還是變冷？", ask: "紅線變高，是變熱還是變冷？", guesses: ["hot", "cold"], right: "hot", now: "變熱了！", why: "裡面紅色的液體變熱，會脹大一點點，就往上跑。" },
    { id: "pulse", theme: "身體", name: "跑步的心跳", level: 2, layout: "three", say: "跑步的時候，心跳會怎麼樣？", ask: "跑步的時候，心跳會怎麼樣？", guesses: ["fast", "slow", "same"], right: "fast", now: "心跳變快了！", why: "跑步的時候，身體要用更多氧氣，心臟就跳得比較快。" },
    { id: "bones", theme: "身體", name: "撐住身體", level: 2, layout: "three", say: "身體裡面，硬硬的撐住我們的是什麼？", ask: "硬硬的撐住身體，是什麼？", guesses: ["bone", "blood", "heart"], right: "bone", now: "是骨頭撐住我們！", why: "沒有骨頭，我們就軟軟的，站不起來。" },
    { id: "spoon", theme: "冷和熱", name: "熱湯裡的湯匙", level: 2, layout: "three", say: "放進熱湯裡，哪支湯匙的把手先變燙？", ask: "哪支湯匙的把手先變燙？", guesses: ["iron", "wood", "plastic"], right: "iron", now: "鐵湯匙先變燙！", why: "鐵傳熱比木頭和塑膠快，拿的時候要小心。" },
    { id: "shirt", theme: "光", name: "曬太陽的衣服", level: 2, layout: "tall", say: "黑衣服白衣服一起曬太陽，哪件比較熱？", ask: "曬太陽，哪件衣服比較熱？", guesses: ["black", "white"], right: "black", now: "黑色的比較熱！", why: "一樣的衣服，黑色吸收比較多光，白色把比較多光反射回去。" },
    { id: "bent", theme: "光", name: "水裡的吸管", level: 2, layout: "three", say: "吸管斜斜插進水裡，看起來怎麼樣？", ask: "吸管插進水裡，看起來怎麼樣？", guesses: ["broken", "star", "red"], right: "broken", now: "吸管好像斷掉了！", why: "光從水裡跑出來會轉彎，吸管其實沒有斷。" },
    { id: "oil", theme: "浮沉", name: "油和水", level: 2, layout: "two", say: "沙拉油倒進水裡放著，油會在哪裡？", ask: "沙拉油倒進水裡，會在哪裡？", guesses: ["up", "down"], right: "up", now: "油浮在上面！", why: "一樣多的油和水，油比較輕，也不會和水混在一起。" },
    { id: "floor", theme: "滾和滑", name: "小車跑得遠", level: 2, layout: "three", say: "一樣用力推小車，在哪裡跑最遠？", ask: "推小車，在哪裡跑得最遠？", guesses: ["floor", "grass", "sand"], right: "floor", now: "地板上跑得最遠！", why: "地板又平又硬，車子好滾。草和沙會擋住輪子。" },
    { id: "cart", theme: "力氣", name: "搬重重的箱子", level: 2, layout: "three", say: "箱子好重，怎麼搬最輕鬆？", ask: "箱子好重，怎麼搬最輕鬆？", guesses: ["cart", "carry", "drag"], right: "cart", now: "用推車最輕鬆！", why: "輪子會滾，比在地上拖省力。太重要請大人幫忙。" },
    { id: "bagair", theme: "空氣", name: "鼓鼓的袋子", level: 2, layout: "three", say: "袋子揮一揮，變得鼓鼓的，裡面是什麼？", ask: "鼓鼓的袋子，裡面是什麼？", guesses: ["air", "water", "sand"], right: "air", now: "裡面是空氣！", why: "空氣看不到，可是會占地方。塑膠袋不可以套在頭上。" },
    { id: "cactus", theme: "植物", name: "仙人掌的刺", level: 2, layout: "three", say: "仙人掌身上的刺，有什麼用？", ask: "仙人掌身上的刺，有什麼用？", guesses: ["guard", "hear", "smell"], right: "guard", now: "刺會保護仙人掌！", why: "刺尖尖的，很多動物就不敢吃它。" },
    { id: "gills", theme: "大海", name: "魚怎麼呼吸", level: 3, layout: "three", say: "魚在水裡用什麼呼吸？", ask: "魚在水裡用什麼呼吸？", guesses: ["gills", "tail", "scales"], right: "gills", now: "魚用魚鰓呼吸！", why: "魚鰓在頭的兩邊，水流過去，就能拿到水裡的氧氣。" },
    { id: "camel", theme: "動物", name: "駱駝的駝峰", level: 3, layout: "three", say: "駱駝背上的駝峰，裡面是什麼？", ask: "駱駝背上的駝峰，裡面是什麼？", guesses: ["fat", "water", "sand"], right: "fat", now: "是油油的脂肪！", why: "很多人以為是水。沒東西吃的時候，脂肪可以變成力氣。" },
    { id: "ants", theme: "小動物", name: "螞蟻排隊", level: 3, layout: "three", say: "螞蟻排隊走，是跟著什麼走？", ask: "螞蟻排隊走，是跟著什麼走？", guesses: ["smell", "shadow", "cloud"], right: "smell", now: "跟著地上的味道！", why: "前面的螞蟻留下味道，後面的用觸角聞，就跟著走。" },
    { id: "seahorse", theme: "大海", name: "海馬寶寶", level: 3, layout: "two", say: "海馬寶寶是從誰的肚子裡生出來的？", ask: "海馬寶寶從誰的肚子生出來？", guesses: ["dad", "mom"], right: "dad", now: "從爸爸的肚子出來！", why: "海馬媽媽把蛋放進爸爸肚子的袋子，寶寶在裡面長大。" },
    { id: "snake", theme: "動物", name: "蛇吐舌頭", level: 3, layout: "three", say: "蛇一直吐舌頭，是在做什麼？", ask: "蛇一直吐舌頭，是在做什麼？", guesses: ["smell", "funny", "drink"], right: "smell", now: "蛇在聞味道！", why: "蛇用舌頭收集空氣裡的味道，再放進嘴巴裡聞。" },
    { id: "mushroom", theme: "植物", name: "誰不是植物", level: 3, layout: "tall", say: "哪一個不是植物？", ask: "哪一個不是植物？", guesses: ["shiitake", "grass", "sunflower"], right: "shiitake", now: "香菇不是植物！", why: "香菇是真菌，不能像小草一樣，用陽光做養分。" },
    { id: "daystar", theme: "天空", name: "白天的星星", level: 3, layout: "three", say: "白天為什麼看不到星星？", ask: "白天為什麼看不到星星？", guesses: ["bright", "home", "off"], right: "bright", now: "天空太亮了！", why: "白天星星也在天上，只是太陽把天空照得好亮。" },
    { id: "spin", theme: "天空", name: "白天和晚上", level: 3, layout: "three", say: "為什麼會有白天和晚上？", ask: "為什麼會有白天和晚上？", guesses: ["earth", "off", "cloud"], right: "earth", now: "因為地球在轉！", why: "我們這一面對著太陽，就是白天。背對太陽，就是晚上。" },
    { id: "moonlight", theme: "月亮", name: "月亮的光", level: 3, layout: "three", say: "月亮的光是從哪裡來的？", ask: "月亮的光是從哪裡來的？", guesses: ["sun", "lamp", "cloud"], right: "sun", now: "是太陽的光！", why: "月亮自己不會發光，是太陽照在月亮上。" },
    { id: "bowtop", theme: "天氣", name: "彩虹的顏色", level: 3, layout: "three", say: "天上一道彩虹，最外面是什麼顏色？", ask: "彩虹最外面是什麼顏色？", guesses: ["red", "purple", "green"], right: "red", now: "最外面是紅色！", why: "從外面到裡面，是紅、橙、黃、綠、藍、靛、紫。" },
    { id: "pupil", theme: "身體", name: "眼睛的黑圓點", level: 3, layout: "two", say: "燈一亮，眼睛中間黑黑的圓點會怎樣？", ask: "燈亮了，黑黑的圓點會怎樣？", guesses: ["small", "big"], right: "small", now: "黑黑的圓點變小了！", why: "黑黑的圓點叫瞳孔，亮的時候變小，暗的時候變大。" },
    { id: "steam", theme: "水", name: "水壺口的白霧", level: 3, layout: "three", say: "水煮開了，水壺口冒出的白霧是什麼？", ask: "水壺口冒出的白霧是什麼？", guesses: ["drops", "smoke", "flour"], right: "drops", now: "是好多小水珠！", why: "水蒸氣碰到冷一點的空氣，變成小水珠。很燙，不可以靠近。" },
    { id: "icegrow", theme: "水", name: "水變成冰", level: 3, layout: "two", say: "水結成冰，會變大還是變小？", ask: "水結成冰，會變大還是變小？", guesses: ["big", "small"], right: "big", now: "變大了一點！", why: "水結成冰會脹大。裝滿水的玻璃瓶會破，不可以放冷凍庫。" },
    { id: "saltegg", theme: "浮沉", name: "鹹水裡的雞蛋", level: 3, layout: "two", say: "生雞蛋放進很鹹很鹹的水裡，會怎麼樣？", ask: "雞蛋放進很鹹的水會怎樣？", guesses: ["float", "sink"], right: "float", now: "雞蛋浮起來了！", why: "一樣多的水，鹹水比較重，托得住雞蛋。" },
    { id: "ends", theme: "磁鐵", name: "長條磁鐵", level: 3, layout: "two", say: "長長的磁鐵，哪裡吸的迴紋針最多？", ask: "長長的磁鐵，哪裡吸最多？", guesses: ["ends", "middle"], right: "ends", now: "兩頭吸最多！", why: "長條磁鐵的兩頭力氣最大，中間最小。磁鐵不可以放進嘴巴。" },
    { id: "pebble", theme: "石頭", name: "圓圓的石頭", level: 3, layout: "three", say: "河邊的石頭，為什麼常常圓圓的？", ask: "河邊石頭為什麼常常圓圓的？", guesses: ["water", "hand", "sun"], right: "water", now: "是水慢慢沖圓的！", why: "石頭在水裡互相碰撞，過了很久很久，尖尖的角就磨掉了。" },
    { id: "sweat", theme: "身體", name: "汗乾掉了", level: 3, layout: "two", say: "汗慢慢乾掉，身體會覺得怎麼樣？", ask: "汗乾掉，身體覺得怎麼樣？", guesses: ["cool", "hot"], right: "cool", now: "身體變涼一點！", why: "汗乾掉的時候，會把身體的熱帶走。" },
    // 宇宙 (TY, 2026-12-25: 「自然多加一些宇宙題目」)
    { id: "rocketride", theme: "宇宙", name: "坐什麼去太空", level: 1, layout: "three", say: "太空人坐什麼去太空？", ask: "太空人坐什麼去太空？", guesses: ["rocket", "bus", "boat"], right: "rocket", now: "坐火箭去太空！", why: "太空好高好高，要坐火箭才飛得上去。" },
    { id: "ourearth", theme: "宇宙", name: "我們住的星球", level: 1, layout: "tall", say: "我們住在哪一顆星球上？", ask: "我們住在哪一顆星球上？", guesses: ["earth", "mars", "saturn"], right: "earth", now: "我們住在地球！", why: "地球有水，也有我們可以呼吸的空氣。" },
    { id: "ring", theme: "宇宙", name: "有光環的星球", level: 1, layout: "tall", say: "哪一顆星球的光環最大最亮？", ask: "哪一顆星球的光環最大最亮？", guesses: ["saturn", "earth", "mars"], right: "saturn", now: "土星的光環最大！", why: "土星的光環，是好多冰塊和石頭繞著土星轉。" },
    { id: "redmars", theme: "宇宙", name: "紅紅的星球", level: 1, layout: "tall", say: "哪一顆星球看起來紅紅的？", ask: "哪一顆星球看起來紅紅的？", guesses: ["mars", "earth", "moon"], right: "mars", now: "火星紅紅的！", why: "火星的地上有生鏽的鐵，所以看起來紅紅的。" },
    { id: "nosun", theme: "宇宙", name: "不可以直接看", level: 1, layout: "tall", say: "哪一個太亮了，不可以直接看？", ask: "哪一個太亮了，不可以直接看？", guesses: ["sun", "moon", "stars"], right: "sun", now: "不可以直接看太陽！", why: "會傷眼睛。戴太陽眼鏡、用望遠鏡，都不可以。" },
    { id: "scope", theme: "宇宙", name: "看清楚月亮", level: 1, layout: "three", say: "想把月亮看得更清楚，要用什麼？", ask: "想看清楚月亮，要用什麼？", guesses: ["telescope", "lens", "torch"], right: "telescope", now: "用望遠鏡看！", why: "望遠鏡讓很遠的東西看得清楚。" },
    { id: "floating", theme: "宇宙", name: "太空站的蘋果", level: 2, layout: "two", say: "在太空站放開蘋果，蘋果會怎麼樣？", ask: "在太空站放開蘋果會怎樣？", guesses: ["float", "fall"], right: "float", now: "蘋果飄起來了！", why: "太空站和裡面的東西一起繞著地球飛，所以會飄。" },
    { id: "spacebed", theme: "宇宙", name: "在太空睡覺", level: 2, layout: "three", say: "太空人睡覺，怎麼才不會飄走？", ask: "太空人睡覺，怎麼才不會飄走？", guesses: ["tie", "quilt", "hug"], right: "tie", now: "睡袋綁好，就不會飄走！", why: "太空站裡什麼都會飄，綁好才不會撞到東西。" },
    { id: "sunstar", theme: "宇宙", name: "太陽是什麼", level: 2, layout: "three", say: "白天看到的太陽，其實是什麼？", ask: "白天看到的太陽，其實是什麼？", guesses: ["star", "lamp", "balloon"], right: "star", now: "太陽是一顆星星！", why: "太陽離我們比別的星星近，看起來才這麼大。" },
    { id: "moonround", theme: "宇宙", name: "月亮繞著誰", level: 2, layout: "three", say: "月亮一直繞著誰轉？", ask: "月亮一直繞著誰轉？", guesses: ["earth", "mars", "saturn"], right: "earth", now: "月亮繞著地球轉！", why: "月亮繞地球一圈，差不多要一個月。" },
    { id: "bluesea", theme: "宇宙", name: "藍藍的地球", level: 2, layout: "three", say: "從太空看地球，藍藍的是什麼？", ask: "從太空看地球，藍藍的是什麼？", guesses: ["sea", "sand", "trees"], right: "sea", now: "藍藍的是大海！", why: "地球上大部分的地方都是海。" },
    { id: "suit", theme: "宇宙", name: "太空衣", level: 2, layout: "three", say: "在太空船外面，為什麼要穿太空衣？", ask: "外面為什麼要穿太空衣？", guesses: ["noair", "rain", "dance"], right: "noair", now: "因為外面沒有空氣！", why: "太空衣裡面有氧氣，可以呼吸，也不會太熱太冷。" },
    { id: "yearlong", theme: "宇宙", name: "地球繞太陽", level: 3, layout: "three", say: "地球繞太陽一圈，要多久？", ask: "地球繞太陽一圈，要多久？", guesses: ["year", "month", "day"], right: "year", now: "繞一圈要一年！", why: "一圈差不多是三百六十五天，就是一年。" },
    { id: "moonjump", theme: "宇宙", name: "在月亮上跳", level: 3, layout: "two", say: "一樣用力跳，在哪裡跳得比較高？", ask: "一樣用力跳，哪裡跳得高？", guesses: ["moon", "earth"], right: "moon", now: "月亮上跳得比較高！", why: "月亮拉住我們的力氣比較小，跳起來就比較高。" },
    { id: "meteor", theme: "宇宙", name: "流星", level: 3, layout: "three", say: "咻一下飛過去的流星，其實是什麼？", ask: "流星其實是什麼？", guesses: ["rock", "star", "fire"], right: "rock", now: "是太空來的小石頭！", why: "星星沒有掉下來，是小石頭衝進空氣，燒得亮亮的。" },
    { id: "jupiter", theme: "宇宙", name: "最大的行星", level: 3, layout: "tall", say: "繞著太陽轉的星球，誰最大？", ask: "繞著太陽轉的星球，誰最大？", guesses: ["jupiter", "earth", "mars"], right: "jupiter", now: "木星最大！", why: "木星好大，裡面裝得下一千個地球。" },
    { id: "footprint", theme: "宇宙", name: "月亮上的腳印", level: 3, layout: "three", say: "月亮上的腳印，為什麼留很久？", ask: "月亮上的腳印，為什麼留很久？", guesses: ["nowind", "redraw", "glue"], right: "nowind", now: "月亮上沒有風吹！", why: "月亮上沒有風，也沒有雨，腳印可以留好久好久。" },
    { id: "crater", theme: "宇宙", name: "月亮上的坑", level: 3, layout: "three", say: "月亮上圓圓的坑，是怎麼來的？", ask: "月亮上圓圓的坑，是怎麼來的？", guesses: ["rock", "rabbit", "rain"], right: "rock", now: "是太空的石頭撞的！", why: "太空的石頭撞上月亮，就撞出圓圓的坑。" },
    // 宇宙，再加 22 題 (TY, 2026-12-25: 「宇宙再找更多題」)
    { id: "earthball", theme: "宇宙", name: "地球的形狀", level: 1, layout: "three", say: "我們住的地球，是什麼形狀？", ask: "我們住的地球，是什麼形狀？", guesses: ["ball", "box", "plate"], right: "ball", now: "地球是圓圓的球！", why: "地球好大好大，站在地上看不出來是圓的。" },
    { id: "firedown", theme: "宇宙", name: "火箭的火", level: 1, layout: "two", say: "火箭要往上飛，火要往哪裡噴？", ask: "火箭要往上飛，火要往哪裡噴？", guesses: ["down", "up"], right: "down", now: "火要往下噴！", why: "火往下衝，就把火箭往上推。" },
    { id: "station", theme: "宇宙", name: "太空站在哪裡", level: 1, layout: "three", say: "太空人住的太空站，在哪裡？", ask: "太空人住的太空站，在哪裡？", guesses: ["orbit", "sea", "hill"], right: "orbit", now: "太空站繞著地球飛！", why: "太空人住在太空站裡，在那裡做實驗。" },
    { id: "mooned", theme: "宇宙", name: "走過月亮", level: 1, layout: "three", say: "太空人在哪裡走過路？", ask: "太空人在哪裡走過路？", guesses: ["moon", "sun", "saturn"], right: "moon", now: "太空人在月亮上走過路！", why: "太空人坐太空船到月亮，在上面走路、撿石頭。" },
    { id: "dipper", theme: "宇宙", name: "北斗七星", level: 1, layout: "three", say: "天上的北斗七星，連起來像什麼？", ask: "北斗七星連起來，像什麼？", guesses: ["spoon", "scissors", "umbrella"], right: "spoon", now: "像一根大湯匙！", why: "有七顆亮亮的星星。春天的晚上，在北邊的天空比較容易看到。" },
    { id: "parachute", theme: "宇宙", name: "太空艙落到海上", level: 1, layout: "three", say: "太空艙要落到海上，用什麼慢慢降下來？", ask: "太空艙用什麼慢慢降下來？", guesses: ["chute", "umbrella", "fan"], right: "chute", now: "用降落傘慢慢降下來！", why: "太空人坐在小小的太空艙裡，傘打開就降得慢。" },
    { id: "waterball", theme: "宇宙", name: "太空站的水", level: 2, layout: "three", say: "太空站裡的水飄起來，會變成什麼樣子？", ask: "太空站的水飄起來像什麼？", guesses: ["ball", "cube", "rope"], right: "ball", now: "變成圓圓的水球！", why: "水在太空站不會往下流，會縮成圓圓的一球。" },
    { id: "hairwash", theme: "宇宙", name: "在太空洗頭", level: 2, layout: "three", say: "太空人在太空站，怎麼洗頭？", ask: "太空人在太空站，怎麼洗頭？", guesses: ["wipe", "shower", "tub"], right: "wipe", now: "抹一抹，再擦乾！", why: "沖水的話，水會到處飄，所以洗頭不用沖水。" },
    { id: "workout", theme: "宇宙", name: "在太空運動", level: 2, layout: "three", say: "在太空站，為什麼每天都要運動？", ask: "太空站為什麼每天要運動？", guesses: ["strong", "hair", "shirt"], right: "strong", now: "這樣手腳才有力氣！", why: "在太空站都用飄的，不運動，手腳會變得沒力氣。" },
    { id: "comet", theme: "宇宙", name: "彗星的尾巴", level: 2, layout: "three", say: "彗星飛近太陽，會長出什麼？", ask: "彗星飛近太陽，會長出什麼？", guesses: ["tail", "wings", "ears"], right: "tail", now: "長出長長的尾巴！", why: "彗星是冰和灰塵做的，太陽一曬，就拖出尾巴。" },
    { id: "rover", theme: "宇宙", name: "火星上的車", level: 2, layout: "three", say: "誰在火星上幫我們拍照片？", ask: "誰在火星上幫我們拍照片？", guesses: ["rover", "taxi", "kid"], right: "rover", now: "是火星上的探測車！", why: "火星好遠，人沒有去過，所以先請機器車去看看。" },
    { id: "twsat", theme: "宇宙", name: "台灣的衛星", level: 2, layout: "three", say: "台灣的人造衛星，在天上做什麼？", ask: "台灣的衛星在天上做什麼？", guesses: ["photo", "water", "play"], right: "photo", now: "幫地球拍照片！", why: "台灣自己做的福衛八號，從太空拍地球的照片。" },
    { id: "milkyway", theme: "宇宙", name: "銀河", level: 2, layout: "three", say: "晚上天上長長的銀河，其實是什麼？", ask: "天上的銀河，其實是什麼？", guesses: ["stars", "milk", "river"], right: "stars", now: "是好多好多星星！", why: "星星太多又太遠，看起來就連成一條白白的光。" },
    { id: "satstorm", theme: "宇宙", name: "看見颱風", level: 2, layout: "three", say: "颱風在海上很遠，我們怎麼知道？", ask: "颱風很遠，我們怎麼知道？", guesses: ["sat", "bird", "thunder"], right: "sat", now: "人造衛星看到了！", why: "人造衛星在很高的地方，拍得到颱風的雲。" },
    { id: "sunhide", theme: "宇宙", name: "日食", level: 3, layout: "three", say: "日食的時候，是誰擋住太陽？", ask: "日食的時候，是誰擋住太陽？", guesses: ["moon", "mars", "ship"], right: "moon", now: "月亮擋住了太陽！", why: "月亮跑到前面了。日食時也不可以直接看太陽。" },
    { id: "moonhide", theme: "宇宙", name: "月食", level: 3, layout: "three", say: "月食的時候，月亮跑進誰的影子裡？", ask: "月亮跑進誰的影子裡？", guesses: ["earth", "mars", "ship"], right: "earth", now: "跑進地球的影子裡！", why: "地球擋住了太陽的光，月亮就變暗了。" },
    { id: "silence", theme: "宇宙", name: "月亮上的聲音", level: 3, layout: "two", say: "站在月亮上大聲喊，別人聽得到嗎？", ask: "在月亮上喊，別人聽得到嗎？", guesses: ["no", "yes"], right: "no", now: "月亮上聽不到喊聲！", why: "月亮上沒有空氣傳聲音，太空人用無線電說話。" },
    { id: "hottest", theme: "宇宙", name: "最熱的行星", level: 3, layout: "tall", say: "繞著太陽轉的星球，誰最熱？", ask: "繞著太陽轉的星球，誰最熱？", guesses: ["venus", "mercury", "neptune"], right: "venus", now: "金星最熱！", why: "金星的空氣好厚，像蓋著大棉被，熱跑不出去。" },
    { id: "bluestar", theme: "宇宙", name: "星星的顏色", level: 3, layout: "two", say: "藍色的星星和紅色的星星，誰比較熱？", ask: "藍星星、紅星星，誰比較熱？", guesses: ["blue", "red"], right: "blue", now: "藍色的星星比較熱！", why: "和水龍頭不一樣，星星越熱，光就越藍。" },
    { id: "redspot", theme: "宇宙", name: "木星的紅點", level: 3, layout: "three", say: "木星上紅紅的大圓點，是什麼？", ask: "木星上紅紅的大圓點，是什麼？", guesses: ["storm", "apple", "sea"], right: "storm", now: "是好大的風暴！", why: "這個風暴和地球差不多大，一直轉，颳了一百多年。" },
    { id: "sunrises", theme: "宇宙", name: "好多次日出", level: 3, layout: "three", say: "在太空站，一天差不多有幾次日出？", ask: "太空站一天差不多幾次日出？", guesses: ["many", "one", "two"], right: "many", now: "差不多有十六次！", why: "太空站飛得好快，一天繞地球差不多十六圈。" },
    { id: "moonsky", theme: "宇宙", name: "月亮上的天空", level: 3, layout: "three", say: "站在月亮上，白天的天空是什麼顏色？", ask: "月亮上白天的天空是什麼色？", guesses: ["black", "blue", "pink"], right: "black", now: "月亮上的天空黑黑的！", why: "月亮上沒有空氣，就算太陽出來了，天空還是黑黑的。" },
    // 社會
    { id: "quake", theme: "地震", name: "地震了", level: 2, layout: "three", say: "在教室裡遇到地震，第一件事做什麼？", ask: "教室裡地震了，先做什麼？", guesses: ["run", "table", "window"], right: "table", now: "躲到桌子下面，抓住桌腳！", why: "先趴下、躲好、抓穩，保護頭和脖子。" },
    { id: "hurt", theme: "打電話", name: "阿公跌倒了", level: 2, layout: "two", say: "阿公跌倒站不起來，電話打哪一個？", ask: "阿公站不起來，電話打哪一個？", guesses: ["police", "ambulance"], right: "ambulance", now: "打 119！", why: "有人受傷很嚴重，或是失火，都打 119。" },
    { id: "light", theme: "過馬路", name: "小綠人在閃", level: 2, layout: "rows", say: "你在路邊，小綠人在閃，怎麼辦？", ask: "在路邊，小綠人在閃怎麼辦？", guesses: ["run", "wait", "mid"], right: "wait", now: "在路邊等下一次綠燈！", why: "一閃一閃是說時間快到了，還沒走就先等。" },
    { id: "sign", theme: "看牌子", name: "小心的牌子", level: 2, layout: "tall", say: "哪一個牌子在說小心？", ask: "哪一個牌子在說小心？", guesses: ["way", "no", "care"], right: "care", now: "是這個三角形的牌子！", why: "三角形是小心，紅色斜線是不可以。" },
    { id: "lost", theme: "走失了", name: "找不到媽媽", level: 2, layout: "three", say: "在店裡找不到媽媽，先怎麼做？", ask: "在店裡找不到媽媽，先怎麼做？", guesses: ["escalator", "clerk", "stranger"], right: "clerk", now: "請店員幫忙！", why: "先站在原地，請旁邊的店員幫你找媽媽，不要自己跑去找。" },
    { id: "rice", theme: "從哪裡來", name: "稻子變成飯", level: 2, layout: "order", say: "從稻子開始，怎麼變成飯？一張一張排。", ask: "從稻子開始，怎麼變成飯？", order: ["plant", "husk", "rice", "bowl"], now: "稻子、稻穀、白米、一碗飯！", why: "稻穀脫掉外面的殼，磨一磨，才變成白米。" },
    { id: "notrice", theme: "從哪裡來", name: "誰不是米做的", level: 3, layout: "tall", all: true, say: "誰不是米做的？", ask: "誰不是米做的？", guesses: ["niangao", "bun", "tangyuan"], right: "bun", now: "饅頭不是米做的！", why: "饅頭是麵粉做的，年糕和湯圓是米做的。" },
    { id: "tofu", theme: "從哪裡來", name: "豆腐是誰變的", level: 2, layout: "three", say: "豆腐是誰變的？", ask: "豆腐是誰變的？", guesses: ["milk", "bean", "rice"], right: "bean", now: "是黃豆變的！", why: "黃豆磨成豆漿，再變成一塊一塊的豆腐。" },
    { id: "boats", theme: "節日", name: "艾草和龍舟", level: 1, layout: "three", say: "掛艾草、划龍舟，要吃什麼？", ask: "掛艾草、划龍舟，要吃什麼？", guesses: ["mooncake", "zongzi", "tangyuan"], right: "zongzi", now: "大家會吃粽子！", why: "這是端午節，要吃粽子。" },
    { id: "year", theme: "節日", name: "節日排一排", level: 3, layout: "order", say: "一年裡，哪個節日先到？先到的排前面。", ask: "一年裡，先到的節日排前面", order: ["newyear", "dragon", "moon"], now: "過年、端午節、中秋節！", why: "過年天氣還冷冷的，端午節是夏天，中秋節是秋天。" },
    { id: "beast", theme: "節日", name: "年獸來了", level: 1, layout: "three", say: "過年了，年獸來了，用什麼嚇跑牠？", ask: "年獸來了，用什麼嚇跑牠？", guesses: ["candy", "flower", "firecrackers"], right: "firecrackers", now: "鞭炮把年獸嚇跑了！", why: "故事裡說，年獸怕紅色、怕火，也怕很大的聲音。" },
    { id: "paper", theme: "環保", name: "不能回收的紙", level: 3, layout: "tall", all: true, say: "哪一個不可以回收？", ask: "哪一個不可以回收？", guesses: ["newspaper", "tissue", "box"], right: "tissue", now: "用過的衛生紙不可以回收！", why: "用過的衛生紙髒了，不能再變成新的紙。" },
    { id: "bags", theme: "環保", name: "誰的垃圾最少", level: 1, layout: "three", say: "買東西用哪個袋子，垃圾最少？", ask: "買東西用哪個袋子，垃圾最少？", guesses: ["plastic", "tote", "paper"], right: "tote", now: "用家裡帶來的布袋！", why: "布袋用完帶回家，下次還可以用。" },
    { id: "hot", theme: "夏天", name: "太陽好大", level: 2, layout: "three", say: "太陽好大，頭暈暈，先做什麼？", ask: "太陽好大，頭暈暈，先做什麼？", guesses: ["sun", "play", "shade"], right: "shade", now: "去樹下涼涼的地方！", why: "先離開太陽，再告訴大人。" },
    { id: "mosquito", theme: "夏天", name: "蚊子生蛋", level: 2, layout: "three", say: "蚊子會去哪裡生蛋？", ask: "蚊子會去哪裡生蛋？", guesses: ["leaf", "pot", "sand"], right: "pot", now: "去花盆下面的積水！", why: "蚊子的寶寶住在水裡，所以要把積水倒掉。" },
    { id: "smoke", theme: "失火", name: "門外都是煙", level: 3, layout: "three", say: "門外都是煙，先怎麼做？", ask: "門外都是煙，先怎麼做？", guesses: ["run", "shut", "wardrobe"], right: "shut", now: "把門關好，擋住煙！", why: "不要從這扇門出去。沒有別的路，就打 119，等人來救。" },
    { id: "stairs", theme: "失火", name: "走哪裡下樓", level: 2, layout: "two", say: "失火了，走哪裡下樓？", ask: "失火了，走哪裡下樓？", guesses: ["elevator", "stairs"], right: "stairs", now: "走樓梯！", why: "電梯可能會停住，把人關在裡面。樓梯裡有煙，就不要進去。" },
    { id: "carseat", theme: "坐車", name: "坐哪裡最安全", level: 1, layout: "three", say: "坐車的時候，坐哪裡比較不容易受傷？", ask: "坐哪裡比較不容易受傷？", guesses: ["lap", "front", "back"], right: "back", now: "坐後面的安全座椅！", why: "扣好帶子，車子突然停下來，才不會撞到。" },
    { id: "metro", theme: "坐車", name: "捷運開門了", level: 1, layout: "rows", say: "捷運開門了，誰先走？", ask: "捷運開門了，誰先走？", guesses: ["in", "out"], right: "out", now: "讓裡面的人先出來！", why: "裡面的人出來了，才有位子讓我們進去。" },
    { id: "truck", theme: "過馬路", name: "大卡車轉彎", level: 3, layout: "rows", say: "大卡車轉彎，站哪裡安全？", ask: "大卡車轉彎，站哪裡安全？", guesses: ["near", "far"], right: "far", now: "往後退，離大車遠一點！", why: "大車轉彎的時候，後面的輪子會靠過來。" },
    { id: "peel", theme: "環保", name: "香蕉皮丟哪裡", level: 2, layout: "three", say: "香蕉皮要丟哪裡？", ask: "香蕉皮要丟哪裡？", guesses: ["recycle", "food", "trash"], right: "food", now: "丟到廚餘桶！", why: "果皮可以做成肥料，給花和菜用。" },
    { id: "garbage", theme: "社區", name: "聽到音樂", level: 1, layout: "three", say: "聽到音樂，是誰來了？", ask: "聽到音樂，是誰來了？", guesses: ["garbage", "ambulance", "fire"], right: "garbage", now: "垃圾車來了！", why: "台灣的垃圾車會放音樂，請大家出來丟垃圾。" },
    { id: "letter", theme: "社區", name: "寄信給阿嬤", level: 3, layout: "order", say: "從寫信開始，信怎麼寄到？一張一張排。", ask: "從寫信開始，信怎麼寄到？", order: ["write", "post", "carrier", "granny"], now: "寫信、寄信、送信、收到信！", why: "信封上寫了地址，郵差才知道要送到哪裡。" },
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
    // 心情
    { id: "dropped", theme: "心情", name: "冰淇淋掉了", level: 1, layout: "three", say: "冰淇淋掉到地上了，心情怎麼樣？", ask: "冰淇淋掉了，心情怎麼樣？", guesses: ["sad", "happy", "sleepy"], right: "sad", now: "可能會很難過！", why: "還想吃卻沒有了，有的人會難過，有的人會生氣。" },
    { id: "boom", theme: "心情", name: "打雷好大聲", level: 1, layout: "three", say: "打雷了，弟弟躲進棉被裡，怎麼了？", ask: "打雷了，弟弟怎麼了？", guesses: ["scared", "happy", "hungry"], right: "scared", now: "弟弟可能很害怕！", why: "打雷很大聲，有的人會怕，陪在旁邊他會比較安心。" },
    { id: "blocks", theme: "心情", name: "積木倒了", level: 1, layout: "three", say: "積木倒了，弟弟在哭，我們怎麼做？", ask: "弟弟的積木倒了，怎麼做？", guesses: ["help", "tv", "snack"], right: "help", now: "陪弟弟一起再蓋！", why: "辛苦蓋的倒了會難過，有人陪，心情比較容易好起來。" },
    { id: "carry", theme: "心情", name: "阿嬤提好多東西", level: 1, layout: "three", say: "阿嬤提好多東西，我們怎麼做？", ask: "阿嬤提好多東西，怎麼做？", guesses: ["help", "hug", "run"], right: "help", now: "幫忙拿輕的！", why: "東西很重手會痠，幫忙拿一個，阿嬤就輕鬆一點。" },
    { id: "nohug", theme: "心情", name: "不想抱抱", level: 2, layout: "three", say: "我想抱抱，同學搖搖手說不要，怎麼做？", ask: "同學不想抱抱，怎麼做？", guesses: ["wave", "hug", "pull"], right: "wave", now: "不抱，揮揮手就好！", why: "有的人不喜歡抱抱，先問可不可以抱，說不要就不抱。" },
    { id: "likes", theme: "心情", name: "同學喜歡什麼", level: 2, layout: "three", say: "同學生日，同學最喜歡兔子，要送什麼？", ask: "同學愛兔子，生日要送什麼？", guesses: ["rabbit", "dino", "car"], right: "rabbit", now: "送同學喜歡的兔子娃娃！", why: "我喜歡的，同學不一定喜歡，先想一想同學喜歡什麼。" },
    { id: "miss", theme: "心情", name: "想媽媽", level: 2, layout: "three", say: "同學想媽媽，哭了，我們怎麼做？", ask: "同學想媽媽，我們怎麼做？", guesses: ["sit", "laugh", "leave"], right: "sit", now: "坐在旁邊陪一下！", why: "想媽媽的時候，哭沒關係，有人陪就不會那麼孤單。" },
    { id: "ears", theme: "心情", name: "摀住耳朵", level: 2, layout: "three", say: "弟弟摀住耳朵，是怎麼了？", ask: "弟弟摀住耳朵，是怎麼了？", guesses: ["loud", "hungry", "thirsty"], right: "loud", now: "聲音太大了！", why: "有的人耳朵很怕吵，可以小聲一點，或帶他去安靜的地方。" },
    { id: "tired", theme: "心情", name: "媽媽好累", level: 2, layout: "three", say: "媽媽好累，想休息，我們怎麼做？", ask: "媽媽好累想休息，怎麼做？", guesses: ["read", "play", "drum"], right: "read", now: "在旁邊安靜看書！", why: "累的時候會想安靜一下，媽媽休息好了，再一起玩。" },
    { id: "wait", theme: "心情", name: "害羞的新同學", level: 3, layout: "three", say: "新同學很害羞，躲在媽媽後面，怎麼做？", ask: "新同學很害羞，我們怎麼做？", guesses: ["smile", "ask", "pull"], right: "smile", now: "笑一笑，等新同學準備好！", why: "有的人需要多一點時間，不說話沒關係，揮揮手也可以。" },
    { id: "splash", theme: "心情", name: "妹妹愛踩水", level: 3, layout: "three", say: "妹妹最愛踩水，下雨了，心情怎麼樣？", ask: "妹妹愛踩水，下雨心情怎麼樣？", guesses: ["happy", "sad", "angry"], right: "happy", now: "妹妹可能很開心！", why: "有的人不喜歡下雨，愛踩水的人會高興，每個人不一樣。" },
    // 上學
    { id: "hand", theme: "上學", name: "上課想說話", level: 1, layout: "three", say: "上課的時候想說話，先怎麼做？", ask: "上課想說話，先怎麼做？", guesses: ["raise", "shout", "run"], right: "raise", now: "先舉手！", why: "一次一個人說，大家才聽得到，老師叫到你，就換你說。" },
    { id: "line", theme: "上學", name: "溜滑梯排隊", level: 1, layout: "three", say: "好多人要溜滑梯，我要站哪裡？", ask: "好多人要溜滑梯，我站哪裡？", guesses: ["end", "cut", "climb"], right: "end", now: "站到最後面排隊！", why: "一個一個來，每個人都玩得到，也不會撞在一起。" },
    { id: "bell", theme: "上學", name: "上課鐘響了", level: 1, layout: "three", say: "上課鐘響了，要去哪裡？", ask: "上課鐘響了，要去哪裡？", guesses: ["classroom", "playground", "home"], right: "classroom", now: "回到教室！", why: "鐘聲是說要上課了，下課的時候再出來玩。" },
    { id: "toilet", theme: "上學", name: "想上廁所", level: 1, layout: "three", say: "上課的時候想上廁所，怎麼辦？", ask: "上課想上廁所，怎麼辦？", guesses: ["tell", "hold", "run"], right: "tell", now: "跟老師說！", why: "想上廁所不用忍，可以說：老師，我想上廁所。" },
    { id: "knee", theme: "上學", name: "膝蓋流血了", level: 1, layout: "three", say: "在學校膝蓋流血了，要去哪裡？", ask: "膝蓋流血了，要去哪裡？", guesses: ["nurse", "library", "swing"], right: "nurse", now: "去保健室！", why: "護理師會幫忙擦藥，走不動就請同學去找老師。" },
    { id: "pencil", theme: "上學", name: "忘記帶鉛筆", level: 2, layout: "three", say: "忘記帶鉛筆了，怎麼辦？", ask: "忘記帶鉛筆了，怎麼辦？", guesses: ["ask", "take", "play"], right: "ask", now: "問同學可不可以借！", why: "可以說：可以借我鉛筆嗎？用完要還給同學。" },
    { id: "broke", theme: "上學", name: "東西弄壞了", level: 2, layout: "three", say: "不小心弄壞教室的花盆，怎麼辦？", ask: "不小心弄壞花盆，怎麼辦？", guesses: ["tell", "hide", "blame"], right: "tell", now: "告訴老師！", why: "可以說：老師，我不小心弄壞了。大人會幫忙收，才不會割到手。" },
    { id: "sweep", theme: "上學", name: "打掃時間", level: 2, layout: "three", say: "打掃時間到了，誰在幫忙？", ask: "打掃時間到了，誰在幫忙？", guesses: ["sweep", "ball", "sword"], right: "sweep", now: "掃地的在幫忙！", why: "大家一起掃，教室很快就乾淨了。" },
    { id: "lunch", theme: "上學", name: "吃午餐以前", level: 2, layout: "three", say: "要吃午餐了，先做什麼？", ask: "要吃午餐了，先做什麼？", guesses: ["wash", "ball", "eat"], right: "wash", now: "先洗手！", why: "手上有看不到的細菌，洗乾淨再吃。" },
    { id: "found", theme: "上學", name: "撿到鉛筆盒", level: 2, layout: "three", say: "撿到別人的鉛筆盒，怎麼辦？", ask: "撿到別人的鉛筆盒，怎麼辦？", guesses: ["give", "keep", "trash"], right: "give", now: "交給老師！", why: "找不到鉛筆盒的人會著急，交給老師，就可以還給他。" },
    { id: "shoes", theme: "上學", name: "明天有體育課", level: 2, layout: "three", say: "明天有體育課，要穿哪一雙鞋去學校？", ask: "明天有體育課，要穿哪雙鞋？", guesses: ["sneakers", "sandals", "boots"], right: "sneakers", now: "穿運動鞋！", why: "體育課要跑跑跳跳，穿運動鞋比較不容易滑倒。" },
    { id: "choose", theme: "上學", name: "要玩哪一個", level: 3, layout: "three", say: "大家想玩的不一樣，怎麼決定？", ask: "大家想玩的不一樣，怎麼決定？", guesses: ["rps", "mine", "grab"], right: "rps", now: "猜拳決定！", why: "猜拳很公平，這次玩你的，下次玩我的。" },
    // 朋友
    { id: "join", theme: "朋友", name: "想一起玩", level: 1, layout: "three", say: "想和同學一起玩，可以怎麼做？", ask: "想和同學一起玩，怎麼做？", guesses: ["ask", "grab", "shout"], right: "ask", now: "問同學可不可以一起玩！", why: "可以說：我可以一起玩嗎？也可以先揮揮手。" },
    { id: "borrow", theme: "朋友", name: "想玩同學的車", level: 1, layout: "three", say: "想玩同學的車車，可以怎麼做？", ask: "想玩同學的車車，怎麼做？", guesses: ["ask", "grab", "hide"], right: "ask", now: "先問同學！", why: "可以說：可以借我玩嗎？同學說好，再拿。" },
    { id: "bump", theme: "朋友", name: "撞到同學了", level: 1, layout: "three", say: "不小心撞到同學，怎麼辦？", ask: "不小心撞到同學，怎麼辦？", guesses: ["sorry", "run", "play"], right: "sorry", now: "說對不起！", why: "可以說：對不起，你還好嗎？同學會痛，就去找老師。" },
    { id: "thanks", theme: "朋友", name: "同學幫我", level: 1, layout: "three", say: "同學幫我撿鉛筆，我怎麼做？", ask: "同學幫我撿鉛筆，怎麼做？", guesses: ["thank", "push", "turn"], right: "thank", now: "說謝謝！", why: "可以說：謝謝你幫我！點點頭、笑一笑也可以。" },
    { id: "turns", theme: "朋友", name: "都想玩一輛車", level: 2, layout: "three", say: "兩個人都想玩同一輛車，怎麼辦？", ask: "都想玩同一輛車，怎麼辦？", guesses: ["turns", "tug", "hide"], right: "turns", now: "輪流玩！", why: "可以說：你先玩，等一下換我。這樣兩個人都玩得到。" },
    { id: "ouch", theme: "朋友", name: "同學撞到我", level: 2, layout: "three", say: "同學不小心撞到我，好痛，怎麼辦？", ask: "同學撞到我，好痛怎麼辦？", guesses: ["say", "push", "yell"], right: "say", now: "告訴同學，我會痛！", why: "可以說：你撞到我了，我會痛。很痛就去找老師。" },
    { id: "lose", theme: "朋友", name: "玩遊戲輸了", level: 2, layout: "three", say: "玩遊戲輸了，好難過，怎麼做？", ask: "玩遊戲輸了好難過，怎麼做？", guesses: ["breathe", "flip", "snatch"], right: "breathe", now: "深呼吸，等一下再玩！", why: "輸了會難過沒關係，可以說：再玩一次，好嗎？" },
    { id: "alone", theme: "朋友", name: "沒有人陪", level: 2, layout: "three", say: "同學想玩，可是沒有人陪，怎麼做？", ask: "同學想玩沒人陪，怎麼做？", guesses: ["invite", "steal", "laugh"], right: "invite", now: "找同學一起玩！", why: "可以說：要不要一起玩？同學不想玩，也沒關係。" },
    { id: "nope", theme: "朋友", name: "同學說不要", level: 3, layout: "three", say: "我找同學玩，同學說不想玩，怎麼辦？", ask: "同學說不想玩，怎麼辦？", guesses: ["other", "beg", "grab"], right: "other", now: "先找別人玩！", why: "可以說：好，下次再玩。現在不想玩，不一定是不喜歡你。" },
    { id: "apart", theme: "朋友", name: "想玩的不一樣", level: 3, layout: "three", say: "同學要踢球，我想畫畫，怎麼辦？", ask: "同學要踢球，我想畫畫呢？", guesses: ["draw", "shout", "hide"], right: "draw", now: "可以自己去畫畫！", why: "可以說：我想畫畫，等一下再找你。玩不一樣的也沒關係。" },
    { id: "teased", theme: "朋友", name: "同學笑我", level: 3, layout: "three", say: "同學一直笑我，我不舒服，怎麼辦？", ask: "同學一直笑我，怎麼辦？", guesses: ["tell", "push", "yell"], right: "tell", now: "和他說，我不喜歡！", why: "可以說：我不喜歡，請你不要這樣子。還是一直笑，就去找老師。" },
    { id: "stop", theme: "朋友", name: "不喜歡被拉", level: 3, layout: "three", say: "同學一直拉我，我不喜歡，怎麼辦？", ask: "同學一直拉我，怎麼辦？", guesses: ["stop", "pull", "yell"], right: "stop", now: "和他說，請不要拉我！", why: "可以說：請不要拉我，我不喜歡！還是一直拉，就去找老師。" },
    // 社會，再加 40 題 (TY, 2026-12-25: 「先加探險家」)
    { id: "haircut", theme: "社區", name: "剪頭髮", level: 1, layout: "three", say: "頭髮太長了，要請誰幫忙剪？", ask: "頭髮太長了，要請誰幫忙剪？", guesses: ["barber", "chef", "driver"], right: "barber", now: "請理髮師剪頭髮！", why: "理髮師用剪刀慢慢剪，剪的時候，頭不要動。" },
    { id: "borrowbook", theme: "社區", name: "借故事書", level: 1, layout: "three", say: "想借故事書回家看，去哪裡借？", ask: "想借故事書回家看，去哪裡借？", guesses: ["library", "post", "park"], right: "library", now: "去圖書館借書！", why: "圖書館的書是大家的，看完要記得還回去。" },
    { id: "cough", theme: "健康", name: "想咳嗽", level: 1, layout: "three", say: "突然想咳嗽，沒有衛生紙，怎麼做？", ask: "沒有衛生紙，想咳嗽怎麼做？", guesses: ["hand", "friend", "food"], right: "hand", now: "用手摀住嘴巴！", why: "口水才不會噴到別人。咳完以後，要把手洗乾淨。" },
    { id: "bedbrush", theme: "健康", name: "睡覺前", level: 1, layout: "three", say: "吃完糖果，要睡覺了，先做什麼？", ask: "吃完糖，要睡覺了，先做什麼？", guesses: ["brush", "sleep", "candy"], right: "brush", now: "先刷牙，再睡覺！", why: "睡覺的時候口水比較少，沒刷牙，牙齒容易蛀掉。" },
    { id: "bikehat", theme: "坐車", name: "騎腳踏車", level: 1, layout: "three", say: "騎腳踏車怕跌倒受傷，頭上要戴什麼？", ask: "騎腳踏車怕跌倒，頭上戴什麼？", guesses: ["helmet", "straw", "cap"], right: "helmet", now: "戴安全帽！", why: "安全帽硬硬的，會保護頭，帶子要扣好再出發。" },
    { id: "couplet", theme: "節日", name: "門上貼什麼", level: 1, layout: "three", say: "過年了，大門兩邊會貼什麼？", ask: "過年了，大門兩邊會貼什麼？", guesses: ["couplets", "calendar", "test"], right: "couplets", now: "貼紅紅的春聯！", why: "春聯上寫著吉祥話，祝大家新的一年平平安安。" },
    { id: "socket", theme: "在家裡", name: "插座的洞洞", level: 1, layout: "three", say: "看到牆上插座的洞洞，怎麼做？", ask: "看到牆上插座的洞洞，怎麼做？", guesses: ["leave", "finger", "stick"], right: "leave", now: "插座不要碰！", why: "裡面有電，碰到會受傷，要插插頭，請大人幫忙。" },
    { id: "crosswalk", theme: "過馬路", name: "過馬路走哪裡", level: 1, layout: "three", say: "要到馬路對面，走哪裡最安全？", ask: "要到馬路對面，走哪裡最安全？", guesses: ["zebra", "cars", "run"], right: "zebra", now: "走斑馬線！", why: "走斑馬線，開車的人比較容易看到，走之前先左右看。" },
    { id: "tapoff", theme: "環保", name: "抹肥皂的時候", level: 1, layout: "two", say: "抹肥皂的時候，水龍頭要怎麼樣？", ask: "抹肥皂時，水龍頭要怎麼樣？", guesses: ["off", "on"], right: "off", now: "先關起來！", why: "抹肥皂用不到水，要沖的時候再開，才不會浪費。" },
    { id: "honey", theme: "從哪裡來", name: "蜂蜜", level: 1, layout: "three", say: "甜甜的蜂蜜，是誰做的？", ask: "甜甜的蜂蜜，是誰做的？", guesses: ["bee", "butterfly", "ladybug"], right: "bee", now: "是蜜蜂做的！", why: "蜜蜂把花蜜帶回家，慢慢變成蜂蜜。不到一歲的小寶寶不可以吃。" },
    { id: "raincoat", theme: "過馬路", name: "下雨天的雨衣", level: 2, layout: "three", say: "下雨天，哪件雨衣最容易被看到？", ask: "下雨天，哪件雨衣最容易看到？", guesses: ["yellow", "black", "gray"], right: "yellow", now: "黃色最容易看到！", why: "下雨天看不清楚，穿得亮亮的，開車的人才看得到。" },
    { id: "ballroad", theme: "過馬路", name: "球滾到馬路上", level: 2, layout: "three", say: "球滾到馬路上了，怎麼辦？", ask: "球滾到馬路上了，怎麼辦？", guesses: ["adult", "run", "bike"], right: "adult", now: "請大人幫忙！", why: "不可以追著球跑到馬路上，車子會來不及停。" },
    { id: "giveseat", theme: "坐車", name: "阿嬤站不穩", level: 2, layout: "three", say: "車上好多人，阿嬤站不穩，怎麼做？", ask: "車上阿嬤站不穩，怎麼做？", guesses: ["seat", "sleep", "bag"], right: "seat", now: "請阿嬤坐下來！", why: "可以說：阿嬤，這裡給您坐。需要的人都可以坐。" },
    { id: "escalator", theme: "坐車", name: "搭手扶梯", level: 2, layout: "three", say: "搭手扶梯，怎麼站才安全？", ask: "搭手扶梯，怎麼站才安全？", guesses: ["hold", "run", "sit"], right: "hold", now: "站好，握住扶手！", why: "手扶梯一直在動，用跑的、用坐的，都容易受傷。" },
    { id: "wheelramp", theme: "幫助別人", name: "輪椅走哪裡", level: 2, layout: "two", say: "門口有樓梯和斜坡，坐輪椅走哪裡？", ask: "坐輪椅，走樓梯還是斜坡？", guesses: ["ramp", "stairs"], right: "ramp", now: "輪椅走斜坡！", why: "輪椅上不了樓梯，有斜坡，坐輪椅的人才進得去。" },
    { id: "handwash", theme: "健康", name: "洗手的順序", level: 2, layout: "order", say: "從弄濕手開始，怎麼洗？一張一張排。", ask: "從弄濕手開始，怎麼洗手？", order: ["wet", "soap", "rinse", "dry"], now: "弄濕、搓肥皂、沖乾淨、擦乾！", why: "肥皂要搓二十秒，手指中間和手背，都要搓到。" },
    { id: "payfirst", theme: "買東西", name: "先付錢", level: 2, layout: "three", say: "在店裡拿了餅乾，好想吃，先做什麼？", ask: "在店裡拿了餅乾，先做什麼？", guesses: ["pay", "eat", "hide"], right: "pay", now: "先去付錢！", why: "付了錢，餅乾才是我們的，才可以打開來吃。" },
    { id: "knock", theme: "家人", name: "姐姐的房門", level: 2, layout: "three", say: "姐姐的房門關著，想進去，先做什麼？", ask: "想進姐姐房間，先做什麼？", guesses: ["knock", "burst", "kick"], right: "knock", now: "先敲敲門！", why: "姐姐可能在換衣服，姐姐說可以，再進去。" },
    { id: "pill", theme: "健康", name: "像糖果的藥", level: 2, layout: "three", say: "桌上的藥好像糖果，怎麼做？", ask: "桌上的藥好像糖果，怎麼做？", guesses: ["adult", "eat", "share"], right: "adult", now: "請大人收好！", why: "藥不是糖果，隨便吃會生病，要問過大人才能吃。" },
    { id: "sweater", theme: "從哪裡來", name: "毛衣的毛", level: 2, layout: "three", say: "毛衣的毛線，常常是誰的毛做的？", ask: "毛衣的毛線，常是誰的毛？", guesses: ["sheep", "pig", "dog"], right: "sheep", now: "常常是綿羊的毛！", why: "剪下來的羊毛洗乾淨，捲成長長的線，就能織毛衣。" },
    { id: "cardoor", theme: "坐車", name: "開車門前", level: 3, layout: "three", say: "車子停好了，打開車門前，先做什麼？", ask: "打開車門前，先做什麼？", guesses: ["look", "push", "jump"], right: "look", now: "先看後面有沒有車！", why: "可能有機車從後面騎過來，門突然打開會撞到。" },
    { id: "battery", theme: "環保", name: "沒電的電池", level: 3, layout: "three", say: "沒電的電池，要怎麼丟？", ask: "沒電的電池，要怎麼丟？", guesses: ["recycle", "trash", "toilet"], right: "recycle", now: "拿去回收！", why: "電池會弄髒土和水。請大人幫忙，拿去便利商店回收。" },
    { id: "bottleshirt", theme: "環保", name: "舊寶特瓶", level: 3, layout: "three", say: "寶特瓶回收以後，可以變成什麼？", ask: "寶特瓶回收後，可以變什麼？", guesses: ["shirt", "bread", "wood"], right: "shirt", now: "可以變成衣服！", why: "洗乾淨、切碎，再變成細細的線，就可以織成布。" },
    { id: "cocoa", theme: "從哪裡來", name: "巧克力", level: 3, layout: "three", say: "巧克力是用什麼做的？", ask: "巧克力是用什麼做的？", guesses: ["cocoa", "bean", "sesame"], right: "cocoa", now: "用可可的種子做的！", why: "種子曬乾、烤香、磨碎，再加糖，就變成巧克力。" },
    { id: "receipt", theme: "買東西", name: "統一發票", level: 3, layout: "three", say: "買東西拿到的發票，可以做什麼？", ask: "買東西的發票，可以做什麼？", guesses: ["lottery", "bus", "money"], right: "lottery", now: "可以對獎！", why: "每兩個月開獎一次，號碼一樣，就可以領獎金。" },
    { id: "braille", theme: "幫助別人", name: "電梯的小點", level: 3, layout: "three", say: "電梯按鈕旁邊凸凸的小點，是什麼？", ask: "電梯按鈕旁的小點是什麼？", guesses: ["braille", "dust", "flower"], right: "braille", now: "是用手摸的字！", why: "看不到的人用手指摸，就知道是幾樓。這叫點字。" },
    { id: "tactile", theme: "幫助別人", name: "凸凸的地磚", level: 3, layout: "three", say: "路上凸凸的黃色地磚，是幫助誰的？", ask: "凸凸的黃地磚，是幫助誰的？", guesses: ["blind", "racer", "painter"], right: "blind", now: "幫助看不到的人！", why: "這叫導盲磚。用腳踩、用手杖摸，就知道往哪裡走。不要擋住它。" },
    { id: "signtalk", theme: "幫助別人", name: "用手說話", level: 3, layout: "three", say: "耳朵聽不到的人，可以怎麼聊天？", ask: "耳朵聽不到，可以怎麼聊天？", guesses: ["sign", "radio", "whisper"], right: "sign", now: "可以比手語！", why: "手語用手和表情說話。寫字給對方看，也可以。" },
    { id: "mold", theme: "健康", name: "發霉的麵包", level: 3, layout: "three", say: "麵包長出綠綠的毛，怎麼辦？", ask: "麵包長出綠綠的毛，怎麼辦？", guesses: ["throw", "pick", "wash"], right: "throw", now: "整個丟掉！", why: "那是黴菌，看不到的地方也可能有，吃了會生病。" },
    { id: "puppy", theme: "走失了", name: "看小狗", level: 3, layout: "three", say: "不認識的人，要帶我去看小狗，怎麼做？", ask: "陌生人要帶我走，怎麼做？", guesses: ["mom", "follow", "car"], right: "mom", now: "不跟他走，跑去找媽媽！", why: "可以大聲說：我不要！再快跑去找爸爸媽媽或老師。" },
    { id: "harvest", theme: "節日", name: "豐年祭", level: 3, layout: "three", say: "阿美族的豐年祭，會一起做什麼？", ask: "豐年祭的時候，會一起做什麼？", guesses: ["dance", "couplets", "lantern"], right: "dance", now: "手牽手，唱歌跳舞！", why: "豐年祭在夏天，族人謝謝祖先，慶祝收成。" },
    { id: "tomb", theme: "節日", name: "清明節", level: 3, layout: "three", say: "清明節，很多人會去做什麼？", ask: "清明節，很多人會去做什麼？", guesses: ["sweep", "moon", "boat"], right: "sweep", now: "很多人會去掃墓！", why: "清明節在四月初，大家把祖先的墳墓打掃乾淨。" },
    { id: "vegtrip", theme: "從哪裡來", name: "菜怎麼來的", level: 3, layout: "order", say: "從菜園開始，菜怎麼到家？一張一張排。", ask: "從菜園開始，菜怎麼到我們家？", order: ["farm", "truck", "market", "table"], now: "種菜、載菜、賣菜、上桌！", why: "很多菜都是這樣來的，種菜和送菜的人很辛苦。" },
    { id: "quakestreet", theme: "地震", name: "在路上遇到地震", level: 3, layout: "three", say: "走在路上，突然地震了，要去哪裡？", ask: "走在路上地震了，要去哪裡？", guesses: ["open", "wall", "sign"], right: "open", now: "去空空的地方，保護頭！", why: "牆壁和招牌可能會掉下來，離遠一點比較安全。" },
    { id: "blackout", theme: "在家裡", name: "停電了", level: 3, layout: "three", say: "晚上停電了，用什麼照亮最安全？", ask: "停電了，用什麼照亮最安全？", guesses: ["torch", "candle", "match"], right: "torch", now: "手電筒最安全！", why: "蠟燭和火柴有火，不小心碰倒，可能會燒起來。" },
    { id: "onfire", theme: "失火", name: "衣服著火了", level: 3, layout: "three", say: "衣服著火了，要怎麼做？", ask: "衣服著火了，要怎麼做？", guesses: ["roll", "run", "blow"], right: "roll", now: "停下來，躺下來滾一滾！", why: "用手遮住臉，滾一滾，把火壓熄。用跑的，火會更大。" },
    { id: "drown", theme: "玩水", name: "有人掉進水裡", level: 3, layout: "three", say: "有人掉進水裡了，我們怎麼做？", ask: "有人掉進水裡了，我們怎麼做？", guesses: ["shout", "jump", "leave"], right: "shout", now: "大聲叫大人來救！", why: "跳下去，自己也會有危險。快叫大人，再打 119。" },
    { id: "atm", theme: "買東西", name: "提款機的錢", level: 3, layout: "three", say: "從提款機領出來的，是什麼錢？", ask: "從提款機領出來的，是什麼錢？", guesses: ["saved", "gift", "print"], right: "saved", now: "是先存在銀行的錢！", why: "大人把錢存在銀行，要用的時候，再領出來。" },
    { id: "tapwater", theme: "從哪裡來", name: "水龍頭的水", level: 3, layout: "three", say: "家裡水龍頭的水，是從哪裡來的？", ask: "水龍頭的水，是從哪裡來的？", guesses: ["river", "fridge", "tap"], right: "river", now: "從河流和水庫來的！", why: "水先送到淨水場變乾淨，再用水管送到我們家。" },
    { id: "burn", theme: "在家裡", name: "手燙到了", level: 3, layout: "three", say: "手燙到了，第一件事做什麼？", ask: "手燙到了，第一件事做什麼？", guesses: ["water", "paste", "wrap"], right: "water", now: "趕快沖冷水！", why: "一直沖十五分鐘以上，也要趕快叫大人來幫忙。" },
    // STEAM，40 題 (TY, 2026-12-25: 「探險家也再找題目 可以往steam想」)
    { id: "bottlebase", theme: "蓋東西", name: "站得穩的瓶子", level: 1, layout: "tall", say: "哪個瓶子站得最穩？", ask: "哪個瓶子站得最穩？", guesses: ["wide", "slim", "point"], right: "wide", now: "下面寬寬的最穩！", why: "下面寬寬的，輕輕撞到，也比較不會倒。" },
    { id: "wheelshape", theme: "工具", name: "小車的輪子", level: 1, layout: "three", say: "在平平的路上，哪種輪子跑得最順？", ask: "平平的路上，哪種輪子最順？", guesses: ["round", "square", "tri"], right: "round", now: "圓圓的輪子最順！", why: "圓圓的輪子一直滾，不會一跳一跳的。" },
    { id: "tentroof", theme: "材料", name: "小熊的屋頂", level: 1, layout: "three", say: "小熊的屋頂，要用什麼才不會漏水？", ask: "屋頂要用什麼才不會漏水？", guesses: ["plastic", "tissue", "net"], right: "plastic", now: "塑膠布不會漏水！", why: "塑膠布不吸水，雨水會從上面滑下去。" },
    { id: "dimtorch", theme: "電", name: "手電筒變暗了", level: 1, layout: "three", say: "手電筒越來越暗，是什麼快用完了？", ask: "手電筒變暗，什麼快用完了？", guesses: ["power", "water", "air"], right: "power", now: "電池快沒電了！", why: "電池沒電，燈就不亮了。換電池要請大人幫忙。" },
    { id: "vacuumbot", theme: "機器人", name: "掃地機器人", level: 1, layout: "three", say: "掃地機器人碰到牆壁，會怎麼樣？", ask: "掃地機器人碰到牆會怎樣？", guesses: ["turn", "climb", "push"], right: "turn", now: "轉個方向，再繼續掃！", why: "機器人有感應器，知道前面有東西，就會轉彎。" },
    { id: "hammer", theme: "工具", name: "敲釘子", level: 1, layout: "three", say: "釘子要敲進木板，用哪個工具？", ask: "釘子要敲進木板，用哪個工具？", guesses: ["hammer", "scissors", "brush"], right: "hammer", now: "用鐵鎚敲進去！", why: "鐵鎚的頭又重又硬，敲得動釘子。要請大人來敲。" },
    { id: "crane", theme: "工具", name: "很重的鐵", level: 1, layout: "three", say: "重重的鐵要放到高樓上，用什麼？", ask: "重重的鐵要上高樓，用什麼？", guesses: ["crane", "bike", "slide"], right: "crane", now: "用起重機吊上去！", why: "起重機的手臂長長的，可以把重重的東西吊起來。" },
    { id: "orangemix", theme: "顏色", name: "黃色加紅色", level: 1, layout: "three", say: "黃色水彩加紅色水彩，變成什麼顏色？", ask: "黃色加紅色，變成什麼顏色？", guesses: ["orange", "purple", "blue"], right: "orange", now: "變成橘色了！", why: "兩種顏色混在一起，就變成新的顏色，像橘子。" },
    { id: "handshadow", theme: "影子", name: "手影小鳥", level: 1, layout: "three", say: "想用手在牆上做影子，要先打開什麼？", ask: "想玩手影，要先打開什麼？", guesses: ["lamp", "tap", "radio"], right: "lamp", now: "打開燈，就有影子！", why: "手擋住燈光，牆上就有影子。手比一比，像小鳥。" },
    { id: "shaker", theme: "聲音", name: "會響的罐子", level: 1, layout: "three", say: "想搖出大大的聲音，罐子裡放什麼？", ask: "放什麼，搖起來最大聲？", guesses: ["beans", "cotton", "feather"], right: "beans", now: "放豆子最大聲！", why: "豆子硬硬的，搖一搖會撞到罐子，就有聲音。" },
    { id: "mysterywater", theme: "做實驗", name: "不知道裝了什麼", level: 1, layout: "three", say: "杯子裡不知道裝了什麼，怎麼做？", ask: "不知道裝了什麼，怎麼做？", guesses: ["ask", "drink", "pour"], right: "ask", now: "不要碰，先問大人！", why: "不知道是什麼，喝了、碰到都可能會受傷。" },
    { id: "triframe", theme: "蓋東西", name: "推不歪的架子", level: 2, layout: "tall", say: "木棒架子推一推，哪個不會變形？", ask: "架子推一推，哪個不變形？", guesses: ["tri", "square", "five"], right: "tri", now: "三角形不會變形！", why: "三角形很牢，推不歪。有的大橋也用了好多三角形。" },
    { id: "foldbridge", theme: "蓋東西", name: "紙做的橋", level: 2, layout: "two", say: "用一張紙當橋，怎麼做比較不會垮？", ask: "一張紙當橋，怎樣不會垮？", guesses: ["fold", "flat"], right: "fold", now: "摺成波浪的比較強！", why: "摺出來的一條一條，會幫忙撐住上面的車子。" },
    { id: "flagup", theme: "工具", name: "升旗", level: 2, layout: "two", say: "旗子在下面，繩子往下拉，旗子會怎樣？", ask: "繩子往下拉，旗子會怎麼樣？", guesses: ["up", "down"], right: "up", now: "旗子往上升！", why: "旗桿上面有滑輪，拉下一邊的繩子，旗子就往上升。" },
    { id: "rubberprop", theme: "機器", name: "橡皮筋螺旋槳", level: 2, layout: "two", say: "橡皮筋轉緊再放開，螺旋槳會怎樣？", ask: "橡皮筋放開，螺旋槳會怎樣？", guesses: ["spin", "still"], right: "spin", now: "螺旋槳轉起來了！", why: "橡皮筋想變回原來的樣子，就帶著螺旋槳轉。" },
    { id: "bigchute", theme: "做實驗", name: "小熊的降落傘", level: 2, layout: "tall", say: "一樣重的小熊，哪個降落傘降得最慢？", ask: "哪個降落傘，降得最慢？", guesses: ["big", "small", "hole"], right: "big", now: "大大的降落傘最慢！", why: "傘越大，擋住的空氣越多。不可以拿雨傘往下跳。" },
    { id: "wrapglass", theme: "材料", name: "寄玻璃杯", level: 2, layout: "three", say: "要寄玻璃杯，用什麼包最不容易破？", ask: "用什麼包，玻璃杯不容易破？", guesses: ["bubble", "paper", "bag"], right: "bubble", now: "用泡泡紙包起來！", why: "泡泡裡有空氣，軟軟的，撞到時會保護杯子。" },
    { id: "robotplant", theme: "機器人", name: "教機器人種花", level: 2, layout: "order", say: "從挖洞開始，怎麼種花？一張一張排。", ask: "從挖洞開始，機器人怎麼種花？", order: ["dig", "seed", "cover", "water"], now: "挖洞、放種子、蓋土、澆水！", why: "機器人一步一步照著做，所以每一步都要說清楚。" },
    { id: "autodoor", theme: "機器", name: "自動門", level: 2, layout: "three", say: "走到門前面，自動門怎麼知道要打開？", ask: "自動門怎麼知道要打開？", guesses: ["sensor", "wind", "tummy"], right: "sensor", now: "感應器發現有人來！", why: "很多自動門有感應器，像眼睛一樣，有人來就打開。" },
    { id: "barcode", theme: "機器", name: "結帳嗶一聲", level: 2, layout: "three", say: "買餅乾結帳，嗶一聲，機器在看什麼？", ask: "結帳嗶一聲，機器在看什麼？", guesses: ["code", "pic", "color"], right: "code", now: "在看一條一條的線！", why: "這叫條碼。機器看一下，就查出是什麼、多少錢。" },
    { id: "solar", theme: "電", name: "屋頂上的板子", level: 2, layout: "three", say: "屋頂上的太陽能板，曬太陽會變出什麼？", ask: "太陽能板曬太陽，會變什麼？", guesses: ["power", "water", "candy"], right: "power", now: "變出電了！", why: "太陽照在板子上，就會變成電，可以用來開燈。" },
    { id: "windpower", theme: "電", name: "海邊的大風車", level: 2, layout: "three", say: "海邊高高的大風車，是做什麼的？", ask: "海邊的大風車，是做什麼的？", guesses: ["power", "fish", "bird"], right: "power", now: "大風車在發電！", why: "這叫風力發電機。風推著葉片轉呀轉，就變出電，送到大家家裡。" },
    { id: "waxstar", theme: "畫畫", name: "看不見的星星", level: 2, layout: "two", say: "白蠟筆畫星星，再塗藍水彩，會怎樣？", ask: "蠟筆畫星星，塗水彩會怎樣？", guesses: ["show", "gone"], right: "show", now: "白色的星星出現了！", why: "蠟筆有蠟，水彩沾不上去，星星就白白的。" },
    { id: "flipbook", theme: "畫畫", name: "會動的圖", level: 2, layout: "two", say: "每張紙畫一隻小鳥，快快翻，會怎麼樣？", ask: "小鳥的圖快快翻，會怎麼樣？", guesses: ["move", "still"], right: "move", now: "小鳥好像飛起來了！", why: "每一張差一點點，快快翻就像在動。卡通也是。" },
    { id: "beanruler", theme: "做實驗", name: "豆芽多高了", level: 2, layout: "three", say: "想知道豆芽長多高，用什麼量？", ask: "想知道豆芽長多高，用什麼量？", guesses: ["ruler", "scale", "thermo"], right: "ruler", now: "用尺量一量！", why: "每天量一量，寫下來，就知道長高多少。" },
    { id: "wrongguess", theme: "做實驗", name: "和猜的不一樣", level: 2, layout: "three", say: "做實驗，結果和猜的不一樣，怎麼辦？", ask: "結果和猜的不一樣，怎麼辦？", guesses: ["again", "angry", "lie"], right: "again", now: "沒關係，再試一次！", why: "科學家也常常要試好多次，一次一次，就學到新的事。" },
    { id: "fizz", theme: "做實驗", name: "小蘇打和醋", level: 2, layout: "three", say: "小蘇打粉加上醋，會怎麼樣？", ask: "小蘇打粉加上醋，會怎麼樣？", guesses: ["bubble", "ice", "stone"], right: "bubble", now: "冒出好多泡泡！", why: "小蘇打加醋會跑出氣，變成泡泡。和大人一起玩。" },
    { id: "lever", theme: "工具", name: "抬起大石頭", level: 3, layout: "three", say: "用木棒抬起大石頭，手壓哪裡最輕鬆？", ask: "抬起石頭，手壓哪裡最輕鬆？", guesses: ["far", "mid", "near"], right: "far", now: "離石頭最遠，最輕鬆！", why: "手離墊著的三角形越遠，越省力。這叫槓桿。" },
    { id: "hillroad", theme: "蓋東西", name: "彎彎的山路", level: 3, layout: "three", say: "山上的路，為什麼常常彎來彎去？", ask: "山路為什麼常常彎來彎去？", guesses: ["gentle", "snake", "shade"], right: "gentle", now: "這樣車子比較好爬！", why: "直直往上太斜了，路繞著山走，就不會那麼斜。" },
    { id: "brickwall", theme: "蓋東西", name: "蓋磚牆", level: 3, layout: "two", say: "蓋磚牆，磚塊怎麼排比較牢？", ask: "蓋磚牆，磚塊怎麼排比較牢？", guesses: ["cross", "line"], right: "cross", now: "一塊壓兩塊，比較牢！", why: "上面一塊壓住下面兩塊，牆就不容易裂開。" },
    { id: "ball101", theme: "蓋東西", name: "大樓裡的大金球", level: 3, layout: "three", say: "台北 101 裡的大金球，有什麼用？", ask: "101 的大金球，有什麼用？", guesses: ["sway", "play", "moon"], right: "sway", now: "讓大樓搖得小一點！", why: "這顆球叫阻尼器。風很大的時候，大樓會搖，它幫忙穩住。" },
    { id: "robotsocks", theme: "機器人", name: "先穿鞋再穿襪子", level: 3, layout: "two", say: "叫機器人先穿鞋，再穿襪子，會怎樣？", ask: "先穿鞋再穿襪子，會怎樣？", guesses: ["over", "under"], right: "over", now: "襪子套在鞋子外面！", why: "機器人照著說的做，先說什麼，就先做什麼。" },
    { id: "circuit", theme: "電", name: "小燈泡亮了", level: 3, layout: "tall", say: "哪一個小燈泡會亮？", ask: "哪一個小燈泡會亮？", guesses: ["loop", "cut", "none"], right: "loop", now: "電線接成一圈，亮了！", why: "電要走完一圈。中間斷掉，燈泡就不會亮。" },
    { id: "velcro", theme: "學大自然", name: "魔鬼氈", level: 3, layout: "three", say: "鞋子上的魔鬼氈，是看到什麼想出來的？", ask: "魔鬼氈是看什麼想出來的？", guesses: ["seed", "gum", "snail"], right: "seed", now: "是看到會勾人的種子！", why: "種子有小鉤子，會勾住狗毛。魔鬼氈也有小鉤子。" },
    { id: "kingfisher", theme: "學大自然", name: "像鳥嘴的快車", level: 3, layout: "three", say: "日本有一種快車，車頭學誰的嘴巴？", ask: "日本快車，車頭學誰的嘴巴？", guesses: ["king", "duck", "parrot"], right: "king", now: "是學翠鳥的嘴巴！", why: "翠鳥衝進水裡，水花很小。車頭學牠，過山洞更安靜。" },
    { id: "xylo", theme: "聲音", name: "敲鐵琴", level: 3, layout: "two", say: "敲鐵琴，長的短的，哪塊聲音比較高？", ask: "鐵琴哪一塊，聲音比較高？", guesses: ["short", "long"], right: "short", now: "短短的聲音比較高！", why: "短短的琴片抖得比較快，聲音就高高的。" },
    { id: "glasslow", theme: "聲音", name: "玻璃杯音樂", level: 3, layout: "tall", say: "輕輕敲一敲，哪杯聲音最低沉？", ask: "輕輕敲一敲，哪杯聲音最低沉？", guesses: ["full", "half", "empty"], right: "full", now: "水很多的聲音最低沉！", why: "水越多，杯子抖得越慢。敲玻璃杯，要和大人一起。" },
    { id: "fairrace", theme: "做實驗", name: "公平的比賽", level: 3, layout: "three", say: "想比哪輛車跑得遠，怎麼比才公平？", ask: "比車子跑多遠，怎樣才公平？", guesses: ["same", "push", "ahead"], right: "same", now: "從同一條線出發！", why: "只有車子不一樣，其他都一樣，才比得出來。" },
    { id: "suntest", theme: "做實驗", name: "花要不要太陽", level: 3, layout: "three", say: "想試花要不要太陽，兩盆怎麼放才知道？", ask: "花要不要太陽，怎麼放才知道？", guesses: ["one", "both", "none"], right: "one", now: "一盆曬，一盆不曬！", why: "兩盆都一樣澆水，過幾天比一比，就知道了。" },
    { id: "pepper", theme: "做實驗", name: "會跑的胡椒粉", level: 3, layout: "two", say: "胡椒粉浮在水上，滴洗碗精會怎樣？", ask: "滴洗碗精，胡椒粉會怎樣？", guesses: ["away", "still"], right: "away", now: "胡椒粉往旁邊跑！", why: "洗碗精讓水面往旁邊拉，胡椒粉就跟著跑。" },
  ];
  // What each card is called while it lights up, once the question is asked (TY, 2026-12-25: 「答案有點
  // 難選 把選項也搭配聲音，在講的時候框起來或是發光」). Short, about as long as each other, saying what the
  // picture shows and never which one is right: the ones of 哪一張是中午 do not say 中午.
  const SAYS = {
    melon: { melon: "西瓜浮起來", stone: "石頭浮起來", none: "兩個都沉下去" },
    orange: { float: "浮起來", sink: "沉下去" },
    clay: { long: "捏成長條", bowl: "捏成碗", balls: "捏成小球" },
    shiny: { clip: "迴紋針", coin: "硬幣", foil: "鋁箔紙" },
    rescue: { straw: "吸管", magnet: "磁鐵", sticker: "貼紙" },
    redred: { stick: "黏在一起", push: "互相推開" },
    side: { left: "左邊", right: "右邊" },
    noon: { morning: "影子在左邊", noon: "影子短短的", evening: "影子在右邊" },
    torch: { bigger: "變大", smaller: "變小", same: "一樣大" },
    bubble: { three: "三角形", four: "正方形", round: "圓形" },
    wind: { still: "旗子不動", flying: "旗子飄飄", storm: "大樹彎彎" },
    inside: { tomato: "番茄", carrot: "紅蘿蔔", cucumber: "小黃瓜" },
    first: { leaf: "綠綠的葉子", root: "白白的根", flower: "粉紅的花" },
    beans: { sun: "有太陽，有水", dark: "暗暗的，有水", dry: "有太陽，沒有水" },
    hooks: { dandelion: "蒲公英", bidens: "咸豐草", lotus: "蓮花" },
    butterfly: { eggs: "小小的蛋", caterpillar: "毛毛蟲", pupa: "綠綠的蛹", butterfly: "蝴蝶" },
    tadpole: { front: "前面的腳", back: "後面的腳", both: "一起長出來" },
    foot: { chicken: "小雞", duck: "鴨子", dog: "小狗" },
    puddles: { sun: "太陽下的水", tree: "大樹下的水" },
    towel: { open: "攤開的毛巾", wad: "捏成一團", same: "一樣快" },
    scarf: { scarf: "圍著圍巾", bare: "沒有圍巾" },
    green: { redyellow: "紅色加黃色", yellowblue: "黃色加藍色", redblue: "紅色加藍色" },
    phone: { tight: "線拉得直直的", loose: "線垂得彎彎的" },
    choco: { chocolate: "巧克力", stone: "石頭", marbles: "彈珠" },
    icecup: { dry: "乾乾的", drops: "有小水珠" },
    sugar: { sugar: "方糖", sand: "沙子", marbles: "彈珠" },
    dive: { wet: "紙濕掉了", dry: "紙沒有濕" },
    balloon: { fly: "飛出去", fall: "掉下來", pop: "破掉" },
    ramp: { ball: "皮球", block: "積木", book: "書本" },
    seesaw: { end: "坐在最旁邊", near: "坐靠近中間" },
    through: { glass: "玻璃", door: "木門", box: "紙箱" },
    moon: { same: "每天都一樣", change: "每天不一樣" },
    rainbow: { rainbow: "彩虹", snowflake: "雪花", stars: "星星" },
    thunder: { see: "看到閃電", hear: "聽到雷聲" },
    clouds: { white: "白白的雲", dark: "黑黑的雲" },
    legs: { ant: "螞蟻", ladybug: "瓢蟲", spider: "蜘蛛" },
    hide: { mantis: "螳螂", ladybug: "瓢蟲", bee: "蜜蜂" },
    night: { owl: "貓頭鷹", rooster: "大公雞", butterfly: "蝴蝶" },
    hatch: { dog: "小狗", turtle: "烏龜", rabbit: "兔子" },
    whale: { shark: "鯊魚", whale: "鯨魚", fish: "熱帶魚" },
    soil: { corn: "玉米", peanut: "花生", tomato: "番茄" },
    lean: { toward: "彎向窗戶", away: "彎向另一邊" },
    dye: { white: "白色", blue: "藍色", red: "紅色" },
    drum: { jump: "跳起來", still: "不會動" },
    nose: { nose: "用鼻子聞", ear: "用耳朵聽", eyes: "用眼睛看" },
    tooth: { grow: "長出新牙齒", gap: "一直空空的" },
    quake: { run: "趕快跑出去", table: "躲到桌子下", window: "站在窗戶邊" },
    hurt: { police: "警車，110", ambulance: "救護車，119" },
    light: { run: "快跑過去", wait: "在路邊等", mid: "站在馬路中間" },
    sign: { way: "藍色圓圓的", no: "紅色有斜線", care: "紅色三角形" },
    lost: { escalator: "跑上手扶梯", clerk: "找店員", stranger: "跟陌生人走" },
    rice: { plant: "稻子", husk: "稻穀", rice: "白米", bowl: "白飯" },
    notrice: { niangao: "年糕", bun: "饅頭", tangyuan: "湯圓" },
    tofu: { milk: "牛奶", bean: "黃豆", rice: "白米" },
    boats: { mooncake: "月餅", zongzi: "粽子", tangyuan: "湯圓" },
    year: { newyear: "過年拿紅包", dragon: "端午節划龍舟", moon: "中秋節吃月餅" },
    beast: { candy: "糖果", flower: "花朵", firecrackers: "鞭炮" },
    paper: { newspaper: "報紙", tissue: "髒衛生紙", box: "紙箱" },
    bags: { plastic: "塑膠袋", tote: "布袋", paper: "紙袋" },
    hot: { sun: "坐著曬太陽", play: "繼續踢球", shade: "躲到樹下" },
    mosquito: { leaf: "葉子上", pot: "花盆下的水", sand: "沙子裡" },
    smoke: { run: "跑進煙裡", shut: "把門關好", wardrobe: "躲進衣櫃" },
    stairs: { elevator: "坐電梯", stairs: "走樓梯" },
    carseat: { lap: "媽媽腿上", front: "司機旁邊", back: "安全座椅" },
    metro: { in: "外面的人先走", out: "裡面的人先走" },
    truck: { near: "靠近車子", far: "離遠一點" },
    peel: { recycle: "回收桶", food: "廚餘桶", trash: "垃圾桶" },
    garbage: { garbage: "垃圾車", ambulance: "救護車", fire: "消防車" },
    letter: { write: "寫信", post: "寄信", carrier: "郵差送信", granny: "阿嬤收到信" },
    cheese: { milk: "牛奶", corn: "玉米", egg: "雞蛋" },
    sheet: { tree: "大樹", sheep: "綿羊", sand: "沙子" },
    salt: { sea: "大海", cow: "乳牛", tree: "大樹" },
    guide: { pet: "摸摸牠", feed: "給牠吃東西", quiet: "安靜的看" },
    fullmoon: { full: "圓圓的", half: "一半的", thin: "彎彎的" },
    lantern: { tangyuan: "湯圓", zongzi: "粽子", mooncake: "月餅" },
    germs: { none: "什麼都沒有", germs: "好多小細菌" },
    typhoon: { leave: "放在陽台", inside: "搬進家裡", umbrella: "幫它撐傘" },
    map: { school: "學校", post: "郵局", library: "圖書館" },
    dropped: { sad: "難過", happy: "開心", sleepy: "想睡覺" },
    boom: { scared: "害怕", happy: "開心", hungry: "肚子餓" },
    blocks: { help: "陪弟弟再蓋", tv: "自己看電視", snack: "自己吃餅乾" },
    carry: { help: "幫忙拿", hug: "要阿嬤抱", run: "自己跑走" },
    nohug: { wave: "揮揮手", hug: "還是抱上去", pull: "拉著手不放" },
    likes: { rabbit: "兔子娃娃", dino: "恐龍玩具", car: "玩具車" },
    miss: { sit: "坐在旁邊陪", laugh: "笑同學愛哭", leave: "丟下同學走開" },
    ears: { loud: "太吵了", hungry: "肚子餓", thirsty: "口渴了" },
    tired: { read: "安靜看書", play: "叫媽媽起來玩", drum: "大聲敲鼓" },
    wait: { smile: "笑一笑，揮揮手", ask: "一直問一直問", pull: "硬拉同學過來" },
    splash: { happy: "開心", sad: "難過", angry: "生氣" },
    hand: { raise: "舉手", shout: "大聲叫", run: "跑來跑去" },
    line: { end: "排最後面", cut: "插到前面", climb: "從下面爬" },
    bell: { classroom: "教室", playground: "溜滑梯", home: "回家" },
    toilet: { tell: "和老師說，我想上廁所", hold: "一直忍住", run: "自己跑出去" },
    knee: { nurse: "保健室", library: "圖書館", swing: "盪鞦韆" },
    pencil: { ask: "和同學說，可以借我鉛筆嗎？", take: "自己拿同學的", play: "不寫了去玩" },
    broke: { tell: "和老師說，我不小心弄壞了", hide: "藏到地毯下", blame: "說是同學弄的" },
    sweep: { sweep: "掃地", ball: "玩球", sword: "拿來當劍玩" },
    lunch: { wash: "洗手", ball: "玩球", eat: "馬上吃" },
    found: { give: "交給老師", keep: "拿回家自己用", trash: "丟進垃圾桶" },
    shoes: { sneakers: "運動鞋", sandals: "涼鞋", boots: "雨鞋" },
    choose: { rps: "猜拳", mine: "都聽我的", grab: "用搶的" },
    join: { ask: "和同學說，我可以一起玩嗎？", grab: "把球搶走", shout: "對同學大叫" },
    borrow: { ask: "和同學說，可以借我玩嗎？", grab: "用搶的", hide: "偷偷拿走" },
    bump: { sorry: "和同學說，對不起，你還好嗎？", run: "趕快跑掉", play: "繼續玩球" },
    thanks: { thank: "謝謝你幫我", push: "推開同學", turn: "轉頭不理" },
    turns: { turns: "和同學說，你先玩，等一下換我", tug: "一直搶", hide: "把車藏起來" },
    ouch: { say: "和同學說，你撞到我了，我會痛", push: "推回去", yell: "罵同學" },
    lose: { breathe: "深呼吸", flip: "把棋盤翻倒", snatch: "搶走獎盃" },
    alone: { invite: "要不要一起玩？", steal: "搶走同學的球", laugh: "偷偷笑同學" },
    nope: { other: "先找別人玩", beg: "硬拉同學來玩", grab: "把書搶走" },
    apart: { draw: "自己去畫畫", shout: "對同學大叫", hide: "把球藏起來" },
    teased: { tell: "和他說，我不喜歡，請你不要這樣子", push: "推同學", yell: "罵回去" },
    stop: { stop: "請不要拉我", pull: "拉回去", yell: "罵同學" },
    // the second half of 自然
    pouch: { kangaroo: "袋鼠", elephant: "大象", giraffe: "長頸鹿" },
    snail: { snail: "蝸牛", worm: "蚯蚓", caterpillar: "毛毛蟲" },
    web: { spider: "蜘蛛", ant: "螞蟻", butterfly: "蝴蝶" },
    hang: { bat: "蝙蝠", dog: "小狗", hen: "母雞" },
    nofly: { penguin: "企鵝", sparrow: "麻雀", eagle: "老鷹" },
    glow: { firefly: "螢火蟲", bee: "蜜蜂", ladybug: "瓢蟲" },
    bigegg: { ostrich: "鴕鳥", hen: "母雞", duck: "鴨子" },
    mimosa: { fold: "合起來", bigger: "變更大", red: "變紅色" },
    holes: { lotus: "蓮藕", carrot: "紅蘿蔔", potato: "馬鈴薯" },
    sunflower: { seed: "種子", sprout: "小芽", tall: "長高了", flower: "開花了" },
    chick: { egg: "雞蛋", crack: "蛋殼裂開", chick: "小雞", rooster: "大公雞" },
    rain: { cloud: "雲", sun: "太陽", moon: "月亮" },
    feather: { ball: "皮球", feather: "羽毛" },
    lens: { bigger: "變大", smaller: "變小", gone: "不見了" },
    pink: { pink: "粉紅色", green: "綠色", black: "黑色" },
    sail: { wind: "風", moon: "月亮", rain: "下雨" },
    hermit: { big: "換大的殼", small: "換小的殼", none: "不要殼了" },
    silkworm: { mulberry: "桑葉", grass: "青草", carrot: "紅蘿蔔" },
    noteeth: { hen: "母雞", shark: "鯊魚", crocodile: "鱷魚" },
    sprouts: { mung: "綠豆", rice: "白米", melon: "西瓜" },
    biggest: { sun: "太陽", earth: "地球", moon: "月亮" },
    thermo: { hot: "變熱", cold: "變冷" },
    pulse: { fast: "變快", slow: "變慢", same: "都一樣" },
    bones: { bone: "骨頭", blood: "血", heart: "心臟" },
    spoon: { iron: "鐵湯匙", wood: "木湯匙", plastic: "塑膠湯匙" },
    shirt: { black: "黑色的", white: "白色的" },
    bent: { broken: "好像斷掉了", star: "變成星星", red: "變成紅色" },
    oil: { up: "浮在上面", down: "沉到下面" },
    floor: { floor: "地板上", grass: "草地上", sand: "沙地上" },
    cart: { cart: "用推車推", carry: "自己抱著走", drag: "在地上拖" },
    bagair: { air: "空氣", water: "水", sand: "沙子" },
    cactus: { guard: "保護自己", hear: "聽聲音", smell: "聞味道" },
    gills: { gills: "魚鰓", tail: "尾巴", scales: "鱗片" },
    camel: { fat: "油油的脂肪", water: "好多水", sand: "好多沙子" },
    ants: { smell: "地上的味道", shadow: "自己的影子", cloud: "天上的雲" },
    seahorse: { dad: "海馬爸爸", mom: "海馬媽媽" },
    snake: { smell: "聞味道", funny: "扮鬼臉", drink: "喝水" },
    mushroom: { shiitake: "香菇", grass: "小草", sunflower: "向日葵" },
    daystar: { bright: "天空太亮了", home: "星星回家了", off: "星星關燈了" },
    spin: { earth: "地球在轉", off: "太陽關燈了", cloud: "雲遮住太陽" },
    moonlight: { sun: "太陽", lamp: "路燈", cloud: "雲" },
    bowtop: { red: "紅色", purple: "紫色", green: "綠色" },
    pupil: { small: "變小", big: "變大" },
    steam: { drops: "好多小水珠", smoke: "燒焦的煙", flour: "白白的麵粉" },
    icegrow: { big: "變大一點", small: "變小一點" },
    saltegg: { float: "浮起來", sink: "沉下去" },
    ends: { ends: "最旁邊兩頭", middle: "正中間" },
    pebble: { water: "水沖圓的", hand: "有人捏圓的", sun: "太陽曬圓的" },
    sweat: { cool: "變涼一點", hot: "變更熱" },
    // 宇宙
    rocketride: { rocket: "火箭", bus: "公車", boat: "快艇" },
    ourearth: { earth: "地球", mars: "火星", saturn: "土星" },
    ring: { saturn: "土星", earth: "地球", mars: "火星" },
    redmars: { mars: "火星", earth: "地球", moon: "月亮" },
    nosun: { sun: "太陽", moon: "月亮", stars: "星星" },
    scope: { telescope: "望遠鏡", lens: "放大鏡", torch: "手電筒" },
    floating: { float: "飄在空中", fall: "掉到地上" },
    spacebed: { tie: "睡袋綁牆上", quilt: "蓋好被子", hug: "抱著枕頭" },
    sunstar: { star: "一顆星星", lamp: "一盞大燈", balloon: "一顆氣球" },
    moonround: { earth: "地球", mars: "火星", saturn: "土星" },
    bluesea: { sea: "大海", sand: "沙漠", trees: "森林" },
    suit: { noair: "外面沒有空氣", rain: "外面會下雨", dance: "要去跳舞" },
    yearlong: { year: "一年", month: "一個月", day: "一天" },
    moonjump: { moon: "月亮上", earth: "地球上" },
    meteor: { rock: "小石頭在燒", star: "星星掉下來", fire: "有人放煙火" },
    jupiter: { jupiter: "木星", earth: "地球", mars: "火星" },
    footprint: { nowind: "沒有風吹", redraw: "每天重新畫", glue: "用膠水黏" },
    crater: { rock: "石頭撞的", rabbit: "兔子挖的", rain: "雨滴打的" },
    // 宇宙，再加 22 題 (TY, 2026-12-25: 「宇宙再找更多題」)
    earthball: { ball: "圓圓的球", box: "方方的盒子", plate: "扁扁的盤子" },
    firedown: { down: "往下噴", up: "往上噴" },
    station: { orbit: "繞著地球飛", sea: "沉在大海裡", hill: "蓋在高山上" },
    mooned: { moon: "月亮", sun: "太陽", saturn: "土星" },
    dipper: { spoon: "大湯匙", scissors: "大剪刀", umbrella: "大雨傘" },
    parachute: { chute: "降落傘", umbrella: "小雨傘", fan: "電風扇" },
    waterball: { ball: "圓圓的水球", cube: "方方的水塊", rope: "長長的水繩" },
    hairwash: { wipe: "抹一抹再擦乾", shower: "用蓮蓬頭沖水", tub: "跳進浴缸裡泡" },
    workout: { strong: "手腳才有力氣", hair: "頭髮才會變多", shirt: "衣服才會變大" },
    comet: { tail: "長長的尾巴", wings: "大大的翅膀", ears: "兔子的耳朵" },
    rover: { rover: "探測車", taxi: "計程車", kid: "小朋友" },
    twsat: { photo: "拍地球照片", water: "幫地球澆水", play: "和小鳥玩耍" },
    milkyway: { stars: "好多好多星星", milk: "倒出來的牛奶", river: "彎彎的小河流" },
    satstorm: { sat: "人造衛星看到", bird: "小鳥飛來說", thunder: "聽到打雷聲" },
    sunhide: { moon: "月亮", mars: "火星", ship: "太空船" },
    moonhide: { earth: "地球", mars: "火星", ship: "太空船" },
    silence: { no: "聽不到", yes: "聽得到" },
    hottest: { venus: "金星", mercury: "水星", neptune: "海王星" },
    bluestar: { blue: "藍色星星", red: "紅色星星" },
    redspot: { storm: "好大的風暴", apple: "好大的蘋果", sea: "紅色的大海" },
    sunrises: { many: "十六次", one: "一次", two: "兩次" },
    moonsky: { black: "黑黑的", blue: "藍藍的", pink: "粉紅的" },
    // 社會，再加 40 題 (TY, 2026-12-25: 「先加探險家」)
    haircut: { barber: "理髮師", chef: "廚師", driver: "公車司機" },
    borrowbook: { library: "圖書館", post: "郵局", park: "公園" },
    cough: { hand: "用手摀住嘴巴", friend: "對著同學咳", food: "對著飯菜咳" },
    bedbrush: { brush: "先刷牙", sleep: "直接睡", candy: "再吃一顆" },
    bikehat: { helmet: "安全帽", straw: "草帽", cap: "棒球帽" },
    couplet: { couplets: "春聯", calendar: "月曆", test: "考卷" },
    socket: { leave: "不要碰", finger: "用手指戳", stick: "用筷子戳" },
    crosswalk: { zebra: "走斑馬線", cars: "鑽過車子中間", run: "直接跑過去" },
    tapoff: { off: "關起來", on: "一直開" },
    honey: { bee: "蜜蜂", butterfly: "蝴蝶", ladybug: "瓢蟲" },
    raincoat: { yellow: "黃色雨衣", black: "黑色雨衣", gray: "深灰色雨衣" },
    ballroad: { adult: "請大人幫忙", run: "衝出去拿", bike: "騎車去追" },
    giveseat: { seat: "請阿嬤坐", sleep: "假裝睡覺", bag: "用書包占位子" },
    escalator: { hold: "站好，握扶手", run: "往上跑", sit: "坐在上面" },
    wheelramp: { ramp: "走斜坡", stairs: "走樓梯" },
    handwash: { wet: "把手弄濕", soap: "搓肥皂", rinse: "沖掉泡泡", dry: "把手擦乾" },
    payfirst: { pay: "先付錢", eat: "打開來吃", hide: "放進口袋" },
    knock: { knock: "敲敲門", burst: "衝進去", kick: "用腳踢門" },
    pill: { adult: "請大人收好", eat: "吃吃看", share: "分給同學" },
    sweater: { sheep: "綿羊", pig: "小豬", dog: "小狗" },
    cardoor: { look: "看後面有沒有車", push: "用力推開車門", jump: "馬上跳下車" },
    battery: { recycle: "拿去回收", trash: "丟垃圾桶", toilet: "丟進馬桶" },
    bottleshirt: { shirt: "衣服", bread: "麵包", wood: "木頭" },
    cocoa: { cocoa: "可可的種子", bean: "黑豆", sesame: "黑芝麻" },
    receipt: { lottery: "對獎", bus: "當車票", money: "當錢用" },
    braille: { braille: "用手摸的字", dust: "沾到的灰塵", flower: "漂亮的花紋" },
    tactile: { blind: "看不到的人", racer: "賽跑的人", painter: "畫畫的人" },
    signtalk: { sign: "比手語", radio: "聽收音機", whisper: "說悄悄話" },
    mold: { throw: "整個丟掉", pick: "拿掉毛再吃", wash: "洗一洗再吃" },
    puppy: { mom: "跑去找媽媽", follow: "跟著走", car: "坐上車" },
    harvest: { dance: "牽手唱歌跳舞", couplets: "貼春聯", lantern: "提燈籠" },
    tomb: { sweep: "掃墓", moon: "賞月", boat: "划龍舟" },
    vegtrip: { farm: "農夫種菜", truck: "卡車載菜", market: "市場賣菜", table: "端上餐桌" },
    quakestreet: { open: "空空的地方", wall: "牆壁旁邊", sign: "招牌下面" },
    blackout: { torch: "手電筒", candle: "蠟燭", match: "火柴" },
    onfire: { roll: "躺下來滾一滾", run: "趕快跑", blow: "用嘴巴吹" },
    drown: { shout: "大聲叫大人", jump: "跳下去救", leave: "假裝沒看到" },
    atm: { saved: "存在銀行的錢", gift: "機器送的錢", print: "機器畫的錢" },
    tapwater: { river: "河流和水庫", fridge: "冰箱裡面", tap: "自己變出來" },
    burn: { water: "沖冷水", paste: "塗牙膏", wrap: "包起來" },
    // STEAM，40 題 (TY, 2026-12-25: 「探險家也再找題目 可以往steam想」)
    bottlebase: { wide: "下面寬寬的", slim: "細細高高的", point: "下面尖尖的" },
    wheelshape: { round: "圓形", square: "正方形", tri: "三角形" },
    tentroof: { plastic: "塑膠布", tissue: "衛生紙", net: "網子" },
    dimtorch: { power: "電池的電", water: "瓶子裡的水", air: "輪胎的氣" },
    vacuumbot: { turn: "轉彎再走", climb: "爬到牆上", push: "把牆推倒" },
    hammer: { hammer: "鐵鎚", scissors: "剪刀", brush: "牙刷" },
    crane: { crane: "起重機", bike: "腳踏車", slide: "溜滑梯" },
    orangemix: { orange: "橘色", purple: "紫色", blue: "藍色" },
    handshadow: { lamp: "檯燈", tap: "水龍頭", radio: "收音機" },
    shaker: { beans: "豆子", cotton: "棉花", feather: "羽毛" },
    mysterywater: { ask: "先問大人", drink: "喝一口", pour: "倒在手上" },
    triframe: { tri: "三角形", square: "正方形", five: "五邊形" },
    foldbridge: { fold: "摺成波浪", flat: "平平的放" },
    flagup: { up: "往上升", down: "往下掉" },
    rubberprop: { spin: "轉得好快", still: "都不會動" },
    bigchute: { big: "大大的", small: "小小的", hole: "破了大洞的" },
    wrapglass: { bubble: "泡泡紙", paper: "一張色紙", bag: "塑膠袋" },
    robotplant: { dig: "挖一個洞", seed: "放進種子", cover: "把土蓋好", water: "土蓋好再澆水" },
    autodoor: { sensor: "感應器看到人", wind: "風把門吹開", tummy: "聽到肚子叫" },
    barcode: { code: "一條一條的線", pic: "可愛的小熊", color: "盒子的顏色" },
    solar: { power: "可以用的電", water: "冰冰的冰塊", candy: "甜甜的糖" },
    windpower: { power: "用來發電", fish: "幫魚吹涼", bird: "給小鳥坐" },
    waxstar: { show: "星星出現了", gone: "星星不見了" },
    flipbook: { move: "看起來在飛", still: "看起來不動" },
    beanruler: { ruler: "一把尺", scale: "體重計", thermo: "溫度計" },
    wrongguess: { again: "想想再試一次", angry: "生氣不玩了", lie: "假裝猜對了" },
    fizz: { bubble: "冒出泡泡", ice: "結成冰塊", stone: "變成石頭" },
    lever: { far: "離石頭最遠", mid: "木棒中間", near: "石頭旁邊" },
    hillroad: { gentle: "車子比較好爬", snake: "給蛇走的", shade: "躲開太陽" },
    brickwall: { cross: "一塊壓兩塊", line: "一塊壓一塊" },
    ball101: { sway: "讓大樓少搖", play: "給大家拍球", moon: "晚上當月亮" },
    robotsocks: { over: "襪子在外面", under: "襪子在裡面" },
    circuit: { loop: "電線接一圈", cut: "電線斷掉了", none: "沒有電池" },
    velcro: { seed: "會勾人的種子", gum: "黏黏的糖", snail: "蝸牛的腳" },
    kingfisher: { king: "翠鳥", duck: "鴨子", parrot: "鸚鵡" },
    xylo: { short: "短短的", long: "長長的" },
    glasslow: { full: "水很多", half: "水一半", empty: "沒有水" },
    fairrace: { same: "同一條線出發", push: "一輛用力推", ahead: "一輛排前面" },
    suntest: { one: "只曬一盆", both: "兩盆都曬", none: "兩盆都不曬" },
    pepper: { away: "往旁邊跑", still: "都不會動" },
  };
  parts.forEach((part) => {
    QUESTIONS.push(...part.QUESTIONS);
    Object.assign(SAYS, part.SAYS);
  });
  // The number on the card is said first: 「一，」「深呼吸。」 (TY: 「並加上1 2 3」). Two recordings, since the
  // cards lie in another order each time.
  const NUMBERS = ["一，", "二，", "三，"];
  // A card that asks (可以借我鉛筆嗎？) has its own mark.
  const sayCard = (id, name) => (/[？！]$/.test(SAYS[id][name]) ? SAYS[id][name] : `${SAYS[id][name]}。`);
  const KEYS = QUESTIONS.map((row) => row.id);
  const ROWS = new Map(QUESTIONS.map((row) => [row.id, row]));
  const byId = (id) => ROWS.get(id) || null;

  // A round is five questions. slots: the levels they come from.
  // 簡單: two pictures to pick from. 中等 and 困難: all of them.
  // few, mixed: with fewer new 中等 and 困難 questions than that left, the levels come from mixed (slotsFor).
  const LEVELS = [
    { id: 1, name: "簡單", slots: [1, 1, 1, 2, 2], guesses: 2, given: 1 },
    { id: 2, name: "中等", slots: [1, 2, 2, 2, 3], guesses: 3, given: 1, few: 100, mixed: [1, 1, 2, 2, 3] },
    { id: 3, name: "困難", slots: [2, 2, 3, 3, 3], guesses: 3, given: 0, few: 100, mixed: [1, 1, 2, 3, 3] },
  ];
  const ROUND = 5;
  function levelOf(id) {
    return LEVELS.find((level) => level.id === Number(id)) || LEVELS[0];
  }

  const LINES = {
    guessed: "你答對了！",
    done: "你好棒，探險完成了！",
  };
  function lines(rows) {
    const out = rows ? [] : Object.values(LINES).concat(NUMBERS);
    (rows || QUESTIONS).forEach((row) => {
      out.push(row.say, row.now, row.why, ...(row.guesses || row.order).map((name) => sayCard(row.id, name)));
      if (row.turn) out.push(row.turn.say);
      if (row.ends) out.push(...Object.values(row.ends));
      if (row.ways) out.push(...row.ways.map((way) => way.say), ...row.ways.map((way) => way.why), ...Object.values(row.nows));
    });
    return Array.from(new Set(out));
  }

  // A sound is keyed "sound:<name>" in audio/manifest.json, so it plays like any line (scripts/inventory.js).
  const SOUND = "sound:";
  const soundOf = (row) => (row.sound ? SOUND + row.sound : "");
  const soundClips = () => QUESTIONS.filter((row) => row.sound).map((row) => ({ text: soundOf(row), src: `audio/sounds/${row.sound}.mp3` }));

  const CREDIT = parts.map((part) => part.CREDIT).filter(Boolean).join("；");

  const listOf = (value) => (Array.isArray(value) ? value : []);

  function shuffle(list, rand) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rand() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  // The themes of 自然. There are more of them than of 社會, so a round takes at most three of its five
  // from the same side as long as another has one that was not just asked: 自然 does not crowd out
  // 社會, 心情, 上學 and 朋友.
  const NATURE = new Set(["浮沉", "磁鐵", "影子", "泡泡", "風", "種子", "小動物", "水", "冷和熱", "顏色", "聲音", "空氣", "滾和滑", "翹翹板", "光", "月亮", "天氣", "大海", "植物", "身體", "動物", "力氣", "天空", "石頭", "宇宙"].concat(...parts.map((part) => part.NATURE)));
  const isNature = (id) => NATURE.has(byId(id).theme);
  // 動手做 (building, tools, machines, electricity, trying things out) is a side of its own (TY, 2026-12-25:
  // 「可以往steam想」), at most two of a round, so it mixes with the other two instead of taking over.
  const STEAM = new Set(["蓋東西", "工具", "材料", "電", "機器人", "機器", "做實驗", "畫畫", "學大自然"].concat(...parts.map((part) => part.STEAM)));
  const isSteam = (id) => STEAM.has(byId(id).theme);
  const sideOf = (id) => (isNature(id) ? "nature" : isSteam(id) ? "steam" : "society");
  const SIDE_MOST = { nature: 3, society: 3, steam: 2 };
  // Of those at most three about space (TY, 2026-12-25: 「改成最多 3 題」; it was two).
  const isSpace = (id) => ["宇宙", "天空", "月亮"].includes(byId(id).theme);
  const SPACE_MOST = 3;

  // TY, 2026-12-29, 「好」 to: each round four new questions and one the child missed before, so there is a
  // second chance to learn it. Missed: guessed at some time and never yet right (met without known), so it
  // needs no list of its own and a family's phones agree on it. One right guess takes it off.
  //   - Only after BACK_AFTER other questions, four whole rounds: not while the answer is still in the ear.
  //     One missed again waits as long again.
  //   - Then the one missed last comes first. A child misses more than one a round, so in a line where the
  //     oldest goes first each would wait longer and longer, for days. The ones that never got their turn
  //     come when nothing new is left.
  //   - From the levels of this round, in the place of a new one of the same level: no harder than before.
  // Nothing on the screen or in the words says that it was missed. It counts for 自動 like the others:
  // a round scored on four would hardly ever go up a level.
  const BACK_AFTER = 20;
  function missedBefore(slots, state, order) {
    const known = new Set(listOf(state.known));
    // Without a record of what was right, nobody can say what was missed.
    if (!Array.isArray(state.known)) return "";
    const missed = new Set(listOf(state.met).filter((id) => !known.has(id) && byId(id) && slots.includes(byId(id).level)));
    const resting = new Set(played.latest(KEYS, state.times, BACK_AFTER));
    return order.filter((id) => missed.has(id) && !resting.has(id))
      .reduce((last, id) => (last && played.when(state.times, last) >= played.when(state.times, id) ? last : id), "");
  }

  // TY, 2027-01-01, 「好，混進簡單題」: a child who plays a lot at 中等 or 困難 runs out of them with 簡單 hardly
  // touched. So when fewer than `few` new 中等 and 困難 ones are left, two of the five are 簡單 ones the child
  // has never met. That makes the last hard ones last about twice as long; after them every new one is 簡單.
  // Nothing changes while there are plenty, nor when no new 簡單 one is left.
  // state.fixed: a parent picked the level. 困難 promises harder questions (家長角落 → 題目難度: 「題目較難」), so
  // then it stays as it was; 中等 promises three pictures, which the 簡單 ones have there too.
  function slotsFor(level, state, met) {
    const fresh = QUESTIONS.filter((row) => !met.has(row.id));
    const easy = fresh.filter((row) => row.level === 1).length;
    const mix = level.mixed && !(state.fixed && level.id === 3) && easy > 0 && fresh.length - easy < level.few;
    return { mix: Boolean(mix), slots: (mix ? level.mixed : level.slots).slice() };
  }

  // 寵物救援隊 (js/explore-parts/rescue.js) is a game among the questions, so its scenes come at their own pace:
  // never two in a round. While the child has scenes of this level to meet, every second round has a new one;
  // after that about every fourth round has the one seen longest ago, once there were `again` other questions.
  // gap, later, again: how many questions lie between (five are a round).
  const RESCUE = { theme: "救援隊", gap: 5, later: 15, again: 100 };
  const isRescue = (id) => byId(id).theme === RESCUE.theme;
  function rescueTurn(slots, state, met, order) {
    const asked = (count) => played.latest(KEYS, state.times, count);
    if (asked(RESCUE.gap).some(isRescue)) return "";
    const mine = order.filter((id) => isRescue(id) && slots.includes(byId(id).level));
    const fresh = mine.filter((id) => !met.has(id));
    if (fresh.length) return fresh.reduce((least, id) => (byId(id).level < byId(least).level ? id : least));
    if (asked(RESCUE.later).some(isRescue)) return "";
    // One that was missed comes back by itself (missedBefore).
    const late = new Set(asked(RESCUE.again).concat(Array.isArray(state.known) ? mine.filter((id) => !state.known.includes(id)) : []));
    return mine.filter((id) => !late.has(id)).reduce((first, id) => (first && played.when(state.times, first) <= played.when(state.times, id) ? first : id), "");
  }

  // Which questions: ones never seen first, from the slot's own level and then from the levels
  // next to it, so nothing comes back while there is something new near the child's level. After
  // that the ones asked longest ago (js/played.js). A theme comes twice only when it has to.
  // One of the five is a question the child missed before (missedBefore), if there is one.
  function pickQuestions(level, state, rand) {
    const met = new Set(listOf(state.met));
    const order = played.order(KEYS, state.times, rand);
    const wait = played.held(KEYS, state.times);
    const { mix, slots } = slotsFor(level, state, met);
    const back = missedBefore(slots, state, order);
    if (back) slots.splice(slots.indexOf(byId(back).level), 1);
    const game = back && isRescue(back) ? "" : rescueTurn(slots, state, met, order);
    const place = game ? slots.indexOf(byId(game).level) : -1;
    if (game) slots.splice(place, 1);
    const picked = [game, back].filter(Boolean);
    const set = picked.length;
    slots.forEach((want) => {
      const themes = picked.map((id) => byId(id).theme);
      const sides = picked.map(sideOf);
      const space = picked.filter(isSpace).length;
      const cost = (id) => {
        const row = byId(id);
        const far = Math.abs(row.level - want);
        const side = sideOf(id);
        // Too many of one side, or the last place while 自然 or 社會 has none yet.
        const full = sides.filter((one) => one === side).length >= SIDE_MOST[side]
          || (picked.length === ROUND - 1 && ["nature", "society"].some((one) => one !== side && !sides.includes(one)));
        // While 簡單 is mixed in, a new one is better than one seen before, however far its level.
        const apart = far < 2 ? far * 2 : mix && !met.has(id) ? 3 : 40;
        return apart + (met.has(id) ? 5 : 0) + (wait.has(id) ? 10 : 0) + (themes.includes(row.theme) ? 1 : 0) + (full ? 12 : 0) + (isSpace(id) && space >= SPACE_MOST ? 12 : 0);
      };
      let best = null;
      let least = Infinity;
      order.forEach((id) => {
        const c = picked.includes(id) || isRescue(id) ? Infinity : cost(id);
        if (c < least) [best, least] = [id, c];
      });
      picked.push(best);
    });
    const out = picked.slice(set);
    // 寵物救援隊 comes at the place of its level: first in the round for a child who never played it.
    if (game) out.splice(place, 0, game);
    // The missed one is asked anywhere in the round.
    if (back) out.splice(Math.floor(rand() * ROUND), 0, back);
    // The 簡單 ones lie among the others, not all in front.
    return mix ? shuffle(out, rand) : out;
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
    return { id, theme: row.theme, ...told, layout: row.layout, say, ask, sound: soundOf(row), ends: row.ends, cards: row.fixed ? cards : shuffle(cards, rand), right, flip, places };
  }

  // state: { met, known, times (played.times), fixed (the level was picked by a parent) }
  // light: a 簡單 question beyond those the level always has. It does not count for 自動 (roundScore).
  function makeRound(levelId, state, rng) {
    const rand = typeof rng === "function" ? rng : Math.random;
    const level = levelOf(levelId);
    let own = level.slots.filter((slot) => slot === 1).length;
    const steps = pickQuestions(level, state || {}, rand).map((id) => {
      const step = makeStep(id, level, rand);
      if (byId(id).level === 1) {
        own -= 1;
        if (own < 0) step.light = true;
      }
      return step;
    });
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

  // The question and then every card as it lies on the screen, from the first to the last. Each part
  // is one recording; card: the one that is lit while it plays. 排排看 has its numbers on the places,
  // so there the cards still waiting (left) are said without one.
  function askParts(step, left) {
    const parts = [{ text: step.say }];
    if (step.sound) parts.push({ text: step.sound, sound: true });
    (left || step.cards).forEach((name, index) => {
      if (!step.order) parts.push({ text: NUMBERS[index], card: name });
      parts.push({ text: sayCard(step.id, name), card: name });
    });
    return parts;
  }

  // What is said with the reveal: what happened, and why. Then the sound once more, now that the child
  // knows whose it is.
  function revealLines(step, own) {
    return [step.now].concat(own ? LINES.guessed : [], step.why, step.sound || []);
  }
  const isRight = (step, guess) => (Array.isArray(guess) ? guess.join() : String(guess)) === step.right;

  // Three stars for a finished round: guessing is the point, so they do not go by right answers.
  // The level does, the same rule as 學英文: two rounds in a row with 80% or more right guesses
  // move up a level, a round under 40% moves down.
  // 簡單 ones mixed into a harder level (light) are left out, so they move nobody up. What is left of such a
  // round is too little to go by: its answers are kept (more) and the next round's are added, until there are
  // five as in any round.
  const AUTO_UP = 0.8;
  const AUTO_DOWN = 0.4;
  const AUTO_KEEP = 10;
  function scoreOf(own, level, part) {
    return { level, right: own.filter(Boolean).length, total: own.length, ...(part && own.length < ROUND ? { more: own } : {}) };
  }
  function roundScore(log, levelId) {
    const rows = listOf(log);
    const own = rows.filter((row) => !row.light).map((row) => Boolean(row.own));
    return scoreOf(own, levelOf(levelId).id, own.length < rows.length);
  }
  function nextAutoLevel(current, rounds) {
    const level = levelOf(current).id;
    const list = listOf(rounds);
    const rate = (row) => (row && row.total ? row.right / row.total : 0);
    const latest = list[list.length - 1];
    if (latest && latest.more) return level;
    if (latest && latest.level === level && level > 1 && rate(latest) < AUTO_DOWN) return level - 1;
    const lastTwo = list.slice(-2);
    if (level < 3 && lastTwo.length === 2 && lastTwo.every((row) => row.level === level && rate(row) >= AUTO_UP)) return level + 1;
    return level;
  }
  function addRound(rounds, score) {
    const list = listOf(rounds).slice();
    const open = list[list.length - 1];
    // Not enough to go by, and now there is a whole round, or another level: it is dropped.
    const more = open && open.more ? listOf(list.pop().more) : [];
    const next = score.more && more.length && open.level === score.level ? scoreOf(more.concat(score.more).slice(0, ROUND), score.level, true) : score;
    return list.concat([next]).slice(-AUTO_KEEP);
  }

  return { PARTS: ["dino", "sea", "listen", "body", "ride", "grow", "wild", "feel", "daily", "roam", "rescue"], QUESTIONS, SAYS, isNature, isSteam, isSpace, NUMBERS, KEYS, LEVELS, ROUND, BACK_AFTER, LINES, byId, levelOf, lines, soundOf, soundClips, CREDIT, makeRound, makeStep, sizeOf, askParts, revealLines, isRight, roundScore, nextAutoLevel, addRound, RESCUE, isRescue };
});
