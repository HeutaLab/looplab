/* The parts a score, a mark or a certificate rests on: two devices merging,
   the reading of pupils' code, and what counts as done. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { LEVELS } from "../src/data/levels.js";
import { TRACKS } from "../src/data/tracks.js";
import { changed, cleanPaste, readTrack } from "../src/engine/readTrack.js";
import { trackToSonicPi } from "../src/engine/sonicpi.js";
import { CRITERIA, suggest } from "../src/state/assess.js";
import { REFS } from "../src/state/refs.js";
import { CERTS, MAX, artistSteps, earned, scoreOf } from "../src/state/score.js";
import { addToLog, emptyWork, mergeWork, readWork } from "../src/state/work.js";
import { CARDS, fillPrompt, partsOf } from "../src/tracks/cards.js";
import { readFeedback } from "../src/tracks/feedback.js";
import { criteriaCsv, dataCsv, marksCsv, newCode, readRoster, rowOf, toCsv } from "../src/teacher/rows.js";

let fail = 0;
const check = (n, c, d = "") => { if (!c) { fail++; console.log(`FAIL  ${n}${d ? "  — " + d : ""}`); } };
const msgs = (code) => readTrack(code).problems.map((p) => `${p.row + 1}:${p.msg}`).join(" | ");

// ---------- reading code ----------
const good = `use_bpm 124
live_loop :drums do
  4.times do
    sample :bd_haus, amp: 2
    sleep 0.5
    sample :drum_cymbal_closed
    sleep 0.5
  end
end

live_loop :bass, delay: 16 do # comes in late
  use_synth :tb303
  with_fx :reverb, room: 0.6 do
    play choose([33, 36, 40]), release: 0.2
    sleep 1
    play 33
    sleep 1
  end
  stop if tick == 7
end`;
let r = readTrack(good);
check("a good track is ready", r.ready, msgs(good) + r.missing);
check("it counts what is there", r.uses.live_loop === 2 && r.uses.times === 1 && r.uses.with_fx === 1 && r.uses.choose === 1 && r.sounds === 4, JSON.stringify(r));
check("a modifier if does not open a block", !/no `end`/.test(msgs(good)));

/* Every record LoopLab exports, and every audition buffer, is real Sonic Pi.
   If the reader complains about one of those, it is wrong, not the pupil. */
for (const t of TRACKS) {
  const c = trackToSonicPi(t, t.loops.map((l) => l.lines));
  check(`${t.title} as exported reads clean`, readTrack(c).ready, msgs(c));
}
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "docs", "sonic-pi");
if (fs.existsSync(dir))
  for (const f of fs.readdirSync(dir).filter((x) => /^(club|studio)/.test(x))) {
    const c = fs.readFileSync(path.join(dir, f), "utf8");
    check(`${f} has no false alarms`, !readTrack(c).problems.length, msgs(c));
  }
const fancy = `kick = :bd_haus
define :beat do |n|
  sample kick, amp: n
  sleep 1
end
live_loop :a do
  beat 2
end
in_thread do
  loop do
    if one_in(3)
      play :e3
    else
      play 60
    end
    case rand_i(2)
    when 0
      synth :piano, note: 60
    end
    sleep 1
  end
end
8.times { play 60; sleep 0.25 }`;
check("made-up names, functions, if/else and case are fine", readTrack(fancy).ready, msgs(fancy));

const wrong = [
  ["live_loop :a do\n  sample :bd_haus\nend", /no `sleep`/],
  ["live_loop :a do\n  sample :bd_haus\n  sleep 1", /no `end`/],
  ["play 60\nsleep 1\nend", /extra `end`/],
  ["sample kick\nsleep 1", /`sample :bd_haus`/],
  ["Play 60", /small letters/],
  ["sleep 0,5", /`sleep 0.5`/],
  ["live_loop :a\nplay 1\nsleep 1\nend", /needs `do`/],
  ["live_loop :a do\nsleep 1\nend\nlive_loop :a do\nsleep 1\nend", /Two loops/],
];
for (const [c, want] of wrong) check(`catches: ${c.split("\n")[0]}`, want.test(msgs(c)), msgs(c));
check("empty code is simply not ready", !readTrack("").ready && !readTrack(undefined).ready);
check("chat wrapping comes off", cleanPaste("Here you go!\n```ruby\nplay 60 \n```\nEnjoy") === "play 60");
check("curly quotes are straightened", cleanPaste("puts “hi”") === 'puts "hi"');
check("a remix is measured in lines", changed(good, good.replace("play 33", "play 36")).added === 1 && changed(good, good + "\n# a comment").added === 0);

