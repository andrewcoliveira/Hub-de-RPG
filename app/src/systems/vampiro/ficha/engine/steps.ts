// ══════════════════════════════════════════════════════════════════
//  VAMPIRO: A MÁSCARA — Etapas do criador e o status de cada uma
// ══════════════════════════════════════════════════════════════════

import { ATTRS, SKILLS } from "./data/core";
import { DISCIPLINES, formulaIndex, powerIndex, ritualIndex } from "./data/disciplines";
import { advIndex, thinIndex } from "./data/advantages";
import {
  advantageBudget, advantageIssues, ageDef, attrFinal, attrsAssigned, attrsComplete, baneSeverity, bloodPotency, clanDef,
  clanDisciplineOptions, discDots, disciplineIssues, flawsRequired, flawsTaken, grantedAdvantages, health, humanity, isThin,
  meritsSpent, predatorDef, predatorIssues, predatorPending, predatorSpecialty, skillDistribution, skillFinal, skillsComplete,
  specialtyIssues, thinIssues, willpower, xpAvailable, xpLeft, xpSpent,
} from "./rules";
import type { VampState } from "./state";

export const STEPS = [
  { key: "conceito", label: "Conceito" },
  { key: "cla", label: "Clã" },
  { key: "atributos", label: "Atributos" },
  { key: "pericias", label: "Perícias" },
  { key: "predador", label: "Predador" },
  { key: "disciplinas", label: "Disciplinas" },
  { key: "vantagens", label: "Vantagens" },
  { key: "crencas", label: "Convicções" },
  { key: "experiencia", label: "Experiência" },
  { key: "ficha", label: "Ficha final" },
] as const;

export type StepKey = (typeof STEPS)[number]["key"];
export const CORE_STEPS = STEPS.slice(0, 9);
export const isStepKey = (k: unknown): k is StepKey => STEPS.some((s) => s.key === k);

export type StepState = "todo" | "partial" | "done" | "warn";
export interface Status { state: StepState; text: string }

export function stepStatus(s: VampState, key: StepKey): Status {
  switch (key) {
    case "conceito":
      if (s.name.trim() && s.concept.trim()) return { state: "done", text: s.name.trim() };
      return s.name.trim() || s.concept.trim() ? { state: "partial", text: s.name.trim() || "Sem nome" } : { state: "todo", text: "Nome e conceito" };
    case "cla": {
      const c = clanDef(s);
      if (!c) return { state: "todo", text: "Pendente" };
      return { state: "done", text: `${c.label} · ${s.generation}ª Geração` };
    }
    case "atributos": {
      if (attrsComplete(s)) return { state: "done", text: "Distribuídos" };
      const n = attrsAssigned(s);
      return { state: n ? "partial" : "todo", text: `${n}/9` };
    }
    case "pericias": {
      if (!skillDistribution(s)) return { state: "todo", text: "Escolha a distribuição" };
      if (!skillsComplete(s)) return { state: "partial", text: "Distribuindo" };
      if (specialtyIssues(s).length) return { state: "partial", text: "Especializações" };
      return { state: "done", text: skillDistribution(s)!.label };
    }
    case "predador": {
      if (predatorIssues(s).length) return { state: "warn", text: "Revise" };
      const pd = predatorDef(s);
      if (!pd) return isThin(s) ? { state: "done", text: "Opcional" } : { state: "todo", text: "Pendente" };
      return predatorPending(s).length ? { state: "partial", text: "Escolhas pendentes" } : { state: "done", text: pd.label };
    }
    case "disciplinas": {
      if (!s.clan) return { state: "todo", text: "Requer clã" };
      const opts = clanDisciplineOptions(s);
      if (opts.length && (!s.clanDiscs[0] || !s.clanDiscs[1])) return { state: s.clanDiscs[0] || s.clanDiscs[1] ? "partial" : "todo", text: "Escolha 2 + 1" };
      const issues = disciplineIssues(s);
      if (issues.some((i) => i.includes("exige") || i.includes("demais"))) return { state: "warn", text: "Revise" };
      return issues.length ? { state: "partial", text: "Poderes pendentes" } : { state: "done", text: isThin(s) && !opts.length && !DISCIPLINES.some((d) => discDots(s, d.key)) ? "Nenhuma" : "Completo" };
    }
    case "vantagens": {
      if (advantageIssues(s).length || thinIssues(s).some((i) => i.includes("combinam"))) return { state: "warn", text: "Revise" };
      const spent = meritsSpent(s), budget = advantageBudget(s), flaws = flawsTaken(s), need = flawsRequired(s);
      const pending = spent < budget || flaws < need || thinIssues(s).length;
      return { state: pending ? (spent || flaws ? "partial" : "todo") : "done", text: `${spent}/${budget} · Defeitos ${flaws}/${need}` };
    }
    case "crencas": {
      const ok = s.convictions.filter((c) => c.text.trim() && c.touchstone.trim()).length;
      if (!ok) return { state: s.convictions.some((c) => c.text || c.touchstone) ? "partial" : "todo", text: "1 a 3 Convicções" };
      return ok === s.convictions.length ? { state: "done", text: `Humanidade ${humanity(s)}` } : { state: "partial", text: `${ok}/${s.convictions.length}` };
    }
    case "experiencia": {
      const avail = xpAvailable(s);
      if (xpLeft(s) < 0) return { state: "warn", text: "XP demais" };
      if (!avail) return xpSpent(s) ? { state: "warn", text: "XP demais" } : { state: "done", text: "Cria: sem XP" };
      return xpLeft(s) ? { state: xpSpent(s) ? "partial" : "todo", text: `${xpLeft(s)} XP restantes` } : { state: "done", text: `${avail} XP gastos` };
    }
    case "ficha":
      return sheetReady(s) ? { state: "done", text: "Pronta" } : { state: "todo", text: "Incompleta" };
  }
}

