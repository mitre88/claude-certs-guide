import type { Lang } from "./i18n";
export function words(lang: Lang) {
  return (es: string, en: string, fr: string, ja: string) => ({ es, en, fr, ja })[lang];
}
