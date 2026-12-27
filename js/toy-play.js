(function (root, factory) {
  const node = typeof module === "object" && module.exports;
  const api = node ? factory(require("./mascot.js"), require("./wear-art.js")) : factory(root.BOBO.mascot, root.BOBO.wearArt);
  if (node) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.toyPlay = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (mascot, wearArt) {
  // A toy of the 扭蛋機 (js/toys.js) with a pet playing on it. Every toy stands on a yellow round plate and
  // moves; what the shop sells has no plate and stands still, so a child tells them apart without reading.
  //
  // Each toy is drawn in a box of 300 x 300 and is a function of time: PLAY[art](box, friends) puts its parts
  // in the box and returns draw(t), t in seconds. mount() runs it. Pictures: scripts/capsule_art/toys.py.
  const SIZE = 300;
  const IMG = "img/toys/";
  const MOODS = ["happy", "jump", "eat"];

  const clamp = (x) => Math.max(0, Math.min(1, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = (k) => k * k * (3 - 2 * k);
  // Overshoots a little before it comes to rest.
  const spring = (k) => 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
  const hop = (t, every, high) => { const k = (t / every) % 1; return 4 * high * k * (1 - k); };

  // The same "random" places every time, so a toy looks the same whenever it is drawn.
  function dice(seed) {
    let x = seed;
    return () => { x = (x * 16807) % 2147483647; return x / 2147483647; };
  }

  function add(parent, tag, cls, style) {
    const el = parent.ownerDocument.createElement(tag);
    if (cls) el.className = cls;
    Object.assign(el.style, style || {});
    parent.append(el);
    return el;
  }

  function image(parent, src, x, y, w) {
    const el = add(parent, "img", "", { left: `${x}px`, top: `${y}px`, width: `${w}px` });
    el.alt = "";
    el.draggable = false;
    el.src = src;
    return el;
  }

  const toy = (box, name, x, y, w) => image(box, `${IMG}${name}.webp`, x, y, w);
  const plate = (box) => toy(box, "base", 14, 106, 272);

  function put(el, x, y, scale, turn, scaleY) {
    const s = scale === undefined ? 1 : scale;
    el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(turn || 0).toFixed(1)}deg) scale(${s.toFixed(3)},${(scaleY === undefined ? s : scaleY).toFixed(3)})`;
  }

  // A pet of the child, { id, wear }, with its clothes on. Its faces lie on each other and one is shown.
  function pet(box, friend, x, y, w) {
    const el = add(box, "span", "tp-pet", { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${w}px` });
    const faces = {};
    MOODS.forEach((mood) => {
      const on = wearArt.layers(friend.id, mood, friend.wear);
      const face = add(el, "span", "tp-face");
      face.innerHTML = `${on.behind}<img src="${mascot.petSrc(friend.id, mood)}" alt="" draggable="false">${on.front}`;
      faces[mood] = face;
    });
    let now = "";
    el.mood = (mood) => {
      if (mood === now) return;
      now = mood;
      MOODS.forEach((name) => faces[name].classList.toggle("on", name === mood));
    };
    el.mood("happy");
    return el;
  }

  // Many small things (bubbles, drops, sweets), each a little later than the one before.
  function many(count, seed, make) {
    const roll = dice(seed);
    return Array.from({ length: count }, (_, i) => Object.assign({ lag: i / count }, make(i, roll)));
  }

  const PLAY = {
    // Jumps higher and higher; the third jump is a somersault.
    tramp(box, [me]) {
      plate(box);
      toy(box, "tramp", 42, 108, 216);
      const a = pet(box, me, 88, 80, 124);
      return (t) => {
        const every = 1.05;
        const n = Math.floor(t / every) % 3;
        const k = (t / every) % 1;
        const high = 4 * [58, 78, 100][n] * k * (1 - k);
        const press = k < 0.09 ? 1 - 0.18 * (1 - k / 0.09) : k > 0.93 ? 1 - (0.18 * (k - 0.93)) / 0.07 : 1;
        const turn = n === 2 ? 360 * ease(clamp((k - 0.12) / 0.76)) : 0;
        a.style.transformOrigin = turn ? "50% 55%" : "50% 92%";
        put(a, 0, -high, 1 / press, turn, press);
        a.mood(high > 22 ? "jump" : "happy");
      };
    },
    bubble(box, [me]) {
      plate(box);
      toy(box, "bubble", 14, 100, 170);
      const a = pet(box, me, 164, 132, 116);
      const bubbles = many(11, 7, (i, roll) => ({ el: toy(box, "bub", 0, 0, 40), size: 0.45 + roll() * 0.85, side: -60 + roll() * 150, wave: roll() * 6 }));
      return (t) => {
        bubbles.forEach((b) => {
          const k = (t / 3.6 + b.lag) % 1;
          put(b.el, 140 + b.side * Math.pow(k, 0.7) + Math.sin(k * 9 + b.wave) * 7, 116 - k * 200, b.size * clamp(k * 7 + 0.15));
          b.el.style.opacity = k > 0.94 ? 0 : 1;
        });
        const high = hop(t, 1.2, 26);
        put(a, 0, -high);
        a.mood(high > 8 ? "jump" : "happy");
      };
    },
    whale(box, [me]) {
      plate(box);
      const a = pet(box, me, 178, 132, 112);
      const body = toy(box, "whale", 8, 92, 186);
      body.style.transformOrigin = "50% 90%";
      const drops = many(30, 5, (i, roll) => ({ el: add(box, "i", "tp-drop"), side: -46 + (92 * (i % 6)) / 5 + roll() * 8, high: 86 + roll() * 26 }));
      return (t) => {
        drops.forEach((d) => {
          const k = (t / 1.25 + d.lag) % 1;
          put(d.el, 84 + d.side * k * 1.35, 150 - 4 * d.high * k * (1 - k) + k * k * 20, 1, d.side * k * 0.7);
          d.el.style.opacity = k > 0.93 ? 0 : 1;
        });
        put(body, 0, 0, 1 + 0.02 * Math.sin(t * 10), 0, 1 - 0.03 * Math.sin(t * 10));
        const high = hop(t, 0.95, 24);
        put(a, 0, -high);
        a.mood(high > 8 ? "jump" : "happy");
      };
    },
    // It gets dark, and the fireflies come out of the jar.
    fly(box, [me]) {
      const night = add(box, "span", "tp-night");
      plate(box);
      toy(box, "fly", 30, 112, 146);
      const a = pet(box, me, 168, 130, 114);
      const flies = many(12, 11, (i, roll) => ({ el: add(box, "i", "tp-light"), x: 20 + roll() * 245, y: 12 + roll() * 125, beat: roll() * 6.3 }));
      return (t) => {
        night.style.opacity = ease(clamp(t * 1.6));
        flies.forEach((f) => {
          const k = ease(clamp(t * 1.1 - f.lag * 0.8));
          put(f.el, lerp(90, f.x, k) + Math.sin(t * 1.3 + f.beat) * 13, lerp(160, f.y, k) + Math.cos(t * 1.05 + f.beat * 2) * 10);
          f.el.style.opacity = 0.45 + 0.55 * (Math.sin(t * 2 + f.beat) * 0.5 + 0.5);
        });
        put(a, 0, 0, 1, 3.5 * Math.sin(t * 2.4));
        a.mood(t % 3 < 1.8 ? "happy" : "jump");
      };
    },
    snow(box, [me]) {
      plate(box);
      const machine = toy(box, "snow", 12, 106, 162);
      const a = pet(box, me, 170, 128, 118);
      const flakes = many(20, 9, (i, roll) => ({ el: toy(box, "flake", 0, 0, 30), side: -80 + roll() * 250, size: 0.45 + roll() * 0.55, wave: roll() * 6 }));
      return (t) => {
        flakes.forEach((f) => {
          const k = (t / 3.2 + f.lag) % 1;
          const y = k < 0.22 ? 112 - 104 * Math.sin((k / 0.22) * 1.57) : 8 + ((k - 0.22) / 0.78) * 228;
          put(f.el, 80 + f.side * Math.pow(k, 0.6) + Math.sin(k * 8 + f.wave) * 8, y, f.size * clamp(k * 9), k * 200);
          f.el.style.opacity = k > 0.92 ? (1 - k) / 0.08 : 1;
        });
        put(machine, 0, 0, 1, 1.2 * Math.sin(t * 22));
        const high = hop(t, 1.3, 20);
        put(a, 0, -high);
        a.mood(high > 7 ? "jump" : "happy");
      };
    },
    horse(box, [me]) {
      plate(box);
      const rock = add(box, "span", "tp-group", { transformOrigin: "50% 80%" });
      toy(rock, "horse", 34, 42, 222);
      const a = pet(rock, me, 122, 60, 112);
      return (t) => {
        const turn = 11 * Math.sin(t * 4.2);
        put(rock, turn * 0.7, 0, 1, turn);
        put(a, 0, -Math.abs(Math.sin(t * 4.2)) * 5, 1, -turn * 0.35);
        a.mood(Math.sin(t * 2.1) > 0 ? "jump" : "happy");
      };
    },
    floaty(box, [me]) {
      plate(box);
      toy(box, "floaty", 50, 98, 200);
      const beam = add(box, "span", "tp-beam");
      const a = pet(box, me, 88, 40, 124);
      a.style.transformOrigin = "50% 50%";
      a.mood("jump");
      const lights = many(8, 4, (i, roll) => ({ el: add(box, "i", "tp-light small"), x: 84 + roll() * 112 }));
      return (t) => {
        put(a, 8 * Math.sin(t * 1.5), -18 - 14 * Math.sin(t * 1.9), 1, (t * 52) % 360);
        lights.forEach((l) => {
          const k = (t / 2 + l.lag) % 1;
          put(l.el, l.x, 205 - k * 200, 0.5 + 0.5 * Math.sin(k * 3.1));
          l.el.style.opacity = 1 - k;
        });
        beam.style.opacity = 0.75 + 0.25 * Math.sin(t * 5);
      };
    },
    candy(box, [me]) {
      plate(box);
      toy(box, "candy", 12, 98, 168);
      const a = pet(box, me, 170, 128, 118);
      const sweets = many(12, 13, (i, roll) => ({ el: toy(box, `candy${i % 4}`, 0, 0, 34), side: -95 + roll() * 265, high: 60 + roll() * 32 }));
      return (t) => {
        sweets.forEach((s) => {
          const k = (t / 1.9 + s.lag) % 1;
          put(s.el, 80 + s.side * k * 0.95, 100 - 4 * s.high * k * (1 - k) + 162 * k * k, 0.75 + 0.25 * clamp(k * 8), s.side * k * 2.6);
          s.el.style.opacity = k > 0.93 ? 0 : clamp(k * 12);
        });
        put(a, 0, -hop(t, 0.8, 16));
        a.mood(t % 1.6 < 0.8 ? "eat" : "jump");
      };
    },
    balloon(box, [me]) {
      plate(box);
      const whole = add(box, "span", "tp-group", { transformOrigin: "50% 20%" });
      toy(whole, "balloon", 70, -34, 160);
      add(whole, "span", "tp-ropes");
      const a = pet(whole, me, 108, 102, 84);
      toy(whole, "basket", 100, 134, 100);
      return (t) => {
        put(whole, 9 * Math.sin(t * 0.9), 30 - 24 * (0.5 - 0.5 * Math.cos(t * 1.25)), 1, 3 * Math.sin(t * 0.9));
        a.mood(Math.sin(t * 2) > 0 ? "jump" : "happy");
      };
    },
    // One pet goes in, another comes out. A child with one pet sees the same one again.
    hat(box, [me, other]) {
      plate(box);
      toy(box, "hat-back", 56, 108, 188);
      const window = add(box, "span", "tp-hat");
      const pets = [pet(window, me, 90, 92, 120), pet(window, other || me, 90, 92, 120)];
      toy(box, "hat", 56, 108, 188);
      const lights = many(12, 3, (i, roll) => ({ el: add(box, "i", "tp-light small"), way: -Math.PI * (0.08 + 0.84 * roll()), far: 70 + roll() * 70, late: roll() * 0.06 }));
      return (t) => {
        const every = 2.2;
        const k = (t % every) / every;
        const up = k < 0.16 ? spring(k / 0.16) : k > 0.86 ? 1 - ease((k - 0.86) / 0.14) : 1;
        pets.forEach((a, i) => {
          const on = i === Math.floor(t / every) % 2;
          a.style.display = on ? "" : "none";
          if (on) put(a, 0, lerp(150, 34 - hop(t, 1.1, 6), up), 1, 4 * Math.sin(t * 5));
          a.mood(up > 0.8 ? "jump" : "happy");
        });
        lights.forEach((l) => {
          const m = clamp((k - l.late) / 0.42);
          put(l.el, 137 + Math.cos(l.way) * l.far * Math.sqrt(m), 118 + Math.sin(l.way) * l.far * Math.sqrt(m), 1 - m * 0.5);
          l.el.style.opacity = m > 0 && m < 1 ? 1 - m : 0;
        });
      };
    },
  };

  // A picture for the time a phone asks for less motion: the pet in the middle of its play.
  const STILL = 1.4;

  // Every picture a toy needs, to load them before it is seen.
  const PARTS = { bubble: ["bub"], snow: ["flake"], candy: ["candy0", "candy1", "candy2", "candy3"], balloon: ["basket"], hat: ["hat-back"] };
  function pictures(art, friends) {
    return ["base", art].concat(PARTS[art] || []).map((name) => `${IMG}${name}.webp`)
      .concat(...(friends || []).map((friend) => MOODS.map((mood) => mascot.petSrc(friend.id, mood))));
  }

  // The toy alone, for its button.
  function thumb(art) {
    const img = (name, cls) => `<img class="${cls || ""}" src="${IMG}${name}.webp" alt="" draggable="false">`;
    const body = art === "hat" ? img("hat-back") + img("hat") : art === "balloon" ? img("balloon", "tp-b1") + img("basket", "tp-b2") : img(art);
    return `<span class="toy-thumb toy-thumb-${art}" aria-hidden="true">${body}</span>`;
  }

  // Puts the toy into el, a box as wide as it is high, and plays until stop() or until el leaves the page.
  //   friends: [{ id, wear }, …], the first one plays. size: px, or the width of el. still: no motion.
  //   again() starts over, for a tap on the toy.
  function mount(el, art, friends, { size, still } = {}) {
    if (!PLAY[art]) return null;
    el.textContent = "";
    const box = add(el, "div", "tp-box");
    box.setAttribute("aria-hidden", "true");
    box.style.transform = `scale(${((size || el.clientWidth || SIZE) / SIZE).toFixed(4)})`;
    const draw = PLAY[art](box, friends);
    const view = el.ownerDocument.defaultView;
    let from = 0;
    let frame = 0;
    const tick = (now) => {
      if (!box.isConnected) return;
      if (!from) from = now;
      draw((now - from) / 1000);
      frame = view.requestAnimationFrame(tick);
    };
    draw(still ? STILL : 0);
    if (!still) frame = view.requestAnimationFrame(tick);
    return {
      again() { from = 0; },
      stop() { view.cancelAnimationFrame(frame); },
    };
  }

  return { SIZE, PLAY, STILL, pictures, thumb, mount, clamp, lerp, ease, spring, dice, add, image, put };
});
