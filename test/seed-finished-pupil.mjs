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
   name, so it stays out of the marks file for Creance.

   Their work is made by src/teacher/demo.js, which the teacher pages also use
   for "Try it as a pupil" (class "Test pupils", with Alex as well). */
import fs from "node:fs";
import { DEMO_PUPILS, resetDemo } from "../src/teacher/demo.js";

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
  if (!r.ok) throw new Error(`${method} ${path}: ${r.status} ${data.error}`);
  return data;
}
const api = {
  classes: () => call("GET", "teacher/classes", undefined, true),
  saveClass: (c) => call("PUT", "teacher/class", c, true),
  clearWork: (id) => call("DELETE", `teacher/work?id=${id}`, undefined, true),
};
const save = (s, copy) => call("PUT", "progress", { class: s.cls, code: s.code, name: s.name, ...copy });

const { classes } = await api.classes();
await resetDemo({ api, save, classes, code: CODE, name: CLASS, pupils: DEMO_PUPILS.filter((p) => p.name !== "Alex") });
console.log(`${CLASS}: Sam (Studio and Club done, Own Tracks not started) and Noor (everything done).`);
