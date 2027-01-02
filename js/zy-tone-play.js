(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.zyTonePlay = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // Draws and runs 選聲調 (js/zy-tone.js), one step of a round of 認識注音 (S.zy). app: what it needs of js/app.js, given there.
  //
  // stage  ask    the question; a card says itself, the ✓ answers
  //        right  the right card was chosen
  //        show   a second miss: the right card is shown and said, 下一題 opens when that is over

  // The way each tone goes: level, up, down and up again, down. Under every card, so that the first tone, which has no
  // mark, has something of its own to look at too.
  const WAYS = ["M8 9 H56", "M8 25 L56 7", "M8 10 C14 32 34 34 56 7", "M8 7 L56 25"];
  const NAMES = ["一聲", "二聲", "三聲", "四聲"];
  const MARKS = { "ˊ": "M15 33L33 15", "ˇ": "M13 17L24 32L35 17", "ˋ": "M15 15L33 33" }; // as in 蓋房子

  // ㄕ with its mark at the right, as in a schoolbook.
  const spell = (base, tone) => `<span class="tn-spell n${base.length}"><span class="tn-syms">${Array.from(base).map((sym) => `<b>${sym}</b>`).join("")}</span>${tone ? `<svg class="tn-mark" viewBox="8 8 32 32" aria-hidden="true" focusable="false"><path d="${MARKS[tone]}"/></svg>` : ""}</span>`;
  const way = (i) => `<svg class="tn-way" viewBox="0 0 64 34" aria-hidden="true" focusable="false"><path class="under" d="${WAYS[i]}"/><path class="over" pathLength="1" d="${WAYS[i]}"/></svg>`;

  function create(app) {
    const { S, rules, speech, chime, esc } = app;
    const now = () => { const zy = S.zy; const step = S.route === "zhuyin-play" && zy ? zy.steps[zy.at] : null; return step && step.type === "tone" && zy.tn ? { zy, step, tn: zy.tn } : null; };
    // What was being said or waited for ends with the next tap, with 下一題 and when the app is put away.
    function begin() {
      const { zy, tn } = now();
      tn.run += 1;
      const { run } = tn;
      return () => S.zy === zy && zy.tn === tn && tn.run === run && Boolean(now()) && document.visibilityState !== "hidden";
    }

    // ---------- drawing ----------
    const right = (step) => rules.TONES.indexOf(step.tone);
    function card(step, tn, i) {
      const answer = tn.stage !== "ask" && i === right(step);
      const off = tn.off.includes(i) || (tn.stage !== "ask" && !answer);
      // say: the card that is being heard. Its line is drawn from the start each time (a and b are the same movement twice).
      const cls = [`t${i + 1}`, answer ? "ok" : tn.stage === "ask" && tn.pick === i ? "on" : "", tn.say === i ? `say ${tn.beat % 2 ? "a" : "b"}` : "", off ? "off" : ""].filter(Boolean).join(" ");
      return `<button type="button" class="tn-card ${cls}" data-act="tn-card" data-value="${i}" aria-label="${esc(step.base)}${NAMES[i]}"${tn.off.includes(i) || tn.stage !== "ask" ? " disabled" : ""}>${spell(step.base, rules.TONES[i])}${way(i)}</button>`;
    }
    const wordOf = (step) => Array.from(step.word).map((ch, i) => (i === step.at ? `<b>${esc(ch)}</b>` : esc(ch))).join("");
    function inside({ zy, step, tn }) {
      const done = tn.stage !== "ask";
      const ok = tn.pick === null ? "" : " ready";
      return `
        <button type="button" class="tn-pic" data-act="zy-again" aria-label="${esc(step.word)}的${esc(step.ch)}，再聽一次"><img src="img/zhuyin/${esc(step.pic)}.webp" alt="" draggable="false"><span class="tn-word">${wordOf(step)}</span></button>
        <div class="tn-cards">${rules.TONES.map((_, i) => card(step, tn, i)).join("")}</div>
        ${done ? `<div class="feedback ls-feedback" data-level="${tn.stage === "right" ? "got-it" : "try"}">${tn.stage === "right" ? app.confetti() : ""}<span class="feedback-say">${esc(tn.stage === "right" ? rules.LINES.right : rules.LINES.show)}</span></div>`
    : `<button type="button" class="tn-ok${ok}" data-act="tn-ok" aria-label="選好了"${ok ? "" : " disabled"}><svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="M10 25l10 10 19-22"/></svg></button>`}
        <div class="btn-row zy-row${done ? " zy-row-go" : ""}"><button type="button" class="btn btn-ghost" data-act="zy-again">${app.ico("🔊", "再聽一次")}</button><button type="button" class="btn ${done ? "btn-primary ls-big" : "btn-ghost"} zy-skip${app.waitsCls(zy)}" data-act="zy-next"${app.waitsAttr(zy)}>${app.ico("➡️", "下一題")}</button></div>`;
    }
    const render = (zy) => `<div data-screen="zhuyin-play" class="view zy tn" data-phase="${esc(zy.phase)}" data-step="tone" data-stage="${esc(zy.tn.stage)}">${inside(now())}</div>`;
    function draw(change) {
      const cur = now();
      if (!cur) return;
      if (change && change.say >= 0) cur.tn.beat += 1;
      Object.assign(cur.tn, change);
      const page = document.querySelector(".view.tn");
      if (!page) { app.render(); return; }
      page.dataset.phase = cur.zy.phase;
      page.dataset.stage = cur.tn.stage;
      app.patch(page, inside(cur));
    }

    // ---------- the question ----------
    function start(zy, step) {
      zy.phase = "prompt";
      zy.tn = { stage: "ask", level: zy.grade, pick: null, off: [], say: -1, beat: 0, run: 0, misses: 0, first: !app.knows("tone") };
      speech.fetchAhead(rules.fourLines(step).concat(rules.rightLines(step)));
      app.render();
      ask([]);
    }
    async function ask(before) {
      const { step, tn } = now();
      const alive = begin();
      // A card that was taken away is not read out again.
      const { lines, lit } = rules.askLines(step, tn.level, tn.first && !tn.misses);
      const keep = lit.map((i) => i < 0 || !tn.off.includes(i));
      const order = before.map(() => -1).concat(lit.filter((_, k) => keep[k]));
      draw({ say: -1 });
      await speech.speakSeq(before.concat(lines.filter((_, k) => keep[k])), (part) => { if (alive()) draw({ say: order[part] }); });
      if (alive()) draw({ say: -1 });
    }
    async function hear(i) {
      const { step, tn } = now();
      if (tn.stage !== "ask" || tn.off.includes(i)) return;
      const alive = begin();
      draw({ pick: i, say: i });
      await speech.speak(rules.toneLine(step.base, rules.TONES[i]));
      if (alive()) draw({ say: -1 });
    }
    function answer() {
      const { zy, step, tn } = now();
      if (tn.stage !== "ask" || tn.pick === null) return;
      const ok = tn.pick === right(step);
      if (!tn.misses) app.count(zy, step, ok);
      if (ok) {
        zy.phase = "feedback";
        finish(zy, step, tn);
        draw({ stage: "right" });
        chime("right");
        tell(rules.rightLines(step));
        return;
      }
      tn.misses += 1;
      const wrong = tn.pick;
      if (tn.misses < rules.TRIES) {
        draw({ pick: null, off: tn.off.concat(wrong) });
        ask(app.missed(true, []));
        return;
      }
      chime("wrong");
      zy.phase = "feedback";
      finish(zy, step, tn);
      app.hold(zy);
      draw({ stage: "show", off: tn.off.concat(wrong) });
      tell(rules.showLines(step));
    }
    function finish(zy, step, tn) {
      if (tn.over) return;
      tn.over = true;
      app.done(zy, step, !tn.misses);
    }
    // The answer once more with its word; the second line is the tone itself. Then the round goes on.
    async function tell(lines) {
      const { zy, step, tn } = now();
      const alive = begin();
      const held = tn.stage === "show";
      await speech.speakSeq(lines, (part) => { if (!alive()) return; if (held) app.step(zy, (part + 1) / lines.length); draw({ say: part === 1 ? right(step) : -1 }); });
      if (!alive()) return;
      draw({ say: -1 });
      if (held) app.free(zy);
      await new Promise((go) => { setTimeout(go, app.pause * (held ? 2 : 1)); });
      if (alive()) app.next();
    }

    // ---------- taps ----------
    function tap(act, el) {
      if (!now()) return;
      speech.cancel();
      speech.unlock();
      if (act === "tn-card") hear(Number(el.dataset.value));
      else if (act === "tn-ok") answer();
    }
    function again() {
      const cur = now();
      if (!cur) return;
      speech.cancel();
      speech.unlock();
      if (cur.tn.stage === "ask") ask([]);
      else tell(cur.tn.stage === "right" ? rules.rightLines(cur.step) : rules.showLines(cur.step));
    }
    // Put away and taken out again: what was being said is said once more.
    document.addEventListener("visibilitychange", () => {
      const cur = now();
      if (!cur) return;
      cur.tn.run += 1;
      if (document.visibilityState === "hidden") return;
      if (cur.tn.stage === "ask") ask([]);
      else tell(cur.tn.stage === "right" ? rules.rightLines(cur.step) : rules.showLines(cur.step));
    });

    return { start, render, tap, again };
  }
  return { create, WAYS };
});
