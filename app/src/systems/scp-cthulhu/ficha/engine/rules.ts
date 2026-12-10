// ══════════════════════════════════════════════════════════════════
//  SCP-CTHULHU — Regras de criação de agente (cap. 2), sem React
//  Funções `get` leem o estado; funções `set`/`toggle`/`add` alteram o
//  rascunho recebido (ver store.ts).
// ══════════════════════════════════════════════════════════════════

import {
  BUILD_TABLE, CHARS, CHAR_CAP, CHAR_EXTRA_STEP, POINT_BUY, ROLL_RANGE, SKILLS, SKILL_CAP, ageBracket, charDef,
  disruptionDef, groupIndex, skillIndex, type Char, type DisruptionKey, type Era, type FreeGroup, type RollKind, type SkillDef,
} from "./data/core";
import {
  CUSTOM_FUNCTION, CUSTOM_SLOTS, DEFAULT_SECURITY, formulaOption, functionDef, type FavorKey, type Formula,
  type FunctionDef, type Slot,
} from "./data/foundation";
import { NATURAL_RITUALS, aspectIndex, type AspectDef } from "./data/aspects";
import { armorIndex, inEra, uniformIndex, weaponIndex } from "./data/gear";
import { newId, specKey, type Alloc, type Method, type ScpState, type SpecInst } from "./state";

export type Rng = () => number;
const die = (n: number, rng: Rng) => Math.floor(rng() * n) + 1;
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const half = (n: number) => Math.floor(n / 2);
const fifth = (n: number) => Math.floor(n / 5);

// ══════════════════════════════════════════════════════════════════
//  1 · Era
// ══════════════════════════════════════════════════════════════════

/** A perícia existe nesta era? (Eletrônica e Usar Computadores só na Moderna.) */
export function skillInEra(def: SkillDef, era: Era | null): boolean {
  return !def.era || era === null || def.era === era;
}

export function setEra(s: ScpState, era: Era): void {
  if (s.era === era) return;
  s.era = era;
  const fd = functionDef(s.func);
  if (fd?.era && fd.era !== era) clearFunction(s);
  const gone = (k: string) => { const d = skillIndex.get(k); return !!d && !skillInEra(d, era); };
  for (const k of Object.keys(s.alloc)) if (gone(k)) delete s.alloc[k];
  s.occPicks = s.occPicks.map((k) => (k && gone(k) ? null : k));
  s.extraSkills = s.extraSkills.filter((k) => !gone(k));
  s.weapons = s.weapons.filter((w) => !w.ref || inEra(weaponIndex.get(w.ref)!.era, era));
  for (const u of s.uniforms) if (u.key && !inEra(uniformIndex.get(u.key)!.era, era)) u.key = null;
  if (s.armor && !inEra(armorIndex.get(s.armor)!.era, era)) s.armor = null;
}

// ══════════════════════════════════════════════════════════════════
//  2 · Características
// ══════════════════════════════════════════════════════════════════

export interface CharRoll { dice: number[]; value: number }

/** 3D6 × 5 ou (2D6 + 6) × 5. */
export function rollChar(kind: RollKind, rng: Rng = Math.random): CharRoll {
  if (kind === "3d6") {
    const dice = [die(6, rng), die(6, rng), die(6, rng)];
    return { dice, value: sum(dice) * 5 };
  }
  const dice = [die(6, rng), die(6, rng)];
  return { dice, value: (sum(dice) + 6) * 5 };
}

export const rollLuck = (rng: Rng = Math.random): CharRoll => rollChar("3d6", rng);

export function setMethod(s: ScpState, m: Method): void { s.method = m; }

export function setChar(s: ScpState, c: Char, v: number): void {
  s.chars[c] = Math.max(0, Math.min(99, Math.round(v) || 0));
  trimAgeLoss(s);
}

export const charsAssigned = (s: ScpState): number => CHARS.filter((c) => s.chars[c.key] > 0).length;
export const pointsSpent = (s: ScpState): number => sum(CHARS.map((c) => s.chars[c.key]));

