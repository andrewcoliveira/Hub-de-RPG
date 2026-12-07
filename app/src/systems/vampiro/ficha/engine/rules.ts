// ══════════════════════════════════════════════════════════════════
//  VAMPIRO: A MÁSCARA — Regras de criação de personagem
// ══════════════════════════════════════════════════════════════════

import {
  ATTRS, ATTR_DISTRIBUTION, SKILLS, SKILL_DISTRIBUTIONS, XP_COST, ageIndex, attrLabel, bloodPotencyRow, maxBloodPotency,
  skillIndex, skillLabel, startingBloodPotency, type Attr, type Skill,
} from "./data/core";
import { clanIndex, type ClanKey } from "./data/clans";
import {
  BLOOD_DISCIPLINES, DISCIPLINES, formulaIndex, powerIndex, ritualIndex, disciplineLabel, type DisciplineKey, type PowerDef,
} from "./data/disciplines";
import { predatorIndex, type Grant, type PredatorDef } from "./data/predators";
import { advIndex, thinIndex, type AdvantageDef } from "./data/advantages";
import { newId, type VampState } from "./state";

// ── Clã, idade e geração ──────────────────────────────────────────

export const isThin = (s: VampState): boolean => s.clan === "sangueRalo";
export const clanDef = (s: VampState) => (s.clan ? clanIndex.get(s.clan)! : null);
export const ageDef = (s: VampState) => ageIndex.get(s.age)!;

/** Gerações possíveis pela idade e pelo clã (sangue-ralo = 14ª a 16ª). */
export function allowedGenerations(s: VampState): number[] {
  const gens = ageDef(s).generations;
  if (!s.clan) return gens;
  return gens.filter((g) => (isThin(s) ? g >= 14 : g <= 13));
}

function fixGeneration(d: VampState): void {
  const ok = allowedGenerations(d);
  if (!ok.includes(d.generation)) d.generation = ok.length ? (isThin(d) ? ok[0] : ok[ok.length - 1]) : d.generation;
}

export function setAge(d: VampState, age: VampState["age"]): void {
  d.age = age;
  if (isThin(d) && age !== "childe") d.clan = null; // sangue-ralos só existem entre as crias
  fixGeneration(d);
}

export function setGeneration(d: VampState, g: number): void {
  if (allowedGenerations(d).includes(g)) d.generation = g;
}

export function setClan(d: VampState, clan: ClanKey): void {
  if (d.clan === clan) return;
  d.clan = clan;
  d.clanDiscs = [null, null];
  if (clan === "sangueRalo") { d.age = "childe"; d.predatorDisc = null; }
  else { d.thinMerits = []; d.thinFlaws = []; d.affinityDisc = null; }
  fixGeneration(d);
}

// ── Atributos ─────────────────────────────────────────────────────

export function attrCounts(s: VampState): Record<number, number> {
  const c: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };
  ATTRS.forEach((a) => { if (s.attrs[a.key]) c[s.attrs[a.key]]++; });
  return c;
}
export const attrsAssigned = (s: VampState): number => ATTRS.filter((a) => s.attrs[a.key] > 0).length;
export const attrsComplete = (s: VampState): boolean => {
  const c = attrCounts(s);
  return Object.entries(ATTR_DISTRIBUTION).every(([v, n]) => c[Number(v)] === n);
};
/** O valor ainda cabe na distribuição 4/3/3/3/2/2/2/2/1? */
export function canSetAttr(s: VampState, a: Attr, v: number): boolean {
  if (v === 0 || s.attrs[a] === v) return true;
  return attrCounts(s)[v] < (ATTR_DISTRIBUTION[v] ?? 0);
}
export function setAttr(d: VampState, a: Attr, v: number): boolean {
  if (!canSetAttr(d, a, v)) return false;
  d.attrs[a] = d.attrs[a] === v ? 0 : v;
  return true;
}
export const attrFinal = (s: VampState, a: Attr): number => s.attrs[a] + (s.xp.attrs[a] ?? 0);

// ── Perícias e especializações ────────────────────────────────────

export const skillDistribution = (s: VampState) => SKILL_DISTRIBUTIONS.find((d) => d.key === s.skillDist) ?? null;

