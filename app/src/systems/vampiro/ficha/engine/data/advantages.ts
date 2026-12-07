// ══════════════════════════════════════════════════════════════════
//  VAMPIRO: A MÁSCARA — Vantagens (Méritos e Antecedentes) e Defeitos
//  (capítulo Advantages). `dots` lista os valores possíveis.
// ══════════════════════════════════════════════════════════════════

import type { ClanKey } from "./clans";

export type AdvKind = "merit" | "flaw";
export type AdvGroup =
  | "Linguística" | "Aparência" | "Uso de Substâncias" | "Arcaico" | "Laço de Sangue" | "Alimentação" | "Mítico"
  | "Aliados" | "Contatos" | "Fama" | "Influência" | "Refúgio" | "Rebanho" | "Máscara" | "Mawla" | "Recursos"
  | "Servos" | "Status" | "Ficha de Saber";

export interface AdvantageDef {
  key: string;
  label: string;
  en: string;
  kind: AdvKind;
  group: AdvGroup;
  background?: boolean;
  dots: number[];
  desc: string;
  /** Pode ser escolhida mais de uma vez (Antecedentes, Bloqueio Folclórico…). */
  repeatable?: boolean;
  /** Pede uma anotação (idioma, substância, presa…). */
  notePrompt?: string;
  notClans?: ClanKey[];
  ancillaOnly?: boolean;
  /** Sangue-ralos não podem comprar na criação. */
  noThinBlood?: boolean;
}

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const m = (group: AdvGroup, key: string, label: string, en: string, dots: number[], desc: string, extra: Partial<AdvantageDef> = {}): AdvantageDef =>
  ({ key, label, en, kind: "merit", group, dots, desc, ...extra });
const f = (group: AdvGroup, key: string, label: string, en: string, dots: number[], desc: string, extra: Partial<AdvantageDef> = {}): AdvantageDef =>
  ({ key, label, en, kind: "flaw", group, dots, desc, ...extra });
const bg = { background: true, repeatable: true };

