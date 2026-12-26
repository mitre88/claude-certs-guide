import type { Metadata } from "next";
import { Fraunces, Newsreader, JetBrains_Mono } from "next/font/google";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Analytics } from "@vercel/analytics/next";
import { StudyNav } from "@/components/StudyNav";
import { catalog } from "@/lib/academy";
import { LOCALES, LANG_TAGS, isLang, t } from "@/lib/i18n";
import "../globals.css";
import "../home.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  axes: ["SOFT", "WONK", "opsz"],
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

const copy = {
  es: {
    description: "Prepara gratis las cinco certificaciones de Claude. Estudia 34 dominios, practica por tema y haz dos simulacros por certificación.",
    archive: "Archivo", backup: "Guardar y restaurar progreso", badge: "Insignia de Claude Code",
  },
  en: {
    description: "Study for all five Claude certifications for free. Explore 34 domains, practice by topic and take two mock exams per certification.",
    archive: "Archive", backup: "Back up and restore progress", badge: "Claude Code badge",
  },
  fr: {
    description: "Préparez gratuitement les cinq certifications Claude. Révisez 34 domaines, exercez-vous par thème et passez deux examens blancs par certification.",
    archive: "Archives", backup: "Sauvegarder et restaurer la progression", badge: "Badge Claude Code",
  },
  ja: {
    description: "Claude の5つの認定資格を無料で学べます。全34分野の教材とテーマ別の練習問題に加え、各資格に2回分の模擬試験を用意しています。",
    archive: "アーカイブ", backup: "進捗の保存と復元", badge: "Claude Code バッジ",
  },
};

export const dynamicParams = false;
export const generateStaticParams = () => LOCALES.map((lang) => ({ lang }));

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const S = t(lang);
  const { description } = copy[lang];
  return {
    metadataBase: new URL("https://curso-claude-web.vercel.app"),
    title: { default: S.meta.siteTitle, template: S.meta.template },
    description,
    alternates: {
      canonical: `/${lang}`,
      languages: Object.fromEntries(LOCALES.map((l) => [LANG_TAGS[l], `/${l}`])),
    },
    openGraph: {
      type: "website",
      locale: lang === "es" ? "es_ES" : lang === "en" ? "en_US" : lang === "fr" ? "fr_FR" : "ja_JP",
      title: S.meta.siteTitle,
      description,
    },
  };
}

const THEME_BOOT = `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch(e){}})()`;

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const S = t(lang);
  const labels = copy[lang];
  const courses = catalog(lang).map(({ code, role, level }) => ({ code, role, level }));
  const path = `/${lang}/ruta`;

  return (
    <html lang={LANG_TAGS[lang]} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
      </head>
      <body className={`${fraunces.variable} ${newsreader.variable} ${jetbrains.variable}`}>
        <a href="#main" className="study-skip">{S.nav.skip}</a>
        <StudyNav lang={lang} courses={courses} />
        <main id="main" tabIndex={-1}>{children}</main>
        <footer className="study-foot">
          <div className="study-width study-colophon">
            <div>
              <p className="study-type">{S.nav.brand}</p>
              <p>{labels.description}</p>
              <Link className="study-coffee" href={`/${lang}/donar`}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                  <path d="M3 8h14v5a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM17 9h2a3 3 0 0 1 0 6h-2M2 22h18M7 5c1-1-1-2 0-3m5 3c1-1-1-2 0-3" />
                </svg>
                {S.footer.coffeeLink}
              </Link>
            </div>
            <nav aria-label={S.footer.certsLabel}>
              <p className="study-caption">{S.footer.certsLabel}</p>
              {courses.map((c) => (
                <Link key={c.code} href={`/${lang}/cert/${c.code}`} lang="en">{c.role} {c.level}</Link>
              ))}
            </nav>
            <nav aria-label={S.footer.linksLabel}>
              <p className="study-caption">{S.footer.linksLabel}</p>
              <Link href={path}>{S.footer.rutaLink}</Link>
              <Link href={`${path}#claude-code`}>{labels.badge}</Link>
              <Link href={`${path}#archivo`}>{labels.archive}</Link>
              <Link href={`${path}#datos`}>{labels.backup}</Link>
              <a href="https://anthropic-partners.skilljar.com/page/partner-certifications" target="_blank" rel="noreferrer">{S.footer.officialReg}</a>
              <a href="https://www.pearsonvue.com/us/en/anthropic.html" target="_blank" rel="noreferrer">{S.footer.pearson}</a>
            </nav>
          </div>
          <p className="study-width study-legal">{S.footer.disclaimer}</p>
        </footer>
        {process.env.VERCEL === "1" && <Analytics />}
      </body>
    </html>
  );
}
