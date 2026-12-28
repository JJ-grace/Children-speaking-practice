(function (root, factory) {
  const api = factory();
  root.BOBO = root.BOBO || {};
  root.BOBO.patterns = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // Kind cues for the sounds still moving around at ages 4–6.
  // child lines are spoken aloud, so they stay finite and avoid clinical words.
  const cues = {
    "zh-z": { kind: "initial", heard: "ㄗ", target: "ㄓ", child: "剛剛聽起來像「ㄗ」，舌頭再捲起來試試「ㄓ」。" },
    "ch-c": { kind: "initial", heard: "ㄘ", target: "ㄔ", child: "剛剛聽起來像「ㄘ」，舌頭再捲起來試試「ㄔ」。" },
    "sh-s": { kind: "initial", heard: "ㄙ", target: "ㄕ", child: "剛剛聽起來像「ㄙ」，舌頭再捲起來，像在說「ㄕ」。" },
    "r-l": { kind: "initial", heard: "ㄌ", target: "ㄖ", child: "剛剛聽起來像「ㄌ」，舌頭捲起來，輕輕的「ㄖ」。" },
    "z-d": { kind: "initial", heard: "ㄉ", target: "ㄗ", child: "剛剛聽起來像「ㄉ」，牙齒輕輕碰上，再讓氣出來「ㄗ」。" },
    "c-s": { kind: "initial", heard: "ㄙ", target: "ㄘ", child: "剛剛聽起來像「ㄙ」，牙齒碰上，再吐一點氣「ㄘ」。" },
    "s-d": { kind: "initial", heard: "ㄉ", target: "ㄙ", child: "剛剛聽起來像「ㄉ」，牙齒合上，讓氣慢慢出來「ㄙ」。" },
    "j-z": { kind: "initial", heard: "ㄗ", target: "ㄐ", child: "剛剛聽起來像「ㄗ」，嘴巴扁扁的，試試看「ㄐ」。" },
    "q-j": { kind: "initial", heard: "ㄐ", target: "ㄑ", child: "氣少了一點。嘴巴扁扁的，再吐一點氣「ㄑ」。" },
    "x-j": { kind: "initial", heard: "ㄐ", target: "ㄒ", child: "剛剛聽起來像「ㄐ」，嘴巴扁扁的，氣慢慢出來「ㄒ」。" },
    "g-d": { kind: "initial", heard: "ㄉ", target: "ㄍ", child: "剛剛聽起來像「ㄉ」，嘴巴打開，聲音在後面「ㄍ」。" },
    "k-t": { kind: "initial", heard: "ㄊ", target: "ㄎ", child: "剛剛聽起來像「ㄊ」，聲音在後面，再吐一點氣「ㄎ」。" },
    "d-g": { kind: "initial", heard: "ㄍ", target: "ㄉ", child: "剛剛聽起來像「ㄍ」，舌頭頂一下牙齒後面「ㄉ」。" },
    "t-k": { kind: "initial", heard: "ㄎ", target: "ㄊ", child: "剛剛聽起來像「ㄎ」，舌尖碰牙齒後面，再吐一點氣「ㄊ」。" },
    "f-b": { kind: "initial", heard: "ㄅ", target: "ㄈ", child: "剛剛聽起來像「ㄅ」，上牙輕輕咬下唇「ㄈ」。" },
    "h-k": { kind: "initial", heard: "ㄎ", target: "ㄏ", child: "剛剛聽起來像「ㄎ」，嘴巴打開，像在哈氣「ㄏ」。" },
    "f-h": { kind: "initial", heard: "ㄏ", target: "ㄈ", child: "剛剛聽起來像「ㄏ」，上牙輕輕咬下唇「ㄈ」。" },
    "h-f": { kind: "initial", heard: "ㄈ", target: "ㄏ", child: "剛剛聽起來像「ㄈ」，嘴巴打開，像在哈氣「ㄏ」。" },
    "n-l": { kind: "initial", heard: "ㄌ", target: "ㄋ", child: "剛剛聽起來像「ㄌ」，用鼻子出氣，試試看「ㄋ」。" },
    "l-n": { kind: "initial", heard: "ㄋ", target: "ㄌ", child: "剛剛聽起來像「ㄋ」，舌頭輕輕彈一下「ㄌ」。" },
    "p-b": { kind: "initial", heard: "ㄅ", target: "ㄆ", child: "氣少了一點。嘴巴閉上，再吐一點氣。" },
    "b-p": { kind: "initial", heard: "ㄆ", target: "ㄅ", child: "氣多了一點。嘴巴輕輕碰上，氣少一點點。" },
    "eng-en": { kind: "final", heard: "ㄣ", target: "ㄥ", child: "尾巴的聲音聽起來像「ㄣ」，嘴巴再打開一點，到「ㄥ」。" },
    "en-eng": { kind: "final", heard: "ㄥ", target: "ㄣ", child: "尾巴的聲音聽起來像「ㄥ」，嘴巴收小一點，到「ㄣ」。" },
    "yu-i": { kind: "final", heard: "ㄧ", target: "ㄩ", child: "嘴唇再圓一點，像在說「ㄩ」。" },
  };

  const focuses = [
    { id: "zh", name: "ㄓ", hint: "舌尖上翹", note: "六歲前後還常常不穩" },
    { id: "ch", name: "ㄔ", hint: "舌尖上翹、送氣", note: "六歲前後還常常不穩" },
    { id: "sh", name: "ㄕ", hint: "舌尖上翹、摩擦", note: "六歲前後還常常不穩" },
    { id: "r", name: "ㄖ", hint: "舌尖上翹、振動", note: "常常到六歲還像「ㄌ」" },
    { id: "z", name: "ㄗ", hint: "舌尖抵齒背", note: "大約五歲" },
    { id: "c", name: "ㄘ", hint: "舌尖抵齒背、送氣", note: "大約五歲" },
    { id: "s", name: "ㄙ", hint: "舌尖近齒背、摩擦", note: "大約五歲" },
    { id: "j", name: "ㄐ", hint: "舌面抵上顎", note: "大約四到五歲" },
    { id: "q", name: "ㄑ", hint: "舌面抵上顎、送氣", note: "大約四到五歲" },
    { id: "x", name: "ㄒ", hint: "舌面近上顎、摩擦", note: "大約四到五歲" },
    { id: "g", name: "ㄍ", hint: "舌根抬起", note: "有的孩子會說成「ㄉ」" },
    { id: "k", name: "ㄎ", hint: "舌根抬起、送氣", note: "有的孩子會說成「ㄊ」" },
    { id: "f", name: "ㄈ", hint: "上齒輕觸下唇", note: "大約四到五歲" },
    { id: "h", name: "ㄏ", hint: "舌根摩擦", note: "有的孩子會說成「ㄎ」" },
    { id: "l", name: "ㄌ", hint: "舌尖抵上齒齦", note: "有的孩子和「ㄋ」會混" },
    { id: "n", name: "ㄋ", hint: "舌尖抵上齒齦、鼻音", note: "有的孩子和「ㄌ」會混" },
    { id: "nasal", name: "ㄣ／ㄥ", hint: "前鼻音、後鼻音", note: "鼻韻大約四到五歲" },
    { id: "tone", name: "聲調", hint: "聲音的高低", note: "二聲、三聲最容易靠近" },
  ];

  function patternCue(word, weak) {
    if (!word || !word.pattern || !weak || !weak.reading || !weak.target) return "";
    const spec = cues[word.pattern];
    if (!spec) return "";
    if (spec.kind === "final") {
      const heardFinal = weak.reading.f || "";
      const targetFinal = weak.target.f || "";
      if (heardFinal === spec.heard && targetFinal.indexOf(spec.target) !== -1) return spec.child;
      return "";
    }
    if (weak.reading.i === spec.heard && weak.target.i === spec.target) return spec.child;
    return "";
  }

  return { cues, focuses, patternCue };
});