export const ADVANTAGES: AdvantageDef[] = [
  // ── Méritos e Defeitos ──
  m("Linguística", "linguistics", "Linguística", "Linguistics", range(1, 5), "Cada ponto: fala, lê e escreve fluentemente mais um idioma, além do nativo e do da crônica.", { notePrompt: "Idiomas" }),
  f("Linguística", "illiterate", "Analfabeto", "Illiterate", [2], "Não sabe ler nem escrever; Acadêmicos e Ciências limitados a 1."),
  m("Aparência", "beautiful", "Bonito", "Beautiful", [2], "+1 dado nas paradas Sociais adequadas.", { notClans: ["nosferatu"] }),
  m("Aparência", "stunning", "Deslumbrante", "Stunning", [4], "+2 dados nas paradas Sociais adequadas.", { notClans: ["nosferatu"] }),
  f("Aparência", "ugly", "Feio", "Ugly", [1], "–1 dado nas paradas Sociais relevantes.", { notClans: ["nosferatu"] }),
  f("Aparência", "repulsive", "Repulsivo", "Repulsive", [2], "–2 dados nas paradas Sociais relevantes.", { notClans: ["nosferatu"] }),
  m("Uso de Substâncias", "high-functioning-addict", "Viciado Funcional", "High-Functioning Addict", [1], "+1 dado numa categoria de paradas quando a última vítima estava sob efeito da sua droga.", { notePrompt: "Substância e categoria" }),
  f("Uso de Substâncias", "addiction", "Vício", "Addiction", [1], "–1 dado em tudo se a última vítima não estava sob efeito da sua droga.", { notePrompt: "Substância" }),
  f("Uso de Substâncias", "hopeless-addiction", "Vício Incurável", "Hopeless Addiction", [2], "–2 dados em tudo se a última vítima não estava sob efeito da sua droga.", { notePrompt: "Substância" }),
  f("Arcaico", "archaic", "Arcaico", "Archaic", [2], "Não usa computadores nem celulares; Tecnologia fica em 0.", { ancillaOnly: true }),
  f("Arcaico", "living-in-the-past", "Vivendo no Passado", "Living in the Past", [1], "Convicções ultrapassadas: –1 dado em testes Sociais ligados a elas.", { ancillaOnly: true }),
  m("Laço de Sangue", "bond-resistance", "Resistência ao Laço", "Bond Resistance", [1, 2, 3], "+1 dado por ponto para resistir a um Laço de Sangue.", { noThinBlood: true }),
  m("Laço de Sangue", "short-bond", "Laço Curto", "Short Bond", [2], "Laços em você enfraquecem duas vezes por mês.", { noThinBlood: true }),
  m("Laço de Sangue", "unbondable", "Inquebrantável", "Unbondable", [5], "Você não pode ser Laçado.", { noThinBlood: true }),
  f("Laço de Sangue", "bondslave", "Escravo do Laço", "Bondslave", [2], "Um só gole basta para formar o Laço.", { noThinBlood: true }),
  f("Laço de Sangue", "bond-junkie", "Viciado no Laço", "Bond Junkie", [1], "–1 dado para agir contra um Laço de Sangue.", { noThinBlood: true }),
  f("Laço de Sangue", "long-bond", "Laço Longo", "Long Bond", [1], "Laços em você só enfraquecem a cada três meses.", { noThinBlood: true }),
  m("Alimentação", "bloodhound", "Sabujo", "Bloodhound", [1], "Fareja a Ressonância de um humano sem provar. Determinação + Percepção (Dif. 3)."),
  m("Alimentação", "iron-gullet", "Estômago de Ferro", "Iron Gullet", [3], "Alimenta-se de sangue frio, rançoso ou plasma fracionado (sem Ressonância).", { notClans: ["ventrue"] }),
  f("Alimentação", "vegan", "Vegano", "Vegan", [2], "Só sangue animal; beber sangue humano custa 2 de Força de Vontade.", { notClans: ["ventrue"] }),
  f("Alimentação", "organovore", "Organóvoro", "Organovore", [2], "Só sacia a Fome comendo carne e órgãos humanos."),
  f("Alimentação", "methuselahs-thirst", "Sede de Matusalém", "Methuselah’s Thirst", [1], "Só sangue sobrenatural sacia totalmente; a Fome nunca fica abaixo de 1."),
  f("Alimentação", "prey-exclusion", "Exclusão de Presa", "Prey Exclusion", [1], "Recusa um tipo de presa; alimentar-se dela dá Manchas como violar um Princípio.", { repeatable: true, notePrompt: "Que presa?" }),
  m("Mítico", "eat-food", "Comer Comida", "Eat Food", [2], "Consome comida sem esforço (sem nutrição; precisa expelir antes de dormir)."),
  f("Mítico", "stake-bait", "Isca de Estaca", "Stake Bait", [2], "Uma estaca no coração causa a Morte Final em vez do torpor."),
  f("Mítico", "folkloric-bane", "Perdição Folclórica", "Folkloric Bane", [1], "Sofre dano Agravado de uma perdição folclórica: luz UV, prata ou água benta.", { repeatable: true, notePrompt: "UV, prata ou água benta" }),
  f("Mítico", "folkloric-block", "Bloqueio Folclórico", "Folkloric Block", [1], "Recua diante de um bloqueio folclórico ou gasta Força de Vontade: símbolos sagrados, água corrente, soleira, alho…", { repeatable: true, notePrompt: "Qual bloqueio?" }),
  f("Mítico", "stigmata", "Estigmas", "Stigmata", [1], "Sangra pelas mãos, pés e testa ao chegar à Fome 4."),
  f("Mítico", "mythic-flaw", "Defeito Mítico", "Mythic Flaw", [1, 2], "Um Defeito Mítico à escolha (Isca de Estaca, Perdição ou Bloqueio Folclórico, Estigmas).", { notePrompt: "Qual?" }),

  // ── Antecedentes ──
  m("Aliados", "allies", "Aliados", "Allies", range(1, 6), "Mortais que o apoiam: família, amigos, uma organização. Pontos = Eficácia (1–4) + Confiabilidade (1–3).", { ...bg, notePrompt: "Quem?" }),
  f("Aliados", "enemies", "Inimigos", "Enemies", range(1, 4), "O contrário de Aliados: mortais que trabalham contra você (2 pontos a menos que a Eficácia).", { repeatable: true, notePrompt: "Quem?" }),
  m("Contatos", "contacts", "Contatos", "Contacts", [1, 2, 3], "Pessoas que conseguem informações ou coisas para você (barato, útil ou caro e difícil).", { ...bg, notePrompt: "Quem?" }),
  m("Fama", "fame", "Fama", "Fame", range(1, 5), "Mortais conhecem seu nome: de uma subcultura (•) a uma estrela global (•••••).", { ...bg, notePrompt: "Por quê?" }),
  f("Fama", "infamy", "Infâmia", "Infamy", range(1, 5), "Famoso por algo horrível: dificulta reações e atrai as autoridades.", { notePrompt: "Por quê?" }),
  f("Fama", "dark-secret", "Segredo Sombrio", "Dark Secret", [1, 2], "Uma Infâmia ainda escondida: dívida com gente ruim (•), Cutelo, violador da Máscara ou caçado de outra cidade (••).", { repeatable: true, notePrompt: "Qual segredo?" }),
  m("Influência", "influence", "Influência", "Influence", range(1, 5), "Poder entre os mortais num grupo ou região da cidade (um ponto a menos na cidade toda).", { ...bg, notePrompt: "Grupo ou região" }),
  f("Influência", "disliked", "Malquisto", "Disliked", [1], "–1 dado em testes Sociais com qualquer grupo da cidade, exceto aliados."),
  f("Influência", "despised", "Desprezado", "Despised", [2], "Um grupo ou região vive para frustrá-lo: –2 dados para conseguir apoio."),
  m("Refúgio", "haven", "Refúgio", "Haven", [1, 2, 3], "Um lugar seguro para dormir: pequeno (•), bom (••) ou muito grande e seguro (•••).", { ...bg, notePrompt: "Onde?" }),
  m("Refúgio", "haven-armory", "Refúgio: Arsenal Oculto", "Hidden Armory", range(1, 5), "Cada ponto: uma pistola e uma arma longa, com munição."),
  m("Refúgio", "haven-cell", "Refúgio: Cela", "Cell", range(1, 5), "Guarda prisioneiros (Dif. 5 para escapar; cada ponto extra dobra a capacidade ou +1 Dif.)."),
  m("Refúgio", "haven-watchmen", "Refúgio: Vigias", "Watchmen", range(1, 5), "Cada ponto: quatro guardas Medianos e um chefe Talentoso."),
  m("Refúgio", "haven-laboratory", "Refúgio: Laboratório", "Laboratory", range(1, 5), "+1 dado por ponto numa especialização de Ciências ou Tecnologia (ou Alquimia)."),
  m("Refúgio", "haven-library", "Refúgio: Biblioteca", "Library", range(1, 5), "+1 dado por ponto em pesquisa numa especialização de Acadêmicos, Investigação ou Ocultismo."),
  m("Refúgio", "haven-location", "Refúgio: Localização", "Location", [1], "Num ponto privilegiado da cidade: +2 dados em testes relacionados."),
  m("Refúgio", "haven-luxury", "Refúgio: Luxo", "Luxury", [1], "+2 dados em testes Sociais com convidados mortais no refúgio."),
  m("Refúgio", "haven-postern", "Refúgio: Saída Secreta", "Postern", range(1, 5), "+1 dado por ponto para escapar de vigilância perto do refúgio."),
  m("Refúgio", "haven-security", "Refúgio: Sistema de Segurança", "Security System", range(1, 5), "+1 dado por ponto contra invasões."),
  m("Refúgio", "haven-surgery", "Refúgio: Centro Cirúrgico", "Surgery", [1], "+2 dados em testes de Medicina no refúgio."),
  m("Refúgio", "haven-warding", "Refúgio: Proteção Mágica", "Warding", range(1, 5), "+1 dado por ponto contra vidência sobrenatural."),
  f("Refúgio", "no-haven", "Sem Refúgio", "No Haven", [1], "Precisa achar um lugar novo para dormir toda manhã."),
  f("Refúgio", "haven-compromised", "Refúgio Comprometido", "Compromised", [2], "Já foi invadido e está numa lista de vigilância: +2 dados para invasores."),
  f("Refúgio", "haven-creepy", "Refúgio Sinistro", "Creepy", [1], "Parece covil de serial killer: –2 dados para deixar convidados humanos à vontade."),
  f("Refúgio", "haven-haunted", "Refúgio Assombrado", "Haunted", [1, 2, 3], "Uma manifestação sobrenatural que você não controla."),
  m("Rebanho", "herd", "Rebanho", "Herd", range(1, 5), "Receptáculos de quem bebe sem risco: sacia Fome igual ao Rebanho por semana, sem teste.", { ...bg, notePrompt: "Quem?" }),
  f("Rebanho", "obvious-predator", "Predador Óbvio", "Obvious Predator", [2], "Humanos o temem: –2 dados para caçar (exceto fisicamente) e não pode ter Rebanho."),
  m("Máscara", "mask", "Máscara", "Mask", [1, 2], "Identidade falsa que passa por checagem estadual (•) ou nacional (••).", { ...bg, notePrompt: "Nome da Máscara" }),
  m("Máscara", "mask-zeroed", "Máscara: Zerado", "Zeroed", [1], "Alguém apagou seus registros reais: oficialmente você não existe. Exige Máscara ••."),
  m("Máscara", "mask-cobbler", "Máscara: Falsificador", "Cobbler", [1], "Você fabrica ou arranja Máscaras. Exige Máscara ••."),
  f("Máscara", "known-corpse", "Cadáver Conhecido", "Known Corpse", [1], "Sabem que você morreu há pouco."),
  f("Máscara", "known-blankbody", "Corpo Fichado", "Known Blankbody", [2], "Seus dados estão em bancos de inteligência, marcado como terrorista."),
  m("Mawla", "mawla", "Mawla", "Mawla", range(1, 5), "Um vampiro (ou grupo) que o aconselha e ajuda: mentor, patrono ou confederado.", { ...bg, noThinBlood: true, notePrompt: "Quem?" }),
  f("Mawla", "adversary", "Adversário", "Adversary", range(1, 5), "Um Cainita que lhe quer mal: de neófito (•) a Príncipe ou Barão (•••••).", { repeatable: true, notePrompt: "Quem?" }),
  m("Recursos", "resources", "Recursos", "Resources", range(1, 5), "Riqueza e renda: de proletário (•) a ultra-rico (•••••).", { background: true, notePrompt: "De onde vem?" }),
  f("Recursos", "destitute", "Indigente", "Destitute", [1], "Sem dinheiro e sem casa."),
  m("Servos", "retainers", "Servos", "Retainers", [1, 2, 3], "Seguidores leais: um lacaio fraco (•), um carniçal ou servo (••), alguém competente e independente (•••).", { ...bg, noThinBlood: true, notePrompt: "Quem?" }),
  f("Servos", "stalkers", "Perseguidores", "Stalkers", [1], "Atrai gente obcecada demais por você."),
  m("Status", "status", "Status", "Status", range(1, 5), "Reputação na sociedade dos Membros de uma seita: conhecido (•) a luminar (•••••).", { ...bg, noThinBlood: true, notePrompt: "Em qual seita?" }),
  f("Status", "suspect", "Suspeito", "Suspect", [1], "Mal visto por uma seita: –2 dados em testes Sociais com ela."),
  f("Status", "shunned", "Rejeitado", "Shunned", [2], "Odiado por uma seita, que trabalha ativamente contra você."),
  m("Ficha de Saber", "loresheet", "Ficha de Saber", "Loresheet", range(1, 5), "Ligação com a história do Mundo das Trevas (fichas no fim do livro). Cada nível é comprado separadamente.", { ...bg, notePrompt: "Qual ficha e nível?" }),
];

