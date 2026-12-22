(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.stickerArt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // The ten pictures of the 貼紙本, drawn on a 400 x 300 grid in the soft picture-book look of
  // the rest of the app (pastel fills, thin warm-brown line). The stickers' places are in
  // data.stickerPages as % of this picture, so the shapes here leave room around them.
  const L = 'stroke="#7b5a45" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"';

  function sky(top, bottom, id) {
    return `<defs><linearGradient id="sk-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>
      <rect width="400" height="300" fill="url(#sk-${id})"/>`;
  }
  function tree(x, y, r, leaf) {
    return `<rect x="${x - 9}" y="${y}" width="18" height="${300 - y > 90 ? 80 : 300 - y}" rx="5" fill="#b98a62" ${L}/>
      <ellipse cx="${x}" cy="${y - r * 0.45}" rx="${r}" ry="${r * 0.82}" fill="${leaf || "#8fcf7a"}" ${L}/>`;
  }
  function cloud(x, y, s) {
    const k = s || 1;
    return `<path d="M${x} ${y} q${-4 * k} ${-16 * k} ${14 * k} ${-16 * k} q${6 * k} ${-14 * k} ${24 * k} ${-6 * k} q${18 * k} ${-4 * k} ${18 * k} ${14 * k} q${12 * k} ${4 * k} ${4 * k} ${8 * k} Z" fill="#ffffff" ${L}/>`;
  }
  function grass(y, color) {
    return `<path d="M0 ${y} Q100 ${y - 14} 200 ${y} T400 ${y} V300 H0 Z" fill="${color || "#a9dc8f"}" ${L}/>`;
  }

  const SCENES = {
    fruit: () => `${sky("#cfe9fb", "#eef8ff", "fruit")}
      <circle cx="350" cy="46" r="24" fill="#ffd66b" ${L}/>
      ${cloud(150, 52, 1)}
      ${grass(188)}
      ${tree(96, 150, 70)}${tree(300, 152, 70, "#9ad683")}
      <ellipse cx="200" cy="196" rx="44" ry="18" fill="#7fc06d" ${L}/>`,
    animals: () => `${sky("#d7f0ff", "#f1faff", "animals")}
      ${cloud(250, 50, 1.1)}
      ${grass(130)}
      <path d="M20 130 q20 -38 46 -8 q14 -26 34 4 Z" fill="#7fc06d" ${L}/>
      <ellipse cx="190" cy="222" rx="150" ry="54" fill="#9fd7f2" ${L}/>
      <path d="M90 214 q30 -8 60 0 M220 238 q30 -8 60 0" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="276" cy="216" rx="30" ry="11" fill="#8fcf7a" ${L}/>
      <path d="M352 180 v-34 M362 182 v-44 M372 180 v-30" fill="none" ${L}/>`,
    sky: () => `${sky("#a9b9f0", "#fde2cf", "sky")}
      <circle cx="320" cy="34" r="3" fill="#ffffff"/><circle cx="260" cy="70" r="2.5" fill="#ffffff"/><circle cx="110" cy="96" r="2.5" fill="#ffffff"/>
      <path d="M0 250 Q90 196 190 240 T400 230 V300 H0 Z" fill="#b6dd96" ${L}/>
      <path d="M0 274 Q120 240 240 270 T400 262 V300 H0 Z" fill="#9fd07f" ${L}/>`,
    trip: () => `${sky("#cdeafc", "#f2fbff", "trip")}
      ${cloud(300, 46, 0.9)}
      <rect x="10" y="118" width="70" height="72" fill="#fde7c8" ${L}/><path d="M4 120 L45 88 L86 120 Z" fill="#f48f9b" ${L}/>
      <rect x="320" y="126" width="66" height="64" fill="#e6f0d6" ${L}/><path d="M314 128 L353 98 L392 128 Z" fill="#f6c453" ${L}/>
      <rect x="96" y="112" width="208" height="12" rx="4" fill="#c9b7a6" ${L}/>
      <path d="M120 124 v66 M280 124 v66" ${L}/>
      <rect x="0" y="190" width="400" height="24" fill="#efe3d3" ${L}/>
      <rect x="0" y="214" width="400" height="86" fill="#b9b3ad" ${L}/>
      <path d="M20 258 h40 M100 258 h40 M180 258 h40 M260 258 h40 M340 258 h40" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>`,
    garden: () => `${sky("#d9f1ff", "#f4fbff", "garden")}
      ${cloud(60, 60, 0.8)}
      <path d="M0 132 H400" ${L}/>
      ${[20, 70, 120, 170, 220, 270, 320, 370].map((x) => `<path d="M${x - 12} 176 V128 l12 -14 l12 14 V176 Z" fill="#fff6e6" ${L}/>`).join("")}
      ${grass(176, "#b3e09a")}
      <ellipse cx="250" cy="246" rx="88" ry="34" fill="#f7b6b6" ${L}/>
      <path d="M180 236 q70 22 140 0" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
      <circle cx="96" cy="220" r="7" fill="#f6c453"/><circle cx="76" cy="250" r="6" fill="#bcd7f5"/>`,
    beach: () => `${sky("#c8ebff", "#eefaff", "beach")}
      <circle cx="60" cy="40" r="22" fill="#ffd66b" ${L}/>
      <rect x="0" y="104" width="400" height="104" fill="#7fcbec" ${L}/>
      <path d="M30 140 q14 -8 28 0 M250 170 q14 -8 28 0 M300 128 q14 -8 28 0" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
      <path d="M0 200 Q100 186 200 202 T400 196 V300 H0 Z" fill="#f7e1a6" ${L}/>
      <circle cx="130" cy="270" r="3" fill="#e8c27c"/><circle cx="270" cy="282" r="3" fill="#e8c27c"/>`,
    forest: () => `${sky("#dff3e6", "#f4fbf3", "forest")}
      ${tree(68, 128, 62, "#7fbf6a")}${tree(338, 138, 58, "#8fcf7a")}
      <ellipse cx="200" cy="110" rx="70" ry="52" fill="#a7d98f" ${L}/>
      ${grass(176, "#9fd07f")}
      <path d="M170 300 Q190 236 200 190 Q214 236 236 300 Z" fill="#e8d2b4" ${L}/>`,
    farm: () => `${sky("#d3eefc", "#f3fbff", "farm")}
      ${cloud(140, 46, 0.9)}
      <rect x="266" y="98" width="110" height="96" fill="#f28b82" ${L}/>
      <path d="M256 104 L321 56 L386 104 Z" fill="#c9605a" ${L}/>
      <rect x="302" y="130" width="38" height="64" fill="#fff3df" ${L}/>
      ${grass(194, "#b6dd8f")}
      <path d="M0 214 H250 M0 238 H250" ${L}/>
      ${[16, 70, 124, 178, 232].map((x) => `<rect x="${x}" y="202" width="10" height="46" rx="3" fill="#fff3df" ${L}/>`).join("")}`,
    party: () => `<rect width="400" height="300" fill="#fde9f0"/>
      <path d="M0 26 Q100 60 200 26 T400 26" fill="none" ${L}/>
      ${[30, 80, 130, 180, 230, 280, 330, 370].map((x, i) => `<path d="M${x - 12} ${30 + (i % 2) * 6} l12 22 l12 -22 Z" fill="${["#f6c453", "#a9dcc8", "#bcd7f5", "#f48f9b"][i % 4]}" ${L}/>`).join("")}
      <rect x="0" y="210" width="400" height="90" fill="#e8d2b4" ${L}/>
      <rect x="40" y="186" width="320" height="22" rx="8" fill="#ffffff" ${L}/>
      <path d="M60 208 v40 M340 208 v40" ${L}/>`,
    zoo: () => `${sky("#d6f0fb", "#f3fbff", "zoo")}
      <rect x="320" y="60" width="16" height="120" fill="#b98a62" ${L}/>
      <path d="M290 70 q38 -40 76 0" fill="none" stroke="#8fcf7a" stroke-width="14" stroke-linecap="round"/>
      ${grass(176, "#b8de92")}
      <path d="M0 198 H400" ${L}/>
      ${[10, 60, 110, 160, 210, 260, 310, 360].map((x) => `<rect x="${x}" y="186" width="8" height="26" rx="3" fill="#c9a27a" ${L}/>`).join("")}
      <ellipse cx="150" cy="262" rx="44" ry="14" fill="#9fd7f2" ${L}/>`,
  };

  function scene(id) {
    const draw = SCENES[id];
    if (!draw) return "";
    return `<svg class="book-scene" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${draw()}</svg>`;
  }

  return { scene, ids: Object.keys(SCENES) };
});
