(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mathShow = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // The answers of 學數學 explained by a short animation (TY, 2026-12-24 and 25: 「從上面看的解答
  // 可以用動畫解釋嗎」「這個說明也要動畫」「說明加上動畫」「全部都加動畫」). Each one acts out why it is
  // that answer. It plays after the right answer, when the answer is shown, and when a new kind is
  // taught, then stays on its last picture until ➡️.
  //
  // movie(step, says) is a list of scenes, one after another:
  //   ms    how long the scene moves, rest: how long it then stands still
  //   at    p (0 to 1) => what changes in the state, drawn at every frame (js/app.js mtMoving)
  //   set   or: what changes in the state, drawn once (CSS moves it)
  //   say   the lines said meanwhile; the next scene waits for both
  // says: { answer, show } the lines of js/math.js. The state after the last scene is what stays.
  const smooth = (p) => (1 - Math.cos(Math.PI * p)) / 2;
  const fall = (p) => Math.max(0.01, p * p);

  const MOVIES = {
    // The pile tilts until it is seen from above.
    view: (step, says) => [
      { ms: 0, rest: 350, at: () => ({ tilt: 0 }) },
      { ms: 2400, at: (p) => ({ tilt: smooth(p) }), say: says.answer },
    ],
    // The missing blocks go into the box one by one, counted; then its layers side by side, so
    // that every number can be seen.
    fill: (step, says) => {
      const scenes = [{ ms: 350, at: (p) => ({ count: 0, drop: 0, open: 0, room: p }) }];
      for (let count = 0; count < step.n; count += 1) {
        scenes.push({ ms: 440, rest: 160, at: (p) => (p < 1 ? { count, drop: fall(p) } : { count: count + 1, drop: 0 }), say: says.show.slice(count, count + 1) });
      }
      if (step.teach) return scenes.concat({ ms: 300, at: (p) => ({ room: 1 - p }) });
      return scenes.concat({ ms: 0, rest: 700, at: () => ({}), say: says.show.slice(-1) }, { ms: 800, at: (p) => ({ open: smooth(p) }) });
    },
    // The folded paper opens along the fold: the other half brings its holes, just as far from it.
    fold: (step, says) => [
      { ms: 0, rest: 300, at: () => ({ open: 0, pair: 0 }) },
      { ms: 1500, rest: 200, at: (p) => ({ open: smooth(p) }), say: says.answer },
      { ms: 700, at: (p) => ({ pair: p }) },
    ],
  };
  const has = (step) => Boolean(step && MOVIES[step.type]);
  const movie = (step, says) => MOVIES[step.type](step, says);
  // What is on the screen after the last scene.
  function last(step, says) {
    return movie(step, says).reduce((state, scene) => Object.assign(state, scene.at ? scene.at(1) : scene.set), {});
  }
  const lasts = (step, says) => movie(step, says).reduce((sum, scene) => sum + (scene.ms || 0) + (scene.rest || 0), 0);

  // Where to look while the question is said (TY, 2026-12-25: 「題目說明不清楚 小朋友很難理解」):
  // at (ms after it starts, measured in the recordings) the row or the column of the gap lights up.
  // After the last one both keep a soft ground. js/app.js mtLight.
  const rowOf = (step, i) => Math.floor(i / step.size) === Math.floor(step.at / step.size);
  const colOf = (step, i) => i % step.size === step.at % step.size;
  function lights(step) {
    if (step.type === "sudo") {
      return step.teach ? [{ at: 1100, row: true }, { at: 1650, col: true }, { at: 2500 }] : [{ at: 150, row: true }, { at: 1850, col: true }, { at: 3700 }];
    }
    if (step.type === "gap") return [{ at: 150, row: true }, { at: 700, col: true }, { at: 1400 }];
    return [];
  }

  return { rowOf, colOf, lights, MOVIES, TYPES: Object.keys(MOVIES), has, movie, last, lasts };
});
