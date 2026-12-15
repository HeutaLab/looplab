/* One score out of 500 and eight certificates, both worked out from the saved
   work every time. Nothing stores a total, so nothing can disagree with it. */
import { LEVELS } from "../data/levels.js";
import { TRACKS } from "../data/tracks.js";
import { changed, readTrack } from "../engine/readTrack.js";
import { liveTracks } from "./work.js";

export const STAR = 10;
export const MEDAL = { bronze: 10, silver: 20, gold: 30 };
export const STEPS = [
  { id: "made", points: 30, label: "Make your own track in Sonic Pi" },
  { id: "asked", points: 10, label: "Bring back Gemini's feedback" },
  { id: "decided", points: 20, label: "Decide what to do about it, and say why" },
  { id: "remixed", points: 20, label: "Remix your track" },
];
export const MIN_REASON = 12;

/* The kind of track: one they started, or a remix of something else. */
export const isRemix = (t) => !!t.from;
/* Measured against the code as it was when the remix began, not as it is now. */
export const remixChange = (t) => changed(t.base || "", t.code || "");

export function artistSteps(tracks) {
  const live = liveTracks(tracks);
  return {
    made: live.some((t) => !isRemix(t) && readTrack(t.code).ready),
    asked: live.some((t) => t.feedback),
    decided: live.some((t) => t.feedback && t.decision && String(t.why || "").trim().length >= MIN_REASON),
    remixed: live.some((t) => isRemix(t) && readTrack(t.code).ready && remixChange(t).added >= 2),
  };
}

export function scoreOf({ stars, records, tracks }) {
  const steps = artistSteps(tracks);
  const studio = stars.reduce((s, n) => s + n * STAR, 0);
  const club = TRACKS.reduce((s, t) => s + (MEDAL[records[t.id]] || 0), 0);
  const own = STEPS.reduce((s, x) => s + (steps[x.id] ? x.points : 0), 0);
  return { studio, club, own, total: studio + club + own };
}
export const MAX = {
  studio: LEVELS.length * 3 * STAR,
  club: TRACKS.length * MEDAL.gold,
  own: STEPS.reduce((s, x) => s + x.points, 0),
};
MAX.total = MAX.studio + MAX.club + MAX.own;

export const CERTS = [
  ...LEVELS.map((lv, i) => ({ id: `level-${lv.id}`, kind: "level", level: i, title: lv.title, how: "Earn 3 stars" })),
  { id: "club", kind: "club", title: "The Club", how: `Win a medal on all ${TRACKS.length} records` },
  { id: "artist", kind: "artist", title: "Own Tracks", how: `Finish all ${STEPS.length} steps` },
];

export function earned(id, { stars, records, tracks }) {
  const c = CERTS.find((x) => x.id === id);
  if (!c) return false;
  if (c.kind === "level") return stars[c.level] >= 3;
  if (c.kind === "club") return TRACKS.every((t) => records[t.id]);
  return Object.values(artistSteps(tracks)).every(Boolean);
}

export const clubDone = (records) => TRACKS.every((t) => records[t.id]);
