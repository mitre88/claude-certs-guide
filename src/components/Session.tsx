"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Course } from "@/lib/academy";
import type { Question } from "@/lib/content";
import type { Lang } from "@/lib/i18n";
import { load } from "@/lib/study";
import { words } from "@/lib/words";
import { Quiz } from "./Quiz";
type Run = { qs: Question[]; label: string };
export function Session({
  lang,
  c,
  mode,
  items,
  second,
}: {
  lang: Lang;
  c: Course;
  mode: string;
  items: Question[];
  second: Question[];
}) {
  const t = words(lang),
    mock = mode === "examen",
    review = mode === "repaso",
    diag = mode === "diagnostico";
  const [run, set] = useState<Run>();
  const [scope, choose] = useState(0);
  const [due, scheduled] = useState<Question[]>([]);
  const [ready, readySet] = useState(false);
  useEffect(() => {
    const n = Number(new URLSearchParams(location.search).get("d"));
    if (c.domains.some((d) => d.n === n)) choose(n);
    const b = load();
    scheduled(
      items
        .filter((q) => b.attempts[q.id]?.due <= Date.now())
        .sort((x, y) => b.attempts[x.id].due - b.attempts[y.id].due),
    );
    readySet(true);
  }, [items, c]);
  const base = `/${lang}/cert/${c.code}/aula/`;
  const titles = Object.fromEntries(c.domains.map((d) => [d.n, d.title]));
  const title = mock
    ? t("Simulacro", "Mock exam", "Examen blanc", "模擬試験")
    : review
      ? t("Repaso espaciado", "Spaced review", "Révision espacée", "間隔反復")
      : diag
        ? t("Diagnóstico inicial", "Initial assessment", "Diagnostic initial", "初回診断")
        : t("Práctica", "Practice", "Entraînement", "練習");
  if (run)
    return (
      <div className="ac-running">
        <h1 className="study-caption">
          {title} · {run.label}
        </h1>
        <Quiz
          lang={lang}
          cert={c.code}
          mode={mock ? "mock" : "practice"}
          minutes={mock ? 120 : undefined}
          questions={run.qs}
          domainTitles={titles}
          edition={run.label}
        />
      </div>
    );
  const filtered = review ? due : items.filter((q) => !scope || q.domain === scope);
  function start() {
    const pool = [...filtered];
    if (!diag && !review) {
      const prior = load().attempts;
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      pool.sort((a, b) => (prior[a.id]?.due || 0) - (prior[b.id]?.due || 0));
    }
    set({ qs: pool.slice(0, 10), label: diag ? "D" : review ? "R" : "P" });
  }
  return (
    <section className="ac-launch">
      <p className="study-caption">
        {c.role} · {c.level}
      </p>
      <h1 className="study-type">{title}</h1>
      <p className="ac-lead">
        {mock
          ? t(
              "Dos versiones sobre los mismos casos. Cada una evalúa decisiones diferentes. Las soluciones aparecen al entregar.",
              "Two forms revisit the same cases from different angles. Solutions appear on submission.",
              "Deux versions abordent les mêmes cas sous des angles différents. Corrigé après la remise.",
              "同じ事例を異なる視点で問う2種類の模試です。提出後に解説を表示します。",
            )
          : review
            ? t(
                "Los errores vuelven de inmediato. Los aciertos se repasan al cabo de 1, 3, 7, 14 y 30 días.",
                "Misses return immediately. Review correct answers after 1, 3, 7, 14 and 30 days.",
                "Les erreurs reviennent immédiatement. Révisez les bonnes réponses après 1, 3, 7, 14 et 30 jours.",
                "誤答はすぐに、正答は1、3、7、14、30日後に復習します。",
              )
            : diag
              ? t(
                  "Una pregunta por dominio. Al terminar podrás ver qué conviene estudiar primero.",
                  "One question per domain. Find out where to start.",
                  "Une question par domaine. Identifiez vos priorités.",
                  "各分野から1問ずつ解き、優先分野を見つけます。",
                )
              : t(
                  "Series de diez preguntas con explicación inmediata. Primero aparecen las que todavía no has intentado.",
                  "Ten questions with immediate feedback. Unseen items come first.",
                  "Dix questions avec correction immédiate. Les inédites passent en premier.",
                  "10問ずつ解説付きで練習します。未回答の問題を優先します。",
                )}
      </p>
      <p className="ac-meta">
        {t(
          "Material independiente en inglés",
          "Independent English practice items",
          "Exercices indépendants en anglais",
          "英語の独自練習問題",
        )}{" "}
        · {mock ? c.items + " Q · 120 min" : filtered.length + " Q"}
      </p>
      {mock && c.code === "CCAR-F" && (
        <p className="ac-meta">
          {t(
            "4 escenarios por versión",
            "4 scenarios per form",
            "4 scénarios par version",
            "各模試4シナリオ",
          )}
        </p>
      )}
      {!mock && !review && !diag && (
        <select
          value={scope}
          aria-label={t("Dominio", "Domain", "Domaine", "分野")}
          onChange={(e) => choose(Number(e.target.value))}
        >
          <option value={0}>{t("Todos los dominios", "All domains", "Tous les domaines", "全分野")}</option>
          {c.domains.map((d) => (
            <option value={d.n} key={d.n}>
              {d.n} · {d.title}
            </option>
          ))}
        </select>
      )}
      <div className="ac-links">
        {mock ? (
          [items, second].map((qs, i) => (
            <button className="ac-primary" key={i} onClick={() => set({ qs, label: i ? "B" : "A" })}>
              {t("Comenzar", "Start", "Commencer", "開始")} {i ? "B" : "A"} →
            </button>
          ))
        ) : ready && filtered.length ? (
          <button className="ac-primary" onClick={start}>
            {t("Comenzar", "Start", "Commencer", "開始")} · {Math.min(filtered.length, 10)} →
          </button>
        ) : ready ? (
          <Link href={base + "practica"}>
            {t("Al día. Ir a práctica", "All caught up. Practice", "À jour. Exercices", "復習完了。練習へ")} →
          </Link>
        ) : null}
        {!review && !mock && due.length > 0 && (
          <Link href={base + "repaso"}>
            {t("Repasar", "Review", "Réviser", "復習")} ({due.length}) →
          </Link>
        )}
      </div>
    </section>
  );
}
