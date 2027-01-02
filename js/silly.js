(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.silly = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // 胡說機, a small game of 說話練習 (TY, 2027-01-02: 「照這樣做」 to the sketches). Three reels stop at 誰, 做什麼 and a
  // thing: 「阿嬤騎恐龍！」. The child says it and it is acted out; then the first and the last change places,
  // 「恐龍騎阿嬤！」, and that is said and acted out as well. Three sentences and their reverses are a round.
  //
  // Nothing is judged: whatever the child says opens the curtain, and if nothing is heard the friend says it and it
  // opens too. So it does not count for 第一次就答對 either (js/score.js). js/silly-play.js runs it, js/silly-scene.js and
  // js/silly-art.js draw it.
  const WHO = { ama: "阿嬤", baba: "爸爸", bao: "寶寶", king: "國王" };
  const VERB = { ride: "騎", hug: "抱", chase: "追", wear: "戴" };
  const THING = { dino: "恐龍", pud: "布丁", oct: "章魚", sock: "臭襪子" };
  const NAME = Object.assign({}, WHO, VERB, THING);
  const TURNS = 3; // in a round, each with its reverse

  // What each thing does in the middle of its play.
  const PRANK = { dino: "哈啾！", pud: "抖抖抖！", oct: "黏住了！", sock: "好臭喔！" };
  const LINES = {
    turn: "換你說！", // once, at the first sentence a child ever gets here
    back: "反過來！",
    praise: "你說得好棒！",
    photos: "看，今天拍的照片！",
    album: "這裡是相簿，點一張，再看一次！",
  };

  // A play has a name, as it is kept in meta.sillySeen: 「ama-ride-dino」.
  const IDS = Object.keys(WHO).flatMap((who) => Object.keys(VERB).flatMap((verb) => Object.keys(THING).map((thing) => `${who}-${verb}-${thing}`)));
  const parts = (id) => String(id).split("-");
  const turned = (id) => parts(id).reverse().join("-");
  const line = (id) => `${parts(id).map((part) => NAME[part]).join("")}！`;

  // The three of a round: no picture comes twice, and plays that were not seen yet come first.
  function pick(seen, rng) {
    const rand = typeof rng === "function" ? rng : Math.random;
    const had = new Set(seen || []);
    const list = IDS.map((id) => [id, (had.has(id) ? 1 : 0) + rand()]).sort((a, b) => a[1] - b[1]).map(([id]) => id);
    const out = [];
    list.forEach((id) => {
      if (out.length < TURNS && out.every((other) => parts(other).every((part, i) => part !== parts(id)[i]))) out.push(id);
    });
    return out;
  }

  // Every line that is recorded. The two of a play are in PAIRS: they go online in one file (docs/packs.md).
  const PAIRS = IDS.map((id) => [line(id), line(turned(id))]);
  const lines = () => Object.values(NAME).concat(Object.values(LINES), Object.values(PRANK), ...PAIRS);

  return { WHO, VERB, THING, NAME, TURNS, PRANK, LINES, IDS, PAIRS, parts, turned, line, pick, lines };
});
