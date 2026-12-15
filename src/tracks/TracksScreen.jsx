import React, { useState } from "react";
import { TRACKS } from "../data/tracks.js";
import { trackToSonicPi } from "../engine/sonicpi.js";
import { STEPS, artistSteps, isRemix } from "../state/score.js";
import { MAX_TRACKS, liveTracks } from "../state/work.js";
import { C, TYPE } from "../theme.js";
import { BigButton, Chip, Mark, Mentor } from "../ui/controls.jsx";
import { TrackDesk } from "./TrackDesk.jsx";

const now = () => new Date().toISOString();
const newId = () => "t_" + Math.random().toString(36).slice(2, 10);

export function TracksScreen({ tracks, setTracks, records, onCert, certs, onTry, back }) {
  const [openId, setOpenId] = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  const live = liveTracks(tracks);
  const steps = artistSteps(tracks);
  const current = live.find((t) => t.id === openId);
  const full = live.length >= MAX_TRACKS;

  const change = (id, patch) => setTracks((ts) => ts.map((t) => (t.id === id ? { ...t, ...patch, at: now() } : t)));
  const add = (t) => {
    const id = newId();
    setTracks((ts) => [...ts, { id, from: null, code: "", made: now(), at: now(), ...t }]);
    setOpenId(id);
    window.scrollTo(0, 0);
  };
  const remix = (t) => add({ from: t.id, name: `${t.name || "My track"} remix`.slice(0, 40), code: t.code, base: t.code });
  const remixRecord = (tr) => {
    const code = trackToSonicPi(tr, tr.loops.map((l) => l.lines));
    add({ from: `club:${tr.id}`, name: `${tr.title} remix`, code, base: code });
  };

  if (current)
    return (
      <TrackDesk
        key={current.id}
        track={current}
        full={full}
        onChange={(patch) => change(current.id, patch)}
        onRemix={() => remix(current)}
        onTry={onTry}
        onCert={certs.artist ? () => onCert("artist") : null}
        back={() => setOpenId(null)}
      />
    );

  const won = TRACKS.filter((t) => records[t.id]);
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <button onClick={back} aria-label="Back to the map" className="text-xl" style={{ color: C.dim, minWidth: 44, minHeight: 44 }}>
          ←
        </button>
        <h1 className="text-2xl">Own Tracks</h1>
      </div>
      <Mentor live={false} who="Echo & BPM" text="Now you make the music. Write a track in the real Sonic Pi, save it here, get feedback from Gemini, then decide what to change. You are the artist. Gemini has never heard your track." />

      <ol role="list" className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((s) => (
          <li key={s.id} className="flex items-start gap-2 p-3 text-sm" style={{ background: C.panel, borderTop: `3px solid ${steps[s.id] ? C.green : C.line}` }}>
            <span className="mt-0.5">
              <Mark state={steps[s.id] ? "done" : "locked"} />
            </span>
            <span>
              {s.label}
              <span className="block" style={{ color: steps[s.id] ? C.green : C.dim, fontFamily: TYPE.code, fontSize: 12 }}>
                {steps[s.id] ? `${s.points} points won` : `${s.points} points`}
              </span>
            </span>
          </li>
        ))}
      </ol>
      {certs.artist && (
        <div>
          <BigButton color={C.yellow} onClick={() => onCert("artist")}>
            Open my Own Tracks certificate
          </BigButton>
        </div>
      )}

      <section className="flex flex-col gap-2">
        <h2 className="text-base">My tracks</h2>
        {live.length === 0 && (
          <p className="text-sm" style={{ color: C.dim }}>
            Nothing here yet. Start your first track.
          </p>
        )}
        <ul role="list" className="flex flex-col gap-2">
          {[...live].reverse().map((t) => (
            <li key={t.id} className="flex flex-wrap items-center gap-2" style={{ background: C.panel, border: `1px solid ${C.line}`, borderLeft: `4px solid ${isRemix(t) ? C.violet : C.pink}` }}>
              <button onClick={() => setOpenId(t.id)} className="min-w-0 flex-1 px-4 py-3 text-left">
                <span className="block font-semibold">{t.name || "Untitled track"}</span>
                <span className="block text-sm" style={{ color: C.dim }}>
                  {isRemix(t) ? "Remix" : "My own"}
                  {" · "}
                  {!t.code ? "no code saved yet" : t.decision ? "feedback answered" : t.feedback ? "feedback to answer" : "code saved"}
                </span>
              </button>
              <span className="flex gap-2 pr-3">
                {confirmId === t.id ? (
                  <>
                    <Chip
                      small
                      onClick={() => {
                        setTracks((ts) => ts.map((x) => (x.id === t.id ? { id: x.id, made: x.made, at: now(), gone: true } : x)));
                        setConfirmId(null);
                      }}
                    >
                      Delete it
                    </Chip>
                    <Chip small onClick={() => setConfirmId(null)}>
                      Keep it
                    </Chip>
                  </>
                ) : (
                  <Chip small onClick={() => setConfirmId(t.id)}>
                    Delete
                  </Chip>
                )}
              </span>
            </li>
          ))}
        </ul>
        <div>
          <BigButton color={C.pink} disabled={full} why={`${MAX_TRACKS} tracks is the limit. Delete one first.`} onClick={() => add({ name: "" })}>
            Start a new track
          </BigButton>
        </div>
      </section>

      {won.length > 0 && !full && (
        <section className="flex flex-col gap-2">
          <h2 className="text-base">Or remix a record you have won</h2>
          <div className="flex flex-wrap gap-2">
            {won.map((tr) => (
              <Chip key={tr.id} small onClick={() => remixRecord(tr)}>
                {tr.title}
              </Chip>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
