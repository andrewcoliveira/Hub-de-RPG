// ══════════════════════════════════════════════════════════════════
//  VAMPIRO: A MÁSCARA — Disciplinas, poderes, rituais e fórmulas
//  (capítulo Disciplines). Cada ponto numa Disciplina dá um poder do
//  nível dela ou abaixo. Poderes amálgama exigem pontos noutra Disciplina.
// ══════════════════════════════════════════════════════════════════

export type DisciplineKey =
  | "animalismo" | "auspicios" | "rapidez" | "dominacao" | "fortitude" | "ofuscacao" | "potencia" | "presenca"
  | "metamorfose" | "feiticaria" | "alquimia";

export interface DisciplineDef { key: DisciplineKey; label: string; en: string; type: string; desc: string }

export const DISCIPLINES: DisciplineDef[] = [
  { key: "animalismo", label: "Animalismo", en: "Animalism", type: "Mental", desc: "Afinidade sobrenatural com animais e controle sobre eles." },
  { key: "auspicios", label: "Auspícios", en: "Auspex", type: "Mental", desc: "Percepção extrassensorial, consciência e premonições." },
  { key: "rapidez", label: "Rapidez", en: "Celerity", type: "Física", desc: "Velocidade e reflexos sobrenaturais." },
  { key: "dominacao", label: "Dominação", en: "Dominate", type: "Mental", desc: "Controle da mente pelo olhar penetrante." },
  { key: "fortitude", label: "Fortitude", en: "Fortitude", type: "Física", desc: "Resistência sobrenatural, até contra fogo e sol." },
  { key: "ofuscacao", label: "Ofuscação", en: "Obfuscate", type: "Mental", desc: "Passar despercebido e invisível, mesmo na multidão." },
  { key: "potencia", label: "Potência", en: "Potence", type: "Física", desc: "Vigor e força física sobrenaturais." },
  { key: "presenca", label: "Presença", en: "Presence", type: "Social", desc: "Atrair, influenciar e controlar emoções." },
  { key: "metamorfose", label: "Metamorfose", en: "Protean", type: "Física", desc: "Mudar de forma, de garras a fundir-se com a terra." },
  { key: "feiticaria", label: "Feitiçaria de Sangue", en: "Blood Sorcery", type: "Feitiçaria", desc: "Usar o Sangue para fazer magia; também libera rituais." },
  { key: "alquimia", label: "Alquimia de Sangue-Ralo", en: "Thin-Blood Alchemy", type: "Alquimia", desc: "Misturar sangue, emoção e ingredientes para criar fórmulas." },
];
export const disciplineIndex = new Map(DISCIPLINES.map((d) => [d.key, d]));
export const isDisciplineKey = (k: unknown): k is DisciplineKey => typeof k === "string" && disciplineIndex.has(k as DisciplineKey);
export const disciplineLabel = (k: DisciplineKey) => disciplineIndex.get(k)!.label;
/** Disciplinas que um Caitiff (ou um predador) pode escolher: todas menos a Alquimia. */
export const BLOOD_DISCIPLINES = DISCIPLINES.filter((d) => d.key !== "alquimia").map((d) => d.key);

export interface PowerDef {
  key: string;
  disc: DisciplineKey;
  level: number;
  label: string;
  en: string;
  cost: string;
  desc: string;
  amalgam?: { disc: DisciplineKey; level: number };
  /** Poder da mesma Disciplina exigido antes. */
  prereq?: string;
}

const p = (disc: DisciplineKey, level: number, key: string, label: string, en: string, cost: string, desc: string, extra: Partial<PowerDef> = {}): PowerDef =>
  ({ key, disc, level, label, en, cost, desc, ...extra });

