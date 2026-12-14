import { seq } from "../engine/interpreter.js";
import { DRUMS } from "../theme.js";

export const HOUSE_DRUMS = seq(null, [
  ["bd_haus", 0.5], ["drum_cymbal_closed", 0.5],
  ["bd_haus", 0.5], ["drum_cymbal_closed", 0.5],
  ["bd_haus", 0.5], ["drum_cymbal_closed", 0.5],
  ["bd_haus", 0.5], ["drum_cymbal_closed", 0.5],
]);

export const CLAPS = seq(null, [[null, 1], ["sn_dolf", 1], [null, 1], ["sn_dolf", 1]]);

export const TRACKS = [
  {
    id: "basement",
    codeMode: "chips",
    title: "Basement 707",
    style: "Chicago House",
    bpm: 126,
    emoji: "🕺",
    blurb: "Four-on-the-floor, offbeat bass and piano stabs — where house starts.",
    loops: [
      { name: "drums", icon: "🥁", lines: HOUSE_DRUMS, pool: null, startOn: true },
      {
        name: "claps",
        icon: "👏",
        lines: seq(null, [[null, 1], ["sn_dolf", 1], [null, 0.75], ["sn_dolf", 0.25], ["sn_dolf", 1]]),
        pool: null,
        startOn: false,
      },
      {
        name: "bass",
        icon: "🎸",
        lines: seq("piano", [[null, 0.5], [33, 0.5], [null, 0.5], [33, 0.5], [null, 0.5], [36, 0.5], [null, 0.5], [40, 0.5]]),
        pool: [33, 36, 40, 43, 45],
        startOn: false,
      },
      {
        name: "stabs",
        icon: "🎹",
        lines: seq("piano", [
            [null, 0.5], [[60, 64, 67], 0.5], [null, 0.5], [[60, 64, 67], 0.5], [null, 0.5],
            [[60, 64, 67], 0.5], [null, 0.5], [[57, 62, 65], 0.5]
          ]),
        pool: [57, 60, 62, 64, 65, 67],
        startOn: false,
      },
    ],
    bugs: [
      { loop: 2, find: ["play", 1], v: 34, hint: "One bass note leans a semitone too high." },
      { loop: 0, find: ["sample", 3], v: "sn_dolf", hint: "Something heavy got into the hats." },
      { loop: 3, find: ["sleep", 2], v: 0.25, hint: "The stabs are rushing — one gap is too short." },
    ],
  },
  {
    id: "acid",
    codeMode: "chips",
    title: "Acid Alley",
    style: "Acid House",
    bpm: 132,
    emoji: "🧪",
    blurb: "A squelchy :tb303 sixteenth-note riff that never stops wriggling.",
    loops: [
      {
        name: "drums",
        icon: "🥁",
        lines: seq(null, [
            ["bd_haus", 0.5], ["drum_cymbal_closed", 0.25], ["drum_cymbal_closed", 0.25], ["bd_haus", 0.5],
            ["drum_cymbal_closed", 0.25], ["drum_cymbal_closed", 0.25], ["bd_haus", 0.5],
            ["drum_cymbal_closed", 0.25], ["drum_cymbal_closed", 0.25], ["bd_haus", 0.5],
            ["drum_cymbal_closed", 0.25], ["drum_cymbal_closed", 0.25]
          ]),
        pool: null,
        startOn: true,
      },
      {
        name: "claps",
        icon: "👏",
        lines: seq(null, [[null, 1], ["sn_dolf", 1], [null, 1], ["sn_dolf", 0.75], ["sn_dolf", 0.25]]),
        pool: null,
        startOn: false,
      },
      {
        name: "acid",
        icon: "🧪",
        lines: seq("tb303", [
            [40, 0.25], [40, 0.25], [52, 0.25], [40, 0.25], [43, 0.25], [40, 0.25], [47, 0.25], [52, 0.25],
            [40, 0.25], [50, 0.25], [40, 0.25], [47, 0.25], [43, 0.25], [40, 0.25], [45, 0.25], [52, 0.25]
          ]),
        pool: [40, 43, 45, 47, 50, 52],
        startOn: false,
      },
      {
        name: "lead",
        icon: "🚨",
        lines: seq("saw", [[76, 0.5], [74, 0.5], [71, 1], [null, 2]]),
        pool: [67, 69, 71, 74, 76, 79],
        startOn: false,
      },
    ],
    bugs: [
      { loop: 2, find: ["play", 4], v: 41, hint: "One note in the riff isn't in the key." },
      { loop: 2, find: ["sleep", 7], v: 0.5, hint: "The riff has developed a limp." },
      { loop: 3, find: ["synth", 0], v: "pretty_bell", hint: "The siren has turned into a music box." },
    ],
  },
  {
    id: "golden",
    codeMode: "hybrid",
    title: "Golden Hour",
    style: "Piano House",
    bpm: 124,
    emoji: "🌅",
    blurb: "Four piano chords that actually move — hands in the air at dawn.",
    loops: [
      {
        name: "drums",
        icon: "🥁",
        lines: seq(null, [
            ["bd_haus", 0.5], ["drum_cymbal_closed", 0.5], ["bd_haus", 0.5], ["drum_cymbal_closed", 0.5],
            ["bd_haus", 0.5], ["drum_cymbal_closed", 0.5], ["bd_haus", 0.5], ["drum_cymbal_closed", 0.25],
            ["drum_cymbal_closed", 0.25]
          ]),
        pool: null,
        startOn: true,
      },
      { name: "claps", icon: "👏", lines: CLAPS, pool: null, startOn: false },
      {
        name: "keys",
        icon: "🎹",
        lines: seq("piano", [
            [[57, 60, 64], 1.5], [null, 0.5], [[53, 57, 60], 1.5], [null, 0.5], [[57, 62, 65], 1.5],
            [null, 0.5], [[55, 60, 64], 1.5], [null, 0.5]
          ]),
        pool: [53, 55, 57, 60, 62, 64, 65],
        startOn: false,
      },
      {
        name: "bass",
        icon: "🎸",
        lines: seq("saw", [[41, 1], [41, 1], [38, 1], [38, 1], [34, 1], [34, 1], [36, 1], [36, 1]]),
        pool: [34, 36, 38, 41, 43, 45],
        startOn: false,
      },
    ],
    bugs: [
      { loop: 2, find: ["play", 0], v: 61, hint: "One note in the first chord is off-key." },
      { loop: 3, find: ["play", 4], v: 35, hint: "The bass takes a wrong turn on the third chord." },
      { loop: 1, find: ["sleep", 0], v: 0.5, hint: "The claps are coming in too early." },
    ],
  },
  {
    id: "twostep",
    codeMode: "hybrid",
    title: "Two-Step Rain",
    style: "UK Garage",
    bpm: 134,
    emoji: "🌧️",
    blurb: "The kick moves. Skipping hats, snares on 2 and 4, and a bassline that answers back.",
    loops: [
      {
        name: "drums",
        icon: "🥁",
        lines: seq(null, [
            ["bd_haus", 0.5], ["drum_cymbal_closed", 0.25], ["drum_cymbal_closed", 0.25], ["sn_dolf", 0.5],
            ["drum_cymbal_closed", 0.5], ["drum_cymbal_closed", 0.25], ["bd_haus", 0.25],
            ["drum_cymbal_closed", 0.5], ["sn_dolf", 0.5], ["drum_cymbal_closed", 0.5]
          ]),
        pool: null,
        startOn: true,
      },
      {
        name: "shaker",
        icon: "✨",
        lines: seq(null, [
            [null, 0.75], ["drum_cymbal_closed", 0.25], [null, 0.75], ["drum_cymbal_closed", 0.25],
            [null, 0.75], ["drum_cymbal_closed", 0.25], [null, 0.75], ["drum_cymbal_closed", 0.25]
          ]),
        pool: null,
        startOn: false,
      },
      {
        name: "bass",
        icon: "🎸",
        lines: seq("tb303", [[31, 0.75], [31, 0.25], [null, 0.5], [34, 0.5], [36, 0.75], [null, 0.25], [31, 0.5], [38, 0.5]]),
        pool: [31, 34, 36, 38, 41, 43],
        startOn: false,
      },
      {
        name: "chords",
        icon: "🎹",
        lines: seq("prophet", [[null, 1.5], [[58, 62, 65], 0.5], [null, 1], [[58, 62, 65], 0.5], [null, 0.5]]),
        pool: [55, 58, 60, 62, 65, 67],
        startOn: false,
      },
    ],
    bugs: [
      { loop: 0, find: ["sample", 6], v: "drum_cymbal_closed", hint: "A kick has gone missing and the bounce went with it." },
      { loop: 2, find: ["play", 2], v: 35, hint: "One bass note is a semitone out." },
      { loop: 3, find: ["play", 1], v: 63, hint: "The stab chord has a sour note in the middle." },
      { loop: 1, find: ["sleep", 0], v: 0.5, hint: "The shaker is sliding away from the beat." },
    ],
  },
  {
    id: "deep",
    codeMode: "typed",
    title: "Deep Water",
    style: "Deep House",
    bpm: 122,
    emoji: "🌊",
    blurb: "Two chords, eight beats, and all the space in between.",
    loops: [
      {
        name: "drums",
        icon: "🥁",
        lines: seq(null, [
            ["bd_haus", 0.5], ["drum_cymbal_closed", 0.5], ["bd_haus", 0.5], ["drum_cymbal_closed", 0.5],
            ["bd_haus", 0.5], ["drum_cymbal_closed", 0.25], ["drum_cymbal_closed", 0.25], ["bd_haus", 0.5],
            ["drum_cymbal_closed", 0.25], ["drum_cymbal_closed", 0.25]
          ]),
        pool: null,
        startOn: true,
      },
      { name: "claps", icon: "👏", lines: CLAPS, pool: null, startOn: false },
      {
        name: "sub",
        icon: "🎸",
        lines: seq("tb303", [[38, 1.5], [38, 0.5], [null, 0.5], [36, 0.5], [33, 1]]),
        pool: [33, 36, 38, 41, 43],
        startOn: false,
      },
      {
        name: "chords",
        icon: "🎹",
        lines: seq("prophet", [[null, 0.5], [[57, 60, 64], 2], [null, 1.5], [null, 0.5], [[57, 62, 65], 2], [null, 1.5]]),
        pool: [55, 57, 60, 62, 64, 65],
        startOn: false,
      },
    ],
    bugs: [
      { loop: 3, find: ["play", 1], v: 61, hint: "The first chord is holding a note that doesn't belong." },
      { loop: 2, find: ["play", 2], v: 37, hint: "The sub bass wobbles onto a wrong note." },
      { loop: 3, find: ["sleep", 1], v: 0.5, hint: "The chord isn't breathing any more — it's cut short." },
    ],
  },
  {
    id: "signal",
    codeMode: "typed",
    title: "Cold Signal",
    style: "Detroit Techno",
    bpm: 130,
    emoji: "📡",
    blurb: "A broken chord climbing and falling over an offbeat bass. Detroit, 1988.",
    loops: [
      {
        name: "drums",
        icon: "🥁",
        lines: seq(null, [
            ["bd_haus", 0.5], ["drum_cymbal_closed", 0.5], ["bd_haus", 0.5], ["drum_cymbal_closed", 0.5],
            ["bd_haus", 0.5], ["drum_cymbal_closed", 0.5], ["bd_haus", 0.5], ["sn_dolf", 0.5]
          ]),
        pool: null,
        startOn: true,
      },
      { name: "claps", icon: "👏", lines: CLAPS, pool: null, startOn: false },
      {
        name: "bass",
        icon: "🎸",
        lines: seq("tb303", [[null, 0.5], [36, 0.5], [null, 0.5], [36, 0.5], [null, 0.5], [36, 0.5], [null, 0.5], [39, 0.5]]),
        pool: [31, 34, 36, 39, 43],
        startOn: false,
      },
      {
        name: "arp",
        icon: "🎹",
        lines: seq("prophet", [[60, 0.5], [63, 0.5], [67, 0.5], [70, 0.5], [72, 0.5], [70, 0.5], [67, 0.5], [63, 0.5]]),
        pool: [60, 63, 65, 67, 70, 72],
        startOn: false,
      },
    ],
    bugs: [
      { loop: 3, find: ["play", 3], v: 71, hint: "One note in the arpeggio has gone bright." },
      { loop: 3, find: ["synth", 0], v: "square", hint: "The arpeggio is on the wrong instrument." },
      { loop: 2, find: ["sleep", 0], v: 0.25, hint: "The bass has drifted onto the kick." },
    ],
  },
  {
    id: "junction",
    codeMode: "typed",
    title: "Breakbeat Junction",
    style: "Big Beat / Breaks",
    bpm: 136,
    emoji: "💥",
    blurb: "No four-on-the-floor anywhere. The drums are the melody.",
    loops: [
      {
        name: "drums",
        icon: "🥁",
        lines: seq(null, [
            ["bd_haus", 0.5], ["drum_cymbal_closed", 0.5], ["sn_dolf", 0.5], ["drum_cymbal_closed", 0.25],
            ["bd_haus", 0.25], ["drum_cymbal_closed", 0.5], ["bd_haus", 0.5], ["sn_dolf", 0.5],
            ["drum_cymbal_closed", 0.5]
          ]),
        pool: null,
        startOn: true,
      },
      {
        name: "hats",
        icon: "✨",
        lines: seq(null, [[null, 0.75], ["drum_cymbal_closed", 2], ["drum_cymbal_closed", 1], [null, 0.25]]),
        pool: null,
        startOn: false,
      },
      {
        name: "bass",
        icon: "🎸",
        lines: seq("saw", [
            [33, 0.5], [null, 0.25], [33, 0.25], [40, 0.5], [null, 0.5], [36, 0.5], [null, 0.5], [33, 0.5],
            [38, 0.5]
          ]),
        pool: [33, 36, 38, 40, 43, 45],
        startOn: false,
      },
      {
        name: "riff",
        icon: "🚨",
        lines: seq("square", [
            [69, 0.25], [72, 0.25], [null, 0.5], [67, 0.25], [69, 0.25], [null, 1], [64, 0.5], [67, 0.5],
            [null, 0.5]
          ]),
        pool: [60, 64, 67, 69, 72, 74],
        startOn: false,
      },
    ],
    bugs: [
      { loop: 0, find: ["sample", 4], v: "drum_cymbal_closed", hint: "A kick in the middle of the break has gone missing." },
      { loop: 3, find: ["play", 2], v: 68, hint: "The riff hits one wrong note." },
      { loop: 2, find: ["play", 3], v: 37, hint: "One bass note is sour." },
      { loop: 0, find: ["sleep", 4], v: 0.5, hint: "The break has lost its stumble — one gap is too long." },
    ],
  },
  {
    id: "hardfloor",
    codeMode: "typed",
    title: "Hardfloor Finale",
    style: "Peak-Time Techno",
    bpm: 140,
    emoji: "🔥",
    blurb: "140 BPM, offbeat bass, siren lead. Close the night. Bring the house down.",
    loops: [
      {
        name: "drums",
        icon: "🥁",
        lines: seq(null, [
            ["bd_haus", 0.5], ["drum_cymbal_closed", 0.25], ["drum_cymbal_closed", 0.25], ["bd_haus", 0.5],
            ["drum_cymbal_closed", 0.25], ["drum_cymbal_closed", 0.25], ["bd_haus", 0.5],
            ["drum_cymbal_closed", 0.25], ["drum_cymbal_closed", 0.25], ["bd_haus", 0.5],
            ["drum_cymbal_closed", 0.25], ["sn_dolf", 0.25]
          ]),
        pool: null,
        startOn: true,
      },
      {
        name: "claps",
        icon: "👏",
        lines: seq(null, [[null, 1], ["sn_dolf", 1], [null, 1], ["sn_dolf", 0.5], ["sn_dolf", 0.5]]),
        pool: null,
        startOn: false,
      },
      {
        name: "bass",
        icon: "🎸",
        lines: seq("tb303", [[null, 0.5], [31, 0.5], [null, 0.5], [31, 0.5], [null, 0.5], [34, 0.5], [null, 0.5], [31, 0.5]]),
        pool: [31, 34, 36, 38, 41],
        startOn: false,
      },
      {
        name: "siren",
        icon: "🚨",
        lines: seq("square", [
            [67, 0.25], [70, 0.25], [67, 0.25], [74, 0.25], [null, 1], [67, 0.25], [70, 0.25], [74, 0.25],
            [70, 0.25], [null, 1]
          ]),
        pool: [67, 70, 72, 74, 77, 79],
        startOn: false,
      },
    ],
    bugs: [
      { loop: 2, find: ["sleep", 0], v: 0.25, hint: "The offbeat bass isn't on the offbeat any more…" },
      { loop: 3, find: ["play", 1], v: 71, hint: "The siren hits a sour note." },
      { loop: 2, find: ["play", 2], v: 35, hint: "One bass note is wrong." },
      { loop: 0, find: ["sample", 2], v: "sn_dolf", hint: "Something heavy snuck into the hats." },
    ],
  },
];

