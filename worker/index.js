// LoopLab's class server. The game itself is static files; only /api/* reaches
// this code, and the game only calls it for a pupil who signed in with a class
// code, or for a teacher. Anyone playing without a class never touches it.
//
// Stored: class names and code words, first names, each pupil's LoopLab work,
// and the teacher's marks and notes. No surnames, emails or pupil passwords.

import { REFS } from "../src/state/refs.js";

const NAME = /^\p{L}[\p{L}'’. -]{0,29}$/u;
const CLASS_NAME = /^[\p{L}\p{N}][\p{L}\p{N} '’-]{0,19}$/u;
const CODE = /^[\p{L}\p{N}]{3,20}$/u;
const MAX_CLASSES = 12;
const MAX_PUPILS = 60;
const MAX_BODY = 32_768;
const MAX_WORK = 600_000; // twenty tracks with feedback fit with room to spare

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);
    try {
      return await route(request, env, url);
    } catch (e) {
      console.error(e);
      return json({ error: "Something went wrong on the server. Try again." }, 500);
    }
  },
};

async function route(request, env, url) {
  const at = `${request.method} ${url.pathname.replace(/\/+$/, "")}`;

  // ---- pupils ----
  if (at === "GET /api/classes") {
    const { results } = await env.DB.prepare("SELECT name FROM classes ORDER BY name").all();
    return json({ classes: results.map((r) => r.name) });
  }
  if (at === "POST /api/join") {
    const cls = await openClass(env, await readJSON(request));
    if (!cls) return wrongCode();
    const { results } = await env.DB.prepare("SELECT name, nickname FROM pupils WHERE class_id = ? ORDER BY name").bind(cls.id).all();
    return json({ class: cls.name, pupils: results });
  }
  if (at === "POST /api/progress/get") {
    const p = await findPupil(env, await readJSON(request));
    if (p instanceof Response) return p;
    return json({ ...(await savedWork(env, p.id)), name: p.name, class: p.cls.name, openTracks: !!p.cls.open_tracks });
  }
  if (at === "PUT /api/progress") return saveWork(request, env);

  // ---- teacher ----
  if (!url.pathname.startsWith("/api/teacher/")) return json({ error: "Not found." }, 404);
  const denied = await teacherCheck(request, env);
  if (denied) return denied;

  if (at === "GET /api/teacher/classes") {
    const [classes, pupils] = await env.DB.batch([
      env.DB.prepare("SELECT id, name, code, open_tracks FROM classes ORDER BY name"),
      env.DB.prepare("SELECT id, class_id, name, nickname FROM pupils ORDER BY name"),
    ]);
    return json({
      classes: classes.results.map((c) => ({
        id: c.id,
        name: c.name,
        code: c.code,
        openTracks: !!c.open_tracks,
        pupils: pupils.results.filter((p) => p.class_id === c.id).map(({ id, name, nickname }) => ({ id, name, nickname })),
      })),
    });
  }
  if (at === "GET /api/teacher/class") return classWork(env, idOf(url));
  if (at === "PUT /api/teacher/class") return saveClass(request, env);
  if (at === "DELETE /api/teacher/class") {
    const id = idOf(url);
    const mine = "(SELECT id FROM pupils WHERE class_id = ?)";
    await env.DB.batch([
      ...["progress", "marks", "notes"].map((t) => env.DB.prepare(`DELETE FROM ${t} WHERE pupil_id IN ${mine}`).bind(id)),
      env.DB.prepare("DELETE FROM pupils WHERE class_id = ?").bind(id),
      env.DB.prepare("DELETE FROM classes WHERE id = ?").bind(id),
    ]);
    return json({ ok: true });
  }
  if (at === "PUT /api/teacher/pupil") {
    const body = (await readJSON(request)) || {};
    const name = tidy(body.name);
    const nickname = tidy(body.nickname);
    if (!NAME.test(name) || (nickname && !NAME.test(nickname))) return json({ error: "Use a first name: letters only, up to 30." }, 400);
    const clash = await env.DB.prepare(
      "SELECT 1 FROM pupils WHERE name = ?1 AND id != ?2 AND class_id = (SELECT class_id FROM pupils WHERE id = ?2)"
    ).bind(name, Number(body.id)).first();
    if (clash) return json({ error: `There is already a ${name} in this class. Add a last-name initial.` }, 400);
    await env.DB.prepare("UPDATE pupils SET name = ?, nickname = ? WHERE id = ?").bind(name, nickname, Number(body.id)).run();
    return json({ ok: true });
  }
  if (at === "PUT /api/teacher/mark") {
    const { id, ref, mark } = (await readJSON(request)) || {};
    if (!REFS.includes(ref) || !(await pupilExists(env, id))) return json({ error: "That mark could not be saved." }, 400);
    if (mark === null) await env.DB.prepare("DELETE FROM marks WHERE pupil_id = ? AND ref = ?").bind(id, ref).run();
    else if (Number.isInteger(mark) && mark >= 0 && mark <= 3)
      await env.DB.prepare(
        "INSERT INTO marks (pupil_id, ref, mark, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT (pupil_id, ref) DO UPDATE SET mark = excluded.mark, updated_at = excluded.updated_at"
      ).bind(id, ref, mark, now()).run();
    else return json({ error: "A mark is 0 to 3." }, 400);
    return json({ ok: true });
  }
  if (at === "PUT /api/teacher/note") {
    const { id, note } = (await readJSON(request)) || {};
    if (!(await pupilExists(env, id))) return json({ error: "That pupil is not on a list." }, 400);
    await env.DB.prepare(
      "INSERT INTO notes (pupil_id, note, updated_at) VALUES (?, ?, ?) ON CONFLICT (pupil_id) DO UPDATE SET note = excluded.note, updated_at = excluded.updated_at"
    ).bind(id, String(note ?? "").slice(0, 2000), now()).run();
    return json({ ok: true });
  }
  if (at === "DELETE /api/teacher/work") {
    await env.DB.prepare("DELETE FROM progress WHERE pupil_id = ?").bind(idOf(url)).run();
    return json({ ok: true });
  }
  return json({ error: "Not found." }, 404);
}

