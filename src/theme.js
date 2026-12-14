export const LEAD = 1.6;

/* One voice for the whole product, on every device it runs on. The faces are
   bundled with the app (see src/index.css) rather than borrowed from the
   operating system, so an iPad, a Chromebook and a Windows laptop show the
   same screen. The stacks below are only what renders in the moment before
   the file loads, or if it fails to. */
export const TYPE = {
  ui: '"Atkinson Hyperlegible Next", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  code: '"JetBrains Mono", ui-monospace, "SF Mono", Menlo, Consolas, "Courier New", monospace',
};

export const C = {
  bg: "#15181b",
  panel: "#22272b",
  panel2: "#30373c",
  line: "#485158",
  ink: "#f5f4ed",
  dim: "#b4bec3",
  pink: "#ff4386",
  yellow: "#ffc45f",
  aqua: "#6de0e7",
  violet: "#b7a4ef",
  orange: "#ffad70",
  green: "#c9ef78",
  red: "#ff7774",
};

export const LANES = [C.pink, C.orange, C.yellow, C.aqua, C.violet];

/* The Club floor, per the "In the Club" handoff.

   Amber is the thing you write; the lanes stay clear of it. Red is free for
   the fault again because no lane is red. Note ink is the dark the tokens
   print their token in. */
export const CLUB = {
  void: "#101315",
  glow: "#20272b",   /* the panel glow behind the highway side */
  ink: "#f3eee4",
  dim: "#c9c3d4",
  noteInk: "#0c0910",
  write: "#ffb703",  /* amber — the hole, the chips, the TYPE IT boxes */
  writeInk: "#120c00",
  sour: "#ff2d1a",
  ok: "#7dffb3",
  okBorder: "#d2ffe6",
};

/* One colour per lane, in track order. Each lane is a fill, a lighter border
   and a darker shadow, because the notes are tiles with a hard drop shadow
   rather than flat discs. */
export const CHANNEL = ["#ece7f2", "#4ab8f0", "#b085ff", "#ff7fb0", "#7dffb3"];
export const CHANNEL_EDGE = ["#ffffff", "#a8dcf8", "#d8c4ff", "#ffc2da", "#d2ffe6"];
export const CHANNEL_SHADOW = ["#8d87a0", "#22688e", "#6a4bad", "#a8446e", "#3f8c63"];

export const DRUMS = ["bd_haus", "sn_dolf", "drum_cymbal_closed"];

export const DRUM_EMOJI = { bd_haus: "🦶", sn_dolf: "🥁", drum_cymbal_closed: "✨" };

/* ---------- tiny Sonic Pi interpreter ---------- */

export const tokColor = { kw: "#c5b5ff", num: C.yellow, sym: C.aqua };

/* Phase screens split in two on a large screen. A phone keeps the single
   stacked column it always had; from lg up, the parts a player watches — the
   mentor, the note highway, the goals — sit beside the parts they edit, so
   nobody has to scroll between hearing a change and making one. The watch
   column sticks, because the highway is what you look at while typing. */
export const PHASE = {
  "gap-3": {
    grid: "flex flex-col gap-3 lg:grid lg:grid-cols-2 lg:items-start lg:gap-5",
    watch: "flex flex-col gap-3 lg:sticky lg:top-4",
    edit: "flex flex-col gap-3 lg:min-w-0",
  },
  "gap-2": {
    grid: "flex flex-col gap-2 lg:grid lg:grid-cols-2 lg:items-start lg:gap-5",
    watch: "flex flex-col gap-2 lg:sticky lg:top-4",
    edit: "flex flex-col gap-2 lg:min-w-0",
  },
};
