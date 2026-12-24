(function (root, factory) {
  const api = factory(typeof require === "function" ? require("./played.js") : root.BOBO.played);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.explore = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (played) {
  // 小小探險家: 自然 and 社會 for a child about to start school (TY, 2026-12-24: 「還是要往 社會 和 自然
  // 想」「先做自然」「可以開發」). The themes are the ones of the 生活課程 of 小一 and 小二; the questions
  // are our own, and each answer was checked with a source (TY's list of 39 questions).
  //
  // The child guesses first, by tapping a picture, and then every guess plays the same reveal: a
  // small animation, what happened (now) and why. Nothing ever says a guess was wrong. A right
  // guess gets 「你猜對了！」 and a coin.
  //
  // The pictures are in js/explore-art.js: the scene, one for each guess, and the reveal.
  //   level    1 簡單, 2 中等, 3 困難
  //   say      what HsiaoChen asks; ask: the short question on the screen
  //   guesses  the pictures to pick from; right: the one that happens
  //   layout   how the cards lie: three beside each other under the scene (three), two under the
  //            scene (two), tall cards without a scene (tall), wide ones under each other (rows)
  //   order    the pictures are put in order instead
  //   all      the question counts its pictures, so 簡單 leaves none out
  //   fixed    the cards stay in this order (左 and 右)
  //   turn     the scene can be mirrored: what is asked then
  const QUESTIONS = [
    { id: "melon", theme: "浮沉", name: "西瓜和石頭", level: 1, layout: "three", say: "大西瓜和小石頭丟進水裡，誰會浮起來？", ask: "誰會浮起來？", guesses: ["melon", "stone", "none"], right: "melon", now: "西瓜浮起來了！", why: "大的不一定會沉，小的不一定會浮。" },
    { id: "orange", theme: "浮沉", name: "剝皮的柳丁", level: 2, layout: "two", say: "柳丁穿著皮會浮。把皮剝掉，再放進水裡，會怎麼樣？", ask: "把皮剝掉，會怎麼樣？", guesses: ["float", "sink"], right: "sink", now: "沒有皮的柳丁沉下去了！", why: "柳丁皮裡面有好多小空氣，像穿了救生衣。" },
    { id: "clay", theme: "浮沉", name: "黏土船", level: 3, layout: "three", say: "黏土球沉下去了。同一塊黏土，要怎麼捏才會浮起來？", ask: "怎麼捏才會浮起來？", guesses: ["long", "bowl", "balls"], right: "bowl", now: "捏成碗就浮起來了！", why: "碗中間空空的，可以推開好多水，水就把它托起來。" },
    { id: "shiny", theme: "磁鐵", name: "磁鐵吸誰", level: 2, layout: "three", all: true, say: "這三個都亮亮的。磁鐵會吸住誰？", ask: "磁鐵會吸住誰？", guesses: ["clip", "coin", "foil"], right: "clip", now: "吸住迴紋針了！", why: "迴紋針是鐵做的。亮亮的不一定是鐵。" },
    { id: "rescue", theme: "磁鐵", name: "水裡的迴紋針", level: 3, layout: "three", say: "迴紋針掉進裝水的杯子裡，手不能碰到水。用誰可以把它拿出來？", ask: "用誰可以拿出來？", guesses: ["straw", "magnet", "sticker"], right: "magnet", now: "磁鐵把它帶上來了！", why: "磁鐵貼在杯子外面往上拉，隔著杯子和水也吸得到。" },
    { id: "redred", theme: "磁鐵", name: "紅色對紅色", level: 2, layout: "two", say: "兩塊磁鐵，紅色的頭對紅色的頭，會怎麼樣？", ask: "紅色對紅色，會怎麼樣？", guesses: ["stick", "push"], right: "push", now: "它們互相推開了！", why: "一樣的頭會推開，不一樣的頭才會黏在一起。" },
    { id: "side", theme: "影子", name: "影子在哪邊", level: 1, layout: "two", fixed: true, say: "太陽在左邊，小朋友的影子會在哪一邊？", ask: "影子會在哪一邊？", guesses: ["left", "right"], right: "right", now: "影子在這裡！", why: "太陽在這一邊，影子就跑到另外一邊。", turn: { say: "太陽在右邊，小朋友的影子會在哪一邊？", right: "left" } },
    { id: "noon", theme: "影子", name: "中午的影子", level: 2, layout: "rows", all: true, say: "這三張是同一棵樹。哪一張是中午？", ask: "哪一張是中午？", guesses: ["morning", "noon", "evening"], right: "noon", now: "影子短短的，就是中午！", why: "中午太陽爬得最高，影子就變得最短。" },
    { id: "torch", theme: "影子", name: "小熊的影子", level: 3, layout: "three", say: "手電筒照著小熊。小熊往手電筒走近一點，牆上的影子會怎麼樣？", ask: "牆上的影子會怎麼樣？", guesses: ["bigger", "smaller", "same"], right: "bigger", now: "影子變大了！", why: "離燈越近，影子越大。" },
    { id: "bubble", theme: "泡泡", name: "三角形吹泡泡", level: 2, layout: "three", say: "用三角形的圈圈吹泡泡，飛出來的泡泡是什麼形狀？", ask: "泡泡是什麼形狀？", guesses: ["three", "four", "round"], right: "round", now: "泡泡都是圓圓的！", why: "泡泡的皮會一直縮，縮成圓圓的球。" },
    { id: "wind", theme: "風", name: "誰的風最大", level: 1, layout: "tall", say: "哪一張的風最大？", ask: "哪一張的風最大？", guesses: ["still", "flying", "storm"], right: "storm", now: "這裡的風最大！", why: "看旗子、樹和雨傘，就知道風有多大。" },
    { id: "inside", theme: "種子", name: "種子在裡面", level: 2, layout: "tall", say: "切開來看，誰裡面找不到種子？", ask: "誰裡面找不到種子？", guesses: ["tomato", "carrot", "cucumber"], right: "carrot", now: "紅蘿蔔裡面沒有種子！", why: "紅蘿蔔是根，長在土裡面。" },
    { id: "first", theme: "種子", name: "種子發芽", level: 2, layout: "three", say: "種子發芽了。最先跑出來的是誰？", ask: "最先跑出來的是誰？", guesses: ["leaf", "root", "flower"], right: "root", now: "根最先跑出來！", why: "根先鑽出來喝水，再長出葉子。" },
    { id: "beans", theme: "種子", name: "三杯綠豆", level: 3, layout: "tall", all: true, say: "三杯綠豆，哪一杯不會發芽？", ask: "哪一杯不會發芽？", guesses: ["sun", "dark", "dry"], right: "dry", now: "沒有水的不會發芽！", why: "種子要喝水才會發芽，暗暗的地方也可以發芽。" },
    { id: "hooks", theme: "種子", name: "黏在小狗身上", level: 3, layout: "three", say: "小狗在草地上跑一圈，身上黏了好多種子。是誰的？", ask: "身上的種子是誰的？", guesses: ["dandelion", "bidens", "lotus"], right: "bidens", now: "是大花咸豐草的！", why: "它的種子有小鉤子，會勾住小狗的毛。蒲公英是用飛的。" },
    { id: "butterfly", theme: "小動物", name: "蝴蝶長大", level: 1, layout: "order", say: "排排看，誰先誰後？", ask: "誰先誰後？排一排", order: ["eggs", "caterpillar", "pupa", "butterfly"], now: "蛋、毛毛蟲、蛹、蝴蝶！", why: "毛毛蟲先變成蛹，在裡面慢慢變成蝴蝶。" },
    { id: "tadpole", theme: "小動物", name: "蝌蚪變青蛙", level: 3, layout: "three", say: "小蝌蚪要變成青蛙了。先長出哪一雙腳？", ask: "先長出哪一雙腳？", guesses: ["front", "back", "both"], right: "back", now: "後腳先長出來！", why: "先長後腳，再長前腳。" },
    { id: "foot", theme: "小動物", name: "誰的腳印", level: 2, layout: "three", say: "泥巴地上有這樣的腳印，腳趾中間連在一起。是誰走過去？", ask: "是誰走過去？", guesses: ["chicken", "duck", "dog"], right: "duck", now: "是鴨子走過去！", why: "鴨子的腳趾中間有皮連著，像船槳，游泳好用。" },
    { id: "puddles", theme: "水", name: "兩灘水", level: 1, layout: "tall", say: "下過雨有兩灘一樣大的水。哪一灘先不見？", ask: "哪一灘先不見？", guesses: ["sun", "tree"], right: "sun", now: "太陽曬到的先不見了！", why: "太陽把水曬熱，水就跑到空氣裡了。" },
    { id: "towel", theme: "水", name: "濕毛巾", level: 2, layout: "three", say: "兩條濕濕的毛巾，一條攤開，一條揉成一團。誰先乾？", ask: "誰先乾？", guesses: ["open", "wad", "same"], right: "open", now: "攤開的先乾了！", why: "攤開來，水比較容易跑到空氣裡。" },
    { id: "scarf", theme: "冷和熱", name: "冰塊圍圍巾", level: 3, layout: "tall", say: "兩塊冰塊，一塊包上厚厚的圍巾，一塊沒有包。誰先變成水？", ask: "誰先變成水？", guesses: ["scarf", "bare"], right: "bare", now: "沒有包的先變成水了！", why: "圍巾不會自己變熱，它把外面的熱擋住了。" },
    { id: "green", theme: "顏色", name: "變出綠色", level: 2, layout: "three", say: "想畫綠色的樹，可是沒有綠色。要把哪兩個顏色混在一起？", ask: "哪兩個混在一起變綠色？", guesses: ["redyellow", "yellowblue", "redblue"], right: "yellowblue", now: "黃色加藍色，變成綠色了！", why: "紅色加黃色會變橘色，紅色加藍色會變紫色。" },
    { id: "phone", theme: "聲音", name: "紙杯電話", level: 2, layout: "rows", say: "用紙杯打電話，線要怎麼樣才聽得清楚？", ask: "怎麼樣才聽得清楚？", guesses: ["tight", "loose"], right: "tight", now: "線拉直就聽到了！", why: "線拉緊了，聲音才能沿著線跑過去。" },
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
    start: "我們來探險！先猜一猜，再看看會怎麼樣。",
    look: "我們來看看！",
    guessed: "你猜對了！",
    done: "探險完成了！你好棒！",
  };
  function lines() {
    const out = Object.values(LINES);
    QUESTIONS.forEach((row) => {
      out.push(row.say, row.now, row.why);
      if (row.turn) out.push(row.turn.say);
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
    if (row.order) {
      const given = level.given;
      return { id, theme: row.theme, layout: "order", say: row.say, ask: row.ask, order: row.order, given, cards: shuffle(row.order.slice(given), rand), right: row.order.join(), flip: false };
    }
    const flip = Boolean(row.turn) && rand() < 0.5;
    const say = flip ? row.turn.say : row.say;
    const right = flip ? row.turn.right : row.right;
    let cards = row.guesses.slice();
    if (!row.all && cards.length > level.guesses) {
      const wrong = shuffle(cards.filter((name) => name !== right), rand).slice(0, level.guesses - 1);
      cards = cards.filter((name) => name === right || wrong.includes(name));
    }
    return { id, theme: row.theme, layout: row.layout, say, ask: row.ask, cards: row.fixed ? cards : shuffle(cards, rand), right, flip };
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
    if (step.layout === "order") return "order";
    return n === 2 ? "two" : "three";
  }

  // What is said with the reveal: what happened, and why. LINES.look comes before it.
  function revealLines(step, own) {
    const row = byId(step.id);
    return [row.now].concat(own ? LINES.guessed : [], row.why);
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
