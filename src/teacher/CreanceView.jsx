import React, { useEffect, useRef, useState } from "react";
import { CREANCE, CRITERIA, MARKS } from "../state/assess.js";
import { saveFile } from "./ClassView.jsx";
import { criteriaCsv, isTest, marksCsv, rowOf } from "./rows.js";

const today = () => new Date().toISOString().slice(0, 10);

/* Creance keeps its data on the teacher's own device and has no server to send
   marks to. So LoopLab hands it the same sheet either way: as a file the teacher
   uploads, or straight into Creance opened on this page, where the sheet crosses
   inside the browser and never goes over the network. Creance reads both with
   the same importer and shows the same "this is what will be added" step.

   Opened here, Creance is the same Creance, with the same data, as
   creance.heutalab.com opened in this browser. Creance installed on an iPad's
   Home Screen keeps its own data, apart from Safari, so there the files are the
   way in. Creance's side is src/pageHandoff.js in the Creance repo. */
const CREANCE_URL = import.meta.env.VITE_CREANCE_URL || "https://creance.heutalab.com/";
const CREANCE_ORIGIN = new URL(CREANCE_URL).origin;
const BOM = "﻿"; // the downloaded files start with one, so the handed sheet does too

export function CreanceView({ api, classes, onSetUp }) {
  const real = classes.filter((c) => !isTest(c.name) && c.pupils.length);
  const [notStarted, setNotStarted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState("");

  /* Every real class's marks, worked out once for both routes. */
  const buildMarks = async () => {
    const all = [];
    for (const c of real) all.push({ name: c.name, rows: (await api.work(c.id)).pupils.map(rowOf) });
    const csv = marksCsv(all, { notStarted });
    const marks = csv.trim().split("\r\n").length - 1;
    const pupils = all.reduce((n, c) => n + c.rows.filter((r) => notStarted || CRITERIA.some((x) => r.final[x.ref] > 0)).length, 0);
    return { csv, marks, pupils };
  };
  const counted = ({ marks, pupils }) =>
    `${marks} marks for ${pupils} pupil${pupils === 1 ? "" : "s"} in ${real.length} class${real.length === 1 ? "" : "es"}`;
  const NOBODY = "Nobody in these classes has started yet, so there are no marks to send.";

  const download = async () => {
    setBusy(true);
    setSaid("");
    try {
      const built = await buildMarks();
      if (!built.marks) setSaid(NOBODY);
      else {
        saveFile(`looplab-marks-${today()}.csv`, built.csv);
        setSaid(`Saved ${counted(built)}.`);
      }
    } catch (e) {
      setSaid(e.message);
    }
    setBusy(false);
  };

  /* ---- Creance on this page ---- */
  const frame = useRef(null);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [sending, setSending] = useState(false);
  const [heard, setHeard] = useState("");

  useEffect(() => {
    if (!open) return undefined;
    const onMessage = (e) => {
      if (e.origin !== CREANCE_ORIGIN || e.source !== frame.current?.contentWindow) return;
      const m = e.data;
      if (!m || m.v !== 1) return;
      if (m.type === "creance:ready") {
        setReady(true);
        setHeard((h) => h || "Creance is open. If it asks for its PIN, unlock it first.");
      } else if (m.type === "creance:received") {
        setHeard(
          m.kind === "marks"
            ? "Sent. Creance is showing what it will add: check it, choose the term if it asks, and press Apply."
            : "Sent. Creance is showing what it will add: check it and press Apply."
        );
      } else if (m.type === "creance:busy") {
        setHeard("Creance is still showing the last thing you sent. Finish or cancel it there first.");
      } else if (m.type === "creance:done" && typeof m.text === "string") {
        setHeard(`Creance says: ${m.text.slice(0, 300)}`);
      }
    };
    window.addEventListener("message", onMessage);
    const late = setTimeout(() => setHeard((h) => h || "Creance has not answered. If the space below stays blank, use the files further down instead."), 15000);
    return () => {
      window.removeEventListener("message", onMessage);
      clearTimeout(late);
    };
  }, [open]);

  const toggle = () => {
    setOpen((o) => !o);
    setReady(false);
    setHeard("");
  };

  const send = (kind, csv) =>
    frame.current?.contentWindow?.postMessage({ type: "creance:send", v: 1, from: "LoopLab", kind, csv: BOM + csv }, CREANCE_ORIGIN);

  const sendMarks = async () => {
    setSending(true);
    setHeard("");
    try {
      const built = await buildMarks();
      if (!built.marks) setHeard(NOBODY);
      else {
        send("marks", built.csv);
        setHeard(`Sending ${counted(built)}…`);
      }
    } catch (e) {
      setHeard(e.message);
    }
    setSending(false);
  };

  return (
    <>
      <div className="t-head">
        <div>
          <h2>Send marks to Creance</h2>
          <p>Open Creance on this page and send the criteria and marks straight in, or use files, the way the Year 4 game maker does. Either way Creance shows you what it will add before anything changes.</p>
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
        <h3>2. Send straight into Creance, on this page</h3>
        <p className="t-text">
          This is the same Creance, with the same classes and marks, as opening Creance in this browser on this computer. The marks go from this page into Creance inside your browser, not over the internet.
        </p>
        <p className="t-quiet">
          If you use Creance as an app on an iPad's Home Screen, that app keeps its own data, which this page cannot reach. On that iPad, use the files below.
        </p>
        <div className="t-actions">
          <button className={open ? "" : "t-main"} onClick={toggle}>
            {open ? "Close Creance" : "Open Creance here"}
          </button>
          {open && (
            <>
              <button disabled={!ready} onClick={() => { setHeard(""); send("criteria", criteriaCsv()); }}>
                Send the success criteria
              </button>
              <button className="t-main" disabled={!ready || sending || !real.length} onClick={sendMarks}>
                {sending ? "Working out the marks…" : "Send the marks"}
              </button>
            </>
          )}
        </div>
        {open && (
          <>
            <label className="t-check">
              <input type="checkbox" checked={notStarted} onChange={(e) => setNotStarted(e.target.checked)} />
              Include “{MARKS[0]}” for pupils and criteria with no work yet
            </label>
            <p role="status" className="t-quiet">
              {heard || (!ready ? "Opening Creance…" : real.length ? "" : "There are no real classes yet, only test ones, so there are no marks to send.")}
            </p>
            <iframe ref={frame} src={CREANCE_URL} title="Creance" className="t-creance" />
          </>
        )}
      </section>

      <section>
        <h3>3. Or with files: add the success criteria, once</h3>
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
        <h3>4. Or with files: send the marks, as often as you like</h3>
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
