import React, { useState } from "react";
import { CREANCE, CRITERIA, MARKS } from "../state/assess.js";
import { saveFile } from "./ClassView.jsx";
import { criteriaCsv, isTest, marksCsv, rowOf } from "./rows.js";

const today = () => new Date().toISOString().slice(0, 10);

/* LoopLab into Creance, the way the Year 4 site does it. Creance keeps its data
   on the teacher's own device and has no server to send marks to, so they cross
   as a file. */
export function CreanceView({ api, classes, onSetUp }) {
  const real = classes.filter((c) => !isTest(c.name) && c.pupils.length);
  const [notStarted, setNotStarted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState("");

  const download = async () => {
    setBusy(true);
    setSaid("");
    try {
      const all = [];
      for (const c of real) all.push({ name: c.name, rows: (await api.work(c.id)).pupils.map(rowOf) });
      const csv = marksCsv(all, { notStarted });
      const marks = csv.trim().split("\r\n").length - 1;
      const pupils = all.reduce((n, c) => n + c.rows.filter((r) => notStarted || CRITERIA.some((x) => r.final[x.ref] > 0)).length, 0);
      if (!marks) setSaid("Nobody in these classes has started yet, so there are no marks to send.");
      else {
        saveFile(`looplab-marks-${today()}.csv`, csv);
        setSaid(`Saved ${marks} marks for ${pupils} pupil${pupils === 1 ? "" : "s"} in ${real.length} class${real.length === 1 ? "" : "es"}.`);
      }
    } catch (e) {
      setSaid(e.message);
    }
    setBusy(false);
  };

  return (
    <>
      <div className="t-head">
        <div>
          <h2>Send marks to Creance</h2>
          <p>This works the same way as the Year 4 game maker: one file to add the success criteria, then a marks file whenever you want to update.</p>
        </div>
      </div>

      <section>
        <h3>1. Use Creance's class lists</h3>
        <p className="t-text">
          Creance matches a mark by class and first name, so both must be spelled the same in LoopLab. Filling the classes from Creance makes sure they are.
        </p>
        <div className="t-actions">
          <button onClick={onSetUp}>Set up classes</button>
        </div>
      </section>

      <section>
        <h3>2. Add the success criteria, once</h3>
        <ol className="t-text">
          <li>Download the criteria file.</li>
          <li>In Creance, open Setup, then Prefer a spreadsheet?, then Upload it back, and choose the file.</li>
          <li>
            Check what it will add, {CRITERIA.length} success criteria in a topic called {CREANCE.topic} under {CREANCE.subject}, and confirm.
          </li>
        </ol>
        <div className="t-actions">
          <button onClick={() => saveFile("Creance - LoopLab criteria.csv", criteriaCsv())}>Download the criteria file</button>
        </div>
        <div className="t-scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">Success criterion in Creance</th>
                <th scope="col">Ref</th>
              </tr>
            </thead>
            <tbody>
              {CRITERIA.map((c) => (
                <tr key={c.ref}>
                  <td>{c.name}</td>
                  <td>{c.ref}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="t-quiet">You can reword these in Creance. The Ref is how it recognises them, so leave that as it is.</p>
      </section>

      <section>
        <h3>3. Send the marks, as often as you like</h3>
        <ol className="t-text">
          <li>Look over the marks in each class's Assessment tab. A mark you set there is sent in place of the suggested one.</li>
          <li>Download the marks file. It holds every class except test ones.</li>
          <li>In Creance, open Setup, then Prefer a spreadsheet?, then Upload marks, and choose the file. It asks which term they are for.</li>
          <li>Check the list of what will be added. Creance never replaces a mark you already gave unless you tick to allow it.</li>
        </ol>
        <label className="t-check">
          <input type="checkbox" checked={notStarted} onChange={(e) => setNotStarted(e.target.checked)} />
          Include “{MARKS[0]}” for pupils and criteria with no work yet
        </label>
        <div className="t-actions">
          <button className="t-main" disabled={busy || !real.length} onClick={download}>
            {busy ? "Making the file…" : "Download the marks file"}
          </button>
          <span role="status">{said || (real.length ? "" : "There are no real classes yet, only test ones.")}</span>
        </div>
      </section>
    </>
  );
}
