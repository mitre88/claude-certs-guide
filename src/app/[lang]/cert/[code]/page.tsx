import { notFound } from "next/navigation";
import { catalog, courseFor, prep, academy } from "@/lib/academy";
import { isLang } from "@/lib/i18n";
import { CourseMap } from "@/components/CourseMap";
import { words } from "@/lib/words";
import Link from "next/link";
type Props = { params: Promise<{ lang: string; code: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => catalog("es").map(({ code }) => ({ code }));
export async function generateMetadata({ params }: Props) {
  const { lang, code } = await params;
  const c = isLang(lang) && courseFor(lang, code);
  if (!c) return {};
  return {
    title: `Claude Certified ${c.role} · ${c.level} (${code}) v${c.version}`,
    alternates: { canonical: `/${lang}/cert/${code}` },
  };
}
export default async function CoursePage({ params }: Props) {
  const { lang, code } = await params;
  if (!isLang(lang)) notFound();
  const c = courseFor(lang, code);
  if (!c) notFound();
  const t = words(lang),
    base = `/${lang}/cert/${code}`;
  return (
    <div className="study-width ac">
      <nav className="ac-crumb">
        <Link href={`/${lang}/ruta`}>← {t("Todas las rutas", "All paths", "Parcours", "全コース")}</Link>
        <span>
          {code} · v{c.version}
        </span>
      </nav>
      <header className="ac-head">
        <div>
          <p className="study-caption">Claude Certified</p>
          <h1 className="study-type">
            {c.role} <em>{c.level}</em>
          </h1>
        </div>
        <p className="ac-meta">
          {c.domains.length} {t("dominios", "domains", "domaines", "分野")} · {c.items}{" "}
          {t("preguntas", "questions", "questions", "問")} · 120 min
          <br />
          {code === "CCAR-F"
            ? t("4 de 6 escenarios", "4 of 6 scenarios", "4 scénarios sur 6", "6つのうち4シナリオ")
            : t(
                "60 puntuadas y 10 piloto",
                "60 scored and 10 pilot",
                "60 notées et 10 pilotes",
                "採点60問・試行10問",
              )}{" "}
          · EN / JA
        </p>
      </header>
      <CourseMap c={c} lang={lang} />
      <section className="ac-source">
        <h2 className="study-type">
          {t("Antes del examen", "Before your exam", "Avant l’examen", "受験前に")}
        </h2>
        <p>
          {t(
            "Examen para socios de Anthropic. Confirma la elegibilidad y usa el nombre exacto de tu identificación. La nota oficial es escalada. El porcentaje de práctica no predice el resultado. Durante el examen trabaja por tu cuenta, sin IA.",
            "Partner exam. Check eligibility and match your ID exactly. The official score is scaled. Practice accuracy does not predict the result. Work independently without AI during the exam.",
            "Examen réservé aux partenaires. Vérifiez votre admissibilité et le nom sur votre pièce d’identité. Le pourcentage d’entraînement ne prédit pas la note officielle. Passez l’examen sans assistance ni IA.",
            "パートナー向け試験です。受験資格と身分証明書の氏名を確認してください。公式スコアは換算値です。練習の正答率は合否を示しません。試験中は AI を使わず、自力で解答してください。",
          )}
        </p>
        <div className="ac-links">
          <a href={c.url}>
            {t("Guía oficial", "Exam guide", "Guide officiel", "公式ガイド")} v{c.version} ↗
          </a>
          <a href={prep(c)}>
            {t("Cursos de preparación", "Prep courses", "Cours préparatoires", "準備コース")} ↗
          </a>
          <a href={academy + "/page/partner-certifications"}>
            {t("Inscripción", "Registration", "Inscription", "申し込み")} ↗
          </a>
          <a href={academy + "/page/faq-certifications"}>FAQ ↗</a>
          {code !== "CCDV-P" && (
            <Link href={base + "/archivo"}>{t("Archivo", "Archive", "Archives", "アーカイブ")} v1.0 →</Link>
          )}
        </div>
      </section>
    </div>
  );
}
