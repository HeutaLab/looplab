import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { classroom, teacherApi } from "../state/classroom.js";
import { C } from "../theme.js";
import { BigButton } from "../ui/controls.jsx";
import { ClassView } from "./ClassView.jsx";
import { CreanceView } from "./CreanceView.jsx";
import { PupilView } from "./PupilView.jsx";
import { SetUp } from "./SetUp.jsx";
import { TryView } from "./TryView.jsx";
import { rowOf } from "./rows.js";
import "./teacher.css";

/* Kept for this tab only, so a refresh does not ask again and closing it does. */
const KEY = "looplab:teacher";
const remembered = () => {
  try {
    return sessionStorage.getItem(KEY) || "";
  } catch (e) {
    return "";
  }
};
const remember = (v) => {
  try {
    v ? sessionStorage.setItem(KEY, v) : sessionStorage.removeItem(KEY);
  } catch (e) {}
};

export default function Teacher() {
  const [password, setPassword] = useState(remembered);
  const [classes, setClasses] = useState(null);
  const [view, setView] = useState("class"); // class | try | creance | setup
  const [classId, setClassId] = useState(null);
  const [data, setData] = useState(null);
  const [pupilId, setPupilId] = useState(null);
  const [error, setError] = useState("");
  const api = useMemo(() => teacherApi(password), [password]);

  const failed = useCallback((e) => {
    if (e.status === 401) {
      remember("");
      setPassword("");
      setClasses(null);
    }
    setError(e.message);
  }, []);

  const loadClasses = useCallback(async () => {
    const r = await api.classes();
    setClasses(r.classes);
    return r.classes;
  }, [api]);

  useEffect(() => {
    document.title = "LoopLab teacher pages";
    if (!password) return;
    loadClasses().then(
      (cs) => {
        remember(password);
        setError("");
        setClassId((id) => id ?? (cs[0] ? cs[0].id : null));
        if (!cs.length) setView("setup");
      },
      failed
    );
  }, [password]);

  const wanted = useRef(null);
  wanted.current = classId;
  const loadWork = useCallback(async () => {
    if (!classId) return;
    try {
      const r = await api.work(classId);
      if (wanted.current !== classId) return; // they have moved to another class since
      setData({ ...r, at: Date.now() });
      setError("");
    } catch (e) {
      failed(e);
    }
  }, [api, classId]);

  /* Live enough to glance at during a lesson, and quiet when the tab is not showing. */
  useEffect(() => {
    if (!classes || !classId || view !== "class") return;
    loadWork();
    const t = setInterval(() => document.visibilityState === "visible" && loadWork(), 30000);
    return () => clearInterval(t);
  }, [classes, classId, view, loadWork]);

  const shown = data && data.class.id === classId ? data : null;
  const rows = useMemo(() => (shown ? shown.pupils.map(rowOf) : []), [shown]);
  const pupil = rows.find((r) => r.id === pupilId);

  /* A mark shows at once and is put back if the save fails. */
  const setMark = async (id, ref, mark) => {
    const before = data;
    setData((d) => ({
      ...d,
      pupils: d.pupils.map((p) => {
        if (p.id !== id) return p;
        const marks = { ...p.marks };
        if (mark === null) delete marks[ref];
        else marks[ref] = mark;
        return { ...p, marks };
      }),
    }));
    try {
      await api.mark(id, ref, mark);
    } catch (e) {
      setData(before);
      failed(e);
    }
  };

  if (!password || !classes) return <SignIn error={error} busy={!!password && !error} onPassword={(p) => { setError(""); setPassword(p); }} />;

  return (
    <div className="teacher">
      <header>
        <h1>
          Loop<span style={{ color: C.pink }}>Lab</span> <small>Teacher</small>
        </h1>
        <nav aria-label="Classes">
          {classes.map((c) => (
            <button
              key={c.id}
              aria-current={view === "class" && c.id === classId ? "page" : undefined}
              onClick={() => {
                setClassId(c.id);
                setPupilId(null);
                setView("class");
              }}
            >
              {c.name}
            </button>
          ))}
          <button aria-current={view === "try" ? "page" : undefined} onClick={() => setView("try")}>
            Try it as a pupil
          </button>
          <button aria-current={view === "creance" ? "page" : undefined} onClick={() => setView("creance")}>
            Creance
          </button>
          <button aria-current={view === "setup" ? "page" : undefined} onClick={() => setView("setup")}>
            Set up classes
          </button>
        </nav>
        <div className="t-links">
          <a href="/" target="_blank" rel="noreferrer">
            Open LoopLab
          </a>
          <button
            onClick={() => {
              remember("");
              setPassword("");
              setClasses(null);
              setData(null);
            }}
          >
            Sign out
          </button>
        </div>
      </header>
      {error && (
        <p role="alert" className="t-error">
          {error}
        </p>
      )}
      <main>
        {view === "setup" ? (
          <SetUp
            api={api}
            classes={classes}
            reload={loadClasses}
            onOpen={(id) => {
              setClassId(id);
              setPupilId(null);
              setView("class");
            }}
          />
        ) : view === "try" ? (
          <TryView
            api={api}
            save={classroom.save}
            classes={classes}
            reload={loadClasses}
            onOpen={(id) => {
              setClassId(id);
              setPupilId(null);
              setView("class");
            }}
          />
        ) : view === "creance" ? (
          <CreanceView api={api} classes={classes} onSetUp={() => setView("setup")} />
        ) : !shown ? (
          <p>Loading…</p>
        ) : pupil ? (
          <PupilView key={pupil.id} api={api} row={pupil} cls={shown.class} onMark={setMark} onBack={() => setPupilId(null)} reload={loadWork} />
        ) : (
          <ClassView cls={shown.class} rows={rows} at={shown.at} onRefresh={loadWork} onPupil={(id) => { setPupilId(id); window.scrollTo(0, 0); }} onMark={setMark} />
        )}
      </main>
    </div>
  );
}

function SignIn({ onPassword, error, busy }) {
  const [v, setV] = useState("");
  return (
    <div className="teacher">
      <form
        className="t-signin"
        onSubmit={(e) => {
          e.preventDefault();
          if (v) onPassword(v);
        }}
      >
        <h1>LoopLab teacher pages</h1>
        <label htmlFor="t-pass">Teacher password</label>
        <input id="t-pass" type="password" autoComplete="current-password" value={v} onChange={(e) => setV(e.target.value)} autoFocus />
        {error && (
          <p role="alert" className="t-error">
            {error}
          </p>
        )}
        <div>
          <BigButton color={C.aqua} disabled={!v || busy}>
            {busy ? "Checking…" : "Sign in"}
          </BigButton>
        </div>
        <a href="/">Back to the game</a>
      </form>
    </div>
  );
}