export const POWERS: PowerDef[] = [
  // Animalismo
  p("animalismo", 1, "bond-famulus", "Laço com o Famulus", "Bond Famulus", "Três Testes de Despertar (já feitos na criação)", "Faz de um animal com Laço de Sangue seu famulus, com elo mental; ele segue ordens simples. Carisma + Trato com Animais."),
  p("animalismo", 1, "sense-the-beast", "Sentir a Besta", "Sense the Beast", "Grátis", "Sente a Besta em mortais, vampiros e sobrenaturais: hostilidade, fome e natureza. Determinação + Animalismo vs Autocontrole + Lábia."),
  p("animalismo", 2, "feral-whispers", "Sussurros Ferais", "Feral Whispers", "Um Teste de Despertar por tipo de animal", "Comunicação nos dois sentidos com animais, e pode chamá-los para ajudar. Manipulação/Carisma + Animalismo."),
  p("animalismo", 3, "animal-succulence", "Suculência Animal", "Animal Succulence", "Grátis", "Sangue animal sacia 1 Fome a mais e pesa menos nas penalidades de Potência; consumir o famulus sacia 4."),
  p("animalismo", 3, "quell-the-beast", "Acalmar a Besta", "Quell the Beast", "Um Teste de Despertar", "Encarando o alvo, adormece sua Besta: mortais ficam apáticos, vampiros não entram em frenesi. Carisma + Animalismo vs Vigor + Determinação."),
  p("animalismo", 3, "unliving-hive", "Colmeia Morta-Viva", "Unliving Hive", "Sem custo extra", "Estende os poderes de Animalismo a enxames de insetos, tratados como uma só criatura.", { amalgam: { disc: "ofuscacao", level: 2 } }),
  p("animalismo", 4, "subsume-the-spirit", "Absorver o Espírito", "Subsume the Spirit", "Um Teste de Despertar (grátis no famulus)", "Transfere a mente para o corpo de um animal e o controla. Manipulação + Animalismo (Dif. 4)."),
  p("animalismo", 5, "animal-dominion", "Domínio Animal", "Animal Dominion", "Dois Testes de Despertar", "Comanda bandos e matilhas inteiros como extensões do próprio corpo. Carisma + Animalismo."),
  p("animalismo", 5, "drawing-out-the-beast", "Libertar a Besta", "Drawing Out the Beast", "Um Teste de Despertar", "Num frenesi de terror ou fúria, transfere a Besta para alguém próximo, que entra em frenesi no seu lugar. Raciocínio + Animalismo vs Autocontrole + Determinação."),
  // Auspícios
  p("auspicios", 1, "heightened-senses", "Sentidos Aguçados", "Heightened Senses", "Grátis", "Enxerga no escuro, ouve ultrassom, fareja o medo: soma Auspícios aos testes de percepção."),
  p("auspicios", 1, "sense-the-unseen", "Sentir o Invisível", "Sense the Unseen", "Grátis", "Percebe presenças ocultas: Ofuscação, espiões com Auspícios, fantasmas. Raciocínio + Auspícios."),
  p("auspicios", 2, "premonition", "Premonição", "Premonition", "Grátis ou um Teste de Despertar", "Lampejos de intuição que revelam uma pista ou tiram você do perigo."),
  p("auspicios", 3, "scry-the-soul", "Vislumbrar a Alma", "Scry the Soul", "Um Teste de Despertar", "Vê a aura: estado emocional, Ressonância e traços sobrenaturais. Inteligência + Auspícios vs Autocontrole + Lábia."),
  p("auspicios", 3, "share-the-senses", "Compartilhar os Sentidos", "Share the Senses", "Um Teste de Despertar", "Acessa os sentidos de outra pessoa ou vampiro, vendo e ouvindo o que ela percebe. Determinação + Auspícios."),
  p("auspicios", 4, "spirits-touch", "Toque do Espírito", "Spirit’s Touch", "Um Teste de Despertar", "Tocando um objeto ou lugar, sente o resíduo emocional de quem passou por ali. Inteligência + Auspícios."),
  p("auspicios", 5, "clairvoyance", "Clarividência", "Clairvoyance", "Um Teste de Despertar", "Em transe, colhe em minutos informações de um quarteirão que levariam dias. Inteligência + Auspícios."),
  p("auspicios", 5, "possession", "Possessão", "Possession", "Dois Testes de Despertar", "Possui o corpo de um mortal (carniçais precisam ter Laço com você). Determinação + Auspícios vs Determinação + Intuição.", { amalgam: { disc: "dominacao", level: 3 } }),
  p("auspicios", 5, "telepathy", "Telepatia", "Telepathy", "Um Teste de Despertar (+1 FdV contra vampiro relutante)", "Lê mentes e projeta pensamentos. Determinação + Auspícios vs Raciocínio + Lábia."),
  // Rapidez
  p("rapidez", 1, "cats-grace", "Graça Felina", "Cat’s Grace", "Grátis", "Passa automaticamente em testes para manter o equilíbrio, em beirais e cabos."),
  p("rapidez", 1, "rapid-reflexes", "Reflexos Rápidos", "Rapid Reflexes", "Grátis", "Sem penalidade de defesa por falta de cobertura contra tiros; uma ação menor grátis por turno (recarregar, sacar)."),
  p("rapidez", 2, "fleetness", "Ligeireza", "Fleetness", "Um Teste de Despertar", "Soma Rapidez a testes de Destreza fora de combate e, uma vez por turno, à defesa com Destreza + Atletismo."),
  p("rapidez", 3, "blink", "Num Piscar", "Blink", "Um Teste de Despertar", "Fecha a distância até um oponente — ou foge — num piscar de olhos."),
  p("rapidez", 3, "traversal", "Travessia", "Traversal", "Um Teste de Despertar", "Corre por qualquer superfície, inclusive paredes verticais e água. Destreza + Atletismo."),
  p("rapidez", 4, "draught-of-elegance", "Gole de Elegância", "Draught of Elegance", "Um Teste de Despertar", "Quem bebe seu Sangue ganha temporariamente metade da sua Rapidez e os poderes correspondentes."),
  p("rapidez", 4, "unerring-aim", "Mira Infalível", "Unerring Aim", "Um Teste de Despertar", "Num ataque à distância, o alvo não se defende e o ataque é Dif. 1.", { amalgam: { disc: "auspicios", level: 2 } }),
  p("rapidez", 5, "lightning-strike", "Golpe Relâmpago", "Lightning Strike", "Um Teste de Despertar", "Num ataque de Briga ou Armas Brancas, o oponente não se defende e o ataque é Dif. 1."),
  p("rapidez", 5, "split-second", "Fração de Segundo", "Split Second", "Um Teste de Despertar", "Reescreve a narração dos eventos, dentro do razoável: passa pela porta antes que feche, escapa da emboscada."),
  // Dominação
  p("dominacao", 1, "cloud-memory", "Nublar a Memória", "Cloud Memory", "Grátis", "“Esqueça!”: a vítima esquece o momento e os últimos minutos. Carisma + Dominação vs Raciocínio + Determinação contra quem resiste."),
  p("dominacao", 1, "compel", "Compelir", "Compel", "Grátis", "Com contato visual, uma ordem curta de uma ação, cumprida ao pé da letra. Carisma + Dominação vs Inteligência + Determinação."),
  p("dominacao", 2, "mesmerize", "Hipnotizar", "Mesmerize", "Um Teste de Despertar", "Dá ordens complexas a quem mantém o seu olhar. Manipulação + Dominação vs Inteligência + Determinação."),
  p("dominacao", 2, "dementation", "Demência", "Dementation", "Um Teste de Despertar por cena", "Após conversar, ataca a mente da vítima causando dano Superficial à Força de Vontade. Manipulação + Dominação vs Autocontrole + Inteligência.", { amalgam: { disc: "ofuscacao", level: 2 } }),
  p("dominacao", 3, "the-forgetful-mind", "A Mente Esquecida", "The Forgetful Mind", "Um Teste de Despertar", "Reescreve memórias inteiras descrevendo-as em voz alta. Manipulação + Dominação vs Inteligência + Determinação."),
  p("dominacao", 3, "submerged-directive", "Ordem Submersa", "Submerged Directive", "Sem custo extra", "Com Hipnotizar, implanta uma sugestão pós-hipnótica que dispara com um gatilho."),
  p("dominacao", 4, "rationalize", "Racionalizar", "Rationalize", "Sem custo extra", "As vítimas acreditam que agiram por vontade própria e defendem suas ações, por mais absurdas."),
  p("dominacao", 5, "mass-manipulation", "Manipulação em Massa", "Mass Manipulation", "Um Teste de Despertar além do poder ampliado", "Amplia outros poderes de Dominação para afetar um grupo inteiro de uma vez."),
  p("dominacao", 5, "terminal-decree", "Decreto Terminal", "Terminal Decree", "Sem custo de Fome (pode custar Humanidade)", "Ordens que levam a vítima a se ferir ou morrer passam a poder ser dadas (e resistidas)."),
  // Fortitude
  p("fortitude", 1, "resilience", "Resiliência", "Resilience", "Grátis", "Soma a Fortitude à trilha de Vitalidade."),
  p("fortitude", 1, "unswayable-mind", "Mente Inabalável", "Unswayable Mind", "Grátis", "Soma a Fortitude para resistir a coerção, intimidação, sedução — inclusive Dominação e Presença."),
  p("fortitude", 2, "toughness", "Dureza", "Toughness", "Um Teste de Despertar", "Subtrai a Fortitude de todo dano Superficial sofrido (antes de dividir; mínimo 1)."),
  p("fortitude", 2, "enduring-beasts", "Feras Resistentes", "Enduring Beasts", "Grátis no famulus; um Teste para outros animais", "Animais afetados por seu Animalismo ganham Vitalidade extra igual à sua Fortitude.", { amalgam: { disc: "animalismo", level: 1 } }),
  p("fortitude", 3, "defy-bane", "Desafiar a Perdição", "Defy Bane", "Um Teste de Despertar", "Converte dano Agravado (fogo, sol) igual à Fortitude em Superficial, por cena."),
  p("fortitude", 3, "fortify-the-inner-facade", "Fortificar a Fachada", "Fortify the Inner Facade", "Grátis", "Protege a mente: aumenta a Dif. de Vislumbrar a Alma, Telepatia e afins contra você."),
  p("fortitude", 4, "draught-of-endurance", "Gole de Resistência", "Draught of Endurance", "Um Teste de Despertar", "Quem bebe seu Sangue ganha temporariamente metade da sua Fortitude e os poderes correspondentes."),
  p("fortitude", 5, "flesh-of-marble", "Carne de Mármore", "Flesh of Marble", "Dois Testes de Despertar", "Ignora a primeira fonte de dano físico a cada turno, inclusive fogo (não o sol)."),
  p("fortitude", 5, "prowess-from-pain", "Poder da Dor", "Prowess from Pain", "Um Teste de Despertar", "Ignora penalidades por dano e aumenta um Atributo Físico a cada nível de dano sofrido."),
  // Ofuscação
  p("ofuscacao", 1, "cloak-of-shadows", "Manto das Sombras", "Cloak of Shadows", "Grátis", "Imóvel e com alguma cobertura, some na paisagem; só meios mecânicos ou sobrenaturais detectam."),
  p("ofuscacao", 1, "silence-of-death", "Silêncio da Morte", "Silence of Death", "Grátis", "Anula todo som que você produz (passos, roupas, esbarrões)."),
  p("ofuscacao", 2, "unseen-passage", "Passagem Invisível", "Unseen Passage", "Um Teste de Despertar", "Move-se mantendo-se escondido, funcionalmente invisível."),
  p("ofuscacao", 3, "ghost-in-the-machine", "Fantasma na Máquina", "Ghost in the Machine", "Sem custo extra", "Ofuscação passa a funcionar por transmissões ao vivo; gravações ficam borradas."),
  p("ofuscacao", 3, "mask-of-a-thousand-faces", "Máscara de Mil Faces", "Mask of a Thousand Faces", "Um Teste de Despertar", "Aparece como um estranho comum, esperado ali, e pode interagir normalmente."),
  p("ofuscacao", 4, "conceal", "Ocultar", "Conceal", "Um Teste de Despertar", "Oculta um objeto, de um anel a uma casa. Inteligência + Ofuscação.", { amalgam: { disc: "auspicios", level: 3 } }),
  p("ofuscacao", 4, "vanish", "Desaparecer", "Vanish", "Como o poder ampliado", "Ativa Manto das Sombras e Passagem Invisível mesmo sob observação direta. Raciocínio + Ofuscação vs Raciocínio + Percepção.", { prereq: "cloak-of-shadows" }),
  p("ofuscacao", 5, "cloak-the-gathering", "Ocultar o Grupo", "Cloak the Gathering", "Um Teste de Despertar além do poder estendido", "Estende sua Ofuscação a acompanhantes voluntários (até seu Raciocínio, mais um por Teste extra)."),
  p("ofuscacao", 5, "impostors-guise", "Disfarce de Impostor", "Impostor’s Guise", "Um Teste de Despertar", "Depois de estudar um rosto e uma voz, aparece como aquela pessoa específica.", { prereq: "mask-of-a-thousand-faces" }),
  // Potência
  p("potencia", 1, "lethal-body", "Corpo Letal", "Lethal Body", "Grátis", "Ataques desarmados podem causar dano Agravado em mortais e ignoram 1 nível de armadura por ponto de Potência."),
  p("potencia", 1, "soaring-leap", "Salto Altivo", "Soaring Leap", "Grátis", "Salta 3 m por ponto de Potência na vertical e 5 m na horizontal, sem impulso."),
  p("potencia", 2, "prowess", "Proeza", "Prowess", "Um Teste de Despertar", "Soma a Potência ao dano desarmado e a façanhas de Força."),
  p("potencia", 3, "brutal-feed", "Alimentação Brutal", "Brutal Feed", "Grátis", "O “Beijo Selvagem”: drena um humano em segundos, rasgando-o."),
  p("potencia", 3, "spark-of-rage", "Centelha de Fúria", "Spark of Rage", "Um Teste de Despertar", "Soma a Potência para incitar uma pessoa ou multidão à violência; pode provocar frenesi num vampiro.", { amalgam: { disc: "presenca", level: 3 } }),
  p("potencia", 3, "uncanny-grip", "Pegada Sobrenatural", "Uncanny Grip", "Um Teste de Despertar", "Crava dedos e pés em quase qualquer superfície para escalar ou ficar pendurado."),
  p("potencia", 4, "draught-of-might", "Gole de Poder", "Draught of Might", "Um Teste de Despertar", "Quem bebe seu Sangue ganha temporariamente metade da sua Potência e os poderes correspondentes."),
  p("potencia", 5, "earthshock", "Abalo Sísmico", "Earthshock", "Dois Testes de Despertar", "Golpeia o chão e derruba todos num raio de 5 m."),
  p("potencia", 5, "fist-of-caine", "Punho de Caim", "Fist of Caine", "Um Teste de Despertar", "Por uma cena, as mãos nuas causam dano Agravado a mortais e sobrenaturais."),
  // Presença
  p("presenca", 1, "awe", "Fascínio", "Awe", "Grátis", "Atrai a atenção de todos: soma Presença a Persuasão, Performance e testes de Carisma."),
  p("presenca", 1, "daunt", "Intimidar", "Daunt", "Grátis", "Exala ameaça: soma Presença à Intimidação; atacar você exige Determinação + Autocontrole."),
  p("presenca", 2, "lingering-kiss", "Beijo Persistente", "Lingering Kiss", "Grátis", "Mortais mordidos viciam no seu Beijo; soma Presença a testes de Carisma contra eles."),
  p("presenca", 3, "dread-gaze", "Olhar Aterrorizante", "Dread Gaze", "Um Teste de Despertar", "Mostra a natureza vampírica e aterroriza um alvo. Carisma + Presença vs Autocontrole + Determinação."),
  p("presenca", 3, "entrancement", "Encantamento", "Entrancement", "Um Teste de Despertar", "Fascínio e paixão arrebatadores por você. Carisma + Presença vs Autocontrole + Raciocínio."),
  p("presenca", 4, "irresistible-voice", "Voz Irresistível", "Irresistible Voice", "Sem custo extra", "Sua voz basta para Dominar, sem contato visual (não por meios eletrônicos).", { amalgam: { disc: "dominacao", level: 1 } }),
  p("presenca", 4, "summon", "Convocar", "Summon", "Um Teste de Despertar", "Chama até você quem já foi afetado por sua Presença ou provou seu Sangue."),
  p("presenca", 5, "majesty", "Majestade", "Majesty", "Dois Testes de Despertar", "Todos que o veem ficam paralisados e não conseguem agir contra você. Resistir: Autocontrole + Determinação vs Carisma + Presença."),
  p("presenca", 5, "star-magnetism", "Magnetismo Estelar", "Star Magnetism", "Um Teste de Despertar adicional", "Fascínio, Intimidar e Encantamento funcionam por transmissões ao vivo e telefone."),
  // Metamorfose
  p("metamorfose", 1, "eyes-of-the-beast", "Olhos da Besta", "Eyes of the Beast", "Grátis", "Olhos com brilho vermelho que enxergam sem luz alguma; +2 dados de Intimidação contra mortais."),
  p("metamorfose", 1, "weight-of-the-feather", "Peso da Pluma", "Weight of the Feather", "Grátis", "Fica quase sem peso: imune a dano de quedas e colisões."),
  p("metamorfose", 2, "feral-weapons", "Armas Ferais", "Feral Weapons", "Um Teste de Despertar", "Garras ou presas monstruosas: +2 de dano em Briga e dano Agravado a mortais."),
  p("metamorfose", 3, "earth-meld", "Fundir-se à Terra", "Earth Meld", "Um Teste de Despertar", "Afunda na terra natural e descansa lá até a noite seguinte."),
  p("metamorfose", 3, "shapechange", "Mudar de Forma", "Shapechange", "Um Teste de Despertar", "Assume a forma de um animal de tamanho parecido (normalmente lobo)."),
  p("metamorfose", 4, "metamorphosis", "Metamorfose", "Metamorphosis", "Um Teste de Despertar", "Ganha uma forma animal adicional, agora de outro tamanho (morcego, rato, cobra).", { prereq: "shapechange" }),
  p("metamorfose", 5, "mist-form", "Forma de Névoa", "Mist Form", "Um a três Testes de Despertar", "Vira névoa intocável, exceto por fogo, sol e agressões sobrenaturais."),
  p("metamorfose", 5, "the-unfettered-heart", "O Coração Livre", "The Unfettered Heart", "Grátis", "O coração se move pelo peito: estacar você é muito mais difícil."),
  // Feitiçaria de Sangue
  p("feiticaria", 1, "corrosive-vitae", "Vitae Corrosivo", "Corrosive Vitae", "Um ou mais Testes de Despertar", "Seu Sangue corrói matéria morta até virar lodo."),
  p("feiticaria", 1, "a-taste-for-blood", "Gosto pelo Sangue", "A Taste for Blood", "Grátis", "Provando uma gota, descobre Ressonância, se é mortal, carniçal ou vampiro e mais. Determinação + Feitiçaria."),
  p("feiticaria", 2, "extinguish-vitae", "Extinguir Vitae", "Extinguish Vitae", "Um Teste de Despertar", "Aumenta a Fome de um vampiro à vista. Inteligência + Feitiçaria vs Vigor + Autocontrole."),
  p("feiticaria", 3, "blood-of-potency", "Sangue de Potência", "Blood of Potency", "Um Teste de Despertar", "Aumenta temporariamente sua Potência de Sangue por uma cena. Determinação + Feitiçaria."),
  p("feiticaria", 3, "scorpions-touch", "Toque do Escorpião", "Scorpion’s Touch", "Um ou mais Testes de Despertar", "Transforma seu Sangue num veneno paralisante para lâminas ou cuspir."),
  p("feiticaria", 4, "theft-of-vitae", "Roubo de Vitae", "Theft of Vitae", "Um Teste de Despertar", "Abre uma artéria de um mortal à distância e bebe o jato de sangue. Raciocínio + Feitiçaria vs Raciocínio + Ocultismo."),
  p("feiticaria", 5, "baals-caress", "Carícia de Baal", "Baal’s Caress", "Um ou mais Testes de Despertar", "Veneno de Sangue letal a mortais e vampiros."),
  p("feiticaria", 5, "cauldron-of-blood", "Caldeirão de Sangue", "Cauldron of Blood", "Um Teste de Despertar e uma ou mais Manchas", "Ferve o sangue da vítima nas próprias veias. Determinação + Feitiçaria vs Autocontrole + Ocultismo."),
];

