// ══════════════════════════════════════════════════════════════════
//  SCP-CTHULHU — Posição na Fundação (passo 6) e Funções (passo 7)
// ══════════════════════════════════════════════════════════════════

import type { Char, Era, FreeGroup } from "./core";

// ─── Departamentos ────────────────────────────────────────────────

export type DeptKey = "SCI" | "MED" | "MIL" | "MTF" | "INT" | "MNT" | "FIN" | "HR" | "AST";

export interface DeptDef {
  key: DeptKey;
  label: string;
  /** Nome na Era 1920, quando diferente. */
  label1920?: string;
  approval?: boolean;
}

export const DEPTS: DeptDef[] = [
  { key: "SCI", label: "Ciência e pesquisa" },
  { key: "MED", label: "Medicina e psicologia" },
  { key: "MIL", label: "Segurança de Site" },
  { key: "MTF", label: "Forças-Tarefa Móveis", label1920: "Esquadrões de Recuperação" },
  { key: "INT", label: "Inteligência e agentes de campo" },
  { key: "MNT", label: "Manutenção, engenharia e contenção física" },
  { key: "FIN", label: "Logística e finanças" },
  { key: "HR", label: "Recursos Humanos, Ética e relações externas" },
  { key: "AST", label: "Pessoal anômalo", approval: true },
];

export const deptDef = (k: DeptKey): DeptDef => DEPTS.find((d) => d.key === k)!;
export const isDept = (v: unknown): v is DeptKey => DEPTS.some((d) => d.key === v);
export const deptLabel = (k: DeptKey, era: Era | null): string => {
  const d = deptDef(k);
  return era === "1920" && d.label1920 ? d.label1920 : d.label;
};

// ─── Classe de Pessoal e Nível de Segurança ───────────────────────

export type PersonnelKey = "A" | "B" | "C" | "D" | "E";

export const PERSONNEL: { key: PersonnelKey; desc: string; use: string }[] = [
  { key: "A", desc: "Essencial à estratégia. Nunca exposto a anomalias.", use: "Somente PdMs." },
  { key: "B", desc: "Essencial ao Site. Exposição apenas a anomalias verificadas.", use: "PdMs ou campanhas de comando." },
  { key: "C", desc: "Pessoal com acesso direto a anomalias não hostis ou em campo.", use: "Padrão dos agentes." },
  { key: "D", desc: "Pessoal descartável, usado em testes.", use: "Campanha especial de sobrevivência." },
  { key: "E", desc: "Exposto a uma anomalia; em quarentena até avaliação.", use: "Estado temporário que qualquer agente pode receber." },
];

export const isPersonnel = (v: unknown): v is PersonnelKey => PERSONNEL.some((p) => p.key === v);

export const SECURITY_LEVELS: { level: number; label: string; access: string }[] = [
  { level: 0, label: "Uso Oficial", access: "Pessoal sem contato com anomalias." },
  { level: 1, label: "Confidencial", access: "Pessoal de apoio." },
  { level: 2, label: "Restrito", access: "Pesquisadores e agentes com SCPs designados." },
  { level: 3, label: "Secreto", access: "Pesquisadores sêniores, comandantes de campo." },
  { level: 4, label: "Ultrassecreto", access: "Diretores de Site e de Departamento." },
  { level: 5, label: "Thaumiel", access: "Conselho O5 e poucos indivíduos." },
];

export const DEFAULT_SECURITY = 2;

export const TITLE_EXAMPLES = ["Médico Cínico", "Atiradora", "Ex-Policial", "Arquivista Insone", "Recruta Nervoso", "Velha Guarda", "Memeticista Cega", "Caçador de Relíquias"];

// ─── Favores ──────────────────────────────────────────────────────

export type FavorKey = "SCP" | "AST" | "FIN" | "HR" | "INT" | "MNT" | "MED" | "MIL" | "SCI" | "MTF" | "DIR";
export const FAVOR_KEYS: FavorKey[] = ["SCP", "AST", "FIN", "HR", "INT", "MNT", "MED", "MIL", "SCI", "MTF", "DIR"];
export const FAVOR_MAX = 7;

// ─── Grupos de Interesse ──────────────────────────────────────────

export const GOIS: { name: string; era: "1920" | "moderna" | "ambas"; stance: string }[] = [
  { name: "Coalizão Oculta Global (GOC)", era: "moderna", stance: "Rival, às vezes aliada. Destrói anomalias." },
  { name: "Insurgência do Caos", era: "moderna", stance: "Hostil. Ex-agentes que usam anomalias." },
  { name: "Mão da Serpente", era: "ambas", stance: "Hostil à Fundação, não à humanidade." },
  { name: "Igreja do Deus Quebrado", era: "ambas", stance: "Hostil. Culto mecanicista." },
  { name: "Cultos Sárkicos", era: "ambas", stance: "Hostil. Culto da carne." },
  { name: "Marshall, Carter & Dark Ltd.", era: "ambas", stance: "Neutra. Comércio de luxo anômalo." },
  { name: "Dr. Wondertainment", era: "ambas", stance: "Neutra. Brinquedos anômalos." },
  { name: "Circo do Desconforto de Herman Fuller", era: "1920", stance: "Hostil. Circo itinerante." },
  { name: "Espírito de Chicago", era: "1920", stance: "Hostil. Máfia anômala." },
  { name: "Departamento de Anormalidades", era: "1920", stance: "Rival. Órgão britânico." },
  { name: "Unidade de Incidentes Incomuns (UIU)", era: "moderna", stance: "Rival fraca. Braço do FBI." },
  { name: "Are We Cool Yet?", era: "moderna", stance: "Neutra. Coletivo de arte anômala." },
  { name: "Filhos do Rei Escarlate", era: "ambas", stance: "Hostil. Culto apocalíptico." },
];

