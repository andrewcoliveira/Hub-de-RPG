// ══════════════════════════════════════════════════════════════════
//  VAMPIRO: A MÁSCARA — Estado da ficha
//  Salvo em localStorage["vampiro-ficha-v1"] e nos arquivos exportados.
// ══════════════════════════════════════════════════════════════════

import { ATTRS, SKILLS, ageIndex, isAttr, isSkill, type AgeKey, type Attr, type Skill, type SkillDistKey } from "./data/core";
import { isClanKey, type ClanKey } from "./data/clans";
import { formulaIndex, isDisciplineKey, powerIndex, ritualIndex, type DisciplineKey } from "./data/disciplines";
import { isPredatorKey } from "./data/predators";
import { isAdvKey, thinIndex } from "./data/advantages";

export interface Specialty { id: string; skill: Skill; name: string }
export interface AdvPick { id: string; key: string; dots: number; note: string }
export interface Conviction { text: string; touchstone: string; touchstoneDesc: string }

export interface Details {
  mask: string;
  kindredName: string;
  sire: string;
  embrace: string;
  ambition: string;
  desire: string;
  /** Malkaviano: perturbação; Ventrue: presa preferida; etc. */
  baneNote: string;
  appearance: string;
  history: string;
  notes: string;
}

export interface XpSpend {
  attrs: Partial<Record<Attr, number>>;
  skills: Partial<Record<Skill, number>>;
  disciplines: Partial<Record<DisciplineKey, number>>;
  bloodPotency: number;
  advantageDots: number;
  /** Experiência extra concedida pelo Narrador. */
  bonus: number;
}

export interface VampState {
  name: string;
  concept: string;
  sect: string;
  age: AgeKey;
  generation: number;
  clan: ClanKey | null;
  details: Details;
  /** 0 = ainda não distribuído. */
  attrs: Record<Attr, number>;
  skillDist: SkillDistKey | null;
  skills: Record<Skill, number>;
  specialties: Specialty[];
  /** [Disciplina com 2 pontos, Disciplina com 1 ponto]. */
  clanDiscs: [DisciplineKey | null, DisciplineKey | null];
  predator: string | null;
  predatorSpecialty: number | null;
  predatorDisc: DisciplineKey | null;
  predatorChoice: number | null;
  /** Pontos no primeiro item de cada divisão do predador (Osíris). */
  predatorSplits: number[];
  powers: string[];
  rituals: string[];
  formulas: string[];
  advantages: AdvPick[];
  thinMerits: string[];
  thinFlaws: string[];
  affinityDisc: DisciplineKey | null;
  convictions: Conviction[];
  xp: XpSpend;
}

export const blankDetails = (): Details => ({
  mask: "", kindredName: "", sire: "", embrace: "", ambition: "", desire: "", baneNote: "", appearance: "", history: "", notes: "",
});
export const blankXp = (): XpSpend => ({ attrs: {}, skills: {}, disciplines: {}, bloodPotency: 0, advantageDots: 0, bonus: 0 });

export function blankState(): VampState {
  return {
    name: "",
    concept: "",
    sect: "",
    age: "neonate",
    generation: 13,
    clan: null,
    details: blankDetails(),
    attrs: Object.fromEntries(ATTRS.map((a) => [a.key, 0])) as Record<Attr, number>,
    skillDist: null,
    skills: Object.fromEntries(SKILLS.map((s) => [s.key, 0])) as Record<Skill, number>,
    specialties: [],
    clanDiscs: [null, null],
    predator: null,
    predatorSpecialty: null,
    predatorDisc: null,
    predatorChoice: null,
    predatorSplits: [],
    powers: [],
    rituals: [],
    formulas: [],
    advantages: [],
    thinMerits: [],
    thinFlaws: [],
    affinityDisc: null,
    convictions: [{ text: "", touchstone: "", touchstoneDesc: "" }],
    xp: blankXp(),
  };
}

let seq = 0;
export const newId = (): string => `${Date.now().toString(36)}${(seq++).toString(36)}`;

// ── Restauração ───────────────────────────────────────────────────

type Raw = Record<string, unknown>;
const isObj = (x: unknown): x is Raw => !!x && typeof x === "object" && !Array.isArray(x);
const str = (x: unknown, max = 3000) => (typeof x === "string" ? x.slice(0, max) : "");
const int = (x: unknown, min: number, max: number, fb: number) =>
  Number.isInteger(x) && (x as number) >= min && (x as number) <= max ? (x as number) : fb;
const strList = <T extends string>(x: unknown, ok: (v: unknown) => v is T, max = 40): T[] =>
  Array.isArray(x) ? [...new Set(x.filter(ok))].slice(0, max) : [];