// ---------- pupils ----------

async function openClass(env, body) {
  const name = tidy(body?.class);
  const code = tidy(body?.code).toLowerCase();
  if (!name || !code) return null;
  const row = await env.DB.prepare("SELECT id, name, code, open_tracks FROM classes WHERE name = ?").bind(name).first();
  return row && row.code.toLowerCase() === code ? row : null;
}
async function wrongCode() {
  await new Promise((r) => setTimeout(r, 400)); // slows down guessing
  return json({ error: "That class code is not right. Check the word on the board." }, 401);
}
async function findPupil(env, body) {
  if (!body) return json({ error: "Could not read that." }, 400);
  const cls = await openClass(env, body);
  if (!cls) return wrongCode();
  const p = await env.DB.prepare("SELECT id, name FROM pupils WHERE class_id = ? AND name = ?").bind(cls.id, tidy(body.name)).first();
  return p ? { id: p.id, name: p.name, cls } : json({ error: "That name is not on your class list. Ask your teacher." }, 403);
}
async function savedWork(env, id) {
  const row = await env.DB.prepare("SELECT rev, born, data, updated_at FROM progress WHERE pupil_id = ?").bind(id).first();
  return row ? { rev: row.rev, born: row.born, data: JSON.parse(row.data), savedAt: row.updated_at } : { rev: 0, born: null, data: null, savedAt: null };
}

