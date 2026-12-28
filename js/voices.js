(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.voices = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // The voices a parent can pick in 家長角落 → 設定 (TY, 2026-12-28: 「app保留不同版本的語音供家長切換」).
  // The first is 曉臻: she has every line and says whatever another voice has no recording of. A further
  // voice is one row here, { id, name, note }, beside its folder audio/voices/<id>/ (docs/voices.md).
  // With one row there is nothing to pick, so 設定 does not show it.
  const LIST = [
    { id: "hsiaochen", name: "曉臻", note: "原本的聲音" },
  ];

  // Voices that tell stories and nothing else (TY, 2026-12-28: 「只有故事用新的聲音」). A story with
  // "voice": "<id>" in content/*-stories.json is told by her alone, whatever voice the phone has; there is
  // nothing to pick, so 設定 does not list her. lively is MediaTek's BreezyVoice, sample 5, 活潑女聲.
  const TELLERS = [{ id: "lively" }];

  // The voice is kept on the phone, apart from the children: it is not in the family's shared
  // progress, and 清除資料 leaves it as it is.
  const KEY = "bobo.voice.v1";
  // What 聽聽看 says: the same words in every voice.
  const SAMPLE = "波波打開黃色的雨傘，和小貓一起撐。";

  // A voice that was taken out of the list, or one this version does not know yet, is 曉臻.
  const find = (id) => LIST.find((voice) => voice.id === id) || LIST[0];
  const many = () => LIST.length > 1;
  const dirOf = (id) => (find(id) === LIST[0] ? "" : `audio/voices/${find(id).id}/`);

  return { LIST, TELLERS, KEY, SAMPLE, find, many, dirOf };
});
