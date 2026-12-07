// ══════════════════════════════════════════════════════════════════
//  VAMPIRO: A MÁSCARA — Tipos de Predador (capítulo Characters)
//  Cada tipo dá uma especialização, um ponto de Disciplina e outras
//  Vantagens, Defeitos ou ajustes de Humanidade e Potência de Sangue.
// ══════════════════════════════════════════════════════════════════

import type { Skill } from "./core";
import type { DisciplineKey } from "./disciplines";
import type { ClanKey } from "./clans";

export interface Grant { adv: string; dots: number; note?: string }

export interface PredatorDef {
  key: string;
  label: string;
  en: string;
  desc: string;
  specialties: { skill: Skill; name: string }[];
  /** Disciplinas oferecidas; `tremereOnly` só para Tremere. */
  disciplines: { disc: DisciplineKey; tremereOnly?: boolean }[];
  humanity?: number;
  bloodPotency?: number;
  grants: Grant[];
  /** Escolha entre pacotes de Vantagens/Defeitos (ex.: Sanguessuga). */
  choice?: { label: string; options: Grant[][] };
  /** Pontos a dividir entre duas Vantagens/Defeitos (Osíris). */
  splits?: { label: string; total: number; a: Grant; b: Grant }[];
  forbiddenClans?: ClanKey[];
  maxBloodPotency?: number;
}

