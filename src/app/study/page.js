"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { QUESTIONS, CATS, RESOURCES } from "./questions";

const EXAM_LEN = 20;
const SECONDS = 60;
const PASS = 0.8; // Resolución NT 003-2019, art. 21: at least 80% correct
const MISSED_KEY = "rd-study-missed-v1";

// Real exam simulation. INTRANT doesn't publish the exact count:
// 2026 prep sites report 40 questions / 45 min / 32 to pass; Resolución NT 003-2019
// says up to 30 questions, 1 minute each, 80% to pass.
const REAL_PASS = 0.8;
const REAL_FORMATS = [
  { id: "40", n: 40, minutes: 45, note: "What 2026 prep sites report" },
  { id: "30", n: 30, minutes: 30, note: "Official rule (NT 003-2019): up to 30, 1 min each" },
];

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function prepare(qs) {
  return qs.map((q) => {
    const order = shuffle(q.options.map((_, i) => i));
    return { ...q, order };
  });
}

function poolFor(track) {
  if (track === "all") return QUESTIONS;
  if (track === "gen") return QUESTIONS.filter((q) => q.cat === "gen");
  return QUESTIONS.filter((q) => q.cat === "gen" || q.cat === track);
}

const TRACKS = [
  { id: "gen", label: "Permiso", sub: "Common exam (the one in Moca)" },
  { id: "moto", label: "Moto 01", sub: "Common + motorcycle" },
  { id: "car", label: "Carro 02", sub: "Common + car" },
  { id: "all", label: "Todo", sub: "Everything" },
];

