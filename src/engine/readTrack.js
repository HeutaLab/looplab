/* Reads a pupil's Sonic Pi code without running it.

   The real Sonic Pi decides whether code works and says what is wrong in its
   own log. This only looks for the slips that stop most ten-year-olds, and
   lists what the track is made of, so the score and the teacher's page rest on
   the code and not on a tick box. */
import { DRUM_WORDS } from "./parser.js";

/* Code copied out of a chat brings its wrapping with it. */
export function cleanPaste(text) {
  let t = String(text ?? "")
    .replace(/\r\n?/g, "\n")
    .replace(/[   ]/g, " ")
    .replace(/[​﻿]/g, "")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'");
  const fenced = t.match(/```[a-z]*\n([\s\S]*?)```/i);
  if (fenced) t = fenced[1];
  return t.replace(/^\s*\n/, "").trimEnd();
}

/* A line with its comment and its strings taken out. */
const bare = (line) => line.replace(/"[^"]*"|'[^']*'/g, '""').replace(/#.*$/, "").trimEnd();

const WORDS = ["play", "sample", "sleep", "use_synth", "use_bpm", "live_loop", "with_fx", "choose", "rrand"];
const USE_WORDS = { play: /\bplay(_pattern\w*|_chord)?\b/, use_synth: /\b(use_synth|with_synth|synth)\b/, choose: /(\bchoose\b|\.choose\b)/, rrand: /\b(rrand(_i)?|rand(_i)?|one_in|dice)\b/ };
const OPENERS = /^\s*(if|unless|case|def|begin|while|until|for)\b/;

export function readTrack(code) {
  const rows = cleanPaste(code).split("\n");
  const uses = {};
  const loops = [];
  const problems = [];
  const open = []; // { row, loop }
  let sounds = 0;
  /* Names the pupil (or Gemini) made up: `kick = :bd_haus`, `define :drums do`.
     They are allowed to appear without a colon, and to do their own sleeping. */
  const whole = rows.map(bare).join("\n");
  const named = new Set([...whole.matchAll(/^\s*([a-z]\w*)\s*=[^=]/gm)].map((m) => m[1]));
  for (const m of whole.matchAll(/\|([^|\n]+)\|/g)) m[1].split(",").forEach((n) => named.add(n.trim()));
  const made = [...whole.matchAll(/\bdefine\s+:(\w+)/g)].map((m) => m[1]);
  const callsMade = made.length ? new RegExp(`^(${made.join("|")})\\b`) : null;
  const bad = (row, msg) => problems.push({ row, msg });

  rows.forEach((raw, row) => {
    const line = bare(raw);
    const text = line.trim();
    if (!text) return;

    for (const w of WORDS) if ((USE_WORDS[w] || new RegExp(`\\b${w}\\b`)).test(text)) uses[w] = (uses[w] || 0) + 1;
    if (/\.times\s+do\b/.test(text)) uses.times = (uses.times || 0) + 1;
    if (USE_WORDS.play.test(text) || /\bsample\b/.test(text) || /\bsynth\s+:/.test(text)) sounds++;
    if (/\b(sleep|sync|wait|play_pattern\w*)\b/.test(text) || (callsMade && callsMade.test(text))) open.forEach((o) => (o.waits = true));

    const caps = text.match(/^(Play|Sleep|Sample|Live_loop|Live_Loop|Use_synth|Use_bpm|With_fx|End)\b/);
    if (caps) bad(row, `Sonic Pi words are all small letters: \`${caps[1].toLowerCase()}\``);
    if (/^live loop\b/.test(text)) bad(row, "`live_loop` needs the underscore in the middle.");
    const comma = text.match(/^(sleep|play|use_bpm)\s+(\d+),(\d+)$/);
    if (comma) bad(row, `Use a dot for decimals: \`${comma[1]} ${comma[2]}.${comma[3]}\``);
    const noColon = text.match(/^(sample|use_synth|live_loop|with_fx)\s+([a-z]\w*)\s*(,|do\b|$)/);
    if (noColon && !named.has(noColon[2])) {
      const known = noColon[1] === "sample" && DRUM_WORDS[noColon[2]];
      bad(row, `The name needs a colon in front: \`${noColon[1]} :${known || noColon[2]}\``);
    }
    if (/^live_loop\b/.test(text) && !/\bdo\b/.test(text)) bad(row, "`live_loop` needs `do` at the end of its line.");
    if (/\.times\s*$/.test(text)) bad(row, "`.times` needs `do` after it.");

    const doWords = (text.match(/\bdo\b/g) || []).length;
    const starts = OPENERS.test(line) && !doWords ? 1 : doWords;
    const name = text.match(/^live_loop\s+:?"*(\w*)/);
    for (let i = 0; i < starts; i++) open.push({ row, loop: i === 0 && name ? name[1] || "loop" : null, waits: false });
    const ends = (text.match(/(^|[\s;])end\b/g) || []).length;
    for (let i = 0; i < ends; i++) {
      const o = open.pop();
      if (!o) bad(row, "There is an extra `end` here. Each `end` needs a `do` above it.");
      else if (o.loop) {
        loops.push(o.loop);
        if (!o.waits) bad(o.row, `The loop \`:${o.loop}\` has no \`sleep\`, so Sonic Pi will stop it.`);
        if (loops.indexOf(o.loop) !== loops.length - 1) bad(o.row, `Two loops are called \`:${o.loop}\`. Give one a new name.`);
      }
    }
  });
  open.forEach((o) => bad(o.row, "This `do` has no `end`. Add one where the loop should stop."));
  problems.sort((a, b) => a.row - b.row);

  const lines = rows.filter((r) => bare(r).trim()).length;
  /* Enough to call a track: it makes sound, it leaves gaps, nothing is broken. */
  const missing = [];
  if (sounds < 4) missing.push("at least 4 lines that make a sound");
  if (!uses.sleep) missing.push("a `sleep`");
  return { lines, sounds, loops, uses, problems, missing, ready: !problems.length && !missing.length };
}

/* How much of a remix is new: lines added and lines taken out. */
export function changed(before, after) {
  const bag = (c) => cleanPaste(c).split("\n").map((l) => bare(l).trim().replace(/\s+/g, " ")).filter(Boolean);
  const left = bag(before);
  let added = 0;
  for (const l of bag(after)) {
    const i = left.indexOf(l);
    if (i < 0) added++;
    else left.splice(i, 1);
  }
  return { added, removed: left.length };
}
