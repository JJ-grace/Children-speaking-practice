import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const data = require("../js/data.js");

const sounds = {
  zh: "ㄓ", ch: "ㄔ", sh: "ㄕ", r: "ㄖ", z: "ㄗ", c: "ㄘ", s: "ㄙ",
  j: "ㄐ", q: "ㄑ", x: "ㄒ", g: "ㄍ", k: "ㄎ", f: "ㄈ", h: "ㄏ",
  l: "ㄌ", n: "ㄋ", nasal: "ㄣ／ㄥ", tone: "聲調",
  p: "ㄆ", b: "ㄅ", m: "ㄇ", d: "ㄉ", t: "ㄊ",
  "ㄅ": "ㄅ", "ㄆ": "ㄆ", "ㄇ": "ㄇ", "ㄉ": "ㄉ", "ㄊ": "ㄊ", "ㄋ": "ㄋ", "ㄌ": "ㄌ",
};

function soundOf(focus) {
  if (!focus) return null;
  return sounds[focus] || null;
}

const rows = [];
function add(itemId, category, targetSound, difficulty) {
  rows.push({
    item_id: itemId,
    category,
    target_sound: targetSound,
    difficulty: Number(difficulty) || 1,
    active: true,
  });
}

data.words.forEach((word) => add(word.id, "articulation", soundOf(word.focus), word.difficulty || 1));
data.comprehension.forEach((item) => add(item.id, "comprehension", soundOf(item.focus), item.difficulty || 1));
data.expression.forEach((item) => add(item.id, "expression", soundOf(item.focus), item.difficulty || 1));
(data.pictureStories || []).forEach((story) => add(story.id, "expression", null, story.level || 1));
["game-listen", "game-jump", "game-match"].forEach((id) => add(id, "game", null, 1));

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "..", "content", "items_catalog.json");
writeFileSync(out, `${JSON.stringify(rows, null, 2)}\n`);
console.log(`${rows.length} items -> ${out}`);
if (process.argv.includes("--sql")) {
  rows.forEach((row) => {
    const sound = row.target_sound == null ? "null" : `'${row.target_sound.replace(/'/g, "''")}'`;
    console.log(`insert into items_catalog (item_id, category, target_sound, difficulty, active) values ('${row.item_id}', '${row.category}', ${sound}, ${row.difficulty}, true);`);
  });
}
