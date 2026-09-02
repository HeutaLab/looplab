import ampArt from "../art/amp.jpg";
import cadenceArt from "../art/cadence.jpg";
import echoArt from "../art/echo.jpg";
import octaveArt from "../art/octave.jpg";
import reverbArt from "../art/reverb.jpg";
import samArt from "../art/sample-sam.jpg";
import synthiaArt from "../art/synthia.jpg";

/* The crew, one mentor per Studio level.
 *
 * The mapping is taken from what each level's stages and goals actually do,
 * not from the level's title and not from the handoff's cast list — where the
 * two disagreed, the code won. Octave owns loops in the handoff, but the level
 * that teaches `live_loop` is level 5, and level 5 is Cadence's by her own
 * brief; so Octave's row names `3.times do`, which is the keyword his level
 * really uses. A mentor whose row named a keyword their level never runs would
 * be teaching the wrong thing on the map itself.
 *
 * `token` is the code the level teaches, set in the code face. It is the same
 * job the old list did with lv.blurb — what identifies a level is the code it
 * teaches — so the mentor line replaces that blurb rather than sitting next to
 * it and saying the same thing twice in two voices.
 *
 * `locked` says how to get in, in the mentor's own voice. It is visible text,
 * not a screen-reader aside: a child who cannot get past a row is exactly the
 * child who needs to read why.
 */
export const CREW = [
  {
    art: reverbArt,
    name: "Reverb",
    token: "play + sleep",
    blurb: "Every note is a number. I'll count the gaps.",
    locked: "",
    alt: "a robot with a screen face, equalizer-bar eyes and a smile",
  },
  {
    art: octaveArt,
    name: "Octave",
    token: "3.times do",
    blurb: "Write the pattern once. The loop does the repeating.",
    locked: "Three stars with Reverb, then come and see me.",
    alt: "an owl in spiral goggles with cassette tapes across its chest",
  },
  {
    art: samArt,
    name: "Sample Sam",
    token: "sample",
    blurb: "Kick, hat, snare, hat — all real sample names.",
    locked: "Three stars with Octave and I'll unpack the drums.",
    alt: "a hedgehog whose quills are rainbow patch cables",
  },
  {
    art: synthiaArt,
    name: "Synth-ia",
    token: "use_synth",
    blurb: "Pick your sound: buzzy saw, game-y square, dreamy bell.",
    locked: "Three stars with Sample Sam, then pick your sound.",
    alt: "a hooded wizard playing a glowing keytar",
  },
  {
    art: cadenceArt,
    name: "Cadence",
    token: "live_loop",
    blurb: "Take your time: drums and bass, four beats each.",
    locked: "Three stars with Synth-ia and we'll run two loops.",
    alt: "a capybara in a hoodie at a keyboard, wearing headphones",
  },
  {
    art: echoArt,
    name: "Echo & BPM",
    token: "use_bpm + choose",
    blurb: "Set the tempo first — then let the notes surprise you.",
    locked: "Three stars with Cadence, then set the tempo.",
    alt: "a cat beside a metronome",
  },
];

/* Amp is the only one of the handoff's other characters who is already in the
   game: he IS the crowd meter on the booth's HUD rail, so putting his face on
   the Club door is describing the room, not promising one. The rest of the
   cast — Glitch, the rival battles, DJ Shadow Master holding the decks — have
   no screens behind them yet, and a locked row for a mentor a child can never
   meet is a dead end wearing a story. They go on the map when they exist. */
export const AMP = { art: ampArt, alt: "Amp, an amplifier with a face" };
