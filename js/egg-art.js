(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.eggArt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // Drawings for 孵蛋, in the same 繪本風 as the furniture: pastel fills, warm-brown line.
  const L = 'stroke="#7b5a45" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"';
  const EGG_PATH = "M30 4 C46 4 56 28 56 46 C56 64 45 74 30 74 C15 74 4 64 4 46 C4 28 14 4 30 4Z";
  const ART = {
    egg: {
      w: 60,
      h: 78,
      svg: `<defs><radialGradient id="egg-shell" cx="36%" cy="28%" r="75%"><stop offset="0" stop-color="#fffdf6"/><stop offset="1" stop-color="#f6e7c8"/></radialGradient></defs>`
        + `<path d="${EGG_PATH}" fill="url(#egg-shell)" ${L}/>`
        + `<circle cx="20" cy="30" r="4.5" fill="#bcd7f5"/><circle cx="40" cy="24" r="3.5" fill="#f7b5c0"/><circle cx="38" cy="48" r="5" fill="#a9dcc8"/><circle cx="18" cy="56" r="3.5" fill="#f6c453"/><circle cx="30" cy="40" r="2.6" fill="#f7b5c0"/>`
        + `<path d="M16 16 q4 -6 10 -7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
    },
    // The two halves after the egg opens.
    "egg-top": {
      w: 60,
      h: 40,
      svg: `<path d="M30 4 C44 4 53 22 55 34 L46 28 L38 36 L30 28 L22 36 L14 28 L5 34 C7 22 16 4 30 4Z" fill="#fffaf0" ${L}/><circle cx="20" cy="22" r="4" fill="#bcd7f5"/><circle cx="40" cy="18" r="3.2" fill="#f7b5c0"/>`,
    },
    "egg-bottom": {
      w: 60,
      h: 44,
      svg: `<path d="M4 12 L14 6 L22 14 L30 6 L38 14 L46 6 L56 12 C56 30 45 40 30 40 C15 40 4 30 4 12Z" fill="#f8ecd2" ${L}/><circle cx="38" cy="22" r="4.5" fill="#a9dcc8"/><circle cx="18" cy="28" r="3.2" fill="#f6c453"/>`,
    },
    // A plain cushion of straw that is always under the egg.
    straw: {
      w: 110,
      h: 30,
      svg: `<ellipse cx="55" cy="18" rx="52" ry="11" fill="#f2d48f" ${L}/><path d="M14 16 l10 -6 M30 22 l12 -8 M52 14 l10 6 M70 22 l10 -8 M86 14 l12 6" stroke="#d7ae5f" stroke-width="2.2" stroke-linecap="round"/>`,
    },
    // The nest in two pieces so the egg sits inside it: the back (the bowl and its dark inside)
    // goes behind the egg, the front (only the woven side below the front rim) goes over the
    // bottom of the egg.
    nest: {
      w: 110,
      h: 44,
      svg: `<path d="M4 14 C8 38 30 42 55 42 C80 42 102 38 106 14 Z" fill="#d9a066" ${L}/><path d="M4 14 C20 22 90 22 106 14 C100 8 10 8 4 14Z" fill="#b98447" ${L}/><path d="M98 12 l10 -6 M6 12 l-4 -7" stroke="#b98447" stroke-width="2.4" stroke-linecap="round"/>`,
    },
    "nest-front": {
      w: 110,
      h: 44,
      svg: `<path d="M4 14 C20 22 90 22 106 14 C102 38 80 42 55 42 C30 42 8 38 4 14Z" fill="#d9a066" ${L}/><path d="M12 26 q14 6 26 0 q14 6 26 0 q14 6 26 0 M18 34 q12 5 24 0 q12 5 24 0 q12 5 22 0" fill="none" stroke="#a5713a" stroke-width="2" stroke-linecap="round"/>`,
    },
    // A pink knit hat with a pom-pom, drawn 60 wide like the egg so it sits on the egg's top.
    hat: {
      w: 60,
      h: 36,
      svg: `<path d="M10 25 C10 9 50 9 50 25 Z" fill="#f48f9b" ${L}/><path d="M7 25 H53 Q55 32 53 34 H7 Q5 32 7 25Z" fill="#f7b5c0" ${L}/><path d="M13 28 v4 M19 28 v4 M25 28 v4 M31 28 v4 M37 28 v4 M43 28 v4 M49 28 v4" stroke="#e98a9a" stroke-width="1.8" stroke-linecap="round"/><circle cx="30" cy="8" r="6" fill="#fff" ${L}/><path d="M18 15 q4 -3 8 -2 M34 13 q4 0 7 3" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>`,
    },
    // What the egg shows as its bar fills, drawn in the egg's own 60 x 78 box.
    crack1: {
      w: 60,
      h: 78,
      svg: `<path d="M44 46 l-5 6 5 4 -4 6" fill="none" ${L}/>`,
    },
    crack2: {
      w: 60,
      h: 78,
      svg: `<path d="M8 40 l7 -3 4 5 6 -4 5 4 6 -5 5 4 7 -3 6 4" fill="none" ${L}/>`,
    },
    crack3: {
      w: 60,
      h: 78,
      svg: `<path d="M16 50 l5 5 -4 5 4 5 M30 60 l-3 6 4 4 M48 34 l-4 3" fill="none" ${L}/>`,
    },
    // Two eyes peeking through a gap in the shell. They show no animal, so the baby stays a surprise.
    peek: {
      w: 60,
      h: 78,
      svg: `<path d="M10 38 l7 -5 6 5 7 -6 7 6 6 -6 7 5 0 10 -7 -4 -6 6 -7 -6 -7 6 -6 -6 -7 4Z" fill="#4a3a2e" stroke="#7b5a45" stroke-width="1.6" stroke-linejoin="round"/><circle cx="23" cy="42" r="4.6" fill="#fff"/><circle cx="23.8" cy="42.6" r="2.4" fill="#2c241c"/><circle cx="38" cy="42" r="4.6" fill="#fff"/><circle cx="38.8" cy="42.6" r="2.4" fill="#2c241c"/>`,
    },
    // 星星吊飾: three stars hanging over the egg.
    stars: {
      w: 70,
      h: 56,
      svg: `<path d="M35 0 V10 M8 10 H62 M12 10 V26 M35 10 V36 M58 10 V22" stroke="#c9a888" stroke-width="2" stroke-linecap="round"/><path d="M12 26 l3 6 6.6 1 -4.8 4.6 1.1 6.6 -5.9 -3.1 -5.9 3.1 1.1 -6.6 -4.8 -4.6 6.6 -1z" fill="#f6c453" ${L}/><path d="M35 36 l3 6 6.6 1 -4.8 4.6 1.1 6.6 -5.9 -3.1 -5.9 3.1 1.1 -6.6 -4.8 -4.6 6.6 -1z" fill="#f7b5c0" ${L}/><path d="M58 22 l3 6 6.6 1 -4.8 4.6 1.1 6.6 -5.9 -3.1 -5.9 3.1 1.1 -6.6 -4.8 -4.6 6.6 -1z" fill="#bcd7f5" ${L}/>`,
    },
    // 小枕頭: a soft yellow pillow with a star, behind the egg.
    pillow: {
      w: 60,
      h: 62,
      svg: `<path d="M6 30 C2 12 12 4 30 4 C48 4 58 12 54 30 C58 48 48 58 30 58 C12 58 2 48 6 30Z" fill="#fde7a8" ${L}/><path d="M14 14 q16 6 32 0 M14 46 q16 -6 32 0" stroke="#f0c96a" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M30 20 l3 6 6.5 1 -4.7 4.6 1.1 6.5 -5.9 -3.1 -5.9 3.1 1.1 -6.5 -4.7 -4.6 6.5 -1z" fill="#f6c453" stroke="#c9963a" stroke-width="1.6" stroke-linejoin="round"/>`,
    },
    lamp: {
      w: 46,
      h: 86,
      svg: `<circle cx="23" cy="20" r="20" fill="#ffe9a3" opacity=".55"/><path d="M9 28 L15 6 H31 L37 28 Z" fill="#f6c453" ${L}/><path d="M23 28 V76" ${L}/><ellipse cx="23" cy="78" rx="15" ry="5" fill="#e9c39b" ${L}/><circle cx="23" cy="32" r="4" fill="#fff6c8" stroke="#7b5a45" stroke-width="1.8"/>`,
    },
    music: {
      w: 56,
      h: 54,
      svg: `<rect x="5" y="24" width="46" height="26" rx="5" fill="#bcd7f5" ${L}/><path d="M5 24 L12 10 H44 L51 24 Z" fill="#9fc3ec" ${L}/><circle cx="28" cy="37" r="5" fill="#f6c453" stroke="#7b5a45" stroke-width="1.8"/><path d="M51 34 h4 v6" ${L} fill="none"/><path d="M40 6 v-5 l7 2 v5" fill="none" stroke="#f48f9b" stroke-width="2.2" stroke-linecap="round"/><circle cx="39" cy="6" r="2.4" fill="#f48f9b"/><circle cx="46" cy="8" r="2.4" fill="#f48f9b"/>`,
    },
    // Little marks drawn next to buttons: a tree (院子) and the egg's nest (孵蛋房間).
    "go-yard": {
      w: 48,
      h: 48,
      svg: `<rect x="20" y="28" width="8" height="16" rx="2" fill="#c9a07a" ${L}/><circle cx="24" cy="20" r="15" fill="#a8d59a" ${L}/><circle cx="18" cy="17" r="2.6" fill="#f48f9b"/><circle cx="29" cy="24" r="2.6" fill="#f48f9b"/><path d="M6 44 H42" ${L}/>`,
    },
    "go-hatch": {
      w: 48,
      h: 48,
      svg: `<path d="M24 4 C33 4 38 17 38 25 C38 33 32 37 24 37 C16 37 10 33 10 25 C10 17 15 4 24 4Z" fill="#fffaf0" ${L}/><circle cx="19" cy="20" r="2.6" fill="#bcd7f5"/><circle cx="28" cy="27" r="2.6" fill="#f7b5c0"/><path d="M4 32 C6 44 16 46 24 46 C32 46 42 44 44 32 Z" fill="#d9a066" ${L}/>`,
    },
  };

  function svg(name, cls) {
    const piece = ART[name];
    if (!piece) return "";
    return `<svg class="${cls || "egg-piece"} egg-${name}" viewBox="0 0 ${piece.w} ${piece.h}" aria-hidden="true" focusable="false">${piece.svg}</svg>`;
  }

  return { svg, names: Object.keys(ART) };
});
