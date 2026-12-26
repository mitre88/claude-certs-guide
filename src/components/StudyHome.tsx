"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/i18n";

type Course = {
  code: string;
  role: string;
  level: string;
  version: string;
  domains: { n: number; title: string; weight: number }[];
};

type Progress = {
  last?: string;
  read: string[];
  attempts: Record<string, { key: string; correct: boolean; due: number }>;
};

const copy = {
  es: {
    kicker: "Guía de estudio gratuita", title: "Tu certificación", second: "en ", emphasis: "Claude.",
    intro: "Elige entre cinco certificaciones. Estudia a tu ritmo con 34 dominios, ejercicios y dos simulacros por certificación.",
    start: "Empezar a estudiar", resume: "Continuar", diagnostic: "Hacer diagnóstico",
    suggested: "Ruta sugerida", selected: "Tu ruta", choose: "Elegir certificación", explore: "Certificaciones",
    index: "Buscar en el temario", read: "dominios leídos", done: "Leído", review: "Preguntas para repasar",
    guide: "Ver guía", practice: "Practicar", mock: "Simulacro", badge: "Como complemento", code: "Insignia de Claude Code",
  },
  en: {
    kicker: "Free study guide", title: "Get certified", second: "in ", emphasis: "Claude.",
    intro: "Choose from five certifications. Learn at your own pace with 34 domains, practice questions and two mock exams per certification.",
    start: "Start studying", resume: "Resume", diagnostic: "Take a diagnostic",
    suggested: "Suggested path", selected: "Your path", choose: "Select a certification", explore: "Certifications",
    index: "Search all topics", read: "domains read", done: "Read", review: "Questions due for review",
    guide: "View guide", practice: "Practice", mock: "Mock exam", badge: "Further study", code: "Claude Code badge",
  },
  fr: {
    kicker: "Guide d’étude gratuit", title: "Votre certification", second: "", emphasis: "Claude.",
    intro: "Choisissez parmi cinq certifications. Avancez à votre rythme avec 34 domaines, des exercices et deux examens blancs par certification.",
    start: "Commencer", resume: "Reprendre", diagnostic: "Évaluer mon niveau",
    suggested: "Parcours conseillé", selected: "Votre parcours", choose: "Choisir une certification", explore: "Certifications",
    index: "Rechercher un sujet", read: "domaines lus", done: "Lu", review: "Questions à revoir",
    guide: "Voir le guide", practice: "S’exercer", mock: "Examen blanc", badge: "En complément", code: "Badge Claude Code",
  },
  ja: {
    kicker: "無料学習ガイド", title: "Claude 認定", second: "", emphasis: "試験対策",
    intro: "5つの認定資格から目標を選び、全34分野の教材と練習問題で自分のペースで学べます。各資格に模擬試験を2回分用意しています。",
    start: "学習を始める", resume: "続きから学ぶ", diagnostic: "実力を診断する",
    suggested: "おすすめ", selected: "学習中の資格", choose: "認定資格を選択", explore: "認定資格",
    index: "全トピックを検索", read: "分野を学習済み", done: "学習済み", review: "復習する問題数",
    guide: "ガイドを見る", practice: "練習問題", mock: "模擬試験", badge: "関連学習", code: "Claude Code バッジ",
  },
};

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg className={diagonal ? "study-diagonal" : "study-arrow"} width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" aria-hidden="true">
      <path d="M3 10h14m-6-6 6 6-6 6" />
    </svg>
  );
}