// The device says which copy it started from. If that is no longer the copy
// here, nothing is written and the newer one goes back (409) to be merged.
async function saveWork(request, env) {
  const body = await readJSON(request, MAX_WORK);
  if (!body) return json({ error: "Your work is too big to save. Ask your teacher." }, 413);
  const p = await findPupil(env, body);
  if (p instanceof Response) return p;
  const { data } = body;
  if (!data || typeof data !== "object" || Array.isArray(data)) return json({ error: "There was no work to save." }, 400);
  const at = now();
  const text = JSON.stringify(data);
  let done;
  let born = typeof body.born === "string" ? body.born : "";
  const rev = Number.isInteger(body.rev) && body.rev > 0 ? body.rev : 0;
  if (rev === 0) {
    born = crypto.randomUUID();
    done = await env.DB.prepare("INSERT INTO progress (pupil_id, rev, born, data, updated_at) VALUES (?, 1, ?, ?, ?) ON CONFLICT DO NOTHING")
      .bind(p.id, born, text, at).run();
  } else {
    done = await env.DB.prepare("UPDATE progress SET rev = rev + 1, data = ?, updated_at = ? WHERE pupil_id = ? AND rev = ? AND born = ?")
      .bind(text, at, p.id, rev, born).run();
  }
  const openTracks = !!p.cls.open_tracks;
  if (done.meta.changes) return json({ ok: true, rev: rev + 1, born, savedAt: at, openTracks });
  return json({ error: "Newer work was saved somewhere else.", ...(await savedWork(env, p.id)), openTracks }, 409);
}

// ---------- teacher ----------

// The password is a Worker secret, sent in a header.
async function teacherCheck(request, env) {
  if (!env.TEACHER_PASSWORD) return json({ error: "No teacher password is set on the server yet." }, 503);
  const enc = new TextEncoder();
  let given = request.headers.get("x-teacher-password") || "";
  try {
    given = decodeURIComponent(given); // a header cannot carry é or £ as typed
  } catch {}
  const [a, b] = await Promise.all([given, env.TEACHER_PASSWORD].map((s) => crypto.subtle.digest("SHA-256", enc.encode(s))));
  if (crypto.subtle.timingSafeEqual(a, b)) return null;
  await new Promise((r) => setTimeout(r, 800));
  return json({ error: "That teacher password is not right." }, 401);
}
const pupilExists = async (env, id) => Number.isInteger(id) && !!(await env.DB.prepare("SELECT 1 FROM pupils WHERE id = ?").bind(id).first());

async function classWork(env, id) {
  const [cls, pupils, work, marks, notes] = await env.DB.batch([
    env.DB.prepare("SELECT id, name, code, open_tracks FROM classes WHERE id = ?").bind(id),
    env.DB.prepare("SELECT id, name, nickname FROM pupils WHERE class_id = ? ORDER BY name").bind(id),
    ...["progress", "marks", "notes"].map((t) =>
      env.DB.prepare(`SELECT t.* FROM ${t} t JOIN pupils p ON p.id = t.pupil_id WHERE p.class_id = ?`).bind(id)
    ),
  ]);
  const c = cls.results[0];
  if (!c) return json({ error: "That class is not there any more." }, 404);
  return json({
    class: { id: c.id, name: c.name, code: c.code, openTracks: !!c.open_tracks },
    pupils: pupils.results.map((p) => {
      const w = work.results.find((r) => r.pupil_id === p.id);
      const data = w ? JSON.parse(w.data) : null;
      if (data) delete data.inProgress; // half-typed lines are no use to a teacher
      return {
        ...p,
        savedAt: w ? w.updated_at : null,
        data,
        marks: Object.fromEntries(marks.results.filter((m) => m.pupil_id === p.id).map((m) => [m.ref, m.mark])),
        note: notes.results.find((n) => n.pupil_id === p.id)?.note || "",
      };
    }),
  });
}

