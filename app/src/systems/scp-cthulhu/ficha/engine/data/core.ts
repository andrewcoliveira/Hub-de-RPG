// ══════════════════════════════════════════════════════════════════
//  SCP-CTHULHU — Dados básicos: eras, características, idade e perícias
//  Fonte: SCP-Cthulhu, Livro de Regras (cap. 1, 2 e Apêndice) e as fichas
//  de investigador de Call of Cthulhu 7ª edição (Moderna e 1920).
// ══════════════════════════════════════════════════════════════════

export type Era = "1920" | "moderna";

export interface EraDef {
  key: Era;
  label: string;
  tagline: string;
  tone: string;
  facts: [string, string][];
}

export const ERAS: EraDef[] = [
  {
    key: "1920",
    label: "Era 1920",
    tagline: "Fundação jovem, poucos Sites e muitos inimigos.",
    tone: "Pulp sombrio: expedições, mansões, Lei Seca, sociedades secretas.",
    facts: [
      ["Comunicação", "Telégrafo, telefone fixo, cartas e mensageiros."],
      ["Registros", "Máquina de escrever e arquivo físico: podem ser roubados ou queimados."],
      ["Força de campo", "Esquadrões de Recuperação com revólveres, espingardas e Thompsons."],
      ["Amnésicos", "Compostos rudimentares de ópio e hipnose."],
      ["Memética", "Ciência nascente: todo item memético é Instável."],
      ["Perícias", "Sem Usar Computadores e Eletrônica. Valores base da ficha de 1920."],
    ],
  },
  {
    key: "moderna",
    label: "Era Moderna",
    tagline: "Fundação global, com centenas de Sites e orçamento de nação.",
    tone: "Thriller corporativo e horror militar: brechas, burocracia, conspiração.",
    facts: [
      ["Comunicação", "Rádio criptografado, satélite e redes internas."],
      ["Registros", "Banco de dados com Níveis de Segurança e filtros meméticos."],
      ["Força de campo", "Forças-Tarefa Móveis com armas modernas e apoio aéreo."],
      ["Amnésicos", "Classes A a C padronizadas: spray, injeção ou água."],
      ["Memética", "Disciplina madura, inclusive antimemética."],
      ["Perícias", "Lista completa. Valores base da ficha Moderna."],
    ],
  },
];

export const eraDef = (e: Era): EraDef => ERAS.find((x) => x.key === e)!;
export const isEra = (v: unknown): v is Era => v === "1920" || v === "moderna";

// ─── Características ──────────────────────────────────────────────

export type Char = "for" | "con" | "tam" | "des" | "apa" | "int" | "pod" | "edu";
export type RollKind = "3d6" | "2d6+6";

export interface CharDef {
  key: Char;
  abbr: string;
  label: string;
  roll: RollKind;
  use: string;
}

export const CHARS: CharDef[] = [
  { key: "for", abbr: "FOR", label: "Força", roll: "3d6", use: "Força bruta, carga, dano corpo a corpo." },
  { key: "con", abbr: "CON", label: "Constituição", roll: "3d6", use: "Saúde, resistência a venenos e agentes químicos." },
  { key: "tam", abbr: "TAM", label: "Tamanho", roll: "2d6+6", use: "Massa corporal." },
  { key: "des", abbr: "DES", label: "Destreza", roll: "3d6", use: "Agilidade, ordem no combate." },
  { key: "apa", abbr: "APA", label: "Aparência", roll: "3d6", use: "Presença física e social." },
  { key: "int", abbr: "INT", label: "Inteligência", roll: "2d6+6", use: "Raciocínio; teste de Ideia. Base contra antimemes." },
  { key: "pod", abbr: "POD", label: "Poder", roll: "3d6", use: "Força de vontade; base da Sanidade e dos Pontos de Magia." },
  { key: "edu", abbr: "EDU", label: "Educação", roll: "2d6+6", use: "Conhecimento formal; teste de Saber." },
];

export const charDef = (c: Char): CharDef => CHARS.find((x) => x.key === c)!;
export const isChar = (v: unknown): v is Char => CHARS.some((c) => c.key === v);

export const ROLL_LABEL: Record<RollKind, string> = { "3d6": "3D6 × 5", "2d6+6": "(2D6+6) × 5" };
/** Faixa possível de cada rolagem (já multiplicada por 5). */
export const ROLL_RANGE: Record<RollKind, [number, number]> = { "3d6": [15, 90], "2d6+6": [40, 90] };

/** Alternativa sem rolagem: 460 pontos entre as oito características. */
export const POINT_BUY = { total: 460, min: 15, max: 90 };
export const CHAR_CAP = 99;

