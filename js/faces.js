// The round picture of a child: the face of the friend this child picked (meta.petId), cut out of the
// friend's own drawing (img/pets), on a plain colour. A child picks one animal, not a picture and a pet
// (TY, 2026-12-28: 「我覺得是icon要改」, 「選圖像又要選寵物嗎」). Two children may have the same friend, so no
// two of them have the same colour behind it.
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.faces = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // cut: the middle and the width of the round piece, in the 256 × 256 picture.
  const FACES = {
    bobo: { name: "小鳥", back: "#ffe2b0", cut: [124, 108, 196] },
    dog: { name: "小狗", back: "#d3ebd0", cut: [124, 100, 208] },
    cat: { name: "小貓", back: "#e4daf6", cut: [114, 96, 186] },
    rabbit: { name: "兔子", back: "#ffd8c2", cut: [118, 98, 182] },
    panda: { name: "熊貓", back: "#d3ebec", cut: [130, 98, 184] },
    dino: { name: "小恐龍", back: "#cbe4f8", cut: [117, 94, 178] },
    leopard: { name: "石虎", back: "#f3e6a4", cut: [114, 94, 184] },
  };
  // For the second, third and fourth child with a friend that another child has too (four children at most).
  const SPARE = ["#a6dbd2", "#f5b3a2", "#d9c7ae"];
  const known = (pet) => (Object.prototype.hasOwnProperty.call(FACES, pet) ? pet : "bobo");

  // [{ id, pet }] → { child id: colour behind the face }. Children are taken by id, which is the same on
  // every phone of a family, so a child looks the same on all of them.
  function backs(kids) {
    const out = Object.create(null);
    const met = new Set();
    let extra = 0;
    kids.slice().sort((a, b) => (String(a.id) < String(b.id) ? -1 : 1)).forEach((kid) => {
      const pet = known(kid.pet);
      out[kid.id] = met.has(pet) ? SPARE[extra++ % SPARE.length] : FACES[pet].back;
      met.add(pet);
    });
    return out;
  }

  // [{ id, pet, name }] → { child id: what the child is called on a page }. A child without a nickname is
  // called by its friend when there are more children (TY, 2026-12-28: 「可以不填嗎 這樣怎麼選」), and no two
  // children are called the same: 兔子 1, 兔子 2. Nothing of this is saved.
  const NO_NAME = "小朋友";
  function labels(kids) {
    const out = Object.create(null);
    const rows = kids.slice().sort((a, b) => (String(a.id) < String(b.id) ? -1 : 1));
    const plain = (kid) => (kid.name && (kid.name !== NO_NAME || rows.length < 2) ? kid.name : rows.length < 2 ? NO_NAME : FACES[known(kid.pet)].name);
    const all = rows.map(plain);
    const met = new Set(all.filter((name) => all.indexOf(name) === all.lastIndexOf(name)));
    rows.forEach((kid, i) => {
      let name = all[i];
      if (all.indexOf(name) !== all.lastIndexOf(name)) for (let n = 1; met.has(name) || n === 1; n += 1) name = `${all[i]} ${n}`;
      met.add(name);
      out[kid.id] = name;
    });
    return out;
  }

  // back: from backs(); left out, the friend's own.
  function html(petId, back) {
    const pet = known(petId);
    const [x, y, wide] = FACES[pet].cut;
    const part = (n) => `${Math.round((n / wide) * 1000) / 10}%`;
    return `<span class="face" style="background:${back || FACES[pet].back}" data-pet="${pet}" aria-hidden="true"><img src="img/pets/${pet}-happy.webp" alt="" draggable="false" style="width:${part(256)};left:${part(wide / 2 - x)};top:${part(wide / 2 - y)}"></span>`;
  }

  return { FACES, SPARE, NO_NAME, backs, labels, html };
});
