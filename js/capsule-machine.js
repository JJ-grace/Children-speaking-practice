(function (root, factory) {
  const node = typeof module === "object" && module.exports;
  const api = node
    ? factory(require("./toy-play.js"), require("./wear-art.js"), require("./mascot.js"), require("./icons.js"))
    : factory(root.BOBO.toyPlay, root.BOBO.wearArt, root.BOBO.mascot, root.BOBO.icons);
  if (node) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.capsuleMachine = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (play, wearArt, mascot, icons) {
  // The page of the 扭蛋機 (TY, 2026-12-28: 「好，照圖做」). The machine is a creature: its nose is the knob and it
  // spits the capsule out of its mouth. The glass holds one capsule for each thing the child does not have yet.
  // Nothing on the page needs reading: a hand shows where to tap.
  //
  // Steps (phase): "" the machine waits; "turn" the coin goes in, the nose turns, the capsule comes to the
  // front; "shut" it lies there with the shadow of the thing in it; "lit" after the tap: light through the gap,
  // one colour for each number of stars, the same as for the eggs; "open" by itself a moment later (TY, 2026-12-28:
  // 「扭蛋按1下就打開」): the pet plays with the toy or wears the new thing at once.
  // It says "tap", never "shake": a child would shake the phone.
  //
  // What was drawn is already kept (js/capsule.js turn), so the page may be drawn again in any phase.
  // The machine's own units are 320 x 450. Pictures: scripts/capsule_art/machine.py.
  const { clamp, lerp, ease, spring, add, dice } = play;
  const IMG = "img/capsule/";
  const COLOURS = ["pink", "yellow", "mint", "blue", "lilac", "orange"];
  const FACES = ["eyes", "squeeze", "smile", "sleep"];
  const TURN = 3; // seconds
  const LIT = 0.35; // the light grows
  const GLOW = 0.75; // then it opens
  const READY = 1; // the buttons can be pressed: not by a quick second tap on the capsule
  const part = (t, a, b) => clamp((t - a) / (b - a));

  const STAR = `<svg viewBox="0 0 40 40"><path d="M20 3l5.300 11 12 1.600-8.800 8.400 2.200 12L20 30.200 9.300 36l2.200-12L2.700 15.600l12-1.600z" fill="#f8c74f" stroke="#b8823a" stroke-width="2" stroke-linejoin="round"/></svg>`;
  const HAND = `<svg viewBox="0 0 64 64"><path d="M24 34V12c0-6 9-6 9 0v16l14 4c5 1.500 7 5 6 10l-2 10c-1 5-4 8-9 8H31c-4 0-6-1.500-8-5l-9-13c-3-5 4-9 7-5z" fill="#fffaf2" stroke="#7b5a45" stroke-width="3" stroke-linejoin="round"/><path d="M33 28v8M41 31v7" stroke="#7b5a45" stroke-width="2.400" stroke-linecap="round"/></svg>`;

  // ---- the capsules in the glass: balls that fall, lie on each other and are thrown about ----
  const GLASS = { x: 160, y: 150, rx: 129, ry: 110, floor: 223 };
  const radius = (n) => (n < 8 ? 31 : n > 24 ? 15.5 : n > 14 ? 19.5 : 22);

  const RESTING = new Map();

  function balls(count) {
    const r = radius(count);
    const roll = dice(21);
    const list = Array.from({ length: count }, (_, i) => ({ x: 75 + (i % 5) * 42 + roll() * 8, y: 60 + Math.floor(i / 5) * 34, vx: 0, vy: 0, turn: roll() * 50 - 25, colour: COLOURS[(i * 5 + Math.floor(i / 6)) % 6] }));
    function step(dt, thrown, t) {
      list.forEach((b) => {
        b.vy += 900 * dt;
        if (thrown) {
          b.vx += Math.sin(t * 19 + b.y * 0.04) * 2300 * dt + (roll() - 0.5) * 2600 * dt;
          b.vy -= roll() * 2500 * (b.y > 150 ? 1 : 0.2) * dt;
        }
        b.vx *= 0.993;
        b.vy *= 0.997;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
      });
      for (let round = 0; round < 5; round += 1) {
        for (let i = 0; i < list.length; i += 1) {
          for (let j = i + 1; j < list.length; j += 1) {
            const a = list[i];
            const b = list[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const apart = dx * dx + dy * dy;
            if (apart >= 4 * r * r) continue;
            const d = Math.sqrt(apart) || 0.01;
            const push = (2 * r - d) / 2;
            const nx = dx / d;
            const ny = dy / d;
            a.x -= nx * push; a.y -= ny * push;
            b.x += nx * push; b.y += ny * push;
            const v = ((b.vx - a.vx) * nx + (b.vy - a.vy) * ny) * 0.55;
            if (v < 0) { a.vx += v * nx; a.vy += v * ny; b.vx -= v * nx; b.vy -= v * ny; }
          }
        }
        list.forEach((b) => {
          const ex = GLASS.rx - r;
          const ey = GLASS.ry - r;
          const dx = (b.x - GLASS.x) / ex;
          const dy = (b.y - GLASS.y) / ey;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d > 1) {
            const l = Math.sqrt((dx / ex) ** 2 + (dy / ey) ** 2);
            const nx = dx / ex / l;
            const ny = dy / ey / l;
            b.x = GLASS.x + (dx / d) * ex;
            b.y = GLASS.y + (dy / d) * ey;
            const v = b.vx * nx + b.vy * ny;
            if (v > 0) { b.vx -= 1.3 * v * nx; b.vy -= 1.3 * v * ny; }
          }
          if (b.y > GLASS.floor - r) { b.y = GLASS.floor - r; if (b.vy > 0) b.vy *= -0.2; b.vx *= 0.94; }
        });
      }
      list.forEach((b) => { b.turn += ((b.vx * dt) / r) * 40; });
    }
    // How they come to rest is worked out once for each number of them.
    if (!RESTING.has(count)) {
      for (let i = 0; i < 600; i += 1) step(1 / 150, false, 0);
      RESTING.set(count, list.map((b) => ({ x: b.x, y: b.y, turn: b.turn })));
    }
    RESTING.get(count).forEach((at, i) => Object.assign(list[i], at, { vx: 0, vy: 0 }));
    return { r, list, step };
  }

  // The dark shape in the capsule: the child may guess before it opens.
  function shape(prize) {
    if (prize.pet) return `<img src="${mascot.petSrc(prize.pet.id, "happy")}" alt="">`;
    return prize.item.kind === "toy" ? play.thumb(prize.item.art) : wearArt.thumb(prize.item);
  }

  // stage: the empty element of the page. state:
  //   phase, count (things left to get), coins, cost,
  //   prize: { item } or { pet } (everything collected: one of the child's own pets says hello),
  //   friends: [{ id, wear }] the pet that plays first, pets: every pet { id, wear }, still: less motion.
  // on: { landed(), sound(name) }.
  function mount(stage, state, on) {
    const view = stage.ownerDocument.defaultView;
    const W = stage.clientWidth || 375;
    // Without the strip of the home indicator, which is the padding of the stage.
    const H = (stage.clientHeight || 468) - (parseFloat(view.getComputedStyle(stage).paddingBottom) || 0);
    const free = state.count === 0;
    const poor = !free && state.coins < state.cost;
    const h = Math.max(180, Math.min(H - 92, W * 1.17));
    const u = h / 450;
    const w = 320 * u;
    const top = Math.max(0, (H - 92 - h) / 2);
    const left = (W - w) / 2;
    const midX = W / 2;
    stage.textContent = "";
    const html = (parent, tag, cls, style, inner) => { const el = add(parent, tag, cls, style); if (inner) el.innerHTML = inner; return el; };
    const button = (cls, act, label, style, inner) => {
      const el = html(stage, "button", cls, style, inner);
      el.type = "button";
      el.dataset.act = act;
      el.setAttribute("aria-label", label);
      return el;
    };
    const img = (name, cls) => `<img class="${cls || ""}" src="${IMG}${name}.webp" alt="" draggable="false">`;

    // the machine
    html(stage, "span", "cm-shadow", { left: `${left + w * 0.02}px`, top: `${top + h * 0.925}px`, width: `${w * 0.96}px`, height: `${h * 0.1}px` });
    const machine = button("cm", "spin", free ? "轉一次，不用金幣" : `轉一次扭蛋，${state.cost} 枚金幣`, { left: `${left}px`, top: `${top}px`, width: `${w}px`, height: `${h}px` }, img("m-back", "full"));
    const pets = free ? state.pets.slice(0, 6) : [];
    const box = balls(free ? pets.length : state.count);
    const size = 2 * box.r * u * 1.03;
    const capsules = box.list.map((ball, i) => {
      const el = html(machine, "span", "cm-ball", { width: `${size}px`, height: `${size}px` }, img(`cap-${ball.colour}`) + (free ? `<img class="cm-in" src="${mascot.petSrc(pets[i].id, "happy")}" alt="" draggable="false">` : ""));
      if (free) ball.turn = 0;
      return el;
    });
    machine.insertAdjacentHTML("beforeend", img("m-front", "full") + FACES.map((face) => img(`m-${face}`, `full face-${face}`)).join("") + img("m-shut", "full mouth-shut") + img("m-open", "full mouth-open"));
    const nose = html(machine, "span", "cm-nose", { left: "34.5%", top: `${h * 0.704 - w * 0.155}px`, width: "31%" }, img("nose"));
    const face = (name) => { machine.dataset.face = name; };
    const mouth = (open) => { machine.dataset.mouth = open ? "open" : "shut"; };
    const rest = free ? "smile" : poor ? "sleep" : "eyes";
    face(rest);
    mouth(false);
    const price = free ? null : button(`cm-price${poor ? " poor" : ""}`, "spin", `轉一次，${state.cost} 枚金幣`, {}, `${icons.svg("coin")}<span>${state.cost}</span>`);
    const book = button("cm-book", "collection", "看我的玩具", {}, icons.svg("album"));
    book.dataset.id = "toys";
    if (free) box.list.forEach((b) => { b.turn = 0; });
    const lay = () => box.list.forEach((b, i) => play.put(capsules[i], b.x * u - size / 2, b.y * u - size / 2, 1, free ? 0 : b.turn));
    lay();

    // the capsule in front, and what is in it
    const S = Math.min(W * 0.58, H * 0.42);
    const midY = H * 0.47;
    const veil = add(stage, "div", "cm-veil");
    const rays = add(stage, "span", "cm-rays");
    Object.assign(rays.style, { left: `${midX - S * 1.9}px`, width: `${S * 3.8}px`, height: `${S * 3.8}px` });
    let front = null;
    let show = null;
    let toy = null;
    const more = [];
    const hand = html(stage, "span", "cm-hand", {}, HAND);
    hand.setAttribute("aria-hidden", "true");
    const stars = () => (state.prize.item ? state.prize.item.stars : 0);

    // Which capsule goes: the one nearest the way out. Its colour is the colour of the one in front.
    let gone = 0;
    box.list.forEach((b, i) => { const far = (q) => Math.hypot(q.x - 160, q.y - 223); if (far(b) < far(box.list[gone])) gone = i; });
    const colour = box.list.length ? box.list[gone].colour : "pink";

    function putFront() {
      const el = button("cm-front", "capsule-tap", "打開扭蛋", { left: `${midX - S / 2}px`, top: `${midY - S / 2}px`, width: `${S}px`, height: `${S}px` },
        `<span class="cm-glow"></span>${img(`big-${colour}-in`)}<span class="cm-shape">${shape(state.prize)}</span>${img(`big-${colour}-lo`)}<span class="cm-seam"></span>${img("big-up", "cm-lid")}`);
      el.dataset.stars = stars() || 1;
      stage.insertBefore(el, hand);
      const q = (sel) => el.querySelector(sel);
      front = { el, glow: q(".cm-glow"), seam: q(".cm-seam"), lid: q(".cm-lid"), shape: q(".cm-shape") };
      // Loaded while the capsule is on its way, so the toy is there when it opens.
      if (state.prize.item && state.prize.item.kind === "toy") play.pictures(state.prize.item.art, state.friends).forEach((src) => { new view.Image().src = src; });
    }

    function putShow() {
      const { item, pet } = state.prize;
      rays.dataset.stars = stars() || 1;
      show = add(stage, "div", "cm-show");
      stage.insertBefore(show, hand);
      const low = H > 560 ? 0 : 1;
      if (item && item.kind === "toy") {
        const wide = Math.min(W - 24, H - 210, 384);
        Object.assign(show.style, { width: `${wide}px`, height: `${wide}px`, left: `${midX - wide / 2}px`, top: `${H - (low ? 134 : 164) - wide}px` });
        show.dataset.act = "toy-again";
        toy = play.mount(show, item.art, state.friends, { size: wide, still: state.still });
      } else {
        const wide = Math.min(W * 0.66, H * 0.5);
        Object.assign(show.style, { width: `${wide}px`, height: `${wide}px`, left: `${midX - wide / 2}px`, top: `${H * 0.43 - wide / 2}px` });
        const who = pet || state.friends[0];
        show.innerHTML = mascot.petHtml(who.id, "jump", item ? Object.assign({}, who.wear, { [item.slot]: item.id }) : who.wear);
      }
      if (item) {
        const row = html(stage, "div", "cm-stars", { top: `${H - (low ? 124 : 146)}px` }, STAR.repeat(item.stars));
        row.setAttribute("role", "img");
        row.setAttribute("aria-label", `${item.name}，${item.stars} 顆星`);
        more.push(row);
        const icon = item.kind === "toy" ? play.thumb(item.art) : wearArt.thumb(item);
        more.push(button("cm-use", "capsule-use", item.kind === "toy" ? "拿去玩" : "穿上去", {}, `${icon}<img src="${mascot.petSrc(state.friends[0].id, "happy")}" alt="">`));
      }
      const done = state.count === 0; // nothing left to get: the next turn costs nothing
      more.push(button(`cm-more${item ? "" : " alone"}${!done && state.coins < state.cost ? " poor" : ""}`, "spin-again", done ? "再轉一次" : `再轉一次，${state.cost} 枚金幣`, {}, `${img("nose")}${done ? "" : `${icons.svg("coin")}<span>${state.cost}</span>`}`));
    }

    // ---- motion ----
    let phase = "";
    let since = 0;
    let frame = 0;
    let last = 0;
    let made = {};
    const once = (key, fn) => { if (!made[key]) { made[key] = true; fn(); } };
    let quiet = false; // while a page that was drawn again is put back where it was
    let stopped = false;
    const sound = (name) => { if (on && on.sound && !quiet) on.sound(name); };

    function pointTo(x, y, t) {
      hand.style.display = "";
      const press = Math.max(0, Math.sin(t * 3.4)) ** 6;
      play.put(hand, x - 28, y + 6 - 6 * press, 1 - 0.1 * press);
    }

    function draw(t, dt) {
      hand.style.display = "none";
      if (phase === "") {
        if (t > 0.9 && !poor) pointTo(midX, top + h * 0.704, t);
        return;
      }
      if (phase === "turn") {
        const thrown = t > 0.5 && t < 1.8;
        if (t > 0.5) { for (let i = 0; i < 3; i += 1) box.step(Math.min(dt, 0.034) / 3, thrown, t); lay(); }
        if (coin) {
          const k = part(t, 0, 0.48);
          play.put(coin, lerp(midX - 46, midX - 20, ease(k)) + Math.sin(k * 3.1) * W * 0.4, lerp(H - 70, top + h * 0.055 - 26, ease(k)), 1, k * 520, Math.abs(Math.cos(k * 9)) * 0.8 + 0.2);
          coin.style.display = k < 1 ? "" : "none";
        }
        if (t > 0.5) once("turn1", () => sound("turn"));
        if (t > 1.2) once("turn2", () => sound("turn"));
        nose.style.transform = `rotate(${180 * (ease(part(t, 0.5, 1.1)) + ease(part(t, 1.2, 1.8)))}deg)`;
        face(t < 0.45 ? rest : t < 1.95 ? "squeeze" : t < 2.3 ? "eyes" : "smile");
        mouth(t > 1.85 && t < 2.45);
        const puff = Math.sin(part(t, 1.6, 2) * 3.14) * 0.045;
        machine.style.transform = `rotate(${thrown ? Math.sin(t * 34) * 1.5 : 0}deg) scale(${1 + puff},${1 - puff})`;
        const f = part(t, 1.93, TURN);
        if (f > 0) {
          once("out", () => { putFront(); sound("pop"); });
          if (capsules[gone]) capsules[gone].style.visibility = "hidden";
          const small = 2 * box.r * u * 1.1;
          const floor = top + h * 0.98 - small * 0.6;
          let y;
          if (f < 0.24) y = lerp(top + h * 0.835, floor, (f / 0.24) ** 2);
          else if (f < 0.62) { const q = (f - 0.24) / 0.38; y = lerp(floor, midY + H * 0.16, q) - 0.8 * H * q * (1 - q); }
          else if (f < 0.86) { const q = (f - 0.62) / 0.24; y = lerp(midY + H * 0.16, midY + 10, q) - 0.2 * H * q * (1 - q); }
          else y = lerp(midY + 10, midY, ease((f - 0.86) / 0.14));
          front.el.style.transformOrigin = "50% 50%";
          play.put(front.el, 0, y - midY, lerp(small / S, 1, ease(clamp(f * 1.08))), (1 - ease(f)) * -420);
          veil.style.opacity = ease(part(t, 2.35, 2.95));
          [price, book].forEach((el) => { if (el) el.style.opacity = 1 - part(t, 1.9, 2.3); });
        }
        if (f >= 1) go("shut");
        return;
      }
      if (phase === "shut") {
        front.el.style.transformOrigin = "50% 92%";
        play.put(front.el, 0, 0, 1, Math.sin(t * 9) * 7 * Math.exp(-t * 1.7) + (t > 3 ? Math.sin(t * 2.2) * 2.5 : 0));
        if (t > 0.5) pointTo(midX + S * 0.2, midY + S * 0.18, t);
        return;
      }
      if (phase === "lit") {
        const k = ease(part(t, 0, LIT));
        play.put(front.el, 0, 0, 1, Math.sin(t * 30) * 9 * Math.max(0, 1 - t / 0.45));
        front.glow.style.opacity = 0.18 + 0.6 * k + 0.12 * Math.sin(t * 4) * k;
        front.seam.style.opacity = k;
        front.lid.style.transform = `translateY(${-S * 0.04 * k}px) rotate(${2.5 * k}deg)`;
        front.shape.style.opacity = 0.4 - 0.1 * k;
        if (t > GLOW) go("open");
        return;
      }
      // open
      if (t > READY && !state.still) once("ready", ready);
      rays.style.opacity = clamp(t / 0.2) * (1 - 0.35 * part(t, 1, 1.6));
      rays.style.transform = `rotate(${t * 14}deg) scale(${0.5 + 0.5 * ease(clamp(t / 0.4))})`;
      flash.style.opacity = t < 0.05 ? t / 0.05 : Math.max(0, 1 - (t - 0.05) / 0.3) * 0.9;
      front.el.style.display = "none";
      show.style.transform = `scale(${spring(clamp((t + 0.02) / 0.5)).toFixed(3)})`;
      const s = clamp((t - 0.6) / 0.3);
      const b = ease(clamp((t - 0.8) / 0.35));
      more.forEach((el) => {
        el.style.opacity = el.classList.contains("cm-stars") ? s : b;
        el.style.transform = el.classList.contains("cm-stars") ? `scale(${0.4 + 0.6 * spring(s)})` : `translateY(${(1 - b) * 40}px)`;
      });
      if (t > 1.6 && !state.still) more.forEach((el) => { el.style.transform = ""; });
    }

    let coin = null;
    let flash = null;
    const ready = () => more.forEach((el) => { el.disabled = false; });

    function go(next) {
      phase = next;
      since = 0;
      stage.dataset.phase = next || "idle";
      stage.scrollTop = stage.scrollLeft = 0;
      if (next === "turn") {
        made = {};
        machine.disabled = true;
        if (price) price.disabled = true;
        book.disabled = true;
        if (!free) coin = html(stage, "span", "cm-coin", {}, icons.svg("coin"));
        if (state.still) { putFront(); go("shut"); }
      } else if (next === "shut") {
        veil.style.opacity = 1;
        if (!front) putFront();
        front.shape.style.opacity = 0.4;
        [machine, price, book].forEach((el) => { if (el) { el.disabled = true; el.style.visibility = "hidden"; } });
        if (coin) { coin.remove(); coin = null; }
        if (on && on.landed) on.landed();
      } else if (next === "lit") {
        sound(`lit${stars() || 1}`);
      } else if (next === "open") {
        flash = add(stage, "div", "cm-flash");
        rays.style.top = `${midY * 0.9 - S * 1.9}px`;
        putShow();
        front.el.disabled = true;
        made.ready = false;
        more.forEach((el) => { if (el.tagName === "BUTTON") el.disabled = true; });
        if (state.still) view.setTimeout(ready, READY * 1000);
        if (on && on.opened && !quiet) on.opened();
      }
      if (state.still) draw(next === "" ? 1 : 9, 0);
    }

    function tick(now) {
      if (!stage.isConnected) { stop(); return; }
      const dt = last ? (now - last) / 1000 : 0;
      last = now;
      since += dt;
      draw(since, dt);
      if (!stopped) frame = view.requestAnimationFrame(tick);
    }

    function stop() {
      stopped = true;
      view.cancelAnimationFrame(frame);
      if (toy) toy.stop();
    }

    // The page was drawn again in the middle: go on from there. A turn that was running counts as done.
    if (["turn", "shut", "lit", "open"].includes(state.phase) && state.prize) {
      quiet = true;
      go("shut");
      if (state.phase === "lit" || state.phase === "open") go(state.phase);
      quiet = false;
      if (phase !== state.phase && phase === "open" && on && on.opened) on.opened(); // left while the light came out
    } else go("");
    if (!state.still) frame = view.requestAnimationFrame(tick);

    return {
      phase: () => phase,
      // now: { coins, count } after this turn was paid.
      turn(prize, now) { Object.assign(state, now, { prize }); go("turn"); },
      tap() {
        if (phase !== "shut") return phase;
        go("lit");
        return phase;
      },
      // Not enough coins: the machine shakes its head.
      no() { machine.classList.remove("no"); void machine.offsetWidth; machine.classList.add("no"); },
      again() { if (toy) toy.again(); },
      stop,
    };
  }

  // The pictures of the page, loaded ahead so the machine is whole when the page opens.
  function pictures() {
    return ["m-back", "m-front", "m-shut", "m-open", "nose", "big-up"].concat(FACES.map((face) => `m-${face}`), COLOURS.map((c) => `cap-${c}`)).map((name) => `${IMG}${name}.webp`);
  }

  return { TURN, LIT, GLOW, READY, radius, balls, pictures, mount };
});
