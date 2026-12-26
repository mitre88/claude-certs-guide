"use client";
import { useState } from "react";
import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import type { Course } from "@/lib/academy";
import { words } from "@/lib/words";
import { load, STORAGE, OLD, valid } from "@/lib/study";
const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
const partner = "https://anthropic-partners.skilljar.com";
function Backup({ lang }: { lang: Lang }) {
  const t = words(lang),
    [msg, set] = useState("");
  const fail = t(
    "No se pudo procesar la copia",
    "Unable to process backup",
    "Copie impossible",
    "処理できませんでした",
  );
  function download() {
    try {
      const data = {
        schema: "claude-study/2",
        current: load(),
        archive: JSON.parse(localStorage.getItem(OLD) || "null"),
      };
      const a = document.createElement("a");
      const url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: "application/json" }));
      a.href = url;
      a.download = "claude-study.json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    } catch {
      set(fail);
    }
  }
  async function restore(file: File) {
    try {
      if (file.size > 4000000) throw Error();
      const { schema, current, archive } = JSON.parse(await file.text());
      if (schema !== "claude-study/2" || !valid(current)) throw Error();
      if (archive !== null) {
        if (
          !Array.isArray(archive.readDomains) ||
          !Array.isArray(archive.checked) ||
          !Array.isArray(archive.mocks) ||
          !Array.isArray(archive.attempts) ||
          ![...archive.checked, ...archive.readDomains].every((x) => typeof x === "string") ||
          !archive.attempts.every(
            (x: Record<string, unknown>) =>
              x &&
              typeof x.cert === "string" &&
              typeof x.qid === "string" &&
              Number.isFinite(x.domain) &&
              typeof x.correct === "boolean" &&
              Number.isFinite(x.at),
          ) ||
          !archive.mocks.every(
            (m: Record<string, unknown>) =>
              m &&
              typeof m.cert === "string" &&
              [m.at, m.scaled, m.total, m.correct, m.seconds].every(Number.isFinite) &&
              m.byDomain &&
              typeof m.byDomain === "object" &&
              Object.values(m.byDomain).every(
                (x) => x && Number.isFinite(x.total) && Number.isFinite(x.correct),
              ),
          )
        )
          throw Error();
      }
      if (
        !confirm(
          t(
            "¿Reemplazar el progreso local con esta copia?",
            "Replace local progress with this backup?",
            "Remplacer la progression locale par cette sauvegarde ?",
            "学習履歴を上書きしますか？",
          ),
        )
      )
        return;
      const prev = localStorage.getItem(STORAGE);
      localStorage.setItem(STORAGE, JSON.stringify(current));
      try {
        if (archive) localStorage.setItem(OLD, JSON.stringify(archive));
      } catch (e) {
        if (prev) localStorage.setItem(STORAGE, prev);
        else localStorage.removeItem(STORAGE);
        throw e;
      }
      window.dispatchEvent(new Event("aula-change"));
      set(t("Progreso restaurado", "Progress restored", "Progression restaurée", "復元しました"));
    } catch {
      set(fail);
    }
  }
  return (
    <section className="ac-source" id="datos">
      <h2 className="study-type">{t("Tu progreso", "Your progress", "Votre progression", "学習履歴")}</h2>
      <p>
        {t(
          "El avance se guarda en este navegador. Exporta una copia para estudiar en otro dispositivo, incluida la edición de julio.",
          "Your progress stays in this browser. Export both editions to study on another device.",
          "Votre progression reste dans ce navigateur. Exportez les deux éditions vers un autre appareil.",
          "履歴はこのブラウザに保存されます。両方の版の履歴を別の端末に移せます。",
        )}
      </p>
      <div className="ac-links">
        <button className="ac-primary" onClick={download}>
          {t("Exportar", "Export", "Exporter", "書き出す")} ↓
        </button>
        <label className="ac-import">
          {t("Importar", "Import", "Importer", "読み込む")} ↑
          <input
            type="file"
            accept=".json"
            onChange={(e) => {
              const f = e.currentTarget.files?.[0];
              if (f) restore(f);
              e.currentTarget.value = "";
            }}
          />
        </label>
        <span role="status">{msg}</span>
      </div>
    </section>
  );
}
export function IndexView({ lang, courses, notes }: { lang: Lang; courses: Course[]; notes: string[] }) {
  const t = words(lang);
  const [query, set] = useState(""),
    q = fold(query.trim());
  const title = t("Índice de estudio", "Study index", "Index des cours", "学習目次");
  const results = courses
    .flatMap((c) => c.domains.map((d) => ({ c, d, base: `/${lang}/cert/${c.code}/aula/${d.n}` })))
    .filter(({ c, d }, i) =>
      fold([c.code, c.role, c.level, d.en, d.es, d.fr, d.ja, ...d.topics, notes[i] || ""].join(" ")).includes(
        q,
      ),
    );
  return (
    <div className="study-width ac ac-index">
      <nav className="ac-crumb">
        <Link href={"/" + lang}>← {t("Mi aula", "My desk", "Mon espace", "ホーム")}</Link>
        <a href="#archivo">{t("Archivo", "Archive", "Archives", "旧版")} ↓</a>
      </nav>
      <h1 className="study-type">{title}</h1>
      <p className="ac-lead">
        {t(
          "Elige un rol y empieza por Foundations. Developer y Architect también cuentan con un nivel Professional. Puedes entrar en cualquier tema.",
          "Choose a role and start with Foundations. Developer and Architect also offer Professional. Jump to any topic.",
          "Choisissez un rôle et commencez par Foundations. Developer et Architect proposent aussi Professional. Accès libre à chaque thème.",
          "役割を選んで Foundations から始めましょう。Developer と Architect には Professional もあります。どの分野からでも学べます。",
        )}
      </p>
      <div className="ac-search">
        <input
          type="search"
          value={query}
          onChange={(e) => set(e.target.value)}
          aria-label={title}
          placeholder={t(
            "Buscar temas, MCP, agentes…",
            "Search topics, MCP, agents…",
            "Rechercher un sujet, MCP, agents…",
            "分野、MCP、エージェントを検索…",
          )}
        />
        <span role="status">{results.length} / 34</span>
      </div>
      {!results.length && (
        <button className="ac-primary" onClick={() => set("")}>
          {t("Mostrar todo", "Show all", "Tout afficher", "すべて表示")}
        </button>
      )}
      {courses.map((c) => {
        const rows = results.filter((r) => r.c.code === c.code);
        if (!rows.length) return null;
        return (
          <section className="ac-set" key={c.code}>
            <div>
              <small className="study-caption">
                {c.code} · v{c.version}
              </small>
              <h2 className="study-type">
                <Link href={`/${lang}/cert/${c.code}`}>
                  {c.role}
                  <br />
                  {c.level} ↗
                </Link>
              </h2>
              <a className="ac-meta" href={c.url}>
                PDF ↗
              </a>
            </div>
            <div>
              {rows.map(({ d, base }) => (
                <details key={d.n} open={q ? true : undefined}>
                  <summary>
                    {d.n}　{d.title} <small>{d.weight}%</small>
                  </summary>
                  <div className="ac-peek">
                    {d.topics.map((name, i) => (
                      <Link href={base + "#t" + i} lang="en" key={name}>
                        {d.n}.{i + 1}　{name} <span>p. {d.pages[i]} ↗</span>
                      </Link>
                    ))}
                  </div>
                </details>
              ))}
            </div>
          </section>
        );
      })}
      <section className="ac-source" id="claude-code">
        <h2 className="study-type">Claude Code</h2>
        <p>
          {t(
            "Ruta complementaria con cursos, proyecto y evaluación para la insignia de Claude Code. La insignia es independiente de los cinco exámenes.",
            "Additional courses, a project and assessment for the Claude Code badge, separate from the five exams.",
            "Cours, projet et évaluation pour le badge Claude Code, distinct des cinq examens.",
            "5つの試験とは別に、Claude Code バッジのための講座、課題、評価があります。",
          )}
        </p>
        <div className="ac-links">
          {[
            ["Claude Developer", "/path/claude-developer"],
            ["Claude Code", "/page/all-courses?g=code"],
            ["Partner Badge", "/path/partner-badge-claude-code"],
          ].map(([label, url]) => (
            <a key={url} href={partner + url}>
              {label} ↗
            </a>
          ))}
        </div>
      </section>
      <section className="ac-source" id="archivo">
        <h2 className="study-type">
          {t("Archivo de versiones", "Edition archive", "Archives des éditions", "公開版の履歴")}
        </h2>
        <p>
          {t(
            "Julio de 2026 conserva las cuatro guías v1.0 y tu progreso anterior. En noviembre se incorporó Developer Professional. Architect Foundations v1.1 actualizó el registro y la identificación, sin cambios de temario. En diciembre cambiaron los objetivos de las cuatro originales.",
            "July 2026 retains four v1.0 guides and prior progress. November added Developer Professional and updated Architect Foundations registration in v1.1. December revised the objectives of the original four.",
            "Juillet 2026 conserve les quatre guides v1.0 et votre progression. Novembre ajoute Developer Professional et révise l’inscription Architect Foundations en v1.1. Décembre modifie les quatre programmes initiaux.",
            "2026年7月の4つの初版と履歴を保存。11月に Developer Professional を追加し、Architect Foundations v1.1 は登録方法を変更。12月に当初の4試験の目標が改訂されました。",
          )}
        </p>
        <div className="ac-links">
          {courses
            .filter((c) => c.code !== "CCDV-P")
            .map((c) => (
              <Link key={c.code} href={`/${lang}/cert/${c.code}/archivo`}>
                {c.code} v1.0 →
              </Link>
            ))}
        </div>
      </section>
      <Backup lang={lang} />
    </div>
  );
}
