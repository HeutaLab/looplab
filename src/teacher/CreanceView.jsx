import React, { useEffect, useRef, useState } from "react";
import { CREANCE, CRITERIA, MARKS } from "../state/assess.js";
import { saveFile } from "./ClassView.jsx";
import { criteriaCsv, isTest, marksCsv, rowOf } from "./rows.js";

const today = () => new Date().toISOString().slice(0, 10);

/* Creance keeps its data on the teacher's own device and has no server to send
   marks to. So LoopLab hands it the same sheet either way: as a file the teacher
   uploads, or straight into Creance opened from this page, where the sheet
   crosses inside the browser and never goes over the network. Creance reads both
   with the same importer and shows the same "this is what will be added" step.

   Creance opens in a frame here or in its own tab. In its own tab it always has
   the data creance.heutalab.com has in this browser. In a frame it does in Chrome
   and Edge, but Safari, and every browser on an iPad, gives a framed Creance an
   empty store of its own (checked in WebKit, 22 Dec 2026), so there only the tab
   is offered. Creance installed on an iPad's Home Screen keeps its own data that
   no page can reach: there the files are the way in. Creance's side is
   src/pageHandoff.js in the Creance repo. */
const CREANCE_URL = import.meta.env.VITE_CREANCE_URL || "https://creance.heutalab.com/";
const CREANCE_ORIGIN = new URL(CREANCE_URL).origin;
const FRAME_IS_EMPTY = /AppleWebKit\//.test(navigator.userAgent) && !/Chrome\//.test(navigator.userAgent);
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
  const tab = useRef(null);
  const [open, setOpen] = useState(""); // "frame", "tab", or "" when Creance is not open from here
  const creance = () => (open === "frame" ? frame.current?.contentWindow : tab.current);
  const [ready, setReady] = useState(false);
  const [sending, setSending] = useState(false);
  const [heard, setHeard] = useState("");

  useEffect(() => {
    if (!open) return undefined;
    const onMessage = (e) => {
      const from = open === "frame" ? frame.current?.contentWindow : tab.current;
      if (e.origin !== CREANCE_ORIGIN || !from || e.source !== from) return;
      const m = e.data;
      if (!m || m.v !== 1) return;
      if (m.type === "creance:ready") {
        setReady(true);
        setHeard((h) => h || "Creance is open. If it asks for its PIN, unlock it first.");
      } else if (m.type === "creance:received") {
        setHeard(
          `Sent. ${open === "tab" ? "Go to the Creance tab: it" : "Creance"} is showing what it will add. Check it${m.kind === "marks" ? ", choose the term if it asks," : ""} and press Apply.`
        );
      } else if (m.type === "creance:busy") {
        setHeard("Creance is still showing the last thing you sent. Finish or cancel it there first.");
      } else if (m.type === "creance:done" && typeof m.text === "string") {
        setHeard(`Creance says: ${m.text.slice(0, 300)}`);
      }
    };
    window.addEventListener("message", onMessage);
    const late = setTimeout(() => setHeard((h) => h || "Creance has not answered. If it says a new version is ready, press Reload now there. If nothing happens, use the files further down instead."), 15000);
    return () => {
      window.removeEventListener("message", onMessage);
      clearTimeout(late);
    };
  }, [open]);

  const show = (how) => {
    setOpen(how);
    setReady(false);
    setHeard("");
  };

  const openTab = () => {
    if (open === "tab" && tab.current && !tab.current.closed) return tab.current.focus();
    tab.current = window.open(CREANCE_URL, "creance-from-looplab");
    show(tab.current ? "tab" : "");
    if (!tab.current) setHeard("The browser stopped the new tab. Allow pop-ups for this page, then press the button again.");
  };

  const send = (kind, csv) => {
    if (open === "tab" && tab.current?.closed) {
      show("");
      setHeard("The Creance tab has been closed. Open it again, then send.");
      return false;
    }
    creance()?.postMessage({ type: "creance:send", v: 1, from: "LoopLab", kind, csv: BOM + csv }, CREANCE_ORIGIN);
    return true;
  };

  const sendMarks = async () => {
    setSending(true);
    setHeard("");
    try {
      const built = await buildMarks();
      if (!built.marks) setHeard(NOBODY);
      else {
        if (send("marks", built.csv)) setHeard(`Sending ${counted(built)}…`);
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
          <p>Open Creance from this page and send the criteria and marks straight in, or use files, the way the Year 4 game maker does. Either way Creance shows you what it will add before anything changes.</p>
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
        <h3>2. Send straight into Creance</h3>
        <p className="t-text">
          This opens creance.heutalab.com with the classes and marks it already has in this browser. The marks go from this page into Creance inside your browser, not over the internet.
        </p>
        <p className="t-quiet">
          Creance as an app on an iPad's Home Screen, or at trycreance.app, keeps its own data, which this page cannot reach. For those, use the files below.
        </p>
        <div className="t-actions">
          {!FRAME_IS_EMPTY && (
            <button className={open ? "" : "t-main"} onClick={() => show(open === "frame" ? "" : "frame")}>
              {open === "frame" ? "Close Creance" : "Open Creance here"}
            </button>
          )}
          <button className={FRAME_IS_EMPTY && !open ? "t-main" : ""} onClick={openTab}>
            {open === "tab" ? "Go to the Creance tab" : "Open Creance in its own tab"}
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
        {!open && heard && <p role="status" className="t-quiet">{heard}</p>}
        {open && (
          <>
            <label className="t-check">
              <input type="checkbox" checked={notStarted} onChange={(e) => setNotStarted(e.target.checked)} />
              Include “{MARKS[0]}” for pupils and criteria with no work yet
            </label>
            <p role="status" className="t-quiet">
              {heard || (!ready ? "Opening Creance…" : real.length ? "" : "There are no real classes yet, only test ones, so there are no marks to send.")}
            </p>
            {open === "frame" && <iframe ref={frame} src={CREANCE_URL} title="Creance" className="t-creance" />}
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