// Adds or changes one class. Names already there keep their work. Taking off a
// name that has saved work needs confirmRemove, because the work goes with it.
async function saveClass(request, env) {
  const body = (await readJSON(request)) || {};
  const id = Number.isInteger(body.id) ? body.id : null;
  const name = tidy(body.name);
  const code = tidy(body.code);
  if (!CLASS_NAME.test(name)) return json({ error: "Class name: letters, numbers and spaces, up to 20." }, 400);
  if (!CODE.test(code)) return json({ error: "The code must be one word of 3 to 20 letters or numbers." }, 400);
  const want = (Array.isArray(body.pupils) ? body.pupils : []).map(asPupil).filter((p) => p.name);
  if (want.length > MAX_PUPILS) return json({ error: `Up to ${MAX_PUPILS} names in a class.` }, 400);
  const seen = new Set();
  for (const p of want) {
    if (!NAME.test(p.name) || (p.nickname && !NAME.test(p.nickname))) return json({ error: `“${p.name}” should be a first name: letters only, up to 30.` }, 400);
    if (seen.has(p.name.toLowerCase())) return json({ error: `“${p.name}” is there twice. Add a last-name initial.` }, 400);
    seen.add(p.name.toLowerCase());
  }
  const { results: all } = await env.DB.prepare("SELECT id, name FROM classes").all();
  if (id && !all.some((c) => c.id === id)) return json({ error: "That class is not there any more." }, 404);
  if (!id && all.length >= MAX_CLASSES) return json({ error: `Up to ${MAX_CLASSES} classes.` }, 400);
  if (all.some((c) => c.id !== id && c.name.toLowerCase() === name.toLowerCase())) return json({ error: `There is already a class called ${name}.` }, 400);

  let classId = id;
  let have = [];
  if (id) {
    have = (await env.DB.prepare(
      "SELECT p.id, p.name, g.pupil_id IS NOT NULL AS worked FROM pupils p LEFT JOIN progress g ON g.pupil_id = p.id WHERE p.class_id = ?"
    ).bind(id).all()).results;
  }
  const gone = have.filter((h) => !seen.has(h.name.toLowerCase()));
  const losing = gone.filter((g) => g.worked).map((g) => g.name);
  if (losing.length && !body.confirmRemove) return json({ error: `Taking off ${losing.join(", ")} also deletes their saved work.`, losing }, 409);

  if (id) await env.DB.prepare("UPDATE classes SET name = ?, code = ?, open_tracks = ? WHERE id = ?").bind(name, code, body.openTracks ? 1 : 0, id).run();
  else classId = (await env.DB.prepare("INSERT INTO classes (name, code, open_tracks) VALUES (?, ?, ?)").bind(name, code, body.openTracks ? 1 : 0).run()).meta.last_row_id;

  const steps = gone.flatMap((g) => [
    ...["progress", "marks", "notes"].map((t) => env.DB.prepare(`DELETE FROM ${t} WHERE pupil_id = ?`).bind(g.id)),
    env.DB.prepare("DELETE FROM pupils WHERE id = ?").bind(g.id),
  ]);
  for (const p of want) {
    const h = have.find((x) => x.name.toLowerCase() === p.name.toLowerCase());
    steps.push(
      h
        ? env.DB.prepare("UPDATE pupils SET name = ?, nickname = ? WHERE id = ?").bind(p.name, p.nickname, h.id)
        : env.DB.prepare("INSERT INTO pupils (class_id, name, nickname) VALUES (?, ?, ?)").bind(classId, p.name, p.nickname)
    );
  }
  if (steps.length) await env.DB.batch(steps);
  return json({ ok: true, id: classId });
}

// ---------- small things ----------

async function readJSON(request, max = MAX_BODY) {
  const text = await request.text();
  if (new TextEncoder().encode(text).length > max) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
const now = () => new Date().toISOString();
const idOf = (url) => Number(url.searchParams.get("id")) || 0;
const tidy = (v) => String(v ?? "").trim().replace(/\s+/g, " ");
// { name, nickname }, or the text "Charlotte (Lottie)"
function asPupil(p) {
  if (p && typeof p === "object") return { name: tidy(p.name), nickname: tidy(p.nickname) };
  const m = /^(.*?)\s*\(([^()]*)\)\s*$/.exec(tidy(p));
  return m ? { name: tidy(m[1]), nickname: tidy(m[2]) } : { name: tidy(p), nickname: "" };
}
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
