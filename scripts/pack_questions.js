// Puts the recordings of one question into one file, in the folder that goes online (docs/packs.md):
//
//     node scripts/pack_questions.js <site folder>          packs, and leaves the single files there too
//     node scripts/pack_questions.js <site folder> --drop   packs, and takes the packed single files out
//
// It runs when the site is deployed, never on the repository: there every line stays a file of its own in
// audio/clips/, so recording, tests and two branches at once go on as before. In the site the packs are in
// audio/packs/, the mp3 files one after the other, unchanged, and audio/manifest.json says where each line is:
// "audio/packs/<file>#<start>+<length>" (js/speech.js, partOf). A pack is named after what is in it, so a phone
// never plays an old one, and changing one line changes the pack of its question and no other.
//
// A line that somebody else says too, another question or another unit, stays a file of its own: the numbers,
// the praise, a card like 「沙子。」. In a pack it would be loaded again with every question.
//
// Nothing is written before every line has been cut out again and compared with its own file. If one differs it
// says so, writes nothing and ends with 1: the site is whole as it is, one line a file.
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const explore = require("../js/explore.js");
const silly = require("../js/silly.js");
const { uses } = require("./inventory.js");

// What is packed: every question of 小小探險家 (TY, 2026-12-31: 「先試作看看部份的 確認影響」, then 「其他也包」). To
// go back to one file a line, give [] here. Single words, 注音 and 慢慢說 are not for packing: a child often hears
// one of them, and would load the others for nothing.
const PACKED = explore.QUESTIONS;
// And 胡說機: a sentence with its reverse, which always come one after the other. 64 files fewer.
const PAIRS = silly.PAIRS;
const PACKS = "audio/packs/";
const CLIPS = "audio/clips/";

// The lines of each question in the order they are said: the question (in each way it can be asked), the cards,
// what happened, why. A pack plays while it comes in, so the question must not lie behind the rest.
function groupsOf(rows) {
  return rows.map((row) => {
    const all = explore.lines([row]);
    const ways = row.ways || [];
    const first = [row.say, row.turn && row.turn.say, ...ways.map((way) => way.say)];
    const last = [row.now, ...Object.values(row.nows || {}), row.why, ...ways.map((way) => way.why)];
    const place = (line) => (first.includes(line) ? 0 : last.includes(line) ? 2 : 1);
    return [0, 1, 2].flatMap((want) => all.filter((line) => place(line) === want));
  });
}

const cut = (src, read) => {
  const part = /^(.+)#(\d+)\+(\d+)$/.exec(src);
  return part ? read(part[1]).subarray(Number(part[2]), Number(part[2]) + Number(part[3])) : read(src);
};

// manifest: as in the repository. read(file): its bytes. used: how many places say a line. Gives the new
// manifest, the packs as { file: bytes }, and the single files nothing points to any more.
function plan(manifest, groups, used, read) {
  const often = new Map();
  groups.forEach((group) => group.forEach((line) => often.set(line, (often.get(line) || 0) + 1)));
  const own = (line) => often.get(line) === 1 && (used.get(line) || 0) <= 1 && (manifest.byText[line] || "").startsWith(CLIPS);
  const byText = { ...manifest.byText };
  const packs = {};
  const packed = [];
  groups.forEach((group) => {
    const lines = group.filter(own);
    if (lines.length < 2) return;
    const bytes = lines.map((line) => read(manifest.byText[line]));
    const all = Buffer.concat(bytes);
    const file = `${PACKS}${crypto.createHash("sha1").update(all).digest("hex").slice(0, 12)}.mp3`;
    let start = 0;
    lines.forEach((line, i) => {
      byText[line] = `${file}#${start}+${bytes[i].length}`;
      start += bytes[i].length;
      packed.push(line);
    });
    packs[file] = all;
  });
  const still = new Set(Object.values(byText));
  const spare = [...new Set(packed.map((line) => manifest.byText[line]))].filter((file) => !still.has(file));
  return { manifest: { ...manifest, byText }, packs, packed, spare };
}

// The lines that are not, to the byte, what they were; [] when all are.
function differences(before, after, read, readNew) {
  const texts = new Set(Object.keys(before.byText).concat(Object.keys(after.byText)));
  return [...texts].filter((text) => {
    const [a, b] = [before.byText[text], after.byText[text]];
    return !a || !b || (a !== b && !cut(a, read).equals(cut(b, readNew)));
  });
}

function packSite(site, { drop = false, rows = PACKED, pairs = PAIRS } = {}) {
  const file = path.join(site, "audio", "manifest.json");
  const read = (name) => fs.readFileSync(path.join(site, name));
  const before = JSON.parse(fs.readFileSync(file, "utf8"));
  if (Object.values(before.byText).some((src) => src.startsWith(PACKS))) throw new Error("this folder is packed already");
  const out = plan(before, groupsOf(rows).concat(pairs), uses, read);
  const wrong = differences(before, out.manifest, read, (name) => out.packs[name] || read(name));
  if (wrong.length) throw new Error(`not the same recording: ${wrong.slice(0, 10).join(" ")}`);
  fs.mkdirSync(path.join(site, PACKS), { recursive: true });
  Object.entries(out.packs).forEach(([name, bytes]) => fs.writeFileSync(path.join(site, name), bytes));
  fs.writeFileSync(file, JSON.stringify(out.manifest, null, 2));
  if (drop) out.spare.forEach((name) => fs.unlinkSync(path.join(site, name)));
  return { questions: Object.keys(out.packs).length, lines: out.packed.length, spare: out.spare.length, checked: Object.keys(before.byText).length };
}

if (require.main === module) {
  const site = process.argv.slice(2).find((arg) => !arg.startsWith("--"));
  const drop = process.argv.includes("--drop");
  // On a computer where somebody works, the repository is not the folder that goes online.
  if (!site || (fs.existsSync(path.join(site, ".git")) && !process.env.CI)) {
    console.error("node scripts/pack_questions.js <site folder, not the repository> [--drop]");
    process.exit(1);
  }
  const { questions, lines, spare, checked } = packSite(site, { drop });
  console.log(`${lines} lines in ${questions} files; ${checked} lines compared, all the same; ${spare} single files ${drop ? "taken out" : "left for pages that are still open"}`);
}

module.exports = { plan, differences, packSite, groupsOf, PACKED, PAIRS, PACKS };
