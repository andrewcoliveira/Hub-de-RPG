// ══════════════════════════════════════════════════════════════════
//  VAMPIRO: A MÁSCARA (5ª ed.) — Atributos, Perícias, clãs, idade,
//  Potência de Sangue e custos de experiência (capítulo Characters).
//  Nomes em português, com o termo original do livro em inglês (`en`).
// ══════════════════════════════════════════════════════════════════

export type Category = "fisico" | "social" | "mental";
export const CATEGORY_LABEL: Record<Category, string> = { fisico: "Físicos", social: "Sociais", mental: "Mentais" };

export type Attr =
  | "forca" | "destreza" | "vigor"
  | "carisma" | "manipulacao" | "autocontrole"
  | "inteligencia" | "raciocinio" | "determinacao";

export const ATTRS: { key: Attr; label: string; en: string; cat: Category; desc: string }[] = [
  { key: "forca", label: "Força", en: "Strength", cat: "fisico", desc: "Exercer força com os músculos." },
  { key: "destreza", label: "Destreza", en: "Dexterity", cat: "fisico", desc: "Agilidade, graça e coordenação." },
  { key: "vigor", label: "Vigor", en: "Stamina", cat: "fisico", desc: "Resistência e fôlego. Vitalidade = Vigor + 3." },
  { key: "carisma", label: "Carisma", en: "Charisma", cat: "social", desc: "Charme, magnetismo e força de personalidade." },
  { key: "manipulacao", label: "Manipulação", en: "Manipulation", cat: "social", desc: "Fazer os outros quererem o que você quer." },
  { key: "autocontrole", label: "Autocontrole", en: "Composure", cat: "social", desc: "Sangue-frio e cabeça no lugar. Soma na Força de Vontade." },
  { key: "inteligencia", label: "Inteligência", en: "Intelligence", cat: "mental", desc: "Memória, raciocínio lógico e intelecto." },
  { key: "raciocinio", label: "Raciocínio", en: "Wits", cat: "mental", desc: "Esperteza, intuição e decisões rápidas." },
  { key: "determinacao", label: "Determinação", en: "Resolve", cat: "mental", desc: "Foco, concentração e atenção. Soma na Força de Vontade." },
];
export const isAttr = (k: unknown): k is Attr => ATTRS.some((a) => a.key === k);
export const attrLabel = (k: Attr) => ATTRS.find((a) => a.key === k)!.label;

/** Distribuição de Atributos: um em 4, três em 3, quatro em 2, um em 1. */
export const ATTR_DISTRIBUTION: Record<number, number> = { 4: 1, 3: 3, 2: 4, 1: 1 };

export type Skill =
  | "atletismo" | "briga" | "oficios" | "conducao" | "armasDeFogo" | "furto" | "armasBrancas" | "furtividade" | "sobrevivencia"
  | "tratoComAnimais" | "etiqueta" | "intuicao" | "intimidacao" | "lideranca" | "performance" | "persuasao" | "manha" | "labia"
  | "academicos" | "percepcao" | "financas" | "investigacao" | "medicina" | "ocultismo" | "politica" | "ciencias" | "tecnologia";

export interface SkillDef { key: Skill; label: string; en: string; cat: Category; desc: string; /** Ganha especialização grátis ao ter o 1º ponto. */ autoSpecialty?: boolean }