export function skillCounts(s: VampState): Record<number, number> {
  const c: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };
  SKILLS.forEach((k) => { if (s.skills[k.key]) c[s.skills[k.key]]++; });
  return c;
}
export function skillsComplete(s: VampState): boolean {
  const dist = skillDistribution(s);
  if (!dist) return false;
  const c = skillCounts(s);
  return [1, 2, 3, 4].every((v) => c[v] === (dist.counts[v] ?? 0));
}
export function canSetSkill(s: VampState, k: Skill, v: number): boolean {
  const dist = skillDistribution(s);
  if (!dist) return false;
  if (v === 0 || s.skills[k] === v) return true;
  return skillCounts(s)[v] < (dist.counts[v] ?? 0);
}
export function setSkill(d: VampState, k: Skill, v: number): boolean {
  if (!canSetSkill(d, k, v)) return false;
  d.skills[k] = d.skills[k] === v ? 0 : v;
  return true;
}
export function setSkillDist(d: VampState, key: VampState["skillDist"]): void {
  if (d.skillDist === key) return;
  d.skillDist = key;
  // mantém o que ainda cabe na nova distribuição
  const dist = skillDistribution(d)!;
  const used: Record<number, number> = {};
  SKILLS.forEach((k) => {
    const v = d.skills[k.key];
    if (!v) return;
    used[v] = (used[v] ?? 0) + 1;
    if (used[v] > (dist.counts[v] ?? 0)) d.skills[k.key] = 0;
  });
}

/** A especialização do predador numa Perícia com 0 pontos vira 1 ponto nela. */
export function predatorSpecialty(s: VampState): { skill: Skill; name: string } | null {
  const pd = predatorDef(s);
  if (!pd || s.predatorSpecialty === null) return null;
  return pd.specialties[s.predatorSpecialty] ?? null;
}
export function predatorSkillBonus(s: VampState, k: Skill): number {
  const ps = predatorSpecialty(s);
  return ps && ps.skill === k && s.skills[k] === 0 ? 1 : 0;
}
export const skillBase = (s: VampState, k: Skill): number => s.skills[k] + predatorSkillBonus(s, k);
export const skillFinal = (s: VampState, k: Skill): number => skillBase(s, k) + (s.xp.skills[k] ?? 0);

/** Perícias que exigem especialização grátis (Acadêmicos, Ofícios, Performance, Ciências com pontos). */
export const autoSpecialtySkills = (s: VampState): Skill[] =>
  SKILLS.filter((k) => k.autoSpecialty && skillFinal(s, k.key) > 0).map((k) => k.key);
/** Especializações grátis: uma em cada Perícia acima, mais uma livre. */
export const freeSpecialtyCount = (s: VampState): number => autoSpecialtySkills(s).length + 1;
export const paidSpecialtyCount = (s: VampState): number => Math.max(0, s.specialties.length - freeSpecialtyCount(s));

export function specialtyIssues(s: VampState): string[] {
  const out: string[] = [];
  autoSpecialtySkills(s).forEach((k) => {
    if (!s.specialties.some((x) => x.skill === k && x.name.trim())) out.push(`${skillLabel(k)} precisa de uma especialização`);
  });
  s.specialties.forEach((x) => {
    if (skillFinal(s, x.skill) === 0) out.push(`Especialização em ${skillLabel(x.skill)} sem pontos na Perícia`);
  });
  return out;
}

export function addSpecialty(d: VampState, k: Skill): void {
  d.specialties.push({ id: newId(), skill: k, name: "" });
}

// ── Predador ──────────────────────────────────────────────────────

export const predatorDef = (s: VampState): PredatorDef | null => (s.predator ? predatorIndex.get(s.predator) ?? null : null);

export function predatorDiscOptions(s: VampState): DisciplineKey[] {
  const pd = predatorDef(s);
  if (!pd) return [];
  return pd.disciplines.filter((x) => !x.tremereOnly || s.clan === "tremere").map((x) => x.disc);
}

export function setPredator(d: VampState, key: string | null): void {
  if (d.predator === key) return;
  d.predator = key;
  d.predatorSpecialty = null;
  d.predatorChoice = null;
  const pd = key ? predatorIndex.get(key) : null;
  d.predatorSplits = pd?.splits?.map(() => 0) ?? [];
  const opts = predatorDiscOptions(d);
  d.predatorDisc = !isThin(d) && opts.length === 1 ? opts[0] : null;
}

