// ══════════════════════════════════════════════════════════════════
//  Ficha de Vampiro — estado só de interface + peças visuais pequenas
// ══════════════════════════════════════════════════════════════════

import type { ReactNode } from "react";
import { create } from "zustand";
import { prefersReducedMotion } from "@/shared/browser";
import type { StepKey } from "../engine";
import { useFicha } from "../store";

interface UiState {
  sheetOpen: boolean;
  advKind: "merit" | "flaw";
  advSearch: string;
}

export const useUi = create<UiState>(() => ({ sheetOpen: false, advKind: "merit", advSearch: "" }));

/** Vai para uma etapa: atualiza a URL (#etapa), rola e foca o título. */
export function goTo(key: StepKey): void {
  const { step, setStep } = useFicha.getState();
  useUi.setState({ sheetOpen: false });
  if (key === step) return;
  setStep(key);
  history.replaceState(null, "", `#${key}`);
  requestAnimationFrame(() => {
    const sec = document.getElementById(`step-${key}`);
    if (!sec) return;
    const top = sec.getBoundingClientRect().top;
    if (top < 0 || top > window.innerHeight * 0.6) {
      sec.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
    }
    document.getElementById(`t-${key}`)?.focus({ preventScroll: true });
  });
}

export const Check = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
);

export function Meter({ label, used, total, note }: { label: string; used: number; total: number; note?: ReactNode }) {
  const pct = total > 0 ? Math.min(100, (used / total) * 100) : 0;
  const cls = used > total ? "is-over" : used === total && total > 0 ? "is-full" : "";
  return (
    <div className={`meter ${cls}`} role="meter" aria-valuemin={0} aria-valuemax={total} aria-valuenow={used} aria-label={label}>
      <div className="meter-head"><span>{label}</span><b>{used} / {total}</b></div>
      <div className="meter-track"><div className="meter-fill" style={{ ["--p" as string]: `${pct}%` }} /></div>
      {note && <div className="meter-note">{note}</div>}
    </div>
  );
}

/**
 * Bolinhas de 1 a `max` (como na ficha do livro). Clicar no valor atual zera.
 * `can(v)` diz se o valor está disponível; `bonus` pinta pontos extras (predador, XP).
 */
export function Dots({ value, max = 5, can, onPick, label, bonus = 0, readOnly }: {
  value: number; max?: number; can?: (v: number) => boolean; onPick?: (v: number) => void; label: string; bonus?: number; readOnly?: boolean;
}) {
  return (
    <span className="dots" role={readOnly ? "img" : "group"} aria-label={`${label}: ${value + bonus}`}>
      {Array.from({ length: max }, (_, i) => {
        const v = i + 1;
        const on = v <= value, extra = v > value && v <= value + bonus;
        if (readOnly) return <span key={v} className={`dot ${on ? "on" : ""} ${extra ? "extra" : ""}`} aria-hidden="true" />;
        const ok = can ? can(v) : true;
        return (
          <button key={v} type="button" className={`dot ${on ? "on" : ""} ${extra ? "extra" : ""}`} disabled={!ok && !on}
            aria-label={`${label} ${v}`} aria-pressed={value === v} onClick={() => onPick?.(v)} />
        );
      })}
    </span>
  );
}

export function Issues({ list }: { list: string[] }) {
  if (!list.length) return null;
  return <ul className="issues">{list.map((i) => <li key={i}>{i}</li>)}</ul>;
}

export function Stepper({ value, min, max, onChange, label }: { value: number; min: number; max: number; onChange: (v: number) => void; label: string }) {
  return (
    <span className="num-stepper">
      <button type="button" className="btn btn-icon" aria-label={`Diminuir ${label}`} disabled={value <= min} onClick={() => onChange(value - 1)}>−</button>
      <b className="num" aria-live="polite">{value}</b>
      <button type="button" className="btn btn-icon" aria-label={`Aumentar ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
    </span>
  );
}

/** Nome em português com o termo original do livro em inglês. */
export const En = ({ children }: { children: ReactNode }) => <small className="en" lang="en">{children}</small>;
