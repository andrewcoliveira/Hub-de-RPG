// ══════════════════════════════════════════════════════════════════
//  SCP-CTHULHU — Estado da ficha
//  Salvo em localStorage["scp-cthulhu-ficha-v1"] e nos arquivos exportados.
// ══════════════════════════════════════════════════════════════════

import { CHARS, isChar, isDisruption, isEra, isFreeGroup, skillIndex, type Char, type DisruptionKey, type Era, type FreeGroup } from "./data/core";
import { DEFAULT_SECURITY, FORMULA_OPTIONS, isDept, isFunctionKey, isPersonnel, type DeptKey, type PersonnelKey } from "./data/foundation";
import { isAspectKey, ritualIndex } from "./data/aspects";
import { EVERYDAY_SLOTS, armorIndex, uniformIndex, weaponIndex } from "./data/gear";

/** Uma especialização livre: Ciência (Biologia), Língua (Latim)… */
export interface SpecInst {
  id: string;
  group: FreeGroup;
  name: string;
  /** Criada por uma vaga da Função: some quando a Função muda. */
  locked: boolean;
  /** Nomes permitidos pela vaga (ex.: Biologia ou Farmácia). */
  options?: string[];
  /** Nome definido pela vaga (ex.: Língua (Latim)). */
  fixed?: boolean;
}

/** Pontos ocupacionais e de interesse pessoal gastos numa perícia. */
export interface Alloc { occ: number; pers: number }
export interface AspectPick { key: string; note: string; choice: string }
export interface EduCheck { roll: number; d10: number }
export interface UniformPick { key: string | null; hidden: string }

export interface WeaponPick {
  id: string;
  /** Arma de referência do livro (null = arma personalizada). */
  ref: string | null;
  label: string;
  skill: string;
  damage: string;
  range: string;
  attacks: string;
  ammo: string;
  malf: string;
}

export interface CustomFunction { name: string; formula: string; creditMin: number; creditMax: number }

export interface History {
  desc: string;
  ideology: string;
  people: string;
  places: string;
  possessions: string;
  traits: string;
  injuries: string;
  phobias: string;
  encounters: string;
  amnesics: string;
}

export const HISTORY_FIELDS: { key: keyof History; label: string; ph: string }[] = [
  { key: "desc", label: "Descrição pessoal", ph: "Alta, cabelo grisalho preso, óculos de aro fino…" },
  { key: "ideology", label: "Ideologia / crenças", ph: "Acredita que a Fundação é um mal necessário." },
  { key: "people", label: "Pessoas significativas", ph: "A irmã, que não sabe onde ela trabalha." },
  { key: "places", label: "Locais importantes", ph: "A biblioteca da universidade onde foi recrutada." },
  { key: "possessions", label: "Bens preciosos", ph: "O relógio do pai, parado às 3h17." },
  { key: "traits", label: "Traços", ph: "Metódica, desconfiada, fuma quando está nervosa." },
  { key: "injuries", label: "Ferimentos e cicatrizes", ph: "" },
  { key: "phobias", label: "Fobias e manias", ph: "" },
  { key: "encounters", label: "Anomalias encontradas", ph: "" },
  { key: "amnesics", label: "Registros de amnésicos recebidos", ph: "" },
];

export type Method = "roll" | "points";

export interface ScpState {
  era: Era | null;
  name: string;
  player: string;
  sex: string;
  residence: string;
  birthplace: string;
  /** Agente substituto entra com metade dos Capítulos do anterior. */
  chapters: number;

  method: Method;
  /** Valores rolados ou comprados (0 = não definido), antes da idade. */
  chars: Record<Char, number>;
  luck: number;
  /** Segunda rolagem de Sorte (15 a 19 anos fica com a maior). */
  luck2: number;

  age: number | null;
  /** Pontos perdidos pela idade em cada característica (valores positivos). */
  ageLoss: Partial<Record<Char, number>>;
  eduChecks: EduCheck[];

  disruption: DisruptionKey;
  /** Características extras da Classe de Disrupção. */
  charExtra: Partial<Record<Char, number>>;

  dept: DeptKey | null;
  personnel: PersonnelKey;
  security: number;
  title: string;

