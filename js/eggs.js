(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.eggs = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // 孵蛋 (TY, 2026-12-22): buy an egg with coins, buy things to look after it, and when the bar
  // is full a baby comes out. One egg at a time; each new egg costs more. An egg can be bought only
  // while there is a room for its baby (TY, 2026-12-27: 「改成要有空房間」). A baby is one of the
  // friends the app already has, or (about 1 in 5) one of three that only come from an egg.
  // No animal comes twice until every one has been collected. Babies never grow up.
  //
  // Kept in rewards (and in 家庭同步):
  //   eggs      set   "egg-1", "egg-2", … every egg bought
  //   eggCare   cmap  "egg-1.blanket" -> how many times that thing was given to that egg
  //   hatched   set   "egg-1:penguin" what came out of each egg
  //   petHome   lww   { "egg-1": "yard" } where a baby lives; no entry is the 孵蛋房間

  const EGG_FIRST = 50;
  const EGG_STEP = 50;
  const FULL = 100;
  const RARE_CHANCE = 0.2;

  // Things for the egg. Each one is 1 coin per 1 %. TY (2026-12-22, 「1和3」): each thing can be
  // given to an egg only once, and the six add up to exactly 100 %, so giving all six hatches it;
  // the next egg can have them all again. The egg itself shows how far along it is (STAGES).
  const CARE = [
    // Was 小毛毯; TY (2026-12-22): 毛毯看起來像口罩 → 毛線帽. The id stays "blanket" so what
    // a child already gave an egg (and family sync) keeps counting.
    { id: "blanket", name: "毛線帽", art: "hat", price: 10, gain: 10 },
    { id: "music", name: "音樂盒", price: 15, gain: 15 },
    { id: "lamp", name: "暖暖燈", price: 20, gain: 20 },
    { id: "nest", name: "鳥窩", price: 30, gain: 30 },
    { id: "stars", name: "星星吊飾", price: 10, gain: 10 },
    { id: "pillow", name: "小枕頭", price: 15, gain: 15 },
  ];

  // How the egg looks as the bar fills: cracks, then rocking, then eyes peeking out.
  const STAGES = [
    { at: 25, id: "crack1" },
    { at: 50, id: "crack2" },
    { at: 75, id: "crack3" },
    { at: 90, id: "peek" },
  ];

  // Every friend an egg can give. The first seven are the friends a child can already pick;
  // the last three only come out of an egg (rare: true).
  const BABIES = [
    { id: "bobo", name: "小鳥" },
    { id: "dog", name: "小狗" },
    { id: "cat", name: "小貓" },
    { id: "rabbit", name: "小兔子" },
    { id: "panda", name: "小熊貓" },
    { id: "dino", name: "小恐龍" },
    { id: "leopard", name: "小石虎" },
    { id: "penguin", name: "小企鵝", rare: true },
    { id: "owl", name: "小貓頭鷹", rare: true },
    { id: "seal", name: "小海豹", rare: true },
  ];

  const lines = {
    shopEgg: "這裡買蛋，還有照顧蛋的東西。",
    eggBought: "買到蛋了，蛋放在孵蛋房間喔！",
    eggBusy: "蛋還在孵。孵出來，才能買下一顆蛋。",
    needEgg: "先買一顆蛋，才能照顧蛋。",
    hatchCare: "買東西照顧蛋，蛋就會孵出來。",
    hatchEmpty: "孵蛋房間沒有蛋。按金幣，買一顆蛋。",
    goHatch: "我們去孵蛋房間。",
    wiggle: "蛋在動了！",
    toYard: "寶寶搬到院子了。",
    toBeach: "寶寶搬到海邊了。",
    toForest: "寶寶搬到森林了。",
    toSnow: "寶寶搬到雪地了。",
    toSea: "寶寶搬到海底了。",
    toSpace: "寶寶搬到太空了。",
    toCandy: "寶寶搬到糖果屋了。",
    toFair: "寶寶搬到遊樂園了。",
    toCastle: "寶寶搬到城堡了。",
    pickPlace: "寶寶要搬去哪裡？",
    waitHatch: "寶寶先住在孵蛋房間。",
    backHatch: "寶寶回孵蛋房間了。",
    album: "這是寵物圖鑑。灰灰的，還沒有孵出來。",
    careDone: "這個已經給蛋了，換別的吧。",
    needRoom: "先打開新房間，蛋寶寶才有地方住。",
    allHome: "家裡住滿寶寶了，好熱鬧！我們去看看大家。",
  };

  const stageLines = {
    crack1: "蛋裂開一點點了！",
    crack2: "裂縫變長了，蛋一直在搖喔！",
    crack3: "蛋搖得好用力，快要孵出來了！",
    peek: "蛋裡面有眼睛在偷看！",
  };

  const careLines = {
    blanket: "戴上毛線帽，暖暖的。",
    music: "音樂盒響了，蛋搖一搖。",
    lamp: "暖暖燈亮了，蛋好舒服。",
    nest: "蛋坐進鳥窩了。",
    stars: "星星吊飾轉呀轉，蛋好開心。",
    pillow: "蛋靠著小枕頭，好舒服。",
  };

  function hatchLine(baby) {
    return baby.rare ? `哇，是很特別的${baby.name}！` : `孵出來了，是${baby.name}！`;
  }

  function allLines() {
    return Object.values(lines)
      .concat(Object.values(careLines))
      .concat(Object.values(stageLines))
      .concat(BABIES.map(hatchLine))
      .concat(BABIES.map((baby) => baby.name));
  }

  function babyById(id) {
    return BABIES.find((baby) => baby.id === id) || null;
  }

  function careById(id) {
    return CARE.find((item) => item.id === id) || null;
  }

  function eggNo(id) {
    const m = /^egg-(\d+)$/.exec(String(id || ""));
    return m ? Number(m[1]) : 0;
  }

  function eggList(rewards) {
    const list = Array.isArray(rewards && rewards.eggs) ? rewards.eggs : [];
    return list.filter((id) => eggNo(id) > 0).sort((a, b) => eggNo(a) - eggNo(b));
  }

  // egg id -> baby id, the first record for each egg (two phones could both hatch it).
  function hatchedMap(rewards) {
    const out = {};
    const list = Array.isArray(rewards && rewards.hatched) ? rewards.hatched.slice().sort() : [];
    list.forEach((entry) => {
      const [egg, pet] = String(entry).split(":");
      if (eggNo(egg) && babyById(pet) && !out[egg]) out[egg] = pet;
    });
    return out;
  }

  function eggPrice(rewards) {
    return EGG_FIRST + EGG_STEP * eggList(rewards).length;
  }

  // The egg being looked after now: the newest egg that has not hatched yet.
  function currentEgg(rewards) {
    const done = hatchedMap(rewards);
    const open = eggList(rewards).filter((id) => !done[id]);
    return open.length ? open[open.length - 1] : "";
  }

  // The 孵蛋房間 opens, for free, with the first egg.
  function hatchOpen(rewards) {
    return eggList(rewards).length > 0;
  }

  function careCounts(rewards, eggId) {
    const box = (rewards && rewards.eggCare) || {};
    const out = {};
    CARE.forEach((item) => {
      const n = Number(box[`${eggId}.${item.id}`]) || 0;
      if (n > 0) out[item.id] = n;
    });
    return out;
  }

  function progress(rewards, eggId) {
    const id = eggId == null ? currentEgg(rewards) : eggId;
    if (!id) return 0;
    const counts = careCounts(rewards, id);
    const sum = CARE.reduce((total, item) => total + (counts[item.id] || 0) * item.gain, 0);
    return Math.min(FULL, sum);
  }

  function spend(rewards, price) {
    const have = Number(rewards.coins) || 0;
    if (have < price) return { ok: false, short: price - have };
    return {
      ok: true,
      rewards: Object.assign({}, rewards, { coins: have - price, coinsSpent: (Number(rewards.coinsSpent) || 0) + price }),
    };
  }

  // Is there a room for one more baby? As many babies as open places (TY, 2026-12-22: 「有幾個房間
  // 就可以養幾個寵物」); the first friend's 房間 and the 孵蛋房間 are not for babies. Every egg ever
  // bought counts, wherever its baby is now, so moving one back to the 孵蛋房間 frees nothing.
  // A child who already has more babies than places keeps them all.
  //   "yes" | "no" (a place can still be opened) | "full" (all are open: no more eggs)
  function roomFor(rewards, open) {
    const places = openList(open).length;
    if (eggList(rewards).length < places) return "yes";
    return places < BABY_ROOMS.length ? "no" : "full";
  }

  //   open: the places that are open now.
  //   result.did: "bought" | "busy" (an egg is still in the 孵蛋房間) | "no-room" | "full" | "short"
  function buyEgg(rewards, open) {
    if (currentEgg(rewards)) return { did: "busy", rewards };
    const room = roomFor(rewards, open);
    if (room !== "yes") return { did: room === "full" ? "full" : "no-room", rewards };
    const price = eggPrice(rewards);
    const paid = spend(rewards, price);
    if (!paid.ok) return { did: "short", rewards, short: paid.short, price };
    const id = `egg-${eggList(rewards).length + 1}`;
    const eggs = eggList(rewards).concat(id);
    return { did: "bought", rewards: Object.assign({}, paid.rewards, { eggs }), egg: id, price };
  }

  // Give a thing to the egg.
  //   result.did: "cared" | "ready" (the bar is full: hatch it) | "given" (this egg already has
  //   it) | "none" (no egg) | "short" | "unknown". result.stage: a stage reached by this gift.
  function careEgg(rewards, itemId) {
    const item = careById(itemId);
    if (!item) return { did: "unknown", rewards };
    const egg = currentEgg(rewards);
    if (!egg) return { did: "none", rewards, item };
    const before = progress(rewards, egg);
    if (before >= FULL) return { did: "ready", rewards, item, egg };
    if (careCounts(rewards, egg)[item.id]) return { did: "given", rewards, item, egg };
    const paid = spend(rewards, item.price);
    if (!paid.ok) return { did: "short", rewards, short: paid.short, item };
    const eggCare = Object.assign({}, rewards.eggCare || {});
    const key = `${egg}.${item.id}`;
    eggCare[key] = (Number(eggCare[key]) || 0) + 1;
    const next = Object.assign({}, paid.rewards, { eggCare });
    const after = progress(next, egg);
    const reached = STAGES.filter((s) => before < s.at && after >= s.at);
    return {
      did: after >= FULL ? "ready" : "cared",
      rewards: next,
      item,
      egg,
      gain: after - before,
      stage: reached.length ? reached[reached.length - 1].id : "",
    };
  }

  // Every stage the egg has reached (for drawing it).
  function stagesAt(pct) {
    return STAGES.filter((s) => pct >= s.at).map((s) => s.id);
  }

  // Which friends this child has: the friend they picked, and every baby.
  function collected(rewards, firstPetId) {
    const have = new Set(firstPetId ? [firstPetId] : []);
    Object.values(hatchedMap(rewards)).forEach((id) => have.add(id));
    return have;
  }

  // A new friend from the egg. Nothing comes twice until all ten are collected. When both kinds
  // are still missing, about one egg in five gives one of the three egg-only friends.
  function pickBaby(have, rng) {
    const roll = () => (typeof rng === "function" ? rng() : Math.random());
    const owned = have instanceof Set ? have : new Set(have || []);
    let common = BABIES.filter((b) => !b.rare && !owned.has(b.id));
    let rare = BABIES.filter((b) => b.rare && !owned.has(b.id));
    if (!common.length && !rare.length) {
      common = BABIES.filter((b) => !b.rare);
      rare = BABIES.filter((b) => b.rare);
    }
    const fromRare = !common.length || (rare.length && roll() < RARE_CHANCE);
    const pool = fromRare ? rare : common;
    return pool[Math.min(pool.length - 1, Math.floor(roll() * pool.length))];
  }

  // The places a baby can live in, besides the 孵蛋房間, in order. 房間 is the first friend's. Nine, so
  // that all ten friends of the 寵物圖鑑 have a room (TY, 2026-12-27: 「加一個房間」 → 城堡).
  const BABY_ROOMS = ["yard", "beach", "forest", "snow", "sea", "space", "candy", "fair", "castle"];
  const MOVE_LINE = { yard: "toYard", beach: "toBeach", forest: "toForest", snow: "toSnow", sea: "toSea", space: "toSpace", candy: "toCandy", fair: "toFair", castle: "toCastle", hatch: "backHatch" };

  function moveLine(to) {
    return lines[MOVE_LINE[to]] || "";
  }

  // open: the places that are open now (an array of ids). Older callers pass true/false for 院子.
  function openList(open) {
    if (open === true) return ["yard"];
    if (open === false) return [];
    if (Array.isArray(open)) return open.filter((id) => BABY_ROOMS.includes(id));
    return BABY_ROOMS.slice();
  }

  // Hatch the egg whose bar is full. The baby moves into the first open place that has no baby
  // yet (院子, 海邊, 森林, 雪地); otherwise it stays in the 孵蛋房間.
  //   result.did: "hatched" | "not-ready"
  function hatch(rewards, opts) {
    const o = opts || {};
    const egg = currentEgg(rewards);
    if (!egg || progress(rewards, egg) < FULL) return { did: "not-ready", rewards };
    const baby = pickBaby(collected(rewards, o.firstPet), o.rng);
    const hatched = (Array.isArray(rewards.hatched) ? rewards.hatched : []).concat(`${egg}:${baby.id}`);
    const next = Object.assign({}, rewards, { hatched });
    const open = openList(o.openRooms != null ? o.openRooms : Boolean(o.yardOpen));
    const taken = new Set(babies(next, open).map((b) => b.where));
    const free = open.find((id) => !taken.has(id));
    let where = "hatch";
    if (free) {
      where = free;
      next.petHome = Object.assign({}, rewards.petHome || {}, { [egg]: free });
    }
    return { did: "hatched", rewards: next, egg, baby, where };
  }

  // Every baby, oldest first: { egg, id, name, rare, where }. One baby lives in each place; if two
  // phones each moved one into the same place, the newer move stays and the other is in the
  // 孵蛋房間. A place that is not open (yet, on this phone) shows no baby.
  function babies(rewards, open) {
    const map = hatchedMap(rewards);
    const homes = (rewards && rewards.petHome) || {};
    const ok = openList(open);
    const list = eggList(rewards).filter((egg) => map[egg]).map((egg) => {
      const spec = babyById(map[egg]);
      return { egg, id: spec.id, name: spec.name, rare: Boolean(spec.rare), where: "hatch" };
    });
    ok.forEach((room) => {
      const inRoom = list.filter((b) => homes[b.egg] === room);
      if (inRoom.length) inRoom[inRoom.length - 1].where = room;
    });
    return list;
  }

  // A place that was just opened: the baby that has waited longest in the 孵蛋房間 moves in, so a
  // new place does not stand empty while the shop says there is no room for an egg.
  //   result.did: "moved" | "none"
  function settle(rewards, room, open) {
    if (!openList(open).includes(room) || babyIn(rewards, room, open)) return { did: "none", rewards };
    const baby = babies(rewards, open).find((b) => b.where === "hatch");
    if (!baby) return { did: "none", rewards };
    return moveBaby(rewards, baby.egg, room, open);
  }

  function babyIn(rewards, room, open) {
    return babies(rewards, open).find((b) => b.where === room) || null;
  }

  function yardBaby(rewards, yardOpen) {
    return babyIn(rewards, "yard", yardOpen);
  }

  // Move a baby to a place or back to the 孵蛋房間. The baby already in that place swaps with it:
  // it goes where the moving baby was.
  //   result.did: "moved" | "here" | "shut" | "unknown"; result.swapped: the other baby, if any.
  function moveBaby(rewards, eggId, to, open) {
    const ok = openList(open);
    const list = babies(rewards, ok);
    const baby = list.find((b) => b.egg === eggId);
    if (!baby || (to !== "hatch" && !BABY_ROOMS.includes(to))) return { did: "unknown", rewards };
    if (to !== "hatch" && !ok.includes(to)) return { did: "shut", rewards, baby };
    if (baby.where === to) return { did: "here", rewards, baby };
    const petHome = Object.assign({}, rewards.petHome || {});
    const other = to === "hatch" ? null : list.find((b) => b.where === to);
    if (other) {
      if (baby.where === "hatch") delete petHome[other.egg];
      else petHome[other.egg] = baby.where;
    }
    Object.keys(petHome).forEach((egg) => { if (egg !== eggId && petHome[egg] === to && (!other || egg !== other.egg)) delete petHome[egg]; });
    if (to === "hatch") delete petHome[eggId];
    else petHome[eggId] = to;
    return { did: "moved", rewards: Object.assign({}, rewards, { petHome }), baby, swapped: other || null };
  }

  return {
    EGG_FIRST,
    EGG_STEP,
    FULL,
    RARE_CHANCE,
    CARE,
    STAGES,
    BABIES,
    lines,
    careLines,
    stageLines,
    stagesAt,
    hatchLine,
    allLines,
    babyById,
    careById,
    eggList,
    hatchedMap,
    eggPrice,
    currentEgg,
    hatchOpen,
    careCounts,
    progress,
    roomFor,
    buyEgg,
    careEgg,
    collected,
    pickBaby,
    hatch,
    BABY_ROOMS,
    moveLine,
    babies,
    babyIn,
    yardBaby,
    moveBaby,
    settle,
  };
});