/** A ficha pode ser vista quando clã, Atributos e Perícias estão definidos. */
export const sheetReady = (s: VampState): boolean => !!s.clan && attrsComplete(s) && skillsComplete(s);

export const dots = (n: number) => "●".repeat(n) || "—";

/** Ficha em texto simples (botão "Copiar texto"). */
export function sheetText(s: VampState): string {
  const c = clanDef(s)!;
  const pd = predatorDef(s);
  const lines = [
    `${s.name || "Membro sem nome"} — ${c.label}, ${s.generation}ª Geração (${ageDef(s).label})`,
    [s.concept, s.sect, pd ? `Predador: ${pd.label}` : ""].filter(Boolean).join(" · "),
    `Vitalidade ${health(s)} · Força de Vontade ${willpower(s)} · Humanidade ${humanity(s)} · Potência de Sangue ${bloodPotency(s)} · Severidade da Perdição ${baneSeverity(s)}`,
    "",
    "ATRIBUTOS",
    ATTRS.map((a) => `${a.label} ${attrFinal(s, a.key)}`).join(" · "),
    "",
    "PERÍCIAS",
    SKILLS.filter((k) => skillFinal(s, k.key)).map((k) => {
      const sp = [...s.specialties.filter((x) => x.skill === k.key && x.name.trim()).map((x) => x.name),
        ...(predatorSpecialty(s)?.skill === k.key ? [predatorSpecialty(s)!.name] : [])];
      return `${k.label} ${skillFinal(s, k.key)}${sp.length ? ` (${sp.join(", ")})` : ""}`;
    }).join(" · "),
    "",
    "DISCIPLINAS",
    ...DISCIPLINES.filter((d) => discDots(s, d.key)).map((d) => {
      const pw = s.powers.map((k) => powerIndex.get(k)!).filter((p) => p.disc === d.key).map((p) => p.label);
      return `${d.label} ${discDots(s, d.key)}${pw.length ? `: ${pw.join(", ")}` : ""}`;
    }),
    ...(s.rituals.length ? [`Rituais: ${s.rituals.map((k) => ritualIndex.get(k)!.label).join(", ")}`] : []),
    ...(s.formulas.length ? [`Fórmulas: ${s.formulas.map((k) => formulaIndex.get(k)!.label).join(", ")}`] : []),
    "",
    "VANTAGENS E DEFEITOS",
    ...[...grantedAdvantages(s).map((g) => ({ key: g.grant.adv, dots: g.grant.dots, note: g.grant.note ?? "" })), ...s.advantages].map((a) => {
      const def = advIndex.get(a.key)!;
      return `${def.kind === "flaw" ? "Defeito" : "Vantagem"}: ${def.label} ${dots(a.dots)}${a.note ? ` (${a.note})` : ""}`;
    }),
    ...s.thinMerits.map((k) => `Mérito de sangue-ralo: ${thinIndex.get(k)!.label}`),
    ...s.thinFlaws.map((k) => `Defeito de sangue-ralo: ${thinIndex.get(k)!.label}`),
    "",
    "CONVICÇÕES E PEDRAS DE TOQUE",
    ...s.convictions.filter((x) => x.text).map((x) => `• ${x.text} — ${x.touchstone || "?"}${x.touchstoneDesc ? ` (${x.touchstoneDesc})` : ""}`),
    ...(s.details.ambition ? [`Ambição: ${s.details.ambition}`] : []),
    ...(s.details.desire ? [`Desejo: ${s.details.desire}`] : []),
    "",
    `Perdição: ${c.bane}`,
    ...(c.compulsion ? [`Compulsão (${c.compulsion.name}): ${c.compulsion.desc}`] : []),
  ];
  return lines.filter((l, i, arr) => !(l === "" && arr[i - 1] === "")).join("\n");
}