export function applyBugs(track) {
  return track.loops.map((lp, li) => {
    const lines = lp.lines.map((L) => ({ ...L }));
    track.bugs
      .filter((b) => b.loop === li)
      .forEach((b) => {
        const [type, nth] = b.find;
        let c = -1;
        for (let i = 0; i < lines.length; i++) {
          if (lines[i].t === type) {
            c++;
            if (c === nth) {
              lines[i].v = b.v;
              lines[i].bug = true;
              break;
            }
          }
        }
      });
    return lines;
  });
}

/* Which records a player can take off the shelf.

   This used to be a chain: each track needed a record on the one above it, so
   the crate opened in an order that had nothing to do with what a child could
   actually do yet.

   Finished Studio levels open it now — a level counts when it is worth all
   three stars — and the threshold for each track is the level that teaches
   the way that track is written. Basement 707 and Acid Alley are tapped from
   chips, so they open with the Club itself. Golden Hour and Two-Step Rain are
   hybrid, which Level 5 introduces. The last four are typed, which Level 6
   introduces.

   That is deliberately strict: the crate never runs ahead of the Studio, and
   a child is never handed a track written in a way nobody has shown them. The
   cost is that most of the crate stays shut until late, so the Studio has to
   carry the lesson and the Club is the reward at the end of it.

   The old record chain still works as a second route, so a player who earned
   a track under the previous rule keeps it.

   Eight entries is the ceiling, and not for a musical reason: the progress
   code packs two bits per track into a 35-bit body that is now exactly full.
   A ninth record needs a longer code before it needs a tune — see
   encodeProgress in state/progressCode.js, which is asserted in its test. */
