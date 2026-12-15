/* Makes two pupils in a class of their own, for trying the end of LoopLab:
     Sam   every Studio level on 3 stars and gold on every Club record, so Own
           Tracks is open (because the Club is done, not because the class
           switch is on) but nothing is made in it yet. 420 of 500.
     Noor  all of that, then Own Tracks finished too: a track of their own,
           Gemini's feedback, a decision with a reason, and a remix. 500 of 500.
   Local test server only: start it, then run
     node test/seed-finished-pupil.mjs
   Running it again puts both pupils' work back as it was. Sign in at
     http://localhost:5180/?class=Finished%20test
   with the class code below, and pick a name. The class has "test" in its
   name, so it stays out of the marks file for Creance. */
import fs from "node:fs";
import { LEVELS } from "../src/data/levels.js";
import { TRACKS } from "../src/data/tracks.js";

const CLASS = "Finished test";
const CODE = "Trombone";
const base = "http://localhost:5180/api/";
const password = fs.readFileSync(new URL("../.dev.vars", import.meta.url), "utf8").match(/TEACHER_PASSWORD=(.*)/)[1].trim();

async function call(method, path, body, teacher) {
  const r = await fetch(base + path, {
    method,
    headers: teacher ? { "x-teacher-password": encodeURIComponent(password) } : {},
    body: body && JSON.stringify(body),
  });
  const data = await r.json();
  if (!r.ok && r.status !== 409) throw new Error(`${method} ${path}: ${r.status} ${data.error}`);
  return { status: r.status, ...data };
}

/* Three school weeks, a level or two a lesson, then the Club, then (for Noor)
   three lessons of Own Tracks. */
const DAY = 86400000;
const start = Date.now() - 22 * DAY;
const at = (d, min = 0) => new Date(start + d * DAY + (9 * 60 + min) * 60000).toISOString();

function studioAndClub() {
  const log = {};
  const days = {};
  const certs = {};
  const plan = [
    ...LEVELS.map((lv, i) => ({ key: `level:${lv.id}`, day: i * 2, secs: 900 + i * 240, tries: 14 + i * 4, wrong: 3 + i, cert: `level-${lv.id}` })),
    ...TRACKS.map((t, i) => ({ key: `club:${t.id}`, day: 12 + Math.floor(i / 2), secs: 600 + i * 90, tries: 6 + i, wrong: 2 + (i % 3) })),
  ];
  for (const p of plan) spend(log, days, p);
  for (const p of plan) if (p.cert) certs[p.cert] = at(p.day + 1, 40);
  certs.club = at(12 + Math.ceil(TRACKS.length / 2), 40);
  return {
    stars: LEVELS.map(() => 3),
    records: Object.fromEntries(TRACKS.map((t) => [t.id, "gold"])),
    inProgress: {},
    draftAt: 0,
    log,
    days,
    tracks: [],
    certs,
  };
}
function spend(log, days, p) {
  log[p.key] = { opens: 2, secs: p.secs, tries: p.tries, wrong: p.wrong, first: at(p.day), last: at(p.day + 1, 40) };
  for (const d of [p.day, p.day + 1]) {
    const k = at(d).slice(0, 10);
    days[k] = (days[k] || 0) + Math.round(p.secs / 2);
  }
}

/* ---------- Noor's Own Tracks ---------- */

const DRUMS_AND_BASS = `use_bpm 110

live_loop :drums do
  sample :bd_haus
  sleep 0.5
  sample :drum_cymbal_closed
  sleep 0.5
  sample :sn_dolly
  sleep 0.5
  sample :drum_cymbal_closed
  sleep 0.5
end

live_loop :bass do
  use_synth :tb303
  4.times do
    play :e2, release: 0.3, cutoff: rrand(60, 100)
    sleep 0.5
  end
  play :g2, release: 0.3
  sleep 1
  play :a2, release: 0.3
  sleep 1
end
`;
const FIRST = `${DRUMS_AND_BASS}
live_loop :tune do
  use_synth :pretty_bell
  play (scale :e4, :minor_pentatonic).choose, amp: 0.6
  sleep 0.5
end
`;
const REMIX = `${DRUMS_AND_BASS}
live_loop :tune do
  use_synth :pretty_bell
  with_fx :reverb, room: 0.8 do
    play (ring :e4, :g4, :a4, :b4).tick, amp: 0.6
    sleep 0.5
    play (ring :e4, :g4, :a4, :b4).tick, amp: 0.6
    sleep 0.5
    play (scale :e4, :minor_pentatonic).choose, amp: 0.6
    sleep 1
  end
end
`;
const FEEDBACK = `Beat: 4/5 – The kick and snare sit well together, and the closed hi-hat keeps it moving.
Notes: 3/5 – The bell picks a random note every time, so the tune never settles into something you can hum.
Shape: 3/5 – Everything starts at once. The track could build up one loop at a time.
Code: 4/5 – Three live_loops with clear names, and rrand on the bass cutoff is a clever touch.
Works well: The tb303 bass with the cutoff changing every note sounds like a real dance track.
Try next: Give the bell a short pattern of four notes that repeats, using a ring and .tick.
Question: Do you want the track to feel calm or busy?`;

function ownTracks(work) {
  const first = { id: "t_noor0001", from: null, name: "Night Bus", code: FIRST, made: at(17, 5), at: at(18, 30), feedback: FEEDBACK, decision: "adapt",
    why: "I kept one random note at the end of the bell part, because a fixed tune on its own sounded boring when I listened to it." };
  const remix = { id: "t_noor0002", from: first.id, name: "Night Bus remix", base: FIRST, code: REMIX, made: at(18, 35), at: at(19, 25) };
  spend(work.log, work.days, { key: "tracks", day: 17, secs: 2400, tries: 0, wrong: 0 });
  work.log.tracks.opens = 3;
  work.log.tracks.last = at(19, 25);
  const k = at(19).slice(0, 10);
  work.days[k] = (work.days[k] || 0) + 900;
  work.tracks = [first, remix];
  work.certs.artist = at(19, 25);
  return work;
}

const PUPILS = [
  { name: "Sam", data: studioAndClub() },
  { name: "Noor", data: ownTracks(studioAndClub()) },
];

/* The class, made once and left with just these pupils. */
const { classes } = await call("GET", "teacher/classes", undefined, true);
const have = classes.find((c) => c.name.toLowerCase() === CLASS.toLowerCase());
await call("PUT", "teacher/class", { id: have?.id, name: CLASS, code: CODE, openTracks: false, pupils: PUPILS.map((p) => p.name), confirmRemove: true }, true);

/* Save over whatever is there now, so a run always leaves the same pupils. */
for (const p of PUPILS) {
  const me = { class: CLASS, code: CODE, name: p.name };
  const now = await call("POST", "progress/get", me);
  const r = await call("PUT", "progress", { ...me, rev: now.rev, born: now.born, data: p.data });
  if (r.status !== 200) throw new Error(`${p.name}'s save did not go through.`);
}
console.log(`${CLASS}: Sam (Studio and Club done, Own Tracks not started) and Noor (everything done).`);
