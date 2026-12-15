import React, { useEffect, useState } from "react";
import { C } from "../theme.js";
import { BigButton } from "../ui/controls.jsx";

export const SONIC_PI = "https://sonic-pi.net/code.html";
const SLOW = 15000;

/* The real Sonic Pi, not a copy of it: Sam Aaron's own web version, with every
   synth, sample and effect, shown inside LoopLab. LoopLab cannot see into it
   or put code in it, so code crosses by copy and paste, the same way it does
   with the app. It loads only when the pupil asks for it.

   Opening it in its own tab is offered only when something is wrong (Glenn,
   15 Dec 2026): it has not loaded after 15 seconds, or the pupil says it is
   not loading. A frame cannot tell LoopLab more than that, because a page a
   school filter puts in its place still "loads". */
export function SonicPiFrame() {
  const [opened, setOpened] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [trouble, setTrouble] = useState(false);

  useEffect(() => {
    if (!opened || loaded) return;
    const t = setTimeout(() => setTrouble(true), SLOW);
    return () => clearTimeout(t);
  }, [opened, loaded]);

  if (!opened)
    return (
      <div className="flex flex-col items-start gap-2 p-5" style={{ background: "#101416", border: `1px solid ${C.line}` }}>
        <p className="text-sm" style={{ maxWidth: "62ch", lineHeight: 1.5 }}>
          This is the real Sonic Pi. Write your track in it, press the triangle to run it, and change it while it plays. It needs the internet.
        </p>
        <BigButton color={C.pink} onClick={() => setOpened(true)}>
          Open Sonic Pi here
        </BigButton>
      </div>
    );

  return (
    <div>
      <iframe
        src={SONIC_PI}
        title="Sonic Pi, the code editor"
        allow="autoplay; cross-origin-isolated; clipboard-read; clipboard-write; fullscreen"
        onLoad={() => setLoaded(true)}
        className="w-full"
        style={{ height: "clamp(460px, 72vh, 760px)", border: `1px solid ${C.line}`, background: "#000" }}
      />
      <div className="flex flex-wrap items-center justify-between gap-x-4 text-sm" style={{ color: C.dim }}>
        <span>Somebody else's code in here? Sonic Pi remembers the last person on this device. Select it all and delete it.</span>
        {!trouble && (
          <button onClick={() => setTrouble(true)} className="inline-flex items-center px-1 underline" style={{ color: C.dim, minHeight: 44 }}>
            Sonic Pi not loading?
          </button>
        )}
      </div>
      {trouble && (
        <div role="status" className="flex flex-wrap items-center gap-x-3 p-3 text-sm" style={{ background: "#101416", border: `1px solid ${C.line}` }}>
          <span style={{ maxWidth: "62ch" }}>
            {loaded ? "Blank, or will not play here?" : "Sonic Pi is taking a long time."} Try it in its own tab. If it is blank there too, tell your teacher that sonic-pi.net may
            be blocked.
          </span>
          <a href={SONIC_PI} target="_blank" rel="noreferrer" className="inline-flex items-center px-1 underline" style={{ color: C.aqua, minHeight: 44 }}>
            Open Sonic Pi in its own tab
          </a>
        </div>
      )}
    </div>
  );
}
