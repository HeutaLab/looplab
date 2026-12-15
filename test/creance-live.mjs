/* LoopLab's two Creance files, put through Creance's own importer.

     CREANCE_DIR=/path/to/creance node test/creance-live.mjs

   Not part of npm test, because it needs Creance's source beside this one. Run
   it after changing the criteria, the marks file, or how names are written. */
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { LEVELS } from "../src/data/levels.js";
import { TRACKS } from "../src/data/tracks.js";
import { CRITERIA } from "../src/state/assess.js";
import { criteriaCsv, marksCsv, readRoster, rowOf } from "../src/teacher/rows.js";

const dir = process.env.CREANCE_DIR;
if (!dir) throw new Error("Set CREANCE_DIR to Creance's folder.");
process.chdir(dir);
const { loadApp } = await import(pathToFileURL(path.join(dir, "scripts/bundle-app.mjs")));
const { planImport, planMarksImport, applyMarksImport, isMarksSheet, describeMarksImportPlan } = await loadApp();
const XLSX = createRequire(path.join(dir, "package.json"))("xlsx");

let fail = 0;
const check = (n, got, want) => { const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) fail++; console.log(`${ok ? "ok  " : "FAIL"}  ${n}${ok ? "" : `\n        got  ${JSON.stringify(got)}\n        want ${JSON.stringify(want)}`}`); };
/* Exactly how Creance opens a chosen file, from the bytes saveFile writes. */
const open = (csv) => {
  const wb = XLSX.read(new TextEncoder().encode("﻿" + csv), { type: "array" });
  return wb.SheetNames.flatMap((n) => XLSX.utils.sheet_to_json(wb.Sheets[n], { defval: "" }));
};
const recKey = (s, t, c) => `${s}|${t}|${c}`;
const pupil = (id, firstName, lastName) => ({ id, name: `${firstName} ${lastName}`, firstName, lastName, studentId: `MIS-${id}` });
const students = {
  c1: [pupil("p1", "Ella", "Moss"), pupil("p2", "Ella", "Ng"), pupil("p3", "Zoë", "Khan"), pupil("p4", "小明", "王"), pupil("p5", "Mary Jane", "O'Neil")],
  c2: [pupil("p6", "Ella", "Park")],
};
let structure = {
  classes: [{ id: "c1", name: "5A" }, { id: "c2", name: "5B" }],
  subjects: [{ id: "s1", name: "Computing" }],
  terms: [{ id: "t1", name: "Term 1" }, { id: "t2", name: "Term 2" }],
  topics: [{ id: "tp1", subjectId: "s1", termId: null, name: "MakeCode Story Game" }],
  criteria: [{ id: "mgb-sprite", subjectId: "s1", topicId: "tp1", termId: null, name: "Can make a sprite and move it" }],
  fields: [], yearGroups: [], departments: [],
};

// 1. the criteria file
let rows = open(criteriaCsv());
check("the criteria file is not mistaken for marks", isMarksSheet(rows), false);
let plan = planImport({ rows, structure, studentsByClass: students });
check("it adds one topic and nine criteria, and no pupils", [plan.summary.created.topics, plan.summary.created.criteria, plan.summary.created.students, plan.summary.warnings], [1, 9, 0, []]);
check("under the Computing that is already there", plan.structure.subjects.length, 1);
check("the Year 4 topic is untouched", plan.structure.criteria.find((c) => c.id === "mgb-sprite").name, "Can make a sprite and move it");
check("each criterion keeps LoopLab's ref", CRITERIA.every((c) => plan.structure.criteria.some((x) => x.id === c.ref && x.name === c.name)), true);
structure = plan.structure;
plan = planImport({ rows, structure, studentsByClass: students });
check("uploading it twice adds nothing", [plan.summary.created.topics, plan.summary.created.criteria], [0, 0]);

// 2. names: out of Creance, into LoopLab, and back
const sheet = ["Class\tFirst name\tLast name\tGender\tStudent ID\tRef", ...structure.classes.flatMap((c) => students[c.id].map((s) => [c.name, s.firstName, s.lastName, "", s.studentId, s.id].join("\t")))].join("\n");
const lists = readRoster(sheet).classes;
const full = { stars: LEVELS.map(() => 3), records: Object.fromEntries(TRACKS.slice(0, 4).map((t) => [t.id, "gold"])), tracks: [] };
const classes = lists.map((c) => ({ name: c.name, rows: c.pupils.map((p, i) => rowOf({ id: i, ...p, data: full, marks: p.name === "Zoë" ? { "ll-notes": 3 } : {} })) }));
rows = open(marksCsv(classes));
check("the marks file is seen as marks", isMarksSheet(rows), true);
const marks = (o = {}) => planMarksImport({ rows, structure, studentsByClass: students, records: {}, recKey, ...o });
check("Creance asks which term", marks().needsTerm, true);
let m = marks({ termId: "t2" });
check("every pupil is matched and nothing is skipped", [m.skipped, new Set(m.adds.map((a) => a.key.split("|")[0])).size], [[], 6]);
check("seven marks each: six levels and debugging", m.adds.length, 42);
const rec = applyMarksImport({}, m);
check("the right Ella, the accent, and the teacher's own mark", [rec["p2|t2|ll-live"], rec["p3|t2|ll-notes"], rec["p1|t2|ll-notes"], rec["p4|t2|ll-drums"], rec["p5|t2|ll-debug"]], [2, 3, 2, 2, 2]);

// 3. sending it again later
m = marks({ termId: "t2", records: { ...rec, "p1|t2|ll-notes": 1 } });
check("a second upload adds nothing new", [m.adds.length, m.unchanged, m.changes.length], [0, 41, 1]);
check("and leaves a mark given in Creance alone", applyMarksImport({ ...rec, "p1|t2|ll-notes": 1 }, m)["p1|t2|ll-notes"], 1);
rows = open(marksCsv([{ name: "5B", rows: [rowOf({ id: 1, name: "Ella", data: null, marks: {} })] }], { notStarted: true }));
check("Not started goes in as Not started when asked for", marks({ termId: "t1" }).adds.map((a) => a.mark), Array(9).fill(0));
console.log(describeMarksImportPlan(m).split("\n").slice(0, 4).join("\n"));
console.log(fail ? `${fail} FAILURES` : "ALL PASS");
process.exit(fail ? 1 : 0);
