(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.zyMonsterPlay = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // Runs 挑食怪獸 (js/zy-monster.js) as one step of a round of 認識注音 (S.zy). app: what it needs of js/app.js, given there.
  //
  // stage  ask    the question is said
  //        come   the next thing rides to the middle
  //        here   it stands there and its word is said; a tap feeds it, or it goes on by itself (not with two monsters)
  //        eat; toss, yuck   what came of the tap
  //        full   the monster floats in the sky; burp: six of the things come out again, each said once more
  const COME_MS = 620;
  const EAT_MS = 430;
  const CHEW_MS = 620;
  const YUCK_MS = 1900; // at least, so that the hat on the pet is seen
  const FULL_MS = 2900;
  const SIX = 6;

  function create(app) {
    const { S, rules, art, speech, chime, missed, esc } = app;
    const { spot } = art;
    const now = () => { const zy = S.zy; const step = S.route === "zhuyin-play" && zy ? zy.steps[zy.at] : null; return step && step.type === "monster" && zy.zm ? { zy, step, zm: zy.zm } : null; };
    const wait = (ms) => new Promise((done) => { setTimeout(done, ms); });
    // A run ends with the next tap, with 下一題 and when the app is put away: nothing of it happens any more.
    function begin() {
      const { zy, zm } = now();
      zm.run += 1;
      const { run } = zm;
      return () => S.zy === zy && zy.zm === zm && zm.run === run && Boolean(now()) && document.visibilityState !== "hidden";
    }
    const say = (lines) => Promise.race([speech.speakSeq(lines), wait(9000 * lines.length)]);

    // ---------- drawing ----------
    const pet = (pose) => `<img src="${esc(app.petSrc(pose))}" alt="" draggable="false">`;
    function scene(step, zm) {
      const count = step.syms.length;
      const end = zm.stage === "full" || zm.stage === "burp";
      const monsters = step.syms.map((sym, i) => {
        const look = art.figure({ face: zm.stage === "full" ? "full" : zm.stage === "burp" ? "burp" : zm.faces[i], color: count > 1 ? i : step.color || 0, sym, up: end });
        return `<button type="button" class="zm-mon n${count} m${i}" data-act="zm-mon" data-value="${i}" aria-label="${sym} 的怪獸" style="${art.placeOf(count, i)};--puff:${(1 + 0.16 * zm.puff[i]).toFixed(3)}"><span>${look}</span></button>`;
      }).join("");
      const things = zm.queue.map((one, k) => {
        const d = k - zm.at;
        let [x, y, w, cls] = [170 + 118 * Math.max(-2, Math.min(2, d)), art.BELT + 4, art.THING * (d === 0 ? 1 : 0.82), d === 0 ? "now" : Math.abs(d) > 1 ? "off" : ""];
        if (one.gone) {
          const mouth = art.mouthOf(count, one.gone - 1);
          [x, y, w, cls] = [mouth.x, mouth.y + 22, art.THING * 0.5, "gone"];
        } else if (one.hat) [x, y, w, cls] = [53, 220, art.THING * 0.74, `hat${one === zm.hat ? "" : " off"}`];
        const inner = `<img src="img/zhuyin/${esc(one.pic)}.webp" alt="" draggable="false">`;
        return `<button type="button" class="zm-thing ${cls}" data-act="zm-thing" data-value="${k}" aria-label="${esc(one.word)}"${d === 0 && !one.gone && !one.hat ? "" : " tabindex=\"-1\""} style="${spot(x - w / 2, y - w * 0.96, w, w)}"><i></i>${inner}</button>`;
      }).join("");
      const bubbles = zm.stage === "burp" ? zm.ate.slice(0, zm.out).map((one, i) => art.bubble(i, `<img src="img/zhuyin/${esc(one.pic)}.webp" alt="${esc(one.word)}" draggable="false">`)).join("") : "";
      const help = zm.hand && zm.stage === "here" ? `<span class="zm-hand" style="${count > 1 ? spot(art.PLACES[2][rules.wants(step, zm.queue[zm.at])].x + 6, 186, 46, 58) : spot(184, 318, 46, 58)}">${art.HAND}</span>` : "";
      return `<div class="zm-stage ${zm.stage}${end ? " sky" : ""} n${count}">${art.room}${art.belt}<div class="zm-sky">${art.sky}</div>${monsters}<span class="zm-spit${zm.stage === "yuck" && count === 1 ? " on" : ""}" style="${spot(68, 92, 62, 42)}">${art.spit}</span>${count === 1 || end ? `<span class="zm-pet">${pet(["eat", "full", "burp"].includes(zm.stage) ? "jump" : "happy")}</span>` : ""}${things}<span class="zm-bubbles">${bubbles}</span>${help}</div>`;
    }
    const dots = (step, zm) => { const all = step.things.filter((one) => rules.wants(step, one) >= 0).length; return `<p class="zm-dots" role="img" aria-label="吃了 ${zm.fed} 個，共 ${all} 個">${Array.from({ length: all }, (_, i) => `<i class="${i < zm.fed ? "on" : ""}"></i>`).join("")}</p>`; };
    function row(zy) {
      const over = zy.phase === "feedback";
      const again = over ? app.ico("🔁", "再看一次") : app.ico("🔊", "再聽一次");
      return `<div class="btn-row zy-row${over ? " zy-row-go" : ""}"><button type="button" class="btn btn-ghost" data-act="zy-again">${again}</button><button type="button" class="btn ${over ? "btn-primary ls-big" : "btn-ghost"} zy-skip" data-act="zy-next">${app.ico("➡️", "下一題")}</button></div>`;
    }
    const inside = (zy, step) => `${scene(step, zy.zm)}${dots(step, zy.zm)}${row(zy)}`;
    const render = (zy, step) => `<div data-screen="zhuyin-play" class="view zy zm" data-phase="${esc(zy.phase)}" data-step="monster">${inside(zy, step)}</div>`;
    function draw(change) {
      const cur = now();
      if (!cur) return;
      Object.assign(cur.zm, change);
      const page = document.querySelector(".view.zm");
      if (page) { page.dataset.phase = cur.zy.phase; app.patch(page, inside(cur.zy, cur.step)); page.firstElementChild.scrollLeft = 0; } else app.render();
    }

    // ---------- the game ----------
    function start(zy, step) {
      zy.phase = "prompt";
      const fresh = !app.knows("monster");
      zy.zm = { stage: "ask", at: -1, queue: step.things.map((one) => Object.assign({}, one)), faces: step.syms.map(() => "grin"), puff: step.syms.map(() => 0), fed: 0, slips: 0, wrong: 0, backs: 0, hat: null, ate: [], out: 0, run: 0, hand: fresh || (step.syms.length > 1 && !app.knows("monster-two")) };
      speech.fetchAhead(step.things.map((one) => one.word));
      app.render();
      const alive = begin();
      say(rules.askLines(step, zy.grade, zy.zm.hand)).then(() => { if (alive()) next(); });
    }

    const faces = (step, i, face) => step.syms.map((_, k) => (k === i ? face : "grin"));
    async function next() {
      const { step, zm } = now();
      const alive = begin();
      if (zm.at + 1 >= zm.queue.length) { full(); return; }
      draw({ stage: "come", at: zm.at + 1, faces: faces(step) });
      await wait(COME_MS);
      if (alive()) here();
    }
    async function here() {
      const { zy, step, zm } = now();
      const alive = begin();
      const one = zm.queue[zm.at];
      draw({ stage: "here", faces: faces(step) });
      await say([one.word]);
      if (!alive() || zm.hand || step.syms.length > 1) return; // it waits for the child
      await wait(rules.ruleOf(zy.grade).stay);
      if (!alive()) return;
      const who = rules.wants(step, one);
      if (who < 0) { next(); return; }
      // One it likes goes by: it is told, and comes once more at the end. Then the monster helps itself.
      if (one.back) { eat(who, [rules.isLine(one.sym)]); return; }
      zm.slips += 1;
      zm.backs += 1;
      zm.queue.push(Object.assign({}, one, { back: true }));
      draw({});
      await say([rules.isLine(one.sym)].concat(zm.backs === 1 ? rules.LINES.back : []));
      if (alive()) next();
    }

    async function eat(who, lines) {
      const { step, zm } = now();
      const alive = begin();
      const one = zm.queue[zm.at];
      const told = lines ? say(lines) : chime("right");
      one.gone = who + 1;
      zm.fed += 1;
      zm.ate.push(one);
      const all = step.things.filter((thing) => rules.wants(step, thing) === who).length;
      draw({ stage: "eat", faces: faces(step, who, "open"), puff: zm.puff.map((v, k) => (k === who ? Math.min(1, v + 1 / all) : v)), hand: false });
      await wait(EAT_MS);
      if (!alive()) return;
      draw({ faces: faces(step, who, "yum") });
      await Promise.all([wait(CHEW_MS), told]);
      if (alive()) next();
    }

    async function feed(who) {
      const cur = now();
      if (!cur || cur.zy.phase !== "prompt" || !["come", "here"].includes(cur.zm.stage)) return;
      const { zy, step, zm } = cur;
      const one = zm.queue[zm.at];
      speech.cancel();
      speech.unlock();
      if (rules.wants(step, one) === who) { eat(who); return; }
      const alive = begin();
      const sym = step.syms[who];
      if (!one.slip) zm.slips += 1; // the same thing given wrong twice is one slip
      one.slip = true;
      zm.wrong += 1;
      const lines = missed(zm.wrong === 1, [one.word, rules.notLine(sym)]);
      const told = say(lines);
      one.gone = who + 1;
      draw({ stage: "toss", faces: faces(step, who, "open") });
      await wait(EAT_MS);
      if (!alive()) return;
      one.gone = 0;
      if (step.syms.length === 1) { one.hat = true; zm.hat = one; }
      draw({ stage: "yuck", faces: faces(step, who, "yuck") });
      await Promise.all([told, wait(YUCK_MS)]);
      if (!alive()) return;
      if (step.syms.length === 1) next();
      else draw({ stage: "here", faces: faces(step) }); // back on its plate: the other monster
    }

    function full() {
      const { zy, step, zm } = now();
      zy.phase = "feedback";
      app.done(zy, step, { own: zm.slips <= rules.OWN, coin: zm.slips <= rules.COIN });
      show();
    }
    async function show() {
      const { step, zm } = now();
      const alive = begin();
      zm.ate = zm.ate.slice(0, SIX);
      draw({ stage: "full", faces: faces(step), out: 0, hat: null, hand: false });
      chime("hatch");
      await Promise.all([say([rules.LINES.full]), wait(FULL_MS)]);
      if (!alive()) return;
      draw({ stage: "burp", out: 0 });
      await wait(500);
      for (let i = 0; i < zm.ate.length; i += 1) {
        if (!alive()) return;
        draw({ out: i + 1 });
        chime("pop");
        await Promise.all([say([zm.ate[i].word]), wait(700)]);
      }
      if (alive()) say([rules.LINES.thanks]);
    }

    // ---------- taps ----------
    let dragged = 0;
    function tap(act, el) {
      const cur = now();
      if (!cur || Date.now() - dragged < 400) return;
      const { step, zm } = cur;
      const value = Number(el.dataset.value);
      if (act === "zm-mon") { feed(value); return; }
      if (value !== zm.at) return;
      if (step.syms.length === 1) feed(0);
      else if (zm.stage === "here") { speech.cancel(); speech.unlock(); speech.speakSeq([zm.queue[zm.at].word]); }
    }
    function again() {
      const cur = now();
      if (!cur) return;
      const { zy, step, zm } = cur;
      if (!["ask", "come", "here", "full", "burp"].includes(zm.stage)) return;
      speech.cancel();
      speech.unlock();
      if (zy.phase === "feedback") { show(); return; }
      const alive = begin();
      say(rules.askLines(step, zy.grade, zm.hand)).then(() => { if (alive()) { if (zm.at < 0 || zm.queue[zm.at].gone) next(); else here(); } });
    }
    // Put away and taken out again: the same thing stands in the middle and is said once more.
    function shown() {
      const cur = now();
      if (!cur) return;
      const { zy, step, zm } = cur;
      if (document.visibilityState === "hidden") { zm.run += 1; return; }
      if (zy.phase === "feedback") { draw({ stage: "burp", out: zm.ate.length }); return; }
      const one = zm.queue[zm.at];
      if (!one) { const alive = begin(); say(rules.askLines(step, zy.grade, zm.hand)).then(() => { if (alive()) next(); }); return; }
      const over = zm.ate.includes(one) || one.hat;
      if (!over) one.gone = 0;
      if (over || (one.slip && step.syms.length === 1)) next();
      else here();
    }

    // With two monsters a thing can also be carried to one of them.
    function drag(event) {
      const cur = now();
      const el = event.target.closest && event.target.closest(".zm-thing.now");
      if (!cur || !el || cur.step.syms.length < 2 || cur.zm.stage !== "here") return;
      const box = el.parentElement.getBoundingClientRect();
      const from = [event.clientX, event.clientY];
      let moved = false;
      const move = (e) => {
        if (e.pointerId !== event.pointerId) return;
        const [x, y] = [e.clientX - from[0], e.clientY - from[1]];
        if (!moved && Math.hypot(x, y) < 10) return;
        moved = true;
        el.classList.add("held");
        el.style.transform = `translate(${x}px, ${y}px)`;
      };
      const stop = (e) => {
        if (e.pointerId !== event.pointerId) return;
        ["pointermove", "pointerup", "pointercancel"].forEach((name) => document.removeEventListener(name, name === "pointermove" ? move : stop));
        el.classList.remove("held");
        el.style.transform = "";
        if (!moved) return;
        dragged = Date.now();
        const high = (e.clientY - box.top) / box.height;
        if (e.type === "pointerup" && now() && now().zm === cur.zm && high < 0.68 && high > -0.05) feed(e.clientX < box.left + box.width / 2 ? 0 : 1);
      };
      document.addEventListener("pointermove", move);
      document.addEventListener("pointerup", stop);
      document.addEventListener("pointercancel", stop);
    }
    document.addEventListener("pointerdown", drag);
    document.addEventListener("visibilitychange", shown);

    return { start, render, tap, again, feed };
  }
  return { create };
});