/** Problemas nos valores rolados/comprados (antes da idade). */
export function charIssues(s: ScpState): string[] {
  const out: string[] = [];
  if (s.method === "points") {
    for (const c of CHARS) {
      const v = s.chars[c.key];
      if (v && (v < POINT_BUY.min || v > POINT_BUY.max)) out.push(`${c.abbr} deve ficar entre ${POINT_BUY.min} e ${POINT_BUY.max}.`);
    }
    if (pointsSpent(s) > POINT_BUY.total) out.push(`São ${pointsSpent(s)} pontos: o limite é ${POINT_BUY.total}.`);
  } else {
    for (const c of CHARS) {
      const v = s.chars[c.key];
      if (!v) continue;
      const [min, max] = ROLL_RANGE[c.roll];
      if (v < min || v > max || v % 5) out.push(`${c.abbr} ${v} não é um resultado possível de ${c.roll === "3d6" ? "3D6" : "2D6+6"} × 5 (${min} a ${max}, de 5 em 5).`);
    }
  }
  for (const [label, v] of [["Sorte", s.luck], ["Segunda Sorte", s.luck2]] as const) {
    if (v && (v < 15 || v > 90 || v % 5)) out.push(`${label} ${v} não é um resultado possível de 3D6 × 5.`);
  }
  return out;
}

export function charsComplete(s: ScpState): boolean {
  if (charsAssigned(s) < CHARS.length || !s.luck || charIssues(s).length) return false;
  return s.method === "roll" || pointsSpent(s) === POINT_BUY.total;
}

// ══════════════════════════════════════════════════════════════════
//  3 · Idade
// ══════════════════════════════════════════════════════════════════

export const bracketOf = (s: ScpState) => ageBracket(s.age);

export function setAge(s: ScpState, age: number | null): void {
  s.age = age === null ? null : Math.max(15, Math.min(89, Math.round(age)));
  const b = bracketOf(s);
  for (const c of CHARS) if (!b?.lossFrom.includes(c.key)) delete s.ageLoss[c.key];
  const n = b?.eduChecks ?? 0;
  s.eduChecks = s.eduChecks.slice(0, n);
  while (s.eduChecks.length < n) s.eduChecks.push({ roll: 0, d10: 0 });
  if (!b?.luckTwice) s.luck2 = 0;
  trimAgeLoss(s);
}

/** Ninguém perde mais do que a característica tem (fica no mínimo 1). */
function trimAgeLoss(s: ScpState): void {
  for (const c of CHARS) {
    const loss = s.ageLoss[c.key];
    if (loss === undefined) continue;
    const max = Math.max(0, s.chars[c.key] - 1);
    if (loss > max) s.ageLoss[c.key] = max;
    if (!s.ageLoss[c.key]) delete s.ageLoss[c.key];
  }
}

export const ageLossSpent = (s: ScpState): number => sum((bracketOf(s)?.lossFrom ?? []).map((c) => s.ageLoss[c] ?? 0));

export function setAgeLoss(s: ScpState, c: Char, v: number): void {
  const b = bracketOf(s);
  if (!b?.lossFrom.includes(c)) return;
  const others = ageLossSpent(s) - (s.ageLoss[c] ?? 0);
  const max = Math.min(b.loss - others, Math.max(0, s.chars[c] - 1));
  const n = Math.max(0, Math.min(max, Math.round(v)));
  if (n) s.ageLoss[c] = n; else delete s.ageLoss[c];
}

export function setEduCheck(s: ScpState, i: number, roll: number, d10: number): void {
  if (!s.eduChecks[i]) return;
  s.eduChecks[i] = { roll: Math.max(0, Math.min(100, Math.round(roll) || 0)), d10: Math.max(0, Math.min(10, Math.round(d10) || 0)) };
}

export const rollEduCheck = (rng: Rng = Math.random) => ({ roll: die(100, rng), d10: die(10, rng) });

export interface EduCheckResult { roll: number; d10: number; before: number; success: boolean | null; gain: number }

/** Testes de evolução de EDU em sequência: rolagem acima da EDU (ou 96+) soma 1D10, até 99. */
export function eduCheckResults(s: ScpState): EduCheckResult[] {
  const b = bracketOf(s);
  let edu = Math.max(0, s.chars.edu - (b?.eduLoss ?? 0));
  return s.eduChecks.map((ch) => {
    const before = edu;
    if (!ch.roll || !ch.d10) return { ...ch, before, success: null, gain: 0 };
    const success = ch.roll > edu || ch.roll > 95;
    const gain = success ? Math.min(ch.d10, CHAR_CAP - edu) : 0;
    edu += gain;
    return { ...ch, before, success, gain };
  });
}

/** Característica depois da idade (sem os extras da Classe de Disrupção). */
export function charAfterAge(s: ScpState, c: Char): number {
  const base = s.chars[c];
  if (!base) return 0;
  const b = bracketOf(s);
  if (!b) return base;
  if (c === "edu") return Math.max(1, base - b.eduLoss + sum(eduCheckResults(s).map((r) => r.gain)));
  let v = base - (b.lossFrom.includes(c) ? s.ageLoss[c] ?? 0 : 0);
  if (c === "apa") v -= b.appLoss;
  return Math.max(1, v);
}