export const SKILLS: SkillDef[] = [
  { key: "atletismo", label: "Atletismo", en: "Athletics", cat: "fisico", desc: "Correr, pular, escalar." },
  { key: "briga", label: "Briga", en: "Brawl", cat: "fisico", desc: "Combate desarmado de todo tipo." },
  { key: "oficios", label: "Ofícios", en: "Craft", cat: "fisico", desc: "Criar, construir e moldar coisas.", autoSpecialty: true },
  { key: "conducao", label: "Condução", en: "Drive", cat: "fisico", desc: "Operar veículos." },
  { key: "armasDeFogo", label: "Armas de Fogo", en: "Firearms", cat: "fisico", desc: "Armas de longo alcance, como pistolas e arcos." },
  { key: "furto", label: "Furto", en: "Larceny", cat: "fisico", desc: "Arrombar, invadir — e se proteger disso." },
  { key: "armasBrancas", label: "Armas Brancas", en: "Melee", cat: "fisico", desc: "Combate corpo a corpo armado." },
  { key: "furtividade", label: "Furtividade", en: "Stealth", cat: "fisico", desc: "Não ser visto, ouvido ou reconhecido." },
  { key: "sobrevivencia", label: "Sobrevivência", en: "Survival", cat: "fisico", desc: "Continuar vivo em ambientes hostis." },
  { key: "tratoComAnimais", label: "Trato com Animais", en: "Animal Ken", cat: "social", desc: "Lidar e se comunicar com animais." },
  { key: "etiqueta", label: "Etiqueta", en: "Etiquette", cat: "social", desc: "Polidez e boas maneiras em ambientes sociais." },
  { key: "intuicao", label: "Intuição", en: "Insight", cat: "social", desc: "Perceber estados de espírito e motivações." },
  { key: "intimidacao", label: "Intimidação", en: "Intimidation", cat: "social", desc: "Fazer outra pessoa recuar." },
  { key: "lideranca", label: "Liderança", en: "Leadership", cat: "social", desc: "Dirigir e inspirar outras pessoas." },
  { key: "performance", label: "Performance", en: "Performance", cat: "social", desc: "Expressar arte ao vivo para uma plateia.", autoSpecialty: true },
  { key: "persuasao", label: "Persuasão", en: "Persuasion", cat: "social", desc: "Convencer os outros." },
  { key: "manha", label: "Manha", en: "Streetwise", cat: "social", desc: "Os meandros do crime e da sociedade urbana." },
  { key: "labia", label: "Lábia", en: "Subterfuge", cat: "social", desc: "Enganar os outros para que façam sua vontade." },
  { key: "academicos", label: "Acadêmicos", en: "Academics", cat: "mental", desc: "Humanidades, artes liberais e saber dos livros.", autoSpecialty: true },
  { key: "percepcao", label: "Percepção", en: "Awareness", cat: "mental", desc: "Sentidos atentos ao redor e a ameaças." },
  { key: "financas", label: "Finanças", en: "Finance", cat: "mental", desc: "Lidar com dinheiro, movê-lo e ganhá-lo." },
  { key: "investigacao", label: "Investigação", en: "Investigation", cat: "mental", desc: "Seguir pistas e resolver mistérios." },
  { key: "medicina", label: "Medicina", en: "Medicine", cat: "mental", desc: "Curar ferimentos e diagnosticar doenças." },
  { key: "ocultismo", label: "Ocultismo", en: "Occult", cat: "mental", desc: "Saber secreto, real ou não." },
  { key: "politica", label: "Política", en: "Politics", cat: "mental", desc: "Lidar com governos e o poder." },
  { key: "ciencias", label: "Ciências", en: "Science", cat: "mental", desc: "Conhecimento e teoria do mundo físico.", autoSpecialty: true },
  { key: "tecnologia", label: "Tecnologia", en: "Technology", cat: "mental", desc: "Computadores, tecnologia moderna e a internet." },
];
export const skillIndex = new Map(SKILLS.map((s) => [s.key, s]));
export const isSkill = (k: unknown): k is Skill => typeof k === "string" && skillIndex.has(k as Skill);
export const skillLabel = (k: Skill) => skillIndex.get(k)!.label;

