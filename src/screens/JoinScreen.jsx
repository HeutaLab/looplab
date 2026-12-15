import React, { useEffect, useRef, useState } from "react";
import { classroom } from "../state/classroom.js";
import { C } from "../theme.js";
import { BigButton, Mentor } from "../ui/controls.jsx";

const field = { background: "#101416", color: C.ink, border: `1px solid ${C.line}`, fontSize: 16, minHeight: 48 };
const label = { color: C.dim, letterSpacing: "0.16em" };

/* Class, code word, then your name off the list: the same three steps Year 4
   already use on the Silly Choice Maker, so nobody has a password to forget. */
export function JoinScreen({ startClass, onJoin, onBack }) {
  const [classes, setClasses] = useState(null);
  const [cls, setCls] = useState(startClass || "");
  const [code, setCode] = useState("");
  const [list, setList] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const codeRef = useRef(null);

  const load = async () => {
    setError("");
    try {
      const r = await classroom.classes();
      setClasses(r.classes);
      /* A link from the teacher names the class. Match it however it was typed. */
      const found = r.classes.find((c) => c.toLowerCase() === (startClass || "").toLowerCase());
      setCls(found || (r.classes.length === 1 ? r.classes[0] : ""));
      if (found) setTimeout(() => codeRef.current && codeRef.current.focus(), 50);
    } catch (e) {
      setError(e.message);
    }
  };
  useEffect(() => {
    load();
  }, []);

  const check = async (e) => {
    e.preventDefault();
    if (!cls || !code.trim() || busy) return;
    setBusy(true);
    setError("");
    try {
      const r = await classroom.join(cls, code.trim());
      setCls(r.class);
      setList(r.pupils);
      if (!r.pupils.length) setError("There are no names in this class yet. Ask your teacher.");
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  };
  const pick = async (p) => {
    setBusy(true);
    await onJoin({ cls, code: code.trim(), name: p.name });
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <button onClick={list ? () => setList(null) : onBack} className="text-xl" style={{ color: C.dim, minWidth: 44 }} aria-label="Back">
          ←
        </button>
        <h1 className="text-lg font-semibold">{list ? `Who are you in ${cls}?` : "Join your class"}</h1>
      </div>

      {!list ? (
        <form onSubmit={check} className="flex max-w-md flex-col gap-4">
          <Mentor live={false} text="Pick your class and type the code word from the board. Your stars, medals and tracks are saved for you on any device, and your teacher can see them." />
          <div>
            <label htmlFor="join-class" className="text-[11px] font-bold uppercase" style={label}>
              Your class
            </label>
            <select id="join-class" value={cls} onChange={(e) => setCls(e.target.value)} disabled={!classes} className="mt-1 w-full rounded-[4px] px-3 font-bold" style={field}>
              <option value="">{classes ? "Choose your class" : "Loading…"}</option>
              {(classes || []).map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="join-code" className="text-[11px] font-bold uppercase" style={label}>
              Code word
            </label>
            <input
              id="join-code"
              ref={codeRef}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              autoCapitalize="none"
              autoCorrect="off"
              autoComplete="off"
              spellCheck={false}
              maxLength={20}
              className="mt-1 w-full rounded-[4px] px-3 font-bold"
              style={field}
            />
          </div>
          {error && (
            <p role="alert" className="text-sm font-bold" style={{ color: C.orange }}>
              {error}{" "}
              {!classes && (
                <button type="button" onClick={load} className="underline">
                  Try again
                </button>
              )}
            </p>
          )}
          <div className="self-start">
            <BigButton color={C.aqua} disabled={!cls || !code.trim() || busy}>
              {busy ? "Checking…" : "Find my name"}
            </BigButton>
          </div>
        </form>
      ) : (
        <>
          {error && (
            <p role="alert" className="text-sm font-bold" style={{ color: C.orange }}>
              {error}
            </p>
          )}
          <ul role="list" className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-5">
            {list.map((p) => (
              <li key={p.name}>
                <button
                  disabled={busy}
                  onClick={() => pick(p)}
                  className="w-full px-3 py-3 text-left font-semibold"
                  style={{ background: C.panel, border: `1px solid ${C.line}`, minHeight: 52, fontSize: 17 }}
                >
                  {p.name}
                  {p.nickname && <span style={{ color: C.dim }}> ({p.nickname})</span>}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