/** Restaura um estado salvo/importado, descartando campos inválidos. */
export function sanitizeState(input: unknown): VampState {
  const s = blankState();
  if (!isObj(input)) return s;
  const raw = input;
  s.name = str(raw.name, 60);
  s.concept = str(raw.concept, 300);
  s.sect = str(raw.sect, 60);
  if (typeof raw.age === "string" && ageIndex.has(raw.age as AgeKey)) s.age = raw.age as AgeKey;
  s.generation = int(raw.generation, 10, 16, s.generation);
  if (!ageIndex.get(s.age)!.generations.includes(s.generation)) s.generation = ageIndex.get(s.age)!.generations[0];
  if (isClanKey(raw.clan)) s.clan = raw.clan;
  if (isObj(raw.details)) (Object.keys(s.details) as (keyof Details)[]).forEach((k) => { s.details[k] = str((raw.details as Raw)[k]); });
  if (isObj(raw.attrs)) ATTRS.forEach((a) => { s.attrs[a.key] = int((raw.attrs as Raw)[a.key], 0, 4, 0); });
  if (raw.skillDist === "jack" || raw.skillDist === "balanced" || raw.skillDist === "specialist") s.skillDist = raw.skillDist;
  if (isObj(raw.skills)) SKILLS.forEach((k) => { s.skills[k.key] = int((raw.skills as Raw)[k.key], 0, 4, 0); });
  if (Array.isArray(raw.specialties)) {
    s.specialties = raw.specialties
      .filter((x): x is Raw => isObj(x) && isSkill(x.skill))
      .slice(0, 30)
      .map((x) => ({ id: str(x.id, 40) || newId(), skill: x.skill as Skill, name: str(x.name, 60) }));
  }
  if (Array.isArray(raw.clanDiscs)) s.clanDiscs = [0, 1].map((i) => (isDisciplineKey((raw.clanDiscs as unknown[])[i]) ? (raw.clanDiscs as DisciplineKey[])[i] : null)) as [DisciplineKey | null, DisciplineKey | null];
  if (isPredatorKey(raw.predator)) s.predator = raw.predator;
  s.predatorSpecialty = Number.isInteger(raw.predatorSpecialty) ? (raw.predatorSpecialty as number) : null;
  if (isDisciplineKey(raw.predatorDisc)) s.predatorDisc = raw.predatorDisc;
  s.predatorChoice = Number.isInteger(raw.predatorChoice) ? (raw.predatorChoice as number) : null;
  if (Array.isArray(raw.predatorSplits)) s.predatorSplits = raw.predatorSplits.filter((n): n is number => Number.isInteger(n) && n >= 0 && n <= 5).slice(0, 4);
  s.powers = strList(raw.powers, (k): k is string => typeof k === "string" && powerIndex.has(k), 60);
  s.rituals = strList(raw.rituals, (k): k is string => typeof k === "string" && ritualIndex.has(k));
  s.formulas = strList(raw.formulas, (k): k is string => typeof k === "string" && formulaIndex.has(k));
  if (Array.isArray(raw.advantages)) {
    s.advantages = raw.advantages
      .filter((x): x is Raw => isObj(x) && isAdvKey(x.key) && Number.isInteger(x.dots))
      .slice(0, 40)
      .map((x) => ({ id: str(x.id, 40) || newId(), key: x.key as string, dots: Math.max(1, Math.min(6, x.dots as number)), note: str(x.note, 120) }));
  }
  s.thinMerits = strList(raw.thinMerits, (k): k is string => typeof k === "string" && thinIndex.has(k), 3);
  s.thinFlaws = strList(raw.thinFlaws, (k): k is string => typeof k === "string" && thinIndex.has(k), 3);
  if (isDisciplineKey(raw.affinityDisc)) s.affinityDisc = raw.affinityDisc;
  if (Array.isArray(raw.convictions)) {
    const c = raw.convictions.filter(isObj).slice(0, 3).map((x) => ({ text: str(x.text, 300), touchstone: str(x.touchstone, 80), touchstoneDesc: str(x.touchstoneDesc, 300) }));
    if (c.length) s.convictions = c;
  }
  if (isObj(raw.xp)) {
    const x = raw.xp;
    const rec = <K extends string>(o: unknown, ok: (k: unknown) => k is K) => {
      const out: Partial<Record<K, number>> = {};
      if (isObj(o)) Object.entries(o).forEach(([k, v]) => { if (ok(k) && Number.isInteger(v) && (v as number) > 0) out[k] = Math.min(5, v as number); });
      return out;
    };
    s.xp = {
      attrs: rec(x.attrs, isAttr),
      skills: rec(x.skills, isSkill),
      disciplines: rec(x.disciplines, isDisciplineKey),
      bloodPotency: int(x.bloodPotency, 0, 4, 0),
      advantageDots: int(x.advantageDots, 0, 30, 0),
      bonus: int(x.bonus, 0, 999, 0),
    };
  }
  return s;
}
