import React, { useState } from "react";
import { LEVELS } from "../data/levels.js";
import { TRACKS } from "../data/tracks.js";
import { readTrack } from "../engine/readTrack.js";
import { CRITERIA } from "../state/assess.js";
import { CERTS, MAX, remixChange } from "../state/score.js";
import { liveTracks } from "../state/work.js";
import { FeedbackView } from "../tracks/FeedbackView.jsx";
import { MarkSelect } from "./ClassView.jsx";
import { day, mins } from "./rows.js";

const DECISION = { keep: "Used the idea", adapt: "Changed the idea", refuse: "Said no to the idea" };

export function PupilView({ api, row, cls, onMark, onBack, reload }) {
  const w = row.work;
  const tracks = liveTracks(w.tracks);
  const [name, setName] = useState(row.name);
  const [nickname, setNickname] = useState(row.nickname || "");
  const [note, setNote] = useState(row.note);
  const [said, setSaid] = useState({});
  const [confirm, setConfirm] = useState(false);
  const run = (key, job, good) => async () => {
    try {
      await job();
      setSaid({ [key]: good });
      await reload();
    } catch (e) {
      setSaid({ [key]: e.message });
    }
  };

  const line = (key, title, got) => {
    const l = w.log[key] || {};
    return (
      <tr key={key}>
        <th scope="row">{title}</th>
        <td>{got}</td>
        <td className="n">{mins(l.secs) || "–"}</td>
        <td className="n">{l.tries || "–"}</td>
        <td className="n">{l.wrong || "–"}</td>
        <td className="n">{day(l.first) || "–"}</td>
        <td className="n">{day(l.last) || "–"}</td>
      </tr>
    );
  };
  const head = (what, got) => (
    <thead>
      <tr>
        <th scope="col">{what}</th>
        <th scope="col">{got}</th>
        <th scope="col" className="n">Minutes</th>
        <th scope="col" className="n">Tries</th>
        <th scope="col" className="n">Wrong</th>
        <th scope="col" className="n">First</th>
        <th scope="col" className="n">Last</th>
      </tr>
    </thead>
  );

  return (
    <>
      <div className="t-head">
        <div>
          <button className="t-back" onClick={onBack}>
            ← {cls.name}
          </button>
          <h2>{row.name}</h2>
          <p>
            <strong>{row.score.total}</strong> of {MAX.total} points · {row.certs} of {CERTS.length} certificates · {mins(row.secs)} minutes over {Object.keys(w.days).length} day
            {Object.keys(w.days).length === 1 ? "" : "s"} · now on {row.nowOn}
          </p>
          {w.log.code && (
            <p className="t-warn">
              Some stars came from a progress code typed in on {day(w.log.code.last)}. That is normal for work done before joining the class, but a code can also be a friend's.
            </p>
          )}
        </div>
      </div>

      <section>
        <h3>Assessment</h3>
        <div className="t-criteria">
          {CRITERIA.map((c) => (
            <div key={c.ref}>
              <span>{c.text}</span>
              <MarkSelect row={row} c={c} onMark={onMark} />
            </div>
          ))}
        </div>
        <label htmlFor="t-note">Private note (pupils never see this)</label>
        <textarea id="t-note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} maxLength={2000} />
        <div className="t-actions">
          <button onClick={run("note", () => api.note(row.id, note), "Note saved.")} disabled={note === row.note}>
            Save note
          </button>
          <span role="status">{said.note}</span>
        </div>
      </section>

      <section>
        <h3>Own Tracks</h3>
        {tracks.length === 0 && <p className="t-quiet">No tracks yet.</p>}
        {tracks.map((t) => {
          const r = readTrack(t.code);
          const from = t.from && (TRACKS.find((x) => `club:${x.id}` === t.from)?.title || "their own track");
          return (
            <details key={t.id} className="t-track">
              <summary>
                <strong>{t.name || "Untitled track"}</strong>
                <span>
                  {from ? `Remix of ${from}, ${remixChange(t).added} lines changed` : "Their own"} · {r.lines} lines ·{" "}
                  {r.ready ? "reads as a complete track" : r.problems.length ? `${r.problems.length} thing${r.problems.length === 1 ? "" : "s"} to fix` : "not finished"} · {day(t.at)}
                </span>
              </summary>
              {t.code && <pre tabIndex={0}>{t.code}</pre>}
              {t.code && (
                <div className="t-actions">
                  <button onClick={() => navigator.clipboard.writeText(t.code).then(() => setSaid({ [t.id]: "Copied. Paste it into Sonic Pi to hear it." }), () => setSaid({ [t.id]: "Select the code above and copy it." }))}>
                    Copy code
                  </button>
                  <a href="https://sonic-pi.net/code.html" target="_blank" rel="noreferrer">
                    Open Sonic Pi
                  </a>
                  <span role="status">{said[t.id]}</span>
                </div>
              )}
              {t.feedback && <FeedbackView text={t.feedback} forTeacher />}
              {t.decision && (
                <p>
                  <strong>{DECISION[t.decision]}.</strong> {t.why || "No reason given."}
                </p>
              )}
            </details>
          );
        })}
      </section>

      <section>
        <h3>Studio</h3>
        <div className="t-scroll">
          <table>
            {head("Level", "Stars")}
            <tbody>{LEVELS.map((lv, i) => line(`level:${lv.id}`, `${i + 1}. ${lv.title}`, `${w.stars[i]} of 3`))}</tbody>
          </table>
        </div>
      </section>
      <section>
        <h3>The Club</h3>
        <div className="t-scroll">
          <table>
            {head("Record", "Medal")}
            <tbody>{TRACKS.map((t) => line(`club:${t.id}`, t.title, w.records[t.id] || "–"))}</tbody>
          </table>
        </div>
      </section>

      <section>
        <h3>Name and saved work</h3>
        <div className="t-fields">
          <label>
            First name
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={30} />
          </label>
          <label>
            Nickname (optional)
            <input value={nickname} onChange={(e) => setNickname(e.target.value)} maxLength={30} />
          </label>
        </div>
        <div className="t-actions">
          <button onClick={run("name", () => api.savePupil({ id: row.id, name, nickname }), "Name saved. They sign in again with the new one.")} disabled={name === row.name && nickname === (row.nickname || "")}>
            Save name
          </button>
          {!confirm ? (
            <button onClick={() => setConfirm(true)} disabled={!row.savedAt}>
              Clear all work
            </button>
          ) : (
            <>
              <span>Delete everything {row.name} has done? This cannot be undone.</span>
              <button
                className="t-danger"
                onClick={async () => {
                  await run("name", () => api.clearWork(row.id), "Cleared.")();
                  setConfirm(false);
                }}
              >
                Delete it
              </button>
              <button onClick={() => setConfirm(false)}>Keep it</button>
            </>
          )}
          <span role="status">{said.name}</span>
        </div>
      </section>
    </>
  );
}
