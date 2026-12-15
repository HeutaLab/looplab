/* Everything LoopLab remembers about one player, as one document.

   It was stars, medals and a draft. It is now also how long they spent and how
   many tries it took, their own tracks, and the day each certificate was won.
   A player without a class keeps it all on the device, as before. */
import { LEVELS } from "../data/levels.js";
import { mergeProgress } from "./progressCode.js";

export const MAX_TRACKS = 20;
export const MAX_CODE = 12000;
export const MAX_FEEDBACK = 4000;

const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});

export const emptyWork = () => ({ stars: LEVELS.map(() => 0), records: {}, inProgress: {}, draftAt: 0, log: {}, days: {}, tracks: [], certs: {} });

/* Any saved copy, old or damaged, made safe to open. */
export function readWork(raw) {
  const d = obj(raw);
  return {
    stars: LEVELS.map((_, i) => Math.max(0, Math.min(3, Number(d.stars && d.stars[i]) || 0))),
    records: obj(d.records),
    inProgress: obj(d.inProgress),
    draftAt: Number(d.draftAt) || 0,
    log: obj(d.log),
    days: obj(d.days),
    tracks: (Array.isArray(d.tracks) ? d.tracks : []).filter((t) => t && t.id),
    certs: obj(d.certs),
  };
}

export const hasWork = (d) =>
  d.stars.some((n) => n > 0) || Object.keys(d.records).length > 0 || d.tracks.length > 0 || Object.keys(d.log).length > 0;

const COUNTS = ["opens", "secs", "tries", "wrong", "plays"];

/* One thing happened on a level, a record or a track. */
export function addToLog(log, key, field, by = 1, at = new Date().toISOString()) {
  const cur = log[key] || {};
  return { ...log, [key]: { ...cur, first: cur.first || at, last: at, [field]: (cur[field] || 0) + by } };
}

/* Two copies of the same pupil's work, from two devices. Stars and medals only
   go up, tracks keep whichever version was edited last, and counts take the
   larger. Nothing a pupil did on either device is lost. */
export function mergeWork(mine, theirs) {
  const a = readWork(mine);
  const b = readWork(theirs);
  const { stars, records } = mergeProgress(a, b);
  const log = {};
  for (const k of new Set([...Object.keys(a.log), ...Object.keys(b.log)])) {
    const x = a.log[k] || {};
    const y = b.log[k] || {};
    const one = {};
    for (const c of COUNTS) if (x[c] || y[c]) one[c] = Math.max(x[c] || 0, y[c] || 0);
    const firsts = [x.first, y.first].filter(Boolean).sort();
    const lasts = [x.last, y.last].filter(Boolean).sort();
    log[k] = { ...one, first: firsts[0], last: lasts[lasts.length - 1] };
  }
  const days = { ...a.days };
  for (const [d, s] of Object.entries(b.days)) days[d] = Math.max(days[d] || 0, s);
  const byId = new Map(a.tracks.map((t) => [t.id, t]));
  for (const t of b.tracks) if (!byId.has(t.id) || String(t.at) > String(byId.get(t.id).at)) byId.set(t.id, t);
  const certs = { ...a.certs };
  for (const [id, d] of Object.entries(b.certs)) if (!certs[id] || d < certs[id]) certs[id] = d;
  const newer = a.draftAt >= b.draftAt ? a : b;
  return readWork({
    stars,
    records,
    log,
    days,
    certs,
    tracks: [...byId.values()].sort((x, y) => String(x.made).localeCompare(String(y.made))),
    inProgress: newer.inProgress,
    draftAt: newer.draftAt,
  });
}

/* Deleted tracks stay as an empty marker, or a second device would merge them
   straight back in. */
export const liveTracks = (tracks) => tracks.filter((t) => !t.gone);
