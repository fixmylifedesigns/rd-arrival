"use client";

import { useEffect, useState } from "react";

const maps = (q) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

const STEPS = [
  {
    id: "permit",
    n: 1,
    when: "Fri, Dec 18",
    where: "Moca, Espaillat",
    title: "Learner's permit",
    es: "Permiso de aprendizaje · INTRANT",
    map: maps("INTRANT oficina de licencias de conducir Moca"),
    mapLabel: "INTRANT licence office, Moca",
    summary:
      "First-time drivers in the DR need the learner's permit before they can sit the practical test. It's all done in one visit at the INTRANT office. One permit provisionally covers both moto (cat. 01) and carro (cat. 02). It lasts 6 months, and while you hold it you must drive with someone, never at night, and with zero alcohol.",
    flow: [
      "Register your details and pay the fee (INTRANT Oficina Virtual, Banreservas, or card at the office)",
      "Psychophysical check: vision and hearing (evaluación psicofísica)",
      "Road-safety talk, about 45 minutes (charla de educación vial)",
      "Theory exam: you need at least 65 points (examen teórico)",
      "Biometrics, photo and signature, then you receive the permit card",
    ],
    bring: [
      "Current cédula",
      "US passport",
      "Payment receipt (comprobante de pago)",
      "Glasses or contacts if you use them",
      "Pesos/card for fees",
    ],
    cost: "Permit about RD$2,900 (about RD$3,500 with the criminal-record certificate). Check the current price before you pay.",
    ask: [
      "How soon after the permit can I take the practical test?",
      "Can I book the practical test here in Moca before Dec 31?",
      "Do I bring my own car to the practical test?",
    ],
  },
  {
    id: "cedula",
    n: 2,
    when: "After Moca",
    where: "Jarabacoa, La Vega",
    title: "New cédula, Jarabacoa address",
    es: "Renovación de cédula + cambio de dirección · JCE",
    map: maps("Centro de cedulación JCE Jarabacoa"),
    mapLabel: "JCE cédula center, Jarabacoa",
    summary:
      "Get the new cédula with your Jarabacoa address on it. An address change has to be done at the cédula center for the new address's municipality, so it has to be Jarabacoa, not Moca or Santiago.",
    flow: [
      "Optional: fill in the JCE “Acércate” form online first so they can check your details ahead of time",
      "Go to the Jarabacoa cédula center (weekends and holidays are OK now)",
      "Data check, then photo and biometrics: about 15–20 minutes if nothing goes wrong",
    ],
    bring: [
      "Current cédula (it gets cancelled when the new one is issued)",
      "Proof of address: a light, water, internet or cable bill",
      "If the bill isn't in your name: copy of both sides of the bill holder's cédula",
      "Copy of your passport (you live abroad)",
    ],
    cost: "Free during the 2026–27 renewal.",
    deadline:
      "The old cédula stops being accepted on April 1, 2027. The renewal deadline is March 31, 2027, and you'll be in Spain by then, so do it on this trip.",
    ask: [
      "When can I pick up the new cédula, or can someone else collect it?",
    ],
  },
  {
    id: "practical",
    n: 3,
    when: "After the permit",
    where: "INTRANT (Moca or another office)",
    title: "Practical test → licence (carro and/or moto)",
    es: "Examen práctico · Categoría 02 (carro) y 01 (moto)",
    map: maps("INTRANT oficina de licencias de conducir Moca"),
    mapLabel: "INTRANT licence office, Moca",
    summary:
      "Pass the practical test to get the full licence: category 02 for cars, and/or 01 for motorcycles (01a is up to 125 cc; 01b, for bigger bikes, needs 2 years on 01a). You need the card in hand before you become a resident in Spain (see below).",
    flow: [
      "Make sure the learner's permit is still valid",
      "Clear any pending fines and pay any taxes owed",
      "Take the practical test",
      "Biometrics, then the licence is printed and handed over",
    ],
    bring: [
      "Learner's permit",
      "Cédula (bring the new one and the old one if both are in hand)",
      "Payment receipt for the test",
    ],
    cost: "Practical test RD$2,500. A first cat. 01 moto licence is also RD$2,500.",
    ask: ["Can I do the moto (01) and carro (02) practical tests on the same permit, on the same day?"],
  },
];

const SPAIN = {
  title: "Then in Spain: swap it for a Spanish licence",
  es: "Canje de permiso · DGT",
  points: [
    "Spain and the DR have an exchange agreement. A car or motorbike licence swaps with no tests, for a fee of about €28.87.",
    "The catch: the DR licence has to be issued BEFORE you become a legal resident in Spain. Get it on this trip.",
    "Don't get the DR licence by converting your NYC licence. A licence that was itself an exchange from a country without an agreement (the US) can't be swapped.",
    "After you become a resident, a foreign licence is only valid for 6 months, so start the canje early. The DGT checks it with the DR first, and it can be done online.",
  ],
  link: "https://sede.dgt.gob.es/es/permisos-de-conducir/canjes-de-permisos/canjes-de-permisos-extranjeros/extracomunitarios/canje-paises-G4-CL-CP/index.html",
};

