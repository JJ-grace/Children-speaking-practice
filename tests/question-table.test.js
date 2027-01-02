// scripts/question-table: every question of 小小探險家 says where its answer was checked, or that it wasn't.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const explore = require("../js/explore.js");
const { FACTS, backing, table, build } = require("../scripts/question-table/build.cjs");

const KEYS = ["sources", "kind", "others", "doubt", "changed", "textbook"];
const KINDS = ["none", "common", "clue"];

test("every question has an entry in sources.json, and every entry a question", () => {
  const missing = explore.KEYS.filter((id) => !Object.hasOwn(FACTS, id));
  assert.deepEqual(missing, [], "add these to scripts/question-table/sources.json (docs/new-questions.md)");
  const left = Object.keys(FACTS).filter((id) => !explore.byId(id));
  assert.deepEqual(left, [], "these questions are not in the app any more");
  const text = fs.readFileSync(path.join(__dirname, "../scripts/question-table/sources.json"), "utf8");
  const written = [...text.slice(text.indexOf('"questions"')).matchAll(/^ {4}"([^"]+)": \{/gm)].map((found) => found[1]);
  assert.equal(written.length, new Set(written).size, "a question stands in sources.json twice");
});

test("an entry has sources, or says why it has none", () => {
  Object.entries(FACTS).forEach(([id, fact]) => {
    Object.keys(fact).forEach((key) => assert.ok(KEYS.includes(key), `${id}: ${key}`));
    assert.notEqual(Boolean(fact.sources), Boolean(fact.kind), `${id}: sources or kind, one of them`);
    if (fact.kind) return assert.ok(KINDS.includes(fact.kind), `${id}: ${fact.kind}`);
    assert.ok(backing(fact) > 0, `${id}: no source for the answer itself`);
    fact.sources.forEach((one) => {
      assert.match(one.url, /^https?:\/\/[^\s"<>]+$/, id);
      assert.ok(one.name.trim(), `${id}: ${one.url} has no name`);
    });
  });
});

test("the table holds each question once, in the words of the app", () => {
  const rows = table();
  assert.deepEqual(rows.map((row) => row.id).sort(), explore.KEYS.slice().sort());
  const names = new Set();
  rows.forEach((row, i) => {
    const own = explore.byId(row.id);
    assert.equal(row.say, own.say);
    assert.ok(row.tell.endsWith(own.why), row.id);
    (row.order || row.choices.map(([name]) => name)).forEach((name) => assert.ok(name, row.id));
    const right = (row.choices || []).filter(([, ok]) => ok).map(([name]) => name);
    if (row.choices && !own.ways) assert.deepEqual(right, [explore.SAYS[row.id][own.right]], row.id);
    // A theme stands in one place.
    if (!i || rows[i - 1].theme !== row.theme) { assert.ok(!names.has(row.theme), row.theme); names.add(row.theme); }
  });
});

test("it writes the page and its data", () => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), "question-table-"));
  build(folder);
  assert.equal(JSON.parse(fs.readFileSync(path.join(folder, "questions.json"), "utf8")).length, explore.KEYS.length);
  assert.ok(JSON.parse(fs.readFileSync(path.join(folder, "about.json"), "utf8")).textbooks.rows.length);
  assert.match(fs.readFileSync(path.join(folder, "index.html"), "utf8"), /^<!DOCTYPE html>/);
  fs.rmSync(folder, { recursive: true });
});

test("what a review said goes with its question, until the words it is about are changed", () => {
  const one = { id: "melon", verdict: "likely_right", quote: explore.byId("melon").say, problem: "聽不清楚", note: "換個說法", change: "新的題目" };
  const review = [one, { ...one, verdict: "false_alarm" }, { ...one, verdict: "check", quote: "以前的題目是這樣說的" }];
  const rows = table(review);
  assert.deepEqual(rows.find((row) => row.id === "melon").review, [{ verdict: "likely_right", problem: "聽不清楚", note: "換個說法", change: "新的題目" }]);
  assert.deepEqual(rows.filter((row) => row.review).map((row) => row.id), ["melon"]);
});