// ---------- two devices ----------
const base = { ...emptyWork(), stars: [3, 2, 0, 0, 0, 0] };
const ipad = { ...base, records: { acid: "gold" }, tracks: [{ id: "t1", made: "1", at: "2026-01-02", code: "new" }], certs: { "level-notes": "2026-01-01" }, draftAt: 5, inProgress: { level: { jam: 1 } } };
const laptop = { ...base, stars: [1, 3, 1, 0, 0, 0], records: { acid: "bronze", deep: "silver" }, tracks: [{ id: "t1", made: "1", at: "2026-01-01", code: "old" }, { id: "t2", made: "2", at: "2026-01-03", gone: true }], certs: { "level-notes": "2026-01-05" }, draftAt: 2, inProgress: { level: { drums: 1 } } };
const m = mergeWork(ipad, laptop);
check("stars and medals only go up", m.stars.join() === "3,3,1,0,0,0" && m.records.acid === "gold" && m.records.deep === "silver");
check("the newer edit of a track wins, and a deleted one stays deleted", m.tracks.find((t) => t.id === "t1").code === "new" && m.tracks.find((t) => t.id === "t2").gone);
check("a certificate keeps its first date", m.certs["level-notes"] === "2026-01-01");
check("the newer draft wins", !!m.inProgress.level.jam);
check("merging settles", JSON.stringify(mergeWork(m, laptop)) === JSON.stringify(m) && JSON.stringify(mergeWork(m, m)) === JSON.stringify(m));
check("rubbish opens as empty work", JSON.stringify(readWork("nope")) === JSON.stringify(emptyWork()) && readWork({ stars: [9, -1, "x"] }).stars.join() === "3,0,0,0,0,0");
const l = addToLog(addToLog({}, "k", "secs", 30, "a"), "k", "secs", 30, "b").k;
check("the log adds up", l.secs === 60 && l.first === "a" && l.last === "b");

// ---------- score, certificates, marks ----------
const own = { id: "a", from: null, made: "1", at: "1", code: good };
const done = { ...own, feedback: "Beat: 4/5 - bouncy", decision: "adapt", why: "I could hear a gap" };
const rx = { id: "b", from: "a", base: good, code: good.replace("play 33", "play 36").replace("sleep 0.5", "sleep 0.25"), made: "2", at: "2" };
const full = { ...emptyWork(), stars: LEVELS.map(() => 3), records: Object.fromEntries(TRACKS.map((t) => [t.id, "gold"])), tracks: [done, rx] };
check("everything adds to 500", MAX.total === 500 && scoreOf(full).total === 500, JSON.stringify(scoreOf(full)));
check("nothing is 0", scoreOf(emptyWork()).total === 0);
check("eight certificates, all earned by full work and none by empty", CERTS.length === 8 && CERTS.every((c) => earned(c.id, full) && !earned(c.id, emptyWork())));
check("an untouched copy is not a remix", !artistSteps([done, { ...rx, code: good }]).remixed);
check("a Club copy is not their own track", !artistSteps([{ ...rx, from: "club:acid" }]).made);
check("a deleted track earns nothing", !artistSteps([{ ...done, gone: true }]).made);
check("a thin reason does not count", !artistSteps([{ ...done, why: "good" }]).decided);
check("marks match the server's list", CRITERIA.map((c) => c.ref).join() === REFS.join());
check("finished alone is Secure, used in their own track is Mastered", suggest({ ...full, tracks: [] })["ll-loops"] === 2 && suggest(full)["ll-loops"] === 3);
check("no work suggests no marks", Object.values(suggest(emptyWork())).every((n) => n === 0));

