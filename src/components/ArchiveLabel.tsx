"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { words } from "@/lib/words";
import type { Lang } from "@/lib/i18n";
export function ArchiveLabel({ lang, code }: { lang: Lang; code: string }) {
  const path = usePathname().split("/")[4],
    t = words(lang);
  if (!path || path === "aula") return null;
  return (
    <aside className="ac-archive">
      <div className="study-width">
        <Link href={`/${lang}/cert/${code}/archivo`}>
          {t(
            "Archivo · julio 2026",
            "Archive · July 2026",
            "Archives · juillet 2026",
            "アーカイブ · 2026年7月",
          )}{" "}
          · v1.0
        </Link>
        <Link href={`/${lang}/cert/${code}`}>
          {t("Ir al temario vigente", "Current syllabus", "Programme actuel", "最新の試験範囲")} →
        </Link>
      </div>
    </aside>
  );
}
