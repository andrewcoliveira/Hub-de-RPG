// ══════════════════════════════════════════════════════════════════
//  SCP-CTHULHU — Aspectos (passo 8) e rituais de Taumaturgia (cap. 7)
// ══════════════════════════════════════════════════════════════════

export type AspectType = "historia" | "talento" | "poder" | "desvantagem";

export const ASPECT_TYPES: { key: AspectType; label: string; lead: string }[] = [
  { key: "historia", label: "História", lead: "Vem do passado do agente." },
  { key: "talento", label: "Talento", lead: "Habilidade treinada." },
  { key: "poder", label: "Poder", lead: "Anômalo; exige aprovação do Diretor e normalmente Classe de Pessoal E ou Departamento AST." },
  { key: "desvantagem", label: "Desvantagem", lead: "Máximo de 1; concede 1 Aspecto extra." },
];

/** Escolha exigida pelo Aspecto (guardada em AspectPick.choice). */
export type AspectChoice = "armas" | "goi" | "classe";

export interface AspectDef {
  key: string;
  label: string;
  type: AspectType;
  desc: string;
  /** Pontos somados a perícias. "armas" = a Armas de Fogo escolhida. */
  skills?: { key: string; v: number }[];
  hp?: number;
  san?: number;
  rm?: number;
  sus?: number;
  credit?: number;
  /** Favores extras do Departamento (ou null = começa sem Favores). */
  favors?: number | null;
  maxSecurity?: number;
  choice?: AspectChoice;
  /** Pede uma anotação livre. */
  note?: string;
}

