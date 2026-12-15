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
    let ok = true;
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      ok = false;
    }
    setState(ok ? "yes" : "no");
    setTimeout(() => setState(null), 4000);
    return ok;
  };
  return [state, copy];
}

export function TrackDesk({ track, full, onChange, onRemix, onTry, back }) {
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

/* The Gemini cards, the way the Studio Artists cards work for 10 and 11 year
   olds: pictures to pick from, then one card at a time.

   A card is a row of numbered, coloured steps a child follows left to right
   (Glenn, 15 Dec 2026: "it needs some kind of order for children to follow",
   no scrolling, bigger text). The step to do now is lit; a done step gets a
   tick. Nothing is locked, so a child who knows what they are doing is not
   held up. The long prompt stays out of sight; the copy button carries it.
   Pictures are the Studio Artists card art, in public/cards/ by card id. */
const art = (c) => `/cards/${c.id}.webp`;
const Pic = ({ card, size }) => (
  <img src={art(card)} alt="" width="480" height="480" loading="lazy" decoding="async" className="block shrink-0" style={{ width: size, height: "auto", aspectRatio: "1", objectFit: "cover", border: `1px solid ${C.line}`, borderRadius: 6 }} />
);
const STEP_COLOURS = [C.pink, C.orange, C.yellow, C.aqua];

/* Each blank in the prompt, as a short question: the last sentence before it
   on its line ("Use the synth"), and a short word after it ("BPM"). */
function gapQuestions(parts) {
  const out = [];
  let before = "";
  parts.forEach((p, i) => {
    if (p.code) before = "";
    else if (p.text !== undefined) before = p.text.split("\n").pop();
    else {
      const next = parts[i + 1]?.text?.split("\n")[0] || "";
      const said = (before.split(/(?<=[.!?])\s+/).pop() || "").trim().replace(/[:,]$/, "");
      const label = said.charAt(0).toUpperCase() + said.slice(1);
      out.push({ gap: p.gap, example: p.example, label: label || "Fill this in", after: next.trim().length <= 8 && /[a-z]/i.test(next) ? next.trim() : "" });
      before = "";
    }
  });
  return out;
}

function AskStep({ code, onNext }) {
  const [id, setId] = useState(null);
  const [gaps, setGaps] = useState({});
  const card = CARDS.find((c) => c.id === id);
  return card ? (
    <AskCard key={card.id} card={card} code={code} mine={gaps[card.id] || {}} onGaps={(m) => setGaps({ ...gaps, [card.id]: m })} onBack={() => setId(null)} onNext={onNext} />
  ) : (
    <AskCards onPick={(c) => setId(c)} />
  );
}

function AskCards({ onPick }) {
  const [main, ...more] = CARDS;
  return (
    <div className="flex flex-col gap-4">
      <button onClick={() => onPick(main.id)} className="flex items-center gap-5 p-4 text-left" style={{ background: C.panel, border: `2px solid ${C.yellow}`, borderRadius: 8 }}>
        <Pic card={main} size="clamp(88px, 14vw, 128px)" />
        <span className="flex min-w-0 flex-col gap-1">
          <span className="text-sm font-bold uppercase" style={{ color: C.yellow, letterSpacing: "0.12em" }}>
            Start with this one
          </span>
          <span className="text-2xl font-bold md:text-3xl">{main.name}</span>
          <span className="text-base" style={{ color: C.dim }}>
            Gemini reads your code and scores your track.
          </span>
        </span>
      </button>
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h2 className="text-xl">More cards</h2>
        <p className="text-base" style={{ color: C.dim }}>
          For help with your code. Send <strong style={{ color: C.ink }}>Studio rules</strong> first, in the same Gemini chat.
        </p>
      </div>
      <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(112px, 27vw), 1fr))" }}>
        {more.map((c) => (
          <button key={c.id} onClick={() => onPick(c.id)} className="flex flex-col gap-1.5 p-2 text-left" style={{ background: C.panel, border: `1px solid ${C.line}`, borderRadius: 8 }}>
            <Pic card={c} size="100%" />
            <span className="px-0.5 text-base font-bold leading-tight">{c.name}</span>
            <span className="px-0.5 text-xs" style={{ color: C.dim }}>
              {c.group}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* A big pill button that fills its step, so the buttons line up across. */
function Go({ colour, onClick, href, disabled, children }) {
  const style = { minHeight: 52, borderRadius: 4, /* the Studio Edition squares every button; the link matches */ background: disabled ? "transparent" : colour, border: `2px solid ${disabled ? C.line : colour}`, color: disabled ? C.dim : C.bg };
  const cls = "inline-flex w-full items-center justify-center px-4 text-center text-base font-bold";
  return href ? (
    <a href={href} target="_blank" rel="noreferrer" onClick={onClick} className={cls} style={{ ...style, textDecoration: "none" }}>
      {children}
    </a>
  ) : (
    <button onClick={onClick} disabled={disabled} className={cls} style={style}>
      {children}
    </button>
  );
}

function StepBox({ n, title, colour, state, children }) {
  const now = state === "now";
  return (
    <section
      aria-current={now ? "step" : undefined}
      className="flex min-w-0 flex-col gap-3 p-4"
      style={{ background: C.panel, border: `2px solid ${now ? colour : C.line}`, boxShadow: now ? `0 0 0 4px ${colour}33` : "none", borderRadius: 10, opacity: state === "later" ? 0.62 : 1 }}
    >
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="grid shrink-0 place-items-center text-xl font-bold" style={{ width: 44, height: 44, borderRadius: 999, background: state === "done" ? C.green : colour, color: C.bg }}>
          {state === "done" ? "✓" : n}
        </span>
        <h3 className="text-xl leading-tight">
          <span className="sr-only">Step {n}{state === "done" ? ", done" : ""}: </span>
          {title}
        </h3>
      </div>
      <div className="flex flex-1 flex-col gap-3 text-base" style={{ lineHeight: 1.5 }}>
        {children}
      </div>
    </section>
  );
}

function AskCard({ card, code, mine, onGaps, onBack, onNext }) {
  const [copied, copy] = useCopy();
  const [listened, setListened] = useState(false);
  const [didCopy, setDidCopy] = useState(false);
  const [opened, setOpened] = useState(false);
  const [whole, setWhole] = useState(false);
  const parts = partsOf(card.prompt);
  const questions = gapQuestions(parts);
  const needsCode = parts.some((p) => p.code);
  const filled = questions.every((q) => (mine[q.gap] || "").trim());
  const text = fillPrompt(card.prompt, mine, code);
  const doCopy = async () => {
    const ok = await copy(text);
    if (ok) setDidCopy(true);
    else setWhole(true);
  };
  const last = card.id === "feedback";

  const steps = [
    {
      title: last ? "Listen" : "First",
      done: listened,
      body: (
        <>
          <p>{card.first}</p>
          <div className="mt-auto">
            <Go colour={STEP_COLOURS[0]} onClick={() => setListened(true)}>
              {listened ? "Done" : "I've done it"}
            </Go>
          </div>
        </>
      ),
    },
    questions.length > 0 && {
      title: "Fill in",
      done: filled,
      body: questions.map((q) => (
        <label key={q.gap} className="flex flex-col gap-1 font-semibold">
          <span>{q.label}</span>
          <span className="flex items-center gap-2">
            <input
              value={mine[q.gap] || ""}
              onChange={(e) => onGaps({ ...mine, [q.gap]: e.target.value })}
              placeholder={`e.g. ${q.example}`}
              aria-label={`${q.label}, for example ${q.example}`}
              className="min-w-0 flex-1 px-3 font-normal"
              style={{ background: C.bg, color: C.yellow, border: `1px solid ${C.line}`, borderRadius: 6, minHeight: 46, fontSize: 17 }}
            />
            {q.after && <span className="font-normal">{q.after}</span>}
          </span>
        </label>
      )),
    },
    {
      title: "Ask Gemini",
      done: didCopy && opened,
      body: (
        <>
          <Go colour={C.aqua} disabled={needsCode && !code} onClick={doCopy}>
            {copied === "yes" ? "Copied ✓" : "1. Copy prompt"}
          </Go>
          {needsCode && (
            <p className="text-sm" style={{ color: code ? C.dim : C.orange, marginTop: -4 }}>
              {code ? "Your saved code goes in by itself." : "Save your code in step 2 first."}
            </p>
          )}
          <Go colour={C.aqua} href={GEMINI} onClick={() => setOpened(true)}>
            2. Open Gemini
          </Go>
          <p className="text-sm">Paste it in the chat and press send.</p>
          <button onClick={() => setWhole(true)} className="mt-auto self-start text-sm underline" style={{ color: C.dim, minHeight: 36 }}>
            See the whole prompt
          </button>
        </>
      ),
    },
    {
      title: "Then",
      done: false,
      body: (
        <>
          <p>{card.then}</p>
          <p className="text-sm" style={{ color: C.dim }}>
            Never type your full name, your school or a password into Gemini.
          </p>
          <div className="mt-auto">
            {last ? (
              <Go colour={C.pink} onClick={onNext}>
                Next: bring it back
              </Go>
            ) : (
              <Go colour={C.violet} onClick={onBack}>
                Pick another card
              </Go>
            )}
          </div>
        </>
      ),
    },
  ].filter(Boolean);
  const now = steps.findIndex((s) => !s.done);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <Pic card={card} size="clamp(56px, 9vw, 76px)" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold uppercase" style={{ color: C.dim, letterSpacing: "0.12em" }}>
            {card.group}
          </p>
          <h2 className="text-2xl leading-tight md:text-3xl">{card.name}</h2>
        </div>
        <button onClick={onBack} className="shrink-0 px-4 text-base font-bold" style={{ minHeight: 44, borderRadius: 999, border: `1.5px solid ${C.line}`, color: C.ink }}>
          ← All cards
        </button>
      </div>
      <div className={`grid gap-3 md:grid-cols-2 ${steps.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
        {steps.map((s, i) => (
          <StepBox key={s.title} n={i + 1} title={s.title} colour={STEP_COLOURS[i]} state={s.done ? "done" : i === now ? "now" : i < now ? "now" : "later"}>
            {s.body}
          </StepBox>
        ))}
      </div>
      <p role="status" className="text-base" style={{ color: C.orange }}>
        {copied === "no" ? "This device would not copy. Select the words in the box and copy them yourself." : ""}
      </p>
      {whole && (
        <div role="dialog" aria-modal="true" aria-label="The whole prompt" className="fixed inset-0 z-50 grid place-items-center p-4" style={{ background: "rgba(0,0,0,0.72)" }} onClick={() => setWhole(false)}>
          <div className="flex w-full max-w-2xl flex-col gap-3 p-5" style={{ background: C.panel, border: `1px solid ${C.line}`, borderRadius: 10, maxHeight: "85vh" }} onClick={(e) => e.stopPropagation()}>
            <h3 className="text-xl">The whole prompt</h3>
            <div className="overflow-y-auto p-4 text-base" style={{ ...box, whiteSpace: "pre-wrap", lineHeight: 1.6, overflowWrap: "anywhere", userSelect: "text" }}>
              {text}
            </div>
            <div className="flex flex-wrap gap-3">
              <div className="w-48">
                <Go colour={C.aqua} disabled={needsCode && !code} onClick={doCopy}>
                  {copied === "yes" ? "Copied ✓" : "Copy prompt"}
                </Go>
              </div>
              <div className="w-32">
                <Go colour={C.ink} onClick={() => setWhole(false)}>
                  Close
                </Go>
              </div>
            </div>
          </div>
        </div>
      )}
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