  func: string | null;
  custom: CustomFunction;
  /** Perícia escolhida para cada vaga ocupacional da Função. */
  occPicks: (string | null)[];
  specs: SpecInst[];
  /** Perícias incomuns trazidas para a lista (Demolições, Lutar (Espada)…). */
  extraSkills: string[];
  alloc: Record<string, Alloc>;

  aspects: AspectPick[];
  rituals: string[];

  uniforms: [UniformPick, UniformPick];
  armor: string | null;
  weapons: WeaponPick[];
  everyday: string[];
  storage: string;
  history: History;
}

const zeroChars = (): Record<Char, number> => Object.fromEntries(CHARS.map((c) => [c.key, 0])) as Record<Char, number>;

export const blankHistory = (): History => ({
  desc: "", ideology: "", people: "", places: "", possessions: "", traits: "", injuries: "", phobias: "", encounters: "", amnesics: "",
});

export function blankState(): ScpState {
  return {
    era: null,
    name: "",
    player: "",
    sex: "",
    residence: "",
    birthplace: "",
    chapters: 0,
    method: "roll",
    chars: zeroChars(),
    luck: 0,
    luck2: 0,
    age: null,
    ageLoss: {},
    eduChecks: [],
    disruption: "dark",
    charExtra: {},
    dept: null,
    personnel: "C",
    security: DEFAULT_SECURITY,
    title: "",
    func: null,
    custom: { name: "", formula: FORMULA_OPTIONS[0].key, creditMin: 0, creditMax: 99 },
    occPicks: [],
    specs: [],
    extraSkills: [],
    alloc: {},
    aspects: [],
    rituals: [],
    uniforms: [{ key: null, hidden: "" }, { key: null, hidden: "" }],
    armor: null,
    weapons: [],
    everyday: Array.from({ length: EVERYDAY_SLOTS }, () => ""),
    storage: "",
    history: blankHistory(),
  };
}

let counter = 0;
export const newId = (): string => `${Date.now().toString(36)}${(counter++).toString(36)}${Math.random().toString(36).slice(2, 6)}`;

// ─── Limpeza de dados vindos do localStorage ou de um arquivo ─────

const str = (v: unknown, max = 400): string => (typeof v === "string" ? v.slice(0, max) : "");
const int = (v: unknown, min: number, max: number, fallback = min): number =>
  typeof v === "number" && Number.isFinite(v) ? Math.max(min, Math.min(max, Math.round(v))) : fallback;
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

function charMap(v: unknown, min: number, max: number): Partial<Record<Char, number>> {
  const out: Partial<Record<Char, number>> = {};
  for (const [k, n] of Object.entries(obj(v))) if (isChar(k)) { const x = int(n, min, max, 0); if (x) out[k] = x; }
  return out;
}

/** Chave de perícia válida: fixa da lista ou especialização livre existente. */
const validSkillKey = (k: unknown, specIds: Set<string>): k is string =>
  typeof k === "string" && (skillIndex.has(k) || specIds.has(k));

export const specKey = (sp: Pick<SpecInst, "group" | "id">): string => `${sp.group}#${sp.id}`;

