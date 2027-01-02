// The table of all questions of 小小探險家, to read and to search (TY, 2027-01-02: 「題目表現在是不是很亂」「先整理表」).
//
//   node scripts/question-table/build.cjs /tmp/question-table
//
// writes index.html (page.html, as it is) and two files of data. Open it through a web server, or publish all three.
// A second file name adds what a review said, a list of { id, verdict, question, quote, problem, note, change }:
// likely_right (should be changed), check (has to be looked up), optional; others are left out. A remark goes by
// itself once the words it is about are not in the app any more. Keep that file out of this repository.
//
// What a question says always comes from js/explore.js, never from here, so the table can't say something else
// than the app. sources.json only holds what the app doesn't know, by question id:
//   sources   the pages that were read for the answer: name, url
//               about  the page backs only this side remark, not the answer, so it isn't counted
//               from   "notes": found again in the notes of that time, it was not in the old table
//   kind      when there are no sources: none 沒有來源, common 常識題, clue 看題目或圖就知道
//   others    why the other choices are wrong, where it was written down
//   doubt     what the sources don't say
//   changed   the question was changed after its sources were read, and they may not cover it any more
//   textbook  which lesson of 生活課程 it goes with
// tests/question-table.test.js fails when a question has no entry, or an entry no question.
const fs = require("fs");
const path = require("path");
const explore = require("../../js/explore.js");
const { questions: FACTS, textbooks } = require("./sources.json");

const SIDES = [["nature", "自然"], ["society", "社會"], ["steam", "動手做"]];
const sideOf = (id) => (explore.isNature(id) ? "nature" : explore.isSteam(id) ? "steam" : "society");

// The pages that back the answer itself, each once.
const backing = (fact) => new Set((fact.sources || []).filter((one) => !one.about).map((one) => one.url)).size;
const statusOf = (fact) => fact.kind || (backing(fact) > 1 ? "two" : "one");

const plain = (text) => String(text || "").replace(/[\s，。？！、：；「」／/]/g, "");
const VERDICTS = ["likely_right", "check", "optional"];

function recordOf(row, review) {
  const fact = FACTS[row.id];
  const said = explore.SAYS[row.id];
  const out = { id: row.id, side: sideOf(row.id), theme: row.theme, level: row.level, say: row.say };
  if (row.order) out.order = row.order.map((name) => said[name]);
  else out.choices = row.guesses.map((name) => (name === row.right ? [said[name], 1] : [said[name]]));
  out.tell = row.now + row.why;
  // The same question, asked another way round. 看地圖 draws another map each time, so none of its choices is the answer.
  if (row.ways) {
    out.also = row.ways.map((way) => way.say).filter((say) => say !== row.say);
    out.choices = out.choices.map(([name]) => [name]);
    out.tell = `地圖每次不一樣，答案看圖。${row.why}`;
  }
  if (row.turn) out.also = [`${row.turn.say} ${said[row.turn.right]}`];
  if (row.sound) out.sound = 1;
  out.status = statusOf(fact);
  ["sources", "others", "doubt", "changed", "textbook"].forEach((key) => { if (fact[key]) out[key] = fact[key]; });
  const words = [row.say, row.ask, out.tell, ...Object.values(said)].map(plain);
  const remarks = review.filter((one) => one.id === row.id && VERDICTS.includes(one.verdict) && words.some((text) => text.includes(plain(one.quote))));
  // 寵物救援隊 says itself what the other tools do.
  if (row.ends) out.others = Object.entries(row.ends).map(([name, end]) => `${said[name]}：${end}`).join(" ");
  if (remarks.length) out.review = remarks.map(({ verdict, problem, note, change }) => ({ verdict, problem, note, change }));
  return out;
}

// By side and theme, in the order the themes came into the app.
function table(review = []) {
  const themes = [...new Set(explore.QUESTIONS.map((row) => row.theme))];
  const place = (one) => SIDES.findIndex(([side]) => side === one.side) * 1000 + themes.indexOf(one.theme);
  return explore.QUESTIONS.map((row) => recordOf(row, review)).map((one, i) => ({ one, i }))
    .sort((a, b) => place(a.one) - place(b.one) || a.one.level - b.one.level || a.i - b.i).map(({ one }) => one);
}

function build(folder, review) {
  const rows = table(review);
  const made = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Taipei" });
  fs.mkdirSync(folder, { recursive: true });
  fs.copyFileSync(path.join(__dirname, "page.html"), path.join(folder, "index.html"));
  fs.writeFileSync(path.join(folder, "questions.json"), `[\n${rows.map((row) => JSON.stringify(row)).join(",\n")}\n]\n`);
  fs.writeFileSync(path.join(folder, "about.json"), `${JSON.stringify({ made, sides: SIDES, textbooks }, null, 1)}\n`);
  return rows;
}

module.exports = { FACTS, SIDES, backing, statusOf, table, build };

if (require.main === module) {
  const folder = process.argv[2];
  if (!folder) { console.error("要寫到哪個資料夾？例如 node scripts/question-table/build.cjs /tmp/question-table"); process.exit(1); }
  const rows = build(folder, process.argv[3] ? JSON.parse(fs.readFileSync(process.argv[3], "utf8")) : []);
  const count = (key) => rows.filter((row) => row.status === key).length;
  console.log(`${rows.length} 題：兩個以上來源 ${count("two")}、一個 ${count("one")}、沒有 ${count("none")}、常識題 ${count("common")}、看線索 ${count("clue")}`);
}
