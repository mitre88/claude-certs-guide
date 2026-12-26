"use client";
import { useEffect, useState } from "react";
import type { Question } from "./content";
type Attempt = { key: string; correct: boolean; due: number; streak: number };
type Result = { code: string; at: number; hits: number; size: number; form: string };
export type RecordBook = {
  last?: string;
  read: string[];
  attempts: Record<string, Attempt>;
  results: Result[];
};
export const STORAGE = "aula-v2",
  OLD = "cert-progress-v1";
const empty = (): RecordBook => ({ read: [], attempts: {}, results: [] });
const keyPattern = /^(CCAO-F|CCDV-[FP]|CCAR-[FP])\/[1-8]$/;
export function valid(data: RecordBook) {
  return (
    data &&
    typeof data === "object" &&
    (!data.last || keyPattern.test(data.last)) &&
    Array.isArray(data.read) &&
    data.read.every((s) => typeof s === "string" && keyPattern.test(s)) &&
    data.attempts &&
    !Array.isArray(data.attempts) &&
    typeof data.attempts === "object" &&
    Object.values(data.attempts).every(
      (a) =>
        a &&
        keyPattern.test(a.key) &&
        typeof a.correct === "boolean" &&
        Number.isFinite(a.due) &&
        Number.isInteger(a.streak),
    ) &&
    Array.isArray(data.results) &&
    data.results.every(
      (r) =>
        r &&
        typeof r.code === "string" &&
        typeof r.form === "string" &&
        [r.hits, r.at, r.size].every(Number.isFinite),
    )
  );
}
export function load(): RecordBook {
  try {
    const d = JSON.parse(localStorage.getItem(STORAGE) || "null");
    if (valid(d)) return d;
  } catch {}
  return empty();
}
export function update(change: (p: RecordBook) => void) {
  const d = load();
  change(d);
  try {
    localStorage.setItem(STORAGE, JSON.stringify(d));
    window.dispatchEvent(new Event("aula-change"));
  } catch {
    window.dispatchEvent(new Event("aula-unavailable"));
  }
}
export function record(items: { q: Question; ok: boolean }[], result?: Result) {
  update((p) => {
    for (const { q, ok } of items) {
      const streak = ok ? 1 + (p.attempts[q.id]?.streak || 0) : 0;
      p.attempts[q.id] = {
        key: q.cert + "/" + q.domain,
        correct: ok,
        streak,
        due: Date.now() + [0, 1, 3, 7, 14, 30][Math.min(5, streak)] * 86400000,
      };
    }
    if (result) p.results = [result, ...p.results].slice(0, 60);
  });
}
export function useBook() {
  const [book, set] = useState(empty);
  useEffect(() => {
    const read = () => set(load());
    read();
    const events = ["storage", "aula-change", "pageshow"];
    events.forEach((e) => window.addEventListener(e, read));
    return () => events.forEach((e) => window.removeEventListener(e, read));
  }, []);
  return book;
}
