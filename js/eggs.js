(function (root, factory) {
  const node = typeof module === "object" && module.exports;
  const api = factory(node ? require("./friends.js") : root.BOBO.friends);
  if (node) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.eggs = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (friendsApi) {
  // 孵蛋 (TY, 2026-12-22): buy an egg with coins, buy things to look after it, and when the bar
  // is full a friend of the 寵物圖鑑 (js/friends.js) comes out. One egg at a time. Which friend is pure chance
  // (TY, 2026-12-28: 「孵蛋不要選地方 純粹隨機」, 「稀有不要一定昨晚出現 控制抽籤率就好」): first how rare, by the
  // same odds for every egg, then anybody of that kind the child has not met, from the places that are open.
  // Nobody comes twice. Everybody lives in its own place, up to five and the first friend together.
  // They never grow up.
  //
  // Kept in rewards (and in 家庭同步):
  //   eggs      set   "egg-1", "egg-2", … every egg bought
  //   eggCare   cmap  "egg-1.blanket" -> how many times that thing was given to that egg
  //   hatched   set   "egg-1:penguin" what came out of each egg
  //   friends   set   "egg-1:crab" the same, for friends that came with the guide. An app version from before
  //                   it would take an egg with an animal it does not know for one that has not hatched, and
  //                   hatch it again. So such an egg also has a stand-in in hatched (see hatch).
  //   petHome   lww   { "egg-1": "yard" } the place of a pet in versions from before the guide. It stays there
  //                   until somebody who belongs there comes, or its own place opens (babies, moveIn).

  // Each egg costs 50 more than the one before, up to 300 (TY, 2026-12-28: 「蛋價最貴就300元」).
  const EGG_FIRST = 50;
  const EGG_STEP = 50;
  const EGG_MOST = 300;
  const FULL = 100;
  // Of a hundred eggs, how many give one, two or three stars.
  const ODDS = { 1: 70, 2: 24, 3: 6 };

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

  const BABIES = friendsApi.FRIENDS;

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
    toValley: "寶寶搬到恐龍谷了。",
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
    return baby.stars > 1 ? `哇，是很特別的${baby.name}！` : `孵出來了，是${baby.name}！`;
  }

  function allLines() {
    return Object.values(lines)
      .concat(Object.values(careLines))
      .concat(Object.values(stageLines))
      .concat(BABIES.map(hatchLine));
  }

  function babyById(id) {
    return friendsApi.byId(id);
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

  // egg id -> friend id, the first record for each egg (two phones could both hatch it).
  function hatchedMap(rewards) {
    const out = {};
    ["friends", "hatched"].forEach((field) => {
      const list = Array.isArray(rewards && rewards[field]) ? rewards[field].slice().sort() : [];
      list.forEach((entry) => {
        const [egg, pet] = String(entry).split(":");
        if (eggNo(egg) && babyById(pet) && !out[egg]) out[egg] = pet;
      });
    });
    return out;
  }

  function eggPrice(rewards) {
    return Math.min(EGG_MOST, EGG_FIRST + EGG_STEP * eggList(rewards).length);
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

  // Is there somebody left for one more egg? The 房間 is always open; opening a place adds its friends.
  //   "yes" | "no" (only in places that are still shut) | "full" (every friend has been met)
  function roomFor(rewards, open, firstPet) {
    const have = collected(rewards, firstPet);
    const left = BABIES.filter((b) => !have.has(b.id));
    if (!left.length) return "full";
    return left.some((b) => isOpen(b.place, open)) ? "yes" : "no";
  }

  // The places with somebody the child has not met.
  function placesLeft(rewards, firstPet) {
    const have = collected(rewards, firstPet);
    return friendsApi.PLACES.map((p) => p.id).filter((id) => friendsApi.inPlace(id).some((b) => !have.has(b.id)));
  }

  //   open: the places that are open now. firstPet: the friend the child picked, who is met already.
  //   result.did: "bought" | "busy" (an egg is still in the 孵蛋房間) | "no-room" | "full" | "short"
  function buyEgg(rewards, open, firstPet) {
    if (currentEgg(rewards)) return { did: "busy", rewards };
    const room = roomFor(rewards, open, firstPet);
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

  // A new friend from the egg: first the stars, by ODDS, then anybody with that many stars. Stars with
  // nobody left pass their share on to the others.
  function pickBaby(have, open, rng) {
    const roll = () => (typeof rng === "function" ? rng() : Math.random());
    const owned = have instanceof Set ? have : new Set(have || []);
    const left = BABIES.filter((b) => !owned.has(b.id));
    // An egg bought before the guide, or on another phone, can still be there with nobody left for it in the
    // open places, or nobody at all. It hatches all the same.
    const near = left.filter((b) => isOpen(b.place, open));
    const from = near.length ? near : left.length ? left : BABIES;
    const kinds = [1, 2, 3].filter((stars) => from.some((b) => b.stars === stars));
    let at = roll() * kinds.reduce((sum, stars) => sum + ODDS[stars], 0);
    const kind = kinds.find((stars) => { at -= ODDS[stars]; return at < 0; }) || kinds[kinds.length - 1];
    const pool = from.filter((b) => b.stars === kind);
    return pool[Math.min(pool.length - 1, Math.floor(roll() * pool.length))];
  }

  const MOVE_LINE = { yard: "toYard", beach: "toBeach", forest: "toForest", snow: "toSnow", sea: "toSea", space: "toSpace", candy: "toCandy", fair: "toFair", castle: "toCastle", valley: "toValley" };

  function moveLine(to) {
    return lines[MOVE_LINE[to]] || "";
  }

  // open: an array of the places that are open now; without it, all are.
  function isOpen(place, open) {
    return place === "home" || !Array.isArray(open) || open.includes(place);
  }

  // Hatch the egg whose bar is full.
  //   result.did: "hatched" | "not-ready"; result.where: the place the friend lives in
  function hatch(rewards, opts) {
    const o = opts || {};
    const egg = currentEgg(rewards);
    if (!egg || progress(rewards, egg) < FULL) return { did: "not-ready", rewards };
    const baby = pickBaby(collected(rewards, o.firstPet), o.openRooms, o.rng);
    const add = (field, id) => (Array.isArray(rewards[field]) ? rewards[field] : []).concat(`${egg}:${id}`);
    const next = Object.assign({}, rewards);
    if (baby.old) {
      next.hatched = add("hatched", baby.id);
      if (baby.place !== "home") next.petHome = Object.assign({}, rewards.petHome || {}, { [egg]: baby.place });
    } else {
      // The stand-in is the child's own first friend: nobody new shows up on the older phone.
      const first = babyById(o.firstPet);
      next.friends = add("friends", baby.id);
      next.hatched = add("hatched", first && first.old ? first.id : "bobo");
    }
    return { did: "hatched", rewards: next, egg, baby, where: babies(next, o.openRooms).find((b) => b.egg === egg).where };
  }

  // Every baby, oldest first: { egg, id, name, stars, where }. Each lives in its own place, or in the 房間
  // with the first friend while that is shut. One that had another room before the guide (petHome) stays there
  // until somebody who belongs in that room lives in it, so a place the child paid for does not empty itself.
  function babies(rewards, open) {
    const map = hatchedMap(rewards);
    const homes = (rewards && rewards.petHome) || {};
    const list = eggList(rewards).filter((egg) => map[egg]).map((egg) => {
      const { id, name, stars, place } = babyById(map[egg]);
      const was = homes[egg];
      const stays = was !== "home" && friendsApi.placeName(was) && isOpen(was, open);
      return { egg, id, name, stars, place, where: stays ? was : isOpen(place, open) ? place : "home" };
    });
    // One that goes home may be the one its place was waiting for, so look again until nobody moves.
    const lived = (room) => list.some((baby) => baby.where === room && baby.place === room);
    let next;
    while ((next = list.find((baby) => baby.where !== baby.place && isOpen(baby.place, open) && lived(baby.where)))) next.where = next.place;
    return list.map(({ egg, id, name, stars, where }) => ({ egg, id, name, stars, where }));
  }

  // The child opened a place: whoever belongs there comes over at once, from wherever it was.
  function moveIn(rewards, place) {
    const map = hatchedMap(rewards);
    const own = Object.keys(map).filter((egg) => babyById(map[egg]).place === place);
    if (!own.length) return rewards;
    const petHome = Object.assign({}, rewards.petHome || {});
    own.forEach((egg) => { petHome[egg] = place; });
    return Object.assign({}, rewards, { petHome });
  }

  return {
    EGG_FIRST,
    EGG_STEP,
    EGG_MOST,
    FULL,
    ODDS,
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
    placesLeft,
    buyEgg,
    careEgg,
    collected,
    pickBaby,
    hatch,
    moveLine,
    moveIn,
    babies,
  };
});