/** Valor final: idade + características extras da Classe de Disrupção, até 99. */
export function charFinal(s: ScpState, c: Char): number {
  const v = charAfterAge(s, c);
  return v ? Math.min(CHAR_CAP, v + (s.charExtra[c] ?? 0)) : 0;
}

export function luckFinal(s: ScpState): number {
  return bracketOf(s)?.luckTwice ? Math.max(s.luck, s.luck2) : s.luck;
}

export function ageIssues(s: ScpState): string[] {
  const b = bracketOf(s);
  if (!b) return [];
  const out: string[] = [];
  const left = b.loss - ageLossSpent(s);
  if (left > 0) out.push(`Distribua mais ${left} ponto${left > 1 ? "s" : ""} de perda entre ${b.lossFrom.map((c) => charDef(c).abbr).join(", ")}.`);
  const pending = s.eduChecks.filter((c) => !c.roll || !c.d10).length;
  if (pending) out.push(`Faça ${pending === 1 ? "o teste" : `os ${pending} testes`} de evolução de EDU.`);
  if (b.luckTwice && !s.luck2) out.push("Role a Sorte uma segunda vez e fique com a maior.");
  return out;
}

export const ageComplete = (s: ScpState): boolean => s.age !== null && !ageIssues(s).length;

// ══════════════════════════════════════════════════════════════════
//  4 · Atributos derivados
// ══════════════════════════════════════════════════════════════════

const aspectDefs = (s: ScpState): AspectDef[] => s.aspects.map((a) => aspectIndex.get(a.key)!).filter(Boolean);
const aspectSum = (s: ScpState, f: (a: AspectDef) => number | undefined) => sum(aspectDefs(s).map((a) => f(a) ?? 0));
export const hasAspect = (s: ScpState, key: string): boolean => s.aspects.some((a) => a.key === key);

export const hpBase = (s: ScpState): number => Math.floor((charFinal(s, "con") + charFinal(s, "tam")) / 10);
export const hpMax = (s: ScpState): number => Math.max(1, hpBase(s) + aspectSum(s, (a) => a.hp));
/** SAN máxima = 99 − Conhecimento Anômalo (00% na criação). */
export const sanMax = (s: ScpState): number => 99 - skillValue(s, "conhecimento");
export const sanStart = (s: ScpState): number => Math.max(0, Math.min(sanMax(s), charFinal(s, "pod") + aspectSum(s, (a) => a.san)));
export const mpMax = (s: ScpState): number => fifth(charFinal(s, "pod"));
export const rmBase = (s: ScpState): number => half(charFinal(s, "pod") + charFinal(s, "int"));
export const rm = (s: ScpState): number => Math.max(0, rmBase(s) + aspectSum(s, (a) => a.rm));

/** MOV 8; 7 se DES e FOR forem menores que TAM; 9 se ambas forem maiores. −1 por década acima dos 40. */
export function movBase(s: ScpState): number {
  const f = charFinal(s, "for"), d = charFinal(s, "des"), t = charFinal(s, "tam");
  if (d < t && f < t) return 7;
  if (d > t && f > t) return 9;
  return 8;
}
export const mov = (s: ScpState): number => Math.max(1, movBase(s) - (bracketOf(s)?.mov ?? 0));

export function buildRow(s: ScpState) {
  const t = charFinal(s, "for") + charFinal(s, "tam");
  return BUILD_TABLE.find((r) => t <= r.max)!;
}
export const damageBonus = (s: ScpState): string => buildRow(s).db;
export const build = (s: ScpState): number => buildRow(s).build;

/** Troca "+BD" no dano pelo Bônus de Dano do agente. */
export function damageWithDb(damage: string, db: string): string {
  if (!damage.includes("+BD")) return damage;
  return damage.replace("+BD", db === "0" ? "" : db.startsWith("−") ? db : db.startsWith("+") ? db : `+${db}`);
}

export const halfOf = half;
export const fifthOf = fifth;

// ══════════════════════════════════════════════════════════════════
//  5 · Classe de Disrupção
// ══════════════════════════════════════════════════════════════════

export const disruption = (s: ScpState) => disruptionDef(s.disruption);

export function setDisruption(s: ScpState, k: DisruptionKey): void {
  s.disruption = k;
  if (charExtraSpent(s) > disruption(s).chars) s.charExtra = {};
}

export const charExtraSpent = (s: ScpState): number => sum(CHARS.map((c) => s.charExtra[c.key] ?? 0));

export function canAddExtra(s: ScpState, c: Char): boolean {
  const v = charAfterAge(s, c);
  return !!v && charExtraSpent(s) + CHAR_EXTRA_STEP <= disruption(s).chars && v + (s.charExtra[c] ?? 0) + CHAR_EXTRA_STEP <= CHAR_CAP;
}