// ─── Idade (tabela do Livro do Guardião, resumida no cap. 2) ──────

export interface AgeBracket {
  min: number;
  max: number;
  label: string;
  /** Testes de evolução de EDU. */
  eduChecks: number;
  /** Pontos a perder, distribuídos entre `lossFrom`. */
  loss: number;
  lossFrom: Char[];
  appLoss: number;
  eduLoss: number;
  mov: number;
  luckTwice: boolean;
}

export const AGE_BRACKETS: AgeBracket[] = [
  { min: 15, max: 19, label: "15 a 19 anos", eduChecks: 0, loss: 5, lossFrom: ["for", "tam"], appLoss: 0, eduLoss: 5, mov: 0, luckTwice: true },
  { min: 20, max: 39, label: "20 a 39 anos", eduChecks: 1, loss: 0, lossFrom: [], appLoss: 0, eduLoss: 0, mov: 0, luckTwice: false },
  { min: 40, max: 49, label: "40 a 49 anos", eduChecks: 2, loss: 5, lossFrom: ["for", "con", "des"], appLoss: 5, eduLoss: 0, mov: 1, luckTwice: false },
  { min: 50, max: 59, label: "50 a 59 anos", eduChecks: 3, loss: 10, lossFrom: ["for", "con", "des"], appLoss: 10, eduLoss: 0, mov: 2, luckTwice: false },
  { min: 60, max: 69, label: "60 a 69 anos", eduChecks: 4, loss: 20, lossFrom: ["for", "con", "des"], appLoss: 15, eduLoss: 0, mov: 3, luckTwice: false },
  { min: 70, max: 79, label: "70 a 79 anos", eduChecks: 4, loss: 40, lossFrom: ["for", "con", "des"], appLoss: 20, eduLoss: 0, mov: 4, luckTwice: false },
  { min: 80, max: 89, label: "80 a 89 anos", eduChecks: 4, loss: 80, lossFrom: ["for", "con", "des"], appLoss: 25, eduLoss: 0, mov: 5, luckTwice: false },
];

export const AGE_MIN = 15;
export const AGE_MAX = 89;
export const ageBracket = (age: number | null): AgeBracket | null =>
  age === null ? null : AGE_BRACKETS.find((b) => age >= b.min && age <= b.max) ?? null;

// ─── Bônus de Dano e Corpo (FOR + TAM) ────────────────────────────

export const BUILD_TABLE: { max: number; db: string; build: number }[] = [
  { max: 64, db: "−2", build: -2 },
  { max: 84, db: "−1", build: -1 },
  { max: 124, db: "0", build: 0 },
  { max: 164, db: "+1D4", build: 1 },
  { max: 204, db: "+1D6", build: 2 },
  { max: 284, db: "+2D6", build: 3 },
  { max: 999, db: "+3D6", build: 4 },
];

// ─── Perícias ─────────────────────────────────────────────────────

export interface SkillDef {
  key: string;
  label: string;
  /** Valor base; "des" = DES ÷ 2 (Esquivar), "edu" = EDU (Língua Nativa). */
  base: number | "des" | "edu";
  /** Valor base diferente na ficha de 1920. */
  base1920?: number;
  /** Só existe nesta era. */
  era?: Era;
  /** Fora da ficha impressa: aparece quando o agente a usa. Uma era = só nela. */
  uncommon?: true | Era;
  social?: boolean;
  /** Especialização de Armas de Fogo ou de Lutar. */
  kind?: "armas" | "lutar";
  /** Conhecimento Anômalo, Nível de Crédito e Taumaturgia têm regras próprias. */
  special?: "anomalo" | "credito" | "taumaturgia";
  /** Perícia acrescentada pelo SCP-Cthulhu. */
  scp?: boolean;
  desc?: string;
}

