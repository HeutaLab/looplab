import React from "react";
import { certText } from "./certificate.js";
import { C, TYPE } from "../theme.js";
import { CERTS, MAX, scoreOf } from "../state/score.js";

function Bar({ label, n, max, color }) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <span style={{ width: 92, color: C.dim }}>{label}</span>
      <span className="h-2 flex-1" style={{ background: "#101416", borderRadius: 2 }} aria-hidden="true">
        <span className="block h-2" style={{ width: `${(n / max) * 100}%`, background: color, borderRadius: 2 }} />
      </span>
      <span className="tabular-nums" style={{ fontFamily: TYPE.code, fontSize: 13, minWidth: 64, textAlign: "right" }}>
        {n}/{max}
      </span>
    </div>
  );
}

/* Their score and certificates: what is won, and exactly what wins the next. */
export function ScoreBoard({ work, onCert }) {
  const s = scoreOf(work);
  return (
    <section aria-label="Score and certificates" className="grid gap-5 p-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]" style={{ background: C.panel, border: `1px solid ${C.line}`, borderRadius: 4 }}>
      <div>
        <h2 className="text-base">My score</h2>
        <p className="my-2 font-bold tabular-nums" style={{ fontSize: 44, lineHeight: 1 }}>
          {s.total}
          <span className="text-base font-normal" style={{ color: C.dim }}>
            {" "}
            of {MAX.total}
          </span>
        </p>
        <div className="flex flex-col gap-2">
          <Bar label="Studio" n={s.studio} max={MAX.studio} color={C.pink} />
          <Bar label="The Club" n={s.club} max={MAX.club} color={C.yellow} />
          <Bar label="Own Tracks" n={s.own} max={MAX.own} color={C.aqua} />
        </div>
      </div>
      <div>
        <h2 className="text-base">My certificates</h2>
        <ul role="list" className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {CERTS.map((c) => {
            const won = work.certs[c.id];
            return (
              <li key={c.id}>
                <button
                  disabled={!won}
                  onClick={() => onCert(c.id)}
                  className="flex w-full items-center gap-3 px-3 py-2 text-left"
                  style={{ border: `1px solid ${won ? C.yellow : C.line}`, background: won ? "#2c2a25" : "transparent", minHeight: 56 }}
                >
                  <img src={certText(c.id).art} alt="" width={36} height={36} style={{ width: 36, height: 36, borderRadius: 3, objectFit: "cover", filter: won ? "none" : "grayscale(1)", opacity: won ? 1 : 0.55 }} />
                  <span>
                    <span className="block font-semibold" style={{ color: won ? C.ink : C.dim }}>
                      {c.title}
                    </span>
                    <span className="block text-xs" style={{ color: won ? C.yellow : C.dim }}>
                      {won ? "Open certificate" : c.how}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
