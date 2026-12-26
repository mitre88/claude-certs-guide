"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useBook, update } from "@/lib/study";
import type { Lang } from "@/lib/i18n";
import { words } from "@/lib/words";

export function LessonTools({
  lang,
  code,
  n,
  count,
}: {
  lang: Lang;
  code: string;
  n: number;
  count: number;
}) {
  const key = code + "/" + n,
    book = useBook(),
    t = words(lang);
  const [focus, set] = useState(false),
    [scroll, position] = useState(0);
  const [failed, error] = useState(false);
  const path = `/${lang}/cert/${code}/aula/`;
  const done = book.read.includes(key);
  useEffect(() => {
    const fail = () => error(true);
    const onScroll = () =>
      position(
        Math.min(1, window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight)),
      );
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") set(false);
    };
    window.addEventListener("aula-unavailable", fail);
    update((b) => {
      b.last = key;
    });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", escape);
    onScroll();
    return () => {
      window.removeEventListener("aula-unavailable", fail);
      window.removeEventListener("keydown", escape);
      window.removeEventListener("scroll", onScroll);
    };
  }, [key]);
  return (
    <div className="ac-tools" data-focus={focus}>
      <span className="ac-line" style={{ transform: "scaleX(" + scroll + ")" }} />
      <button aria-pressed={focus} onClick={() => set(!focus)}>
        {focus
          ? t("Salir del enfoque", "Exit focus", "Quitter", "集中を終了")
          : t("Enfoque", "Focus", "Se concentrer", "集中")}
      </button>
      <button
        aria-pressed={done}
        onClick={() =>
          update((b) => {
            b.read = done ? b.read.filter((x) => x !== key) : [...new Set([...b.read, key])];
            const next = Array.from({ length: count }, (_, i) => code + "/" + (((n + i) % count) + 1)).find(
              (k) => !b.read.includes(k),
            );
            b.last = done ? key : next;
          })
        }
      >
        {done
          ? "✓ " + t("Leído", "Read", "Lu", "既読")
          : t("Marcar leído", "Mark read", "Marquer lu", "既読にする")}
      </button>
      <Link href={path + "practica?d=" + n}>{t("Practicar", "Practice", "Exercices", "練習")} →</Link>
      {failed && (
        <small role="alert">
          {t("No se pudo guardar", "Unable to save", "Enregistrement impossible", "保存できません")}
        </small>
      )}
    </div>
  );
}

export function Recall({ lang, examples }: { lang: Lang; examples: string[][] }) {
  const [idx, set] = useState(0),
    [reveal, show] = useState(false);
  const t = words(lang),
    [incident, fix, test, , note] = examples[idx];
  const move = (delta: number) => {
    set((idx + delta + examples.length) % examples.length);
    show(false);
  };
  return (
    <section className="ac-cards" aria-live="polite">
      <div className="ac-rail">
        <p className="study-caption">{t("Recuerdo activo", "Active recall", "Rappel actif", "想起練習")}</p>
        <span>
          {idx + 1} / {examples.length}
        </span>
      </div>
      <button aria-expanded={reveal} onClick={() => show(!reveal)} className="ac-card" key={idx}>
        <span key={String(reveal)} lang="en">
          {reveal ? fix : incident}
        </span>
        {reveal && <small lang={lang === "es" ? "es" : "en"}>{lang === "es" ? note : test}</small>}
        <i>
          {reveal
            ? t("Ver caso", "View case", "Voir le cas", "事例を見る")
            : t("Mostrar solución", "Reveal answer", "Voir la réponse", "解答を見る")}{" "}
          ↻
        </i>
      </button>
      <div className="ac-rail">
        <button onClick={() => move(-1)}>← {t("Anterior", "Previous", "Précédent", "前へ")}</button>
        <button onClick={() => move(1)}>{t("Siguiente", "Next", "Suivant", "次へ")} →</button>
      </div>
    </section>
  );
}
