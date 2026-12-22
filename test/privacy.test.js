/* The safeguarding position, enforced in code rather than trusted to memory:
   a child playing without a class sends nothing anywhere. Since December 2026 a
   child can also sign in with a class code, and then their work goes to
   LoopLab's own class server and nowhere else. Those are the two promises, so a
   change that quietly breaks either should fail here rather than in a classroom.

   The beacon that prompted this was injected by the edge, not the build, and
   was invisible to curl — so the header that blocks it is checked too. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let fail = 0;
const check = (n, c, d = "") => { if (!c) { fail++; console.log(`FAIL  ${n}${d ? "  — " + d : ""}`); } };

// ---------- 1. no source file may reach off the origin ----------
const files = [];
(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (/\.(jsx?|html|css)$/.test(p)) files.push(p);
  }
})(path.join(root, "src"));
files.push(path.join(root, "index.html"));

const OFFSITE = /\b(?:https?:)?\/\/(?!localhost|127\.0\.0\.1)[a-z0-9-]+(?:\.[a-z0-9-]+)+/gi;
/* Sonic Pi is a link, and the real editor shown in a frame on an Own Tracks
   track, which only opens when the child presses to start or open one. Gemini
   is only ever a link. */
const ALLOWED = [/^https:\/\/sonic-pi\.net/i, /^https:\/\/gemini\.google\.com/i];
/* Creance is the teacher's own assessment app. It shows in a frame on the
   teacher pages' Creance tab only, and only after the teacher presses to open
   it. No child's page ever loads it. */
const CREANCE_FILE = path.join("src", "teacher", "CreanceView.jsx");
const offenders = [];
for (const p of files) {
  const src = fs.readFileSync(p, "utf8");
  for (const m of src.match(OFFSITE) || []) {
    if (ALLOWED.some((a) => a.test(m))) continue;
    if (path.relative(root, p) === CREANCE_FILE && /^https:\/\/creance\.heutalab\.com$/i.test(m)) continue;
    offenders.push(`${path.relative(root, p)}: ${m}`);
  }
}
check("no source file references an external host", offenders.length === 0, offenders.join(" | "));

