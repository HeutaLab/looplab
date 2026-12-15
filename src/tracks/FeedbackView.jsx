import React from "react";
import { C, TYPE } from "../theme.js";
import { FEEDBACK_PARTS, readFeedback } from "./feedback.js";

/* Gemini's answer, laid out. Used by the pupil and on the teacher's page. */
export function FeedbackView({ text, forTeacher }) {
  const { said, scores, shaped } = readFeedback(text);
  if (!shaped)
    return (
      <p className="text-sm" style={{ color: C.dim }}>
        {forTeacher ? "Not in LoopLab's feedback shape, so there are no scores to show." : "Saved. LoopLab could not find the scores in it, so check you copied Gemini's whole answer."}
      </p>
    );
  return (
    <section aria-label="Gemini's feedback" className="p-4" style={{ background: C.panel, border: `1px solid ${C.line}` }}>
      <p className="text-sm" style={{ color: C.dim }}>
        Gemini read the code. It has not heard the track.
      </p>
      <dl className="mt-3 grid gap-x-6 gap-y-3 md:grid-cols-2">
        {FEEDBACK_PARTS.filter(([k]) => scores[k]).map(([k, label]) => (
          <div key={k}>
            <dt className="flex items-center gap-3 font-semibold">
              <span style={{ minWidth: 56 }}>{label}</span>
              <span className="flex gap-1" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((n) => (
                  <span key={n} style={{ width: 18, height: 8, background: n <= scores[k] ? C.aqua : C.line }} />
                ))}
              </span>
              <span style={{ fontFamily: TYPE.code, fontSize: 13 }}>{scores[k]}/5</span>
            </dt>
            <dd className="text-sm" style={{ color: C.dim, lineHeight: 1.45 }}>
              {said[k]}
            </dd>
          </div>
        ))}
      </dl>
      {[["well", "Works well", C.green], ["next", "Try next", C.yellow], ["question", "Question", C.violet]].map(([k, label, color]) =>
        said[k] ? (
          <p key={k} className="mt-3 text-sm" style={{ lineHeight: 1.5 }}>
            <strong style={{ color }}>{label}.</strong> {said[k]}
          </p>
        ) : null
      )}
    </section>
  );
}