export const advIndex = new Map(ADVANTAGES.map((a) => [a.key, a]));
export const isAdvKey = (k: unknown): k is string => typeof k === "string" && advIndex.has(k);

// ── Méritos e Defeitos de sangue-ralo (sem pontos; um equilibra o outro) ──

export interface ThinDef { key: string; label: string; en: string; desc: string; excludes?: string[]; requires?: string }

export const THIN_MERITS: ThinDef[] = [
  { key: "anarch-comrades", label: "Camaradas Anarquistas", en: "Anarch Comrades", desc: "Uma coterie Anarquista o tolera como mascote: equivale a Mawla Anarquista •.", excludes: ["shunned-by-the-anarchs"] },
  { key: "camarilla-contact", label: "Contato na Camarilla", en: "Camarilla Contact", desc: "Um recrutador da Camarilla prometeu torná-lo um “vampiro de verdade”: Mawla Camarilla • que o trata mal." },
  { key: "catenating-blood", label: "Sangue Encadeador", en: "Catenating Blood", desc: "Cria Laços de Sangue e Abraça como um vampiro comum (as crias serão sangue-ralo)." },
  { key: "day-drinker", label: "Bebedor Diurno", en: "Day Drinker", desc: "O sol corta sua Vitalidade pela metade e tira seus poderes, mas não causa outro dano." },
  { key: "discipline-affinity", label: "Afinidade com Disciplina", en: "Discipline Affinity", desc: "Ganha um ponto numa Disciplina e pode comprar mais com experiência (custo fora do clã)." },
  { key: "lifelike", label: "Realista", en: "Lifelike", desc: "Tem batimentos, come e faz sexo como um mortal; exames comuns não acham nada.", excludes: ["dead-flesh"] },
  { key: "thin-blood-alchemist", label: "Alquimista de Sangue-Ralo", en: "Thin-blood Alchemist", desc: "Ganha 1 ponto de Alquimia de Sangue-Ralo e uma fórmula." },
  { key: "vampiric-resilience", label: "Resiliência Vampírica", en: "Vampiric Resilience", desc: "Sofre dano como um vampiro comum (cortes e perfurações são Superficiais).", excludes: ["mortal-frailty"] },
];