export const PREDATORS: PredatorDef[] = [
  { key: "alleycat", label: "Gato de Beco", en: "Alleycat",
    desc: "Você toma sangue à força ou por ameaça: espreita, domina e bebe de quem puder, quando puder.",
    specialties: [{ skill: "intimidacao", name: "Assaltos" }, { skill: "briga", name: "Agarrar" }],
    disciplines: [{ disc: "rapidez" }, { disc: "potencia" }],
    humanity: -1,
    grants: [{ adv: "contacts", dots: 3, note: "criminosos" }] },
  { key: "bagger", label: "Ensacador", en: "Bagger",
    desc: "Você rouba, compra ou consegue sangue frio — mercado negro, hospitais, bancos de sangue — em vez de caçar.",
    specialties: [{ skill: "furto", name: "Arrombamento" }, { skill: "manha", name: "Mercado negro" }],
    disciplines: [{ disc: "feiticaria", tremereOnly: true }, { disc: "ofuscacao" }],
    grants: [{ adv: "iron-gullet", dots: 3 }, { adv: "enemies", dots: 2, note: "alguém acha que você lhe deve" }],
    forbiddenClans: ["ventrue"] },
  { key: "blood-leech", label: "Sanguessuga", en: "Blood Leech",
    desc: "Você bebe de outros vampiros — caçando, coagindo ou cobrando em sangue. Algo quase sempre proibido.",
    specialties: [{ skill: "briga", name: "Membros" }, { skill: "furtividade", name: "Contra Membros" }],
    disciplines: [{ disc: "rapidez" }, { disc: "metamorfose" }],
    humanity: -1, bloodPotency: 1,
    grants: [{ adv: "prey-exclusion", dots: 2, note: "mortais (Defeito de Alimentação ••)" }],
    choice: { label: "Defeito", options: [[{ adv: "dark-secret", dots: 2, note: "Diablerista" }], [{ adv: "shunned", dots: 2 }]] } },
  { key: "cleaver", label: "Cutelo", en: "Cleaver",
    desc: "Você se alimenta às escondidas da sua (ou de outra) família e amigos mortais, mantendo os laços com eles.",
    specialties: [{ skill: "persuasao", name: "Manipulação psicológica" }, { skill: "labia", name: "Acobertamentos" }],
    disciplines: [{ disc: "dominacao" }, { disc: "animalismo" }],
    grants: [{ adv: "dark-secret", dots: 1, note: "Cutelo" }, { adv: "herd", dots: 2, note: "sua família" }] },
  { key: "consensualist", label: "Consensualista", en: "Consensualist",
    desc: "Você nunca se alimenta contra a vontade da vítima: doações, comunidade “vampírica” ou a verdade nua e crua.",
    specialties: [{ skill: "medicina", name: "Flebotomia" }, { skill: "persuasao", name: "Vítimas" }],
    disciplines: [{ disc: "auspicios" }, { disc: "fortitude" }],
    humanity: 1,
    grants: [{ adv: "dark-secret", dots: 1, note: "Viola a Máscara" }, { adv: "prey-exclusion", dots: 1, note: "quem não consente" }] },
  { key: "farmer", label: "Fazendeiro", en: "Farmer",
    desc: "Você só se alimenta de animais. A Fome te corrói, mas você nunca matou um ser humano (talvez só aquela vez).",
    specialties: [{ skill: "tratoComAnimais", name: "Animal específico" }, { skill: "sobrevivencia", name: "Caça" }],
    disciplines: [{ disc: "animalismo" }, { disc: "metamorfose" }],
    humanity: 1,
    grants: [{ adv: "vegan", dots: 2 }],
    forbiddenClans: ["ventrue"], maxBloodPotency: 2 },
  { key: "osiris", label: "Osíris", en: "Osiris",
    desc: "Você é uma celebridade ou líder de culto e se alimenta dos fãs ou fiéis, que o tratam como um deus.",
    specialties: [{ skill: "ocultismo", name: "Tradição específica" }, { skill: "performance", name: "Ramo do entretenimento" }],
    disciplines: [{ disc: "feiticaria", tremereOnly: true }, { disc: "presenca" }],
    grants: [],
    splits: [
      { label: "3 pontos entre Fama e Rebanho", total: 3, a: { adv: "fame", dots: 0 }, b: { adv: "herd", dots: 0 } },
      { label: "2 pontos entre Inimigos e Defeitos Míticos", total: 2, a: { adv: "enemies", dots: 0 }, b: { adv: "mythic-flaw", dots: 0 } },
    ] },
  { key: "sandman", label: "João Pestana", en: "Sandman",
    desc: "Você usa furtividade ou Disciplinas para se alimentar de quem dorme. Se não acordam, nem sabem que você existe.",
    specialties: [{ skill: "medicina", name: "Anestésicos" }, { skill: "furtividade", name: "Invasão" }],
    disciplines: [{ disc: "auspicios" }, { disc: "ofuscacao" }],
    grants: [{ adv: "resources", dots: 1 }] },
  { key: "scene-queen", label: "Rainha da Cena", en: "Scene Queen",
    desc: "Você domina uma subcultura ou grupo exclusivo, que o adora pelo seu status na cena.",
    specialties: [{ skill: "etiqueta", name: "Cena específica" }, { skill: "lideranca", name: "Cena específica" }, { skill: "manha", name: "Cena específica" }],
    disciplines: [{ disc: "dominacao" }, { disc: "potencia" }],
    grants: [{ adv: "fame", dots: 1 }, { adv: "contacts", dots: 1 }],
    choice: { label: "Defeito", options: [[{ adv: "disliked", dots: 1, note: "fora da sua subcultura" }], [{ adv: "prey-exclusion", dots: 1, note: "outra subcultura" }]] } },
  { key: "siren", label: "Sereia", en: "Siren",
    desc: "Você se alimenta durante (ou fingindo) o sexo, contando com sedução e Disciplinas para esconder sua natureza.",
    specialties: [{ skill: "persuasao", name: "Sedução" }, { skill: "labia", name: "Sedução" }],
    disciplines: [{ disc: "fortitude" }, { disc: "presenca" }],
    grants: [{ adv: "beautiful", dots: 2 }, { adv: "enemies", dots: 1, note: "um amante rejeitado ou parceiro ciumento" }] },
];

export const predatorIndex = new Map(PREDATORS.map((x) => [x.key, x]));
export const isPredatorKey = (k: unknown): k is string => typeof k === "string" && predatorIndex.has(k);
