// Puts the recordings of a further voice (docs/voices.md) into audio/voices/<id>/:
//
//     node scripts/pack_voice.js <id> <folder with the mp3 files of scripts/voice_lines.js>
//     node scripts/pack_voice.js <id>            only checks what is there
//
// PER lines that follow each other in the inventory (the parts of one word or question) share a file: the mp3
// files one after the other, unchanged. list.json gives [file, start, length] for each line. The page loads
// the file and plays the part (js/speech.js). So a voice needs about 1,200 files instead of 12,000.
//
// A voice that tells stories (js/voices.js, TELLERS) goes into audio/manifest.json as well, whole: the page has
// that from the start, so not one word of a story waits for a list or is said by somebody else.
//
// Run again with a few more or a few newer recordings, it leaves every other line as it is. A file is named
// after what is in it, so a phone never plays an old one.
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { SAMPLE, TELLERS } = require("../js/voices.js");
const { list } = require("./inventory.js");
const { lines, linesOf, fileOf } = require("./voice_lines.js");

const PER = 10;
const VOICES = path.join(__dirname, "..", "audio", "voices");
const MANIFEST = path.join(__dirname, "..", "audio", "manifest.json");
const isTeller = (id) => TELLERS.some((voice) => voice.id === id);

function readList(dir) {
  const file = path.join(dir, "list.json");
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : { files: [], byText: {} };
}

// wanted: the lines a voice may have. from: the folder of new recordings.
function pack(dir, from, wanted = lines) {
  fs.mkdirSync(dir, { recursive: true });
  const old = readList(dir);
  const oldFiles = old.files.map((name) => fs.readFileSync(path.join(dir, name)));
  const groups = old.files.map(() => []);
  const fresh = [];
  const count = { added: 0, replaced: 0, kept: 0, missing: 0 };
  wanted.forEach(({ text }) => {
    const file = path.join(from, fileOf(text));
    const at = old.byText[text];
    const bytes = fs.existsSync(file) ? fs.readFileSync(file) : at ? oldFiles[at[0]].subarray(at[1], at[1] + at[2]) : null;
    if (!bytes || !bytes.length) { count.missing += 1; return; }
    count[!fs.existsSync(file) ? "kept" : at ? "replaced" : "added"] += 1;
    if (at) groups[at[0]].push({ text, bytes, start: at[1] });
    else fresh.push({ text, bytes });
  });
  // In the order they had, so a file with nothing new keeps its name.
  groups.forEach((group) => group.sort((a, b) => a.start - b.start));
  for (let i = 0; i < fresh.length; i += PER) groups.push(fresh.slice(i, i + PER));

  const out = { files: [], byText: {} };
  groups.filter((group) => group.length).forEach((group) => {
    const all = Buffer.concat(group.map((one) => one.bytes));
    const name = `${crypto.createHash("sha1").update(all).digest("hex").slice(0, 12)}.mp3`;
    let start = 0;
    group.forEach(({ text, bytes }) => { out.byText[text] = [out.files.length, start, bytes.length]; start += bytes.length; });
    out.files.push(name);
    fs.writeFileSync(path.join(dir, name), all);
  });
  old.files.filter((name) => !out.files.includes(name)).forEach((name) => fs.unlinkSync(path.join(dir, name)));
  fs.writeFileSync(path.join(dir, "list.json"), `${JSON.stringify({ files: out.files }).slice(0, -1)},"byText":{\n${Object.entries(out.byText).map(([text, at]) => `${JSON.stringify(text)}:${JSON.stringify(at)}`).join(",\n")}\n}}\n`);
  const said = out.byText[SAMPLE];
  if (said) fs.writeFileSync(path.join(dir, "sample.mp3"), fs.readFileSync(path.join(dir, out.files[said[0]])).subarray(said[1], said[1] + said[2]));
  return count;
}

// The manifest with the tellers' recordings. told: { id: what readList gives }. voices[id] has every line of one;
// a line only she says (inventory.js, voice) is in byText too, or the page would not know it.
function withTellers(manifest, told, rows = list) {
  const voices = Object.fromEntries(Object.entries(told).map(([id, { files, byText }]) => [id, Object.fromEntries(
    Object.entries(byText).map(([text, [file, start, length]]) => [text, `audio/voices/${id}/${files[file]}#${start}+${length}`]),
  )]));
  const byText = Object.fromEntries(Object.entries(manifest.byText).filter(([, src]) => !src.startsWith("audio/voices/")));
  rows.filter((row) => row.voice).forEach(({ text, voice }) => {
    const src = (voices[voice] || {})[text];
    if (src) byText[text] = src;
  });
  return { ...manifest, byText, voices };
}

const tellers = () => Object.fromEntries(TELLERS.map(({ id }) => [id, readList(path.join(VOICES, id))]));

// What is wrong with a voice's folder; [] when nothing is. A line that is not recorded is not wrong.
function problems(dir, wanted = lines, sample = true) {
  const found = [];
  if (!fs.existsSync(path.join(dir, "list.json"))) return ["no list.json"];
  const { files, byText } = readList(dir);
  const may = new Set(wanted.map((line) => line.text));
  const size = files.map((name) => (fs.existsSync(path.join(dir, name)) ? fs.statSync(path.join(dir, name)).size : -1));
  size.forEach((bytes, i) => { if (bytes < 0) found.push(`${files[i]} is missing`); });
  Object.entries(byText).forEach(([text, [file, start, length]]) => {
    if (!may.has(text)) found.push(`「${text}」 is not a line for another voice`);
    if (size[file] !== -1 && !(length > 0 && start + length <= size[file])) found.push(`「${text}」 is not inside its file`);
  });
  const known = new Set([...files, "list.json"].concat(sample ? "sample.mp3" : []));
  fs.readdirSync(dir).filter((name) => !known.has(name)).forEach((name) => found.push(`${name} is not used`));
  if (sample && !fs.existsSync(path.join(dir, "sample.mp3"))) found.push(`no sample.mp3: 「${SAMPLE}」 is not recorded`);
  return found;
}

if (require.main === module) {
  const [id, from] = process.argv.slice(2);
  if (!/^[a-z][a-z0-9-]*$/.test(id || "")) {
    console.error("node scripts/pack_voice.js <id> [folder]");
    process.exit(1);
  }
  const dir = path.join(VOICES, id);
  const wanted = linesOf(id);
  if (from) console.log(pack(dir, from, wanted));
  if (from && isTeller(id)) fs.writeFileSync(MANIFEST, JSON.stringify(withTellers(JSON.parse(fs.readFileSync(MANIFEST, "utf8")), tellers()), null, 2));
  const found = problems(dir, wanted, !isTeller(id));
  console.log(found.length ? found.slice(0, 20).join("\n") : `${Object.keys(readList(dir).byText).length} of ${wanted.length} lines, nothing wrong`);
  process.exitCode = found.length ? 1 : 0;
}

module.exports = { pack, problems, readList, withTellers, tellers, VOICES, PER };