export function changeExtra(s: ScpState, c: Char, delta: 1 | -1): void {
  if (delta > 0 && !canAddExtra(s, c)) return;
  const n = Math.max(0, (s.charExtra[c] ?? 0) + delta * CHAR_EXTRA_STEP);
  if (n) s.charExtra[c] = n; else delete s.charExtra[c];
}

export function disruptionIssues(s: ScpState): string[] {
  const total = disruption(s).chars, spent = charExtraSpent(s);
  if (spent > total) return [`Características extras demais: ${spent} de ${total}.`];
  if (spent < total) return [`Distribua mais ${total - spent} pontos de características extras.`];
  return [];
}

// ══════════════════════════════════════════════════════════════════
//  6 · Posição na Fundação
// ══════════════════════════════════════════════════════════════════

export function maxSecurity(s: ScpState): number {
  return Math.min(5, ...aspectDefs(s).map((a) => a.maxSecurity ?? 5));
}

export function foundationIssues(s: ScpState): string[] {
  const out: string[] = [];
  if (s.personnel === "A") out.push("Classe de Pessoal A é só para PdMs.");
  if (s.security > maxSecurity(s)) out.push(`Recrutado do GdI: o Nível de Segurança máximo é ${maxSecurity(s)}.`);
  if (s.func === "classe-d" && (s.personnel !== "D" || s.security !== 0)) out.push("Pessoal Classe-D começa com Classe de Pessoal D e Nível de Segurança 0.");
  return out;
}

export const foundationComplete = (s: ScpState): boolean => !!s.dept && !!s.title.trim() && !foundationIssues(s).length;

/** Favores iniciais: 1 do Departamento (+2 com Família na Fundação; nenhum se Chantageado). */
export function startingFavors(s: ScpState): Partial<Record<FavorKey, number>> {
  if (!s.dept || aspectDefs(s).some((a) => a.favors === null)) return {};
  const extra = aspectSum(s, (a) => a.favors ?? 0);
  return { [s.dept]: Math.min(7, 1 + extra) };
}


// ══════════════════════════════════════════════════════════════════
//  7 · Função
// ══════════════════════════════════════════════════════════════════

/** A Função escolhida (a "outra" é montada com os dados de s.custom). */
export function funcOf(s: ScpState): FunctionDef | null {
  if (s.func === CUSTOM_FUNCTION) {
    return {
      key: CUSTOM_FUNCTION,
      label: s.custom.name.trim() || "Ocupação do Livro do Guardião",
      dept: null,
      formula: formulaOption(s.custom.formula).formula,
      credit: [Math.min(s.custom.creditMin, s.custom.creditMax), Math.max(s.custom.creditMin, s.custom.creditMax)],
      slots: Array.from({ length: CUSTOM_SLOTS }, (): Slot => ({ t: "pick", label: "perícia da ocupação", from: "any" })),
    };
  }
  return functionDef(s.func);
}

export function formulaLabel(f: Formula): string {
  if (!f.best) return `EDU × ${f.edu}`;
  const names = f.best.map((c) => charDef(c).abbr);
  return `EDU × ${f.edu} + ${names.length > 1 ? `(${names.join(" ou ")})` : names[0]} × 2`;
}

/** Pontos de perícia ocupacional (com a melhor característica da fórmula). */
export function occPoints(s: ScpState): number {
  const f = funcOf(s);
  if (!f) return 0;
  const best = f.formula.best ? Math.max(...f.formula.best.map((c) => charFinal(s, c))) : 0;
  return charFinal(s, "edu") * f.formula.edu + best * 2;
}

/** INT × 2 de interesse pessoal + as perícias extras da Classe de Disrupção. */
export const persPoints = (s: ScpState): number => charFinal(s, "int") * 2 + disruption(s).skills;

function clearFunction(s: ScpState): void {
  const wasD = s.func === "classe-d";
  for (const sp of s.specs.filter((x) => x.locked)) delete s.alloc[specKey(sp)];
  s.specs = s.specs.filter((x) => !x.locked);
  for (const a of Object.values(s.alloc)) a.occ = 0;
  pruneAlloc(s);
  s.func = null;
  s.occPicks = [];
  if (wasD && s.personnel === "D" && s.security === 0) { s.personnel = "C"; s.security = DEFAULT_SECURITY; }
}