/** Problemas do tipo de predador escolhido. */
export function predatorIssues(s: VampState): string[] {
  const pd = predatorDef(s);
  if (!pd) return [];
  const out: string[] = [];
  if (s.clan && pd.forbiddenClans?.includes(s.clan)) out.push(`${clanIndex.get(s.clan)!.label} não podem ser ${pd.label}`);
  if (pd.maxBloodPotency !== undefined && bloodPotency(s) > pd.maxBloodPotency) out.push(`${pd.label} exige Potência de Sangue ${pd.maxBloodPotency} ou menor`);
  if (pd.bloodPotency && isThin(s)) out.push("Sangue-ralos nunca aumentam a Potência de Sangue");
  if (s.predatorDisc && !predatorDiscOptions(s).includes(s.predatorDisc)) out.push("Disciplina do predador inválida para o clã");
  return out;
}

export function predatorPending(s: VampState): string[] {
  const pd = predatorDef(s);
  if (!pd) return isThin(s) ? [] : ["Escolha um tipo de predador"];
  const out: string[] = [];
  if (s.predatorSpecialty === null) out.push("Escolha a especialização");
  if (!isThin(s) && !s.predatorDisc) out.push("Escolha a Disciplina");
  if (pd.choice && s.predatorChoice === null) out.push(`Escolha o ${pd.choice.label.toLowerCase()}`);
  return out;
}

/** Vantagens e Defeitos que vêm de fora do orçamento: predador e Caitiff. */
export function grantedAdvantages(s: VampState): { grant: Grant; source: string }[] {
  const out: { grant: Grant; source: string }[] = [];
  const pd = predatorDef(s);
  if (pd) {
    pd.grants.forEach((g) => out.push({ grant: g, source: pd.label }));
    if (pd.choice && s.predatorChoice !== null) pd.choice.options[s.predatorChoice]?.forEach((g) => out.push({ grant: g, source: pd.label }));
    pd.splits?.forEach((sp, i) => {
      const a = s.predatorSplits[i] ?? 0;
      if (a) out.push({ grant: { ...sp.a, dots: a }, source: pd.label });
      if (sp.total - a) out.push({ grant: { ...sp.b, dots: sp.total - a }, source: pd.label });
    });
  }
  if (s.clan === "caitiff") out.push({ grant: { adv: "suspect", dots: 1, note: "Caitiff" }, source: "Caitiff" });
  return out;
}

// ── Humanidade, Potência de Sangue e características derivadas ───

export const humanity = (s: VampState): number => 7 + (predatorDef(s)?.humanity ?? 0) + ageDef(s).humanity;

export function baseBloodPotency(s: VampState): number {
  if (isThin(s)) return 0;
  return Math.min(maxBloodPotency(s.generation), startingBloodPotency(s.generation) + (predatorDef(s)?.bloodPotency ?? 0));
}
export const maxBp = (s: VampState): number => (isThin(s) ? 0 : maxBloodPotency(s.generation));
export const bloodPotency = (s: VampState): number => Math.min(maxBp(s), baseBloodPotency(s) + s.xp.bloodPotency);

export function baneSeverity(s: VampState): number {
  if (isThin(s)) return s.thinFlaws.includes("clan-curse") ? 1 : 0;
  return bloodPotencyRow(bloodPotency(s)).bane;
}

export const willpower = (s: VampState): number => attrFinal(s, "autocontrole") + attrFinal(s, "determinacao");
export function health(s: VampState): number {
  const resilience = s.powers.includes("resilience") ? discDots(s, "fortitude") : 0;
  return attrFinal(s, "vigor") + 3 + resilience;
}

// ── Disciplinas e poderes ─────────────────────────────────────────

/** Disciplinas entre as quais escolher os 2 + 1 pontos iniciais. */
export function clanDisciplineOptions(s: VampState): DisciplineKey[] {
  const c = clanDef(s);
  if (!c || isThin(s)) return [];
  return c.key === "caitiff" ? BLOOD_DISCIPLINES : c.disciplines;
}

export function setClanDisc(d: VampState, slot: 0 | 1, disc: DisciplineKey | null): void {
  const other = d.clanDiscs[slot === 0 ? 1 : 0];
  if (disc && disc === other) d.clanDiscs[slot === 0 ? 1 : 0] = d.clanDiscs[slot];
  d.clanDiscs[slot] = disc;
}