export function sanitizeState(raw: unknown): ScpState {
  const b = blankState();
  const r = obj(raw);

  const chars = zeroChars();
  for (const [k, n] of Object.entries(obj(r.chars))) if (isChar(k)) chars[k] = int(n, 0, 99, 0);

  const specs: SpecInst[] = arr(r.specs).flatMap((x) => {
    const o = obj(x);
    if (!isFreeGroup(o.group) || typeof o.id !== "string" || !o.id) return [];
    const options = arr(o.options).filter((n): n is string => typeof n === "string").slice(0, 8);
    return [{ id: o.id.slice(0, 40), group: o.group, name: str(o.name, 40), locked: o.locked === true, ...(options.length ? { options } : {}), ...(o.fixed === true ? { fixed: true } : {}) }];
  });
  const specIds = new Set(specs.map(specKey));

  const alloc: Record<string, Alloc> = {};
  for (const [k, v] of Object.entries(obj(r.alloc))) {
    if (!validSkillKey(k, specIds)) continue;
    const a = obj(v), occ = int(a.occ, 0, 99, 0), pers = int(a.pers, 0, 99, 0);
    if (occ || pers) alloc[k] = { occ, pers };
  }

  const custom = obj(r.custom);
  const uniforms = arr(r.uniforms);
  const uni = (i: number): UniformPick => {
    const u = obj(uniforms[i]);
    return { key: typeof u.key === "string" && uniformIndex.has(u.key) ? u.key : null, hidden: str(u.hidden, 60) };
  };
  const history = obj(r.history);
  const everyday = arr(r.everyday).map((x) => str(x, 80)).slice(0, EVERYDAY_SLOTS);
  while (everyday.length < EVERYDAY_SLOTS) everyday.push("");

  return {
    era: isEra(r.era) ? r.era : null,
    name: str(r.name, 60),
    player: str(r.player, 60),
    sex: str(r.sex, 30),
    residence: str(r.residence, 80),
    birthplace: str(r.birthplace, 80),
    chapters: int(r.chapters, 0, 99, 0),
    method: r.method === "points" ? "points" : "roll",
    chars,
    luck: int(r.luck, 0, 99, 0),
    luck2: int(r.luck2, 0, 99, 0),
    age: r.age === null || r.age === undefined ? null : int(r.age, 15, 89, 25),
    ageLoss: charMap(r.ageLoss, 0, 80),
    eduChecks: arr(r.eduChecks).slice(0, 4).map((x) => { const o = obj(x); return { roll: int(o.roll, 0, 100, 0), d10: int(o.d10, 0, 10, 0) }; }),
    disruption: isDisruption(r.disruption) ? r.disruption : b.disruption,
    charExtra: charMap(r.charExtra, 0, 20),
    dept: isDept(r.dept) ? r.dept : null,
    personnel: isPersonnel(r.personnel) ? r.personnel : b.personnel,
    security: int(r.security, 0, 5, DEFAULT_SECURITY),
    title: str(r.title, 40),
    func: isFunctionKey(r.func) ? r.func : null,
    custom: {
      name: str(custom.name, 60),
      formula: FORMULA_OPTIONS.some((f) => f.key === custom.formula) ? (custom.formula as string) : b.custom.formula,
      creditMin: int(custom.creditMin, 0, 99, 0),
      creditMax: int(custom.creditMax, 0, 99, 99),
    },
    occPicks: arr(r.occPicks).slice(0, 12).map((k) => (validSkillKey(k, specIds) ? k : null)),
    specs,
    extraSkills: arr(r.extraSkills).filter((k): k is string => typeof k === "string" && skillIndex.has(k)),
    alloc,
    aspects: arr(r.aspects).flatMap((x) => {
      const o = obj(x);
      return isAspectKey(o.key) ? [{ key: o.key, note: str(o.note, 80), choice: str(o.choice, 60) }] : [];
    }).filter((a, i, all) => all.findIndex((y) => y.key === a.key) === i),
    rituals: arr(r.rituals).filter((k): k is string => typeof k === "string" && ritualIndex.has(k)).filter((k, i, all) => all.indexOf(k) === i),
    uniforms: [uni(0), uni(1)],
    armor: typeof r.armor === "string" && armorIndex.has(r.armor) ? r.armor : null,
    weapons: arr(r.weapons).slice(0, 12).flatMap((x) => {
      const o = obj(x);
      if (typeof o.id !== "string") return [];
      const ref = typeof o.ref === "string" && weaponIndex.has(o.ref) ? o.ref : null;
      return [{
        id: o.id.slice(0, 40), ref, label: str(o.label, 60), skill: typeof o.skill === "string" ? o.skill.slice(0, 60) : "lutar:briga",
        damage: str(o.damage, 40), range: str(o.range, 30), attacks: str(o.attacks, 20), ammo: str(o.ammo, 20), malf: str(o.malf, 10),
      }];
    }),
    everyday,
    storage: str(r.storage, 2000),
    history: Object.fromEntries(HISTORY_FIELDS.map((f) => [f.key, str(history[f.key], 1500)])) as unknown as History,
  };
}
