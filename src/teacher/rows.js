/* Turns saved work into what the teacher's table, marks and files show. Pure,
   so the numbers on screen and the numbers in the file cannot differ. */
import { LEVELS } from "../data/levels.js";
import { TRACKS } from "../data/tracks.js";
import { CREANCE, CRITERIA, MARKS, suggest } from "../state/assess.js";
import { CERTS, artistSteps, earned, scoreOf } from "../state/score.js";
import { liveTracks, readWork } from "../state/work.js";
import { readFeedback } from "../tracks/feedback.js";

export const mins = (secs) => (secs ? Math.max(1, Math.round(secs / 60)) : 0);
export const day = (iso) => (iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "");
export const isTest = (cls) => /\btest\b/i.test(cls);

function nowOn(w) {
  if (!Object.keys(w.log).length && !w.stars.some(Boolean)) return "Not started";
  const i = w.stars.findIndex((n) => n < 3);
  if (i >= 0) return `${i + 1}. ${LEVELS[i].title}`;
  if (!TRACKS.every((t) => w.records[t.id])) return "The Club";
  return Object.values(artistSteps(w.tracks)).every(Boolean) ? "Finished" : "Own Tracks";
}

export function rowOf(p) {
  const w = readWork(p.data);
  const suggested = suggest(w);
  return {
    ...p,
    work: w,
    score: scoreOf(w),
    steps: artistSteps(w.tracks),
    medals: TRACKS.filter((t) => w.records[t.id]).length,
    certs: CERTS.filter((c) => earned(c.id, w)).length,
    secs: Object.values(w.days).reduce((a, b) => a + b, 0),
    nowOn: nowOn(w),
    suggested,
    final: Object.fromEntries(CRITERIA.map((c) => [c.ref, p.marks[c.ref] ?? suggested[c.ref]])),
  };
}

/* A pupil's own words go into these files, and a spreadsheet runs a cell that
   starts with = + - or @. The quote mark stops it. */
const cell = (v) => {
  let s = String(v ?? "");
  if (typeof v !== "number" && /^[=+\-@\t]/.test(s)) s = `'${s}`;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
export const toCsv = (rows) => rows.map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";

/* ---------- Creance ----------
   The same two files the Year 4 site makes. The first goes in once, through
   "Upload it back"; the second whenever the teacher likes, through "Upload
   marks". Term is blank in both: the topic shows in every term, and Creance asks
   which term the marks are for. */
export const criteriaCsv = () =>
  toCsv([
    ["Term", "Subject", "Topic", "Success criteria", "Extra column name", "Extra column type", "Ref"],
    ...CRITERIA.map((c) => ["", CREANCE.subject, CREANCE.topic, c.name, "", "", c.ref]),
  ]);

/* `classes` is [{ name, rows }]. Classes with "test" in the name stay out. */
export function marksCsv(classes, { notStarted = false } = {}) {
  const out = [["Class", "First name", "Last name", "Student ID", "Term", "Ref", "Mark"]];
  for (const { name, rows } of classes.filter((c) => !isTest(c.name)))
    for (const r of rows)
      for (const c of CRITERIA) {
        const m = r.final[c.ref];
        if (m > 0 || notStarted) out.push([name, r.name, "", "", "", c.ref, MARKS[m]]);
      }
  return toCsv(out);
}

const cells = (line) => {
  if (line.includes("\t")) return line.split("\t");
  const out = [""];
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quoted && c === '"' && line[i + 1] === '"') out[out.length - 1] += line[i++];
    else if (c === '"') quoted = !quoted;
    else if (c === "," && !quoted) out.push("");
    else out[out.length - 1] += c;
  }
  return out;
};

/* The Students rows of the sheet Creance downloads, as LoopLab's class lists.

   Last names are read here to tell two Ellas apart and go no further: only
   "Ella M" is sent. Creance can pick a pupil from one initial but not two, so a
   pair that needs two ("Ella Ma", "Ella Mo") can play but is reported. */
