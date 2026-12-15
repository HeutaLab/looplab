import React, { useMemo, useState } from "react";
import { TRACKS } from "../data/tracks.js";
import { cleanPaste, readTrack } from "../engine/readTrack.js";
import { MIN_REASON, isRemix, remixChange } from "../state/score.js";
import { MAX_CODE, MAX_FEEDBACK } from "../state/work.js";
import { C, TYPE } from "../theme.js";
import { BigButton, Chip, Mark } from "../ui/controls.jsx";
import { CARDS, fillPrompt, partsOf } from "./cards.js";
import { FeedbackView } from "./FeedbackView.jsx";
import { SonicPiFrame } from "./SonicPiFrame.jsx";

const box = { background: "#101416", color: C.ink, border: `1px solid ${C.line}` };
const codeBox = { ...box, color: C.aqua, fontFamily: TYPE.code, fontSize: 14, lineHeight: 1.55 };
const GEMINI = "https://gemini.google.com/app";

const CHOICES = [
  ["keep", "Use the idea", "It will make the track better."],
  ["adapt", "Change the idea", "Part of it is right. I will do it my way."],
  ["refuse", "Say no", "My version sounds better without it."],
];

/* Text with `code` in it, the way DJ Loop talks. */
const Said = ({ children }) =>
  String(children).split(/`([^`]+)`/).map((p, i) => (i % 2 ? <code key={i} style={{ fontFamily: TYPE.code, color: C.yellow }}>{p}</code> : p));

function useCopy() {
  const [state, setState] = useState(null);
  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setState("yes");
    } catch (e) {
      setState("no");
    }
    setTimeout(() => setState(null), 4000);
  };
  return [state, copy];
}

export function TrackDesk({ track, full, onChange, onRemix, onTry, onCert, back }) {
  const read = useMemo(() => readTrack(track.code || ""), [track.code]);
  const counts = read.ready && (!isRemix(track) || remixChange(track).added >= 2);
  const decided = !!track.decision && String(track.why || "").trim().length >= MIN_REASON;
  const tabs = [
    ["make", "Make", "in Sonic Pi", !!track.code],
    ["save", "Save", "and check", counts],
    ["ask", "Ask", "Gemini", !!track.feedback],
    ["decide", "Decide", "what to change", !!track.feedback && decided],
  ];
  const [tab, setTab] = useState("make");
  const source = isRemix(track) && (TRACKS.find((t) => `club:${t.id}` === track.from) || {}).title;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <button onClick={back} aria-label="Back to my tracks" className="text-xl" style={{ color: C.dim, minWidth: 44, minHeight: 44 }}>
          ←
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="sr-only">{track.name || "Untitled track"}</h1>
          <input
            value={track.name || ""}
            onChange={(e) => onChange({ name: e.target.value.slice(0, 40) })}
            placeholder="Name your track"
            aria-label="Track name"
            className="w-full bg-transparent px-2 py-1 text-2xl font-bold"
            style={{ color: C.ink, borderBottom: `1px solid ${C.line}` }}
          />
          {isRemix(track) && (
            <p className="mt-1 px-2 text-sm" style={{ color: C.violet }}>
              {source ? `A remix of ${source} from the Club` : "A remix of your own track"}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-4" role="tablist" aria-label="Steps" style={{ borderBottom: `1px solid ${C.line}` }}>
        {tabs.map(([id, word, sub, done], i) => (
          <button
            key={id}
            role="tab"
            id={`tab-${id}`}
            aria-selected={tab === id}
            aria-controls={`panel-${id}`}
            onClick={() => setTab(id)}
            className="flex flex-col items-center px-1 py-2"
            style={{ color: tab === id ? C.ink : C.dim, boxShadow: tab === id ? `inset 0 -3px 0 ${C.pink}` : "none", minHeight: 56 }}
          >
            <span className="flex items-center gap-1.5 font-semibold">
              {done ? <Mark state="done" /> : <span className="tabular-nums" style={{ fontFamily: TYPE.code, fontSize: 13 }}>{i + 1}</span>}
              {word}
              {done && <span className="sr-only"> (done)</span>}
            </span>
            <span className="hidden text-xs sm:block">{sub}</span>
          </button>
        ))}
      </div>

      {onCert && (
        <div className="flex flex-wrap items-center gap-3 p-3" style={{ background: "#2c2a25", border: `1px solid ${C.yellow}` }}>
          <span className="flex-1 font-semibold" style={{ minWidth: 220 }}>
            You have finished all four steps.
          </span>
          <BigButton color={C.yellow} onClick={onCert}>
            Open my certificate
          </BigButton>
        </div>
      )}

      {/* Hidden, never unmounted: closing it would throw away what they typed
          into Sonic Pi and stop the music mid-loop. */}
      <div role="tabpanel" id="panel-make" aria-labelledby="tab-make" hidden={tab !== "make"}>
        <MakeStep track={track} onNext={() => setTab("save")} />
      </div>
      {tab === "save" && (
        <div role="tabpanel" id="panel-save" aria-labelledby="tab-save">
          <SaveStep track={track} read={read} counts={counts} onChange={onChange} onTry={onTry} onNext={() => setTab("ask")} />
        </div>
      )}
      {tab === "ask" && (
        <div role="tabpanel" id="panel-ask" aria-labelledby="tab-ask">
          <AskStep code={track.code} onNext={() => setTab("decide")} />
        </div>
      )}
      {tab === "decide" && (
        <div role="tabpanel" id="panel-decide" aria-labelledby="tab-decide">
          <DecideStep track={track} full={full} onChange={onChange} onRemix={onRemix} onAsk={() => setTab("ask")} />
        </div>
      )}
    </div>
  );
}

function MakeStep({ track, onNext }) {
  const [copied, copy] = useCopy();
  return (
    <div className="flex flex-col gap-3">
      {track.code && (
        <div className="flex flex-wrap items-center gap-3 p-3 text-sm" style={{ background: C.panel }}>
          <BigButton color={C.aqua} onClick={() => copy(track.code)}>
            {copied === "yes" ? "Copied" : "Copy my saved code"}
          </BigButton>
          <span className="min-w-0 flex-1" style={{ minWidth: 220 }}>
            {copied === "no" ? "This device would not copy. Go to Save, select the code and copy it there." : "Then click in Sonic Pi, select everything (Ctrl+A or Cmd+A) and paste (Ctrl+V or Cmd+V)."}
          </span>
        </div>
      )}
      <SonicPiFrame />
      <div className="flex flex-wrap items-center gap-3">
        <BigButton color={C.pink} onClick={onNext}>
          Next: save my code
        </BigButton>
        <span className="text-sm" style={{ color: C.dim }}>
          Select everything in Sonic Pi and copy it first.
        </span>
      </div>
    </div>
  );
}

function SaveStep({ track, read, counts, onChange, onTry, onNext }) {
  const u = read.uses;
  const made = [
    u.live_loop && `${u.live_loop} live loop${u.live_loop === 1 ? "" : "s"}`,
    u.sample && "drums or samples",
    u.play && "notes",
    u.use_synth && "its own synth",
    u.with_fx && "effects",
    (u.choose || u.rrand) && "random choices",
    u.times && "repeats",
  ].filter(Boolean);
  const diff = isRemix(track) ? remixChange(track) : null;
  const set = (code) => onChange({ code: code.slice(0, MAX_CODE) });
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div>
        <label htmlFor="track-code" className="text-sm font-semibold">
          Paste your code from Sonic Pi
        </label>
        <textarea
          id="track-code"
          value={track.code || ""}
          onChange={(e) => set(e.target.value)}
          onPaste={(e) => {
            /* Clean what is pasted over everything; leave a paste into the middle alone. */
            const el = e.target;
            if (el.value && !(el.selectionStart === 0 && el.selectionEnd === el.value.length)) return;
            e.preventDefault();
            const code = cleanPaste(e.clipboardData.getData("text"));
            set(code);
            onTry(readTrack(code).ready);
          }}
          rows={16}
          spellCheck={false}
          autoCapitalize="none"
          autoCorrect="off"
          className="mt-1 w-full p-3"
          style={codeBox}
        />
        <p className="text-sm" style={{ color: (track.code || "").length >= MAX_CODE ? C.orange : C.dim }}>
          {(track.code || "").length >= MAX_CODE ? `That is the most LoopLab can keep (${MAX_CODE} letters). The end was cut off.` : "Saved as you go."}
        </p>
      </div>
      <div className="flex flex-col gap-3" aria-live="polite">
        {!track.code ? (
          <p className="text-sm" style={{ color: C.dim }}>
            In Sonic Pi, click in your code, select everything (Ctrl+A or Cmd+A), copy it, then paste it here.
          </p>
        ) : (
          <>
            {made.length > 0 && (
              <div className="p-3 text-sm" style={{ background: C.panel }}>
                <h2 className="text-base">What your track has</h2>
                <ul className="mt-1">
                  {made.map((m) => (
                    <li key={m} className="flex items-center gap-2 py-0.5">
                      <Mark state="done" /> {m}
                    </li>
                  ))}
                </ul>
                {diff && (
                  <p className="mt-2" style={{ color: diff.added >= 2 ? C.green : C.yellow }}>
                    {diff.added >= 2 ? `${diff.added} new or changed lines in this remix.` : "Change at least 2 lines to make it a remix."}
                  </p>
                )}
              </div>
            )}
            {read.problems.length > 0 && (
              <div className="p-3 text-sm" style={{ background: C.panel, borderTop: `3px solid ${C.orange}` }}>
                <h2 className="text-base">Check these lines</h2>
                <ul className="mt-1 flex flex-col gap-2">
                  {read.problems.slice(0, 5).map((p, i) => (
                    <li key={i}>
                      <span style={{ fontFamily: TYPE.code, color: C.orange }}>Line {p.row + 1}</span> <Said>{p.msg}</Said>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {!read.problems.length && read.missing.length > 0 && (
              <p className="p-3 text-sm" style={{ background: C.panel, borderTop: `3px solid ${C.yellow}` }}>
                Good start. To count as a track it still needs <Said>{read.missing.join(" and ")}</Said>.
              </p>
            )}
            {counts && (
              <p className="p-3 text-sm" style={{ background: C.panel, borderTop: `3px solid ${C.green}` }}>
                This counts as a {diff ? "remix" : "track"}. LoopLab only reads the code, so make sure you have played it in Sonic Pi too.
              </p>
            )}
            <div>
              <BigButton color={C.pink} disabled={!read.ready} why="Fix the lines above first" onClick={onNext}>
                Next: ask Gemini
              </BigButton>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function AskStep({ code, onNext }) {
  const [id, setId] = useState("feedback");
  const [gaps, setGaps] = useState({});
  const [copied, copy] = useCopy();
  const card = CARDS.find((c) => c.id === id);
  const mine = gaps[id] || {};
  const parts = partsOf(card.prompt);
  const needsCode = parts.some((p) => p.code);
  const empty = parts.filter((p) => p.gap !== undefined && !(mine[p.gap] || "").trim()).length;
  const groups = [...new Set(CARDS.map((c) => c.group))];
  return (
    <div className="grid gap-4 lg:grid-cols-[230px_minmax(0,1fr)]">
      <nav aria-label="Prompt cards" className="grid grid-cols-2 gap-x-4 gap-y-3 lg:block lg:space-y-3">
        {groups.map((g) => (
          <div key={g}>
            <h2 className="text-sm" style={{ color: C.dim }}>
              {g}
            </h2>
            {CARDS.filter((c) => c.group === g).map((c) => (
              <button
                key={c.id}
                aria-current={c.id === id || undefined}
                onClick={() => setId(c.id)}
                className="block w-full px-3 text-left text-sm font-semibold"
                style={{ background: c.id === id ? C.panel2 : "transparent", color: c.id === id ? C.yellow : C.ink }}
              >
                {c.name}
              </button>
            ))}
          </div>
        ))}
      </nav>
      <div className="flex min-w-0 flex-col gap-3">
        <p className="text-sm">
          <strong>Do this first.</strong> {card.first}
        </p>
        <div className="p-4 text-sm" style={{ ...box, whiteSpace: "pre-wrap", lineHeight: 1.6, overflowWrap: "anywhere" }}>
          {parts.map((p, i) =>
            p.code ? (
              <span key={i} className="block max-h-40 overflow-y-auto" style={{ fontFamily: TYPE.code, fontSize: 12.5, color: code ? C.aqua : C.orange }}>
                {code || "Save your code in step 2 and it appears here."}
              </span>
            ) : p.gap !== undefined ? (
              <input
                key={i}
                value={mine[p.gap] || ""}
                onChange={(e) => setGaps({ ...gaps, [id]: { ...mine, [p.gap]: e.target.value } })}
                placeholder={`e.g. ${p.example}`}
                aria-label={`Fill in, for example ${p.example}`}
                size={Math.min(28, Math.max(10, p.example.length + 6))}
                className="mx-0.5 max-w-full px-2"
                style={{ background: C.panel, color: C.yellow, border: `1px solid ${C.line}`, minHeight: 34 }}
              />
            ) : (
              <React.Fragment key={i}>{p.text}</React.Fragment>
            )
          )}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <BigButton color={C.aqua} disabled={needsCode && !code} why="Save your code in step 2 first" onClick={() => copy(fillPrompt(card.prompt, mine, code))}>
            {copied === "yes" ? "Copied" : "Copy prompt"}
          </BigButton>
          <a href={GEMINI} target="_blank" rel="noreferrer" className="inline-flex items-center text-sm underline" style={{ color: C.aqua, minHeight: 44 }}>
            Open Gemini
          </a>
          <span role="status" className="text-sm" style={{ color: C.orange }}>
            {copied === "no"
              ? "This device would not copy. Select the words above and copy them."
              : copied === "yes" && empty > 0
              ? `${empty} gap${empty === 1 ? " is" : "s are"} still empty.`
              : ""}
          </span>
        </div>
        <p className="text-sm">
          <strong>Then.</strong> {card.then}
        </p>
        <p className="text-sm" style={{ color: C.dim }}>
          Never type your full name, your school or a password into Gemini.
        </p>
        {id === "feedback" && (
          <div>
            <BigButton color={C.pink} onClick={onNext}>
              Next: bring it back
            </BigButton>
          </div>
        )}
      </div>
    </div>
  );
}

function DecideStep({ track, full, onChange, onRemix, onAsk }) {
  const why = track.why || "";
  const short = why.trim().length < MIN_REASON;
  return (
    <div className="flex flex-col gap-5">
      <div>
        <label htmlFor="track-feedback" className="text-sm font-semibold">
          Paste Gemini's feedback
        </label>
        <textarea
          id="track-feedback"
          value={track.feedback || ""}
          onChange={(e) => onChange({ feedback: e.target.value.slice(0, MAX_FEEDBACK) })}
          rows={track.feedback ? 4 : 8}
          className="mt-1 w-full p-3 text-sm"
          style={{ ...box, lineHeight: 1.5 }}
        />
        {!track.feedback && (
          <p className="text-sm" style={{ color: C.dim }}>
            No feedback yet?{" "}
            <button onClick={onAsk} className="underline" style={{ color: C.aqua }}>
              Get the “Give me feedback” prompt
            </button>
          </p>
        )}
      </div>
      {track.feedback && (
        <>
          <FeedbackView text={track.feedback} />
          <fieldset>
            <legend className="text-base font-bold">What will you do with Gemini's idea?</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              {CHOICES.map(([id, word, like]) => (
                <label key={id} className="flex cursor-pointer gap-3 p-3 text-sm" style={{ background: C.panel, border: `1px solid ${track.decision === id ? C.yellow : C.line}`, borderRadius: 4 }}>
                  <input type="radio" name="decision" checked={track.decision === id} onChange={() => onChange({ decision: id })} style={{ accentColor: C.yellow, width: 20, height: 20 }} />
                  <span>
                    <span className="block font-semibold">{word}</span>
                    <span style={{ color: C.dim }}>{like}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor="track-why" className="text-base font-bold">
              Why? Say what you could hear.
            </label>
            <textarea id="track-why" value={why} onChange={(e) => onChange({ why: e.target.value.slice(0, 500) })} rows={3} placeholder="I could hear…" className="mt-1 w-full p-3 text-sm" style={box} />
            <p role="status" className="text-sm" style={{ color: track.decision && !short ? C.green : C.dim }}>
              {track.decision && !short ? "Saved. That is an artist's answer." : "“Gemini said so” is not a reason. What did you hear?"}
            </p>
          </div>
          <div className="p-4" style={{ background: C.panel }}>
            <h2 className="text-base">Make the remix</h2>
            <p className="my-2 text-sm" style={{ maxWidth: "62ch" }}>
              This makes a copy to change, so you keep this version. Change at least 2 lines.
            </p>
            <BigButton color={C.violet} disabled={full || !track.code} why={full ? "Delete a track first" : "Save some code first"} onClick={onRemix}>
              Remix this track
            </BigButton>
          </div>
        </>
      )}
    </div>
  );
}