export function setFunction(s: ScpState, key: string): void {
  if (s.func === key) return;
  clearFunction(s);
  s.func = key;
  const f = funcOf(s)!;
  s.occPicks = f.slots.map((slot) => {
    if (slot.t === "skill") return slot.key;
    if (slot.t === "pick") return null;
    const name = slot.name ?? "";
    const reuse = name ? s.specs.find((x) => x.group === slot.group && !x.locked && x.name.trim().toLowerCase() === name.toLowerCase()) : undefined;
    const sp: SpecInst = reuse ?? { id: newId(), group: slot.group, name, locked: true };
    sp.locked = true;
    if (slot.name) sp.fixed = true;
    if (slot.options) { sp.options = slot.options; if (!slot.options.includes(sp.name)) sp.name = slot.options[0]; }
    if (!reuse) s.specs.push(sp);
    return specKey(sp);
  });
  if (key === "classe-d") { s.personnel = "D"; s.security = 0; }
}

/** Conjunto das perícias ocupacionais (inclui sempre o Nível de Crédito). */
export function occSet(s: ScpState): Set<string> {
  const set = new Set<string>(s.occPicks.filter((k): k is string => !!k));
  if (s.func) set.add("credito");
  return set;
}
export const isOccupational = (s: ScpState, key: string): boolean => occSet(s).has(key);

/** Taumaturgia só com um Aspecto de Poder ou com um professor (a Função Especialista Taumatúrgico). */
export function thaumAllowed(s: ScpState): boolean {
  return aspectDefs(s).some((a) => a.type === "poder") || (funcOf(s)?.slots.some((x) => x.t === "skill" && x.key === "taumaturgia") ?? false);
}

/** Opções de uma vaga "à escolha". */
export function pickOptions(s: ScpState, i: number): string[] {
  const slot = funcOf(s)?.slots[i];
  if (!slot || slot.t !== "pick") return [];
  const taken = new Set(s.occPicks.filter((k, j) => k && j !== i) as string[]);
  const pool = allSkillKeys(s).filter((k) => !taken.has(k) && !slot.exclude?.includes(k));
  const from = slot.from;
  if (Array.isArray(from)) return from.filter((k) => pool.includes(k));
  if (from === "armas" || from === "lutar") return pool.filter((k) => skillIndex.get(k)?.kind === from);
  if (from === "social") return pool.filter((k) => skillIndex.get(k)?.social);
  return pool.filter((k) => {
    const d = skillIndex.get(k);
    if (d?.special === "anomalo" || d?.special === "credito") return false;
    return d?.special !== "taumaturgia" || thaumAllowed(s);
  });
}

export function setPick(s: ScpState, i: number, key: string | null): void {
  const old = s.occPicks[i];
  if (key !== null && !pickOptions(s, i).includes(key)) return;
  s.occPicks[i] = key;
  if (old && !occSet(s).has(old) && s.alloc[old]) { s.alloc[old].occ = 0; pruneAlloc(s); }
}

export function updateCustom(s: ScpState, patch: Partial<ScpState["custom"]>): void {
  Object.assign(s.custom, patch);
}

export function functionIssues(s: ScpState): string[] {
  const f = funcOf(s);
  if (!f) return [];
  const out: string[] = [];
  const empty = f.slots.filter((x, i) => x.t === "pick" && !s.occPicks[i]).length;
  if (empty) out.push(`Escolha ${empty === 1 ? "1 perícia ocupacional" : `${empty} perícias ocupacionais`}.`);
  const noName = s.specs.filter((sp) => sp.locked && !sp.name.trim()).length;
  if (noName) out.push(`Dê nome ${noName === 1 ? "à especialização" : `às ${noName} especializações`} da Função (ex.: Ciência (Química)).`);
  if (f.era && s.era && f.era !== s.era) out.push(`${f.label} só existe na Era Moderna.`);
  if (s.func === CUSTOM_FUNCTION && !s.custom.name.trim()) out.push("Dê um nome à ocupação.");
  return out;
}

export const functionComplete = (s: ScpState): boolean => !!s.func && !functionIssues(s).length;

// ══════════════════════════════════════════════════════════════════
//  Perícias
// ══════════════════════════════════════════════════════════════════

const specByKey = (s: ScpState, key: string): SpecInst | undefined => s.specs.find((sp) => specKey(sp) === key);
export const specOf = specByKey;

/** Todas as perícias que o agente pode usar nesta era (incluindo incomuns e especializações). */
export function allSkillKeys(s: ScpState): string[] {
  return [...SKILLS.filter((d) => skillInEra(d, s.era)).map((d) => d.key), ...s.specs.map(specKey)];
}

const isUncommon = (d: SkillDef, era: Era | null) => d.uncommon === true || (d.uncommon !== undefined && d.uncommon === era);