// ---------- Gemini ----------
const fb = readFeedback("**LOOPLAB FEEDBACK**\n* **Beat:** 4/5 - The kick is steady.\n- Notes: 3 out of 5 – nice\nShape: 2/5: it starts all at once\n**Code:** 5/5 - tidy\n\nWorks well: the bass, line 12\nTry next: start the drums later,\nthen listen for the gap\nQuestion: what do you hear first?\n\nHope that helps!");
check("feedback survives bold, bullets and wording", fb.shaped && fb.scores.beat === 4 && fb.scores.notes === 3 && fb.scores.shape === 2 && fb.scores.code === 5, JSON.stringify(fb));
check("feedback keeps the words", fb.said.beat === "The kick is steady." && fb.said.next === "start the drums later, then listen for the gap" && fb.said.question === "what do you hear first?", JSON.stringify(fb.said));
const snake = readFeedback("Code: 4/5 - _Three_ `live_loop`s, use_synth :tb303 and :bd_haus. __Tidy__.");
check("feedback keeps Sonic Pi's underscores", snake.said.code === "Three live_loops, use_synth :tb303 and :bd_haus. Tidy.", JSON.stringify(snake.said));
check("other text is kept but not scored", !readFeedback("Great track!").shaped && !readFeedback("").shaped);
for (const c of CARDS) {
  const gaps = partsOf(c.prompt).filter((p) => p.gap !== undefined);
  const out = fillPrompt(c.prompt, gaps.map(() => "XX"), "play 60");
  check(`card ${c.id} fills completely`, !/\{\{|\}\}|____/.test(out) && out.includes("play 60") === c.prompt.includes("{{code}}"), out);
}

// ---------- the teacher's files ----------
const row = rowOf({ id: 1, name: "Ella M", nickname: "", data: { ...full, tracks: [{ ...done, why: '=HYPERLINK("http://x")' }, rx] }, marks: { "ll-notes": 1 }, note: "", savedAt: "2026-12-14" });
check("the teacher's mark beats the suggestion", row.final["ll-notes"] === 1 && row.suggested["ll-notes"] === 3);
const csv = dataCsv("5A", [row]).trim().split("\r\n");
check("a pupil cannot put a formula in the file", csv[1].includes(`'=HYPERLINK`));
check("every row has a cell for every heading", toCsv([["a,b", 'c"d']]) === '"a,b","c""d"\r\n' && dataCsv("5A", [rowOf({ id: 2, name: "B", data: null, marks: {} })]).trim().split("\r\n").every((x, i, a) => x.split(",").length === a[0].split(",").length));
check("the Creance file has its columns", marksCsv([{ name: "5A", rows: [row] }]).startsWith("Class,First name,Last name,Student ID,Term,Ref,Mark\r\n5A,Ella M,,,,ll-notes,Developing"));

check("test classes never reach Creance", marksCsv([{ name: "Teacher test", rows: [row] }]).trim().split("\r\n").length === 1);
check("not started is sent only when asked", !/Not started/.test(marksCsv([{ name: "5A", rows: [rowOf({ id: 3, name: "C", data: null, marks: {} })] }])) && (marksCsv([{ name: "5A", rows: [rowOf({ id: 3, name: "C", data: null, marks: {} })] }], { notStarted: true }).match(/Not started/g) || []).length === REFS.length);
/* Creance files marks under these. Changing one orphans every mark given. */
check("the Creance refs have not changed", REFS.join() === "ll-notes,ll-loops,ll-drums,ll-synth,ll-live,ll-random,ll-debug,ll-create,ll-improve");
check("the criteria file has a row for each", criteriaCsv().trim().split("\r\n").length === REFS.length + 1 && /,Computing,LoopLab,Can use play and sleep to make a tune,,,ll-notes/.test(criteriaCsv()));

// ---------- Creance's class lists coming in ----------
const pasted = readRoster("Class\tFirst name\tLast name\tGender\tStudent ID\tRef\n5A\tElla\tMoss\tF\t1\ta\n5A\tella\tNg\tF\t2\tb\n5A\tZoë\tKhan\tF\t3\tc\n5B\tElla\tPark\tF\t4\td\n\n");
check("two Ellas get an initial, one in another class does not", JSON.stringify(pasted.classes.map((c) => [c.name, c.pupils.map((p) => p.name)])) === '[["5A",["Ella M","ella N","Zoë"]],["5B",["Ella"]]]', JSON.stringify(pasted));
check("last names and IDs are not carried over", !/Moss|Khan|Park|Student/.test(JSON.stringify(pasted)));
const close = readRoster('5A,Sam,"Lee, Jr"\n5A,Sam,Long');
check("no headings and a quoted comma still read, and a close pair is reported", close.classes[0].pupils.map((p) => p.name).join() === "Sam Le,Sam Lo" && close.unsure.length === 2, JSON.stringify(close));
check("nothing pasted is nothing found", readRoster("").classes.length === 0);
check("code words do not repeat", newCode(["Banjo", "cello"]) === "bongo");

console.log(fail === 0 ? "ALL PASS" : `${fail} FAILURES`);
process.exit(fail ? 1 : 0);
