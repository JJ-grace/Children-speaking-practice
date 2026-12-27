(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.fireworks = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // The fireworks when a house of 拼注音蓋房子 is finished (TY, 2026-12-25: 「最後蓋到不同高度放不同
  // 的煙火」). Drawn on one canvas. Each show is plainly bigger than the one before it:
  //   sparkler  sparklers held in the grass, one for each floor, no rockets
  //   small     one small burst of one colour at a time, low in the sky
  //   big       two big two-colour bursts with trails, higher up
  //   sky       the whole sky: rings, hearts, stars and golden willows, and fountains on the grass
  // r: a burst's reach, a share of the picture's shorter side. every: ms between launches.
  const SHOWS = {
    none: { sparklers: 0, every: 0, at_once: 0, r: [0, 0], sparks: 0, kinds: [], fountains: 0, top: [0, 0] },
    sparkler: { sparklers: 1, every: 0, at_once: 0, r: [0, 0], sparks: 0, kinds: [], fountains: 0, top: [0, 0] },
    small: { sparklers: 0, every: 700, at_once: 1, r: [0.14, 0.19], sparks: 24, kinds: ["ball"], fountains: 0, top: [0.2, 0.42] },
    big: { sparklers: 0, every: 900, at_once: 2, r: [0.26, 0.34], sparks: 46, kinds: ["double", "ring", "ball"], fountains: 0, top: [0.12, 0.38] },
    sky: { sparklers: 0, every: 620, at_once: 3, r: [0.32, 0.46], sparks: 60, kinds: ["double", "willow", "heart", "star", "ring"], fountains: 2, top: [0.08, 0.5] },
  };
  const COLORS = ["#ffd64f", "#ff7fa0", "#7fd8ff", "#a6f08a", "#ffb05c", "#d3a6ff", "#ffffff"];
  const MAX_SPARKS = 1100;
  const TAU = Math.PI * 2;

  // Where each spark of a burst goes, as a direction and a speed (1 = the burst's full reach).
  function shape(kind, n, rng) {
    const out = [];
    for (let i = 0; i < n; i += 1) {
      const a = (i / n) * TAU;
      if (kind === "heart") {
        const x = 16 * Math.sin(a) ** 3;
        const y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
        out.push([x / 17, -y / 17]);
      } else if (kind === "star") {
        const edge = ((i / n) * 10) % 2;
        const reach = 1 - 0.55 * (edge < 1 ? edge : 2 - edge);
        out.push([Math.sin(a) * reach, -Math.cos(a) * reach]);
      } else if (kind === "ring") {
        out.push([Math.cos(a), Math.sin(a)]);
      } else if (kind === "double") {
        const reach = i % 2 ? 1 : 0.55;
        out.push([Math.cos(a) * reach, Math.sin(a) * reach]);
      } else {
        const reach = 0.45 + 0.55 * rng();
        out.push([Math.cos(a) * reach, Math.sin(a) * reach]);
      }
    }
    return out;
  }

  // canvas: covers the scene. options: tier, floors, still (reduced motion: one drawn picture),
  // half: half the house's width on the canvas, bubbles: under the sea they are bubbles, onBurst(size)
  // for the sound. Returns { stop }.
  function start(canvas, options) {
    const o = options || {};
    const show = SHOWS[o.tier] || SHOWS.none;
    const rng = o.rng || Math.random;
    const ctx = canvas && canvas.getContext ? canvas.getContext("2d") : null;
    if (!ctx || o.tier === "none") return { stop() {} };
    const w = canvas.clientWidth || 360;
    const h = canvas.clientHeight || 420;
    const dpr = Math.min(2, (typeof window !== "undefined" && window.devicePixelRatio) || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.scale(dpr, dpr);
    const side = Math.min(w, h);
    const pickOf = (list) => list[Math.floor(rng() * list.length)];
    const between = (pair) => pair[0] + (pair[1] - pair[0]) * rng();
    let sparks = [];
    let rockets = [];
    let flash = 0;
    const holders = [];
    // One pair for each floor, in the grass beside the house (half: half the house's width).
    const nHold = show.sparklers && !o.bubbles ? Math.max(1, Math.min(3, Number(o.floors) || 1)) * 2 : 0;
    const wall = Math.min(w * 0.4, Number(o.half) || w * 0.27);
    const space = Math.max(20, w / 2 - wall);
    for (let i = 0; i < nHold; i += 1) {
      const step = Math.floor(i / 2);
      const sideOf = i % 2 ? 1 : -1;
      holders.push({ x: w / 2 + sideOf * (wall + space * [0.52, 0.8, 0.26][step]), y: h - 44 - [0, 34, 62][step], tilt: sideOf * [0.1, 0.25, -0.12][step] });
    }

    function burst(x, y, kind, reach) {
      const color = pickOf(COLORS);
      const second = kind === "double" ? pickOf(COLORS.filter((c) => c !== color)) : color;
      const life = kind === "willow" ? 2.1 : 1.35;
      shape(kind, show.sparks, rng).forEach(([dx, dy], i) => {
        if (sparks.length >= MAX_SPARKS) return;
        const speed = reach * 2.1;
        sparks.push({
          x, y, vx: dx * speed, vy: dy * speed, age: 0, life: life * (0.85 + rng() * 0.3), drag: 2.0,
          fall: kind === "willow" ? 70 : 26, color: kind === "willow" ? "#ffd98a" : i % 2 ? second : color,
          size: Math.max(1.6, side * (o.tier === "small" ? 0.006 : 0.0085)), tail: kind === "willow" ? 0.13 : 0.07,
        });
      });
      flash = Math.min(1, flash + (o.tier === "small" ? 0.12 : 0.3));
      if (o.onBurst) o.onBurst(o.tier);
    }

    function launch(index) {
      // Bursts keep to the two sides of the tower, so the house stays in sight.
      const left = index % 2 === 0;
      const x = w * (left ? 0.08 + rng() * 0.26 : 0.66 + rng() * 0.26);
      rockets.push({ x, y: h - 30, to: h * between(show.top), kind: pickOf(show.kinds), reach: side * between(show.r) });
    }

    const line = (x1, y1, x2, y2, color, width, alpha) => {
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    };

    const ring = (x, y, r, color, alpha) => {
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.stroke();
      ctx.globalAlpha = alpha * 0.3;
      ctx.fillStyle = color;
      ctx.fill();
    };

    function drawHolder(one, t) {
      const len = 34;
      const tipX = one.x + Math.sin(one.tilt) * len;
      const tipY = one.y - Math.cos(one.tilt) * len;
      line(one.x, one.y + 14, tipX, tipY, "#8b6b52", 3, 1);
      for (let i = 0; i < 18; i += 1) {
        const a = (i / 18) * TAU + t * 3;
        const reach = 9 + 15 * Math.abs(Math.sin(i * 7.3 + t * 11));
        line(tipX + Math.cos(a) * 3, tipY + Math.sin(a) * 3, tipX + Math.cos(a) * reach, tipY + Math.sin(a) * reach, i % 3 ? "#ffe07a" : "#fff", 2, 0.95);
      }
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = "#ffe9a8";
      ctx.beginPath();
      ctx.arc(tipX, tipY, 30, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(tipX, tipY, 4, 0, TAU);
      ctx.fill();
    }

    function paint(t) {
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, w, h);
      if (flash > 0.02) {
        ctx.globalAlpha = flash * 0.16;
        ctx.fillStyle = "#fff3c9";
        ctx.fillRect(0, 0, w, h);
      }
      ctx.lineCap = "round";
      holders.forEach((one) => drawHolder(one, t));
      if (o.bubbles) {
        rockets.forEach((one) => ring(one.x, one.y, 7, "#e8fdff", 0.9));
        sparks.forEach((one) => ring(one.x, one.y, one.size * 2.1, one.color, Math.min(1, Math.max(0, 1 - one.age / one.life) * 1.6)));
        ctx.globalAlpha = 1;
        return;
      }
      rockets.forEach((one) => line(one.x, one.y, one.x, one.y + 22, "#ffe9a8", 3, 0.9));
      sparks.forEach((one) => {
        const fade = Math.max(0, 1 - one.age / one.life);
        line(one.x, one.y, one.x - one.vx * one.tail, one.y - one.vy * one.tail, one.color, one.size * (0.5 + fade * 0.7), Math.min(1, fade * 1.6));
      });
      ctx.globalAlpha = 1;
    }

    function move(dt) {
      flash = Math.max(0, flash - dt * 2.4);
      rockets = rockets.filter((one) => {
        one.y -= dt * h * 1.25;
        if (one.y > one.to) return true;
        burst(one.x, one.y, one.kind, one.reach);
        return false;
      });
      sparks.forEach((one) => {
        one.age += dt;
        const slow = Math.exp(-one.drag * dt);
        one.vx *= slow;
        one.vy = one.vy * slow + one.fall * dt;
        one.x += one.vx * dt;
        one.y += one.vy * dt;
      });
      sparks = sparks.filter((one) => one.age < one.life);
    }

    function pour(dt) {
      for (let k = 0; k < show.fountains; k += 1) {
        for (let i = 0; i < Math.ceil(dt * 70) && sparks.length < MAX_SPARKS; i += 1) {
          sparks.push({ x: w * (k ? 0.88 : 0.12), y: h - 34, vx: (rng() - 0.5) * 110, vy: -h * (0.45 + rng() * 0.3), age: 0, life: 0.9, drag: 0.8, fall: h * 0.9, color: pickOf(["#ffd64f", "#fff3c9", "#ffb05c"]), size: 2.2, tail: 0.03 });
        }
      }
    }

    // In place of sparklers, under the sea: bubbles rise from the sand, one row for each floor.
    function bubble(dt) {
      if (!show.sparklers || !o.bubbles) return;
      for (let k = 0; k < Math.max(1, Math.min(3, Number(o.floors) || 1)) * 2; k += 1) {
        if (rng() > dt * 5) continue;
        const x = w / 2 + (k % 2 ? 1 : -1) * (wall + space * [0.5, 0.82, 0.2][Math.floor(k / 2)]);
        sparks.push({ x: x + (rng() - 0.5) * 14, y: h - 30, vx: (rng() - 0.5) * 16, vy: -h * (0.16 + rng() * 0.1), age: 0, life: 3.2, drag: 0.02, fall: 0, color: "#e8fdff", size: 2 + rng() * 3, tail: 0 });
      }
    }

    if (o.still) {
      const spots = { small: 2, big: 3, sky: 6 }[o.tier] || 0;
      for (let i = 0; i < spots; i += 1) {
        burst(w * (i % 2 ? 0.84 : 0.16), h * (0.16 + Math.floor(i / 2) * 0.2), show.kinds[i % show.kinds.length], side * show.r[0] * 0.9);
      }
      if (o.bubbles) for (let i = 0; i < 60; i += 1) { bubble(0.05); move(0.05); }
      else for (let i = 0; i < 22; i += 1) move(0.02);
      flash = 0;
      paint(0);
      return { stop() {} };
    }

    let raf = 0;
    let last = 0;
    let begun = 0;
    let next = 0;
    let count = 0;
    let stopped = false;
    function frame(now) {
      if (stopped || !canvas.isConnected) return;
      if (!begun) { begun = now; last = now; }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (show.every && now - begun >= next) {
        for (let i = 0; i < show.at_once; i += 1) { launch(count); count += 1; }
        // After fifteen seconds the show goes on more quietly until the child goes on.
        next = now - begun + show.every * (now - begun > 15000 ? 2.4 : 1);
      }
      pour(dt);
      bubble(dt);
      move(dt);
      paint((now - begun) / 1000);
      raf = window.requestAnimationFrame(frame);
    }
    raf = window.requestAnimationFrame(frame);
    return { stop() { stopped = true; window.cancelAnimationFrame(raf); } };
  }

  return { SHOWS, shape, start };
});