/** Perícias mostradas na lista (as da ficha da era + as que o agente usa), em ordem alfabética. */
export function shownSkills(s: ScpState): string[] {
  const occ = occSet(s);
  const keys = SKILLS.filter((d) => skillInEra(d, s.era) && (!isUncommon(d, s.era) || s.extraSkills.includes(d.key) || occ.has(d.key) || s.alloc[d.key]))
    .map((d) => d.key);
  return [...keys, ...s.specs.map(specKey)].sort((a, b) => skillLabel(s, a).localeCompare(skillLabel(s, b), "pt-BR"));
}

/** Perícias incomuns que ainda podem entrar na lista. */
export function extraSkillOptions(s: ScpState): string[] {
  const shown = new Set(shownSkills(s));
  return SKILLS.filter((d) => skillInEra(d, s.era) && isUncommon(d, s.era) && !shown.has(d.key)).map((d) => d.key);
}

export function skillLabel(s: ScpState, key: string): string {
  const d = skillIndex.get(key);
  if (d) return d.label;
  const sp = specByKey(s, key);
  if (!sp) return key;
  const g = groupIndex.get(sp.group)!;
  return `${g.label} (${sp.name.trim() || "—"})`;
}

export function skillBase(s: ScpState, key: string): number {
  const d = skillIndex.get(key);
  if (d) {
    if (d.base === "des") return half(charFinal(s, "des"));
    if (d.base === "edu") return charFinal(s, "edu");
    return s.era === "1920" && d.base1920 !== undefined ? d.base1920 : d.base;
  }
  const sp = specByKey(s, key);
  return sp ? groupIndex.get(sp.group)!.base : 0;
}

/** Pontos de Aspectos numa perícia (Veterano: na Armas de Fogo escolhida). */
export function aspectSkillBonus(s: ScpState, key: string): number {
  let n = 0;
  for (const pick of s.aspects) {
    for (const b of aspectIndex.get(pick.key)?.skills ?? []) {
      const target = b.key === "armas" ? pick.choice || "armas:pistolas" : b.key;
      if (target === key) n += b.v;
    }
    if (key === "credito") n += aspectIndex.get(pick.key)?.credit ?? 0;
  }
  return n;
}

const allocOf = (s: ScpState, key: string): Alloc => s.alloc[key] ?? { occ: 0, pers: 0 };
export const occAlloc = (s: ScpState, key: string): number => allocOf(s, key).occ;
export const persAlloc = (s: ScpState, key: string): number => allocOf(s, key).pers;

export function skillValue(s: ScpState, key: string): number {
  const a = allocOf(s, key);
  return skillBase(s, key) + a.occ + a.pers + aspectSkillBonus(s, key);
}

export const occSpent = (s: ScpState): number => sum(Object.values(s.alloc).map((a) => a.occ));
export const persSpent = (s: ScpState): number => sum(Object.values(s.alloc).map((a) => a.pers));

/** A perícia pode receber pontos? (Conhecimento Anômalo nunca; Taumaturgia só com Poder ou professor.) */
export function pointsBlock(s: ScpState, key: string): string | null {
  const d = skillIndex.get(key);
  if (d?.special === "anomalo") return "Conhecimento Anômalo não pode receber pontos na criação.";
  if (d?.special === "taumaturgia" && !thaumAllowed(s)) return "Taumaturgia só com um Aspecto de Poder ou com um professor (Especialista Taumatúrgico).";
  return null;
}

/** Máximo de pontos que `field` pode ter nesta perícia (limite de 90% e pontos restantes). */
export function allocMax(s: ScpState, key: string, field: keyof Alloc): number {
  if (pointsBlock(s, key)) return 0;
  if (field === "occ" && !isOccupational(s, key)) return 0;
  const a = allocOf(s, key);
  const other = field === "occ" ? a.pers : a.occ;
  const cap = SKILL_CAP - skillBase(s, key) - aspectSkillBonus(s, key) - other;
  const pool = field === "occ" ? occPoints(s) - occSpent(s) + a.occ : persPoints(s) - persSpent(s) + a.pers;
  return Math.max(0, Math.min(cap, pool));
}

export function setAlloc(s: ScpState, key: string, field: keyof Alloc, v: number): void {
  const n = Math.max(0, Math.min(allocMax(s, key, field), Math.round(v) || 0));
  const a = { ...allocOf(s, key), [field]: n };
  if (a.occ || a.pers) s.alloc[key] = a; else delete s.alloc[key];
}

function pruneAlloc(s: ScpState): void {
  for (const [k, a] of Object.entries(s.alloc)) if (!a.occ && !a.pers) delete s.alloc[k];
}

export const creditRange = (s: ScpState): [number, number] => funcOf(s)?.credit ?? [0, 99];
/** Pontos comprados em Nível de Crédito (sem o bônus de Aspecto). */
export const creditBought = (s: ScpState): number => occAlloc(s, "credito") + persAlloc(s, "credito");

