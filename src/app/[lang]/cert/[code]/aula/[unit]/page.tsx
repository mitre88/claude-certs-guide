import { lessonNotes } from "@/lib/notes";
import { notFound } from "next/navigation";
import Link from "next/link";
import { catalog, courseFor, casesFor, questions, modes, readingFor, topicIndex } from "@/lib/academy";
import { domain } from "@/lib/content";
import { isLang } from "@/lib/i18n";
import { words } from "@/lib/words";
import { LessonTools, Recall } from "@/components/LessonTools";
import { StudyLab } from "@/components/StudyLab";
import { Session } from "@/components/Session";
import { primer } from "@/lib/primer";
type Props = { params: Promise<{ lang: string; code: string; unit: string }> };
export const dynamicParams = false;
export const generateStaticParams = () =>
  catalog("es").flatMap((c) =>
    [...modes, ...c.domains.map((d) => String(d.n))].map((unit) => ({ code: c.code, unit })),
  );
export async function generateMetadata({ params }: Props) {
  const { lang, code, unit } = await params;
  const c = isLang(lang) && courseFor(lang, code);
  if (!c) return {};
  return {
    title: (c.domains[Number(unit) - 1]?.title || unit) + " · " + code,
    alternates: { canonical: `/${lang}/cert/${code}/aula/${unit}` },
  };
}
export default async function Room({ params }: Props) {
  const { lang, code, unit } = await params;
  if (!isLang(lang)) notFound();
  const c = courseFor(lang, code);
  if (!c) notFound();
  const t = words(lang),
    base = `/${lang}/cert/${code}`,
    path = base + "/aula/";
  const crumb = (
    <nav className="ac-crumb">
      <Link href={base}>
        ← {c.role} {c.level}
      </Link>
      <span>
        {code} · v{c.version}
      </span>
    </nav>
  );
  if (modes.includes(unit)) {
    const exam = unit === "examen";
    const list = exam ? questions(c, lang, 0) : questions(c, lang);
    return (
      <div className="study-width ac ac-practice">
        {crumb}
        <Session
          key={code + unit + lang}
          lang={lang}
          c={c}
          mode={unit}
          items={unit === "diagnostico" ? c.domains.map((d) => list.find((x) => x.domain === d.n)!) : list}
          second={exam ? questions(c, lang, 1) : []}
        />
      </div>
    );
  }
  const n = Number(unit),
    d = c.domains[n - 1];
  if (!d) notFound();
  const examples = casesFor(code, n),
    [related, num] = readingFor(code, n),
    reading = domain(lang, related, num);
  const next = c.domains[n],
    intro = primer(lang, code, n);
  return (
    <div className="study-width ac ac-lesson">
      {crumb}
      <div className="ac-book">
        <article className="ac-body">
          <div className="ac-supra">
            <span>
              {t("Dominio", "Domain", "Domaine", "分野")} {n} / {c.domains.length}
            </span>
            <span>
              {d.weight}% · {d.quota} Q
            </span>
          </div>
          <h1 className="study-type">{d.title}</h1>
          <LessonTools key={code + n} lang={lang} code={code} n={n} count={c.domains.length} />
          <p className="ac-lead">{intro}</p>
          <section id="temas">
            <h2 className="study-type">
              {t("Decisiones clave", "Key decisions", "Décisions clés", "判断のポイント")}
            </h2>
            <p className="ac-meta">
              {t(
                "Los casos usan el vocabulario inglés del examen. Intenta resolverlos antes de abrir la respuesta.",
                "Try each case before revealing the answer.",
                "Étudiez les cas en anglais avant de révéler les réponses.",
                "英語で事例を読み、解答を開く前に考えましょう。",
              )}
            </p>
            {d.topics.map((name, i) => (
              <section key={name} id={"t" + i} className="ac-topic">
                <div className="ac-rail">
                  <span className="study-caption">
                    {n}.{i + 1}
                  </span>
                  <a href={c.url + "#page=" + d.pages[i]} target="_blank" rel="noreferrer">
                    PDF · p. {d.pages[i]} ↗
                  </a>
                </div>
                <h3 lang="en">{name}</h3>
                {lang === "es" && <p className="ac-theory">{lessonNotes(code, n)[i]}</p>}
                {examples.map(
                  ([incident, fix, test, trap, note], j) =>
                    topicIndex(code, d, j) === i && (
                      <div key={j}>
                        <p className="ac-case" lang="en">
                          {incident}
                        </p>
                        <details>
                          <summary>
                            {t("Resolver el caso", "Work through the case", "Résoudre le cas", "事例の解説")}
                          </summary>
                          <div className="ac-answer">
                            {lang === "es" && <p>{note}</p>}
                            <dl>
                              {[
                                [t("Decisión", "Decision", "Décision", "判断"), fix],
                                [t("Prueba", "Check", "Test", "検証"), test],
                                [t("Error típico", "Common error", "Erreur fréquente", "よくある誤り"), trap],
                              ].map(([label, text]) => (
                                <div key={label}>
                                  <dt>{label}</dt>
                                  <dd lang="en">{text}</dd>
                                </div>
                              ))}
                            </dl>
                          </div>
                        </details>
                      </div>
                    ),
                )}
              </section>
            ))}
          </section>
          <section id="lab">
            <StudyLab lang={lang} code={code} n={n} />
          </section>
          <div id="cards">
            <Recall key={n} lang={lang} examples={examples} />
          </div>
          {reading && (
            <details className="ac-reader" id="lectura">
              <summary>
                {t("Lectura de fondo", "Further reading", "Pour approfondir", "参考資料")} · {reading.titleEs}
              </summary>
              <p className="ac-meta">
                {t(
                  "Biblioteca de julio de 2026. Para los requisitos actuales consulta la guía de esta edición.",
                  "July 2026 library. Refer to this edition’s guide for current requirements.",
                  "Bibliothèque de juillet 2026. Consultez le guide actuel pour les modalités.",
                  "2026年7月の資料です。最新の要件は現行ガイドを参照してください。",
                )}
              </p>
              <div className="prose-study" dangerouslySetInnerHTML={{ __html: reading.html }} />
            </details>
          )}
          <div className="ac-bottom">
            <Link href={path + "practica?d=" + n} className="ac-primary">
              {t("Practicar este tema", "Practice this topic", "Exercices du thème", "この分野を練習")} →
            </Link>
            <Link href={path + (next?.n || "examen")}>
              {next?.title || t("Simulacro", "Mock exam", "Examen blanc", "模擬試験")} →
            </Link>
          </div>
        </article>
        <aside className="ac-toc">
          <h2 className="study-caption">
            {t("En esta lección", "In this lesson", "Dans cette leçon", "レッスンの内容")}
          </h2>
          {d.topics.map((name, i) => (
            <a key={name} lang="en" href={"#t" + i}>
              {n}.{i + 1}　{name}
            </a>
          ))}
          <a href="#lab">{t("Laboratorio", "Lab", "Laboratoire", "実習")}</a>
          <a href="#cards">{t("Tarjetas", "Flashcards", "Cartes", "暗記カード")}</a>
          <a href="#lectura">{t("Lectura de fondo", "Further reading", "Pour approfondir", "参考資料")}</a>
          <a href={c.url + "#page=" + d.page}>
            {t("Guía oficial", "Official guide", "Guide officiel", "公式ガイド")} ↗
          </a>
          <Link href={base}>
            {t("Ver todos los dominios", "All domains", "Tous les domaines", "全分野")} →
          </Link>
        </aside>
      </div>
    </div>
  );
}