/** Pontos de Disciplina vindos da criação (clã, predador e Méritos de sangue-ralo). */
export function creationDots(s: VampState, disc: DisciplineKey): number {
  let n = 0;
  if (s.clanDiscs[0] === disc && clanDisciplineOptions(s).includes(disc)) n += 2;
  if (s.clanDiscs[1] === disc && clanDisciplineOptions(s).includes(disc)) n += 1;
  if (!isThin(s) && s.predatorDisc === disc && predatorDiscOptions(s).includes(disc)) n += 1;
  if (isThin(s) && s.thinMerits.includes("discipline-affinity") && s.affinityDisc === disc) n += 1;
  if (isThin(s) && s.thinMerits.includes("thin-blood-alchemist") && disc === "alquimia") n += 1;
  return n;
}
export const discDots = (s: VampState, disc: DisciplineKey): number => Math.min(5, creationDots(s, disc) + (s.xp.disciplines[disc] ?? 0));
export const ownedDisciplines = (s: VampState): DisciplineKey[] => DISCIPLINES.map((d) => d.key).filter((d) => discDots(s, d) > 0);

export function isClanDiscipline(s: VampState, disc: DisciplineKey): boolean {
  if (isThin(s)) return disc === "alquimia";
  return !!clanDef(s)?.disciplines.includes(disc);
}

/** Multiplicador de XP para subir uma Disciplina. */
export function disciplineXpMultiplier(s: VampState, disc: DisciplineKey): number {
  if (s.clan === "caitiff") return XP_COST.caitiffDiscipline;
  return isClanDiscipline(s, disc) ? XP_COST.clanDiscipline : XP_COST.otherDiscipline;
}

/** Um poder pode ser escolhido? (nível ≤ pontos, amálgama e pré-requisito). */
export function powerCheck(s: VampState, pw: PowerDef): string | null {
  const dots = discDots(s, pw.disc);
  if (pw.level > dots) return `exige ${disciplineLabel(pw.disc)} ${pw.level}`;
  if (pw.amalgam && discDots(s, pw.amalgam.disc) < pw.amalgam.level) return `amálgama: exige ${disciplineLabel(pw.amalgam.disc)} ${pw.amalgam.level}`;
  if (pw.prereq && !s.powers.includes(pw.prereq)) return `exige o poder ${powerIndex.get(pw.prereq)!.label}`;
  return null;
}

/** Poderes que contam numa Disciplina (amálgamas contam na Disciplina em que aparecem). */
export const selectedPowersOf = (s: VampState, disc: DisciplineKey): PowerDef[] =>
  s.powers.map((k) => powerIndex.get(k)!).filter((p) => p && p.disc === disc);

export function togglePower(d: VampState, key: string): "added" | "removed" | "full" | "invalid" {
  const pw = powerIndex.get(key);
  if (!pw) return "invalid";
  if (d.powers.includes(key)) { d.powers = d.powers.filter((k) => k !== key); return "removed"; }
  if (powerCheck(d, pw)) return "invalid";
  if (selectedPowersOf(d, pw.disc).length >= discDots(d, pw.disc)) return "full";
  d.powers.push(key);
  return "added";
}

export function disciplineIssues(s: VampState): string[] {
  const out: string[] = [];
  ownedDisciplines(s).filter((d) => d !== "alquimia").forEach((d) => {
    const n = selectedPowersOf(s, d).length, dots = discDots(s, d);
    if (n < dots) out.push(`${disciplineLabel(d)}: escolha mais ${dots - n} poder${dots - n > 1 ? "es" : ""}`);
    if (n > dots) out.push(`${disciplineLabel(d)}: poderes demais (${n}/${dots})`);
  });
  s.powers.forEach((k) => {
    const pw = powerIndex.get(k);
    const err = pw && powerCheck(s, pw);
    if (pw && err) out.push(`${pw.label}: ${err}`);
  });
  s.rituals.forEach((k) => { const r = ritualIndex.get(k)!; if (r.level > discDots(s, "feiticaria")) out.push(`Ritual ${r.label} exige Feitiçaria de Sangue ${r.level}`); });
  s.formulas.forEach((k) => { const r = formulaIndex.get(k)!; if (r.level > discDots(s, "alquimia")) out.push(`Fórmula ${r.label} exige Alquimia ${r.level}`); });
  if (discDots(s, "feiticaria") > 0 && !s.rituals.length) out.push("Escolha um ritual de nível 1 grátis");
  if (discDots(s, "alquimia") > s.formulas.length) out.push(`Escolha ${discDots(s, "alquimia") - s.formulas.length} fórmula(s) grátis`);
  return out;
}