export function addSpec(s: ScpState, group: FreeGroup, name = ""): string {
  const sp: SpecInst = { id: newId(), group, name, locked: false };
  s.specs.push(sp);
  return specKey(sp);
}

export function renameSpec(s: ScpState, key: string, name: string): void {
  const sp = specByKey(s, key);
  if (!sp || sp.fixed) return;
  if (sp.options && !sp.options.includes(name)) return;
  sp.name = name.slice(0, 40);
}

export function removeSpec(s: ScpState, key: string): void {
  const sp = specByKey(s, key);
  if (!sp || sp.locked) return;
  s.specs = s.specs.filter((x) => x !== sp);
  delete s.alloc[key];
  s.occPicks = s.occPicks.map((k) => (k === key ? null : k));
}

export function addExtraSkill(s: ScpState, key: string): void {
  if (extraSkillOptions(s).includes(key)) s.extraSkills.push(key);
}

export function removeExtraSkill(s: ScpState, key: string): void {
  if (isOccupational(s, key)) return;
  s.extraSkills = s.extraSkills.filter((k) => k !== key);
  delete s.alloc[key];
}

export function skillIssues(s: ScpState): string[] {
  if (!s.func) return [];
  const out: string[] = [];
  const occ = occSpent(s), occT = occPoints(s), pers = persSpent(s), persT = persPoints(s);
  if (occ > occT) out.push(`Pontos ocupacionais demais: ${occ} de ${occT}.`);
  if (pers > persT) out.push(`Pontos de interesse pessoal demais: ${pers} de ${persT}.`);
  for (const k of Object.keys(s.alloc)) {
    const v = skillValue(s, k), base = skillBase(s, k);
    if (v > Math.max(SKILL_CAP, base)) out.push(`${skillLabel(s, k)} está em ${v}%: nenhuma perícia começa acima de ${SKILL_CAP}%.`);
    if (occAlloc(s, k) && !isOccupational(s, k)) out.push(`${skillLabel(s, k)} recebeu pontos ocupacionais, mas não é perícia da Função.`);
    const block = pointsBlock(s, k);
    if (block) out.push(block);
  }
  const [, max] = creditRange(s), cr = creditBought(s);
  if (cr > max) out.push(`Nível de Crédito ${cr}: a Função permite no máximo ${max}.`);
  return out;
}

/** Pendências que não são erro: pontos sobrando, crédito abaixo da faixa. */
export function skillPending(s: ScpState): string[] {
  if (!s.func) return [];
  const out: string[] = [];
  const occLeft = occPoints(s) - occSpent(s), persLeft = persPoints(s) - persSpent(s);
  if (occLeft > 0) out.push(`Restam ${occLeft} pontos ocupacionais.`);
  if (persLeft > 0) out.push(`Restam ${persLeft} pontos de interesse pessoal.`);
  const [min] = creditRange(s);
  if (creditBought(s) < min) out.push(`Nível de Crédito precisa de pelo menos ${min} (faixa da Função).`);
  return out;
}

export const skillsComplete = (s: ScpState): boolean => !!s.func && !skillIssues(s).length && !skillPending(s).length;

// ══════════════════════════════════════════════════════════════════
//  8 · Aspectos
// ══════════════════════════════════════════════════════════════════

export const hasDisadvantage = (s: ScpState): boolean => aspectDefs(s).some((a) => a.type === "desvantagem");
/** Escolhas de Aspecto: as da Classe de Disrupção + 1 se houver Desvantagem. */
export const aspectSlots = (s: ScpState): number => disruption(s).aspects + (hasDisadvantage(s) ? 1 : 0);
export const aspectsTaken = (s: ScpState): number => aspectDefs(s).filter((a) => a.type !== "desvantagem").length;
export const powersTaken = (s: ScpState): number => aspectDefs(s).filter((a) => a.type === "poder").length;

/** Por que este Aspecto não pode ser escolhido agora (null = pode). */
export function aspectBlock(s: ScpState, key: string): string | null {
  const a = aspectIndex.get(key);
  if (!a || hasAspect(s, key)) return null;
  if (a.type === "desvantagem") return hasDisadvantage(s) ? "Só 1 Desvantagem por agente." : null;
  if (a.type === "poder" && powersTaken(s) >= disruption(s).powers) {
    return disruption(s).powers ? `A Classe ${disruption(s).label} permite até ${disruption(s).powers} de Poder.` : `A Classe ${disruption(s).label} não permite Aspectos de Poder.`;
  }
  if (aspectsTaken(s) >= aspectSlots(s)) return "Todas as escolhas de Aspecto já foram usadas.";
  return null;
}

