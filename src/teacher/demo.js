/* Three pupils a teacher can play as, to see LoopLab the way a child does:
     Alex  nothing done yet, so the game starts from the very beginning.
     Sam   every Studio level on 3 stars and gold on every Club record, so Own
           Tracks is open (because the Club is done, not because the class
           switch is on) but nothing is made in it yet. 420 of 500.
     Noor  all of that, then Own Tracks finished too: a track of their own,
           Gemini's feedback, a decision with a reason, and a remix. 500 of 500.
   They live in a class of their own. Its name has "test" in it, so it stays
   out of the marks file for Creance. Putting them back makes their work again,
   with dates counted back from today.

   Plain data and no React, so test/seed-finished-pupil.mjs can use it too. */
import { LEVELS } from "../data/levels.js";
import { TRACKS } from "../data/tracks.js";

export const DEMO_CLASS = "Test pupils";

export const DEMO_PUPILS = [
  {
    name: "Alex",
    where: "Just starting",
    look: "Starts at the very beginning, on the first Studio level with Reverb. Play as Alex to see what a child sees in their first lesson.",
    data: () => null,
  },
  {
    name: "Sam",
    where: "Finished the game",
    look: "Every Studio level and every Club record done, so Own Tracks is open and empty. To see the real Sonic Pi inside LoopLab: on the home screen press Make your own tracks, then Start a new track, then Open Sonic Pi here.",
    data: () => studioAndClub(),
  },
  {
    name: "Noor",
    where: "Finished Own Tracks",
    look: "Everything done, 500 of 500 and all eight certificates. Press Make your own tracks, then Night Bus, to see their track, Gemini's feedback and their decision. Step 1 of the track shows the real Sonic Pi.",
    data: () => ownTracks(studioAndClub()),
  },
];

/* Three school weeks, a level or two a lesson, then the Club, then (for Noor)
   three lessons of Own Tracks. */
const DAY = 86400000;

function studioAndClub(now = Date.now()) {
  const start = now - 22 * DAY;
  const at = (d, min = 0) => new Date(start + d * DAY + (9 * 60 + min) * 60000).toISOString();
  const log = {};
  const days = {};
  const certs = {};
  const plan = [
    ...LEVELS.map((lv, i) => ({ key: `level:${lv.id}`, day: i * 2, secs: 900 + i * 240, tries: 14 + i * 4, wrong: 3 + i, cert: `level-${lv.id}` })),
    ...TRACKS.map((t, i) => ({ key: `club:${t.id}`, day: 12 + Math.floor(i / 2), secs: 600 + i * 90, tries: 6 + i, wrong: 2 + (i % 3) })),
  ];
  for (const p of plan) spend(log, days, p, at);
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
    started: start, // for ownTracks, which carries on the same calendar
  };
}
function spend(log, days, p, at) {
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
  const start = work.started;
  const at = (d, min = 0) => new Date(start + d * DAY + (9 * 60 + min) * 60000).toISOString();
  const first = { id: "t_noor0001", from: null, name: "Night Bus", code: FIRST, made: at(17, 5), at: at(18, 30), feedback: FEEDBACK, decision: "adapt",
    why: "I kept one random note at the end of the bell part, because a fixed tune on its own sounded boring when I listened to it." };
  const remix = { id: "t_noor0002", from: first.id, name: "Night Bus remix", base: FIRST, code: REMIX, made: at(18, 35), at: at(19, 25) };
  spend(work.log, work.days, { key: "tracks", day: 17, secs: 2400, tries: 0, wrong: 0 }, at);
  work.log.tracks.opens = 3;
  work.log.tracks.last = at(19, 25);
  const k = at(19).slice(0, 10);
  work.days[k] = (work.days[k] || 0) + 900;
  work.tracks = [first, remix];
  work.certs.artist = at(19, 25);
  return work;
}

/* Makes the class if it is not there, keeps its code word if it is, and puts
   every demo pupil's work back as it was. `api` is the teacher's; `save` is
   the pupils' own save, because work only ever goes in the way a child's does. */
export async function resetDemo({ api, save, classes, code, name = DEMO_CLASS, pupils = DEMO_PUPILS }) {
  const have = classes.find((c) => c.name.toLowerCase() === name.toLowerCase());
  const r = await api.saveClass({ id: have?.id, name: have ? have.name : name, code: have ? have.code : code, openTracks: false, pupils: pupils.map((p) => p.name), confirmRemove: true });
  const { classes: now } = await api.classes();
  const cls = now.find((c) => c.id === r.id);
  for (const p of pupils) {
    const me = cls.pupils.find((x) => x.name.toLowerCase() === p.name.toLowerCase());
    await api.clearWork(me.id);
    const data = p.data();
    if (data) {
      delete data.started;
      await save({ cls: cls.name, code: cls.code, name: me.name }, { rev: 0, born: null, data });
    }
  }
  return cls;
}