const LINKS = [
  { label: "Study page", href: "/study/" },
  { label: "INTRANT (licences)", href: "https://www.intrant.gob.do" },
  { label: "JCE (cédula)", href: "https://jce.gob.do" },
  { label: "DGT canje (Spain)", href: SPAIN.link },
];

const KEY = "rd-arrival-checks-v1";

export default function Home() {
  const [checks, setChecks] = useState({});
  const [open, setOpen] = useState("permit");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) setChecks(JSON.parse(saved));
    } catch {}
  }, []);

  const toggle = (k) => {
    setChecks((prev) => {
      const next = { ...prev, [k]: !prev[k] };
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const stepDone = (s) => !!checks[`${s.id}:done`];
  const doneCount = STEPS.filter(stepDone).length;

  return (
    <main className="wrap">
      <header className="hero">
        <div className="flag" aria-hidden>
          <span className="b" />
          <span className="r" />
          <span className="r" />
          <span className="b" />
        </div>
        <p className="kicker">Plan de llegada · December 2026</p>
        <h1>Landing in the DR</h1>
        <p className="lede">
          Three stops, in order: the permit in Moca, the cédula in Jarabacoa,
          then the practical test, so I leave with a licence I can swap in
          Spain.
        </p>
        <div className="progress">
          <div className="bar">
            <span style={{ width: `${(doneCount / STEPS.length) * 100}%` }} />
          </div>
          <span className="count">
            {doneCount}/{STEPS.length} done
          </span>
        </div>
      </header>

      <a href="/study/" className="studyCta">
        <strong>📚 Study for the permit exam →</strong>
        <span>Practice questions and a timed mock exam (moto + carro), plus the official INTRANT manuals</span>
      </a>

      <ol className="timeline">
        {STEPS.map((s) => {
          const isOpen = open === s.id;
          const done = stepDone(s);
          return (
            <li key={s.id} className={`step ${done ? "done" : ""}`}>
              <button
                className="stepHead"
                onClick={() => setOpen(isOpen ? null : s.id)}
                aria-expanded={isOpen}
              >
                <span className="num">{done ? "✓" : s.n}</span>
                <span className="headText">
                  <span className="when">
                    {s.when} · {s.where}
                  </span>
                  <span className="title">{s.title}</span>
                  <span className="es">{s.es}</span>
                </span>
                <span className="chev">{isOpen ? "–" : "+"}</span>
              </button>

              {isOpen && (
                <div className="body">
                  <p>{s.summary}</p>

                  {s.deadline && <p className="warn">{s.deadline}</p>}

                  <h3>What happens</h3>
                  <ol className="flow">
                    {s.flow.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ol>

                  <h3>Bring</h3>
                  <ul className="checks">
                    {s.bring.map((b) => {
                      const k = `${s.id}:${b}`;
                      return (
                        <li key={k}>
                          <label>
                            <input
                              type="checkbox"
                              checked={!!checks[k]}
                              onChange={() => toggle(k)}
                            />
                            <span>{b}</span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>

                  <p className="cost">
                    <strong>Cost:</strong> {s.cost}
                  </p>

                  {s.ask.length > 0 && (
                    <>
                      <h3>Ask at the counter</h3>
                      <ul className="ask">
                        {s.ask.map((a) => (
                          <li key={a}>{a}</li>
                        ))}
                      </ul>
                    </>
                  )}

                  <div className="actions">
                    <a
                      className="btn ghost"
                      href={s.map}
                      target="_blank"
                      rel="noreferrer"
                    >
                      📍 {s.mapLabel}
                    </a>
                    <button
                      className={`btn ${done ? "ghost" : ""}`}
                      onClick={() => toggle(`${s.id}:done`)}
                    >
                      {done ? "Mark not done" : "Mark step done"}
                    </button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <section className="spain">
        <p className="kicker">Step 4 · January 2027</p>
        <h2>{SPAIN.title}</h2>
        <p className="es">{SPAIN.es}</p>
        <ul>
          {SPAIN.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </section>

      <footer className="foot">
        <div className="links">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noreferrer">
              {l.label} ↗
            </a>
          ))}
        </div>
        <p>
          Fees and steps come from INTRANT, JCE and DGT information as of
          December 2026. Confirm them at the office. Checkmarks are saved on
          this device only.
        </p>
      </footer>
    </main>
  );
}