/** Distribuições rápidas de Perícias. */
export type SkillDistKey = "jack" | "balanced" | "specialist";
export const SKILL_DISTRIBUTIONS: { key: SkillDistKey; label: string; en: string; counts: Record<number, number> }[] = [
  { key: "jack", label: "Pau para toda obra", en: "Jack of all trades", counts: { 3: 1, 2: 8, 1: 10 } },
  { key: "balanced", label: "Equilibrado", en: "Balanced", counts: { 3: 3, 2: 5, 1: 7 } },
  { key: "specialist", label: "Especialista", en: "Specialist", counts: { 4: 1, 3: 3, 2: 3, 1: 3 } },
];

/** Pacotes de profissão do livro (inspiração para distribuir Perícias). */
export const PROFESSIONS: { label: string; text: string }[] = [
  { label: "Artista", text: "Ofícios (Arte) ou Performance ●●●, Intuição ●●●, Acadêmicos ●●, Percepção ou Ocultismo ●●" },
  { label: "Programador", text: "Tecnologia ●●●, Acadêmicos ou Ofícios ●●●, Finanças ●●, Persuasão ●●" },
  { label: "Executivo", text: "Finanças ●●●, Intimidação ou Persuasão ●●●, Intuição ●●, Lábia ●●" },
  { label: "Investigador", text: "Investigação ●●●, Intuição ●●●, Percepção ●●, Briga ou Armas de Fogo ●●" },
  { label: "Viciado", text: "Manha ●●●, Trato com Animais ou Briga ●●●, Intuição ou Furto ●●, Lábia ●●" },
  { label: "Mafioso", text: "Briga ou Lábia ●●●, Manha ●●●, Intimidação ou Furto ●●, Armas Brancas ou Armas de Fogo ●●" },
  { label: "Acadêmico", text: "Acadêmicos ou Ciências ●●●, outra Perícia Mental ●●●, Ofícios (Escrita) ●●, Persuasão ●●" },
  { label: "Socialite", text: "Performance ou Tecnologia ●●●, Finanças ●●●, Intuição ●●, Etiqueta ou Lábia ●●" },
  { label: "Veterano", text: "Atletismo ou Percepção ●●●, Armas de Fogo ●●●, Furtividade ●●, Sobrevivência ou Liderança ●●" },
];

// ── Mar do Tempo: idade da coterie ────────────────────────────────

export type AgeKey = "childe" | "neonate" | "ancilla";
export interface AgeDef {
  key: AgeKey;
  label: string;
  en: string;
  when: string;
  generations: number[];
  xp: number;
  extraAdvantages: number;
  extraFlaws: number;
  humanity: number;
  desc: string;
}
export const AGES: AgeDef[] = [
  { key: "childe", label: "Cria", en: "Childer / Fledglings", when: "Abraçados nos últimos 15 anos", generations: [12, 13, 14, 15, 16], xp: 0, extraAdvantages: 0, extraFlaws: 0, humanity: 0,
    desc: "Quanto mais recente o Abraço, mais provável ser sangue-ralo (14ª a 16ª Geração). Crias de 12ª e 13ª ainda são plausíveis." },
  { key: "neonate", label: "Neófito", en: "Neonates", when: "Abraçados entre 1940 e uma década atrás", generations: [12, 13], xp: 15, extraAdvantages: 0, extraFlaws: 0, humanity: 0,
    desc: "Abraçados no espaço de uma vida humana. Cada personagem recebe 15 pontos de experiência para gastar." },
  { key: "ancilla", label: "Ancião (ancilla)", en: "Ancillae", when: "Abraçados entre 1780 e 1940", generations: [10, 11], xp: 35, extraAdvantages: 2, extraFlaws: 2, humanity: -1,
    desc: "Menos de 250 anos de não-vida. +2 pontos de Vantagens, +2 de Defeitos, –1 de Humanidade e 35 pontos de experiência." },
];
export const ageIndex = new Map(AGES.map((a) => [a.key, a]));

