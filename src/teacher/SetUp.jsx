import React, { useState } from "react";
import { newCode, readRoster } from "./rows.js";

const SLOTS = 8;
const asText = (c) => c.pupils.map((p) => (p.nickname ? `${p.name} (${p.nickname})` : p.name)).join("\n");

export function SetUp({ api, classes, reload, onOpen }) {
  const blanks = Math.max(1, SLOTS - classes.length);
  const [round, setRound] = useState(0); // a new list from Creance replaces what the cards were holding
  return (
    <>
      <div className="t-head">
        <div>
          <h2>Set up classes</h2>
          <p>First names only. Add a last-name initial where two pupils share a name. A class with “test” in its name is for trying things out, and stays out of the Creance file.</p>
        </div>
      </div>
      <FromCreance api={api} classes={classes} reload={reload} onDone={() => setRound((n) => n + 1)} />
      <div className="t-slots">
        {classes.map((c) => (
          <ClassForm key={`${c.id}-${round}`} api={api} cls={c} reload={reload} onOpen={onOpen} />
        ))}
        {Array.from({ length: blanks }, (_, i) => (
          <ClassForm key={`new-${classes.length + i}`} api={api} slot={classes.length + i + 1} reload={reload} onOpen={onOpen} />
        ))}
      </div>
    </>
  );
}

/* Fills every class at once from Creance's own list, so the names and classes
   in the marks file are the ones Creance already has. */
