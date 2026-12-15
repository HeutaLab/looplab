/* Nine success criteria, each with a mark suggested from what the pupil did.

   A suggestion is never more than that: the teacher sees the evidence beside
   it and can set a different mark. The rule is the same for the six Studio
   criteria, so a teacher can hold it in their head:
     Developing  started the level
     Secure      finished it, including the part with no help
     Mastered    then used it in a track of their own */
import { TRACKS } from "../data/tracks.js";
import { readTrack } from "../engine/readTrack.js";
import { REFS } from "./refs.js";
import { artistSteps, isRemix } from "./score.js";
import { liveTracks } from "./work.js";

export const MARKS = ["Not started", "Developing", "Secure", "Mastered"];

const STUDIO = {
  "ll-notes": { level: 0, uses: (u) => u.play && u.sleep },
  "ll-loops": { level: 1, uses: (u) => u.times },
  "ll-drums": { level: 2, uses: (u) => u.sample },
  "ll-synth": { level: 3, uses: (u) => u.use_synth },
  "ll-live": { level: 4, uses: (u) => u.live_loop >= 2 },
  "ll-random": { level: 5, uses: (u) => u.choose || u.rrand },
};

const TEXT = {
  "ll-notes": ["Notes", "Use play and sleep to make a tune"],
  "ll-loops": ["Repeats", "Repeat music with a loop"],
  "ll-drums": ["Drums", "Build a beat with sample"],
  "ll-synth": ["Sounds", "Choose an instrument with use_synth"],
  "ll-live": ["Live loops", "Run two live_loops together"],
  "ll-random": ["Surprise", "Use choose or rrand"],
  "ll-debug": ["Debugging", "Find and fix a bug by listening"],
  "ll-create": ["Own track", "Make a track in Sonic Pi"],
  "ll-improve": ["Improving", "Use feedback to improve a track"],
};
export const CRITERIA = REFS.map((ref) => ({ ref, short: TEXT[ref][0], text: TEXT[ref][1], name: `Can ${TEXT[ref][1][0].toLowerCase()}${TEXT[ref][1].slice(1)}` }));

/* How the unit is filed in Creance, beside the Year 4 "MakeCode Story Game".
   Creance knows a criterion by its ref, so the wording above can change at any
   time. A ref never can, once marks exist. */
export const CREANCE = { subject: "Computing", topic: "LoopLab" };

export function suggest(work) {
  const own = liveTracks(work.tracks).filter((t) => !isRemix(t)).map((t) => readTrack(t.code)).filter((r) => r.ready);
  const out = {};
  for (const [ref, { level, uses }] of Object.entries(STUDIO)) {
    const n = work.stars[level];
    out[ref] = n === 0 ? 0 : n < 3 ? 1 : own.some((r) => uses(r.uses)) ? 3 : 2;
  }
  const medals = TRACKS.filter((t) => work.records[t.id]).length;
  out["ll-debug"] = medals === 0 ? 0 : medals < 4 ? 1 : medals < TRACKS.length ? 2 : 3;
  const s = artistSteps(work.tracks);
  const started = liveTracks(work.tracks).some((t) => !isRemix(t) && t.code);
  out["ll-create"] = own.some((r) => r.uses.live_loop >= 3) ? 3 : s.made ? 2 : started ? 1 : 0;
  out["ll-improve"] = s.decided && s.remixed ? 3 : s.decided ? 2 : s.asked ? 1 : 0;
  return out;
}