export const ASPECTS: AspectDef[] = [
  // História
  { key: "veterano", label: "Veterano de Guerra", type: "historia", desc: "+20 pontos em Armas de Fogo e Primeiros Socorros. Uma vez por Capítulo, ignore a perda de SAN por ver um cadáver ou ferimento violento.", skills: [{ key: "armas", v: 20 }, { key: "primeiros-socorros", v: 20 }], choice: "armas" },
  { key: "ex-policial", label: "Ex-Policial", type: "historia", desc: "+20 em Direito e Psicologia. 1 dado de bônus para interrogar suspeitos.", skills: [{ key: "direito", v: 20 }, { key: "psicologia", v: 20 }] },
  { key: "familia", label: "Família na Fundação", type: "historia", desc: "Começa com +2 Favores do Departamento. Nível de Segurança +1 para fins de rumores e acesso informal.", favors: 2 },
  { key: "sobrevivente", label: "Sobrevivente de Brecha", type: "historia", desc: "Já viu o pior. +5 SAN inicial; 1 dado de bônus em testes de Sanidade contra a mesma classe de anomalia do incidente.", san: 5, choice: "classe" },
  { key: "morador", label: "Morador de Rua", type: "historia", desc: "Pode usar Furtividade e Lábia para conseguir abrigo, comida ou informação em qualquer cidade. SUS −1 em áreas pobres." },
  { key: "academico", label: "Acadêmico Respeitado", type: "historia", desc: "+1 nível de dificuldade a menos em Usar Bibliotecas em instituições civis. Nível de Crédito +10.", credit: 10 },
  { key: "recrutado", label: "Recrutado do GdI", type: "historia", desc: "Ex-membro de um Grupo de Interesse. +20 Anomalística; 1 Favor com esse GdI; a Fundação desconfia (Nível de Segurança máximo 3).", skills: [{ key: "anomalistica", v: 20 }], maxSecurity: 3, choice: "goi" },
  { key: "amnesiado", label: "Amnesiado Múltiplas Vezes", type: "historia", desc: "Já recebeu amnésicos demais. 1 dado de bônus para resistir a amnésicos e antimemes; 1 dado de penalidade em testes de Saber e Ideia sobre o próprio passado." },
  // Talento
  { key: "atirador", label: "Atirador", type: "talento", desc: "Ao Mirar por uma rodada, o próximo disparo recebe 2 dados de bônus em vez de 1." },
  { key: "reflexos", label: "Reflexos de Gato", type: "talento", desc: "+10 em DES apenas para ordem de combate; pode Esquivar duas vezes por rodada sem penalidade." },
  { key: "mente-fechada", label: "Mente Fechada", type: "talento", desc: "+10 em Resistência Memética.", rm: 10 },
  { key: "eidetica", label: "Memória Eidética", type: "talento", desc: "Lembra de qualquer documento lido. 1 dado de bônus em testes de INT para reter informação antimemética." },
  { key: "calma", label: "Calma Clínica", type: "talento", desc: "Perda de SAN por ver ferimentos e cadáveres é reduzida a 0 em caso de sucesso e à metade em caso de falha." },
  { key: "faz-tudo", label: "Faz-Tudo", type: "talento", desc: "Uma vez por sessão, use um valor de 50% em qualquer perícia que esteja abaixo disso." },
  { key: "corpo-duro", label: "Corpo Duro", type: "talento", desc: "+2 PV. Lesão Grave exige 1 ponto a mais de dano.", hp: 2 },
  { key: "rosto-comum", label: "Rosto Comum", type: "talento", desc: "SUS de todos os uniformes −1.", sus: -1 },
  // Poder
  { key: "imune", label: "Imune Memético", type: "poder", desc: "Imune a memes e cognitoperigos de potência até 60. Não pode ser beneficiado por agentes meméticos protetores." },
  { key: "sensitivo", label: "Sensitivo", type: "poder", desc: "Gaste 1 PM para sentir a presença de anomalias num raio de 10 metros. Teste de POD para saber a direção." },
  { key: "ancora", label: "Âncora de Realidade", type: "poder", desc: "Alterações de realidade a até 5 metros recebem 1 dado de penalidade. Custa 2 PM por cena para ativar." },
  { key: "taumaturgo", label: "Taumaturgo Nato", type: "poder", desc: "Pode aprender Taumaturgia e começa com 2 rituais. +20 em Taumaturgia.", skills: [{ key: "taumaturgia", v: 20 }] },
  { key: "regeneracao", label: "Regeneração", type: "poder", desc: "Recupera 1 PV por hora; Lesões Graves curam em metade do tempo. A Fundação monitora o agente como SCP." },
  { key: "antimeme", label: "Antimeme Vivo", type: "poder", desc: "Gaste 2 PM: pessoas sem proteção mnésica esquecem o agente após 1 minuto sem contato visual. Pode afetar aliados." },
  { key: "segunda-visao", label: "Segunda Visão", type: "poder", desc: "Vê através de ilusões e disfarces anômalos com teste de POD. Toda cena com anomalia visível custa +1 SAN." },
  // Desvantagem
  { key: "chantageado", label: "Chantageado", type: "desvantagem", desc: "A Fundação controla algo que o agente ama. SAN −5 e começa sem Favores.", san: -5, favors: null, note: "O que a Fundação controla?" },
  { key: "marcado", label: "Marcado", type: "desvantagem", desc: "Uma anomalia conhece o agente e o procura. O Diretor decide quando.", note: "Qual anomalia? (opcional)" },
  { key: "corpo-fragil", label: "Corpo Frágil", type: "desvantagem", desc: "PV −2.", hp: -2 },
  { key: "suscetivel", label: "Suscetível", type: "desvantagem", desc: "Resistência Memética −15.", rm: -15 },
  { key: "aparencia", label: "Aparência Perturbadora", type: "desvantagem", desc: "SUS +1 em todos os uniformes; 1 dado de penalidade em Charme.", sus: 1 },
];

export const aspectIndex = new Map(ASPECTS.map((a) => [a.key, a]));
export const isAspectKey = (v: unknown): v is string => typeof v === "string" && aspectIndex.has(v);

export const OBJECT_CLASSES = ["Safe", "Euclid", "Keter", "Thaumiel", "Apollyon", "Archon", "Pendente"];

// ─── Taumaturgia ──────────────────────────────────────────────────

export interface RitualDef { key: string; label: string; cost: string; desc: string }

export const RITUALS: RitualDef[] = [
  { key: "circulo", label: "Círculo de proteção", cost: "4 PM, 1 SAN", desc: "Entidades menores não cruzam o círculo por 1 hora." },
  { key: "banimento", label: "Banimento", cost: "8 PM, 1D6 SAN", desc: "Expulsa uma entidade extradimensional fraca. Teste resistido de POD." },
  { key: "visao", label: "Visão do Véu", cost: "2 PM, 1 SAN", desc: "Revela uma anomalia oculta no ambiente." },
  { key: "selagem", label: "Selagem de passagem", cost: "6 PM, 1D4 SAN", desc: "Fecha um portal ou porta dimensional até o próximo amanhecer." },
  { key: "contato", label: "Contato", cost: "10 PM, 1D10 SAN", desc: "Fala com uma entidade. Ela não é obrigada a dizer a verdade." },
];

export const ritualIndex = new Map(RITUALS.map((r) => [r.key, r]));
/** Rituais iniciais do Taumaturgo Nato. */
export const NATURAL_RITUALS = 2;
