import React, { useState } from "react";
import { CLASS_KEY, store } from "../state/storage.js";
import { DEMO_CLASS, DEMO_PUPILS, resetDemo } from "./demo.js";

/* Play as a test pupil: the game opens on this device signed in as them, the
   same as if they had typed the class code themselves. Asked for by Glenn on
   15 Dec 2026, to see the start, the end of the game and Sonic Pi in Own Tracks. */
async function playAs(cls, name) {
  const s = { cls: cls.name, code: cls.code, name, id: `c:${cls.name}|${name}`.toLowerCase(), openTracks: !!cls.openTracks };
  await store.set(CLASS_KEY, JSON.stringify(s));
  window.location.assign("/");
}

/* Not one of the class code words: nobody needs to type this one, and a word a
   child could guess would let them play as the test pupils. */
const ABC = "abcdefghjkmnpqrstuvwxyz23456789";
const randomCode = () => "test" + Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => ABC[b % ABC.length]).join("");

export function TryView({ api, save, classes, reload, onOpen }) {
  const cls = classes.find((c) => c.name.toLowerCase() === DEMO_CLASS.toLowerCase());
  const nameIn = (p) => cls && cls.pupils.find((x) => x.name.toLowerCase() === p.name.toLowerCase())?.name;
  const ready = !!cls && DEMO_PUPILS.every(nameIn);
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState("");

  const reset = async () => {
    setBusy(true);
    setSaid("");
    try {
      await resetDemo({ api, save, classes, code: randomCode() });
      await reload();
      setSaid(ready ? "All three are back as they were." : "The test pupils are ready.");
    } catch (e) {
      setSaid(e.message);
    }
    setBusy(false);
  };

  return (
    <>
      <div className="t-head">
        <div>
          <h2>Try it as a pupil</h2>
          <p>
            Three test pupils in a class of their own, “{DEMO_CLASS}”, so you can see LoopLab the way a child does: from the very start, at the end of the
            game, and at the end of Own Tracks with the real Sonic Pi. Anything you do as them is saved to them, never to a real pupil. The class has “test”
            in its name, so it stays out of the Creance file.
          </p>
        </div>
      </div>
      {!ready ? (
        <div className="t-actions">
          <button className="t-main" disabled={busy} onClick={reset}>
            {busy ? "Making them…" : "Make the test pupils"}
          </button>
          <span role="status">{said}</span>
        </div>
      ) : (
        <>
          <div className="t-slots">
            {DEMO_PUPILS.map((p) => (
              <div key={p.name} className="t-slot">
                <div>
                  <strong>{nameIn(p)}</strong>
                  <br />
                  <span>{p.where}</span>
                </div>
                <p className="t-quiet">{p.look}</p>
                <div className="t-actions">
                  <button className="t-main" onClick={() => playAs(cls, nameIn(p))}>
                    Play as {nameIn(p)}
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="t-actions">
            <button disabled={busy} onClick={reset}>
              {busy ? "Putting them back…" : "Put all three back as they were"}
            </button>
            <button onClick={() => onOpen(cls.id)}>See their work as a class</button>
            <span role="status">{said}</span>
          </div>
          <p className="t-quiet">
            Play as opens the game here, signed in as that pupil. To come back, press Teacher settings at the bottom of the game’s home screen. Press Sign out in
            the game when you have finished, so the next person on this device does not carry on as them.
          </p>
        </>
      )}
    </>
  );
}