export function toggleRitual(d: VampState, key: string): void {
  d.rituals = d.rituals.includes(key) ? d.rituals.filter((k) => k !== key) : [...d.rituals, key];
}
export function toggleFormula(d: VampState, key: string): void {
  d.formulas = d.formulas.includes(key) ? d.formulas.filter((k) => k !== key) : [...d.formulas, key];
}

/** XP dos rituais: o primeiro de nível 1 é grátis; os demais custam nível × 3. */
export function ritualXp(s: VampState): number {
  const levels = s.rituals.map((k) => ritualIndex.get(k)!.level).sort((a, b) => a - b);
  if (discDots(s, "feiticaria") > 0 && levels[0] === 1) levels.shift();
  return levels.reduce((t, l) => t + l * XP_COST.ritual, 0);
}
/** XP das fórmulas: uma grátis por ponto de Alquimia (as mais caras); as demais, nível × 3. */
export function formulaXp(s: VampState): number {
  const levels = s.formulas.map((k) => formulaIndex.get(k)!.level).sort((a, b) => b - a);
  return levels.slice(discDots(s, "alquimia")).reduce((t, l) => t + l * XP_COST.formula, 0);
}

// ── Vantagens e Defeitos ──────────────────────────────────────────

export const advantageBudget = (s: VampState): number => 7 + ageDef(s).extraAdvantages + s.xp.advantageDots;
export const flawsRequired = (s: VampState): number => 2 + ageDef(s).extraFlaws;
export const meritsSpent = (s: VampState): number =>
  s.advantages.filter((a) => advIndex.get(a.key)?.kind === "merit").reduce((t, a) => t + a.dots, 0);
export const flawsTaken = (s: VampState): number =>
  s.advantages.filter((a) => advIndex.get(a.key)?.kind === "flaw").reduce((t, a) => t + a.dots, 0);

/** Por que esta Vantagem não pode ser escolhida (ou null). */
export function advantageBlock(s: VampState, def: AdvantageDef): string | null {
  if (s.clan && def.notClans?.includes(s.clan)) return `indisponível para ${clanIndex.get(s.clan)!.label}`;
  if (def.ancillaOnly && s.age !== "ancilla") return "só para ancillae";
  if (def.noThinBlood && isThin(s)) return "sangue-ralos não podem na criação";
  if (def.key === "status" && s.clan === "caitiff") return "Caitiff não compram Status positivo na criação";
  if ((def.key === "mask-zeroed" || def.key === "mask-cobbler") && !s.advantages.some((a) => a.key === "mask" && a.dots >= 2)) return "exige Máscara ••";
  if (!def.repeatable && s.advantages.some((a) => a.key === def.key)) return "já escolhida";
  return null;
}

export function addAdvantage(d: VampState, key: string, dots?: number): boolean {
  const def = advIndex.get(key);
  if (!def || advantageBlock(d, def)) return false;
  d.advantages.push({ id: newId(), key, dots: dots ?? def.dots[0], note: "" });
  return true;
}

export function advantageIssues(s: VampState): string[] {
  const out: string[] = [];
  s.advantages.forEach((a) => {
    const def = advIndex.get(a.key)!;
    if (s.clan && def.notClans?.includes(s.clan)) out.push(`${def.label}: indisponível para o clã`);
    if (def.ancillaOnly && s.age !== "ancilla") out.push(`${def.label}: só para ancillae`);
    if (def.noThinBlood && isThin(s)) out.push(`${def.label}: sangue-ralos não podem na criação`);
    if (def.key === "status" && s.clan === "caitiff") out.push("Status: Caitiff não compram na criação");
  });
  if (meritsSpent(s) > advantageBudget(s)) out.push(`Vantagens acima do limite (${meritsSpent(s)}/${advantageBudget(s)})`);
  return out;
}

// ── Sangue-ralo ───────────────────────────────────────────────────

export function toggleThin(d: VampState, kind: "merit" | "flaw", key: string): void {
  const list = kind === "merit" ? d.thinMerits : d.thinFlaws;
  const next = list.includes(key) ? list.filter((k) => k !== key) : list.length >= 3 ? list : [...list, key];
  if (kind === "merit") d.thinMerits = next; else d.thinFlaws = next;
  if (kind === "merit" && !next.includes("discipline-affinity")) d.affinityDisc = null;
}

