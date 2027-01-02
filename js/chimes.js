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

  // Said after the 叭叭 (TY, 2026-12-25: 「語音也要說 答錯囉 沒關係」), on the first miss of a question
  // only: at the second the answer is shown, and saying it at every tap would nag.
  const MISSED = "答錯囉，沒關係。";

  // One note: [at, long, Hz, gain, held]. It swells for a moment, then dies away, or, when held,
  // stays until just before its end.
  const FALL = 0.045;
  const swellOf = (long) => Math.min(0.012, long / 8);
  const bell = (at, long, hz, gain) => [
    [at, long, hz, gain],
    [at, long * 0.55, hz * 2, gain * 0.28],
    [at, long * 0.3, hz * 3, gain * 0.12],
  ];
  // A reed or horn: the note with its overtones, parts[0] being the note itself. A phone's small
  // speaker hardly plays under 300 Hz, so the overtones carry it.
  const reed = (at, long, hz, gain, parts) => parts.map((part, i) => [at, long, hz * (i + 1), gain * part, true]);
  const RIGHT = [].concat(bell(0, 0.16, 523.25, 0.24), bell(0.09, 0.16, 659.25, 0.24), bell(0.18, 0.16, 783.99, 0.24), bell(0.27, 0.3, 1046.5, 0.24));
  const HORN = [0.8, 1, 1, 0.9, 0.7, 0.5, 0.35, 0.2];
  const WRONG = [].concat(reed(0, 0.11, 164.81, 0.095, HORN), reed(0.16, 0.11, 164.81, 0.095, HORN));

  // The 扭蛋機: the knob clicking round, the capsule popping out, and the light coming out of its gap, with
  // one more note for each star.
  const click = (at) => [at, 0.035, 1500, 0.05];
  const PLAYS = {
    crank: [0, 0.09, 0.18, 0.27, 0.36, 0.45].map(click),
    pop: [[0, 0.07, 392, 0.2], [0.06, 0.12, 784, 0.2]],
    lit1: bell(0, 0.4, 783.99, 0.14),
    lit2: [].concat(bell(0, 0.4, 783.99, 0.14), bell(0.12, 0.4, 987.77, 0.14)),
    lit3: [].concat(bell(0, 0.4, 783.99, 0.14), bell(0.12, 0.4, 987.77, 0.14), bell(0.24, 0.6, 1174.66, 0.14)),
    // Two toys, only after a tap on them, in time with js/toy-play.js: the notes of the 唱歌貝殼 (SING apart),
    // and the 彩帶砲 (BANG after the tap), a soft pop with a sprinkle after it so that nobody is startled.
    sing: [].concat(...[523.25, 659.25, 783.99, 1046.5, 783.99, 659.25, 523.25].map((hz, i) => bell(0.06 + i * 0.5, 0.46, hz, 0.16))),
    // 描注音 (js/trace.js): a small tick at every dot, two soft low notes when the line slides back, and a
    // stroke that is done.
    dot: [[0, 0.09, 783.99, 0.05]],
    back: [[0, 0.2, 392, 0.08], [0.12, 0.28, 329.63, 0.08]],
    stroke: [].concat(bell(0, 0.2, 659.25, 0.14), bell(0.1, 0.24, 880, 0.14)),
    // 亮燈順序 (js/math-games.js): each window has a soft note of its own, from the first to the last one going up.
    ...Object.fromEntries([523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98].map((hz, i) => [`wake${i}`, bell(0, 0.5, hz, 0.15)])),
    // The bell on the counter of 夜市小老闆 (js/taigi-market-play.js).
    ring: [].concat(bell(0, 0.34, 2093, 0.1), bell(0.13, 0.4, 2093, 0.08)),
    // The whistle of 規則變變變 (js/math-rules-play.js): twice, short, with the trill of its pea.
    whistle: Array.from({ length: 16 }, (_, i) => [i * 0.032 + (i > 5 ? 0.09 : 0), 0.045, i % 2 ? 2330 : 2150, 0.07]),
    // 停在 7 (js/math-lift-play.js): a floor, a pearl, and a number that goes down.
    floor: bell(0, 0.42, 1318.51, 0.13),
    drip: [].concat(bell(0, 0.16, 587.33, 0.17), bell(0.06, 0.16, 783.99, 0.1)),
    tick: bell(0, 0.2, 880, 0.15),
    // 走迷宮 of 認識注音 (js/zy-pond-play.js): somebody dives, each note lower than the one before. The stones have the notes of wake0 to wake8.
    splash: [[0, 0.09, 523.25, 0.16], [0.06, 0.1, 392, 0.16], [0.13, 0.18, 293.66, 0.15]],
    bang: [].concat(reed(0.35, 0.09, 196, 0.07, HORN), [[0.35, 0.12, 392, 0.12]], ...[1046.5, 1318.51, 1567.98, 1318.51, 2093].map((hz, i) => bell(0.5 + i * 0.09, 0.22, hz, 0.06))),
  };

  const has = (kind) => kind === "right" || kind === "wrong";
  const notesOf = (kind) => PLAYS[kind] || (kind === "right" ? RIGHT : WRONG);
  const lengthOf = (notes) => Math.max.apply(null, notes.map((note) => note[0] + note[1]));

  // Every recording starts with about 0.2 s of quiet, so the voice may start this much before the
  // sound has died away and still not talk over it.
  const CLIP_HEAD = 0.2;
  const voiceAfter = (kind) => Math.max(0, Math.round((lengthOf(notesOf(kind)) - CLIP_HEAD) * 1000));

  function play(ctx, kind) {
    const now = ctx.currentTime;
    notesOf(kind).forEach(([at, long, hz, gain, held]) => {
      const osc = ctx.createOscillator();
      const vol = ctx.createGain();
      const start = now + at;
      osc.type = "sine";
      osc.frequency.setValueAtTime(hz, start);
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

  return { MISSED, RIGHT, WRONG, PLAYS, has, notesOf, lengthOf, voiceAfter, play };
});
