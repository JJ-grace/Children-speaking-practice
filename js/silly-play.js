(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.sillyPlay = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // Runs 胡說機 (js/silly.js) as the small game S.game. app: what it needs of js/app.js, given there.
  //
  // phase  start   the button 轉一轉
  //        roll    the reels turn and stop one after the other, each says its word
  //        say     the whole sentence is said, and the microphone opens (or 「我來說」, or 開演 without one)
  //        play    the curtain is open: nothing is said by the friend but the prank, nobody listens
  //        photos  the three plays of the round; album: all plays seen so far; again: one of them once more
  //
  // The microphone is only ever open in 「say」, after the friend's own sentence has ended (askThenListen), and every
  // sound of the play comes after it has closed: the app cannot set off a play by itself.
  const ROLL_MS = 900; // all three turning
  const STOP_MS = 480; // at least, between two reels
  const LONG = 5600; // a play with its prank
  const SHORT = 4000; // turned round
  const AUTO_MS = 4000; // the second and third sentence turn by themselves when nobody presses
  const FRAME_MS = 30;
  // A recording has up to a second of quiet around its words: here the next thing comes right after them.
  const AMONG = { after: true, more: true };
  const STILLS = [1.2, 2.9, 3.9]; // with 減少動態效果: three pictures of the play instead

  const svg = (box, inner) => `<svg viewBox="0 0 ${box}" aria-hidden="true" focusable="false">${inner}</svg>`;
  const ICONS = {
    spin: svg("48 48", `<path d="M10 26a14 14 0 0 1 24-12M38 22a14 14 0 0 1-24 12" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><path d="M36 4v13H23ZM12 44V31h13Z" fill="currentColor"/>`),
    go: svg("64 48", `<path d="M4 4h56v8q-5 7-9 0q-5 7-10 0q-5 7-9 0q-5 7-10 0q-5 7-9 0q-5 7-9 0Z" fill="#ffd95f" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M4 12h12q2 18-8 32H4ZM60 12H48q-2 18 8 32h4Z" fill="#e0655f" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M26 20l14 9-14 9Z" fill="#fff"/>`),
    album: svg("56 48", `<rect x="4" y="5" width="48" height="38" rx="6" fill="#fff6e6" stroke="#7a5a48" stroke-width="4"/><rect x="11" y="12" width="15" height="11" rx="2" fill="#8cc8ee"/><rect x="30" y="12" width="15" height="11" rx="2" fill="#ffc46b"/><rect x="11" y="27" width="15" height="10" rx="2" fill="#a9dc9a"/><rect x="30" y="27" width="15" height="10" rx="2" fill="#f5a3b5"/>`),
  };
  const SWAP = svg("300 44", `<path d="M44 12Q150 52 256 12" fill="none" stroke="#7a5a48" stroke-width="13" stroke-linecap="round"/><path d="M44 12Q150 52 256 12" fill="none" stroke="#ffc93c" stroke-width="7" stroke-linecap="round"/><path d="M30 2l30 6-20 22ZM270 2l-30 6 20 22Z" fill="#ffc93c" stroke="#7a5a48" stroke-width="3.5" stroke-linejoin="round"/>`);

  function create(app) {
    const { S, silly, scene, speech, icons, esc, ico } = app;
    const KINDS = ["who", "verb", "thing"];
    const SETS = { who: Object.keys(silly.WHO), verb: Object.keys(silly.VERB), thing: Object.keys(silly.THING) };
    const game = () => (S.route === "game" && S.game && S.game.kind === "silly" ? S.game : null);
    const alive = (g, ticket) => game() === g && g.ticket === ticket;
    const awake = (g, ticket) => alive(g, ticket) && document.visibilityState !== "hidden";
    const here = (g) => (g.phase === "again" ? g.playing : g.half ? silly.turned(g.turns[g.turn]) : g.turns[g.turn]); // the sentence of now
    const stills = {}; // the pictures on the reels never change
    const item = (part) => stills[part] || (stills[part] = `<svg viewBox="-65 -81 130 157" aria-hidden="true" focusable="false">${scene.item(part)}</svg>`);

    function later(g, ms, go) {
      const { ticket } = g;
      setTimeout(() => { if (alive(g, ticket)) go(); }, ms);
    }

    const wait = (ms) => new Promise((done) => { setTimeout(done, ms); });

    // ---------- the round ----------
    function start(taskId, banked) {
      S.game = { kind: "silly", taskId, banked: !!banked, ticket: 0, turns: silly.pick(app.seen()), turn: 0, half: 0, phase: "start", stopped: 0, heard: 0, first: !app.seen().length };
      S.route = "game";
      app.render();
      speech.ready([silly.line(S.game.turns[0])]);
      return S.game.first ? [app.rule] : [];
    }

    function spin() {
      const g = game();
      if (!g || g.phase !== "start") return;
      speech.cancel();
      speech.unlock();
      g.ticket += 1;
      const { ticket } = g;
      g.phase = "roll";
      g.stopped = 0;
      const id = here(g);
      const words = silly.parts(id).map((part) => silly.NAME[part]);
      speech.ready(words.concat([silly.line(id), silly.line(silly.turned(id))]));
      app.render();
      app.chime("crank");
      const stop = (i) => {
        if (!alive(g, ticket)) return;
        if (i === words.length) { ask(g); return; }
        g.stopped = i + 1;
        stopReel(i, silly.parts(id)[i]);
        Promise.all([speech.speakSeq([words[i]], undefined, AMONG), wait(STOP_MS)]).then(() => stop(i + 1));
      };
      later(g, ROLL_MS, () => stop(0));
    }

    // The friend says the sentence, the pictures light up as they are said, then it is the child's turn.
    function ask(g) {
      g.ticket += 1;
      const { ticket } = g;
      g.phase = "say";
      g.then = "listen";
      const lines = [g.half ? silly.LINES.back : "", silly.line(here(g)), g.first && !g.turn && !g.half ? silly.LINES.turn : ""].filter(Boolean);
      const at = g.half ? 1 : 0;
      app.render();
      app.askThenListen(lines, () => awake(g, ticket), listen, () => {
        g.then = app.canHear() ? "tap" : "go";
        app.render();
      }, (all, flow) => speech.speakSeq(all, (part) => { if (part === at) mark("reading", true); }, flow));
      if (at === 0) mark("reading", true);
    }

    function listen(auto) {
      const g = game();
      if (!g || g.phase !== "say") return;
      g.ticket += 1;
      const { ticket } = g;
      speech.cancel();
      if (!auto) speech.unlock();
      app.openMic(auto, () => awake(g, ticket)).then((result) => {
        if (!alive(g, ticket)) return;
        heard(g, result || { ok: false, reason: "unsupported" }, auto);
      });
    }

    function heard(g, result, auto) {
      const test = typeof window.__BOBO_HEARD === "string" ? window.__BOBO_HEARD : "";
      app.noteMicMiss(test ? { ok: true } : result);
      // Words, or a voice without words the phone knows: both open the curtain.
      if (test || result.sound || (result.ok && result.transcript)) { g.heard += 1; open(g); return; }
      const why = result.ok ? "" : result.reason;
      if (auto && app.tapFirst(why)) {
        S.autoBlocked = true;
        g.then = "tap";
        app.render();
        speech.speak(app.tapLine);
        return;
      }
      if (app.hardFail(why)) { // no microphone after all: the button 開演
        g.then = "go";
        app.render();
        return;
      }
      // Nobody spoke: the friend says it, and the play comes anyway.
      g.ticket += 1;
      const { ticket } = g;
      g.then = "friend";
      app.render();
      mark("reading", true);
      speech.speakSeq([silly.line(here(g))], undefined, AMONG).then(() => { if (alive(g, ticket)) open(g); });
    }

    function open(g) {
      g.ticket += 1;
      g.phase = "play";
      g.playing = here(g);
      if (!g.half) app.note(g.playing);
      act(g, () => {
        if (!g.half) { turnRound(g); return; }
        g.half = 0;
        g.turn += 1;
        if (g.turn >= g.turns.length) { photos(g); return; }
        g.phase = "start";
        g.ticket += 1;
        app.render();
        speech.ready([silly.line(here(g))]);
        later(g, AUTO_MS, () => { if (document.visibilityState !== "hidden") spin(); });
      });
    }

    // The sounds of a play, and what comes after it.
    function act(g, then) {
      const back = silly.WHO[silly.parts(g.playing)[0]] === undefined;
      g.playMs = back ? SHORT : LONG;
      g.playAt = Date.now();
      app.render();
      app.chime(back ? "lit3" : "stroke");
      if (!back) later(g, scene.TB * 1000 - 120, () => speech.speakSeq([silly.PRANK[silly.parts(g.playing)[2]]], undefined, AMONG));
      later(g, g.playMs, then);
    }

    function turnRound(g) {
      g.half = 1;
      g.swapping = true;
      app.chime("pop");
      ask(g);
      setTimeout(() => { g.swapping = false; mark("swapping", false); }, 1100);
    }

    function photos(g) {
      g.ticket += 1;
      g.phase = "photos";
      app.bank(g);
      app.render();
      app.chime("task");
      speech.speak((g.heard ? [silly.LINES.praise] : []).concat(silly.LINES.photos));
    }

    function again(g, id) {
      const from = g.phase;
      speech.cancel();
      speech.unlock();
      g.ticket += 1;
      g.phase = "again";
      g.playing = id;
      act(g, () => { g.ticket += 1; g.phase = from; app.render(); });
      later(g, 300, () => speech.speakSeq([silly.line(id)], undefined, AMONG));
    }

    // ---------- taps ----------
    function tap(act, el) {
      const g = game();
      if (!g) return;
      if (act === "silly-spin") spin();
      if (act === "silly-say" && g.phase === "say" && g.then !== "friend") { g.then = "listen"; listen(false); }
      if (act === "silly-go" && g.phase === "say" && g.then === "go") { speech.cancel(); speech.unlock(); open(g); }
      if (act === "silly-look" && (g.phase === "photos" || g.phase === "album")) again(g, el.dataset.id);
      if (act === "silly-more" && g.phase === "photos") { g.ticket += 1; speech.cancel(); speech.unlock(); app.more(() => start(g.taskId, g.banked)); }
      if (act === "silly-next" && (g.phase === "photos" || g.phase === "album")) { g.ticket += 1; speech.cancel(); app.finish(); }
      if (act === "silly-photos" && g.phase === "album") { g.phase = "photos"; speech.cancel(); app.render(); }
      if (act === "silly-album" && g.phase === "photos") {
        g.phase = "album";
        g.page = silly.parts(g.turns[g.turns.length - 1])[1];
        app.render();
        speech.speak(silly.LINES.album);
      }
      if (act === "silly-page" && g.phase === "album") { g.page = el.dataset.id; speech.cancel(); app.render(); app.chime("pop"); }
    }

    // ---------- the page ----------
    function mark(name, on) {
      const el = document.querySelector(".sil-machine");
      if (el) el.classList.toggle(name, on);
    }

    function stopReel(i, part) {
      const el = document.querySelectorAll(".sil-reel")[i];
      if (!el) return;
      el.classList.remove("turning");
      el.classList.add("stopped");
      el.querySelector(".sil-strip").innerHTML = item(part);
    }

    function machine(g) {
      const ids = g.phase === "start" ? null : silly.parts(here(g));
      const kinds = g.half && g.phase !== "again" ? KINDS.slice().reverse() : KINDS;
      const reels = kinds.map((kind, i) => {
        const still = ids && (g.phase !== "roll" || i < g.stopped);
        // Before the first turn each reel shows one of its pictures; while it turns, all four and the first again.
        const shown = still ? item(ids[i]) : g.phase === "roll" ? SETS[kind].concat(SETS[kind][0]).map(item).join("") : item(SETS[kind][(g.turn + i + 1) % 4]);
        return `<div class="sil-reel sil-${kind}${still ? "" : g.phase === "roll" ? " turning" : ""}"><div class="sil-strip">${shown}</div></div>`;
      }).join("");
      return `<div class="sil-machine${g.swapping ? " swapping" : ""}" role="img" aria-label="${esc(ids && g.phase !== "roll" ? silly.line(here(g)) : "胡說機")}">
          <div class="sil-bulbs">${"<i></i>".repeat(11)}</div>
          <div class="sil-reels">${reels}</div>
          <div class="sil-arrow">${SWAP}</div>
        </div>`;
    }

    const big = (act, icon, words, cls) => `<button type="button" class="btn ls-big ${cls}" data-act="${act}"><span class="btn-ico" aria-hidden="true">${icon}</span><span class="btn-label">${words}</span></button>`;

    function dock(g) {
      if (g.phase === "start") return big("silly-spin", ICONS.spin, "轉一轉", "btn-primary");
      if (g.phase === "roll" || g.then === "friend") return `<span class="btn mic-ear ls-big"><span class="btn-ico" aria-hidden="true">${icons.svg("ear")}</span><span class="btn-label">先聽</span></span>`;
      if (g.then === "go") return big("silly-go", ICONS.go, "開演", "sil-go");
      return app.micSlot("silly");
    }

    const pet = (mood) => `<div class="sil-pet" aria-hidden="true">${app.petArt(mood)}</div>`;

    function photo(id, high, cls) {
      return `<button type="button" class="sil-photo${cls || ""}" data-act="silly-look" data-id="${id}" aria-label="${esc(silly.line(id))}再看一次">${scene.photo(...silly.parts(id), high)}</button>`;
    }

    function album(g) {
      const seen = new Set(app.seen());
      const cells = SETS.thing.flatMap((thing) => SETS.who.map((who) => {
        const id = `${who}-${g.page}-${thing}`;
        return seen.has(id) ? photo(id, 1.15, g.turns.includes(id) ? " fresh" : "") : `<span class="sil-photo none" aria-hidden="true">？</span>`;
      })).join("");
      const pages = SETS.verb.map((verb) => `<button type="button" class="sil-tab${verb === g.page ? " on" : ""}" data-act="silly-page" data-id="${verb}" aria-label="${silly.VERB[verb]}" aria-pressed="${verb === g.page}">${item(verb)}</button>`).join("");
      return `<div class="sil-album"><div class="sil-cells">${cells}</div><div class="sil-tabs">${pages}</div></div>`;
    }

    function render() {
      const g = S.game;
      const page = (phase, inner) => `<div data-screen="game" data-game="silly" data-phase="${phase}" class="view sil">${inner}</div>`;
      const next = `<button type="button" class="btn btn-primary" data-act="silly-next">${ico("➡️", "下一個")}</button>`;
      if (g.phase === "photos") {
        return page("photos", `<div class="sil-wall">${g.turns.map((id) => photo(id)).join("")}${pet("jump")}</div>
          <div class="sil-dock three">
            <button type="button" class="btn btn-ghost" data-act="silly-album"><span class="btn-ico" aria-hidden="true">${ICONS.album}</span><span class="btn-label">相簿</span></button>
            <button type="button" class="btn btn-ghost" data-act="silly-more"><span class="btn-ico" aria-hidden="true">${ICONS.spin}</span><span class="btn-label">再玩一次</span></button>
            ${next}
          </div>`);
      }
      if (g.phase === "album") {
        return page("album", `${album(g)}
          <div class="sil-dock two-of">
            <button type="button" class="btn btn-ghost" data-act="silly-photos" aria-label="回到今天的照片"><span class="btn-ico" aria-hidden="true">⬅️</span></button>
            ${next}
          </div>`);
      }
      const acting = g.phase === "play" || g.phase === "again";
      const live = g.phase === "say" && g.then === "listen" && app.recording();
      const talks = g.phase === "roll" || (g.phase === "say" && !live && g.then !== "go" && g.then !== "tap");
      return page(acting ? "play" : g.phase, `
        <div class="sil-stage${live ? " live" : ""}">
          <svg class="sil-pic" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"></svg>
          ${pet(acting ? "jump" : "happy")}
          ${talks ? `<div class="sil-says" aria-hidden="true">${icons.svg("speaker")}</div>` : ""}
          ${live ? app.micCue(true) : ""}
        </div>
        ${machine(g)}
        ${acting ? "" : `<div class="sil-dock">${dock(g)}</div>`}`);
    }

    // After every render: the curtain, or the play from where it is.
    let showing = 0;
    function mount() {
      const mine = ++showing;
      const pic = document.querySelector(".sil-pic");
      const g = game();
      if (!pic || !g) return;
      const stage = pic.parentElement;
      const draw = (inner) => {
        const W = stage.clientWidth || 357;
        const H = stage.clientHeight || 290;
        pic.setAttribute("viewBox", `0 0 ${W} ${H}`);
        pic.innerHTML = inner(W, H);
      };
      if (g.phase !== "play" && g.phase !== "again") { draw((W, H) => scene.curtain(W, H, 0)); return; }
      const play = silly.parts(g.playing);
      const still = app.still();
      const from = play[0] in silly.WHO ? scene.TB : 0.5; // when the friend starts to laugh
      const friend = stage.querySelector(".sil-pet");
      const last = g.playMs / 1000;
      let drawn = 0;
      const frame = () => {
        if (mine !== showing || !pic.isConnected) return;
        const t = Math.min(last, (Date.now() - g.playAt) / 1000);
        if (Date.now() - drawn >= FRAME_MS) {
          drawn = Date.now();
          const at = still ? STILLS[Math.min(STILLS.length - 1, Math.floor((t / last) * STILLS.length))] : t;
          draw((W, H) => scene.scene(...play, at, W, H) + scene.curtain(W, H, still ? 1 : Math.min(t / 0.45, (last - t) / 0.4)));
          if (friend) friend.classList.toggle("laughs", t > from && !still);
        }
        if (t < last) requestAnimationFrame(frame);
      };
      frame();
    }

    // One dot a sentence, six in all.
    function dots() {
      const g = game();
      if (!g) return "";
      const over = g.phase === "photos" || g.phase === "album" || g.phase === "again";
      const at = over ? g.turns.length * 2 : g.turn * 2 + g.half;
      return Array.from({ length: g.turns.length * 2 }, (_, i) => `<i class="${i < at ? "on" : i === at ? "now" : ""}"></i>`).join("");
    }

    return { start, tap, render, mount, dots };
  }

  return { create, ICONS };
});