export const SKILLS: SkillDef[] = [
  { key: "anomalistica", label: "Anomalística", base: 1, scp: true, desc: "Classes de objeto, protocolos de contenção, histórico de incidentes e Grupos de Interesse. Não reduz a SAN máxima." },
  { key: "antropologia", label: "Antropologia", base: 1 },
  { key: "armas:pistolas", label: "Armas de Fogo (Pistolas)", base: 20, kind: "armas" },
  { key: "armas:rifles", label: "Armas de Fogo (Rifles/Espingardas)", base: 20, base1920: 25, kind: "armas" },
  { key: "armas:submetralhadora", label: "Armas de Fogo (Submetralhadora)", base: 15, kind: "armas", uncommon: true },
  { key: "armas:metralhadora", label: "Armas de Fogo (Metralhadora)", base: 10, kind: "armas", uncommon: true },
  { key: "armas:arco", label: "Armas de Fogo (Arco)", base: 15, kind: "armas", uncommon: true },
  { key: "armas:pesadas", label: "Armas de Fogo (Armas Pesadas)", base: 10, kind: "armas", uncommon: true },
  { key: "armas:lanca-chamas", label: "Armas de Fogo (Lança-chamas)", base: 10, kind: "armas", uncommon: true },
  { key: "arqueologia", label: "Arqueologia", base: 1 },
  { key: "arremessar", label: "Arremessar", base: 20 },
  { key: "avaliacao", label: "Avaliação", base: 5 },
  { key: "cavalgar", label: "Cavalgar", base: 5, uncommon: "moderna" },
  { key: "charme", label: "Charme", base: 15, social: true },
  { key: "chaveiro", label: "Chaveiro", base: 1 },
  { key: "conhecimento", label: "Conhecimento Anômalo", base: 0, special: "anomalo", scp: true, desc: "Substitui Mythos de Cthulhu. Não recebe pontos na criação e reduz a SAN máxima." },
  { key: "eletricos", label: "Consertos Elétricos", base: 10 },
  { key: "mecanicos", label: "Consertos Mecânicos", base: 10 },
  { key: "contabilidade", label: "Contabilidade", base: 5 },
  { key: "demolicoes", label: "Demolições", base: 1, uncommon: true },
  { key: "direito", label: "Direito", base: 5 },
  { key: "dirigir", label: "Dirigir Automóveis", base: 20 },
  { key: "disfarce", label: "Disfarce", base: 5 },
  { key: "eletronica", label: "Eletrônica", base: 1, era: "moderna" },
  { key: "encontrar", label: "Encontrar", base: 25 },
  { key: "escalar", label: "Escalar", base: 20 },
  { key: "escutar", label: "Escutar", base: 20 },
  { key: "esquivar", label: "Esquivar", base: "des" },
  { key: "furtividade", label: "Furtividade", base: 20 },
  { key: "historia", label: "História", base: 20, base1920: 5 },
  { key: "intimidacao", label: "Intimidação", base: 15, social: true },
  { key: "labia", label: "Lábia", base: 5, social: true },
  { key: "lingua-nativa", label: "Língua (Nativa)", base: "edu" },
  { key: "lutar:briga", label: "Lutar (Briga)", base: 25, kind: "lutar" },
  { key: "lutar:chicote", label: "Lutar (Chicote)", base: 5, kind: "lutar", uncommon: true },
  { key: "lutar:espada", label: "Lutar (Espada)", base: 20, kind: "lutar", uncommon: true },
  { key: "lutar:garrote", label: "Lutar (Garrote)", base: 15, kind: "lutar", uncommon: true },
  { key: "lutar:lanca", label: "Lutar (Lança)", base: 20, kind: "lutar", uncommon: true },
  { key: "lutar:machado", label: "Lutar (Machado)", base: 15, kind: "lutar", uncommon: true },
  { key: "lutar:mangual", label: "Lutar (Mangual)", base: 10, kind: "lutar", uncommon: true },
  { key: "lutar:motosserra", label: "Lutar (Motosserra)", base: 10, kind: "lutar", uncommon: true },
  { key: "medicina", label: "Medicina", base: 1 },
  { key: "memetica", label: "Memética", base: 1, scp: true, desc: "Projetar, identificar e neutralizar memes, infoperigos, cognitoperigos e antimemes." },
  { key: "mundo-natural", label: "Mundo Natural", base: 10 },
  { key: "natacao", label: "Natação", base: 10, base1920: 20 },
  { key: "navegacao", label: "Navegação", base: 10 },
  { key: "credito", label: "Nível de Crédito", base: 0, special: "credito", desc: "Patrimônio pessoal fora da Fundação." },
  { key: "ocultismo", label: "Ocultismo", base: 5, desc: "Folclore, sociedades secretas e falsos rituais." },
  { key: "maquinario", label: "Operar Maquinário Pesado", base: 1 },
  { key: "persuasao", label: "Persuasão", base: 10, social: true },
  { key: "prestidigitacao", label: "Prestidigitação", base: 10 },
  { key: "primeiros-socorros", label: "Primeiros Socorros", base: 30 },
  { key: "psicanalise", label: "Psicanálise", base: 1 },
  { key: "psicologia", label: "Psicologia", base: 1, base1920: 10 },
  { key: "rastrear", label: "Rastrear", base: 10 },
  { key: "saltar", label: "Saltar", base: 20 },
  { key: "taumaturgia", label: "Taumaturgia", base: 0, special: "taumaturgia", scp: true, desc: "Rituais e magia. Só com um Aspecto de Poder ou com um professor." },
  { key: "bibliotecas", label: "Usar Bibliotecas", base: 20 },
  { key: "computadores", label: "Usar Computadores", base: 5, era: "moderna" },
];

