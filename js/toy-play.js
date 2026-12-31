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

  const LIGHTS = ["#f7a0a8", "#fbc37f", "#ffe08a", "#a9dcb4", "#9fd0f2", "#cbb8f0"];
  const SING = 0.5; // seconds for each note of the shell
  const BANG = 0.35; // seconds until the cannon goes off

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
    // ---- the second toy of each place ----
    // Out of the balls with a jump and in again, and balls fly up each time.
    pool(box, [me]) {
      plate(box);
      toy(box, "pool-back", 34, 80, 232);
      const a = pet(box, me, 90, 116, 120);
      const balls = many(11, 6, (i, roll) => ({ el: toy(box, `ball${i % 6}`, 0, 0, 28), side: -118 + ((i * 7) % 11) * 23 + roll() * 12, high: 34 + roll() * 62 }));
      toy(box, "pool", 34, 80, 232);
      return (t) => {
        const k = (t / 1.7) % 1;
        const high = 4 * 84 * k * (1 - k);
        put(a, 0, -high, 1, 6 * Math.sin(t * 3.7));
        a.mood(high > 26 ? "jump" : "happy");
        balls.forEach((b) => {
          const m = clamp(k / 0.62);
          put(b.el, 136 + b.side * m, 178 - 4 * b.high * m * (1 - m), 1, b.side * m * 3);
          b.el.style.opacity = m > 0.06 && m < 1 ? 1 : 0;
        });
      };
    },
    // Three wind-up chicks walk in a row round the pet.
    chick(box, [me]) {
      plate(box);
      const a = pet(box, me, 94, 108, 112);
      a.style.zIndex = 5;
      const row = [0, 1, 2].map((i) => {
        const el = add(box, "span", "tp-group", { width: "84px", height: "84px" });
        const key = toy(el, "chick-key", 50, 10, 30);
        toy(el, "chick", 0, 0, 84);
        return { el, key, at: i * 0.95 };
      });
      return (t) => {
        row.forEach((c, i) => {
          const way = t * 0.95 - c.at + 1.6;
          const deep = Math.sin(way);
          const flip = Math.max(-1, Math.min(1, deep * 5));
          const step = t * 11 + i;
          c.el.style.transform = `translate(${(108 + 98 * Math.cos(way)).toFixed(1)}px,${(166 + 20 * deep - 3 * Math.abs(Math.sin(step))).toFixed(1)}px) scale(${(flip * (0.92 + 0.08 * deep)).toFixed(3)},${(0.92 + 0.08 * deep).toFixed(3)}) rotate(${(5 * Math.sin(step)).toFixed(1)}deg)`;
          c.el.style.zIndex = deep > 0 ? 6 : 4;
          c.key.style.transform = `rotate(32deg) scaleX(${Math.cos(t * 7).toFixed(3)})`;
        });
        const high = hop(t, 0.9, 12);
        put(a, 0, -high, 1, 4 * Math.sin(t * 3.5));
        a.mood(t % 3.6 < 2.2 ? "happy" : "jump");
      };
    },
    // On the board up and down the wave.
    surf(box, [me]) {
      plate(box);
      toy(box, "surf", 32, 58, 236);
      const ride = add(box, "span", "tp-group", { transformOrigin: "175px 190px" });
      toy(ride, "surf-board", 104, 118, 142);
      const a = pet(ride, me, 120, 86, 110);
      const drops = many(18, 8, (i, roll) => ({ el: add(box, "i", "tp-drop"), side: 26 + roll() * 60, high: 20 + roll() * 40 }));
      toy(box, "surf-front", 32, 58, 236);
      return (t) => {
        const p = Math.sin(t * 1.7);
        put(ride, -14 + 30 * p, 4 - 20 * (0.5 - 0.5 * p) + 4 * Math.sin(t * 5), 1, 10 * Math.cos(t * 1.7) - 4);
        put(a, 0, -Math.max(0, Math.sin(t * 1.7 + 1.2)) * 12, 1, -7 * Math.cos(t * 1.7));
        a.mood(p > 0.1 ? "jump" : "happy");
        drops.forEach((d) => {
          const k = (t / 1.3 + d.lag) % 1;
          put(d.el, 190 + d.side * k, 96 - 4 * d.high * k * (1 - k) + 96 * k * k, 0.9, d.side * k);
          d.el.style.opacity = k > 0.9 ? 0 : 1;
        });
      };
    },
    // Runs on the log, which turns under its feet, and jumps now and then.
    log(box, [me]) {
      plate(box);
      const wood = toy(box, "log", 38, 60, 226);
      const bark = add(box, "span", "tp-bark");
      const knots = [[14, 0], [62, 2.1], [104, 4.3], [146, 1.1], [34, 3.4], [84, 5.4], [132, 3]].map(([x, turn]) => ({ el: toy(bark, "log-knot", x, 26, 34), turn }));
      const a = pet(box, me, 92, 52, 118);
      return (t) => {
        knots.forEach((n) => {
          const way = (n.turn + t * 4.4) % (2 * Math.PI);
          put(n.el, 0, 42 * Math.sin(way - Math.PI / 2) , 1, 0, Math.max(0.05, Math.sin(way)));
          n.el.style.opacity = way < Math.PI ? 1 : 0;
        });
        const k = t % 3.4;
        const leap = k > 2.6 ? 4 * 46 * ((k - 2.6) / 0.8) * (1 - (k - 2.6) / 0.8) : 0;
        put(a, 5 * Math.sin(t * 1.9), -leap - (leap ? 0 : 7 * Math.abs(Math.sin(t * 9))), 1, leap ? 0 : 7 * Math.sin(t * 9));
        a.mood(leap > 8 ? "jump" : "happy");
        put(wood, 0, 0.8 * Math.sin(t * 18));
      };
    },
    // Round and round, with snow behind.
    moto(box, [me]) {
      plate(box);
      const flakes = many(16, 12, (i, roll) => ({ el: toy(box, "flake", 0, 0, 24), up: 24 + roll() * 46, out: 10 + roll() * 34, size: 0.5 + roll() * 0.6 }));
      const ride = add(box, "span", "tp-group", { width: "186px", height: "186px", zIndex: 5 });
      const a = pet(ride, me, 78, 4, 104);
      toy(ride, "moto", 0, 0, 186);
      const at = (t) => {
        const way = t * 1.7 + 0.9;
        const deep = Math.sin(way);
        return { x: 57 + 46 * Math.cos(way), y: 84 + 15 * deep, deep, flip: Math.max(-1, Math.min(1, deep * 7)), scale: 0.93 + 0.07 * deep };
      };
      return (t) => {
        const now = at(t);
        const bump = Math.abs(Math.sin(t * 9)) * 2.5;
        ride.style.transform = `translate(${now.x.toFixed(1)}px,${(now.y - bump).toFixed(1)}px) scale(${(now.flip * now.scale).toFixed(3)},${now.scale.toFixed(3)}) rotate(${(2 * Math.sin(t * 9)).toFixed(1)}deg)`;
        put(a, 0, -bump);
        a.mood(t % 2.4 < 1.2 ? "jump" : "happy");
        flakes.forEach((f) => {
          const k = (t / 0.9 + f.lag) % 1;
          const from = at(t - k * 0.9);
          put(f.el, from.x + 81 + from.flip * (76 + f.out * k), from.y + 146 - 4 * f.up * k * (1 - k) + 14 * k, f.size, k * 160);
          f.el.style.opacity = t < k * 0.9 ? 0 : 1 - k;
          f.el.style.zIndex = from.deep > 0 ? 6 : 4;
        });
      };
    },
    // Opens for every note. A tap plays the same notes (js/chimes.js, sing).
    shell(box, [me]) {
      plate(box);
      const lid = toy(box, "shell-top", 4, 100, 176);
      lid.style.transformOrigin = "50% 53%";
      const inside = toy(box, "shell-in", 4, 112, 176);
      const pearl = toy(box, "pearl", 66, 152, 52);
      const shell = toy(box, "shell", 4, 112, 176);
      const a = pet(box, me, 176, 130, 116);
      const notes = many(6, 2, (i, roll) => ({ el: toy(box, `note${i % 3}`, 0, 0, 38), side: -50 + roll() * 100 }));
      const TALL = [0, 1, 2, 3, 2, 1, 0]; // how high each note is; the eighth beat is a rest
      return (t) => {
        const beat = Math.floor(t / SING);
        const k = (t / SING) % 1;
        const note = TALL[beat % 8];
        const open = note === undefined ? 0 : Math.sin(Math.PI * clamp(k * 1.15)) ** 0.6 * (0.62 + 0.13 * note);
        put(lid, 0, 0, 1, 0, 0.16 + 0.84 * open);
        put(inside, 0, 0, 1, 0, 0.3 + 0.7 * open);
        put(pearl, 0, 26 - 30 * open, 0.7 + 0.3 * open);
        put(shell, 0, 0, 1 + 0.02 * open, 0, 1 - 0.03 * open);
        notes.forEach((n, i) => {
          const born = beat - ((((beat - i) % 6) + 6) % 6);
          const age = (t - born * SING) / (SING * 4);
          const on = born >= 0 && TALL[born % 8] !== undefined && age < 1;
          put(n.el, 74 + n.side * age + 6 * Math.sin(age * 9), 138 - (70 + 16 * (TALL[born % 8] || 0)) * Math.sqrt(clamp(age)), 0.6 + 0.4 * clamp(age * 5));
          n.el.style.opacity = on ? clamp((1 - age) * 3) : 0;
        });
        put(a, 0, -4 * Math.abs(Math.sin((t / SING) * Math.PI)), 1, 7 * Math.sin((t / SING) * Math.PI));
        a.mood(note !== undefined && note >= 2 ? "jump" : "happy");
      };
    },
    // Up to three pets of the child dance under the lamp.
    disco(box, friends) {
      plate(box);
      const spots = many(6, 5, (i) => ({ el: add(box, "i", "tp-spot", { left: `${34 + 40 * i}px`, top: `${[238, 222, 252, 218, 256, 234][i]}px`, background: `radial-gradient(closest-side, ${LIGHTS[i]} 40%, transparent)` }) }));
      const rays = [0, 1, 2, 3, 4].map((i) => ({ el: add(box, "span", "tp-ray", { background: `linear-gradient(${LIGHTS[i]}, transparent)` }), way: -58 + 29 * i }));
      toy(box, "disco", 30, 34, 240);
      const lamp = toy(box, "disco-ball", 113, 78, 74);
      lamp.style.transformOrigin = "50% 0";
      const lights = many(9, 14, (i, roll) => ({ el: add(box, "i", "tp-light small"), x: 118 + roll() * 46, y: 84 + roll() * 46 }));
      const [me, two, three] = friends;
      const crew = [];
      if (two) crew.push({ el: pet(box, two, 12, 148, 96), late: 0.5 });
      if (three) crew.push({ el: pet(box, three, 192, 148, 96), late: 0.5 });
      crew.push({ el: pet(box, me, 92, 144, 116), late: 0 });
      return (t) => {
        const beat = t / 0.52;
        crew.forEach((d) => {
          const b = beat + d.late * 2;
          const high = 16 * Math.abs(Math.sin(b * Math.PI));
          put(d.el, 5 * Math.sin((b * Math.PI) / 2), -high, 1, 11 * Math.sin((b * Math.PI) / 2));
          d.el.mood(Math.floor(b / 4) % 2 ? "jump" : "happy");
        });
        rays.forEach((r, i) => {
          r.el.style.transform = `rotate(${(r.way + 16 * Math.sin(t * 1.3 + i)).toFixed(1)}deg)`;
          r.el.style.opacity = 0.35 + 0.35 * Math.sin(t * 3 + i * 1.7);
        });
        spots.forEach((s, i) => { s.el.style.opacity = 0.3 + 0.7 * Math.max(0, Math.sin(beat * Math.PI * 0.5 + i * 1.4)); });
        lights.forEach((l) => { put(l.el, l.x - 12, l.y - 8, Math.max(0, Math.sin(t * 2.6 + l.lag * 19)) * 0.9); });
        put(lamp, 0, 0, 1, 4 * Math.sin(t * 1.6));
      };
    },
    // Wobbles, and throws the pet up.
    jelly(box, [me]) {
      plate(box);
      const body = toy(box, "jelly", 58, 96, 184);
      body.style.transformOrigin = "50% 88%";
      const a = pet(box, me, 92, 42, 116);
      return (t) => {
        const k = t % 3.2;
        const up = clamp((k - 1.9) / 1);
        const high = 4 * 74 * up * (1 - up);
        const wild = k < 1.9 ? 0.35 + 0.65 * Math.exp(-k * 1.6) : 0.4;
        const lean = 8 * wild * Math.sin(t * 9);
        const press = k > 1.55 && k < 1.9 ? 0.16 * Math.sin(((k - 1.55) / 0.35) * 1.57) : 0.07 * wild * Math.sin(t * 12);
        body.style.transform = `skewX(${(-lean).toFixed(1)}deg) scale(${(1 + press * 0.6).toFixed(3)},${(1 - press).toFixed(3)})`;
        put(a, up > 0 && up < 1 ? 0 : 1.7 * lean, press * 110 - high, 1, up > 0 && up < 1 ? 360 * ease(up) : lean * 0.6);
        a.style.transformOrigin = up > 0 && up < 1 ? "50% 55%" : "50% 92%";
        a.mood(high > 10 || k < 0.5 ? "jump" : "happy");
      };
    },
    // Two cars drive at each other and bounce back. The other car has the child's second pet, if there is one.
    bump(box, [me, other]) {
      plate(box);
      const make = (name, friend) => {
        const el = add(box, "span", "tp-group", { width: "134px", height: "134px" });
        toy(el, `${name}-back`, 0, 0, 134);
        const a = friend ? pet(el, friend, 21, -18, 92) : null;
        toy(el, name, 0, 0, 134);
        return { el, a };
      };
      const cars = [make("bump", me), make("bump2", other)];
      const pow = toy(box, "pow", 115, 132, 70);
      return (t) => {
        const k = (t / 2.2) % 1;
        const hit = 0.45;
        const far = k < hit ? 1 - ease(k / hit) ** 1.4 : spring(clamp((k - hit) / 0.4)) * 0.9 + 0.1 * clamp((k - 0.8) / 0.2);
        const shake = k > hit ? Math.exp(-(k - hit) * 9) : 0;
        cars.forEach((c, i) => {
          const s = i ? 1 : -1;
          put(c.el, 83 + s * (62 + 24 * far), 132 + 6 * i + Math.sin(t * 22 + i), 1, s * 9 * shake * Math.cos((k - hit) * 40));
          if (!c.a) return;
          put(c.a, 0, -16 * shake, 1, s * -14 * shake + 3 * Math.sin(t * 6 + i));
          c.a.mood(k > hit && k < 0.85 ? "jump" : "happy");
        });
        const m = clamp((k - hit) / 0.16);
        put(pow, 0, 0, 0.4 + 0.8 * m, 30 * m);
        pow.style.opacity = m > 0 && m < 1 ? 1 - m * m : 0;
      };
    },
    // A dinosaur runs with the pet on its back, and leaves its footprints. Now and then it takes a leap.
    rex(box, [me]) {
      plate(box);
      const prints = many(6, 3, (i) => ({ el: toy(box, "rex-print", 0, 0, 24), row: i % 2 }));
      const ride = add(box, "span", "tp-group", { width: "200px", height: "200px", left: "34px", top: "38px", transformOrigin: "50% 100%" });
      const leg = (name, x, y) => { const el = toy(ride, name, x, y, 86); el.style.transformOrigin = "52% 24%"; return el; };
      const far = leg("rex-leg2", 94, 122);
      const near = leg("rex-leg", 66, 128);
      const body = add(ride, "span", "tp-group", { width: "200px", height: "200px" });
      const a = pet(body, me, 98, 8, 98);
      toy(body, "rex", 0, 0, 200);
      const arm = toy(body, "rex-arm", 40, 86, 46);
      arm.style.transformOrigin = "80% 45%";
      return (t) => {
        const way = t * 10;
        const k = clamp(((t % 4.4) - 3.5) / 0.8);
        const air = k > 0 && k < 1;
        const high = 4 * 30 * k * (1 - k);
        const land = t % 4.4 < 0.25 && t > 4 ? Math.sin(((t % 4.4) / 0.25) * Math.PI) : 0;
        put(ride, 0, -high, 1 + 0.05 * land, air ? 8 * Math.cos(k * Math.PI) : 0, 1 - 0.09 * land);
        [near, far].forEach((el, i) => {
          const step = way + i * Math.PI;
          if (air) put(el, 0, -6, 1, i ? -34 : 30);
          else put(el, 0, -9 * Math.max(0, Math.cos(step)), 1, 27 * Math.sin(step));
        });
        const beat = air ? 0 : Math.abs(Math.sin(way));
        put(body, 0, -5 * beat, 1, air ? 0 : 1.6 * Math.sin(way));
        put(arm, 0, 0, 1, air ? 40 : 16 * Math.sin(way));
        put(a, 0, -4 * beat - 0.22 * high, 1, air ? 0 : -3 * Math.sin(way));
        a.mood(air || t % 2.2 < 0.8 ? "jump" : "happy");
        prints.forEach((p) => {
          const q = (t / 1.9 + p.lag) % 1;
          p.el.style.transform = `translate(${(118 + 118 * q).toFixed(1)}px,${240 + 15 * p.row}px) scale(1,0.55) rotate(-90deg)`;
          p.el.style.opacity = t < q * 1.9 ? 0 : 0.75 * clamp((1 - q) * 4) * clamp(q * 8);
        });
      };
    },
    // Three floors up on the head of the long neck, with a lamp for each floor, and down again in one go.
    lift(box, [me]) {
      plate(box);
      const shaft = add(box, "span", "tp-group", { left: "66px", top: "-60px", width: "96px", height: "246px", overflow: "hidden" });
      const neck = toy(shaft, "lift-neck", 0, 0, 96);
      neck.style.height = "170px";
      const top = add(box, "span", "tp-group", { left: "55px", top: "0", width: "84px", height: "84px", transformOrigin: "70% 90%" });
      const a = pet(top, me, 8, -53, 82);
      toy(top, "lift-head", 0, 0, 84);
      toy(box, "lift", 72, 109, 160);
      const lamps = [["#ff8f6b", 128, 134], ["#ffcf4d", 155, 137], ["#7fd08c", 182, 134]].map(([color, x, y]) => add(box, "i", "tp-lamp", { background: color, left: `${72 + x * 0.625 - 6}px`, top: `${109 + y * 0.625 - 6}px` }));
      return (t) => {
        const k = t % 7;
        // Up a floor, a short stop, and so on; then the view; then down.
        const floor = (n) => ease(clamp((k - 0.5 - n * 0.75) / 0.5));
        const up = k < 4.9 ? (floor(0) + floor(1) + floor(2)) / 3 : 1 - ease(clamp((k - 4.9) / 0.9));
        const view = k > 2.6 && k < 4.9;
        const lean = view ? 4 * Math.sin((k - 2.6) * 2.7) : 0;
        const y = 118 - 58 * up; // the pet stays inside the box, also in the small stage of 收藏
        put(top, lean * 0.8, y, 1, lean);
        put(neck, lean * 0.4, y + 106, 1);
        const high = view ? hop(k - 2.6, 0.76, 12) : 0;
        put(a, 0, -high);
        a.mood(high > 3 || k > 4.9 && k < 5.8 ? "jump" : "happy");
        lamps.forEach((lamp, n) => { lamp.style.opacity = k < 5.2 ? clamp((k - 0.8 - n * 0.75) * 6) : 0; });
      };
    },
    // 搖搖車: the goldfish rocks and hops on its box as long as the lamps blink.
    ride(box, [me]) {
      plate(box);
      toy(box, "ride-box", 52, 106, 196);
      const fish = add(box, "span", "tp-group", { left: "40px", top: "22px", width: "220px", height: "220px", transformOrigin: "50% 72%" });
      toy(fish, "ride-back", 0, 0, 220);
      const a = pet(fish, me, 68, -4, 116);
      toy(fish, "ride", 0, 0, 220);
      const lamps = LIGHTS.slice(0, 5).map((color, i) => add(box, "i", "tp-lamp", { background: color, left: `${88 + i * 28}px`, top: `${[245, 249, 250, 249, 245][i]}px` }));
      const notes = many(3, 5, (i) => ({ el: toy(box, `note${i}`, 0, 0, 26), side: i % 2 ? 1 : -1 }));
      return (t) => {
        const turn = 9 * Math.sin(t * 3.6);
        const up = 8 * Math.abs(Math.sin(t * 3.6));
        put(fish, 0, -up, 1, turn);
        put(a, 0, -0.5 * up, 1, -turn * 0.4);
        a.mood(t % 2.6 < 1.3 ? "jump" : "happy");
        lamps.forEach((lamp, i) => { lamp.style.opacity = (Math.floor(t * 4) + i) % 3 ? 0.45 : 1; });
        notes.forEach((n) => {
          const k = (t / 2.7 + n.lag) % 1;
          put(n.el, 137 + n.side * (62 + 46 * k), 70 - 84 * k, 0.6 + 0.4 * Math.sin(k * 3.1), 14 * Math.sin(k * 9));
          n.el.style.opacity = clamp(k * 6) * clamp((1 - k) * 3);
        });
      };
    },
    // 走馬燈: paper pictures go round inside, and lights go round the dark place with them.
    lantern(box, [me]) {
      add(box, "span", "tp-night");
      plate(box);
      const spots = many(6, 9, (i, roll) => ({ el: add(box, "i", "tp-light"), high: 26 + roll() * 150, size: 0.8 + roll() * 0.8 }));
      const lamp = add(box, "span", "tp-group", { left: "106px", top: "58px", width: "186px", height: "186px" });
      toy(lamp, "lantern-back", 0, 0, 186);
      const drum = add(lamp, "span", "tp-group", { left: "42px", top: "44px", width: "102px", height: "105px", overflow: "hidden" });
      const cuts = ["rabbit", "fish", "horse", "bird"].map((name) => toy(drum, `cut-${name}`, 0, 0, 66));
      toy(lamp, "lantern", 0, 0, 186);
      const a = pet(box, me, 2, 126, 134);
      return (t) => {
        cuts.forEach((el, i) => {
          // On the front half of the drum: narrow at the edges, wide in the middle.
          const angle = (t * 0.9 + i * Math.PI / 2) % (2 * Math.PI);
          const wide = Math.sin(angle);
          el.style.opacity = wide > 0 ? 1 : 0;
          el.style.transform = `translate(${(18 + 52 * Math.cos(angle)).toFixed(1)}px,${(24 + 3 * Math.sin(t * 3 + i)).toFixed(1)}px) scale(${Math.max(0.05, wide).toFixed(3)},1)`;
        });
        spots.forEach((s, i) => {
          const angle = t * 0.9 + (i / spots.length) * 2 * Math.PI;
          put(s.el, 133 - 150 * Math.cos(angle), s.high, s.size);
          s.el.style.opacity = 0.35 + 0.35 * Math.sin(angle);
        });
        const k = t % 3.6;
        const high = k > 2 ? hop(k - 2, 0.8, 16) : 0;
        put(a, 0, -high, 1, 4 * Math.sin(t * 1.7));
        a.mood(k > 2 ? "jump" : "happy");
      };
    },
    // Bang, and the paper comes down everywhere. A tap makes the sound with it (js/chimes.js, bang).
    cannon(box, [me]) {
      plate(box);
      const papers = many(40, 21, (i, roll) => ({
        el: add(box, "i", `tp-paper${i % 4 ? "" : " long"}`, { background: LIGHTS[i % 6] }),
        x: 20 + roll() * 270, y: -40 - roll() * 50, spin: 200 + roll() * 500, wave: roll() * 6, slow: roll() * 0.22,
      }));
      const barrel = toy(box, "cannon", 6, 104, 164);
      barrel.style.transformOrigin = "38% 62%";
      const wheel = toy(box, "cannon-wheel", 36, 196, 74);
      const pow = toy(box, "pow", 88, 100, 74);
      const a = pet(box, me, 176, 130, 116);
      return (t) => {
        const k = t % 3.6;
        const after = k - BANG;
        const back = after > 0 ? Math.exp(-after * 6) : -0.35 * ease(clamp(k / BANG));
        put(barrel, -13 * back, 9 * back, after > 0 ? 1 : 1 + 0.05 * clamp(k / BANG), -5 * back);
        put(wheel, -8 * back, 0, 1, -30 * back);
        const m = clamp(after / 0.22);
        put(pow, 6 * m, -6 * m, 0.4 + m, 24 * m);
        pow.style.opacity = m > 0 && m < 1 ? 1 - m * m : 0;
        papers.forEach((p) => {
          const up = clamp(after / (0.42 + p.slow));
          const down = clamp((after - 0.42 - p.slow) / (2.1 + p.slow * 2));
          const q = 1 - (1 - up) ** 2;
          put(p.el, lerp(122, p.x, q) + 9 * Math.sin(down * 9 + p.wave), lerp(136, p.y, q) + (p.y < -60 ? 340 : 320) * down, 1, p.spin * after, Math.cos(after * 7 + p.wave));
          p.el.style.opacity = after <= 0 || down >= 1 ? 0 : clamp((1 - down) * 6);
        });
        const high = after > 0 && after < 1.6 ? hop(after, 0.8, 34) : 0;
        put(a, 0, -high, 1, after > 0 && after < 0.2 ? 6 : 0);
        a.mood(after > 0 && after < 2 ? "jump" : "happy");
      };
    },
  };

  // A picture for the time a phone asks for less motion: the pet in the middle of its play.
  const STILL = 1.4;

  // Every picture a toy needs, to load them before it is seen.
  const PARTS = { bubble: ["bub"], snow: ["flake"], candy: ["candy0", "candy1", "candy2", "candy3"], balloon: ["basket"], hat: ["hat-back"],
    pool: ["pool-back", "ball0", "ball1", "ball2", "ball3", "ball4", "ball5"], chick: ["chick-key"], surf: ["surf-front", "surf-board"], log: ["log-knot"], moto: ["flake"],
    shell: ["shell-top", "shell-in", "pearl", "note0", "note1", "note2"], disco: ["disco-ball"], bump: ["bump-back", "bump2", "bump2-back", "pow"], cannon: ["cannon-wheel", "pow"],
    rex: ["rex-leg", "rex-leg2", "rex-arm", "rex-print"], lift: ["lift-neck", "lift-head"],
    ride: ["ride-box", "ride-back", "note0", "note1", "note2"], lantern: ["lantern-back", "cut-rabbit", "cut-fish", "cut-horse", "cut-bird"] };
  // Toys of several parts have one picture of the whole for their button.
  const WHOLE = ["pool", "shell", "disco", "cannon", "chick", "surf", "bump", "rex", "lift", "ride", "lantern"];
  function pictures(art, friends) {
    return ["base", art].concat(PARTS[art] || []).map((name) => `${IMG}${name}.webp`)
      .concat(...(friends || []).map((friend) => MOODS.map((mood) => mascot.petSrc(friend.id, mood))));
  }

  // The toy alone, for its button.
  function thumb(art) {
    const img = (name, cls) => `<img class="${cls || ""}" src="${IMG}${name}.webp" alt="" draggable="false">`;
    const body = art === "hat" ? img("hat-back") + img("hat") : art === "balloon" ? img("balloon", "tp-b1") + img("basket", "tp-b2") : img(WHOLE.includes(art) ? `${art}-all` : art);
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

  return { SIZE, SING, BANG, PLAY, STILL, pictures, thumb, mount, clamp, lerp, ease, spring, dice, add, image, put };
});