// ---------- 2. nothing may call out at runtime ----------
const netCalls = [];
for (const p of files.filter((f) => /\.jsx?$/.test(f))) {
  if (path.relative(root, p) === path.join("src", "state", "classroom.js")) continue; // checked on its own below
  const src = fs.readFileSync(p, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
  for (const api of ["fetch(", "XMLHttpRequest", "navigator.sendBeacon", "new WebSocket", "EventSource"]) {
    if (src.includes(api)) netCalls.push(`${path.relative(root, p)}: ${api}`);
  }
}
check("no network API is used outside the class file", netCalls.length === 0, netCalls.join(" | "));

// ---------- 2b. the class file reaches our own server, and only for a class ----------
const classFile = fs.readFileSync(path.join(root, "src/state/classroom.js"), "utf8");
const fetches = classFile.match(/fetch\([^,)]*/g) || [];
check("the class file calls only LoopLab's own /api", fetches.length === 1 && fetches[0] === "fetch(`/api/${path}`", fetches.join(" | "));
const users = files.filter((f) => /from "[^"]*\/classroom\.js"/.test(fs.readFileSync(f, "utf8"))).map((f) => path.relative(root, f)).sort();
check(
  "only sign-in, signed-in saving and the teacher pages can use it",
  users.join() === ["src/screens/JoinScreen.jsx", "src/state/usePlayers.js", "src/teacher/Teacher.jsx"].join(),
  users.join(" | ")
);
/* Every save and load in the player hook must sit behind a signed-in session. */
const hook = fs.readFileSync(path.join(root, "src/state/usePlayers.js"), "utf8");
const body = (head) => hook.slice(hook.indexOf(head), hook.indexOf("\n  }\n", hook.indexOf(head)));
check("a save stops at once without a class", /const s = sessionRef\.current;\s*if \(!s\) return true;/.test(body("async function push(")));
check("nothing else in the hook saves", (hook.match(/classroom\.save\(/g) || []).length === 1);
check("loads take a session", (hook.match(/classroom\.load\(s\)/g) || []).length === 1 && (hook.match(/classroom\.load\(/g) || []).length === 1);

// ---------- 2c. Sonic Pi shows only on a track the child opened ----------
/* Since 15 Dec 2026 it loads as the track opens, with no second press. So the
   frame must live in one place, that place only on the track page, and the
   track page only on Own Tracks, where a track opens on a press. */
const rel = (f) => path.relative(root, f);
const using = (name) => files.filter((f) => new RegExp(`<${name}\\b`).test(fs.readFileSync(f, "utf8"))).map(rel).sort();
const frames = files.filter((f) => /<iframe\b/.test(fs.readFileSync(f, "utf8"))).map(rel);
check("the only frames are Sonic Pi's and the teacher's Creance", frames.sort().join() === [CREANCE_FILE, "src/tracks/SonicPiFrame.jsx"].join(), frames.join(" | "));

// ---------- 2d. Creance opens only when the teacher asks, and hears only Creance ----------
const creance = fs.readFileSync(path.join(root, CREANCE_FILE), "utf8");
check("Creance's frame waits for the teacher's press", /useState\(""\); \/\/ "frame"/.test(creance) && /\{open === "frame" && <iframe\b/.test(creance) && (creance.match(/<iframe\b/g) || []).length === 1);
check("marks go to Creance's address only", /postMessage\([\s\S]*?,\s*CREANCE_ORIGIN\)/.test(creance) && !/postMessage\([^)]*["']\*["']\)/.test(creance));
check("only the Creance opened from here is listened to", /e\.origin !== CREANCE_ORIGIN \|\| !from \|\| e\.source !== from/.test(creance));
check("Safari and iPads are never given a frame, where Creance would be empty", /\{!FRAME_IS_EMPTY && \(\s*<button[\s\S]{0,120}"frame"/.test(creance));
check("no other file opens a window", files.every((f) => rel(f) === CREANCE_FILE || !/window\.open\(/.test(fs.readFileSync(f, "utf8"))));
const anyPost = files.filter((f) => rel(f) !== CREANCE_FILE && /\.postMessage\(/.test(fs.readFileSync(f, "utf8"))).map(rel);
check("nothing else posts messages out of a page", anyPost.length === 0, anyPost.join(" | "));
check("Sonic Pi shows only on a track page", using("SonicPiFrame").join() === "src/tracks/TrackDesk.jsx", using("SonicPiFrame").join(" | "));
check("a track page shows only on Own Tracks", using("TrackDesk").join() === "src/tracks/TracksScreen.jsx", using("TrackDesk").join(" | "));

// ---------- 3. the header that stops edge injection must stay ----------
const headersPath = path.join(root, "public", "_headers");
check("public/_headers exists", fs.existsSync(headersPath));
if (fs.existsSync(headersPath)) {
  const h = fs.readFileSync(headersPath, "utf8");
  check("HTML responses carry no-transform", /\/\*[\s\S]*?Cache-Control:[^\n]*no-transform/.test(h), "the analytics beacon comes back without it");
  check("the reason is written down", /analytics|beacon/i.test(h));
  check("the teacher pages drop the Sonic Pi headers, so Creance can show", /\/teacher\n\s+! Cross-Origin-Opener-Policy\n\s+! Cross-Origin-Embedder-Policy/.test(h) && /\/teacher\/\n\s+! Cross-Origin-Opener-Policy\n\s+! Cross-Origin-Embedder-Policy/.test(h));
  check("everywhere else keeps them", /\/\*\n(?:\s+[^\n]*\n)*?\s+Cross-Origin-Embedder-Policy: require-corp/.test(h));
}

// ---------- 4. and it must survive the build ----------
const dist = path.join(root, "dist");
if (fs.existsSync(dist)) {
  check("_headers is emitted into dist", fs.existsSync(path.join(dist, "_headers")));
  const html = fs.readFileSync(path.join(dist, "index.html"), "utf8");
  check("built HTML has no external script", !/<script[^>]+src=["']https?:/i.test(html));
  check("built HTML has no analytics", !/cloudflareinsights|googletagmanager|analytics/i.test(html));
} else {
  console.log("  (dist not built — skipping build-output checks)");
}

console.log(fail === 0 ? "ALL PASS" : `${fail} FAILURES`);
process.exit(fail ? 1 : 0);