export const powerIndex = new Map(POWERS.map((x) => [x.key, x]));
export const powersOf = (d: DisciplineKey) => POWERS.filter((x) => x.disc === d);

// ── Rituais de Feitiçaria de Sangue ───────────────────────────────

export interface RitualDef { key: string; level: number; label: string; en: string; desc: string }
const r = (level: number, key: string, label: string, en: string, desc: string): RitualDef => ({ key, level, label, en, desc });

export const RITUALS: RitualDef[] = [
  r(1, "blood-walk", "Caminhada de Sangue", "Blood Walk", "Num copo com o sangue de um vampiro, descobre sua geração, nome e senhor."),
  r(1, "clinging-of-the-insect", "Aderência do Inseto", "Clinging of the Insect", "Gruda em paredes e teto como uma aranha por uma cena."),
  r(1, "craft-bloodstone", "Criar Pedra de Sangue", "Craft Bloodstone", "Cria uma pedra rastreadora: você sempre sabe a direção e a distância dela."),
  r(1, "wake-with-evenings-freshness", "Despertar com o Frescor da Noite", "Wake with Evening’s Freshness", "Acorda alerta ao menor sinal de perigo durante o dia."),
  r(1, "ward-against-ghouls", "Proteção contra Carniçais", "Ward against Ghouls", "Uma proteção num objeto que fere e aterroriza carniçais que o tocam."),
  r(2, "communicate-with-kindred-sire", "Comunicar-se com o Senhor", "Communicate with Kindred Sire", "Elo telepático com seu senhor para conversar à distância."),
  r(2, "eyes-of-babel", "Olhos de Babel", "Eyes of Babel", "Ingerindo língua e olho de alguém, fala e lê as línguas que ele sabia."),
  r(2, "illuminate-the-trail-of-prey", "Iluminar o Rastro da Presa", "Illuminate the Trail of Prey", "Vê o caminho percorrido por uma pessoa como um rastro brilhante."),
  r(2, "truth-of-blood", "Verdade do Sangue", "Truth of Blood", "Uma poção que separa mentiras de verdades em cada afirmação."),
  r(2, "ward-against-spirits", "Proteção contra Espíritos", "Ward against Spirits", "Protege um objeto contra fantasmas e espíritos incorpóreos."),
  r(2, "warding-circle-against-ghouls", "Círculo de Proteção contra Carniçais", "Warding Circle against Ghouls", "Um círculo no chão que barra a passagem de carniçais."),
  r(3, "dagons-call", "Chamado de Dagon", "Dagon’s Call", "Rompe à distância os vasos sanguíneos de quem você tocou antes."),
  r(3, "deflection-of-wooden-doom", "Deflexão da Perdição de Madeira", "Deflection of Wooden Doom", "A primeira estaca que atingiria seu coração se despedaça."),
  r(3, "essence-of-air", "Essência do Ar", "Essence of Air", "Uma poção que permite voar de forma limitada."),
  r(3, "firewalker", "Caminhante do Fogo", "Firewalker", "Você (e aliados) sofrem metade do dano de fogo pela noite."),
  r(3, "ward-against-lupines", "Proteção contra Lupinos", "Ward against Lupines", "Protege um objeto contra lobisomens."),
  r(3, "warding-circle-against-spirits", "Círculo de Proteção contra Espíritos", "Warding Circle against Spirits", "Um círculo que barra a passagem de espíritos."),
  r(4, "defense-of-the-sacred-haven", "Defesa do Refúgio Sagrado", "Defense of the Sacred Haven", "Protege o refúgio contra a luz do sol com uma escuridão mística."),
  r(4, "eyes-of-the-nighthawk", "Olhos do Falcão Noturno", "Eyes of the Nighthawk", "Possui uma ave de rapina e vê pelos olhos dela."),
  r(4, "incorporeal-passage", "Passagem Incorpórea", "Incorporeal Passage", "Fica incorpóreo e atravessa objetos, imune a dano físico."),
  r(4, "ward-against-cainites", "Proteção contra Cainitas", "Ward against Cainites", "Protege um objeto contra todos os vampiros, exceto você."),
  r(4, "warding-circle-against-lupines", "Círculo de Proteção contra Lupinos", "Warding Circle against Lupines", "Um círculo que barra a passagem de lobisomens."),
  r(5, "escape-to-true-sanctuary", "Fuga para o Verdadeiro Santuário", "Escape to True Sanctuary", "Viaja instantaneamente entre dois círculos preparados."),
  r(5, "heart-of-stone", "Coração de Pedra", "Heart of Stone", "O coração vira pedra: imune a estacas, mas frio e sem emoção."),
  r(5, "shaft-of-belated-dissolution", "Haste da Dissolução Tardia", "Shaft of Belated Dissolution", "Uma estaca que busca o coração e causa a Morte Final."),
  r(5, "warding-circle-against-cainites", "Círculo de Proteção contra Cainitas", "Warding Circle against Cainites", "Um círculo que barra a passagem de vampiros."),
];
export const ritualIndex = new Map(RITUALS.map((x) => [x.key, x]));