export function readRoster(text) {
  const lines = String(text).split(/\r?\n/).filter((l) => l.trim()).map((l) => cells(l).map((c) => c.trim().replace(/\s+/g, " ")));
  if (!lines.length) return { classes: [], unsure: [] };
  const head = lines[0].map((h) => h.toLowerCase());
  const find = (...names) => head.findIndex((h) => names.some((n) => h === n));
  let at = { cls: find("class"), first: find("first name", "firstname", "given name"), last: find("last name", "lastname", "surname", "family name"), nick: head.findIndex((h) => h === "nickname" || h.startsWith("preferred")) };
  const titled = at.cls >= 0 && at.first >= 0;
  if (!titled) at = { cls: 0, first: 1, last: 2, nick: -1 };
  const groups = new Map();
  for (const row of titled ? lines.slice(1) : lines) {
    const cls = row[at.cls] || "";
    const first = row[at.first] || "";
    if (!cls || !first) continue;
    const key = cls.toLowerCase();
    if (!groups.has(key)) groups.set(key, { name: cls, pupils: [] });
    groups.get(key).pupils.push({ first, last: row[at.last] || "", nick: (at.nick >= 0 && row[at.nick]) || "" });
  }
  const unsure = [];
  const classes = [...groups.values()].map(({ name, pupils }) => ({
    name,
    pupils: pupils.map((p) => {
      const twins = pupils.filter((x) => x !== p && x.first.toLowerCase() === p.first.toLowerCase());
      let n = 0;
      if (twins.length && p.last) {
        n = 1;
        const same = () => twins.some((t) => t.last.slice(0, n).toLowerCase() === p.last.slice(0, n).toLowerCase());
        while (same() && n < p.last.length) n++;
      }
      const shown = n ? `${p.first} ${p.last[0].toUpperCase()}${p.last.slice(1, n)}` : p.first;
      if (n > 1 || (twins.length && !p.last)) unsure.push(`${shown} in ${name}`);
      return { name: shown, nickname: p.nick.toLowerCase() === p.first.toLowerCase() ? "" : p.nick };
    }),
  }));
  return { classes, unsure };
}

const CODE_WORDS = "banjo cello bongo tempo treble rhythm piano disco snare chorus violin guitar trumpet maracas harmony melody octave encore ukulele cymbal".split(" ");
export const newCode = (used) => CODE_WORDS.find((w) => !used.some((u) => u.toLowerCase() === w)) || `music${used.length + 1}`;

export function dataCsv(cls, rows) {
  const head = ["Class", "Name", "Now on", "Score", "Studio score", "Club score", "Own Tracks score", "Certificates", "Minutes", "Days used", "Last saved"];
  for (const lv of LEVELS) head.push(`${lv.title} stars`, `${lv.title} minutes`, `${lv.title} tries`, `${lv.title} wrong tries`);
  for (const t of TRACKS) head.push(`${t.title} medal`, `${t.title} minutes`, `${t.title} tries`, `${t.title} wrong tries`);
  head.push("Own tracks", "Remixes", "Gemini beat", "Gemini notes", "Gemini shape", "Gemini code", "Decision", "Reason");
  for (const c of CRITERIA) head.push(c.short);
  const out = [head];
  for (const r of rows) {
    const w = r.work;
    const line = [cls, r.name, r.nowOn, r.score.total, r.score.studio, r.score.club, r.score.own, r.certs, mins(r.secs), Object.keys(w.days).length, r.savedAt || ""];
    const part = (key) => [mins(w.log[key]?.secs), w.log[key]?.tries || 0, w.log[key]?.wrong || 0];
    LEVELS.forEach((lv, i) => line.push(w.stars[i], ...part(`level:${lv.id}`)));
    TRACKS.forEach((t) => line.push(w.records[t.id] || "", ...part(`club:${t.id}`)));
    const live = liveTracks(w.tracks);
    const judged = live.filter((t) => t.feedback).sort((a, b) => String(b.at).localeCompare(String(a.at)))[0];
    const s = judged ? readFeedback(judged.feedback).scores : {};
    line.push(live.filter((t) => !t.from).length, live.filter((t) => t.from).length, s.beat || "", s.notes || "", s.shape || "", s.code || "", judged?.decision || "", judged?.why || "");
    for (const c of CRITERIA) line.push(MARKS[r.final[c.ref]]);
    out.push(line);
  }
  return toCsv(out);
}
