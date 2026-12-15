/* The class server, tested in Cloudflare's own runtime rather than in Node.
   Start it first, then run this:
     npx wrangler d1 migrations apply DB --local
     npx wrangler dev --port 5180
     node test/server-live.mjs
   It only ever talks to localhost, makes its own class and removes it after. */
import fs from "node:fs";
const base = "http://localhost:5180/api/";
const password = fs.readFileSync(new URL("../.dev.vars", import.meta.url), "utf8").match(/TEACHER_PASSWORD=(.*)/)[1].trim();
let fail = 0;
const check = (n, c, d = "") => { if (!c) fail++; console.log(`${c ? "ok  " : "FAIL"}  ${n}${c ? "" : "  — " + JSON.stringify(d)}`); };
const call = async (method, path, body, pw) => {
  const r = await fetch(base + path, { method, headers: pw ? { "x-teacher-password": encodeURIComponent(pw) } : {}, body: body && JSON.stringify(body) });
  return { status: r.status, ...(await r.json()) };
};
const T = (m, p, b) => call(m, `teacher/${p}`, b, password);

check("no password, no class list", (await call("GET", "teacher/classes")).status === 401);
check("wrong password refused", (await call("GET", "teacher/classes", undefined, "nope")).status === 401);
const name = `Test ${Date.now().toString(36)}`;
let r = await T("PUT", "class", { name, code: "Banjo", pupils: ["Ella M", "Charlotte (Lottie)", "Zoë", ""] });
const id = r.id;
check("a class is made", r.status === 200 && id > 0, r);
check("the same name twice is refused", (await T("PUT", "class", { name: name.toUpperCase(), code: "abc", pupils: [] })).status === 400);
check("a surname-like entry with digits is refused", (await T("PUT", "class", { name: "X1", code: "abc", pupils: ["Sam 2"] })).status === 400);

r = await call("GET", "classes");
check("pupils see class names and nothing else", r.classes.includes(name) && !JSON.stringify(r).includes("Banjo"), r);
check("no names without the code", (await call("POST", "join", { class: name, code: "guitar" })).status === 401);
r = await call("POST", "join", { class: name, code: "bANJO" });
check("the code works in any case", r.pupils?.length === 3 && r.pupils.some((p) => p.nickname === "Lottie"), r);

const me = { class: name, code: "banjo", name: "ella m" };
check("a name not on the list is refused", (await call("PUT", "progress", { ...me, name: "Bob", rev: 0, data: {} })).status === 403);
const a = await call("PUT", "progress", { ...me, rev: 0, born: null, data: { stars: [3] } });
check("first save", a.status === 200 && a.rev === 1 && a.born, a);
r = await call("PUT", "progress", { ...me, rev: 0, born: null, data: { stars: [1] } });
check("a second device starting from nothing gets the real copy back", r.status === 409 && r.data.stars[0] === 3 && r.rev === 1, r);
r = await call("PUT", "progress", { ...me, rev: 1, born: a.born, data: { stars: [3, 1] } });
check("the next save", r.rev === 2, r);
check("an old copy cannot overwrite", (await call("PUT", "progress", { ...me, rev: 1, born: a.born, data: {} })).status === 409);
check("too much work is refused politely", (await call("PUT", "progress", { ...me, rev: 2, born: a.born, data: { x: "y".repeat(700000) } })).status === 413);
r = await call("POST", "progress/get", me);
check("work comes back, with the name as the teacher wrote it", r.data.stars[1] === 1 && r.name === "Ella M" && r.openTracks === false, r);

r = await T("GET", `class?id=${id}`);
const ella = r.pupils.find((p) => p.name === "Ella M");
check("the teacher sees the work", ella.data.stars[1] === 1 && r.pupils.length === 3, r);
await T("PUT", "mark", { id: ella.id, ref: "ll-notes", mark: 3 });
await T("PUT", "note", { id: ella.id, note: "Good ear" });
check("a made-up criterion is refused", (await T("PUT", "mark", { id: ella.id, ref: "zzz", mark: 3 })).status === 400);
check("a mark above 3 is refused", (await T("PUT", "mark", { id: ella.id, ref: "ll-notes", mark: 4 })).status === 400);
r = (await T("GET", `class?id=${id}`)).pupils.find((p) => p.id === ella.id);
check("marks and notes are kept", r.marks["ll-notes"] === 3 && r.note === "Good ear", r);
await T("PUT", "mark", { id: ella.id, ref: "ll-notes", mark: null });
check("a mark can go back to suggested", !("ll-notes" in (await T("GET", `class?id=${id}`)).pupils.find((p) => p.id === ella.id).marks));

check("a rename keeps the work", (await T("PUT", "pupil", { id: ella.id, name: "Ellie", nickname: "" })).ok && (await call("POST", "progress/get", { ...me, name: "Ellie" })).rev === 2);
check("a rename cannot clash", (await T("PUT", "pupil", { id: ella.id, name: "zoë", nickname: "" })).status === 400);
r = await T("PUT", "class", { id, name: `${name} b`, code: "banjo", openTracks: true, pupils: ["Zoë"] });
check("dropping a pupil with work asks first, and changes nothing", r.status === 409 && r.losing.join() === "Ellie" && (await call("POST", "progress/get", { ...me, name: "Ellie" })).rev === 2, r);
r = await T("PUT", "class", { id, name: `${name} b`, code: "banjo", openTracks: true, pupils: ["Zoë", "Ellie", "Finn"] });
r = await call("POST", "progress/get", { class: `${name} b`, code: "banjo", name: "Ellie" });
check("renaming the class keeps the work, and opens Own Tracks", r.rev === 2 && r.openTracks === true, r);

await T("DELETE", `work?id=${ella.id}`);
r = await call("PUT", "progress", { class: `${name} b`, code: "banjo", name: "Ellie", rev: 2, born: a.born, data: { stars: [3] } });
check("after clearing, an old copy cannot come back", r.status === 409 && r.rev === 0 && r.data === null, r);
await T("DELETE", `class?id=${id}`);
check("deleting a class leaves nothing", !(await T("GET", "classes")).classes.some((c) => c.id === id) && (await T("GET", `class?id=${id}`)).status === 404);
check("pages still come from the site", (await fetch("http://localhost:5180/teacher")).headers.get("content-type").includes("text/html"));
const h = (await fetch("http://localhost:5180/")).headers;
check("the isolation and no-analytics headers are sent", h.get("cross-origin-embedder-policy") === "require-corp" && /no-transform/.test(h.get("cache-control")), [...h]);
console.log(fail ? `${fail} FAILURES` : "ALL PASS");
process.exit(fail ? 1 : 0);
