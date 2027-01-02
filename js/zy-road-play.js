(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.zyRoadPlay = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // Runs 走到哪算哪 (js/zy-road.js) as one step of a round of 認識注音 (S.zy). app: what it needs of js/app.js, given there.
  //
  // stage  pick   the pet stands at a fork and the word is said; a tap takes a road
  //        go     it walks there
  //        there  the place, and who or what is there
  //        map    the walk of today, and the chest at its end
  const GO_MS = 950;
  const THERE_MS = 2600; // at least, so that the place is seen
  const CHEST_MS = 900;

  function create(app) {
    const { S, rules, art, speech, chime, missed, esc } = app;
    const now = () => { const zy = S.zy; const step = S.route === "zhuyin-play" && zy ? zy.steps[zy.at] : null; return step && step.type === "road" && zy.rd ? { zy, step, rd: zy.rd, fork: step.forks[zy.rd.at] } : null; };
    const wait = (ms) => new Promise((done) => { setTimeout(done, ms); });
    // A run ends with the next tap, with 下一題 and when the app is put away: nothing of it happens any more.
    function begin() {
      const { zy, rd } = now();
      rd.run += 1;
      const { run } = rd;
      return () => S.zy === zy && zy.rd === rd && rd.run === run && Boolean(now()) && document.visibilityState !== "hidden";
    }
    const say = (lines) => Promise.race([speech.speakSeq(lines), wait(9000 * lines.length)]);
    const isFree = (rd, step) => rd.at >= step.forks.length;
    const pic = (stop) => `<img src="img/zhuyin/${esc(stop.pic)}.webp" alt="" draggable="false">`;
    const pet = (pose) => esc(app.petSrc(pose));

    // ---------- drawing ----------
    function atFork(step, rd, fork) {
      const free = isFree(rd, step);
      const spots = art.spotsOf(step.whole, rd.signs.length);
      const signs = rd.signs.map((word, i) => {
        const [x, y, w, h, dir] = spots[i];
        const right = fork && word === fork.word;
        const cls = [free ? "gold" : "", rd.to === word ? "on" : "", rd.hint && right ? "hinted" : "", rd.shake === word ? "shake" : ""].filter(Boolean).join(" ");
        return `<button type="button" class="rd-sign ${cls}" data-act="rd-sign" data-key="${esc(word)}" aria-label="第 ${i + 1} 條路" style="${art.at(x, y, w, h)}">${art.sign(rules.stopOf(word), step.whole, dir, free)}${rd.hand && right ? `<span class="rd-hand${step.whole ? " far" : ""}">${art.HAND}</span>` : ""}</button>${free && !step.whole ? `<span class="rd-fog" style="${art.at(x - 4, y - 62, w + 8, 64)};--i:${i}">${art.fog}</span>` : ""}`;
      }).join("");
      const to = rd.to ? spots[rd.signs.indexOf(rd.to)] : null;
      const me = to ? `${art.at(step.whole ? (to[4] < 0 ? 4 : 276) : to[0] + to[2] / 2 - 30, step.whole ? 226 : to[1] + to[3] - 62, 60, 60)}` : art.at(32, 272, 120, 120);
      const ask = `<button type="button" class="rd-ask${rd.talk ? " talk" : ""}" data-act="zy-again" aria-label="再聽一次">${fork && !free && !rules.ruleOf(rd.level).alike ? pic(rules.stopOf(fork.word)) : ""}${art.SPEAKER}</button>`;
      return `${art.back(rd.here)}${art.roads(step.whole, rd.signs.length)}${step.whole ? art.post : ""}${signs}<span class="rd-me" style="${me}"><span><img src="${pet(rd.stage === "go" ? "jump" : "happy")}" alt="" draggable="false"></span></span>${ask}`;
    }
    function there(step, rd) {
      const stop = rules.stopOf(rd.to);
      return `${art.back(stop.place)}${art.ride(stop.place, pet(rd.lost ? "happy" : "jump"))}<span class="rd-friend" style="${art.at(142, 186, 190, 190)}"><span>${pic(stop)}</span></span><span class="rd-label">${art.label(stop, !step.whole)}</span>`;
    }
    function mapPage(rd) {
      const { paper, spots } = art.map(rd.walk);
      const stops = rd.walk.map((word, i) => { const stop = rules.stopOf(word); return `<button type="button" class="rd-stop${rd.said === i ? " said" : ""}" data-act="rd-stop" data-value="${i}" aria-label="${esc(word)}" style="${spots[i + 1]};--i:${i}"><span><img class="rd-there" src="img/places/${stop.place}-tall.webp" alt="" draggable="false">${pic(stop)}</span></button>`; }).join("");
      return `${paper}<span class="rd-from" style="${spots[0]}"><img src="${pet("jump")}" alt="" draggable="false"></span>${stops}<button type="button" class="rd-chest${rd.open ? " open" : ""}" data-act="rd-chest" aria-label="寶藏" style="${spots[spots.length - 1]}">${rd.open ? art.chest.open : art.chest.shut}</button>`;
    }
    function row(zy, rd) {
      const over = rd.stage === "map";
      return `<div class="btn-row zy-row${over ? " zy-row-go" : ""}"><button type="button" class="btn btn-ghost" data-act="zy-again">${app.ico("🔊", "再聽一次")}</button><button type="button" class="btn ${over ? "btn-primary ls-big" : "btn-ghost"} zy-skip" data-act="zy-next">${app.ico("➡️", "下一題")}</button></div>`;
    }
    // Each picture of the walk is an element of its own (data-scene), so that a new one comes in and the old one does not change.
    function scene(step, rd, fork) {
      const inner = rd.stage === "map" ? mapPage(rd) : rd.stage === "there" ? there(step, rd) : atFork(step, rd, fork);
      return `<div class="rd-stage s-${rd.stage}"><div class="rd-scene" data-scene="${rd.walk.length}-${rd.stage === "go" ? "pick" : rd.stage}">${inner}</div></div>`;
    }
    const dots = (step, rd) => { const all = step.forks.length + 1; const done = rd.stage === "map" ? all : rd.at; return `<p class="zm-dots" role="img" aria-label="第 ${Math.min(all, done + 1)} 個路口，共 ${all} 個">${Array.from({ length: all }, (_, i) => `<i class="${i < done ? "on" : ""}"></i>`).join("")}</p>`; };
    const inside = ({ zy, step, rd, fork }) => `${scene(step, rd, fork)}${dots(step, rd)}${row(zy, rd)}`;
    const render = (zy) => `<div data-screen="zhuyin-play" class="view zy rd" data-phase="${esc(zy.phase)}" data-step="road" data-stage="${esc(zy.rd.stage)}">${inside(now())}</div>`;
    function draw(change) {
      const cur = now();
      if (!cur) return;
      Object.assign(cur.rd, change);
      const page = document.querySelector(".view.rd");
      if (!page) { app.render(); return; }
      page.dataset.phase = cur.zy.phase;
      page.dataset.stage = cur.rd.stage;
      const old = page.querySelector(".rd-scene");
      const box = document.createElement("template");
      box.innerHTML = scene(cur.step, cur.rd, cur.fork);
      const fresh = box.content.querySelector(".rd-scene");
      if (old && old.dataset.scene !== fresh.dataset.scene) old.replaceWith(fresh);
      app.patch(page, inside(now()));
    }

    // ---------- the walk ----------
    function start(zy, step) {
      zy.phase = "prompt";
      zy.rd = { stage: "pick", at: 0, level: zy.grade, here: rules.START, signs: step.forks[0].signs, to: "", walk: [], misses: 0, own: 0, run: 0, hand: !app.knows("road"), first: !app.knows("road"), hint: false, shake: "", lost: false, talk: false, open: false, said: -1 };
      speech.fetchAhead(step.forks.flatMap((fork) => [rules.askLine(fork.word)].concat(rules.rightLines(fork.word))));
      // The places ahead, so that a road does not lead into an empty picture.
      const ahead = step.forks.flatMap((fork) => fork.signs.concat(fork.more)).concat(step.free).map(rules.stopOf);
      new Set(ahead.flatMap((stop) => [`img/zhuyin/${stop.pic}.webp`].concat(art.files(stop.place)))).forEach((src) => { new Image().src = src; });
      app.render();
      ask(rules.askLines(step.forks[0].word, zy.rd.first));
    }
    async function ask(lines) {
      const alive = begin();
      draw({ stage: "pick", to: "", shake: "", lost: false, talk: true });
      await say(lines);
      if (alive()) draw({ talk: false });
    }
    const askNow = () => { const { rd, step, fork } = now(); return isFree(rd, step) ? [rules.LINES.free] : rules.askLines(fork.word); };

    async function take(word) {
      const cur = now();
      if (!cur || cur.rd.stage !== "pick" || cur.rd.shake || !cur.rd.signs.includes(word)) return;
      const { zy, step, rd, fork } = cur;
      const free = isFree(rd, step);
      speech.cancel();
      speech.unlock();
      const right = free || word === fork.word;
      if (!free && !rd.misses) app.count(zy, zy.at + (rd.at + 1) / 20, step, fork.word, right);
      if (right && !free && !rd.misses) rd.own += 1;
      if (!right) rd.misses += 1;
      if (rd.misses > 1 && !right) { tell(word); return; }
      const alive = begin();
      draw({ stage: "go", to: word, lost: !right, talk: false, hand: false, hint: false });
      chime("pop");
      await wait(GO_MS);
      if (!alive()) return;
      draw({ stage: "there", walk: rd.walk.concat(word) });
      if (right && !free) chime("right");
      const lines = free ? [rules.seeLine(word)] : right ? rules.rightLines(word) : missed(true, rules.wrongLines(word, step.whole));
      await Promise.all([say(lines), wait(THERE_MS)]);
      if (alive()) on(word, right);
    }
    // A second wrong road at the same fork: no walk, the right sign lights up and waits for the tap.
    async function tell(word) {
      const { step, fork } = now();
      const alive = begin();
      draw({ shake: word, talk: false, hand: false });
      const lines = missed(false, rules.hintLines(fork.word, step.whole));
      await wait(600);
      if (!alive()) return;
      draw({ shake: "", hint: true, talk: true });
      await say(lines);
      if (alive()) draw({ talk: false });
    }
    function on(word, right) {
      const { step, rd, fork } = now();
      const here = rules.stopOf(word).place;
      if (isFree(rd, step)) { finish(); return; }
      if (!right) { draw({ stage: "pick", here, to: "", signs: rules.signsAfter(fork, word) }); ask(rules.askLines(fork.word)); return; }
      const at = rd.at + 1;
      draw({ stage: "pick", at, here, to: "", misses: 0, signs: at < step.forks.length ? step.forks[at].signs : step.free });
      ask(askNow());
    }
    async function finish() {
      const { zy, step } = now();
      const alive = begin();
      zy.phase = "feedback";
      draw({ stage: "map", lost: false });
      await wait(CHEST_MS);
      if (!alive()) return;
      open(zy, step);
      say([rules.LINES.map]);
    }
    function open(zy, step) {
      const { rd } = now();
      if (rd.open) return;
      draw({ open: true });
      chime("hatch");
      app.done(zy, step, { own: rd.own });
    }

    // ---------- taps ----------
    function tap(act, el) {
      const cur = now();
      if (!cur) return;
      if (act === "rd-sign") take(el.dataset.key);
      else if (cur.rd.stage === "map" && act === "rd-chest") { const again = cur.rd.open; open(cur.zy, cur.step); if (again) { speech.cancel(); speech.unlock(); say([rules.LINES.map]); } } else if (cur.rd.stage === "map" && act === "rd-stop") {
        speech.cancel();
        speech.unlock();
        open(cur.zy, cur.step);
        const alive = begin();
        draw({ said: Number(el.dataset.value) });
        say([cur.rd.walk[Number(el.dataset.value)]]).then(() => wait(500)).then(() => { if (alive()) draw({ said: -1 }); });
      }
    }
    function again() {
      const cur = now();
      if (!cur || !["pick", "map"].includes(cur.rd.stage)) return;
      speech.cancel();
      speech.unlock();
      if (cur.rd.stage === "pick") ask(askNow());
      else { open(cur.zy, cur.step); say([rules.LINES.map]); }
    }
    // 下一題: the chest is opened first; before the end the fork that waits counts as not known, as in the other games.
    function skip() {
      const { zy, step, rd, fork } = now();
      if (rd.stage === "map") open(zy, step);
      else if (rd.stage === "pick" && !isFree(rd, step) && !rd.misses) zy.log.push({ type: "road", own: false, sym: rules.stopOf(fork.word).sym });
    }
    // Put away and taken out again: the word is said once more, or the walk goes on.
    function shown() {
      const cur = now();
      if (!cur) return;
      const { zy, step, rd, fork } = cur;
      if (document.visibilityState === "hidden") { rd.run += 1; return; }
      if (rd.stage === "map") { open(zy, step); return; }
      if (rd.stage === "pick") { ask(askNow()); return; }
      if (rd.stage === "go") rd.walk = rd.walk.concat(rd.to);
      on(rd.to, isFree(rd, step) || rd.to === fork.word);
    }
    document.addEventListener("visibilitychange", shown);

    return { start, render, tap, again, skip };
  }
  return { create };
});
