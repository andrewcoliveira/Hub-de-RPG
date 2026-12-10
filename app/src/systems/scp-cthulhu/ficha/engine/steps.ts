// ══════════════════════════════════════════════════════════════════
//  SCP-CTHULHU — Etapas do criador e o status de cada uma
// ══════════════════════════════════════════════════════════════════

import { CHARS, eraDef } from "./data/core";
import { SECURITY_LEVELS, deptLabel } from "./data/foundation";
import { aspectIndex, ritualIndex } from "./data/aspects";
import { UNARMED, armorIndex, uniformIndex } from "./data/gear";
import {
  ageComplete, ageIssues, aspectIssues, aspectPending, aspectSlots, aspectsTaken, build, charFinal, charIssues,
  charsAssigned, charsComplete, damageBonus, damageWithDb, disruption, disruptionIssues, foundationComplete, foundationIssues,
  funcOf, functionComplete, functionIssues, hpMax, isOccupational, luckFinal, mov, mpMax, occPoints, occSpent, persPoints,
  persSpent, pointsSpent, rm, sanMax, sanStart, shownSkills, skillBase, skillIssues, skillLabel, skillPending, skillValue,
  startingFavors, uniformSus, weaponSkillValue,
} from "./rules";
import type { ScpState } from "./state";

export const STEPS = [
  { key: "era", label: "Era" },
  { key: "caracteristicas", label: "Características" },
  { key: "idade", label: "Idade" },
  { key: "derivados", label: "Derivados" },
  { key: "disrupcao", label: "Disrupção" },
  { key: "fundacao", label: "Fundação" },
  { key: "funcao", label: "Função" },
  { key: "pericias", label: "Perícias" },
  { key: "aspectos", label: "Aspectos" },
  { key: "equipamento", label: "Equipamento" },
  { key: "ficha", label: "Ficha final" },
] as const;

export type StepKey = (typeof STEPS)[number]["key"];
export const CORE_STEPS = STEPS.slice(0, 10);
export const isStepKey = (k: unknown): k is StepKey => STEPS.some((s) => s.key === k);

export type StepState = "todo" | "partial" | "done" | "warn";
export interface Status { state: StepState; text: string }

export function stepStatus(s: ScpState, key: StepKey): Status {
  switch (key) {
    case "era":
      if (!s.era) return { state: "todo", text: "1920 ou Moderna" };
      return s.name.trim() ? { state: "done", text: `${eraDef(s.era).label}` } : { state: "partial", text: "Sem nome" };
    case "caracteristicas": {
      if (charIssues(s).length) return { state: "warn", text: "Revise" };
      if (charsComplete(s)) return { state: "done", text: s.method === "points" ? "460 pontos" : "Roladas" };
      const n = charsAssigned(s) + (s.luck ? 1 : 0);
      if (s.method === "points" && n === 9) return { state: "partial", text: `${pointsSpent(s)}/460` };
      return { state: n ? "partial" : "todo", text: `${n}/9` };
    }
    case "idade":
      if (s.age === null) return { state: "todo", text: "Pendente" };
      return ageComplete(s) ? { state: "done", text: `${s.age} anos` } : { state: "partial", text: ageIssues(s).length > 1 ? "Ajustes pendentes" : "1 ajuste pendente" };
    case "derivados":
      if (!charsComplete(s)) return { state: "todo", text: "Requer características" };
      return ageComplete(s) ? { state: "done", text: `PV ${hpMax(s)} · SAN ${sanStart(s)}` } : { state: "partial", text: "Requer idade" };
    case "disrupcao": {
      const iss = disruptionIssues(s);
      if (iss.some((i) => i.includes("demais"))) return { state: "warn", text: "Revise" };
      return iss.length ? { state: "partial", text: `${disruption(s).label} · extras` } : { state: "done", text: disruption(s).label };
    }
    case "fundacao":
      if (foundationIssues(s).length) return { state: "warn", text: "Revise" };
      if (foundationComplete(s)) return { state: "done", text: `${s.dept} · Classe ${s.personnel} · N${s.security}` };
      return s.dept || s.title.trim() ? { state: "partial", text: s.dept ? "Falta o Título" : "Falta o Departamento" } : { state: "todo", text: "Departamento e Título" };
    case "funcao": {
      const f = funcOf(s);
      if (!f) return { state: "todo", text: "Pendente" };
      if (functionIssues(s).some((i) => i.includes("só existe"))) return { state: "warn", text: "Revise" };
      return functionComplete(s) ? { state: "done", text: f.label } : { state: "partial", text: "Escolhas pendentes" };
    }
    case "pericias": {
      if (!s.func) return { state: "todo", text: "Requer Função" };
      if (skillIssues(s).length) return { state: "warn", text: "Revise" };
      if (skillPending(s).length) {
        const left = occPoints(s) - occSpent(s) + persPoints(s) - persSpent(s);
        return { state: occSpent(s) || persSpent(s) ? "partial" : "todo", text: left > 0 ? `${left} pontos restantes` : "Nível de Crédito" };
      }
      return { state: "done", text: "Distribuídas" };
    }
    case "aspectos": {
      if (aspectIssues(s).length) return { state: "warn", text: "Revise" };
      const text = `${aspectsTaken(s)}/${aspectSlots(s)}`;
      if (aspectPending(s).length) return { state: s.aspects.length ? "partial" : "todo", text };
      return { state: "done", text };
    }
    case "equipamento": {
      const any = s.uniforms.some((u) => u.key) || s.weapons.length || s.everyday.some((x) => x.trim());
      return any ? { state: "done", text: s.uniforms[0].key ? uniformIndex.get(s.uniforms[0].key)!.label : "Itens anotados" } : { state: "todo", text: "Uniformes e histórico" };
    }
    case "ficha":
      return sheetReady(s) ? { state: "done", text: "Pronta" } : { state: "todo", text: "Incompleta" };
  }
}

