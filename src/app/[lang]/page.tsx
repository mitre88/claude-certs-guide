import { notFound } from "next/navigation";
import { StudyHome } from "@/components/StudyHome";
import { catalog } from "@/lib/academy";
import { isLang } from "@/lib/i18n";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();

  const courses = catalog(lang).map(({ code, role, level, version, domains }) => ({
    code, role, level, version,
    domains: domains.map(({ n, title, weight }) => ({ n, title, weight })),
  }));

  return <StudyHome lang={lang} courses={courses} />;
}