// ─── Funções (ocupações) ──────────────────────────────────────────

/** Pontos ocupacionais: EDU × `edu` + (a maior entre `best`) × 2. */
export interface Formula {
  edu: 2 | 4;
  best?: Char[];
}

/**
 * Uma vaga de perícia ocupacional.
 * - skill: perícia fixa;
 * - spec: especialização livre (Ciência, Língua…), com nome fixo, opções ou livre;
 * - pick: uma perícia à escolha numa lista (Armas de Fogo, Lutar, social, qualquer).
 */
export type Slot =
  | { t: "skill"; key: string }
  | { t: "spec"; group: FreeGroup; name?: string; options?: string[] }
  | { t: "pick"; label: string; from: "armas" | "lutar" | "social" | "any" | string[]; exclude?: string[] };

export interface FunctionDef {
  key: string;
  label: string;
  dept: DeptKey | null;
  formula: Formula;
  credit: [number, number];
  era?: Era;
  slots: Slot[];
  note?: string;
}

const sk = (key: string): Slot => ({ t: "skill", key });
const ANY: Slot = { t: "pick", label: "uma à escolha", from: "any" };
const SOCIAL: Slot = { t: "pick", label: "uma social", from: "social" };

export const FUNCTIONS: FunctionDef[] = [
  {
    key: "pesquisador", label: "Pesquisador", dept: "SCI", formula: { edu: 4 }, credit: [20, 50],
    slots: [sk("anomalistica"), { t: "spec", group: "ciencia" }, { t: "spec", group: "ciencia" }, sk("bibliotecas"), { t: "spec", group: "lingua" }, sk("psicologia"), sk("encontrar"), ANY],
  },
  {
    key: "medico", label: "Médico da Fundação", dept: "MED", formula: { edu: 4 }, credit: [30, 60],
    slots: [sk("medicina"), sk("primeiros-socorros"), { t: "spec", group: "ciencia", options: ["Biologia", "Farmácia"] }, sk("psicologia"), { t: "spec", group: "lingua", name: "Latim" }, sk("anomalistica"), ANY, ANY],
  },
  {
    key: "psicologo", label: "Psicólogo de Avaliação", dept: "MED", formula: { edu: 4 }, credit: [30, 50],
    slots: [sk("psicanalise"), sk("psicologia"), sk("persuasao"), sk("escutar"), { t: "spec", group: "ciencia", name: "Psiquiatria" }, sk("memetica"), SOCIAL, ANY],
  },
  {
    key: "agente-campo", label: "Agente de Campo", dept: "INT", formula: { edu: 2, best: ["des", "apa"] }, credit: [15, 40],
    slots: [sk("disfarce"), SOCIAL, sk("encontrar"), sk("escutar"), sk("furtividade"), { t: "pick", label: "Armas de Fogo", from: "armas" }, sk("dirigir"), sk("psicologia")],
  },
  {
    key: "infiltrado", label: "Agente Infiltrado", dept: "INT", formula: { edu: 2, best: ["apa"] }, credit: [20, 50],
    slots: [sk("direito"), sk("labia"), sk("persuasao"), sk("psicologia"), sk("bibliotecas"), sk("disfarce"), sk("encontrar"), { t: "spec", group: "arte", name: "Fotografia" }],
  },
  {
    key: "oficial", label: "Oficial de Segurança", dept: "MIL", formula: { edu: 2, best: ["des", "for"] }, credit: [10, 30],
    slots: [sk("lutar:briga"), { t: "pick", label: "Armas de Fogo", from: "armas" }, { t: "pick", label: "Armas de Fogo (outra)", from: "armas" }, sk("esquivar"), sk("encontrar"), sk("escutar"), sk("intimidacao"), sk("primeiros-socorros")],
  },
  {
    key: "operador", label: "Operador de Força-Tarefa", dept: "MTF", formula: { edu: 2, best: ["des", "for"] }, credit: [15, 35],
    slots: [sk("armas:rifles"), { t: "pick", label: "Armas de Fogo (outra)", from: "armas", exclude: ["armas:rifles"] }, { t: "pick", label: "Lutar", from: "lutar" }, sk("esquivar"), sk("furtividade"), { t: "spec", group: "sobrevivencia" }, sk("primeiros-socorros"), { t: "pick", label: "Demolições ou Rastrear", from: ["demolicoes", "rastrear"] }],
  },
  {
    key: "contencao", label: "Especialista em Contenção", dept: "MNT", formula: { edu: 2, best: ["for", "des"] }, credit: [15, 35],
    slots: [sk("mecanicos"), sk("eletricos"), sk("maquinario"), sk("anomalistica"), sk("escalar"), sk("encontrar"), { t: "spec", group: "ciencia", name: "Engenharia" }, sk("chaveiro")],
  },
  {
    key: "memeticista", label: "Memeticista", dept: "SCI", formula: { edu: 4 }, credit: [25, 50],
    slots: [sk("memetica"), sk("psicologia"), { t: "spec", group: "arte", name: "Design" }, { t: "spec", group: "ciencia", name: "Matemática" }, sk("anomalistica"), { t: "pick", label: "Usar Bibliotecas ou Computadores", from: ["bibliotecas", "computadores"] }, sk("persuasao"), ANY],
  },
  {
    key: "antimemetico", label: "Pesquisador Antimemético", dept: "SCI", formula: { edu: 2, best: ["pod"] }, credit: [20, 45],
    slots: [sk("memetica"), sk("psicologia"), sk("encontrar"), sk("bibliotecas"), sk("anomalistica"), { t: "spec", group: "ciencia" }, sk("labia"), ANY],
  },
  {
    key: "arquivista", label: "Arquivista", dept: "FIN", formula: { edu: 4 }, credit: [15, 40],
    slots: [sk("bibliotecas"), sk("historia"), sk("ocultismo"), { t: "spec", group: "lingua" }, sk("avaliacao"), sk("contabilidade"), sk("anomalistica"), sk("encontrar")],
  },
  {
    key: "taumaturgico", label: "Especialista Taumatúrgico", dept: "AST", formula: { edu: 2, best: ["pod"] }, credit: [10, 40],
    slots: [sk("taumaturgia"), sk("ocultismo"), sk("anomalistica"), sk("historia"), { t: "spec", group: "lingua" }, sk("antropologia"), sk("arqueologia"), ANY],
    note: "A Função conta como o professor que permite pôr pontos em Taumaturgia.",
  },
  {
    key: "analista", label: "Analista de Sistemas", dept: "SCI", formula: { edu: 4 }, credit: [25, 50], era: "moderna",
    slots: [sk("computadores"), sk("eletronica"), sk("eletricos"), { t: "spec", group: "ciencia", name: "Matemática" }, sk("memetica"), sk("encontrar"), sk("bibliotecas"), ANY],
  },
  {
    key: "diplomata", label: "Ligação Diplomática", dept: "HR", formula: { edu: 2, best: ["apa"] }, credit: [30, 60],
    slots: [sk("charme"), sk("persuasao"), sk("labia"), { t: "spec", group: "lingua" }, { t: "spec", group: "lingua" }, sk("psicologia"), sk("historia"), sk("direito")],
  },
  {
    key: "classe-d", label: "Pessoal Classe-D", dept: null, formula: { edu: 2, best: ["for", "des"] }, credit: [0, 5],
    slots: [sk("lutar:briga"), sk("furtividade"), sk("labia"), sk("intimidacao"), sk("esquivar"), sk("prestidigitacao"), sk("escutar"), sk("chaveiro")],
    note: "Começa com Classe de Pessoal D e Nível de Segurança 0.",
  },
];

