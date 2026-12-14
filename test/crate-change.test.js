/* The crate went from six records to eight in December 2026, and three of the
   old ids now name different music. Children were already playing, so this
   checks what they were holding at the time: a code in a book, a medal, a
   repair half done. And it checks that every new record can be mended at all. */
import { decodeProgress, encodeProgress } from "../src/state/progressCode.js";
import { buildReport } from "../src/state/report.js";
import { applyBugs, CRATE, readRepair, repairChips, savedFills, TRACKS } from "../src/data/tracks.js";
import { compile } from "../src/engine/interpreter.js";

let fail = 0;
const check = (n, c, d = "") => { if (!c) { fail++; console.log(`FAIL  ${n}${d ? "  — " + d : ""}`); } };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ---------- 1. a code already written in a book ----------
/* Printed by the encoder that was live until the crate changed, not by this
   one — a fixture built from today's code would only prove it agrees with
   itself. */
const BOOK = [
  ["LL-0FR1-C00M", [3, 3, 2, 0, 0, 0], { acid: "gold" }], // + silver on warehouse, now gone
  ["LL-0FZZ-ZZGV", [3, 3, 3, 3, 3, 3], { acid: "gold", deep: "gold", hardfloor: "gold" }],
  ["LL-0A00-000A", [1, 0, 0, 0, 0, 0], {}],
  ["LL-0800-0008", [0, 0, 0, 0, 0, 0], {}],
];
for (const [code, stars, records] of BOOK) {
  const got = decodeProgress(code);
  check(`old code ${code} brings every star back`, got && same(got.stars, stars), JSON.stringify(got));
  check(`old code ${code} brings back medals still on the shelf`, got && same(Object.entries(got.records).sort(), Object.entries(records).sort()), JSON.stringify(got));
}
check("an old code with a letter wrong is still refused", decodeProgress("LL-0FR1-C01M") === null);

/* No new code may ever be read as an old one. Old codes all start with 0. */
let mixed = 0;
for (let n = 0; n < 4096; n++) {
  const stars = [0, 1, 2, 3, 4, 5].map((i) => (n >> (i * 2)) & 3);
  if (encodeProgress(stars, {})[3] === "0") mixed++;
}
check("no new code looks like an old one", mixed === 0, `${mixed} of 4096`);

// ---------- 2. a medal for a record that has gone ----------
const all = Object.fromEntries([...TRACKS.map((t) => t.id), "warehouse", "sunrise", "rave"].map((id) => [id, "gold"]));
const rep = (records) => buildReport({ name: "A", stars: [3, 3, 3, 3, 3, 3], records, when: new Date("2026-12-14T10:00:00Z") });
check("a report never claims more records than the crate holds", rep(all).includes(`${TRACKS.length} of ${TRACKS.length} club tracks`), rep(all).match(/Finished.*/)?.[0]);
check("a retired record still proves the child can debug", /- \[x\] I can find a bug/.test(rep({ rave: "bronze" })));

// ---------- 3. a repair left half done ----------
const old = { club: { acid: { boothFills: { "2:9": 45 } } } };
check("repairs made on the old music are dropped", same(savedFills(old, "acid"), {}));
const now = { club: { acid: { boothFills: { "2:9": 45 }, crate: CRATE } } };
check("repairs made on this crate are kept", same(savedFills(now, "acid"), { "2:9": 45 }));
check("no saved work at all is fine", same(savedFills({}, "acid"), {}) && same(savedFills(undefined, "acid"), {}));

// ---------- 4. every new record can be mended, and keeps time ----------
check("no two records share an id", new Set(TRACKS.map((t) => t.id)).size === TRACKS.length);
for (const t of TRACKS) {
  const broken = applyBugs(t);
  const marked = broken.flat().filter((L) => L.bug).length;
  check(`${t.id}: every bug lands on its own line`, marked === t.bugs.length, `${marked} of ${t.bugs.length}`);
  broken.forEach((lines, li) =>
    lines.forEach((L, i) => {
      if (!L.bug) return;
      const right = t.loops[li].lines[i].v;
      const at = `${t.id} loop ${li} line ${i} (${L.t})`;
      check(`${at}: the bug changes something`, String(L.v) !== String(right));
      /* asked of the booth's own tools: Acid Alley and Cold Signal once had a
         wrong instrument and no way on that screen to write another */
      const chips = repairChips(t, { loop: li, line: i, type: L.t, clean: right });
      check(`${at}: a chip writes the answer`, chips.some((c) => c.t === L.t && String(readRepair(c.t, c.v)) === String(right)), `needs ${right}`);
      check(`${at}: typing writes the answer`, String(readRepair(L.t, String(right))) === String(right), `needs ${right}`);
    })
  );
  for (const lp of t.loops) {
    const beats = compile(lp.lines, 60).span;
    check(`${t.id} :${lp.name} is a whole number of bars`, beats > 0 && Math.abs(beats / 4 - Math.round(beats / 4)) < 1e-9, `${beats} beats`);
  }
}

console.log(fail === 0 ? "ALL PASS" : `${fail} FAILURES`);
process.exit(fail ? 1 : 0);