function FromCreance({ api, classes, reload, onDone }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState([]);
  const found = readRoster(text);
  const count = found.classes.reduce((n, c) => n + c.pupils.length, 0);

  const save = async () => {
    setBusy(true);
    const lines = [];
    const used = classes.map((c) => c.code);
    for (const c of found.classes) {
      const have = classes.find((x) => x.name.toLowerCase() === c.name.toLowerCase());
      /* Nobody is taken off by a paste. A name that is not in it may have work. */
      const extra = have ? have.pupils.filter((p) => !c.pupils.some((n) => n.name.toLowerCase() === p.name.toLowerCase())) : [];
      const pupils = [
        ...c.pupils.map((n) => ({ ...n, nickname: n.nickname || have?.pupils.find((p) => p.name.toLowerCase() === n.name.toLowerCase())?.nickname || "" })),
        ...extra,
      ];
      const code = have ? have.code : newCode(used);
      try {
        await api.saveClass({ id: have && have.id, name: have ? have.name : c.name, code, openTracks: have ? have.openTracks : false, pupils });
        used.push(code);
        lines.push(`${c.name}: ${c.pupils.length} names, code word ${code}.${extra.length ? ` Also kept ${extra.map((p) => p.name).join(", ")}, who ${extra.length === 1 ? "is" : "are"} not in Creance's list.` : ""}`);
      } catch (e) {
        lines.push(`${c.name} was not saved: ${e.message}`);
      }
    }
    if (found.unsure.length) lines.push(`Creance may not be able to tell these apart, so check their marks by hand: ${found.unsure.join(", ")}.`);
    setSaid(lines);
    setText("");
    await reload();
    onDone();
    setBusy(false);
  };

  return (
    <details className="t-track">
      <summary>
        <strong>Fill the classes from Creance</strong>
      </summary>
      <p>
        In Creance, open Setup, then Prefer a spreadsheet?, then Download sheet. Open its Students tab, copy all the rows with the headings, and paste them here. Last names stay on this
        page: LoopLab saves first names, with an initial where two pupils share one.
      </p>
      <label>
        Students rows
        <textarea rows={6} value={text} onChange={(e) => setText(e.target.value)} placeholder={"Class\tFirst name\tLast name\n5A\tElla\tMoss"} />
      </label>
      <div className="t-actions">
        <button className="t-main" disabled={busy || !count} onClick={save}>
          {busy ? "Saving…" : count ? `Save ${count} names in ${found.classes.length} class${found.classes.length === 1 ? "" : "es"}` : "Save the classes"}
        </button>
      </div>
      <div role="status">
        {said.map((l) => (
          <p key={l}>{l}</p>
        ))}
      </div>
    </details>
  );
}

function ClassForm({ api, cls, slot, reload, onOpen }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(cls ? cls.name : "");
  const [code, setCode] = useState(cls ? cls.code : "");
  const [names, setNames] = useState(cls ? asText(cls) : "");
  const [openTracks, setOpenTracks] = useState(cls ? cls.openTracks : false);
  const [said, setSaid] = useState("");
  const [losing, setLosing] = useState(null);
  const [removing, setRemoving] = useState(false);
  const [busy, setBusy] = useState(false);
  const count = names.split("\n").filter((n) => n.trim()).length;

  const save = async (confirmRemove) => {
    setBusy(true);
    setSaid("");
    try {
      await api.saveClass({ id: cls && cls.id, name, code, openTracks, pupils: names.split("\n"), confirmRemove });
      setLosing(null);
      setSaid("Saved.");
      await reload();
      if (!cls) {
        // it has its own card now, so this one goes back to being empty
        setOpen(false);
        setName("");
        setCode("");
        setNames("");
        setOpenTracks(false);
        setSaid("");
      }
    } catch (e) {
      if (e.body && e.body.losing) setLosing(e.body.losing);
      setSaid(e.message);
    }
    setBusy(false);
  };

  if (!open)
    return (
      <button className={`t-slot ${cls ? "" : "empty"}`} onClick={() => setOpen(true)}>
        <strong>{cls ? cls.name : `Class ${slot}`}</strong>
        <span>{cls ? `${cls.pupils.length} names · code word ${cls.code}` : "Add this class"}</span>
      </button>
    );

  return (
    <form
      className="t-slot open"
      onSubmit={(e) => {
        e.preventDefault();
        save(false);
      }}
    >
      <div className="t-fields">
        <label>
          Class name
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={20} placeholder="5A" />
        </label>
        <label>
          Code word
          <input value={code} onChange={(e) => setCode(e.target.value)} maxLength={20} autoCapitalize="none" spellCheck={false} />
        </label>
      </div>
      <label>
        Names, one on each line ({count})
        <textarea rows={10} value={names} onChange={(e) => setNames(e.target.value)} placeholder={"Ella M\nElla T\nCharlotte (Lottie)"} />
      </label>
      <label className="t-check">
        <input type="checkbox" checked={openTracks} onChange={(e) => setOpenTracks(e.target.checked)} />
        Open Own Tracks now, before the Club is finished
      </label>
      {said && <p role="status" className={losing || said !== "Saved." ? "t-error" : ""}>{said}</p>}
      <div className="t-actions">
        {losing ? (
          <>
            <button type="button" className="t-danger" disabled={busy} onClick={() => save(true)}>
              Remove them and delete their work
            </button>
            <button type="button" onClick={() => { setLosing(null); setSaid(""); setNames(asText(cls)); }}>
              Put the names back
            </button>
          </>
        ) : (
          <>
            <button type="submit" className="t-main" disabled={busy || !name.trim() || !code.trim()}>
              Save class
            </button>
            {cls && (
              <button type="button" onClick={() => onOpen(cls.id)}>
                See progress
              </button>
            )}
            <button type="button" onClick={() => setOpen(false)}>
              Close
            </button>
            {cls && !removing && (
              <button type="button" onClick={() => setRemoving(true)}>
                Delete class
              </button>
            )}
          </>
        )}
      </div>
      {removing && (
        <div className="t-actions">
          <span>
            Delete {cls.name}, its {cls.pupils.length} names and all their work? This cannot be undone.
          </span>
          <button
            type="button"
            className="t-danger"
            onClick={async () => {
              try {
                await api.removeClass(cls.id);
                await reload();
              } catch (e) {
                setSaid(e.message);
              }
            }}
          >
            Delete it all
          </button>
          <button type="button" onClick={() => setRemoving(false)}>
            Keep it
          </button>
        </div>
      )}
    </form>
  );
}
