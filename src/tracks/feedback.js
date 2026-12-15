/* Reads the answer a pupil brings back from Gemini.

   The prompt asks for one shape, and chat models wander from it: bold labels,
   bullets, "4 out of 5". This takes what it can find and keeps the whole text
   either way, so a pupil is never told their feedback is wrong. The scores are
   Gemini's opinion of the code. It has not heard the track, and nothing here
   turns them into a mark. */
const SCORED = [
  ["beat", "Beat"],
  ["notes", "Notes"],
  ["shape", "Shape"],
  ["code", "Code"],
];
const SAID = [
  ["well", "Works well"],
  ["next", "Try next"],
  ["question", "Question"],
];
export const FEEDBACK_PARTS = SCORED;

export function readFeedback(text) {
  /* Markdown marks go, but an underscore inside a word is Sonic Pi's own
     (live_loop, use_synth, :bd_haus), so only one at the edge of a word does. */
  const rows = String(text ?? "").replace(/[*#`>]/g, "").replace(/(^|\W)_+|_+(?=\W|$)/gm, "$1").split("\n").map((r) => r.replace(/^\s*(?:[-•]|\d+[.)])\s*/, "").trim());
  const all = [...SCORED, ...SAID];
  const found = {};
  let last = null;
  for (const row of rows) {
    const hit = all.find(([, label]) => new RegExp(`^${label}\\s*[:\\-–—]`, "i").test(row));
    if (hit) {
      last = hit[0];
      found[last] = row.slice(hit[1].length).replace(/^\s*[:\-–—]\s*/, "");
    } else if (row && last) found[last] += ` ${row}`;
    else if (!row) last = last && !found[last] ? last : null;
  }
  const scores = {};
  for (const [key] of SCORED) {
    const m = (found[key] || "").match(/^([1-5])\s*(?:\/|out of)\s*5\s*[-–—:.,]*\s*/i);
    if (m) {
      scores[key] = Number(m[1]);
      found[key] = found[key].slice(m[0].length);
    }
  }
  return { said: found, scores, shaped: Object.keys(scores).length >= 3 };
}