export const skillIndex = new Map(SKILLS.map((k) => [k.key, k]));

/** Perícias com especialização livre (Ciência (Biologia), Língua (Latim)…). */
export type FreeGroup = "arte" | "ciencia" | "lingua" | "pilotar" | "sobrevivencia";

export interface FreeGroupDef {
  key: FreeGroup;
  label: string;
  base: number;
  /** Onde o nome entra: "Ciência (Biologia)". */
  placeholder: string;
  suggestions: string[];
}

export const FREE_GROUPS: FreeGroupDef[] = [
  { key: "arte", label: "Arte e Ofício", base: 5, placeholder: "Fotografia", suggestions: ["Atuação", "Design", "Falsificação", "Fotografia", "Literatura", "Pintura", "Música", "Carpintaria", "Culinária"] },
  { key: "ciencia", label: "Ciência", base: 1, placeholder: "Biologia", suggestions: ["Astronomia", "Biologia", "Botânica", "Criptografia", "Engenharia", "Farmácia", "Física", "Forense", "Geologia", "Matemática", "Meteorologia", "Psiquiatria", "Química", "Zoologia"] },
  { key: "lingua", label: "Língua", base: 1, placeholder: "Latim", suggestions: ["Alemão", "Árabe", "Chinês", "Espanhol", "Francês", "Grego", "Hebraico", "Inglês", "Italiano", "Japonês", "Latim", "Russo", "Sânscrito"] },
  { key: "pilotar", label: "Pilotar", base: 1, placeholder: "Aeronave", suggestions: ["Aeronave", "Barco", "Dirigível", "Helicóptero"] },
  { key: "sobrevivencia", label: "Sobrevivência", base: 10, placeholder: "Floresta", suggestions: ["Ártico", "Deserto", "Floresta", "Mar", "Montanha", "Selva", "Urbana"] },
];

export const groupIndex = new Map(FREE_GROUPS.map((g) => [g.key, g]));
export const isFreeGroup = (v: unknown): v is FreeGroup => FREE_GROUPS.some((g) => g.key === v);

/** Nenhuma perícia começa acima de 90%. */
export const SKILL_CAP = 90;

// ─── Classe de Disrupção ──────────────────────────────────────────

export type DisruptionKey = "dark" | "vlam" | "keneq" | "ekhi" | "amida";

export interface DisruptionDef {
  key: DisruptionKey;
  label: string;
  aspects: number;
  /** Máximo de Aspectos de Poder. */
  powers: number;
  skills: number;
  chars: number;
  aspectNote: string;
  bonus: string;
}

export const DISRUPTIONS: DisruptionDef[] = [
  { key: "dark", label: "Dark", aspects: 1, powers: 0, skills: 0, chars: 0, aspectNote: "1 Aspecto (Talento ou História)", bonus: "3 marcas de evolução livres; +1 Aspecto a cada 3 Capítulos." },
  { key: "vlam", label: "Vlam", aspects: 2, powers: 0, skills: 40, chars: 0, aspectNote: "2 Aspectos (sem Poder)", bonus: "2 marcas livres; +1 Aspecto a cada 4 Capítulos." },
  { key: "keneq", label: "Keneq", aspects: 2, powers: 1, skills: 80, chars: 5, aspectNote: "2 Aspectos (até 1 de Poder)", bonus: "1 marca livre; +1 Aspecto a cada 5 Capítulos." },
  { key: "ekhi", label: "Ekhi", aspects: 3, powers: 1, skills: 120, chars: 10, aspectNote: "3 Aspectos (até 1 de Poder)", bonus: "1 marca livre." },
  { key: "amida", label: "Amida", aspects: 4, powers: 2, skills: 160, chars: 20, aspectNote: "4 Aspectos (até 2 de Poder)", bonus: "Nenhum. Não faz fase de evolução; apenas recupera Sorte." },
];

export const disruptionDef = (k: DisruptionKey): DisruptionDef => DISRUPTIONS.find((d) => d.key === k)!;
export const isDisruption = (v: unknown): v is DisruptionKey => DISRUPTIONS.some((d) => d.key === v);
/** Características extras são distribuídas de 5 em 5. */
export const CHAR_EXTRA_STEP = 5;
