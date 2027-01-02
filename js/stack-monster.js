(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.stackMonster = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // 做小怪獸, a game of 學英文 (js/stack.js has what all its games share, js/stack-monster-art.js draws). TY, 2027-01-02:
  // 「想一下 還有什麼像疊漢堡類似的遊戲」, and to the sketches 「都做」.
  //
  // The child hears a colour or a part and taps it among 2 to 4 pictures, and the monster gets it. A question is about
  // colours only or about parts only, so one answer is right. The first colour is its body, the second its belly, the
  // third its spots. At 困難 a part comes with a colour (「yellow tail」), as one answer: the cards are two parts in two
  // colours. No monster is left half made: what the child missed is put on as well, only without a coin and a dot.
  const PARTS = ["eyes", "hand", "foot", "mouth", "ear", "nose", "hair", "tail", "wings"];
  const COLORS = ["red", "blue", "yellow", "green", "pink", "purple", "orange-color", "white", "brown", "black"];
  const FACE = ["eyes", "mouth"]; // there from the start when they are not asked for: no monster without a face
  const isColor = (id) => COLORS.includes(id);
  // 「yellow tail」 is one wish with two words in it.
  const words = (id) => {
    const at = String(id).indexOf(" "); // 「ice cream」 is one word
    return at > 0 && COLORS.includes(id.slice(0, at)) && PARTS.includes(id.slice(at + 1)) ? [id.slice(0, at), id.slice(at + 1)] : [String(id)];
  };
  const partOf = (id) => words(id).find((word) => PARTS.includes(word)) || "";
  const colorOf = (id) => words(id).find(isColor) || "";

  // What there is to choose from for each part (js/stack-monster-art.js). Eyes are always two or more, because the word is eyes.
  const SHAPES = ["round", "tall", "drop", "square", "fluffy"];
  const STYLES = {
    eyes: ["two", "three", "stalk", "big", "uneven"],
    mouth: ["tooth", "open", "two"],
    nose: ["pig", "big"],
    ear: ["round", "cat", "bunny", "fin"],
    hand: ["five", "three"],
    foot: ["bare"],
    hair: ["long", "spike", "swirl"],
    tail: ["dragon", "curl", "pom"],
    wings: ["feather", "butterfly", "dragon"],
  };
  const LIKE_BODY = ["ear", "hand", "tail"]; // these have the colour of the body, the others the second colour
  const SECOND = ["orange-color", "yellow", "pink", "blue", "green", "purple"];
  // Colours that together look like a monster of somebody else's, or like something nobody wants on its head.
  const clash = (body, part, color) => (body === "red" && color === "orange-color" && part !== "belly") || (body === "pink" && color === "red" && part === "foot")
    || (body === "blue" && color === "purple" && part === "spots");

  const ALBUM = 5; // so many made earlier dance along

  const pickOne = (list, rng) => list[Math.floor(rng() * list.length)];

  // How one monster looks: the shape of its body and of every part, and the colours of parts asked for without one.
  function look(body, not, rng) {
    const shape = pickOne(SHAPES.filter((id) => id !== not), rng);
    const style = {};
    PARTS.forEach((part) => { style[part] = pickOne(STYLES[part], rng); });
    const second = pickOne(SECOND.filter((id) => id !== body && !clash(body, "foot", id)), rng);
    const tint = {};
    PARTS.forEach((part) => { tint[part] = LIKE_BODY.includes(part) ? body : second; });
    return { shape, style, tint };
  }

  // tools: pick(ids, n, fresh) → { words, fresh }, shuffle(list), besides(a, b), rng, of js/stack.js.
  function round(level, n, tools) {
    const { pick, shuffle, besides, rng } = tools;
    const cards = { 1: 2, 2: 3, 3: 4 }[level] || 2;
    // One monster with ten different wishes, once enough words were met; until then two small ones, with the same five
    // words each.
    const want = level === 3 ? { colors: 4, parts: 8 } : { colors: 3, parts: 7 };
    let colors = pick(COLORS, want.colors, 2);
    let parts = pick(PARTS, want.parts, 3);
    const one = level > 1 && colors.words.length === want.colors && parts.words.length === want.parts;
    if (!one) { colors = pick(COLORS, 2, 2); parts = pick(PARTS, 3, 3); }
    const c = shuffle(colors.words);
    // The body gets a colour that goes with all the others, whichever of them becomes its spots.
    if (one) { const at = c.findIndex((id) => !c.some((other) => clash(id, "spots", other))); c.unshift(...c.splice(Math.max(at, 0), 1)); }
    const looks = [];
    const steps = [];
    const group = (id) => (isColor(id) ? COLORS : PARTS);
    const known = colors.words.concat(parts.words);
    const choose = (id) => {
      const out = [id];
      shuffle(known.filter((x) => group(id).includes(x))).concat(shuffle(group(id))).forEach((other) => {
        if (out.length < cards && !out.includes(other) && out.every((have) => !isColor(id) || besides(have, other))) out.push(other);
      });
      return shuffle(out);
    };
    const add = (wish, list) => steps.push({ type: "st-order", want: [wish], cards: list, m: looks.length - 1 });
    const single = (wish) => add(wish, choose(wish));
    // The face comes first: then the monster asks for the rest itself.
    const faceFirst = (list) => FACE.filter((id) => list.includes(id)).concat(shuffle(list.filter((id) => !FACE.includes(id))));
    if (!one) {
      [c, c.slice().reverse()].forEach((two) => {
        looks.push(look(two[0], looks.length ? looks[0].shape : "", rng));
        single(two[0]);
        const list = faceFirst(parts.words);
        list.slice(0, 2).forEach(single);
        single(two[1]);
        list.slice(2).forEach(single);
      });
    } else if (level < 3) {
      looks.push(look(c[0], "", rng));
      single(c[0]);
      const list = faceFirst(parts.words);
      const face = list.filter((id) => FACE.includes(id));
      face.forEach(single);
      shuffle(list.filter((id) => !FACE.includes(id)).concat(c.slice(1))).forEach(single);
    } else {
      looks.push(look(c[0], "", rng));
      single(c[0]);
      const list = faceFirst(parts.words);
      const face = list.filter((id) => FACE.includes(id));
      const rest = list.filter((id) => !FACE.includes(id));
      face.forEach(single);
      shuffle([c[1]].concat(rest)).forEach((id, index) => {
        if (isColor(id)) { single(id); return; }
        const fits = shuffle(c).filter((color) => !clash(c[0], id, color) && !(id === "hair" && color === "brown" && looks[0].style.hair === "swirl"));
        const color = fits[index % fits.length];
        const other = shuffle(c).concat(shuffle(COLORS)).find((x) => besides(color, x));
        const part = shuffle(rest).concat(shuffle(PARTS)).find((x) => x !== id && !FACE.includes(x));
        add(`${color} ${id}`, shuffle([`${color} ${id}`, `${other} ${id}`, `${color} ${part}`, `${other} ${part}`]));
      });
      steps.splice(n);
    }
    const fresh = colors.fresh.concat(parts.fresh);
    return { words: known, fresh: known.filter((id) => fresh.includes(id)), steps, looks };
  }

  // The monster as it is now: done are the wishes of its own that were answered or shown.
  function state(look0, done, asked) {
    const out = { shape: look0.shape, body: "", belly: "", spots: "", parts: {} };
    FACE.forEach((part) => { if (!asked.some((id) => partOf(id) === part)) out.parts[part] = [look0.style[part], ""]; });
    done.forEach((id) => {
      const part = partOf(id);
      if (part) out.parts[part] = [look0.style[part], colorOf(id) || look0.tint[part]];
      else if (!out.body) out.body = id;
      else if (!out.belly) out.belly = id;
      else out.spots = id;
    });
    return out;
  }

  // A monster out of the saved progress, or null: only what this version can draw.
  function clean(one) {
    if (!one || !SHAPES.includes(one.shape) || !isColor(one.body) || !one.parts || typeof one.parts !== "object") return null;
    const parts = {};
    PARTS.forEach((part) => {
      const row = one.parts[part];
      if (Array.isArray(row) && STYLES[part].includes(row[0]) && (isColor(row[1]) || FACE.includes(part))) parts[part] = [row[0], isColor(row[1]) ? row[1] : ""];
    });
    if (!FACE.every((part) => parts[part])) return null;
    return { shape: one.shape, body: one.body, belly: isColor(one.belly) ? one.belly : "", spots: isColor(one.spots) ? one.spots : "", parts };
  }
  const album = (list) => (Array.isArray(list) ? list : []).map(clean).filter(Boolean).slice(0, ALBUM);
  const isLook = (one) => Boolean(one) && SHAPES.includes(one.shape) && Boolean(one.style) && Boolean(one.tint)
    && PARTS.every((part) => STYLES[part].includes(one.style[part]) && isColor(one.tint[part]));

  return { PARTS, COLORS, FACE, SHAPES, STYLES, ALBUM, isColor, words, partOf, colorOf, clash, round, state, clean, album, isLook };
});
