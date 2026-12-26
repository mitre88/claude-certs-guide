import { ArchiveLabel } from "@/components/ArchiveLabel";
import { isLang } from "@/lib/i18n";
import "../../../classroom.css";
export default async function CourseLayout({
  params,
  children,
}: {
  params: Promise<{ lang: string; code: string }>;
  children: React.ReactNode;
}) {
  const { lang, code } = await params;
  return (
    <>
      {isLang(lang) && <ArchiveLabel lang={lang} code={code} />}
      {children}
    </>
  );
}