/** Ocupação do Livro do Guardião usada como vida anterior. */
export const CUSTOM_FUNCTION = "outra";
export const CUSTOM_SLOTS = 8;

export const FORMULA_OPTIONS: { key: string; label: string; formula: Formula }[] = [
  { key: "edu4", label: "EDU × 4", formula: { edu: 4 } },
  { key: "edu2-for", label: "EDU × 2 + FOR × 2", formula: { edu: 2, best: ["for"] } },
  { key: "edu2-des", label: "EDU × 2 + DES × 2", formula: { edu: 2, best: ["des"] } },
  { key: "edu2-apa", label: "EDU × 2 + APA × 2", formula: { edu: 2, best: ["apa"] } },
  { key: "edu2-pod", label: "EDU × 2 + POD × 2", formula: { edu: 2, best: ["pod"] } },
  { key: "edu2-for-des", label: "EDU × 2 + (FOR ou DES) × 2", formula: { edu: 2, best: ["for", "des"] } },
  { key: "edu2-des-apa", label: "EDU × 2 + (DES ou APA) × 2", formula: { edu: 2, best: ["des", "apa"] } },
];

export const formulaOption = (k: string) => FORMULA_OPTIONS.find((f) => f.key === k) ?? FORMULA_OPTIONS[0];

export const functionDef = (k: string | null): FunctionDef | null => FUNCTIONS.find((f) => f.key === k) ?? null;
export const isFunctionKey = (v: unknown): v is string => v === CUSTOM_FUNCTION || FUNCTIONS.some((f) => f.key === v);