// ── Fórmulas de Alquimia de Sangue-Ralo ───────────────────────────

export const FORMULAS: RitualDef[] = [
  r(1, "far-reach", "Alcance Distante", "Far Reach", "Agarra, segura e empurra objetos ou pessoas (até 100 kg) com a mente."),
  r(1, "haze", "Névoa", "Haze", "Uma névoa que o acompanha: –2 dados para identificá-lo ou acertá-lo à distância."),
  r(1, "profane-hieros-gamos", "Hieros Gamos Profano", "Profane Hieros Gamos", "Muda o próprio gênero de forma completa, ao despertar."),
  r(2, "envelop", "Envolver", "Envelop", "Uma névoa que cega a vítima e sufoca mortais. (Nível 2 também falsifica poderes de nível 1.)"),
  r(3, "defractionate", "Desfracionar", "Defractionate", "Elixir que devolve o frescor a sangue fracionado de bolsas médicas. (Nível 3 falsifica poderes de nível 2.)"),
  r(4, "airborne-momentum", "Ímpeto Aéreo", "Airborne Momentum", "Voa ou flutua na velocidade de uma corrida. (Nível 4 falsifica poderes de nível 3.)"),
  r(5, "awaken-the-sleeper", "Despertar o Adormecido", "Awaken the Sleeper", "Elixir que desperta um vampiro do torpor. (Nível 5 falsifica poderes de nível 4.)"),
];
export const formulaIndex = new Map(FORMULAS.map((x) => [x.key, x]));
