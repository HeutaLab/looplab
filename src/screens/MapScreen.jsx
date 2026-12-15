import React, { useEffect, useState } from "react";
import { AMP, CREW } from "../data/crew.js";
import { LEVELS } from "../data/levels.js";
import { TRACK_LEVELS, TRACKS, levelsDone, trackOpen } from "../data/tracks.js";
import { C, CHANNEL, CLUB, TYPE } from "../theme.js";
import { Chip, Mentor, Rule, Stars } from "../ui/controls.jsx";
import { CERTS, MAX, scoreOf } from "../state/score.js";
import { liveTracks } from "../state/work.js";

export function MapScreen({ stars, records, loaded, persist, playerName, onOpen, onClub, onReport, onSwitch, onHoldStart, onHoldEnd, work, session, sync, onSignInAgain, tracksOpen, onTracks }) {
  const clubOpen = stars[1] >= 3;
  const medals = TRACKS.filter((t) => records[t.id]).length;
  const myTracks = liveTracks(work.tracks).length;
  const total = scoreOf(work).total;
  const wonCerts = CERTS.filter((c) => work.certs[c.id]).length;
  /* Counted over the crate, not over what is saved: a child can still hold
     gold on a record that has since left the shelf. */
  const golds = TRACKS.filter((t) => records[t.id] === "gold").length;
  /* The crate grows with the Studio, so the door says how much of it is
     open — a child can see that finishing a level opens a record. */
  const openTracks = TRACKS.filter((_, i) => trackOpen(i, stars, records)).length;
  /* "finish Studio levels to open more" was true and useless: the crate opens
     at 5 finished levels and again at 6, so a child who finished a third and a
     fourth watched the counter sit still. This says how many are actually
     left. */
  const doneLevels = levelsDone(stars);
  const nextGate = TRACK_LEVELS.filter((n) => n > doneLevels).sort((a, b) => a - b)[0];
  const toNextRecord = nextGate ? nextGate - doneLevels : 0;
  /* Met, not mastered. A child who has Reverb's level open has met Reverb,
     whether or not they have earned a star from him yet — counting stars would
     say "0 of 6 met" with his face on the screen. */
  const met = CREW.filter((_, i) => i === 0 || stars[i - 1] >= 3).length;
  /* Where the child is: the first level they have not finished. Not "in
     session" — nothing is running — just the one they are up to. */
  const now = LEVELS.findIndex((_, i) => (i === 0 || stars[i - 1] >= 3) && stars[i] < 3);

  /* Tapping a locked mentor used to do nothing at all. The reason is written
     in the row where everyone can read it, and this repeats it to a screen
     reader on the tap, so the row answers instead of swallowing the press. */
  const [said, setSaid] = useState("");
  /* Two things this has to survive. Pressing the same locked row twice sets an
     identical string, React bails out, the text node never changes and a live
     region only speaks on mutation — so the second press was silent, and the
     child pressing twice is the one who missed it the first time. And left
     standing, the sentence sits in the reading order for the rest of the visit
     with nothing around it. So: alternate an inaudible trailing space, and
     clear it once it has been read. */
  const say = (msg) => setSaid((s) => (s.trimEnd() === msg ? msg + " " : msg));
  useEffect(() => {
    if (!said) return;
    const t = setTimeout(() => setSaid(""), 4000);
    return () => clearTimeout(t);
  }, [said]);

  return (
    <div className="studio-map flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1 pt-2">
        <div>
          <h1
            className="text-4xl font-semibold"
            style={{ letterSpacing: "-0.02em", WebkitTouchCallout: "none", WebkitUserSelect: "none", userSelect: "none" }}
            onPointerDown={onHoldStart}
            onPointerUp={onHoldEnd}
            onPointerLeave={onHoldEnd}
            onPointerCancel={onHoldEnd}
            onContextMenu={(e) => e.preventDefault()}
          >
            Loop<span style={{ color: C.pink }}>Lab</span>
          </h1>
          <div className="mt-0.5 text-sm" style={{ color: C.dim }}>
            Learn to code music — then DJ the club
          </div>
        </div>
        {playerName && (
          <button onClick={onReport} className="text-left md:text-right" aria-label={`${playerName}: ${total} points, ${wonCerts} certificate${wonCerts === 1 ? "" : "s"}. Open my progress`}>
            <span className="block text-[11px] font-bold uppercase" style={{ color: C.yellow, letterSpacing: "0.16em" }}>
              Playing · {playerName}
              {session && ` · ${session.cls}`}
            </span>
            <span className="block text-sm tabular-nums" style={{ color: C.ink }}>
              {total} of {MAX.total} points · {wonCerts} of {CERTS.length} certificates
            </span>
          </button>
        )}
      </div>
      <Mentor live={false} text="Train in the Studio, then take the booth in The Club: fix real dance tracks, then perform them live and keep the crowd jumping. Let's go!" />

      <div className="flex items-baseline justify-between gap-3">
        <Rule>Your crew</Rule>
        <span className="shrink-0 text-[11px]" style={{ color: C.dim }}>
          {met} of {CREW.length} met
        </span>
      </div>

      {/* Six levels, six people. The row still leads with the code the level
          teaches — that is what tells one level from another — but it is now
          somebody's line rather than a label, so the map reads as a crew you
          are working through rather than a list of topics.

          Column-major on a wide screen, so reading down a column follows the
          curriculum and the tab order follows the eye. */}
      <ul role="list" className="grid grid-cols-1 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none lg:grid-rows-3 lg:gap-x-6">
        {CREW.map((m, i) => {
          const unlocked = i === 0 || stars[i - 1] >= 3;
          const st = stars[i];
          const isNow = i === now;
          const lv = LEVELS[i];
          return (
            <li key={lv.id}>
              <button
                /* Locked rows stay focusable and keep aria-disabled rather than
                   taking the disabled attribute: disabled makes the row
                   unreachable by keyboard, so the child who most needs to hear
                   why it is shut is the one who cannot get to it. */
                aria-disabled={!unlocked || undefined}
                aria-current={isNow ? "step" : undefined}
                onClick={() => (unlocked ? onOpen(i) : say(`${m.name} is locked. ${m.locked}`))}
                className="flex h-full w-full items-center gap-3 py-2.5 pl-4 pr-2 text-left"
                style={{
                  borderLeft: `2px solid ${st >= 3 ? C.green : isNow ? C.pink : unlocked ? CHANNEL[i % CHANNEL.length] : C.line}`,
                  borderBottom: `1px solid ${C.line}`,
                  minHeight: 64,
                }}
              >
                <img
                  src={m.art}
                  alt=""
                  width={46}
                  height={46}
                  style={{
                    width: 46,
                    height: 46,
                    flexShrink: 0,
                    borderRadius: 8,
                    objectFit: "cover",
                    border: `1px solid ${st >= 3 ? C.green : isNow ? C.pink : unlocked ? C.line : "transparent"}`,
                    /* Greyed, not faded. An opacity on the row would take the
                       text and the focus ring down with it, and locked text at
                       45% measures 2.4:1 — below anything readable. */
                    filter: unlocked ? "none" : "grayscale(0.9)",
                  }}
                />
                <span className="min-w-0 flex-1">
                  <span className="block" style={{ fontSize: 16, fontWeight: 600, color: unlocked ? C.ink : C.dim, letterSpacing: "0.006em" }}>
                    {/* The level number stays, quietly. The map is people now,
                        so a row is "Sample Sam", not "Level 3: Drum Machine" —
                        but a teacher saying "open level 3" still has something
                        to point at. */}
                    <span className="tabular-nums" style={{ fontFamily: TYPE.code, fontSize: 13, fontWeight: 500, color: C.dim }}>
                      {i + 1}
                      {"  "}
                    </span>
                    {m.name}
                    <span style={{ fontFamily: TYPE.code, fontSize: 13, fontWeight: 500, color: unlocked ? (isNow ? C.pink : C.aqua) : C.dim }}>
                      {" · "}
                      {m.token}
                    </span>
                    {isNow && (
                      <span
                        className="ml-2 align-middle text-[11px] font-semibold uppercase"
                        /* nowrap or the separator wraps off on its own and the
                           row ends on a dangling middot */
                        style={{ color: C.pink, letterSpacing: "0.12em", whiteSpace: "nowrap" }}
                      >
                        · You're here
                      </span>
                    )}
                  </span>
                  <span className="block" style={{ fontSize: 14, color: C.dim, lineHeight: 1.45, maxWidth: "56ch" }}>
                    {unlocked ? m.blurb : m.locked}
                  </span>
                </span>
                {/* A word, not a padlock. Greyscale and a glyph are both
                    invisible to a child who cannot see colour or is on a washed
                    -out classroom screen; the word is not. */}
                {unlocked ? (
                  <Stars n={st} />
                ) : (
                  <span className="shrink-0 text-[11px] font-semibold uppercase" style={{ fontFamily: TYPE.code, color: C.dim, letterSpacing: "0.1em" }}>
                    Locked
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      <p role="status" aria-live="polite" className="sr-only">
        {said}
      </p>

      <Rule>The Club</Rule>
      {/* The door shows the room behind it: this is the only thing on the map
          painted in the floor's colours, so arriving at the booth is not a
          surprise. Amp is on it because he is genuinely in there — he is the
          crowd meter on the booth's rail, not a promise of a screen to come. */}
      <button
        onClick={() => (clubOpen ? onClub() : say("The Club is locked. Three stars with Octave to get past the bouncer."))}
        aria-disabled={!clubOpen || undefined}
        className="flex items-center gap-3 p-4 text-left"
        style={{
          background: clubOpen ? CLUB.void : "#202529",
          border: `1px solid ${clubOpen ? CLUB.ink : C.line}`,
          borderRadius: 4,
        }}
      >
        <img
          src={AMP.art}
          alt=""
          width={52}
          height={52}
          style={{
            width: 52,
            height: 52,
            flexShrink: 0,
            borderRadius: 6,
            objectFit: "cover",
            border: `1px solid ${clubOpen ? CLUB.ink : C.line}`,
            filter: clubOpen ? "none" : "grayscale(0.9)",
          }}
        />
        <span className="min-w-0 flex-1">
          <span className="block text-lg font-semibold" style={{ color: clubOpen ? CLUB.ink : C.dim, letterSpacing: "0.006em" }}>
            Enter The Club
          </span>
          <span className="mt-0.5 block text-xs" style={{ color: clubOpen ? CLUB.dim : C.dim }}>
            {clubOpen
              ? openTracks < TRACKS.length
                ? `${openTracks} of ${TRACKS.length} records open · ${toNextRecord} more Studio level${toNextRecord === 1 ? "" : "s"} to open the next one`
                : `All ${TRACKS.length} records open · ${golds} gold${golds === 1 ? "" : "s"}`
              : "Three stars with Octave to get past the bouncer"}
          </span>
        </span>
      </button>

      <Rule>Own Tracks</Rule>
      <button
        onClick={() => (tracksOpen ? onTracks() : say("Own Tracks is locked. Win a medal on every Club record to open it."))}
        aria-disabled={!tracksOpen || undefined}
        className="p-4 text-left"
        style={{ background: tracksOpen ? C.panel : "#202529", border: `1px solid ${tracksOpen ? C.pink : C.line}`, borderRadius: 4 }}
      >
        <span className="block text-lg font-semibold" style={{ color: tracksOpen ? C.ink : C.dim }}>
          Make your own tracks
        </span>
        <span className="mt-0.5 block text-sm" style={{ color: C.dim }}>
          {tracksOpen
            ? myTracks
              ? `${myTracks} track${myTracks === 1 ? "" : "s"} so far. Write in the real Sonic Pi, ask Gemini, remix.`
              : "Write one in the real Sonic Pi, get Gemini's feedback, then remix it."
            : `Win a medal on all ${TRACKS.length} Club records to open it. You have ${medals}.`}
        </span>
      </button>
      <div className="text-xs" style={{ color: C.dim, lineHeight: 1.5, maxWidth: "62ch" }}>
        Everything here is real <span style={{ color: C.aqua, fontFamily: TYPE.code }}>Sonic Pi</span> — real synth names, real sample names, real live
        loops. Copy any track and run it in the free desktop app.
      </div>
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <Chip small onClick={onReport}>
          My progress
        </Chip>
        <span className="flex-1" />
        <Chip small onClick={onSwitch}>
          {session ? "Sign out" : "Switch player"}
        </Chip>
        <span className="text-[11px]" style={{ color: !loaded ? C.dim : persist === false ? C.orange : C.dim }}>
          {!loaded
            ? "Loading your progress…"
            : session
            ? { saving: "Saving to your class…", saved: "Saved to your class", offline: "No internet: saved on this device, and sent when it is back", signin: "" }[sync] ?? ""
            : persist === false
            ? "This browser won't let the game save — your stars will vanish on reload"
            : "Progress saved on this device"}
        </span>
        {session && sync === "signin" && (
          <span role="alert" className="flex items-center gap-2 text-sm font-bold" style={{ color: C.orange }}>
            Your class code has changed.
            <Chip small onClick={onSignInAgain}>
              Sign in again
            </Chip>
          </span>
        )}
      </div>
      {/* The teacher pages, asked for on the home screen by Glenn, 15 Dec 2026. */}
      <div>
        <a href="/teacher" className="inline-flex items-center text-sm underline" style={{ color: C.dim, minHeight: 44 }}>
          Teacher settings
        </a>
      </div>
    </div>
  );
}

/* ---------- learning level screen (unchanged flow) ---------- */
