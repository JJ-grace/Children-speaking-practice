// The lines a further voice is recorded for (docs/voices.md), as [{ text, file }]:
//
//     node scripts/voice_lines.js > /tmp/voice-lines.json
//
// Everything of scripts/inventory.js but what is the same beside every voice:
//   注音      any line with a bopomofo symbol: TY picked how each one sounds, ㄌ is his own recording, and
//             the tones and syllables no character has are made by moving the pitch (generate_audio.py)
//   慢慢說    the characters said one at a time: a character alone has many readings, and which recording
//             stands for which was found by listening to 曉臻 (js/slow.js)
//   英文      en:…, Jenny
//   台語      tw:…, the MOE dictionary's own recordings, which may not be changed
//   真的聲音  sound:…, of 小小探險家 (docs/sounds.md)
const crypto = require("crypto");
const { list, slowOnly } = require("./inventory.js");

const ZHUYIN = /[\u3105-\u312f\u02ca\u02c7\u02cb\u02d9]/;
const OTHERS = /^(en|tw|sound):/;

function kindOf(row) {
  if (OTHERS.test(row.text)) return row.text.slice(0, row.text.indexOf(":"));
  if (row.src) return "src";
  if (ZHUYIN.test(row.text) || /\{[~=]/.test(row.spoken || "")) return "zhuyin";
  return slowOnly.has(row.text) ? "slow" : "";
}

const fileOf = (text) => `${crypto.createHash("sha1").update(text).digest("hex").slice(0, 12)}.mp3`;
const lines = list.filter((row) => !kindOf(row)).map(({ text }) => ({ text, file: fileOf(text) }));

if (require.main === module) process.stdout.write(JSON.stringify(lines, null, 1));
module.exports = { lines, kindOf, fileOf };
