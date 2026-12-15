import React, { useState } from "react";
import { C } from "../theme.js";
import { BigButton } from "../ui/controls.jsx";

export const SONIC_PI = "https://sonic-pi.net/code.html";

/* The real Sonic Pi, not a copy of it: Sam Aaron's own web version, with every
   synth, sample and effect, shown inside LoopLab. LoopLab cannot see into it
   or put code in it, so code crosses by copy and paste, the same way it does
   with the app. It loads only when the pupil asks for it. */
export function SonicPiFrame() {
  const [opened, setOpened] = useState(false);
  const away = (
    <a href={SONIC_PI} target="_blank" rel="noreferrer" className="inline-flex items-center px-1 text-sm underline" style={{ color: C.aqua, minHeight: 44 }}>
      Open Sonic Pi in its own tab
    </a>
  );
  return opened ? (
    <div>
      <iframe
        src={SONIC_PI}
        title="Sonic Pi, the code editor"
        allow="autoplay; cross-origin-isolated; clipboard-read; clipboard-write; fullscreen"
        className="w-full"
        style={{ height: "clamp(460px, 72vh, 760px)", border: `1px solid ${C.line}`, background: "#000" }}
      />
      <div className="flex flex-wrap items-center justify-between gap-x-4 text-sm" style={{ color: C.dim }}>
        <span>Somebody else's code in here? Sonic Pi remembers the last person on this device. Select it all and delete it.</span>
        {away}
      </div>
    </div>
  ) : (
    <div className="flex flex-col items-start gap-2 p-5" style={{ background: "#101416", border: `1px solid ${C.line}` }}>
      <p className="text-sm" style={{ maxWidth: "62ch", lineHeight: 1.5 }}>
        This is the real Sonic Pi. Write your track in it, press the triangle to run it, and change it while it plays. It needs the internet. If it stays blank, tell your
        teacher that sonic-pi.net may be blocked.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <BigButton color={C.pink} onClick={() => setOpened(true)}>
          Open Sonic Pi here
        </BigButton>
        {away}
      </div>
    </div>
  );
}
