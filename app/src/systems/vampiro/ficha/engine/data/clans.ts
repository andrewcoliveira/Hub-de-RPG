// ══════════════════════════════════════════════════════════════════
//  VAMPIRO: A MÁSCARA — Clãs (capítulo Clans), com Disciplinas de clã,
//  Perdição (Bane) e Compulsão de clã.
// ══════════════════════════════════════════════════════════════════

import type { DisciplineKey } from "./disciplines";

export type ClanKey = "brujah" | "gangrel" | "malkavian" | "nosferatu" | "toreador" | "tremere" | "ventrue" | "caitiff" | "sangueRalo";

export interface ClanDef {
  key: ClanKey;
  label: string;
  en: string;
  nicknames: string;
  desc: string;
  /** Disciplinas de clã (vazio: Caitiff escolhem quaisquer; sangue-ralos não têm). */
  disciplines: DisciplineKey[];
  bane: string;
  compulsion: { name: string; desc: string } | null;
}

export const CLANS: ClanDef[] = [
  { key: "brujah", label: "Brujah", en: "Brujah", nicknames: "A Ralé, Rebeldes",
    desc: "A Ralé se rebela contra o poder e se enfurece contra a tirania.",
    disciplines: ["rapidez", "potencia", "presenca"],
    bane: "O Sangue ferve de raiva contida: subtraia dados iguais à Severidade da Perdição de qualquer teste para resistir ao frenesi de fúria (nunca abaixo de 1 dado).",
    compulsion: { name: "Rebelião", desc: "Toma posição contra o status quo da situação. Sofre –2 dados em tudo até contrariar ordens ou expectativas ou fazer alguém mudar de ideia." } },
  { key: "gangrel", label: "Gangrel", en: "Gangrel", nicknames: "Os Forasteiros, Animais, Selvagens",
    desc: "Os Forasteiros ferozes fundem vampiro e besta.",
    disciplines: ["animalismo", "fortitude", "metamorfose"],
    bane: "No frenesi, ganha traços animais (um por ponto de Severidade) que duram mais uma noite; cada traço reduz 1 de um Atributo. Cavalgando a Onda, manifesta só um.",
    compulsion: { name: "Impulsos Ferais", desc: "Por uma cena, –3 dados em testes de Manipulação e Inteligência; só consegue falar frases de uma palavra." } },
  { key: "malkavian", label: "Malkavianos", en: "Malkavian", nicknames: "Lunáticos, Loucos, Oráculos",
    desc: "A loucura dos Lunáticos esconde e revela verdades.",
    disciplines: ["auspicios", "dominacao", "ofuscacao"],
    bane: "Todo Malkaviano tem alguma perturbação mental. Numa Falha Bestial ou Compulsão, sofre penalidade igual à Severidade numa categoria de testes (Físicos, Sociais ou Mentais) pela cena — defina qual na criação.",
    compulsion: { name: "Delírio", desc: "Por uma cena, –2 dados em testes de Destreza, Manipulação, Autocontrole e Raciocínio e para resistir ao frenesi de terror." } },
  { key: "nosferatu", label: "Nosferatu", en: "Nosferatu", nicknames: "Ratos de Esgoto, Horrores",
    desc: "Os hediondos Ratos de Esgoto escondem as formas deformadas nas trevas, de onde colhem segredos.",
    disciplines: ["animalismo", "ofuscacao", "potencia"],
    bane: "Contam como tendo o Defeito Repulsivo (–2) e nunca podem melhorar a Aparência. Tentativas de se disfarçar de humano sofrem penalidade igual à Severidade (inclusive Máscara de Mil Faces e Disfarce de Impostor).",
    compulsion: { name: "Criptofilia", desc: "Consumido pela fome de segredos: –2 dados em tudo que não busque descobrir um segredo, até descobrir um que seja útil." } },
  { key: "toreador", label: "Toreador", en: "Toreador", nicknames: "Os Degenerados, Artistas, Divas",
    desc: "Os Degenerados buscam a emoção da arte, do romance e da crueldade em meio à não-vida estagnada.",
    disciplines: ["auspicios", "rapidez", "presenca"],
    bane: "Sofrem na ausência de beleza: em ambientes feios, perdem dados iguais à Severidade nas paradas para usar Disciplinas.",
    compulsion: { name: "Obsessão", desc: "Fica fascinado por uma coisa bela (pessoa, música, obra, sangue espirrado). –2 dados em outras ações até deixar de percebê-la ou a cena acabar." } },
  { key: "tremere", label: "Tremere", en: "Tremere", nicknames: "Bruxos, Usurpadores, o Clã Partido",
    desc: "Quebrados por uma nova Inquisição, os outrora poderosos Bruxos buscam restaurar o monopólio do poder feiticeiro.",
    disciplines: ["auspicios", "dominacao", "feiticaria"],
    bane: "O vitae Tremere não cria Laços de Sangue em outros vampiros. Com mortais e carniçais, precisa ser bebido um número extra de vezes igual à Severidade para o Laço se formar.",
    compulsion: { name: "Perfeccionismo", desc: "Até um acerto crítico num teste de Perícia ou o fim da cena, –2 dados em tudo (–1 ao repetir a ação; nenhum na segunda repetição)." } },
  { key: "ventrue", label: "Ventrue", en: "Ventrue", nicknames: "Sangues-Azuis, Reis, Patrícios",
    desc: "Os aristocráticos Sangues-Azuis impõem as Tradições e a Máscara às castas inferiores.",
    disciplines: ["dominacao", "fortitude", "presenca"],
    bane: "Paladar refinado: só se alimentam de um tipo específico de mortal (defina qual). Beber de outro exige gastar Força de Vontade igual à Severidade, ou o sangue volta como vômito. Determinação + Percepção (Dif. 4) para reconhecer a presa certa.",
    compulsion: { name: "Arrogância", desc: "Precisa assumir o comando: –2 dados em ações fora da liderança até que alguém obedeça uma ordem sua (sem poderes sobrenaturais)." } },
  { key: "caitiff", label: "Caitiff", en: "Caitiff", nicknames: "Sem-clã, Órfãos, Escória",
    desc: "Os sem-clã não mostram traços em comum, a não ser o desprezo dos vampiros de linhagem.",
    disciplines: [],
    bane: "Sem perdição de clã. Começam com o Defeito Suspeito (•) e não podem comprar Status positivo na criação; o Narrador pode impor –1 ou –2 dados sociais com quem sabe que são Caitiff. Melhorar Disciplinas custa novo nível × 6 XP.",
    compulsion: null },
  { key: "sangueRalo", label: "Sangue-ralo", en: "Thin-blooded", nicknames: "Duskborn, Mercurianos",
    desc: "Nascidos longe demais de Caim para partilhar plenamente a maldição: precisam abrir caminho no mundo sombrio — ou achar uma saída.",
    disciplines: [],
    bane: "Sem perdição de clã (Severidade 0). Potência de Sangue 0, sofrem dano como mortais, só entram em frenesi por meios sobrenaturais e levam só 1 Superficial por turno ao sol. Ao se alimentar, ganham temporariamente 1 ponto numa Disciplina ligada à Ressonância.",
    compulsion: null },
];

export const clanIndex = new Map(CLANS.map((c) => [c.key, c]));
export const isClanKey = (k: unknown): k is ClanKey => typeof k === "string" && clanIndex.has(k as ClanKey);
