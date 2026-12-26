// 家長角落 asks a multiplication first (TY, 2026-12-26). For the simulated phones: types the answer (or a wrong
// one) on the keys of the screen when the question is there. True when it was.
module.exports = function answerGate(doc, right = true) {
  const sum = doc.querySelector(".gate-sum");
  if (!sum) return false;
  const [a, b] = sum.textContent.match(/\d+/g).map(Number);
  const answer = right ? a * b : (a * b === 40 ? 41 : 40);
  String(answer).split("").forEach((n) => {
    doc.querySelector(`[data-act="gate-key"][data-id="${n}"]`).dispatchEvent(new doc.defaultView.MouseEvent("click", { bubbles: true }));
  });
  return true;
};
