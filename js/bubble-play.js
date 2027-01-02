(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.bubblePlay = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // Runs 變身泡泡機 (js/bubble.js) as one step of a round of 學英文 (S.en). app: what it needs of js/app.js, given there.
  //
  // stage  come   the pet is itself again, the next order comes
  //        want   the order is said; a tap puts a picture into the machine
  //        no     something else was tapped: the pet is that for a moment, and hears what it is
  //        blow   the bubble grows round the pet
  //        pop    it has burst, the pet has changed
  //        free   the child mixes itself; then blow and pop again
  //        end    the album
  const COME_MS = 650;
  const NO_MS = 2200; // at least, so that what it turned into is seen
  const BLOW_MS = 1000;
  const POP_MS = 1900;
  const WHOLE_MS = 2900; // the order is complete: time to look at it

  function create(app) {
    const { S, rules, art, speech, chime, missed, esc } = app;
    const now = () => { const en = S.en; const step = S.route === "english-play" && en ? en.steps[en.at] : null; return step && step.type === "bubble" && en.bb ? { en, step, bb: en.bb, order: step.orders[en.bb.at], ask: (step.orders[en.bb.at] || { asks: [] }).asks[en.bb.ask] } : null; };
    const wait = (ms) => new Promise((done) => { setTimeout(done, ms); });
    // A run ends with the next tap that matters, with 下一題 and when the app is put away: nothing of it happens any more.
    function begin() {
      const { en, bb } = now();
      bb.run += 1;
      const { run } = bb;
      return () => S.en === en && en.bb === bb && bb.run === run && Boolean(now()) && document.visibilityState !== "hidden";
    }
    const say = (lines) => Promise.race([speech.speakSeq(lines), wait(9000 * lines.length)]);

    // ---------- the painted pets ----------
    // Each pet and fur is painted once. Until it is done, and where that cannot be done, the pet has its own fur.
    const painted = new Map();
    const PAINT_MS = 1500; // the longest the bubble waits for it
    const painting = new Map();
    const load = (src) => new Promise((done, fail) => { const pic = new Image(); pic.onload = () => done(pic); pic.onerror = fail; pic.src = src; });
    const blank = (size) => { const canvas = document.createElement("canvas"); canvas.width = size; canvas.height = size; return canvas; };
    function paint(id, fur) {
      const key = `${id} ${fur}`;
      if (!painting.has(key)) painting.set(key, make(key, id, fur));
      return painting.get(key);
    }
    async function make(key, id, fur) {
      try {
        const [pet, over] = await Promise.all([load(app.petSrc(id, "happy")), load(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(art.svgText(fur))}`)]);
        const canvas = art.paint(id, fur, { pet, over }, blank);
        const blob = canvas && await new Promise((done) => { canvas.toBlob(done); });
        if (blob) painted.set(key, URL.createObjectURL(blob));
      } catch (err) { painting.delete(key); }
      if (now()) draw();
    }
    const pet = (id, look) => art.pet(id, esc((look.fur && painted.get(`${id} ${look.fur}`)) || app.petSrc(id, "happy")), look);
    const asLook = (words) => Object.fromEntries(words.map((word) => [rules.kindOf(word), word]));

    // ---------- drawing ----------
    const pic = (word) => `<img src="img/zhuyin/${esc(app.picOf(word))}.webp" alt="" draggable="false">`;
    const at = (x, y, w, h) => `left:${(x / 3.4).toFixed(2)}%;top:${(y / 2.62).toFixed(2)}%;width:${(w / 3.4).toFixed(2)}%;height:${(h / 2.62).toFixed(2)}%`;
    const isFree = (bb) => bb.at >= rules.ORDERS;
    function scene(en, step, bb) {
      const n = rules.ruleOf(en.roundLevel).kinds.length;
      const k = n > 2 ? 0.74 : 0.9;
      const wide = (art.machineWidth(n) + 6) * k;
      const top = 250 - 188 * k;
      const inside = isFree(bb) ? rules.ruleOf(en.roundLevel).kinds.map((kind) => bb.mix[kind]) : bb.slots;
      const slots = Array.from({ length: n }, (_, i) => `<i class="bb-in${inside[i] ? " on" : ""}" style="${at(8 + (art.WIN * (i + 0.5) + 13 - 24) * k, top + (120 - 24) * k, 48 * k, 48 * k)}">${inside[i] ? pic(inside[i]) : ""}</i>`).join("");
      const look = bb.stage === "no" ? Object.assign({}, bb.look, { [rules.kindOf(bb.wrong)]: bb.wrong }) : bb.look;
      const size = n > 2 ? 128 : 156;
      const place = at(n > 2 ? 200 : 170, 250 - size * 0.93, size, size);
      const left = bb.stage === "want" && !isFree(bb) ? now().ask.want.length - bb.got.length : 0;
      const ask = `<button type="button" class="bb-ask${left ? " on" : ""}${bb.talk ? " talk" : ""}" data-act="en-again" aria-label="要什麼？再聽一次">${Array.from({ length: left || 1 }, (_, i) => `${i ? "<b>+</b>" : ""}${art.SPEAKER}`).join("")}</button>`;
      const tag = bb.tag ? `<span class="bb-tag"><b>${esc(bb.tag)}</b>${esc(app.zhOf(bb.tag))}</span>` : "";
      const big = bb.stage === "pop" && bb.whole;
      return `<div class="bb-stage ${bb.stage} n${n}">${art.ROOM}<div class="bb-board"><span class="bb-machine" style="${at(8, top, wide, 188 * k)}">${art.machine(n)}</span>${slots}<span class="bb-pet${big ? " big" : ""}${look.move && bb.stage !== "blow" ? ` mv-${look.move}` : ""}" style="${place}"><span class="bb-pose"><span class="bb-body">${pet(bb.pet, look)}</span></span></span><span class="bb-ball" style="${place}">${art.BALL}</span><span class="bb-pop" style="${place}">${bb.stage === "pop" ? art.BURST : ""}</span></div>${ask}${tag}</div>`;
    }
    const hinted = (bb, ask, word) => bb.stage === "want" && ask.want.includes(word) && !bb.got.includes(word);
    function shelf(en, step, bb, ask) {
      if (isFree(bb)) {
        const { kinds } = rules.ruleOf(en.roundLevel);
        return `<div class="bb-cards n6 free k${kinds.length}">${bb.free.map((list, i) => list.map((word) => `<button type="button" class="bb-card ${kinds[i]}${bb.mix[kinds[i]] === word ? " used" : ""}" data-act="bb-mix" data-key="${esc(word)}" aria-label="${esc(app.zhOf(word))}">${pic(word)}</button>`).join("")).join("")}</div>`;
      }
      return `<div class="bb-cards n${ask.cards.length}">${ask.cards.map((word) => `<button type="button" class="bb-card${bb.got.includes(word) ? " used" : ""}${bb.hint && hinted(bb, ask, word) ? " hinted" : ""}${bb.stage === "no" && bb.wrong === word ? " miss" : ""}" data-act="bb-card" data-key="${esc(word)}" aria-label="${esc(word)}">${pic(word)}${bb.hand && hinted(bb, ask, word) && ask.want.find((one) => !bb.got.includes(one)) === word ? `<span class="bb-hand">${art.HAND}</span>` : ""}</button>`).join("")}</div>`;
    }
    function album(bb) {
      const { parts, furs } = rules.page(bb.page);
      const seen = new Set(app.seen());
      const cells = parts.map((part) => `<span class="bb-head">${pic(part)}</span>${furs.map((fur) => {
        const id = `${part}+${fur}`;
        return seen.has(id) ? `<button type="button" class="bb-cell on${bb.newest === id ? " new" : ""}${bb.said === id ? " said" : ""}" data-act="bb-cell" data-key="${esc(id)}" aria-label="${esc(app.zhOf(part))}和${esc(app.zhOf(fur))}"><span>${pet(bb.pet, { part, fur })}</span></button>` : `<span class="bb-cell">?</span>`;
      }).join("")}`).join("");
      const turn = (by, name) => `<button type="button" class="bb-turn ${by < 0 ? "prev" : "next"}" data-act="bb-page" data-value="${by}" aria-label="${name}">${art.ARROW}</button>`;
      return `<div class="bb-album"><div class="bb-grid"><i></i>${furs.map((fur) => `<span class="bb-head">${pic(fur)}</span>`).join("")}${cells}</div>${turn(-1, "上一頁")}${turn(1, "下一頁")}<p class="bb-pages" aria-hidden="true">${Array.from({ length: rules.pages() }, (_, i) => `<i class="${i === bb.page ? "now" : ""}"></i>`).join("")}</p></div>`;
    }
    function row(en, bb) {
      const next = (big) => `<button type="button" class="btn ${big ? "btn-primary ls-big" : "btn-ghost"} zy-skip" data-act="en-next">${app.ico("➡️", "下一題")}</button>`;
      if (bb.stage === "end") return `<div class="btn-row zy-row zy-row-go"><button type="button" class="btn btn-ghost" data-act="bb-more"><span class="btn-ico" aria-hidden="true">${art.MIX}</span><span>再配一個</span></button>${next(true)}</div>`;
      return `<div class="btn-row zy-row"><button type="button" class="btn btn-ghost" data-act="en-again">${app.ico("🔊", "再聽一次")}</button>${next(false)}</div>`;
    }
    const inside = (en, step) => { const { bb, ask } = now(); return `${bb.stage === "end" ? album(bb) : scene(en, step, bb) + shelf(en, step, bb, ask)}${row(en, bb)}`; };
    const sizeOf = (bb) => { const { ask } = now(); return bb.stage === "end" ? "end" : isFree(bb) || ask.cards.length > 4 ? "six" : ""; };
    const render = (en, step) => `<div data-screen="english-play" class="view zy en bb ${sizeOf(en.bb)}" data-phase="${esc(en.phase)}" data-step="bubble" data-stage="${esc(en.bb.stage)}">${inside(en, step)}</div>`;
    function draw(change) {
      const cur = now();
      if (!cur) return;
      const { bb } = cur;
      const dots = bb.at;
      Object.assign(bb, change);
      const page = document.querySelector(".view.bb");
      if (!page || dots !== bb.at) { app.render(); return; }
      page.dataset.phase = cur.en.phase;
      page.dataset.stage = bb.stage;
      page.className = `view zy en bb ${sizeOf(bb)}`;
      app.patch(page, inside(cur.en, cur.step));
    }

    // ---------- the game ----------
    const fresh = () => ({ got: [], misses: 0, missed: false, hint: false, wrong: "", talk: false, tag: "", whole: false });
    function start(en, step) {
      en.phase = "prompt";
      en.bb = Object.assign({ stage: "come", at: 0, ask: 0, run: 0, slots: [], look: {}, pet: app.petId(), hand: !app.knows(), free: step.free, mix: {}, page: 0, newest: "", said: "", firsts: {} }, fresh());
      speech.fetchAhead(step.orders.flatMap((order) => rules.askLines(order.words)).concat(rules.LINES.done));
      step.orders.forEach((order) => { const { fur } = asLook(order.words); if (fur) paint(en.bb.pet, fur); });
      app.render();
      come(0);
    }
    async function come(i) {
      const alive = begin();
      draw(Object.assign({ stage: "come", at: i, ask: 0, slots: [], look: {}, mix: {} }, fresh()));
      await wait(i ? COME_MS : 250);
      if (alive()) want();
    }
    function want() {
      const { bb } = now();
      draw(Object.assign({}, fresh(), { stage: "want" }));
      if (isFree(bb)) tell([rules.LINES.free]);
      else tell(rules.askLines(now().ask.want, bb.hand && bb.at === 0 && bb.ask === 0));
    }
    async function tell(lines) {
      const alive = begin();
      draw({ stage: "want", talk: true });
      await say(lines);
      if (alive()) draw({ talk: false });
    }
    const left = () => { const { bb, ask } = now(); return ask.want.filter((word) => !bb.got.includes(word)); };

    // The first tap on an order counts for each word in it: right, or missed.
    function count(word, right) {
      const { en, bb } = now();
      const key = `${bb.at} ${word}`;
      if (bb.firsts[key] !== undefined) return;
      bb.firsts[key] = right;
      app.count(en, en.at + Object.keys(bb.firsts).length / 20, word, right);
    }
    function take(word) {
      const cur = now();
      if (!cur || cur.bb.stage !== "want" || isFree(cur.bb) || !cur.ask.cards.includes(word) || cur.bb.got.includes(word)) return;
      const { bb, ask } = cur;
      speech.cancel();
      speech.unlock();
      if (!ask.want.includes(word)) { wrong(word); return; }
      count(word, true);
      bb.got.push(word);
      bb.slots.push(word);
      const rest = left();
      draw({ hint: false, misses: 0, talk: false });
      if (rest.length) { chime("right"); tell(rules.rightLines(word, rest)); } else blow(bb.got.slice(), bb.ask + 1 >= cur.order.asks.length);
    }
    async function wrong(word) {
      const { bb } = now();
      const alive = begin();
      const rest = left();
      rest.forEach((one) => count(one, false));
      bb.misses += 1;
      const first = !bb.missed;
      bb.missed = true;
      const { fur } = asLook([word]);
      if (fur) paint(bb.pet, fur);
      draw({ stage: "no", wrong: word, tag: word, talk: false, hand: false });
      const told = say(missed(first, rules.wrongLines(word)));
      await Promise.all([told, wait(NO_MS)]);
      if (!alive()) return;
      draw({ hint: bb.misses > 1, wrong: "", tag: "" });
      tell(bb.misses > 1 ? rules.hintLines(rest[0]) : rules.askLines(rest));
    }
    async function blow(words, whole) {
      const alive = begin();
      draw({ stage: "blow", talk: false, hand: false, tag: "" });
      chime("crank");
      const { bb } = now();
      const look = Object.assign({}, bb.look, asLook(words));
      await Promise.all([wait(BLOW_MS), look.fur ? Promise.race([paint(bb.pet, look.fur), wait(PAINT_MS)]) : null]);
      if (!alive()) return;
      if (whole) {
        const pair = rules.pairOf(Object.values(look));
        bb.newest = pair;
        app.keep(pair);
        if (!isFree(bb)) app.orderDone(!Object.keys(bb.firsts).some((key) => key.startsWith(`${bb.at} `) && !bb.firsts[key]), bb.at + 1 >= rules.ORDERS);
      }
      draw({ stage: "pop", look, whole });
      chime(whole ? "hatch" : "right");
      await Promise.all([say(rules.popLines(whole ? Object.values(look) : words, whole)), wait(whole ? WHOLE_MS : POP_MS)]);
      if (alive()) after();
    }
    // What follows a pet that has changed: the next word of the order, the next order, the album.
    function after() {
      const { bb } = now();
      if (isFree(bb)) { end(); return; }
      if (bb.whole) { come(bb.at + 1); return; }
      bb.ask += 1;
      want();
    }

    // The child mixes: each tap says what it is, and the last one starts the machine.
    async function mix(word) {
      const cur = now();
      if (!cur || cur.bb.stage !== "want" || !isFree(cur.bb) || !cur.bb.free.flat().includes(word)) return;
      const { en, bb } = cur;
      speech.cancel();
      speech.unlock();
      const alive = begin();
      const kind = rules.kindOf(word);
      if (kind === "fur") paint(bb.pet, word);
      draw({ mix: Object.assign({}, bb.mix, { [kind]: word }), tag: word, talk: false });
      chime("pop");
      await say(rules.wrongLines(word));
      const all = rules.ruleOf(en.roundLevel).kinds.map((one) => bb.mix[one]);
      if (alive() && all.every(Boolean)) blow(all, true);
    }
    async function end() {
      const { en, bb } = now();
      en.phase = "feedback";
      const first = !bb.ended;
      bb.ended = true;
      const page = rules.pageOf(bb.newest);
      furs(page);
      draw({ stage: "end", page, said: "" });
      chime("got");
      if (first) { begin(); say([rules.LINES.album]); }
    }
    const furs = (page) => { const { bb } = now(); const seen = app.seen(); rules.page(page).furs.forEach((fur) => { if (seen.some((id) => id.endsWith(`+${fur}`))) paint(bb.pet, fur); }); };
    function more() {
      const { en, bb } = now();
      speech.cancel();
      speech.unlock();
      bb.free = rules.deal(en.roundLevel, null, bb.free.flat(), bb.pet);
      come(rules.ORDERS);
    }

    // ---------- taps ----------
    function tap(act, el) {
      const cur = now();
      if (!cur) return;
      if (act === "bb-card") take(el.dataset.key);
      else if (act === "bb-mix") mix(el.dataset.key);
      else if (cur.bb.stage !== "end") return;
      else if (act === "bb-more") more();
      else if (act === "bb-page") { const page = (cur.bb.page + Number(el.dataset.value) + rules.pages()) % rules.pages(); furs(page); draw({ page, said: "" }); chime("dot"); } else if (act === "bb-cell") {
        speech.cancel();
        speech.unlock();
        const alive = begin();
        draw({ said: el.dataset.key });
        say(rules.popLines(el.dataset.key.split("+"))).then(() => { if (alive()) draw({ said: "" }); });
      }
    }
    function again() {
      const cur = now();
      if (!cur || cur.bb.stage !== "want") return;
      speech.cancel();
      speech.unlock();
      tell(isFree(cur.bb) ? [rules.LINES.free] : rules.askLines(left()));
    }
    // Put away and taken out again: the order is said once more, with what already lies in the machine.
    function shown() {
      const cur = now();
      if (!cur) return;
      const { bb } = cur;
      if (document.visibilityState === "hidden") { bb.run += 1; return; }
      if (bb.stage === "end") return;
      if (bb.stage === "pop") { after(); return; }
      if (bb.stage === "blow") { if (isFree(bb)) blow(Object.values(bb.mix), true); else blow(bb.got.slice(), bb.ask + 1 >= cur.order.asks.length); return; }
      draw({ wrong: "", tag: "", talk: false });
      if (isFree(bb)) { draw({ stage: "want", mix: {} }); tell([rules.LINES.free]); } else tell(rules.askLines(left()));
    }
    document.addEventListener("visibilitychange", shown);

    // One dot for each order, and one for the child's own.
    const dots = (line) => { const cur = now(); return cur ? line(rules.ORDERS + 1, cur.bb.stage === "end" ? rules.ORDERS + 1 : cur.bb.at) : ""; };
    // 下一題 before the album: an order that lies there unanswered counts as not known, as in the other games.
    const skip = () => { const { en, bb, ask } = now(); if (!isFree(bb) && bb.stage === "want") ask.want.forEach((word) => { if (bb.firsts[`${bb.at} ${word}`] === undefined) en.log.push({ type: "bubble", own: false, sym: word }); }); };
    return { start, render, tap, again, dots, skip };
  }
  return { create };
});
