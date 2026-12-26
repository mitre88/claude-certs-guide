"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useBook } from "@/lib/study";
import { words } from "@/lib/words";
import type { Course } from "@/lib/academy";
import type { Lang } from "@/lib/i18n";
export function CourseMap({ lang, c }: { lang: Lang; c: Course }) {
  const t = words(lang),
    p = useBook(),
    base = `/${lang}/cert/${c.code}/aula/`;
  const [open, set] = useState<number>();
  const [now, time] = useState(0);
  useEffect(() => time(Date.now()), [p]);
  const units = c.domains.map((d) => {
    const key = c.code + "/" + d.n,
      attempts = Object.values(p.attempts).filter((a) => a.key === key);
    const misses = attempts.filter((a) => !a.correct).length;
    return {
      ...d,
      read: p.read.includes(key),
      due: attempts.filter((a) => a.due <= now).length,
      misses,
      total: attempts.length,
      accuracy: attempts.length ? Math.round(100 * (1 - misses / attempts.length)) : 0,
    };
  });
  const read = units.filter((u) => u.read).length;
  const weak = units
    .filter((u) => u.misses)
    .sort((a, b) => (b.weight * b.misses) / b.total - (a.weight * a.misses) / a.total)[0];
  const next = weak ?? units.find((u) => !u.read);
  const due = units.reduce((a, u) => a + u.due, 0);
  return (
    <div className="ac-grid">
      <section>
        <div className="ac-rail">
          <h2 className="study-type">{t("Plan de estudio", "Study path", "Parcours", "学習プラン")}</h2>
          <span>
            {read} / {units.length}
          </span>
        </div>
        <ol>
          {units.map((d) => (
            <li className="ac-row" key={d.n}>
              <Link className="ac-d" href={base + d.n}>
                <span className={d.read ? "ac-dot done" : "ac-dot"}>
                  {d.read ? "✓" : String(d.n).padStart(2, "0")}
                </span>
                <span>
                  <strong>{d.title}</strong>
                  <small>
                    {d.topics.length} {t("objetivos", "objectives", "objectifs", "目標")}
                    {d.total > 0 &&
                      ` · ${d.accuracy}% ${t("de aciertos", "correct", "de réussite", "正答率")}`}
                  </small>
                </span>
                <b>{d.weight}%</b>
              </Link>
              <button
                aria-expanded={open === d.n}
                aria-label={t("Objetivos", "Objectives", "Objectifs", "目標") + " " + d.n}
                onClick={() => set(open === d.n ? undefined : d.n)}
              >
                {open === d.n ? "−" : "+"}
              </button>
              {open === d.n && (
                <div className="ac-peek">
                  {d.topics.map((topic, i) => (
                    <Link key={topic} href={base + d.n + "#t" + i} lang="en">
                      {d.n}.{i + 1}　{topic} ↗
                    </Link>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ol>
      </section>
      <aside className="ac-panel">
        <p className="study-caption">
          {weak
            ? t("Conviene repasar", "Review first", "À revoir", "復習")
            : t("Siguiente paso", "Next step", "Prochaine étape", "次のステップ")}
        </p>
        <h2 className="study-type">
          {next?.title || t("Simulacro", "Mock exam", "Examen blanc", "模擬試験")}
        </h2>
        <Link className="ac-primary" href={base + (next?.n || "examen")}>
          {t("Estudiar", "Study", "Étudier", "学習を始める")} →
        </Link>
        <div className="ac-menu">
          <Link href={base + "diagnostico"}>
            {t("Diagnóstico", "Diagnostic", "Diagnostic", "診断")}
            <span>{units.length} Q</span>
          </Link>
          <Link href={base + "practica"}>
            {t("Práctica por tema", "Topic practice", "Exercices par thème", "分野別練習")}
            <span>↗</span>
          </Link>
          <Link href={base + "repaso"}>
            {t("Repaso espaciado", "Spaced review", "Révision espacée", "間隔反復")}
            <span>{due}</span>
          </Link>
          <Link href={base + "examen"}>
            {t("Simulacros", "Mock exams", "Examens blancs", "模擬試験")}
            <span>A / B</span>
          </Link>
        </div>
        {p.results
          .filter((r) => r.code === c.code)
          .slice(0, 3)
          .map((r) => (
            <p className="ac-meta" key={r.at}>
              {new Date(r.at).toLocaleDateString(lang)} · {r.form} · {r.hits}/{r.size}
            </p>
          ))}
      </aside>
    </div>
  );
}
