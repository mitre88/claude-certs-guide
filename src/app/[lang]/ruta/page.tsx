import { lessonNotes } from "@/lib/notes";
import { notFound } from "next/navigation";
import { catalog } from "@/lib/academy";
import { isLang } from "@/lib/i18n";
import { IndexView } from "@/components/IndexView";
import "../../classroom.css";
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return { title: "Claude Certified · 2026", alternates: { canonical: "/" + lang + "/ruta" } };
}
export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <IndexView
      lang={lang}
      courses={catalog(lang)}
      notes={
        lang === "es"
          ? catalog(lang).flatMap((c) => c.domains.map((d) => lessonNotes(c.code, d.n).join(" ")))
          : []
      }
    />
  );
}
