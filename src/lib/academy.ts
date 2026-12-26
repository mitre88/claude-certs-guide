import editions from "@/content/editions.json";
import associate from "@/content/cases/CCAO-F.json";
import developer from "@/content/cases/CCDV-F.json";
import professional from "@/content/cases/CCDV-P.json";
import architect from "@/content/cases/CCAR-F.json";
import principal from "@/content/cases/CCAR-P.json";
import type { Lang } from "./i18n";
import type { Question } from "./content";

const books: Record<string, string[][][]> = {
  "CCAO-F": associate,
  "CCDV-F": developer,
  "CCDV-P": professional,
  "CCAR-F": architect,
  "CCAR-P": principal,
};
export function catalog(lang: Lang) {
  return editions.map((c) => ({
    ...c,
    items: c.code === "CCAR-F" ? 60 : 70,
    domains: c.domains.map((d) => ({ ...d, title: d[lang] })),
  }));
}
export type Course = ReturnType<typeof catalog>[number];
export type Unit = Course["domains"][number];
export const casesFor = (code: string, n: number) => books[code][n - 1];
export const academy = "https://anthropic-partners.skilljar.com";
export const prep = (c: Course) =>
  academy +
  (c.code === "CCAR-F"
    ? "/page/claude-certified-architect-foundations-prep-courses"
    : "/path/claude-certified-" + c.role.toLowerCase() + "-" + c.level.toLowerCase());
export const modes = ["diagnostico", "practica", "examen", "repaso"];
export const courseFor = (lang: Lang, code: string) => catalog(lang).find((c) => c.code === code);
export const readingFor = (code: string, n: number): [string, number] =>
  code !== "CCDV-P"
    ? [code, n]
    : (
        [
          ["CCAR-F", 1],
          ["CCAR-P", 3],
          ["CCAR-P", 4],
          ["CCDV-F", 4],
          ["CCAR-P", 4],
          ["CCDV-F", 5],
          ["CCAR-P", 5],
          ["CCAR-P", 7],
        ] as [string, number][]
      )[n - 1];

// Primary competency first, then extra drills. Do not assign extra cases by array modulo.
const extra: Record<string, number[][]> = {
  "CCAO-F": [[1, 2, 3], [4, 2, 1], [1, 3], [1, 3, 2], [2], [2, 1, 3]],
  "CCDV-F": [[1, 3, 3], [1, 1, 4], [2], [1, 2], [3], [3], [], [1]],
  "CCDV-P": [[2, 1], [1, 1, 4], [1], [1, 1], [1], [2], [1], []],
  "CCAR-F": [[3], [4], [], [], []],
  "CCAR-P": [[2], [], [], [], [], [], []],
};
export function topicIndex(code: string, d: Unit, i: number) {
  return i < d.topics.length ? i : extra[code][d.n - 1][i - d.topics.length] - 1;
}

// Four decisions per incident. A and B assess different facets of the same casebook.
const projects = [
  "Support · The service triages cases, checks policy and hands off exceptions.",
  "Code generation · A team shares a repository and ships changes through reviewed patches.",
  "Research · A coordinator gathers sources from several specialist agents and publishes a synthesis.",
  "Developer productivity · An internal assistant discovers and calls project tools for engineers.",
  "CI · A review service inspects changes, runs checks and reports findings on a pull request.",
  "Extraction · A document pipeline normalizes records, checks evidence and routes exceptions.",
];
function rotate<T>(a: T[], n: number) {
  return a.slice(n % a.length).concat(a.slice(0, n % a.length));
}
function mix<T>(a: T[], seed: number) {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((seed / 4294967296) * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}
export function questions(c: Course, lang: Lang, form?: 0 | 1): Question[] {
  const all = c.domains.flatMap((d) => {
    const group = casesFor(c.code, d.n);
    const seed = d.n * 3511 + c.code.charCodeAt(2) * 79 + c.code.charCodeAt(5);
    const context =
      c.code === "CCAR-F" && form !== undefined
        ? projects[
            [
              [3, 1, 2, 6, 3],
              [1, 4, 5, 3, 1],
            ][form][d.n - 1] - 1
          ]
        : "";
    const sets = [0, 1, 2, 3].map((f) =>
      group.map(([incident, fix, test, pitfall, note], i) => {
        const topic = topicIndex(c.code, d, i);
        const multi = c.code !== "CCAR-F" && (f === 0 || f === 2) && (i + d.n + f) % 3 === 0;
        const stem = multi
          ? incident + " Which two steps address this problem and verify the outcome? Select TWO."
          : [
              incident + " Which intervention most directly addresses this issue?",
              incident + " Which design choice would most likely cause this failure?",
              "The team proposes this change. " +
                fix +
                " Which verification would best demonstrate that it works?",
              "A release checklist includes the following test. " +
                test +
                " Which incident is this check meant to catch?",
            ][f];
        const col = [1, 3, 2, 0][f],
          correctText = group[i][col];
        const pool = mix(
          group.filter((_, j) => j !== i),
          seed + 113 * i + 17 * f,
        ).map((other) => other[col]);
        if (f === 0) pool.unshift(pitfall);
        if (pool.length < 3) pool.push(...casesFor(c.code, d.n === 1 ? 2 : d.n - 1).map((x) => x[col]));
        const choices = multi
          ? [fix, test, pitfall, group[(i + 1) % group.length][1], group[(i + 2) % group.length][2]]
          : [correctText, ...pool.slice(0, 3)];
        const options = mix(choices, seed + (1 + i) * 65537 + f * 257).map((text, j) => ({
          text,
          key: "ABCDE"[j],
        }));
        const explanationEs =
          lang === "es"
            ? note + " " + fix + " " + test
            : fix +
              " " +
              test +
              " " +
              { en: "Avoid this shortcut", fr: "Erreur à éviter", ja: "避けるべき判断" }[lang] +
              " — " +
              pitfall;
        return {
          id: c.code + "-v" + c.version + "-" + d.n + "-" + i + "-" + f,
          cert: c.code,
          domain: d.n,
          source: "practice",
          difficulty: f === 0 ? "easy" : f === 2 ? "hard" : "medium",
          type: multi ? "multiple-response" : "multiple-choice",
          objective: d.topics[topic],
          scenario: context,
          stem: multi ? stem : stem + " Select ONE.",
          options,
          correct: options
            .filter((o) => (multi ? [test, fix].includes(o.text) : o.text === correctText))
            .map((o) => o.key),
          explanationEs,
          officialRationale: "",
          distractorsEs: {},
          trap: "",
          tags: [String(topic)],
        } satisfies Question;
      }),
    );
    if (form === undefined) return sets.flat();
    const first = form === 0 ? 0 : 1;
    return [...sets[first], ...rotate(sets[3 - first], d.n + form)].slice(0, d.quota);
  });
  if (form === undefined) return all;
  const shuffled = mix(all, 873291 + form);
  return c.code === "CCAR-F"
    ? shuffled.sort((a, b) => projects.indexOf(a.scenario) - projects.indexOf(b.scenario))
    : shuffled;
}
