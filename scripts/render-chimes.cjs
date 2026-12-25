// The sounds for a right and a wrong pick (js/chimes.js) as mp3 files, to listen to: for each wrong
// sound the right one, a rest, the wrong one, twice over. Same notes and volume as in the app.
// Needs ffmpeg. Run: node scripts/render-chimes.cjs <folder>
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const chimes = require("../js/chimes.js");

const RATE = 48000;
const NAMES = { quiz: "A-搶答", horn: "B-玩具喇叭", low: "C-短一點低一點" };

function mix(out, notes, offset) {
  notes.forEach(([at, long, from, to, gain, held]) => {
    const swell = chimes.swellOf(long);
    const top = held ? long - chimes.FALL : swell;
    let turn = 0;
    for (let i = 0; i < long * RATE; i += 1) {
      const t = i / RATE;
      turn += (from * Math.pow(to / from, Math.min(1, t / (long * chimes.GLIDE)))) / RATE;
      const vol = t < swell
        ? 0.0001 * Math.pow(gain / 0.0001, t / swell)
        : t < top ? gain : gain * Math.pow(0.0001 / gain, (t - top) / (long - top));
      out[Math.round((offset + at) * RATE) + i] += vol * Math.sin(2 * Math.PI * turn);
    }
  });
}

function save(file, parts, total) {
  const out = new Float32Array(Math.ceil(total * RATE));
  parts.forEach(([notes, offset]) => mix(out, notes, offset));
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-f", "f32le", "-ar", String(RATE), "-ac", "1", "-i", "-", "-b:a", "128k", file],
    { input: Buffer.from(out.buffer) });
}

module.exports = { mix, RATE };
if (require.main === module) {
  const folder = process.argv[2];
  if (!folder) { console.error("node scripts/render-chimes.cjs <folder>"); process.exit(1); }
  fs.mkdirSync(folder, { recursive: true });
  Object.keys(chimes.WRONGS).forEach((name) => {
    const right = chimes.RIGHT;
    const wrong = chimes.WRONGS[name];
    save(path.join(folder, `叭叭-${NAMES[name] || name}.mp3`), [[right, 0.2], [wrong, 1.4], [right, 3], [wrong, 4.2]], 5);
  });
}
