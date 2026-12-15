/* The only file in LoopLab that talks to a server, and it only ever talks to
   LoopLab's own /api. Nothing here runs for a player without a class: every
   call is made from the sign-in screen, from a signed-in pupil's saves, or
   from the teacher pages. test/privacy.test.js checks the first half. */

export class ClassError extends Error {
  constructor(message, status, body) {
    super(message);
    this.status = status; // 0 means no answer: offline, or the site is blocked
    this.body = body || {};
  }
}

async function call(method, path, body, headers = {}, extra = {}) {
  let res;
  try {
    res = await fetch(`/api/${path}`, {
      method,
      headers: { ...(body === undefined ? {} : { "content-type": "application/json" }), ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
      ...extra,
    });
  } catch (e) {
    throw new ClassError("No internet just now.", 0);
  }
  let data = null;
  try {
    data = await res.json();
  } catch (e) {
    throw new ClassError("The class server did not answer.", 0);
  }
  if (!res.ok) throw new ClassError(data.error || "That did not work.", res.status, data);
  return data;
}

const who = (s) => ({ class: s.cls, code: s.code, name: s.name });

export const classroom = {
  classes: () => call("GET", "classes"),
  join: (cls, code) => call("POST", "join", { class: cls, code }),
  load: (session) => call("POST", "progress/get", who(session)),
  /* A page being closed may still finish one small save. */
  save: (session, copy, closing = false) => call("PUT", "progress", { ...who(session), ...copy }, {}, closing ? { keepalive: true } : {}),
};

export const teacherApi = (password) => {
  const go = (method, path, body) => call(method, `teacher/${path}`, body, { "x-teacher-password": encodeURIComponent(password) });
  return {
    classes: () => go("GET", "classes"),
    work: (id) => go("GET", `class?id=${id}`),
    saveClass: (c) => go("PUT", "class", c),
    removeClass: (id) => go("DELETE", `class?id=${id}`),
    savePupil: (p) => go("PUT", "pupil", p),
    mark: (id, ref, mark) => go("PUT", "mark", { id, ref, mark }),
    note: (id, note) => go("PUT", "note", { id, note }),
    clearWork: (id) => go("DELETE", `work?id=${id}`),
  };
};