export const TRACK_LEVELS = [0, 0, 5, 5, 6, 6, 6, 6];

/* Half-finished repairs are saved by position — loop 2, line 9 — so they only
   mean anything against the record they were made on. Three records kept their
   id when the crate was rewritten, and an old `play 45` would have landed on a
   `sleep`, on a line no child can reach to mend. Repairs carry this number and
   are dropped when it does not match. Raise it whenever the lines of an
   existing record change. */
export const CRATE = 2;

export function savedFills(draft, id) {
  const d = draft && draft.club && draft.club[id];
  return (d && d.crate === CRATE && d.boothFills) || {};
}

export const levelsDone = (stars) => (stars || []).filter((s) => s >= 3).length;

export function trackOpen(i, stars, records) {
  if (levelsDone(stars) >= TRACK_LEVELS[i]) return true;
  const above = TRACKS[i - 1];
  return !!(above && records && records[above.id]);
}

export function optionsFor(L, pool) {
  if (L.t === "play") return (pool || [48, 52, 55, 60, 64, 67, 72]).map(String);
  if (L.t === "sleep") return ["0.25", "0.5", "0.75", "1", "1.5", "2"];
  if (L.t === "sample") return DRUMS;
  if (L.t === "synth") return ["beep", "saw", "square", "tb303", "prophet", "pretty_bell", "piano"];
  return [];
}

