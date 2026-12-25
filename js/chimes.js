(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.chimes = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // The sounds for a picked answer (TY, 2026-12-25: 「選答案類型 答對答錯的時候音效區別」). Right is a
  // xylophone going up (TY chose it from three). Wrong is the 叭叭 of a quiz show, twice the same low
  // note (TY: 「答錯我想要 八八 的那種聲音」), kept short, soft and without a sharp edge.
  // Only for a tap on an answer: when the phone judges speech it is often mistaken, so those
  // exercises keep "got" and "try" in app.js.
  //
  // To use another wrong sound, change WRONG. To hear them: node scripts/render-chimes.cjs <folder>
  const WRONG = "quiz";

  // One note: [at, long, from Hz, to Hz, gain, held]. It swells for a moment, then dies away,
  // or, when held, stays until just before its end; the pitch slides from → to in the first GLIDE.
  const GLIDE = 0.7;
  const FALL = 0.045;
  const swellOf = (long) => Math.min(0.012, long / 8);
  const bell = (at, long, hz, gain) => [
    [at, long, hz, hz, gain],
    [at, long * 0.55, hz * 2, hz * 2, gain * 0.28],
    [at, long * 0.3, hz * 3, hz * 3, gain * 0.12],
  ];
  // A reed or horn: the note with its overtones, parts[0] being the note itself. A phone's small
  // speaker hardly plays under 300 Hz, so the overtones carry it.
  const reed = (at, long, hz, gain, parts, end) => parts
    .map((part, i) => [at, long, hz * (i + 1), (end || hz) * (i + 1), gain * part, true])
    .filter((note) => note[4] > 0);
  const twice = (gap, make) => [].concat(make(0), make(gap));
  const RIGHT = [].concat(bell(0, 0.16, 523.25, 0.24), bell(0.09, 0.16, 659.25, 0.24), bell(0.18, 0.16, 783.99, 0.24), bell(0.27, 0.3, 1046.5, 0.24));
  const WRONGS = {
    // the 叭叭 of a quiz show: a reed, two short equal notes
    quiz: twice(0.21, (at) => reed(at, 0.16, 220, 0.07, [1, 0.95, 0.85, 0.7, 0.55, 0.42, 0.3, 0.2, 0.12])),
    // a toy horn: rounder, a little higher
    horn: twice(0.22, (at) => reed(at, 0.17, 311.13, 0.115, [1, 0.25, 0.6, 0.12, 0.22, 0.05, 0.06], 296)),
    // shorter and lower
    low: twice(0.16, (at) => reed(at, 0.11, 164.81, 0.095, [0.8, 1, 1, 0.9, 0.7, 0.5, 0.35, 0.2])),
  };

  const has = (kind) => kind === "right" || kind === "wrong";
  const notesOf = (kind) => (kind === "right" ? RIGHT : WRONGS[WRONG]);
  const lengthOf = (notes) => Math.max.apply(null, notes.map((note) => note[0] + note[1]));

  // Every recording starts with about 0.2 s of quiet, so the voice may start this much before the
  // sound has died away and still not talk over it.
  const CLIP_HEAD = 0.2;
  const voiceAfter = (kind) => Math.max(0, Math.round((lengthOf(notesOf(kind)) - CLIP_HEAD) * 1000));

  function play(ctx, kind) {
    const now = ctx.currentTime;
    notesOf(kind).forEach(([at, long, from, to, gain, held]) => {
      const osc = ctx.createOscillator();
      const vol = ctx.createGain();
      const start = now + at;
      osc.type = "sine";
      osc.frequency.setValueAtTime(from, start);
      if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, start + long * GLIDE);
      vol.gain.setValueAtTime(0.0001, start);
      vol.gain.exponentialRampToValueAtTime(gain, start + swellOf(long));
      if (held) vol.gain.setValueAtTime(gain, start + long - FALL);
      vol.gain.exponentialRampToValueAtTime(0.0001, start + long);
      osc.connect(vol);
      vol.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + long + 0.02);
    });
  }

  return { WRONG, WRONGS, RIGHT, GLIDE, FALL, swellOf, has, notesOf, lengthOf, voiceAfter, play };
});
