import { useState, useRef, useEffect } from "react";
import { classroom } from "./classroom.js";
import { profiles, device } from "./profiles.js";
import { CLASS_KEY, DEFAULT_PIN, parse, store } from "./storage.js";
import { addToLog, emptyWork, hasWork, mergeWork, readWork } from "./work.js";

const SOON = 1500; // a star, a medal, a saved track
const LATER = 15000; // half-typed code and time spent
const RETRY = 20000;

/* Who is playing, what they have done, and what they had half-finished.

   There are two kinds of player. One made on this device stays on this device:
   nothing about them is ever sent. One who signed in with a class code has the
   same copy here, plus one on the class server, so their work follows them to
   any device and their teacher can see it.

   `onNoPlayers` fires when this device has never been used, so the app can
   open the launch screen without this hook needing to know what a screen is. */
export function usePlayers({ onNoPlayers }) {
  const [work, setWork] = useState(emptyWork);
  const [loaded, setLoaded] = useState(false);
  const [persist, setPersist] = useState(null); // null = not tried yet, false = nothing can store it
  const [players, setPlayers] = useState([]);
  const [playerId, setPlayerId] = useState(null);
  const draftTimer = useRef(null);
  /* Volume belongs to the machine and the room, not to whoever is holding it,
     so it lives with the device settings beside the teacher PIN. */
  const [volume, setVolume] = useState(0.6);
  const [muted, setMuted] = useState(false);
  const [askHeadphones, setAskHeadphones] = useState(false);
  const [pin, setPin] = useState(DEFAULT_PIN);
  const [openTracksHere, setOpenTracksHere] = useState(false);

  /* The class side. `session` is the class, code and name typed at sign-in;
     `link` is which server copy this device last saw. */
  const [session, setSession] = useState(null);
  const [sync, setSync] = useState("off"); // off | saving | saved | offline | signin
  const link = useRef({ rev: 0, born: null });
  const sessionRef = useRef(null);
  const workRef = useRef(work);
  workRef.current = work;
  const sent = useRef("");
  const sending = useRef(null);
  const due = useRef({ timer: null, at: Infinity });

  const player = session ? { id: session.id, name: session.name } : players.find((p) => p.id === playerId) || null;
  const name = player ? player.name : "";

  const open = (id, data) => {
    const w = readWork(data);
    workRef.current = w;
    setWork(w);
    setPlayerId(id);
  };

  /* ---------- the class copy ---------- */

  function pushIn(ms) {
    if (!sessionRef.current) return;
    const at = Date.now() + ms;
    if (due.current.timer && due.current.at <= at) return;
    clearTimeout(due.current.timer);
    due.current = { at, timer: setTimeout(() => push(), ms) };
  }

  async function push({ closing = false } = {}) {
    clearTimeout(due.current.timer);
    due.current = { timer: null, at: Infinity };
    const s = sessionRef.current;
    if (!s) return true;
    if (sending.current && !closing) {
      await sending.current;
      if (sessionRef.current !== s) return true;
    }
    const data = workRef.current;
    const text = JSON.stringify(data);
    if (text === sent.current) return true;
    if (closing && text.length > 55000) return false; // past what a closing page may send
    const go = (async () => {
      setSync("saving");
      try {
        const r = await classroom.save(s, { rev: link.current.rev, born: link.current.born, data }, closing);
        if (sessionRef.current !== s) return true;
        link.current = { rev: r.rev, born: r.born };
        sent.current = text;
        keepHere(s, workRef.current);
        takeClass(s, r);
        setSync("saved");
        return true;
      } catch (e) {
        if (sessionRef.current !== s) return true;
        if (e.status === 409) {
          takeServer(s, e.body);
          takeClass(s, e.body);
          setSync("saved");
          if (JSON.stringify(workRef.current) !== sent.current) pushIn(400);
          return true;
        }
        if (e.status === 401 || e.status === 403) setSync("signin");
        else {
          setSync("offline");
          pushIn(RETRY);
        }
        return false;
      }
    })();
    sending.current = go;
    const ok = await go;
    if (sending.current === go) sending.current = null;
    return ok;
  }

  /* A copy arrived from the server. Normally the two are merged. If the copy
     this device knew is gone, a teacher cleared it, so the old one here goes
     too rather than bringing everything back. */
  function takeServer(s, r) {
    const cleared = link.current.born && link.current.born !== r.born;
    const next = cleared ? readWork(r.data) : r.data ? mergeWork(workRef.current, r.data) : workRef.current;
    link.current = { rev: r.rev, born: r.born };
    sent.current = r.data ? JSON.stringify(readWork(r.data)) : cleared ? JSON.stringify(next) : "";
    open(s.id, next);
    keepHere(s, next);
  }
  const keepHere = (s, data) => profiles.saveProgress(s.id, { ...data, link: link.current });
  function takeClass(s, r) {
    if (typeof r.openTracks === "boolean" && r.openTracks !== s.openTracks) {
      s.openTracks = r.openTracks;
      setSession({ ...s });
      store.set(CLASS_KEY, JSON.stringify(s));
    }
  }

  async function pull(s) {
    try {
      const r = await classroom.load(s);
      if (sessionRef.current !== s) return;
      takeServer(s, r);
      takeClass(s, r);
      setSync("saved");
      if (hasWork(workRef.current) && JSON.stringify(workRef.current) !== sent.current) pushIn(400);
    } catch (e) {
      if (sessionRef.current !== s) return;
      setSync(e.status === 401 || e.status === 403 ? "signin" : "offline");
    }
  }

  async function signIn({ cls, code, name: who }) {
    clearTimeout(draftTimer.current);
    if (sessionRef.current) await signOut();
    const s = { cls, code, name: who, id: `c:${cls}|${who}`.toLowerCase(), openTracks: false };
    const here = await profiles.progress(s.id);
    link.current = here.link || { rev: 0, born: null };
    sent.current = "";
    sessionRef.current = s;
    setSession(s);
    setSync("saving");
    open(s.id, here);
    await store.set(CLASS_KEY, JSON.stringify(s));
    await pull(s);
  }

  /* Reports whether the last save landed, so nobody walks away thinking work
     is with the teacher when it is only on this device. The copy here stays
     and is merged the next time they sign in on it. */
  async function signOut() {
    clearTimeout(draftTimer.current);
    const ok = await push();
    sessionRef.current = null;
    setSession(null);
    setSync("off");
    link.current = { rev: 0, born: null };
    sent.current = "";
    await store.del(CLASS_KEY);
    open(null, null);
    return ok;
  }

  /* ---------- launch ---------- */

  /* Fold any pre-profile progress into a first player, then open the most
     recent one. Nobody is asked "who are you?" twice in a lesson — the map
     header carries a visible "not you?" instead. */
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const d = await device.read();
        if (alive && d && d.pin) setPin(String(d.pin));
        // The refs that apply these live in useAudio; this hook only owns the
        // stored values and hands them over.
        if (alive && d && typeof d.volume === "number") setVolume(d.volume);
        if (alive && d && d.muted) setMuted(true);
        if (alive && d && d.openTracks) setOpenTracksHere(true);
        if (alive && !d.heardHeadphones) setAskHeadphones(true);
        await profiles.migrate();
        const list = await profiles.list();
        if (!alive) return;
        setPlayers(list);
        const s = parse(await store.get(CLASS_KEY), null);
        if (!alive) return;
        if (s && s.id && s.cls && s.name) {
          const here = await profiles.progress(s.id);
          if (!alive) return;
          link.current = here.link || { rev: 0, born: null };
          sessionRef.current = s;
          setSession(s);
          open(s.id, here);
          pull(s);
        } else if (list.length) {
          const last = [...list].sort((a, b) => (b.lastPlayed || 0) - (a.lastPlayed || 0))[0];
          const prog = await profiles.progress(last.id);
          if (!alive) return;
          open(last.id, prog);
        } else {
          onNoPlayers(); // first run on this device
        }
      } catch (e) {
        /* first run, or a corrupt save — start fresh rather than lock anyone out */
      }
      if (alive) setLoaded(true);
    })();
    return () => {
      alive = false;
    };
  }, []);

  // save whenever progress changes, and remember whether it really landed
  useEffect(() => {
    if (!loaded || !playerId) return;
    let alive = true;
    const s = sessionRef.current;
    const saved = s && s.id === playerId ? keepHere(s, work) : profiles.saveProgress(playerId, work);
    saved.then((ok) => {
      if (alive) setPersist(ok);
    });
    return () => {
      alive = false;
    };
  }, [work, loaded, playerId]);

  /* Something worth a mark goes up almost at once. Typing and time can wait,
     so a class of thirty is not thirty saves a second. */
  useEffect(() => {
    if (loaded) pushIn(SOON);
  }, [work.stars, work.records, work.tracks, work.certs]);
  useEffect(() => {
    if (loaded) pushIn(LATER);
  }, [work.inProgress, work.log]);

  /* A lid closing or an app switch is how most lessons end. */
  useEffect(() => {
    const hide = () => document.visibilityState === "hidden" && sessionRef.current && push({ closing: true });
    const back = () => sessionRef.current && pushIn(300);
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("online", back);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("online", back);
    };
  }, []);

  /* Persist the room's setting; applying it to the audio graph is the hook's job. */
  useEffect(() => {
    (async () => {
      try {
        const d = await device.read();
        await device.write({ ...d, volume, muted });
      } catch (e) {}
    })();
  }, [volume, muted]);

  /* ---------- changes ---------- */

  /* setStars(x) and setStars(fn), as the screens already call them. */
  const setter = (key) => (v) => setWork((w) => ({ ...w, [key]: typeof v === "function" ? v(w[key]) : v }));
  const setStars = setter("stars");
  const setRecords = setter("records");
  const setTracks = setter("tracks");
  const setCerts = setter("certs");
  const setDraft = (v) => setWork((w) => ({ ...w, inProgress: typeof v === "function" ? v(w.inProgress) : v, draftAt: Date.now() }));
  const clearWork = () => setWork(emptyWork());

  function note(key, field, by = 1) {
    setWork((w) => {
      const days = field === "secs" ? { ...w.days } : w.days;
      if (field === "secs") {
        const today = new Date().toLocaleDateString("en-CA"); // 2026-12-14, local
        days[today] = (days[today] || 0) + by;
      }
      return { ...w, days, log: addToLog(w.log, key, field, by) };
    });
  }

  /* Debounced, because this fires on every keystroke in the editor. A failed
     save must never interrupt play, so nothing here can throw into the UI. */
  function saveDraft(scope, id, data) {
    clearTimeout(draftTimer.current);
    draftTimer.current = setTimeout(() => {
      setDraft((d) => ({ ...d, [scope]: { ...(d[scope] || {}), [id]: data } }));
    }, 500);
  }
  function clearDraft(scope, id) {
    clearTimeout(draftTimer.current);
    setDraft((d) => {
      const next = { ...(d[scope] || {}) };
      delete next[id];
      return { ...d, [scope]: next };
    });
  }

  /* Switching player swaps the whole progress state, so two children on one
     machine never see each other's stars. */
  async function openPlayer(id) {
    clearTimeout(draftTimer.current); // half-typed code belongs to whoever typed it
    if (sessionRef.current) await signOut();
    open(id, await profiles.progress(id));
    await profiles.touch(id);
    setPlayers(await profiles.list());
  }
  async function addPlayer(n) {
    const p = await profiles.create(n);
    if (!p) return;
    setPlayers(await profiles.list());
    await openPlayer(p.id);
  }
  /* Renaming belongs here with the rest of the player data, rather than the
     app reaching in and setting the list itself. A class name is the
     teacher's to change. */
  async function renamePlayer(n) {
    if (!playerId || sessionRef.current) return;
    setPlayers((ps) => ps.map((p) => (p.id === playerId ? { ...p, name: n } : p)));
    await profiles.rename(playerId, n);
  }

  async function removePlayer(id) {
    await profiles.remove(id);
    const list = await profiles.list();
    setPlayers(list);
    if (id === playerId) {
      open(null, null);
      return true; // the caller sends them back to the launch screen
    }
    return false;
  }

  return {
    work, stars: work.stars, setStars, records: work.records, setRecords, loaded, persist,
    tracks: work.tracks, setTracks, certs: work.certs, setCerts, note, clearWork,
    players, playerId, player, name,
    draft: work.inProgress, saveDraft, clearDraft, setDraft,
    volume, setVolume, muted, setMuted, askHeadphones, setAskHeadphones,
    pin, setPin, openTracksHere, setOpenTracksHere,
    openPlayer, addPlayer, removePlayer, renamePlayer,
    session, sync, signIn, signOut, pushNow: push,
  };
}