export function thinIssues(s: VampState): string[] {
  if (!isThin(s)) return [];
  const out: string[] = [];
  if (s.thinMerits.length < 1) out.push("Escolha de 1 a 3 Méritos de sangue-ralo");
  if (s.thinMerits.length !== s.thinFlaws.length) out.push("O número de Defeitos de sangue-ralo deve igualar o de Méritos");
  const all = [...s.thinMerits, ...s.thinFlaws];
  all.forEach((k) => thinIndex.get(k)?.excludes?.forEach((x) => { if (all.includes(x) && k < x) out.push(`${thinIndex.get(k)!.label} e ${thinIndex.get(x)!.label} não combinam`); }));
  if (s.thinMerits.includes("discipline-affinity") && !s.affinityDisc) out.push("Escolha a Disciplina da Afinidade");
  return out;
}

// ── Experiência ───────────────────────────────────────────────────

export const xpAvailable = (s: VampState): number => ageDef(s).xp + s.xp.bonus;

/** Custo de subir de `from` para `to` com multiplicador `mult` (novo nível × mult). */
export function raiseCost(from: number, to: number, mult: number): number {
  let t = 0;
  for (let l = from + 1; l <= to; l++) t += l * mult;
  return t;
}

export interface XpLine { label: string; cost: number }

export function xpLines(s: VampState): XpLine[] {
  const out: XpLine[] = [];
  ATTRS.forEach((a) => {
    const n = s.xp.attrs[a.key] ?? 0;
    if (n) out.push({ label: `${attrLabel(a.key)} ${s.attrs[a.key]} → ${s.attrs[a.key] + n}`, cost: raiseCost(s.attrs[a.key], s.attrs[a.key] + n, XP_COST.attribute) });
  });
  SKILLS.forEach((k) => {
    const n = s.xp.skills[k.key] ?? 0, b = skillBase(s, k.key);
    if (n) out.push({ label: `${k.label} ${b} → ${b + n}`, cost: raiseCost(b, b + n, XP_COST.skill) });
  });
  DISCIPLINES.forEach((d) => {
    const n = s.xp.disciplines[d.key] ?? 0, b = creationDots(s, d.key);
    if (n) out.push({ label: `${d.label} ${b} → ${b + n}`, cost: raiseCost(b, b + n, disciplineXpMultiplier(s, d.key)) });
  });
  if (s.xp.bloodPotency) {
    const b = baseBloodPotency(s);
    out.push({ label: `Potência de Sangue ${b} → ${b + s.xp.bloodPotency}`, cost: raiseCost(b, b + s.xp.bloodPotency, XP_COST.bloodPotency) });
  }
  const spec = paidSpecialtyCount(s);
  if (spec) out.push({ label: `${spec} especialização(ões) extra`, cost: spec * XP_COST.specialty });
  if (s.xp.advantageDots) out.push({ label: `${s.xp.advantageDots} ponto(s) de Vantagem`, cost: s.xp.advantageDots * XP_COST.advantage });
  const rx = ritualXp(s);
  if (rx) out.push({ label: "Rituais além do grátis", cost: rx });
  const fx = formulaXp(s);
  if (fx) out.push({ label: "Fórmulas além das grátis", cost: fx });
  return out;
}
export const xpSpent = (s: VampState): number => xpLines(s).reduce((t, l) => t + l.cost, 0);
export const xpLeft = (s: VampState): number => xpAvailable(s) - xpSpent(s);

/** Ajusta pontos comprados com XP (respeitando o máximo de 5 e da Potência). */
export function setXp(d: VampState, kind: "attrs" | "skills" | "disciplines", key: string, n: number): void {
  const base = kind === "attrs" ? d.attrs[key as Attr] : kind === "skills" ? skillBase(d, key as Skill) : creationDots(d, key as DisciplineKey);
  const v = Math.max(0, Math.min(5 - base, n));
  const rec = d.xp[kind] as Record<string, number>;
  if (v) rec[key] = v; else delete rec[key];
}
export function setXpBloodPotency(d: VampState, n: number): void {
  d.xp.bloodPotency = Math.max(0, Math.min(maxBp(d) - baseBloodPotency(d), n));
}

/** Disciplinas que podem ser compradas com XP (sangue-ralos: só Alquimia e a da Afinidade). */
export function xpDisciplineOptions(s: VampState): DisciplineKey[] {
  if (isThin(s)) return (["alquimia", ...(s.affinityDisc ? [s.affinityDisc] : [])] as DisciplineKey[]);
  return BLOOD_DISCIPLINES;
}

export const skillDef = (k: Skill) => skillIndex.get(k)!;