// The covers, signatures and folded paper plane share the same engraved linework.
function StudyPlate({ course }: { course: Course }) {
  return (
    <svg className="study-plate" viewBox="0 0 600 470" fill="none" stroke="var(--etch)" strokeWidth="1.65" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <defs>
        <pattern id="desk-hatch" width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M0 4 4 0M-1 1 1-1M3 5 5 3" strokeWidth=".75" />
        </pattern>
        <pattern id="desk-sun" width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M0 2h5" stroke="var(--clay)" strokeWidth="1.3" />
        </pattern>
        <linearGradient id="desk-fold">
          <stop stopColor="var(--leaf)" />
          <stop offset=".82" stopColor="var(--leaf)" />
          <stop offset="1" stopColor="var(--shade)" />
        </linearGradient>
        <linearGradient id="desk-light">
          <stop stopColor="var(--shade)" />
          <stop offset=".16" stopColor="var(--leaf)" />
          <stop offset="1" stopColor="var(--leaf)" />
        </linearGradient>
        <path id="desk-star" d="M0-14C1-3 3-1 11 0 3 1 1 3 0 14-1 3-3 1-11 0-3-1-1-3 0-14Z" />
        <path id="desk-base" d="M98 306 384 360Q370 379 383 405L97 349C80 345 82 304 98 306Z" />
        <path id="desk-top" d="M113 267 402 312Q383 328 398 353L111 308C96 305 96 268 113 267Z" />
      </defs>

      <g stroke="none">
        <circle cx="311" cy="207" r="166" fill="var(--clay-wash)" />
        <circle cx="311" cy="207" r="166" fill="url(#desk-sun)" opacity=".47" />
      </g>
      <g stroke="var(--muted)" strokeWidth="1" opacity=".65">
        <circle cx="311" cy="207" r="176" strokeDasharray="1 5" />
        <path d="M311 14v32M296 30h30M33 302h45m-23-8v16m472-2h48m-24-12v24M245 424h72m-36-6v12" />
      </g>
      <g fill="var(--clay)" stroke="none" className="study-stars">
        <use href="#desk-star" transform="translate(121 100) scale(1.3)" />
        <use href="#desk-star" transform="translate(98 121) scale(.6)" />
        <use href="#desk-star" transform="translate(550 210) scale(1.25)" />
        <use href="#desk-star" transform="translate(171 393) scale(.8)" />
        <use href="#desk-star" transform="translate(391 88) scale(.8)" />
      </g>
      <g stroke="var(--verde)" strokeWidth="2">
        <path d="M89 228C-22 210 71 117 193 91S336 40 356 71 303 125 317 72C330 24 443 55 481 62" strokeDasharray="4 7" className="study-flight" />
        <circle cx="193" cy="91" r="6" fill="var(--paper)" />
        <circle cx="77" cy="170" r="4.5" fill="var(--verde)" />
        <circle cx="431" cy="54" r="4.5" fill="var(--verde)" />
      </g>
      <g className="study-plane">
        <path fill="var(--terra)" d="m465 44 95-23-50 77-9-32z"/>
        <path fill="var(--shade)" d="m501 66 59-45-69 37-9 24z"/>
        <path fill="var(--etch)" d="m482 82 21-9-2-7z"/>
        <path d="m476 46 52-15m-16 54 11-17" stroke="var(--leaf)" strokeWidth="1.2"/>
      </g>

      <path d="m53 350 291-86 219 72-165 91z" fill="url(#desk-hatch)" opacity=".26" stroke="none" />
      <path d="m99 349 293 61 140-79v-48l-284-46-151 69z" fill="var(--cloth)" />
      <path d="m385 365 139-79v43l-139 72q-16-24 0-36Z" fill="var(--shade)" />
      {[0, 4, 7, 13, 16, 18, 24, 27].map((y) => (
        <path key={y} d={`M381 ${369+y}q47 ${-22-y/7} 142 -76`} strokeWidth=".85" opacity=".68" />
      ))}
      <use href="#desk-base" fill="var(--cloth)" />
      <use href="#desk-base" fill="url(#desk-hatch)" opacity=".5" />
      <path d="M100 312 373 364M97 342l274 55" stroke="var(--gold)" strokeWidth="1" />
      {[122, 130, 337, 345].map((x) => <path key={x} d={`M${x} ${306+(x-98)*.19}q-12 17-2 42`} strokeWidth="3" stroke="var(--gold)" />)}
      <text x="0" y="0" transform="translate(231 359) rotate(11)" textAnchor="middle" stroke="none" fill="var(--leaf)" fontSize="16" letterSpacing="4" fontFamily="var(--font-jetbrains), monospace">{course.code}</text>

      <path d="m119 308 282 46 103-63v-42l-275-45-116 63z" fill="var(--terra)" />
      <path d="m399 316 99-61v33l-99 60q-10-14 0-32Z" fill="var(--leaf)" />
      <path d="m397 321 101-61m-104 67 104-62m-104 65 83-49m-83 55 104-61m-103 64 103-61m-99 65 99-61" strokeWidth="1" opacity=".72" />
      <use href="#desk-top" fill="var(--terra)" />
      <use href="#desk-top" fill="url(#desk-hatch)" opacity=".28" />
      <path d="M114 274 389 317M111 302l278 44" stroke="var(--gold)" strokeWidth="1.2" />
      <path d="M143 272q-12 14-1 41m6-40q-12 14-1 41m200-10q-12 14-1 41m7-40q-12 14-1 41" strokeWidth="2" />
      <path d="m176 302 136 21" stroke="var(--gold)" />
      <use href="#desk-star" transform="translate(245 313) rotate(9)" fill="var(--gold)" />

      <g className="study-open">
        <path d="M46 255q106-35 218 43l44 1q94-61 206-36l35-117L327 153 108 122Z" fill="var(--cloth)" />
        <path d="M46 255q105-30 218 43 16 21 44 1 101-57 206-36l-2 8q-95-20-200 36-28 20-52-1Q158 244 45 263Z" fill="var(--cloth)" />
        <path d="M54 249q92-35 230 52 110-63 224-44l33-116-221 21-206-44z" fill="var(--shade)" />
        <path d="M61 242q106-34 223 59 104-67 225-49M64 237q101-36 220 64 107-72 226-55M69 232q102-36 215 69 92-75 227-60" strokeWidth="1"/>
        <path d="M284 301C211 223 127 205 66 228l56-113c72-8 156 7 201 46Z" fill="url(#desk-fold)" />
        <path d="M284 301C331 234 440 203 512 237l23-103c-85-29-170-7-212 27Z" fill="url(#desk-light)" />
        <g className="study-leaf">
          <path d="M284 301Q188 191 76 219l52-113q124-16 195 55Z" fill="url(#desk-fold)" />
          <path d="M284 301Q210 189 92 206l45-111q119-13 186 66Z" fill="url(#desk-fold)" />
          <path d="M284 301Q214 185 104 197l42-110q121-6 177 74Z" fill="url(#desk-fold)" />
          <g strokeWidth="1.4">
            <path d="M158 111q43 1 80 17M156 116q37 1 70 14" stroke="var(--terra)" strokeWidth="3" />
            {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M${151-i*3} ${130+i*8}q78 2 135 ${49+i*2}`} opacity=".69" />)}
          </g>
        </g>
        <path d="M284 301q95-115 227-76l16-106q-122-43-204 42Z" fill="url(#desk-light)" />
        <path d="M284 301q95-125 214-86l18-111q-111-36-193 57Z" fill="url(#desk-light)" />
        <path d="M284 301q75-123 205-94l15-111q-110-33-181 65Z" fill="url(#desk-light)" />
        <path d="M284 301q67-137 190-106l15-109q-106-23-166 75Z" fill="url(#desk-light)" />
        <path d="M348 173Q403 109 457 111M337 209q44-50 114-50M335 219q51-56 118-52m-121 62q51-56 118-54" strokeWidth="1.3" opacity=".72" />
        <path d="M367 173q30-31 54-34m-73 13q11-19 33-28" stroke="var(--terra)" strokeWidth="3" />
        <path d="M397 202q-38 14-62 42l-13 95 21-11 13 18 13-94q2-32 28-50Z" fill="var(--terra)" />
        <path d="m338 247-11 82 16-9 10 15 12-90q3-23 17-33" stroke="var(--gold)" strokeWidth="1.2" />
        <path d="m338 247 29-12-6 26-26 12z" stroke="none" fill="url(#desk-hatch)" opacity=".4" />
      </g>
    </svg>
  );
}

function loadProgress() {
  const empty: Progress = { read: [], attempts: {} };
  try {
    const data = JSON.parse(localStorage.getItem("aula-v2") || "null");
    if (!data || typeof data !== "object") return empty;
    return {
      last: typeof data.last === "string" ? data.last : undefined,
      read: Array.isArray(data.read) ? data.read : [],
      attempts: data.attempts && typeof data.attempts === "object" ? data.attempts : {},
    } as Progress;
  } catch {
    return empty;
  }
}

function useProgress() {
  const [progress, setProgress] = useState<Progress>({ read: [], attempts: {} });
  const [now, setNow] = useState(0);

  useEffect(() => {
    function refresh() {
      setProgress(loadProgress());
      setNow(Date.now());
    }
    refresh();
    const timer = window.setInterval(() => setNow(Date.now()), 60000);
    window.addEventListener("storage", refresh);
    window.addEventListener("aula-change", refresh);
    window.addEventListener("pageshow", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("storage", refresh);
      window.removeEventListener("aula-change", refresh);
      window.removeEventListener("pageshow", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  return { progress, now };
}

export function StudyHome({ lang, courses }: { lang: Lang; courses: Course[] }) {
  const s = copy[lang];
  const { progress, now } = useProgress();
  const [choice, setChoice] = useState<string>();
  const previous = courses.find((c) => c.domains.some((d) => progress.last === `${c.code}/${d.n}`));
  const course = courses.find((c) => c.code === choice) ?? previous ??
    courses.find((c) => c.code === "CCDV-F") ?? courses[0];
  const { code, role, level, domains, version } = course;
  const read = new Set(progress.read);
  const keys = new Set(domains.map((d) => `${code}/${d.n}`));
  const count = domains.filter((d) => read.has(`${code}/${d.n}`)).length;
  const due = Object.values(progress.attempts).filter((a) =>
    a && keys.has(a.key) && Number.isFinite(a.due) && a.due <= now
  ).length;
  const last = domains.find((d) => `${code}/${d.n}` === progress.last);
  const next = last ?? domains.find((d) => !read.has(`${code}/${d.n}`)) ?? domains[0];
  const guide = `/${lang}/cert/${code}`;
  const room = `${guide}/aula`;
  const exam = count === domains.length && !last;
  const action = exam ? s.mock : last || count ? s.resume : s.start;
  const number = new Intl.NumberFormat(lang, { maximumFractionDigits: 2 });
  const path = `/${lang}/ruta`;

  return (
    <div className="study-home study-width">
      <section className="study-hero" aria-labelledby="study-heading">
        <div className="study-intro">
          <p className="study-caption">{s.kicker}</p>
          <h1 id="study-heading" className="study-type">{s.title}<br />{s.second}<em>{s.emphasis}</em></h1>
        </div>
        <StudyPlate course={course} />
        <div className="study-start">
          <p>{s.intro}</p>
          <div className="study-picker">
            <span>{choice || previous ? s.selected : s.suggested}</span>
            <label>
              <span lang="en">{role} {level}</span>
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m3 6 5 5 5-5"/></svg>
              <select aria-label={s.choose} value={code} onChange={(e) => setChoice(e.target.value)}>
                {courses.map((c) => <option key={c.code} value={c.code} lang="en">{c.role} {c.level}</option>)}
              </select>
            </label>
          </div>
          <div className="study-actions">
            <Link className="study-cta" href={`${room}/${exam ? "examen" : next.n}`}>
              {action}<Arrow />
            </Link>
            <Link className="study-test" href={`${room}/diagnostico`}>
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M8 5H5v16h14V5h-3M9 3h6v4H9zM9 14l2 2 4-5" />
              </svg>
              {s.diagnostic}
            </Link>
          </div>
        </div>
      </section>

      <section id="certificaciones" className="study-catalog" aria-labelledby="study-courses">
        <div className="study-section-title">
          <h2 id="study-courses" className="study-type">{s.explore}</h2>
          <Link href={path}>{s.index} <Arrow diagonal /></Link>
        </div>
        <div className="study-spread">
          <fieldset className="study-index">
            <legend className="study-hidden">{s.choose}</legend>
            {courses.map((c, i) => (
              <label key={c.code} className={c.code === code ? "study-active" : undefined}>
                <input type="radio" name="study-cert" value={c.code} checked={c.code === code}
                  onChange={() => setChoice(c.code)} aria-controls="study-syllabus" />
                <span className="study-caption" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <span lang="en">{c.role} <span>{c.level}</span></span>
                <Arrow />
              </label>
            ))}
          </fieldset>
          <div className="study-sheet" id="study-syllabus">
            <span className="study-hidden" aria-live="polite" lang="en">{role} {level}</span>
            <div key={code} className="study-sheet-content">
              <div className="study-edition study-caption">
                <span>{code} · v{version}</span>
                <span>{count}/{domains.length} {s.read}</span>
              </div>
              <h3 className="study-type">
                <Link href={guide}><span className="study-hidden">{s.guide} </span><span lang="en">{role} {level}</span> <Arrow diagonal /></Link>
              </h3>
              <ol className="study-domains">
                {domains.map((d) => {
                  const done = read.has(`${code}/${d.n}`);
                  return (
                    <li key={d.n}>
                      <Link href={`${room}/${d.n}`}>
                        <span className={done ? "study-read" : undefined}>
                          {done ? <><span aria-hidden="true">✓</span><span className="study-hidden">{s.done} · {d.n}</span></> : String(d.n).padStart(2, "0")}
                        </span>
                        <span>{d.title}</span>
                        <span>{number.format(d.weight)}%</span>
                      </Link>
                    </li>
                  );
                })}
              </ol>
              <div className="study-links-row">
                <Link href={`${room}/diagnostico`}>{s.diagnostic}<Arrow /></Link>
                <Link href={`${room}/practica`}>
                  {s.practice}
                  {due > 0 && <span className="study-due"><span className="study-hidden">{s.review} </span>{due}</span>}
                  <Arrow />
                </Link>
                <Link href={`${room}/examen`}>{s.mock}<Arrow /></Link>
              </div>
            </div>
          </div>
        </div>
        <aside className="study-extra">
          <svg width="31" height="35" viewBox="0 0 32 38" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
            <path d="m9 22-4 13 7-3 4 5 3-12m4-3 4 13-7-3-4 5" />
            <circle cx="16" cy="14" r="12" /><path d="m13 10-4 4 4 4m6-8 4 4-4 4m-2-11-2 14"/>
          </svg>
          <p>{s.badge}</p>
          <Link href={`${path}#claude-code`}>{s.code} <Arrow diagonal /></Link>
        </aside>
      </section>
    </div>
  );
}
