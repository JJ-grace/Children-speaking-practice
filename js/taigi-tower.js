(function (root, factory) {
  const inNode = typeof require === "function" && typeof module === "object";
  const api = factory(inNode ? require("./stack.js") : root.BOBO.stack, inNode ? require("./taigi.js") : root.BOBO.taigi);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.taigiTower = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (stack, taigi) {
  // 動物疊羅漢 in 學台語 (TY, 2027-01-02: 「疊羅漢也做台語版」): the game of 學英文 (js/stack.js has the rules, js/stack-zoo.js
  // the drawings) with the 台語 words of 學台語, each the dictionary's own recording.
  //
  // It has the same names as js/stack.js for everything that is said or written, so js/app.js plays either of the two.
  // What differs: the question has no Mandarin name and neither has the explanation, as everywhere in 學台語 (TY, 2026-12-24:
  // 「明顯的不用改」: an animal is clear from its picture). A new word is heard twice, as in its usual rounds.

  const KIND = "taigi"; // in KINDS of js/stack.js
  const IDS = stack.KINDS[KIND].ids;
  const BY_ID = {};
  const ID_OF = {};
  taigi.DECK_ORDER.forEach((deck) => taigi.DECKS[deck].items.forEach((entry) => {
    if (!IDS.includes(entry.pic)) return;
    BY_ID[entry.pic] = entry;
    ID_OF[entry.key] = entry.pic;
  }));
  const entryOf = (id) => BY_ID[id];
  const idOf = (key) => ID_OF[key] || "";

  const { LINES, TOP, TRIES, endLine, ruleLine, isStep } = stack;
  const THIS_IS = "這是";
  const line = (id) => taigi.sayLine(BY_ID[id]);
  const join = (ids) => ids.flatMap((id, index) => (index ? [LINES.and, line(id)] : [line(id)]));
  const askLines = (left) => [LINES.find].concat(join(left));
  const meetLines = (id) => taigi.cardLines(BY_ID[id]);
  const rightLines = (id, left) => [line(id)].concat(left.length ? [LINES.and].concat(join(left)) : []);
  // What was tapped, and the wish again.
  const missLines = (id, left) => [THIS_IS, line(id)].concat(askLines(left));
  const showLines = (left) => left.flatMap((id) => [line(id), taigi.LINES.here, line(id)]);
  // Everything that may be heard after a tap on one of these, to have ready.
  const named = (id) => [THIS_IS, line(id)];

  // The cards met in the usual rounds and the ones met here are the same list (meta.taigi).
  function metIds(progress) {
    const p = taigi.cleanProgress(progress);
    return IDS.filter((id) => p[BY_ID[id].deck].includes(BY_ID[id].key));
  }

  // A whole round of 學台語 with the tower in it: words to meet, ten wishes, the end, and two words to say.
  // saved: { who, had }, kept from the last one. times: when each word was last wanted here (js/played.js, stack-dog).
  function round(saved, level, progress, times, rng, pet) {
    const made = stack.game(KIND, saved, level, metIds(progress), times, rng, pet);
    const steps = made.steps.map((step) => (step.type === "say" ? { type: "say", deck: BY_ID[step.sym].deck, key: BY_ID[step.sym].key, sym: step.sym } : step));
    return Object.assign(made, { steps, keys: made.words.map((id) => BY_ID[id].key), say: made.say.map((id) => BY_ID[id].key) });
  }

  // Every Chinese line said here, for the recordings (all of them are 學英文's too).
  const lines = () => [LINES.find, LINES.and, LINES.ruleZoo, LINES.fall, THIS_IS, taigi.LINES.here].concat(Array.from({ length: TOP + 1 }, (_, n) => endLine(n, "zoo")));

  return {
    KIND, IDS, TOP, TRIES, LINES, entryOf, idOf, metIds, round, lines, isStep, endLine, ruleLine,
    isCard: (id) => IDS.includes(id), wordOf: (id) => BY_ID[id].hua, keysOf: (id) => [id], playKey: stack.playKey,
    line, named, askLines, meetLines, rightLines, missLines, showLines,
  };
});
