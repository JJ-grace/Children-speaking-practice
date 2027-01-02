(function (root, factory) {
  const inNode = typeof require === "function" && typeof module === "object";
  const api = factory(inNode ? require("./wear-art.js") : root.BOBO.wearArt);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.bubbleArt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (wear) {
  // The drawings of 變身泡泡機 (js/bubble.js has its words), as in the sketches TY said yes to on 2027-01-02.
  //
  // No pet is drawn again. What grows on it and what it rides on are laid over and behind its own picture, 256 by 256, at
  // the places js/wear-art.js knows for every pet (FIT). Its fur is painted into a copy of the picture (paint): grey and a
  // little lighter first, then the colour and the pattern over it, only where the pet is, and never on its face, so that
  // the child still sees who it is.
  const INK = "#7a5a48";
  const LINE = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  const P = (d, fill, line = LINE) => `<path d="${d}" fill="${fill}" ${line}/>`;
  const E = (x, y, rx, ry, fill, turn = 0, line = LINE) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"${turn ? ` transform="rotate(${turn} ${x} ${y})"` : ""} ${line}/>`;
  const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  const r1 = (n) => Math.round(n * 10) / 10;
  const stroke = (d, color, width) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

  // Where things go on a pet: top = where a hat sits, face = what is left unpainted, foot = the ground under it.
  function spots(pet) {
    const fit = wear.FIT[pet] || wear.FIT.cat;
    const [hx, hy, hw] = fit.head;
    const [x1, y1, x2, y2] = fit.eyes;
    const [ex, ey, apart] = [(x1 + x2) / 2, (y1 + y2) / 2, Math.max(44, Math.min(70, Math.abs(x2 - x1)))];
    const nose = fit.nose || [ex, ey + apart * 0.2];
    const low = Math.max(ey, nose[1] - 8);
    return { top: [hx, hy], k: Math.max(0.72, Math.min(1.08, hw / 94)), nose, apart, mid: [(hx + ex) / 2, hy + Math.max(34, (ey - hy) * 0.75)], ring: Math.max(62, Math.min(84, Math.max(hw * 0.84, apart * 1.2))), face: [ex, (ey + low) / 2 + apart * 0.1, apart * 0.98, apart * 0.6 + (low - ey) * 0.5], neck: fit.neck, foot: 236 };
  }

  // ---------- what grows on it ----------
  const banana = (s) => `<g transform="scale(${s} 1)">${P("M2 6C14-16 20-46 14-78L26-82C50-50 46-8 22 20 10 26-4 20 2 6Z", "#ffd84d")}${stroke("M14 8C28-14 32-42 24-66", "#e3a92c", 4)}${P("M13-77L15-92 27-94 27-81Z", "#8a6a3c")}</g>`;
  const claw = (s) => `<g transform="scale(${s} 1)">${P("M-16 18C-4 22 8 14 12 2L26 10C20 30 0 42-18 34Z", "#f27a5e")}${P("M8 6C-6-14 4-46 28-50C22-38 24-30 30-24C36-32 42-40 42-50C62-34 60-2 38 8 26 14 14 14 8 6Z", "#f27a5e")}${stroke("M18-8q-2-12 4-20", "#ffb7a3", 5)}</g>`;
  const PART = {
    banana: { front: (a) => [-1, 1].map((s) => `<g transform="translate(${r1(a.top[0] + s * 47 * a.k)} ${r1(a.top[1] + 9)}) rotate(${s * 14}) scale(${r1(a.k * 1.08 * 10) / 10})">${banana(s)}</g>`).join("") },
    carrot: { front: (a) => `<g transform="translate(${r1(a.nose[0] - 1)} ${r1(a.nose[1] + 8)}) rotate(-34) scale(${r1(a.apart / 62 * 10) / 10})">${P("M4-13C-34-14-74-6-92 4-74 12-34 15 4 13 12 8 12-8 4-13Z", "#ff9a42")}${stroke("M-22-10q-4 6-1 11M-46-7q-3 5-1 9M-34 12q-2-5 0-8M-64 8q-2-3 0-5", "#dd7420", 3.6)}</g>` },
    flower: { back: (a) => rep(11, (i) => { const t = (i / 11) * 6.283; return E(r1(a.mid[0] + Math.cos(t) * a.ring), r1(a.mid[1] + Math.sin(t) * a.ring * 0.96), r1(a.ring * 0.35), r1(a.ring * 0.27), i % 2 ? "#ff9fc4" : "#ffb9d5", r1(t * 57.3)); }) },
    tree: { front: (a) => `<g transform="translate(${a.top[0]} ${a.top[1] + 2}) scale(${r1(a.k * 10) / 10})">${P("M-74 10C-104 2-104-34-74-40-78-76-34-92-12-74 8-102 58-92 60-58 96-60 104-14 74 8 60 22 40 14 34 10 20 24-10 24-22 10-34 22-62 22-74 10Z", "#7cc36a")}${stroke("M-62-22q10 10 20 0M-22-44q10 10 20 0M24-52q10 10 20 0M46-16q10 10 20 0", "#4f9a4c", 4)}${[[-34, -50], [14, -16], [70, -34]].map(([x, y]) => E(x, y, 10, 10, "#f4645c", 0, `stroke="${INK}" stroke-width="3"`)).join("")}</g>` },
    "ice cream": { front: (a) => `<g transform="translate(${a.top[0]} ${a.top[1]}) rotate(-4) scale(${r1(a.k * 10) / 10})">${P("M-34-30L2-112 38-30Z", "#eebb72")}${stroke("M-20-58L20-36M-10-80L32-46M22-58L-22-34M12-82L-28-46", "#c98d45", 3.4)}${P("M-62 2C-70-26-40-46 0-46S72-26 64 2C62 20 50 20 46 6 42 26 24 26 20 8 14 22-2 22-8 8-14 30-34 28-36 8-42 20-60 18-62 2Z", "#ffa9c6")}${stroke("M-40-18q10-12 26-14", "#fff", 5)}</g>` },
    mushroom: { front: (a) => `<g transform="translate(${a.top[0]} ${a.top[1] + 10}) scale(${r1(a.k * 10) / 10})">${P("M-92 6C-92-52-50-82 0-82S92-52 92 6C60 20-60 20-92 6Z", "#a8683f")}${stroke("M-46-34l18 12m0-12l-18 12M14-56l18 12m0-12l-18 12M50-18l14 10m0-10l-14 10", "#f4dcc0", 5)}</g>` },
    elephant: { front: (a) => `<g transform="translate(${r1(a.nose[0])} ${r1(a.nose[1])}) scale(${r1(a.apart / 62 * 10) / 10})">${P("M-15-10C-16 20-18 48-34 56-48 60-50 44-62 48-72 54-62 80-36 78-4 74 14 36 15-10 8-18-8-18-15-10Z", "#a9b6cf")}${stroke("M-13 12q10 6 24 2M-17 34q12 7 23 2", "#7f8fb0", 3.6)}</g>` },
    crab: { front: (a) => [-1, 1].map((s) => `<g transform="translate(${r1(a.neck[0] + s * Math.min(74, a.neck[2] * 0.85 + 12))} ${Math.min(206, a.neck[1] + 26)}) scale(${r1(a.k * 10) / 10})">${claw(s)}</g>`).join("") },
  };

  // ---------- its fur ----------
  const starAt = (x, y, r) => `<path d="M${rep(10, (i) => { const t = -Math.PI / 2 + (i * Math.PI) / 5; const q = i % 2 ? r * 0.45 : r; return `${i ? "L" : ""}${r1(x + Math.cos(t) * q)} ${r1(y + Math.sin(t) * q)}`; })}Z" fill="#ffe567" stroke="#ffe567" stroke-width="2" stroke-linejoin="round"/>`;
  // color lies over the whole pet, over is drawn on it; dark: the pattern darkens what is under it.
  const FUR = {
    watermelon: { color: "#a9dd83", dark: true, over: () => rep(8, (i) => stroke(`M${i * 36 - 8}-10q-16 24 0 48t0 48 0 48 0 48 0 48 0 40`, "#3f9a4d", 13)) },
    strawberry: { color: "#ff8b82", over: () => rep(72, (i) => { const row = Math.floor(i / 8); return `<ellipse cx="${(i % 8) * 34 + (row % 2 ? 17 : 0)}" cy="${row * 30 + 10}" rx="4" ry="6" fill="#ffe59a"/>`; }) },
    star: { color: "#8fa4f2", glow: true, over: () => [[60, 50, 11], [168, 46, 13], [92, 176, 13], [140, 196, 10], [182, 170, 11], [56, 210, 9], [226, 172, 10], [116, 32, 9], [36, 104, 9], [196, 106, 10], [116, 226, 9], [170, 222, 10], [150, 156, 9], [28, 164, 9], [224, 60, 9]].map(([x, y, r]) => starAt(x, y, r)).join("") },
    zebra: { color: "#ffffff", dark: true, over: () => rep(9, (i) => stroke(`M-10 ${i * 30 - 6}q66 26 130 4t150 0`, "#4a4148", 11)) },
    cookie: { color: "#f0c48a", over: () => rep(36, (i) => `<circle cx="${r1(((i * 0.7549) % 1) * 250)}" cy="${r1(((i * 0.5698) % 1) * 250)}" r="${6 + (i % 3) * 2}" fill="#7a4a2e"/>`) },
    corn: { color: "#ffe06a", dark: true, over: () => rep(144, (i) => { const row = Math.floor(i / 12); return `<rect x="${(i % 12) * 22 + (row % 2 ? 11 : 0) - 10}" y="${row * 23}" width="19" height="20" rx="7" fill="none" stroke="#eeb02e" stroke-width="3.4"/>`; }) },
    grapes: { color: "#8f5cc4", over: () => rep(81, (i) => { const row = Math.floor(i / 9); const [x, y] = [(i % 9) * 32 + (row % 2 ? 16 : 0), row * 28 + 6]; return `<circle cx="${x}" cy="${y}" r="15" fill="#b07fe0" stroke="#7a45ad" stroke-width="3"/><circle cx="${x - 5}" cy="${y - 5}" r="4" fill="#e6d0fa"/>`; }) },
    chocolate: { color: "#b67a4e", over: () => rep(6, (i) => stroke(`M-10 ${i * 46 + 14}${rep(9, (k) => `l16 ${k % 2 ? 22 : -22}`)}${rep(9, (k) => `l16 ${k % 2 ? -22 : 22}`)}`, "#fff3df", 6)) },
  };
  const svgText = (fur) => `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 256 256">${FUR[fur].over()}</svg>`;

  // The pet's picture with another fur, drawn on a canvas. pictures: { pet, over }, both loaded. Gives the canvas.
  function paint(pet, fur, pictures, blank) {
    const size = 512;
    const { face } = spots(pet);
    const { color, dark } = FUR[fur];
    const out = blank(size);
    const to = out.getContext("2d");
    const layer = blank(size);
    const ctx = layer.getContext("2d");
    if (!to || !ctx) return null;
    to.drawImage(pictures.pet, 0, 0, size, size);
    // fill what the pet covers, without its face, and lay it on with one way of mixing.
    const lay = (fill, mix) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, size, size);
      fill();
      ctx.globalCompositeOperation = "destination-in";
      // Three times: what is hardly there (a shine round a pet) is not painted.
      for (let i = 0; i < 3; i += 1) ctx.drawImage(pictures.pet, 0, 0, size, size);
      ctx.globalCompositeOperation = "destination-out";
      const k = size / 256;
      ctx.setTransform(face[2] * k, 0, 0, face[3] * k, face[0] * k, face[1] * k);
      const edge = ctx.createRadialGradient(0, 0, 0.72, 0, 0, 1);
      edge.addColorStop(0, "rgba(0,0,0,1)");
      edge.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = edge;
      ctx.beginPath();
      ctx.arc(0, 0, 1, 0, 7);
      ctx.fill();
      to.globalCompositeOperation = mix;
      to.drawImage(layer, 0, 0);
      to.globalCompositeOperation = "source-over";
    };
    const flat = (style) => () => { ctx.fillStyle = style; ctx.fillRect(0, 0, size, size); };
    lay(flat("#808080"), "saturation");
    lay(flat("#454545"), "screen");
    lay(flat(color), "multiply");
    lay(() => ctx.drawImage(pictures.over, 0, 0, size, size), dark ? "multiply" : "source-over");
    return out;
  }

  // ---------- what it does ----------
  const wheel = (x, y, r) => `<g class="bb-wheel" style="transform-origin:${x}px ${y}px">${E(x, y, r, r, "#6b5f6b")}${E(x, y, r * 0.48, r * 0.48, "#f3ead9", 0, `stroke="${INK}" stroke-width="3"`)}${stroke(`M${x - r * 0.42} ${y}H${x + r * 0.42}M${x} ${y - r * 0.42}V${y + r * 0.42}`, INK, 3)}</g>`;
  const dust = (x, y) => stroke(`M${x} ${y}h38M${x - 8} ${y + 28}h40M${x + 4} ${y + 56}h28`, "#9cc7e6", 7);
  const MOVE = {
    car: { back: () => dust(-46, 150), front: () => `${P("M40 214H214Q228 214 228 228V236H26V228Q26 214 40 214Z", "#f4645c")}${wheel(70, 238, 23)}${wheel(186, 238, 23)}` },
    plane: { back: () => `${P("M128 150L-34 196Q-50 204-40 220L128 198Z", "#8ecbe8")}${P("M128 150L290 196Q306 204 296 220L128 198Z", "#8ecbe8")}`, front: () => `<g class="bb-cloud">${[[-50, 240], [200, 250]].map(([x, y]) => `<g transform="translate(${x} ${y})" fill="#fff"><ellipse cx="50" cy="20" rx="50" ry="17"/><circle cx="36" cy="8" r="19"/><circle cx="64" cy="4" r="23"/></g>`).join("")}</g>` },
    ball: { back: () => `<g class="bb-roll" style="transform-origin:128px 262px">${E(128, 262, 46, 46, "#fffdf6")}${P("M128 216Q176 226 173 268Q150 262 128 262Z", "#f4645c")}${P("M173 268Q166 306 124 308Q122 284 128 262Q150 262 173 268Z", "#ffd95f")}${P("M128 216Q82 222 82 262Q104 260 128 262Z", "#6fb2e6")}${E(128, 262, 46, 46, "none")}</g>`, front: () => "" },
    frog: { back: () => "", front: () => [-1, 1].map((s) => `<g transform="translate(${128 + s * 62} 232) scale(${s} 1)">${P("M-22 10C-26-6-6-18 12-10 30-16 44-4 54 4 48 10 42 8 38 8 40 16 32 18 24 12 22 20 10 20 6 13-4 18-18 18-22 10Z", "#7cc36a")}</g>`).join("") },
    train: { back: () => `<g class="bb-puff">${[[-22, 88, 13], [-44, 58, 17], [-22, 26, 21]].map(([x, y, r]) => E(x, y, r, r, "#fff", 0, `stroke="${INK}" stroke-width="3.4"`)).join("")}</g>${P("M-30 190V118H-8V190Z", "#6b5f6b")}${P("M-36 118H-2V106H-36Z", "#ffd95f")}`, front: () => `${P("M-44 180H226V232H-44Z", "#f4645c")}${P("M-44 180H226V194H-44Z", "#ffd95f")}${E(-44, 207, 9, 12, "#ffe9a8")}${wheel(-10, 236, 19)}${wheel(60, 236, 19)}${wheel(128, 236, 19)}${wheel(196, 236, 19)}` },
    boat: { back: () => "", front: () => `${P("M-16 184H272Q262 240 222 246H34Q-6 240-16 184Z", "#e9a15f")}${stroke("M8 208H248", "#c97f43", 5)}<g class="bb-wave">${P(`M-70 232${rep(9, () => "q22-20 44 0")}V286H-70Z`, "#8ed3ee", "")}${stroke(`M-70 232${rep(9, () => "q22-20 44 0")}`, "#fff", 6)}</g>` },
    snake: { back: () => `${stroke("M150 226C214 240 240 214 222 192S246 148 276 166 274 214 300 218", INK, 34)}${stroke("M150 226C214 240 240 214 222 192S246 148 276 166 274 214 300 218", "#8fd07f", 26)}${stroke("M214 230l4-16M231 196l-14-8M258 160l2 16M282 188l-15 5", "#4f9a4c", 6)}`, front: () => "" },
    horse: { back: (a) => `${P("M196 176C246 150 276 176 268 216 288 220 276 250 250 244 252 226 236 204 196 212Z", "#a86a3c")}${stroke("M222 184q26 2 26 34", "#7f4b27", 4)}<g transform="translate(${a.top[0]} ${a.top[1]}) scale(${r1(a.k * 10) / 10})">${P("M-8-34C40-52 84-16 86 40 96 66 82 96 66 100 70 84 60 76 62 60 52 56 54 40 52 32 44 26 40 10 32 8Z", "#a86a3c")}</g>${[58, 104, 152, 198].map((x, i) => `<g class="bb-leg l${i % 2}" style="transform-origin:${x}px 216px">${P(`M${x - 12} 206H${x + 12}V262H${x - 12}Z`, "#d39a63")}${P(`M${x - 14} 260H${x + 14}L${x + 17} 276H${x - 17}Z`, "#6b4630")}</g>`).join("")}`, front: () => "" },
  };

  // The whole pet: src = its picture, painted or not. words: what it has now.
  const view = (cls, body) => (body ? `<svg class="${cls}" viewBox="0 0 256 256" aria-hidden="true" focusable="false">${body}</svg>` : "");
  function pet(id, src, { part, fur, move } = {}) {
    const a = spots(id);
    const grown = PART[part] || {};
    const does = MOVE[move] || {};
    const back = (does.back ? does.back(a) : "") + (grown.back ? grown.back(a) : "");
    return `${fur && FUR[fur].glow ? '<i class="bb-glow"></i>' : ""}${view("bb-behind", back)}<img src="${src}" alt="" draggable="false">${view("bb-front", grown.front ? grown.front(a) : "")}${view("bb-front", does.front ? does.front(a) : "")}`;
  }

  // ---------- the room and the machine ----------
  const ROOM = `<svg class="bb-room" viewBox="0 0 340 360" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false"><defs><linearGradient id="bb-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dff1fb"/><stop offset="1" stop-color="#eee6fb"/></linearGradient></defs><rect width="340" height="360" fill="url(#bb-wall)"/>${rep(16, (i) => `<circle cx="${r1(((i * 0.618) % 1) * 340)}" cy="${r1(((i * 0.37) % 1) * 290)}" r="${5 + (i % 4) * 4}" fill="#fff" opacity=".55"/>`)}<path d="M0 302H340V360H0Z" fill="#d6c6ee"/><path d="M0 302H340" stroke="${INK}" stroke-width="3.5"/></svg>`;
  // n round windows, one for each word. 0,0 is its foot on the left.
  const WIN = 70;
  const machineWidth = (n) => n * WIN + 24;
  function machine(n) {
    const w = machineWidth(n);
    const arm = [`14" stroke="${INK}`, '7" stroke="#ffb3c8'].map((look, i) => `<path d="M${w - 30}-96V-122" stroke-width="${look}" stroke-linecap="round"/><circle cx="${w - 30}" cy="-148" r="25" fill="${i ? "none" : "#d8f0fb"}" fill-opacity=".7" stroke-width="${look}"/>`).join("");
    return `<svg viewBox="0 -180 ${w + 6} 188" aria-hidden="true" focusable="false">${arm}<g class="bb-tin"><rect x="3" y="-100" width="${w - 3}" height="100" rx="22" fill="#8ecbe8" ${LINE}/><rect x="3" y="-24" width="${w - 3}" height="24" rx="12" fill="#6fb2d6"/><rect x="3" y="-100" width="${w - 3}" height="100" rx="22" fill="none" ${LINE}/>${rep(2, (i) => E(26 + i * (w - 50), 2, 14, 6, "#6c5a7a"))}${rep(n, (i) => `<circle cx="${WIN * (i + 0.5) + 13}" cy="-60" r="30" fill="#fffdf6" ${LINE}/><circle class="bb-hole" cx="${WIN * (i + 0.5) + 13}" cy="-60" r="19" fill="none" stroke="#f0785c" stroke-width="4" stroke-dasharray="7 6"/>`)}${rep(n - 1, (i) => stroke(`M${WIN * (i + 1) + 13}-69v18M${WIN * (i + 1) + 4}-60h18`, "#fff", 5))}${rep(3, (i) => `<circle cx="${w / 2 - 20 + i * 20}" cy="-12" r="5.5" fill="${["#ffd95f", "#ff9db4", "#8fd9bd"][i]}" stroke="${INK}" stroke-width="2.6"/>`)}</g></svg>`;
  }
  const BALL = `<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false"><circle cx="100" cy="100" r="95" fill="#fff" fill-opacity=".3" stroke="#7cc4e8" stroke-width="6"/><circle cx="100" cy="100" r="87" fill="none" stroke="#f6b6dc" stroke-width="4" opacity=".7"/><path d="M34 74A74 74 0 0 1 80 27" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round"/></svg>`;
  const BURST = `<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">${rep(14, (i) => { const t = (i / 14) * 6.283; return stroke(`M${r1(100 + Math.cos(t) * 74)} ${r1(100 + Math.sin(t) * 74)}L${r1(100 + Math.cos(t) * 94)} ${r1(100 + Math.sin(t) * 94)}`, i % 2 ? "#7cc4e8" : "#f6a6d4", 7); })}</svg>`;
  const SPEAKER = `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="M6 18h9l12-10v32L15 30H6Z" fill="#8fd0b5" ${LINE}/><path d="M33 16q6 8 0 16M38 10q11 14 0 28" fill="none" ${LINE}/></svg>`;
  const ARROW = `<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><path d="M12 6L28 20 12 34" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const MIX = `<svg class="bb-mix" viewBox="0 0 48 48" aria-hidden="true" focusable="false">${[[18, 28, 14], [35, 15, 9], [38, 35, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#d8f0fb" stroke="#4da3d0" stroke-width="3.6"/>`).join("")}</svg>`;
  const HAND = `<svg viewBox="-20 -6 74 88" aria-hidden="true" focusable="false"><path d="M-9 8C-9-5 9-5 9 8V34Q13 27 20 30 24 32 23 37 30 31 36 37 38 40 37 44 45 41 48 49 52 62 44 76 40 82 34 82H8Q0 82-5 74L-17 54C-21 45-10 40-5 47L-9 50Z" fill="#ffe0c2" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/><path d="M9 34V46M23 37V48M37 44V52" stroke="${INK}" stroke-width="3" stroke-linecap="round" fill="none"/></svg>`;

  return { PART, FUR, MOVE, spots, svgText, paint, pet, ROOM, WIN, machine, machineWidth, BALL, BURST, SPEAKER, ARROW, MIX, HAND };
});
