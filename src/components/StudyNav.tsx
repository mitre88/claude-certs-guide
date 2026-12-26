"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { LANG_NAMES, LOCALES, t, type Lang } from "@/lib/i18n";

type CourseLink = { code: string; role: string; level: string };

const labels = {
  es: { home: "Inicio", menu: "Menú", search: "Buscar temas", archive: "Archivo", backup: "Mis datos" },
  en: { home: "Home", menu: "Menu", search: "Search topics", archive: "Archive", backup: "My data" },
  fr: { home: "Accueil", menu: "Menu", search: "Rechercher un sujet", archive: "Archives", backup: "Mes données" },
  ja: { home: "ホーム", menu: "メニュー", search: "トピックを検索", archive: "アーカイブ", backup: "学習データ" },
};

function BookMark() {
  return (
    <svg width="39" height="39" viewBox="0 0 40 40" fill="currentColor" aria-hidden="true">
      <path d="M19 34C14 30 9 29 2 29V12l4 1v13c5 0 10 3 13 6zm2 0c5-4 10-5 17-5V12l-4 1v13c-5 0-10 3-13 6z" />
      <path d="M19 30c-3-4-7-5-11-6V7c6 2 9 4 11 8zm2 0c3-4 7-5 11-6V10c-4 1-9 5-11 9zM23 1c.5 5 1 6 6 7-5 1-5.5 2-6 7-1-5-2-6-6-7 4-1 5-2 6-7Z" />
    </svg>
  );
}

function toggleTheme() {
  const root = document.documentElement;
  const next = getComputedStyle(root).colorScheme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  try {
    localStorage.setItem("theme", next);
  } catch {
    // Storage can be unavailable in private browsing.
  }
}

export function StudyNav({ lang, courses }: { lang: Lang; courses: CourseLink[] }) {
  const pathname = usePathname() || `/${lang}`;
  const menu = useRef<HTMLDetailsElement>(null);
  const s = t(lang);
  const l = labels[lang];
  const home = `/${lang}`;
  const path = `${home}/ruta`;
  const current = pathname.split("/")[3];

  useEffect(() => {
    const node = menu.current;
    if (!node) return;
    node.open = false;
    function outside(e: Event) {
      if (node?.open && !node.contains(e.target as Node)) node.open = false;
    }
    function escape(e: KeyboardEvent) {
      if (node?.open && e.key === "Escape") {
        node.open = false;
        node.querySelector("summary")?.focus();
      }
    }
    document.addEventListener("focusin", outside);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("focusin", outside);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [pathname]);

  return (
    <header className="study-head">
      <div className="study-width study-bar">
        <Link href={home} className="study-brand study-type" aria-label={s.nav.brand}>
          <BookMark /><span>{s.nav.brand}</span><b>Claude</b>
        </Link>
        <nav className="study-links" aria-label={l.menu}>
          <Link className="study-wide" href={home} aria-current={pathname === home ? "page" : undefined}>{l.home}</Link>
          <details ref={menu} className="study-menu">
            <summary className={pathname.startsWith(`${home}/cert/`) ? "study-current" : undefined}>
              <span className="study-wide">{s.footer.certsLabel}</span>
              <svg className="study-wide" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="m3 6 5 5 5-5" /></svg>
              <span className="study-small"><span className="study-hidden">{l.menu}</span><i /><i /></span>
            </summary>
            <div className="study-pop" onClick={(e) => {
              if ((e.target as Element).closest("a") && menu.current) menu.current.open = false;
            }}>
              <Link className="study-small" href={home}>{l.home}</Link>
              <Link className="study-small" href={path}>{s.footer.rutaLink}</Link>
              <Link className="study-caption" href={`${home}#certificaciones`}>{s.footer.certsLabel} ↓</Link>
              {courses.map(({ code, role, level }) => (
                <Link key={code} href={`${home}/cert/${code}`} aria-current={current === code ? "location" : undefined}>
                  <span lang="en">{role} {level}</span><small>{code}</small>
                </Link>
              ))}
              <div>
                <Link href={`${path}#archivo`}>{l.archive}</Link>
                <Link href={`${path}#datos`}>{l.backup}</Link>
              </div>
            </div>
          </details>
          <Link className="study-wide" href={path} aria-current={pathname === path ? "page" : undefined}>{s.footer.rutaLink}</Link>
        </nav>
        <div className="study-tools">
          <Link href={path} aria-label={l.search} title={l.search}>
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15.5 15.5 5.5 5.5"/></svg>
          </Link>
          <label className="study-language">
            <span aria-hidden="true">{lang.toUpperCase()}</span>
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="m3 6 5 5 5-5" /></svg>
            <select value={lang} aria-label={s.langSwitcher} onChange={(e) => {
              const url = new URL(window.location.href);
              url.pathname = url.pathname.replace(/^\/[^/]+/, `/${e.target.value}`);
              window.location.assign(url);
            }}>
              {LOCALES.map((locale) => <option key={locale} lang={locale} value={locale}>{LANG_NAMES[locale]}</option>)}
            </select>
          </label>
          <button type="button" onClick={toggleTheme}>
            <span className="study-day" title={s.nav.themeToDark}>
              <span className="study-hidden">{s.nav.themeToDark}</span>
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true"><path d="M21 14A9.3 9.3 0 0 1 10 3a9.2 9.2 0 1 0 11 11Z" /></svg>
            </span>
            <span className="study-night" title={s.nav.themeToLight}>
              <span className="study-hidden">{s.nav.themeToLight}</span>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></svg>
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