export function toggleAspect(s: ScpState, key: string): void {
  if (hasAspect(s, key)) {
    s.aspects = s.aspects.filter((a) => a.key !== key);
    if (key === "taumaturgo") s.rituals = [];
    return;
  }
  if (aspectBlock(s, key) || !aspectIndex.has(key)) return;
  const def = aspectIndex.get(key)!;
  s.aspects.push({ key, note: "", choice: def.choice === "armas" ? "armas:pistolas" : "" });
}

export function setAspectNote(s: ScpState, key: string, note: string): void {
  const a = s.aspects.find((x) => x.key === key);
  if (a) a.note = note.slice(0, 80);
}

export function setAspectChoice(s: ScpState, key: string, choice: string): void {
  const a = s.aspects.find((x) => x.key === key);
  if (a) a.choice = choice.slice(0, 60);
}

export function toggleRitual(s: ScpState, key: string): void {
  if (s.rituals.includes(key)) { s.rituals = s.rituals.filter((k) => k !== key); return; }
  if (hasAspect(s, "taumaturgo") && s.rituals.length < NATURAL_RITUALS) s.rituals.push(key);
}

/** Aspecto de Poder sem Classe de Pessoal E nem Departamento AST: o Diretor precisa aprovar. */
export const powerNeedsApproval = (s: ScpState): boolean => powersTaken(s) > 0 && s.personnel !== "E" && s.dept !== "AST";

export function aspectIssues(s: ScpState): string[] {
  const out: string[] = [];
  if (aspectsTaken(s) > aspectSlots(s)) out.push(`Aspectos demais: ${aspectsTaken(s)} de ${aspectSlots(s)}.`);
  if (powersTaken(s) > disruption(s).powers) out.push(`A Classe ${disruption(s).label} permite ${disruption(s).powers || "nenhum"} Aspecto${disruption(s).powers === 1 ? "" : "s"} de Poder.`);
  if (aspectDefs(s).filter((a) => a.type === "desvantagem").length > 1) out.push("Só 1 Desvantagem por agente.");
  return out;
}

export function aspectPending(s: ScpState): string[] {
  const out: string[] = [];
  const left = aspectSlots(s) - aspectsTaken(s);
  if (left > 0) out.push(`Escolha mais ${left} Aspecto${left > 1 ? "s" : ""}.`);
  for (const pick of s.aspects) {
    const d = aspectIndex.get(pick.key)!;
    if (d.choice === "goi" && !pick.choice) out.push(`${d.label}: escolha o Grupo de Interesse.`);
    if (d.choice === "classe" && !pick.choice) out.push(`${d.label}: escolha a classe da anomalia do incidente.`);
  }
  if (hasAspect(s, "taumaturgo") && s.rituals.length < NATURAL_RITUALS) out.push(`Taumaturgo Nato: escolha ${NATURAL_RITUALS - s.rituals.length} ritual${NATURAL_RITUALS - s.rituals.length > 1 ? "is" : ""}.`);
  return out;
}

export const aspectsComplete = (s: ScpState): boolean => !aspectIssues(s).length && !aspectPending(s).length;


// ══════════════════════════════════════════════════════════════════
//  9 · Equipamento
// ══════════════════════════════════════════════════════════════════

/** SUS do uniforme com os Aspectos (Rosto Comum −1, Aparência Perturbadora +1). */
export function uniformSus(s: ScpState, key: string): number {
  return uniformIndex.get(key)!.sus + aspectSum(s, (a) => a.sus);
}

export function addWeapon(s: ScpState, ref: string | null): void {
  const w = ref ? weaponIndex.get(ref) : undefined;
  s.weapons.push({
    id: newId(), ref: w ? w.key : null, label: w?.label ?? "", skill: w?.skill ?? "lutar:briga",
    damage: w?.damage ?? "", range: w?.range ?? "", attacks: w?.attacks ?? "1", ammo: w?.ammo ?? "—", malf: "",
  });
}

export function removeWeapon(s: ScpState, id: string): void {
  s.weapons = s.weapons.filter((w) => w.id !== id);
}

export function updateWeapon(s: ScpState, id: string, patch: Partial<Omit<ScpState["weapons"][number], "id" | "ref">>): void {
  const w = s.weapons.find((x) => x.id === id);
  if (w) Object.assign(w, patch);
}

/** Valor da perícia de uma arma (0 se o agente não tem a perícia nesta era). */
export function weaponSkillValue(s: ScpState, skill: string): number {
  return allSkillKeys(s).includes(skill) ? skillValue(s, skill) : 0;
}

