"use client";

import { useId, useState } from "react";
import type { Lang } from "../lib/i18n";
import { getLab, translator, type Lab } from "./labData";
import s from "./lab.module.css";

type Settings = [number, number];

export function StudyLab({ lang, code, n }: { lang: Lang; code: string; n: number }) {
  const lab = getLab(lang, code, n);
  if (!lab) return null;
  return <Workbench key={`${lang}-${code}-${n}`} lang={lang} lab={lab} />;
}

function Workbench({ lang, lab }: { lang: Lang; lab: Lab }) {
  const id = useId();
  const t = translator(lang);
  const [settings, setSettings] = useState<Settings>([0, 0]);
  const [pinned, setPinned] = useState<Settings | null>(null);
  const result = lab.run(...settings);
  const reference = pinned && lab.run(...pinned);
  const same = pinned && pinned.every((value, i) => value === settings[i]);
  const heading = t("Laboratorio", "Lab", "Laboratoire", "実習");
  const verdict = (ok: boolean) => ok
    ? t("Objetivo logrado", "Goal met", "Objectif atteint", "目標達成")
    : t("Por ajustar", "Needs adjustment", "À ajuster", "要調整");

  return (
    <section className={s.lab} lang={lang} aria-labelledby={id}>
      <div className={s.head}>
        <div className={s.kicker}>
          <svg width="24" height="26" viewBox="0 0 24 26" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinejoin="round" strokeLinecap="round">
            <path d="M8 2h8M9 2v8L2.7 21a2 2 0 0 0 1.8 3h15a2 2 0 0 0 1.8-3L15 10V2M6 15c4-3 7 3 12 0M11 6h-2m2 3h-2"/>
            <path d="M9 19h.2m5 1h.2" strokeWidth="2.5"/>
          </svg>
          {heading}
        </div>
        <button type="button" className={s.action} onClick={() => { setSettings([0, 0]); setPinned(null); }}>
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 2v4h4M2.5 6A6 6 0 1 1 2.3 10"/>
          </svg>
          {t("Reiniciar", "Reset", "Réinitialiser", "リセット")}
        </button>
      </div>

      <h2 id={id} className={s.title}>{lab.title}</h2>
      <p className={s.task}>{lab.task}</p>

      <div className={s.switches}>
        {lab.controls.map(([label, ...options], i) => (
          <fieldset className={s.row} key={i}>
            <legend className={s.legend}><span aria-hidden="true">0{i + 1}</span>{label}</legend>
            <div className={s.choices}>
              {options.map((option, j) => (
                <label key={j} className={s.choice}>
                  <input
                    type="radio"
                    name={`${id}-control-${i}`}
                    value={j}
                    checked={settings[i] === j}
                    onChange={() => setSettings(([a, b]) => i === 0 ? [j, b] : [a, j])}
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </div>

      <div className={s.sheet} data-ok={result.ok}>
        <div className={s.toolbar}>
          <span className={s.label}>{t("Simulación", "Simulation", "Simulation", "シミュレーション")}</span>
          <button type="button" className={s.action} aria-expanded={!!pinned} onClick={() => setPinned(pinned ? null : settings)}>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
              {pinned ? <path d="m3 3 10 10m0-10L3 13"/> : <path d="m8 2 6 6m-1-1-4 3v3L3 7h3l3-4M6 10l-4 4"/>}
            </svg>
            {pinned
              ? t("Quitar referencia", "Unpin", "Détacher", "固定を解除")
              : t("Fijar para comparar", "Pin to compare", "Épingler pour comparer", "固定して比較")}
          </button>
        </div>
        <div role="status" aria-atomic="true">
          <div className={s.readout}>
            <Instrument lab={lab} settings={settings} ok={result.ok} />
            <div className={s.trace}>
              {result.trace.map((line, i) => <code key={i}>{line}</code>)}
            </div>
          </div>
          <div className={s.note}>
            <strong>{verdict(result.ok)}</strong>
            <p>{result.why}</p>
          </div>
        </div>
        {pinned && reference && (
          <div className={s.reference} data-ok={reference.ok}>
            <div className={s.toolbar}>
              <span className={s.label}>{t("Referencia", "Reference", "Référence", "比較用")} · {verdict(reference.ok)}</span>
              <button type="button" className={s.action} disabled={!!same} onClick={() => { setSettings(pinned); setPinned(settings); }}>
                <span aria-hidden="true">⇄</span>
                {t("Intercambiar", "Swap", "Permuter", "入れ替え")}
              </button>
            </div>
            <p>{pinned.map((j, i) => lab.controls[i][j + 1]).join("  ·  ")}</p>
            {same ? (
              <p>{t("Cambia un ajuste para comparar.", "Change a setting to compare.", "Modifiez un réglage pour comparer.", "設定を変えて比較します。")}</p>
            ) : (
              <div className={s.trace}>
                {reference.trace.map((line, i) => <code key={i}>{line}</code>)}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

// Each rotary contact mirrors a radio group. The readout carries the text equivalent.
function Instrument({ lab, settings, ok }: { lab: Lab; settings: Settings; ok: boolean }) {
  return (
    <svg className={s.instrument} viewBox="0 0 208 108" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 6h8M6 2v8m192-4h8m-4-4v8M2 102h8m-4-4v8m192-4h8m-4-4v8" opacity=".55"/>
      {settings.map((selected, i) => {
        const count = lab.controls[i].length - 1;
        const angle = (j: number) => (j - (count - 1) / 2) * (count === 2 ? 36 : 27);
        return (
          <g key={i} transform={`translate(0 ${i ? 80 : 28})`}>
            <text x="6" y="4" stroke="none" fill="currentColor" fontSize="12">0{i + 1}</text>
            <path d="M26 0h13m37-17q9 17 0 34" opacity=".6"/>
            {Array.from({ length: count }, (_, j) => (
              <g key={j} transform={`rotate(${angle(j)} 41 0)`} className={j === selected ? s.contact : undefined}>
                <path d="M75 0h5"/>
                <circle cx="72" cy="0" r="2.6" fill={j === selected ? "currentColor" : "var(--paper)"}/>
              </g>
            ))}
            <g className={s.needle} style={{ transform: `rotate(${angle(selected)}deg)` }}>
              <path d="M41-2 68 0 41 2Z" fill="currentColor"/>
              <circle cx="41" cy="0" r="5" fill="var(--surface)" strokeWidth="1.7"/>
              <path d="M39 0h4"/>
            </g>
            <path d={i ? "M80 0h10q11 0 11-11v-15h16" : "M80 0h10q11 0 11 11v15h16"} strokeWidth="1.35"/>
          </g>
        );
      })}
      <circle cx="101" cy="54" r="3" fill="var(--surface)"/>
      <g className={s.seal}>
        <circle cx="155" cy="54" r="38" strokeWidth="1.4" fill="var(--surface)"/>
        <circle cx="155" cy="54" r="32.5" strokeWidth="5" strokeDasharray="1 4.105" strokeLinecap="butt"/>
        <circle cx="155" cy="54" r="27" fill="var(--wash)"/>
        <path key={String(ok)} className={s.mark} d={ok ? "m142 54 9 9 17-20" : "M155 41v16m0 9v.5"} strokeWidth="4.2" pathLength="1"/>
      </g>
    </svg>
  );
}
