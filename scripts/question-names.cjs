// What the questions of analytics.missed_questions and analytics.question_totals say, by unit and id.
// Run: node scripts/question-names.cjs explore melon clay      or, without ids, how many each unit has.
const from = (name) => require(`../js/${name}.js`);
const deps = { data: from("data"), zhuyin: from("zhuyin"), house: from("zy-house"), english: from("english"), taigi: from("taigi"), math: from("math"), explore: from("explore"), moles: from("moles") };
const bank = from("question-bank").make(deps);
const { data, zhuyin, english, taigi, math, explore } = deps;

const NAMES = {
  say: (id) => (data.wordsById[id] || {}).text,
  find: (id) => (data.comprehensionById[id] || {}).speak,
  tell: (id) => { const item = data.expressionById[id]; return item && `${item.speak}（${item.keyword}）`; },
  story: (id) => (data.pictureStoriesById[id] || data.listenStoriesById[id] || {}).title,
  zyword: (id) => (zhuyin.WORDS_BY_KEY[id] || {}).word,
  english: (id) => (english.BY_SYM[id] || {}).zh || id,
  taigi: (id) => { const item = taigi.DECK_ORDER.flatMap((deck) => taigi.DECKS[deck].items).find((one) => one.key === id); return item && item.zh; },
  math: (id) => { const idea = math.IDEAS.find((one) => one.key === id); return idea ? idea.name : `數字 ${id}`; },
  explore: (id) => { const row = explore.QUESTIONS.find((one) => one.id === id); return row && `${row.name}：${row.ask}`; },
};

const [unit, ...ids] = process.argv.slice(2);
if (!unit) {
  bank.units().forEach((one) => console.log(`${one}\t${bank.cards(one).length}\t${JSON.stringify(bank.sizes(one))}`));
} else {
  (ids.length ? ids : bank.cards(unit)).forEach((id) => {
    const [card, way] = id.split("/");
    console.log(`${id}\t${bank.part(unit, id) || "不在題庫"}\t${(NAMES[unit] && NAMES[unit](card)) || card}${way ? `・${way}` : ""}`);
  });
}