/** A ficha pode ser vista com era, características, idade e Função definidas. */
export const sheetReady = (s: ScpState): boolean => !!s.era && charsComplete(s) && s.age !== null && !!s.func;

const pct = (n: number) => `${String(n).padStart(2, "0")}%`;

/** Ficha em texto simples (botão "Copiar texto"). */
export function sheetText(s: ScpState): string {
  const f = funcOf(s)!;
  const sec = SECURITY_LEVELS[s.security];
  const favors = Object.entries(startingFavors(s)).map(([k, v]) => `${k} ${v}`).join(", ");
  const skills = shownSkills(s).filter((k) => skillValue(s, k) !== skillBase(s, k) || isOccupational(s, k) || k === "esquivar" || k === "lingua-nativa");
  const lines = [
    `${s.name || "Agente sem nome"}${s.title ? ` — “${s.title}”` : ""}`,
    `${f.label} · ${s.dept ? `${s.dept} (${deptLabel(s.dept, s.era)})` : "sem Departamento"} · Classe ${s.personnel} · Nível ${s.security} (${sec.label}) · Disrupção ${disruption(s).label}`,
    `${s.era ? eraDef(s.era).label : ""} · ${s.age} anos${s.sex ? ` · ${s.sex}` : ""}${s.residence ? ` · ${s.residence}` : ""}`,
    "",
    "CARACTERÍSTICAS",
    CHARS.map((c) => `${c.abbr} ${charFinal(s, c.key)}`).join(" · "),
    `PV ${hpMax(s)} · SAN ${sanStart(s)}/${sanMax(s)} · Sorte ${luckFinal(s)} · PM ${mpMax(s)} · RM ${rm(s)} · MOV ${mov(s)} · BD ${damageBonus(s)} · Corpo ${build(s)}`,
    "",
    "PERÍCIAS",
    skills.map((k) => `${skillLabel(s, k)} ${pct(skillValue(s, k))}${isOccupational(s, k) ? "*" : ""}`).join(" · "),
    "(* ocupacional)",
    "",
    "COMBATE",
    ...[{ label: UNARMED.label, skill: UNARMED.skill, damage: UNARMED.damage, range: UNARMED.range }, ...s.weapons].map((w) =>
      `${w.label || "Arma"}: ${skillLabel(s, w.skill)} ${pct(weaponSkillValue(s, w.skill))}, dano ${damageWithDb(w.damage, damageBonus(s))}${w.range ? `, ${w.range}` : ""}`),
    ...(s.armor ? [`Armadura: ${armorIndex.get(s.armor)!.label} (${armorIndex.get(s.armor)!.armor})`] : []),
    "",
    "ASPECTOS",
    ...s.aspects.map((a) => {
      const d = aspectIndex.get(a.key)!;
      const extra = [a.choice && d.choice !== "armas" ? a.choice : "", a.note].filter(Boolean).join("; ");
      return `• ${d.label}${extra ? ` (${extra})` : ""}: ${d.desc}`;
    }),
    ...(s.rituals.length ? [`Rituais: ${s.rituals.map((k) => ritualIndex.get(k)!.label).join(", ")}`] : []),
    "",
    ...s.uniforms.flatMap((u, i) => (u.key ? [`Uniforme ${"AB"[i]}: ${uniformIndex.get(u.key)!.label} (SUS ${uniformSus(s, u.key)})${u.hidden ? `, arma oculta: ${u.hidden}` : ""}`] : [])),
    ...(s.everyday.some((x) => x.trim()) ? [`Itens de uso diário: ${s.everyday.filter((x) => x.trim()).join(", ")}`] : []),
    ...(s.storage.trim() ? [`Depósito: ${s.storage.trim().replace(/\n+/g, "; ")}`] : []),
    ...(favors ? [`Favores: ${favors}`] : []),
  ];
  return lines.filter((l, i, arr) => !(l === "" && arr[i - 1] === "")).join("\n").trim();
}