/** Potência de Sangue inicial por Geração e o máximo dela. */
export function startingBloodPotency(generation: number): number {
  if (generation >= 14) return 0;
  if (generation >= 12) return 1;
  return 2;
}
export function maxBloodPotency(generation: number): number {
  const table: Record<number, number> = { 4: 10, 5: 9, 6: 8, 7: 7, 8: 6, 9: 5, 10: 4, 11: 4, 12: 3, 13: 3 };
  return table[generation] ?? 0;
}
export const isThinBloodGeneration = (g: number) => g >= 14;

/** Efeitos da Potência de Sangue (tabela do capítulo The Blood). */
export interface BloodPotencyRow { bp: number; surge: string; mend: string; powerBonus: string; rerouse: string; bane: number; feeding: string }
export const BLOOD_POTENCY: BloodPotencyRow[] = [
  { bp: 0, surge: "Nenhum", mend: "1 Superficial", powerBonus: "Nenhum", rerouse: "Nenhum", bane: 0, feeding: "Sem efeito" },
  { bp: 1, surge: "+1 dado", mend: "1 Superficial", powerBonus: "Nenhum", rerouse: "Nível 1", bane: 1, feeding: "Sem efeito" },
  { bp: 2, surge: "+1 dado", mend: "2 Superficiais", powerBonus: "+1 dado", rerouse: "Nível 1", bane: 1, feeding: "Sangue animal e ensacado sacia metade da Fome" },
  { bp: 3, surge: "+2 dados", mend: "2 Superficiais", powerBonus: "+1 dado", rerouse: "Nível 2 ou menor", bane: 2, feeding: "Sangue animal e ensacado não sacia" },
  { bp: 4, surge: "+2 dados", mend: "3 Superficiais", powerBonus: "+2 dados", rerouse: "Nível 2 ou menor", bane: 2, feeding: "Animal/ensacado não sacia; sacia 1 Fome a menos por humano" },
  { bp: 5, surge: "+3 dados", mend: "3 Superficiais", powerBonus: "+2 dados", rerouse: "Nível 3 ou menor", bane: 3, feeding: "Animal/ensacado não sacia; 1 a menos por humano; precisa drenar e matar para baixar a Fome de 2" },
];
export const bloodPotencyRow = (bp: number) => BLOOD_POTENCY[Math.max(0, Math.min(BLOOD_POTENCY.length - 1, bp))];

/** Custos de experiência ("novo nível" × multiplicador). */
export const XP_COST = {
  attribute: 5,
  skill: 3,
  specialty: 3,
  clanDiscipline: 5,
  otherDiscipline: 7,
  caitiffDiscipline: 6,
  ritual: 3,
  formula: 3,
  advantage: 3,
  bloodPotency: 10,
} as const;

export const SECTS = ["Camarilla", "Movimento Anarquista", "Autarquista / independente", "Sangue-ralo sem seita"];

export const CONVICTION_EXAMPLES = [
  "Não matarás.", "Mate apenas os indignos / em combate justo / em legítima defesa.", "Nunca exponha crianças à violência.",
  "Ame o próximo como a ti mesmo.", "Desobediência é desonra.", "Proteja os inocentes.", "Coragem é a maior das virtudes.",
  "Sempre cumpra a palavra dada.", "A verdade é sagrada: não mentirás.", "A escravidão é um mal.", "Obedeça à autoridade.",
  "Ninguém pode me controlar.", "Nunca use drogas.", "Não torturarás.", "Os culpados devem ser punidos.",
  "Roube dos ricos e dê aos pobres.", "Rejeite a riqueza, pois ela corrompe.", "Defenda os marginalizados.",
];

export const TOUCHSTONE_IDEAS = [
  "Seu cônjuge, amante ou pai/mãe ainda vivos", "Seu filho humano ou um descendente da família",
  "Um humano idêntico a alguém que você amou", "Alguém que você admirava em vida (ou um descendente)",
  "Parente de alguém que você matou no começo da não-vida", "Uma pessoa rara e decente: voluntária, padre, enfermeira",
  "Alguém que representa algo que você ainda preza", "Quem guarda algo que você valoriza: o porteiro do seu antigo prédio",
];
