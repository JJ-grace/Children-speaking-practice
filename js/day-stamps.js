(function (root, factory) {
  const node = typeof module === "object" && module.exports;
  const api = factory(node ? require("./capsule.js") : root.BOBO.capsule);
  if (node) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.dayStamps = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (capsule) {
  // 每日集章 and 換一個玩 (TY, 2026-12-26: 「如果不希望小朋友一直只玩少數單元」, then 「兩個都做」).
  // This file only decides; the screens are in app.js. Nothing is ever locked and no coin is lost.
  //
  // 每日集章: each day the friend wants the stamps of three units. 說話練習 is always one. The second is a
  // unit the child has played on few days lately, the third goes round the rest, so a favourite comes up
  // too. A finished round is a stamp; in 說話練習, SAY_TASKS small tasks are. Three stamps are a gift.
  //
  // 換一個玩: after RUN rounds of one unit in a row, the friend holds out two units not played today before
  // the next round. The child may go on with the same one, and is asked again RUN rounds later.
  //
  // What is saved, per child:
  //   rewards.granted  "unit|<day>|<unit>" a unit played that day, "daygift|<day>" the gift is opened.
  //                    Family sync puts the marks of two phones together, and drops them after two weeks
  //   meta.roundRun    { day, unit, n } the rounds in a row
  // The three of a day are worked out from the days before it, so every phone of the family has the same
  // ones and they do not change while the child plays.
  const UNITS = ["say", "math", "explore", "zhuyin", "english", "taigi"]; // as on the home page
  const OTHERS = UNITS.slice(1);
  const RUN = 3;
  const SAY_TASKS = 2;
  const LOOK_BACK = 7;
  const PRICE = 20; // the gift is a thing of at most this price in the shop
  const COINS = 10;

  const lines = {
    want: "今天要蓋這三個章喔。",
    stamp: "你得到一個章！",
    full: "三個章都蓋好了，有禮物喔！",
    tomorrow: "今天的章都蓋好了，明天再來蓋。",
    coins: "送你十個金幣！",
    swap: "我們換一個玩，好不好？",
  };

  const marks = (rewards) => (rewards && rewards.granted) || {};
  const unitKey = (day, unit) => `unit|${day}|${unit}`;
  const giftKey = (day) => `daygift|${day}`;
  const dayNumber = (day) => Math.floor(Date.parse(`${day}T00:00:00Z`) / 86400000) || 0;
  const dayBefore = (day, n) => new Date((dayNumber(day) - n) * 86400000).toISOString().slice(0, 10);

  function played(rewards, day, unit) {
    return Boolean(marks(rewards)[unitKey(day, unit)]);
  }

  function mark(rewards, day, unit) {
    return Object.assign({}, rewards, { granted: Object.assign({}, marks(rewards), { [unitKey(day, unit)]: true }) });
  }

  // The other units, the ones played on the fewest of the last days first; equal ones take turns by day.
  function rarest(rewards, day) {
    const at = dayNumber(day);
    const days = (unit) => Array.from({ length: LOOK_BACK }, (_, i) => played(rewards, dayBefore(day, i + 1), unit)).filter(Boolean).length;
    return OTHERS.map((unit, i) => ({ unit, days: days(unit), turn: (i * 2 + at) % OTHERS.length }))
      .sort((a, b) => a.days - b.days || a.turn - b.turn)
      .map((row) => row.unit);
  }

  function wanted(rewards, day) {
    const at = dayNumber(day);
    // One of the two least played, by turns: a unit the child does not like is not asked for every day.
    const rare = rarest(rewards, day)[at % 2];
    const rest = OTHERS.filter((unit) => unit !== rare);
    return ["say", rare, rest[at % rest.length]];
  }

  // units: [{ unit, on }]. gift: "" not yet, "ready" to be opened, "open" opened today.
  function card(rewards, day) {
    const units = wanted(rewards, day).map((unit) => ({ unit, on: played(rewards, day, unit) }));
    const opened = Boolean(marks(rewards)[giftKey(day)]);
    return { units, gift: opened ? "open" : units.every((row) => row.on) ? "ready" : "" };
  }

  // 0 to 1, always the same for the same text.
  function roll(text) {
    let h = 0x811c9dc5;
    for (let i = 0; i < text.length; i += 1) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0;
    h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 3266489917) >>> 0;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // Things for the home that the child does not have, in the places that are open.
  function things(rewards) {
    const owned = new Set((rewards && rewards.furniture) || []);
    return capsule.furniture.filter((item) => item.price <= PRICE && !owned.has(item.id)
      && capsule.roomOpen(rewards, capsule.spotById(item.spot).room));
  }

  // Opens the day's gift: a thing for the home on one day, a sticker on the next, coins when there is
  // nothing left to give. Save the rewards that come back at once.
  //   opts: { day, seed (the child), sticker (rewards) => { rewards, sticker, shiny } }
  //   did: "none" | "thing" | "sticker" | "coins". shown: the thing went up in an empty spot of room.
  function open(rewards, opts) {
    const { day, seed, sticker } = opts;
    if (card(rewards, day).gift !== "ready") return { did: "none", rewards };
    const next = Object.assign({}, rewards, { granted: Object.assign({}, marks(rewards), { [giftKey(day)]: true }) });
    const list = things(next);
    const giveThing = () => {
      const item = list[Math.floor(roll(`${seed}|${day}`) * list.length)];
      const spot = capsule.spotById(item.spot);
      next.furniture = (next.furniture || []).concat(item.id);
      const shown = !capsule.roomSetup(next)[item.spot];
      if (shown) next.placed = Object.assign({}, next.placed || {}, { [item.spot]: item.id });
      return { did: "thing", rewards: next, item, shown, room: spot.room };
    };
    if (list.length && dayNumber(day) % 2 === 0) return giveThing();
    const got = sticker(next);
    if (got.sticker) return { did: "sticker", rewards: got.rewards, sticker: got.sticker, shiny: got.shiny };
    if (list.length) return giveThing();
    return { did: "coins", rewards: capsule.credit(next, COINS).rewards, coins: COINS };
  }

  // One more finished round of a unit.
  function addRound(run, day, unit) {
    const on = run && run.day === day && run.unit === unit ? Math.max(0, Math.floor(Number(run.n) || 0)) : 0;
    return { day, unit, n: on + 1 };
  }

  // What the friend holds out before another round of unit: one or two units, or none when it is not
  // time yet or everything was played today. The stamps still wanted come first.
  function offer(rewards, run, day, unit) {
    if (!run || run.day !== day || run.unit !== unit || !(run.n >= RUN)) return [];
    return Array.from(new Set(wanted(rewards, day).concat("say", rarest(rewards, day))))
      .filter((id) => id !== unit && !played(rewards, day, id))
      .slice(0, 2);
  }

  const thingLine = (item) => `你拿到${item.name}了！`;

  function allLines() {
    return Object.values(lines).concat(capsule.furniture.filter((item) => item.price <= PRICE).map(thingLine));
  }

  return { UNITS, RUN, SAY_TASKS, PRICE, COINS, lines, played, mark, wanted, card, things, open, addRound, offer, thingLine, allLines };
});