export default function Study() {
  const [track, setTrack] = useState("gen");
  const [mode, setMode] = useState(null); // "practice" | "exam" | "missed"
  const [qs, setQs] = useState([]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [left, setLeft] = useState(SECONDS);
  const [missed, setMissed] = useState([]);
  const [fmt, setFmt] = useState(REAL_FORMATS[0]);
  const [sel, setSel] = useState([]); // real exam: picked option per question (null = blank)
  const [flags, setFlags] = useState([]); // real exam: marked question indexes
  const [endsAt, setEndsAt] = useState(0);
  const timer = useRef(null);

  useEffect(() => {
    try {
      const m = JSON.parse(localStorage.getItem(MISSED_KEY) || "[]");
      setMissed(m);
    } catch {}
  }, []);

  const saveMissed = (next) => {
    setMissed(next);
    try {
      localStorage.setItem(MISSED_KEY, JSON.stringify(next));
    } catch {}
  };

  const counts = useMemo(
    () => Object.fromEntries(TRACKS.map((t) => [t.id, poolFor(t.id).length])),
    []
  );

  const start = (m) => {
    let list;
    if (m === "missed") list = QUESTIONS.filter((q) => missed.includes(q.id));
    else if (m === "exam") list = shuffle(poolFor(track)).slice(0, EXAM_LEN);
    else if (m === "real") list = shuffle(poolFor(track)).slice(0, fmt.n);
    else list = shuffle(poolFor(track));
    if (!list.length) return;
    setQs(prepare(list));
    setMode(m);
    setI(0);
    setPicked(null);
    setAnswers([]);
    setLeft(SECONDS);
    if (m === "real") {
      setSel(Array(list.length).fill(null));
      setFlags([]);
      setEndsAt(Date.now() + fmt.minutes * 60000);
      setLeft(fmt.minutes * 60);
    }
  };

  const finished = mode && i >= qs.length;
  const current = !finished && mode ? qs[i] : null;

  // exam timer
  useEffect(() => {
    clearInterval(timer.current);
    if (mode !== "exam" || finished) return;
    setLeft(SECONDS);
    timer.current = setInterval(() => {
      setLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer.current);
  }, [mode, i, finished]);

  // real exam: one clock for the whole test
  useEffect(() => {
    if (mode !== "real" || finished) return;
    const t = setInterval(() => {
      setLeft(Math.max(0, Math.round((endsAt - Date.now()) / 1000)));
    }, 1000);
    return () => clearInterval(t);
  }, [mode, finished, endsAt]);

  useEffect(() => {
    if (mode === "exam" && !finished && left === 0) answer(-1);
    if (mode === "real" && !finished && left === 0) submitReal();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left]);

  const submitReal = () => {
    const res = qs.map((q, k) => ({ id: q.id, picked: sel[k] ?? -1, ok: sel[k] === q.a }));
    setAnswers(res);
    const add = res.filter((r) => !r.ok && !missed.includes(r.id)).map((r) => r.id);
    if (add.length) saveMissed([...missed, ...add]);
    setI(qs.length);
  };

  const answer = (optIndex) => {
    if (picked !== null && mode !== "exam") return;
    const q = qs[i];
    const ok = optIndex === q.a;
    setAnswers((prev) => [...prev, { id: q.id, picked: optIndex, ok }]);

    // track missed
    if (!ok && !missed.includes(q.id)) saveMissed([...missed, q.id]);
    if (ok && mode === "missed") saveMissed(missed.filter((x) => x !== q.id));

    if (mode === "exam") {
      setI((n) => n + 1);
    } else {
      setPicked(optIndex);
    }
  };

  const next = () => {
    setPicked(null);
    setI((n) => n + 1);
  };

  const score = answers.filter((a) => a.ok).length;
  const pct = qs.length ? score / qs.length : 0;

  // ---------- Home ----------
  if (!mode) {
    return (
      <main className="wrap">
        <Link href="/" className="back">← Arrival plan</Link>
        <header className="hero">
          <p className="kicker">Estudio · INTRANT</p>
          <h1>Theory test practice</h1>
          <p className="lede">
            The permit exam is a common-knowledge test: 20 to 30 questions, about
            a minute each, and you need 80% correct to pass. One learner&apos;s permit
            covers both moto (01) and carro (02), so you can go on to the
            practical test for either.
          </p>
        </header>

        <section className="card">
          <h3>1 · Pick what to study</h3>
          <div className="tracks">
            {TRACKS.map((t) => (
              <button
                key={t.id}
                className={`track ${track === t.id ? "on" : ""}`}
                onClick={() => setTrack(t.id)}
              >
                <strong>{t.label}</strong>
                <span>{t.sub}</span>
                <em>{counts[t.id]} questions</em>
              </button>
            ))}
          </div>

          <h3>2 · Pick a mode</h3>
          <div className="modes">
            <button className="btn" onClick={() => start("practice")}>
              Practice: see the answer after each question
            </button>
            <button className="btn ghost" onClick={() => start("exam")}>
              Mock exam: {EXAM_LEN} questions · {SECONDS}s each · pass at {Math.round(PASS * 100)}%
            </button>
            <div className="realBox">
              <strong>Real exam simulation</strong>
              <span>
                One clock for the whole test, like the computer exam. Move between
                questions, change answers, mark ones to come back to, and submit at
                the end. No answers are shown until you finish. Pass at 80%.
              </span>
              <div className="fmts">
                {REAL_FORMATS.map((f) => (
                  <button
                    key={f.id}
                    className={`fmt ${fmt.id === f.id ? "on" : ""}`}
                    onClick={() => setFmt(f)}
                  >
                    <strong>
                      {f.n} preguntas · {f.minutes} min · {Math.ceil(f.n * REAL_PASS)} para aprobar
                    </strong>
                    <span>{f.note}</span>
                  </button>
                ))}
              </div>
              <button className="btn" onClick={() => start("real")}>
                Start real exam
              </button>
            </div>
            {missed.length > 0 && (
              <button className="btn ghost warnBtn" onClick={() => start("missed")}>
                Review my {missed.length} missed question{missed.length > 1 ? "s" : ""}
              </button>
            )}
          </div>
        </section>

        <section className="card">
          <h3>Study resources</h3>
          {RESOURCES.map((g) => (
            <div key={g.group} className="resGroup">
              <p className="resTitle">{g.group}</p>
              <ul className="res">
                {g.items.map((r) => (
                  <li key={r.href}>
                    <a href={r.href} target="_blank" rel="noreferrer">
                      {r.label} ↗
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <p className="fine">
            The questions here are written from INTRANT&apos;s manuals and Ley
            63-17. They are not the official exam questions. The exam is in
            Spanish, so the questions are too.
          </p>
        </section>
      </main>
    );
  }

  // ---------- Results ----------
  if (finished) {
    const passMark = mode === "real" ? REAL_PASS : PASS;
    const bar = Math.round(passMark * 100);
    const passed = pct >= passMark;
    const wrong = answers.filter((a) => !a.ok);
    return (
      <main className="wrap">
        <header className="hero">
          <p className="kicker">
            {mode === "real" ? "Real exam simulation" : mode === "exam" ? "Mock exam" : "Practice"} · results
          </p>
          <h1 className={passed ? "pass" : "fail"}>
            {score}/{qs.length} · {Math.round(pct * 100)}
          </h1>
          <p className="lede">
            {passed ? `Aprobado. That clears the ${bar}-point bar.` : `No aprobado yet. You need ${bar} to pass.`}
          </p>
        </header>

        {wrong.length > 0 && (
          <section className="card">
            <h3>Review</h3>
            <ul className="review">
              {wrong.map((w) => {
                const q = QUESTIONS.find((x) => x.id === w.id);
                return (
                  <li key={w.id}>
                    <p className="rq">{q.q}</p>
                    <p className="ra">
                      ✓ {q.options[q.a]}
                      {w.picked === -1 && (
                        <span className="timeout">{mode === "real" ? " (sin responder)" : " (time ran out)"}</span>
                      )}
                    </p>
                    <p className="rw">{q.why}</p>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <div className="actions">
          <button className="btn" onClick={() => start(mode === "missed" ? "missed" : mode)} disabled={mode === "missed" && missed.length === 0}>
            Again
          </button>
          <button className="btn ghost" onClick={() => setMode(null)}>Back to study menu</button>
        </div>
      </main>
    );
  }

  // ---------- Real exam question ----------
  if (mode === "real") {
    const answered = sel.filter((x) => x !== null).length;
    const clock = `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;
    const marked = flags.includes(i);
    const choose = (oi) =>
      setSel((p) => {
        const n = [...p];
        n[i] = oi;
        return n;
      });
    const toggleFlag = () => setFlags((f) => (f.includes(i) ? f.filter((x) => x !== i) : [...f, i]));
    const finish = () => {
      const blank = qs.length - answered;
      const msg = blank ? `Te faltan ${blank} sin responder. ¿Terminar el examen?` : "¿Terminar el examen?";
      if (window.confirm(msg)) submitReal();
    };
    const exit = () => {
      if (window.confirm("¿Salir? Perderás este intento.")) setMode(null);
    };
    return (
      <main className="wrap">
        <div className="qtop">
          <button className="back linkish" onClick={exit}>✕ Exit</button>
          <span className="tag">{CATS[current.cat].short}</span>
          <span className="qcount">{i + 1}/{qs.length}</span>
          <span className={`clock ${left <= 300 ? "low" : ""}`}>{clock}</span>
        </div>
        <div className="bar thin">
          <span style={{ width: `${(answered / qs.length) * 100}%` }} />
        </div>

        <h2 className="question">{current.q}</h2>

        <ul className="opts">
          {current.order.map((oi, k) => (
            <li key={oi}>
              <button className={`opt ${sel[i] === oi ? "sel" : ""}`} onClick={() => choose(oi)}>
                <b className="letter">{String.fromCharCode(65 + k)}</b>
                {current.options[oi]}
              </button>
            </li>
          ))}
        </ul>

        <div className="qnav">
          <button className="btn ghost" onClick={() => setI(i - 1)} disabled={i === 0}>← Anterior</button>
          <button className={`btn ghost ${marked ? "warnBtn" : ""}`} onClick={toggleFlag}>
            {marked ? "★ Marcada" : "☆ Marcar"}
          </button>
          {i + 1 < qs.length ? (
            <button className="btn" onClick={() => setI(i + 1)}>Siguiente →</button>
          ) : (
            <button className="btn" onClick={finish}>Terminar</button>
          )}
        </div>

        <div className="grid">
          {qs.map((_, k) => (
            <button
              key={k}
              className={`cell ${sel[k] !== null ? "done" : ""} ${flags.includes(k) ? "flagged" : ""} ${k === i ? "cur" : ""}`}
              onClick={() => setI(k)}
            >
              {k + 1}
            </button>
          ))}
        </div>
        <p className="fine">
          {answered}/{qs.length} respondidas · {flags.length} marcadas
        </p>
        <div className="actions">
          <button className="btn ghost" onClick={finish}>Terminar examen</button>
        </div>
      </main>
    );
  }

  // ---------- Question ----------
  const showFeedback = picked !== null;
  return (
    <main className="wrap">
      <div className="qtop">
        <button className="back linkish" onClick={() => setMode(null)}>✕ Exit</button>
        <span className="tag">{CATS[current.cat].short}</span>
        <span className="qcount">{i + 1}/{qs.length}</span>
        {mode === "exam" && (
          <span className={`clock ${left <= 10 ? "low" : ""}`}>{left}s</span>
        )}
      </div>
      <div className="bar thin">
        <span style={{ width: `${(i / qs.length) * 100}%` }} />
      </div>

      <h2 className="question">{current.q}</h2>

      <ul className="opts">
        {current.order.map((oi) => {
          let cls = "opt";
          if (showFeedback) {
            if (oi === current.a) cls += " right";
            else if (oi === picked) cls += " wrong";
            else cls += " dim";
          }
          return (
            <li key={oi}>
              <button className={cls} onClick={() => answer(oi)} disabled={showFeedback}>
                {current.options[oi]}
              </button>
            </li>
          );
        })}
      </ul>

      {showFeedback && (
        <div className={`feedback ${picked === current.a ? "ok" : "no"}`}>
          <strong>{picked === current.a ? "¡Correcto!" : "Incorrecto"}</strong>
          <p>{current.why}</p>
          <button className="btn" onClick={next}>
            {i + 1 < qs.length ? "Next →" : "See results"}
          </button>
        </div>
      )}
    </main>
  );
}
