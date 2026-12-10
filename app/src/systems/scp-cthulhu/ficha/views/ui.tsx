// ══════════════════════════════════════════════════════════════════
//  Ficha de SCP-Cthulhu — estado só de interface + peças visuais pequenas
// ══════════════════════════════════════════════════════════════════

import { useEffect, useState, type ReactNode } from "react";
import { create } from "zustand";
import { prefersReducedMotion } from "@/shared/browser";
import type { StepKey } from "../engine";
import { useFicha } from "../store";

interface UiState {
  sheetOpen: boolean;
  /** Perícias: mostrar todas ou só as ocupacionais. */
  skillFilter: "all" | "occ" | "used";
}

export const useUi = create<UiState>(() => ({ sheetOpen: false, skillFilter: "all" }));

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

export const DiceIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3" /><circle cx="9" cy="9" r="1.2" /><circle cx="15" cy="15" r="1.2" /><circle cx="15" cy="9" r="1.2" /><circle cx="9" cy="15" r="1.2" /></svg>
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

export function Issues({ list, tone = "error" }: { list: string[]; tone?: "error" | "pending" }) {
  if (!list.length) return null;
  return <ul className={`issues ${tone === "pending" ? "is-pending" : ""}`}>{list.map((i) => <li key={i}>{i}</li>)}</ul>;
}

export function Stepper({ value, min, max, onChange, label, step = 1 }: {
  value: number; min: number; max: number; onChange: (v: number) => void; label: string; step?: number;
}) {
  return (
    <span className="num-stepper">
      <button type="button" className="btn btn-icon" aria-label={`Diminuir ${label}`} disabled={value <= min} onClick={() => onChange(value - step)}>−</button>
      <b className="num" aria-live="polite">{value}</b>
      <button type="button" className="btn btn-icon" aria-label={`Aumentar ${label}`} disabled={value >= max} onClick={() => onChange(value + step)}>+</button>
    </span>
  );
}

/**
 * Campo numérico que só confirma o valor ao sair (ou Enter), para o
 * jogador poder digitar "65" sem passar por "6".
 */
export function NumInput({ value, onCommit, min = 0, max = 99, label, className = "", placeholder, disabled }: {
  value: number; onCommit: (v: number) => void; min?: number; max?: number; label: string; className?: string; placeholder?: string; disabled?: boolean;
}) {
  const [text, setText] = useState(value ? String(value) : "");
  useEffect(() => { setText(value ? String(value) : ""); }, [value]);
  const commit = () => {
    const n = text.trim() === "" ? 0 : Number(text);
    if (!Number.isFinite(n)) { setText(value ? String(value) : ""); return; }
    const v = Math.max(min, Math.min(max, Math.round(n)));
    if (v !== value) onCommit(v);
    else setText(value ? String(value) : "");
  };
  return (
    <input type="number" inputMode="numeric" className={`input num-input ${className}`} aria-label={label} min={min} max={max}
      value={text} placeholder={placeholder ?? "—"} disabled={disabled}
      onChange={(e) => setText(e.target.value)} onBlur={commit}
      onKeyDown={(e) => { if (e.key === "Enter") { (e.target as HTMLInputElement).blur(); } }} />
  );
}

/** Valor / metade / quinto, como na ficha de investigador. */
export function Tri({ v }: { v: number }) {
  return (
    <span className="tri" aria-label={`${v}, metade ${Math.floor(v / 2)}, quinto ${Math.floor(v / 5)}`}>
      <b className="num">{v}</b><span className="num">{Math.floor(v / 2)}</span><span className="num">{Math.floor(v / 5)}</span>
    </span>
  );
}

/** Termo original (inglês, da ficha de CoC ou do SCP RPG). */
export const En = ({ children }: { children: ReactNode }) => <small className="en" lang="en">{children}</small>;