/* The booth's tools for one fault: what can be tapped, and what typing means.
   They live here rather than in the booth so a test can ask, for every bug on
   every record, whether a child can actually write the right answer. */
const INSTRUMENTS = ["saw", "square", "prophet", "pretty_bell", "tb303", "piano"];

export function repairChips(track, site) {
  if (!site) return [];
  const loop = track.loops[site.loop];
  const wrongHere = track.bugs.filter((b) => b.loop === site.loop && b.find[0] === site.type).map((b) => b.v);
  /* A wrong instrument gets instruments and nothing else: the record's own,
     the impostor, and enough others to make four worth listening to. */
  if (site.type === "synth") {
    const own = track.loops.flatMap((l) => l.lines.filter((L) => L.t === "synth").map((L) => L.v));
    return [...new Set([...own, ...wrongHere, ...INSTRUMENTS])].slice(0, 4).map((v) => ({ t: "synth", v }));
  }
  const house = loop.pool
    ? loop.pool.map((n) => ({ t: "play", v: String(n) }))
    : DRUMS.map((d) => ({ t: "sample", v: d }));
  const used = loop.lines.filter((l) => l.t === "sleep").map((l) => String(l.v));
  const wrong = track.bugs.filter((b) => b.loop === site.loop && b.find[0] === "sleep").map((b) => String(b.v));
  const sleeps = [...new Set(used.concat(wrong))].sort((a, b) => a - b).map((v) => ({ t: "sleep", v }));
  return [...house, ...sleeps];
}

/* What was written, as a value — or null when it is not one yet. A name that
   is no instrument stays unwritten: the engine would quietly play it as a
   beep, and the child would be listening to a sound nobody chose. */
export function readRepair(kind, raw) {
  if (kind === "sample" || kind === "synth") {
    const word = String(raw).trim().toLowerCase().replace(/^:/, "");
    return kind === "synth" && !["beep", ...INSTRUMENTS].includes(word) ? null : word;
  }
  const n = parseFloat(raw);
  return Number.isFinite(n) ? n : null;
}

/* ---------- clock hook ---------- */