export const THIN_FLAWS: ThinDef[] = [
  { key: "baby-teeth", label: "Dentes de Leite", en: "Baby Teeth", desc: "Não tem presas úteis: precisa cortar a vítima ou usar seringa." },
  { key: "bestial-temper", label: "Temperamento Bestial", en: "Bestial Temper", desc: "Sofre com a Besta como um vampiro comum e testa frenesi normalmente." },
  { key: "branded-by-the-camarilla", label: "Marcado pela Camarilla", en: "Branded by the Camarilla", desc: "Uma marca que não cicatriza; a Camarilla vigia cada passo seu." },
  { key: "clan-curse", label: "Maldição do Clã", en: "Clan Curse", desc: "Sofre a Perdição de um clã com Severidade 1 (Brujah/Gangrel exigem Temperamento Bestial; Tremere, Sangue Encadeador)." },
  { key: "dead-flesh", label: "Carne Morta", en: "Dead Flesh", desc: "Carne em decomposição: –1 dado em testes Sociais cara a cara com mortais.", excludes: ["lifelike"] },
  { key: "mortal-frailty", label: "Fragilidade Mortal", en: "Mortal Frailty", desc: "Não pode Despertar o Sangue para se curar; cura como mortal.", excludes: ["vampiric-resilience"] },
  { key: "shunned-by-the-anarchs", label: "Rejeitado pelos Anarquistas", en: "Shunned by the Anarchs", desc: "Os Anarquistas da região o desprezam.", excludes: ["anarch-comrades"] },
  { key: "vitae-dependency", label: "Dependência de Vitae", en: "Vitae Dependency", desc: "Sem saciar 1 Fome com sangue vampírico por semana, perde as Disciplinas." },
];
export const thinIndex = new Map([...THIN_MERITS, ...THIN_FLAWS].map((t) => [t.key, t]));
