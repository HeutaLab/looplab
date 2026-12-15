import React, { useState } from "react";
import { LEVELS } from "../data/levels.js";
import { TRACKS } from "../data/tracks.js";
import { CRITERIA, MARKS } from "../state/assess.js";
import { CERTS, MAX, STEPS } from "../state/score.js";
import { dataCsv, day, isTest, marksCsv, mins } from "./rows.js";

export function saveFile(name, text) {
  const url = URL.createObjectURL(new Blob(["﻿", text], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function MarkSelect({ row, c, onMark }) {
  const own = row.marks[c.ref];
  return (
    <select
      aria-label={`${row.name}: ${c.text}. ${own === undefined ? "Suggested mark" : "Your mark"}`}
      className={`t-mark m${row.final[c.ref]} ${own === undefined ? "auto" : "set"}`}
      value={own ?? "auto"}
      onChange={(e) => onMark(row.id, c.ref, e.target.value === "auto" ? null : Number(e.target.value))}
    >
      <option value="auto">{own === undefined ? "" : "Use suggested: "}{MARKS[row.suggested[c.ref]]}</option>
      <optgroup label="Set your own mark">
        {MARKS.map((m, i) => (
          <option key={m} value={i}>
            {m}
          </option>
        ))}
      </optgroup>
    </select>
  );
}

export function ClassView({ cls, rows, at, onRefresh, onPupil, onMark }) {
  const [tab, setTab] = useState("progress");
  const [copied, setCopied] = useState(null);
  const link = `${window.location.origin}/?class=${encodeURIComponent(cls.name)}`;
  const stages = [...LEVELS.map((lv, i) => `${i + 1}. ${lv.title}`), "The Club", "Own Tracks", "Finished"];
  const started = rows.filter((r) => r.nowOn !== "Not started").length;
  const date = new Date().toISOString().slice(0, 10);
  const slug = cls.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  return (
    <>
      <div className="t-head">
        <div>
          <h2>{cls.name}</h2>
          <p>
            Code word <strong>{cls.code}</strong> · {started} of {rows.length} started
            {cls.openTracks && " · Own Tracks open to all"}
          </p>
        </div>
        <div className="t-actions">
          <button
            className="t-main"
            onClick={() =>
              navigator.clipboard.writeText(link).then(
                () => setCopied("yes"),
                () => setCopied("no")
              )
            }
          >
            {copied === "yes" ? "Link copied" : "Copy class link"}
          </button>
          <button onClick={onRefresh}>Refresh</button>
        </div>
      </div>
      {copied && <p className="t-quiet">{link}</p>}

      {rows.length > 0 && (
        <dl className="t-where" aria-label="Where the class is">
          {stages.map((s) => {
            const n = rows.filter((r) => r.nowOn === s).length;
            return (
              <div key={s} className={n ? "" : "none"}>
                <dt>{s}</dt>
                <dd>{n}</dd>
              </div>
            );
          })}
        </dl>
      )}

      <div className="t-tabs" role="tablist" aria-label="Class tables">
        {[["progress", "Progress"], ["marks", "Assessment"]].map(([id, word]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}>
            {word}
          </button>
        ))}
        <span className="t-quiet">Updated {new Date(at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</span>
      </div>

      {rows.length === 0 ? (
        <p>No names yet. Add them in Set up classes.</p>
      ) : tab === "progress" ? (
        <div className="t-scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Now on</th>
                <th scope="col">Studio stars</th>
                <th scope="col">Club medals</th>
                <th scope="col">Own Tracks</th>
                <th scope="col" className="n">Score</th>
                <th scope="col" className="n">Certificates</th>
                <th scope="col" className="n">Minutes</th>
                <th scope="col" className="n">Last saved</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <th scope="row">
                    <button onClick={() => onPupil(r.id)}>
                      {r.name}
                      {r.nickname && ` (${r.nickname})`}
                    </button>
                  </th>
                  <td>{r.nowOn}</td>
                  <td>
                    <span role="img" aria-label={LEVELS.map((lv, i) => `${lv.title} ${r.work.stars[i]} of 3`).join(", ")} className="t-cells">
                      {r.work.stars.map((n, i) => (
                        <i key={i} className={`s${n}`} title={`${LEVELS[i].title}: ${n} of 3 stars`}>
                          {n || ""}
                        </i>
                      ))}
                    </span>
                  </td>
                  <td>
                    <span role="img" aria-label={`${r.medals} of ${TRACKS.length} records`} className="t-cells">
                      {TRACKS.map((t) => (
                        <i key={t.id} className={`slim ${r.work.records[t.id] || ""}`} title={`${t.title}: ${r.work.records[t.id] || "no medal yet"}`} />
                      ))}
                    </span>
                  </td>
                  <td>
                    <span role="img" aria-label={STEPS.filter((s) => r.steps[s.id]).map((s) => s.label).join(", ") || "nothing yet"} className="t-cells">
                      {STEPS.map((s) => (
                        <i key={s.id} className={`slim ${r.steps[s.id] ? "done" : ""}`} title={`${s.label}: ${r.steps[s.id] ? "done" : "not yet"}`} />
                      ))}
                    </span>
                  </td>
                  <td className="n"><strong>{r.score.total}</strong></td>
                  <td className="n">{r.certs}</td>
                  <td className="n">{mins(r.secs)}</td>
                  <td className="n">{day(r.savedAt) || "–"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="t-quiet">
            Score is out of {MAX.total}. There are {CERTS.length} certificates. Press a name for everything that pupil has done.
          </p>
        </div>
      ) : (
        <div className="t-scroll">
          <table className="t-marks">
            <thead>
              <tr>
                <th scope="col">Name</th>
                {CRITERIA.map((c) => (
                  <th scope="col" key={c.ref} title={c.text}>
                    {c.short}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <th scope="row">
                    <button onClick={() => onPupil(r.id)}>{r.name}</button>
                  </th>
                  {CRITERIA.map((c) => (
                    <td key={c.ref}>
                      <MarkSelect row={r} c={c} onMark={onMark} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="t-quiet">
            Marks are suggested from the work: Developing once a level is started, Secure when it is finished, Mastered when the pupil then uses it in their own track. Choose a mark to
            set your own. Yours are outlined.
          </p>
        </div>
      )}

      {rows.length > 0 && (
        <div className="t-actions">
          <button onClick={() => saveFile(`looplab-${slug}-all-data-${date}.csv`, dataCsv(cls.name, rows))}>Download all data</button>
          {!isTest(cls.name) && <button onClick={() => saveFile(`looplab-${slug}-marks-${date}.csv`, marksCsv([{ name: cls.name, rows }]))}>Download this class for Creance</button>}
        </div>
      )}
    </>
  );
}
