// ══════════════════════════════════════════════════════════════════
//  SCP-CTHULHU — Equipamento (cap. 6): armas, proteções, uniformes e
//  o catálogo da Fundação (tecnologia, memética, antimemética, taumaturgia)
// ══════════════════════════════════════════════════════════════════

import type { Era } from "./core";

type EraTag = Era | "ambas";
export const inEra = (tag: EraTag, era: Era | null): boolean => tag === "ambas" || era === null || tag === era;

export interface WeaponDef {
  key: string;
  label: string;
  skill: string;
  damage: string;
  range: string;
  attacks: string;
  ammo: string;
  era: EraTag;
}

export const WEAPONS: WeaponDef[] = [
  { key: "faca", label: "Faca de combate", skill: "lutar:briga", damage: "1D4+2+BD", range: "Toque", attacks: "1", ammo: "—", era: "ambas" },
  { key: "cassetete", label: "Cassetete", skill: "lutar:briga", damage: "1D6+BD", range: "Toque", attacks: "1", ammo: "—", era: "ambas" },
  { key: "revolver", label: "Revólver .38", skill: "armas:pistolas", damage: "1D10", range: "15 m", attacks: "1 (3)", ammo: "6", era: "ambas" },
  { key: "pistola45", label: "Pistola .45 automática", skill: "armas:pistolas", damage: "1D10+2", range: "15 m", attacks: "1 (3)", ammo: "7", era: "ambas" },
  { key: "pistola9", label: "Pistola 9 mm", skill: "armas:pistolas", damage: "1D10", range: "15 m", attacks: "1 (3)", ammo: "15", era: "moderna" },
  { key: "espingarda", label: "Espingarda calibre 12", skill: "armas:rifles", damage: "4D6 / 2D6 / 1D6", range: "10 / 20 / 50 m", attacks: "1 ou 2", ammo: "2", era: "ambas" },
  { key: "rifle", label: "Rifle de ferrolho .30-06", skill: "armas:rifles", damage: "2D6+4", range: "110 m", attacks: "1", ammo: "5", era: "ambas" },
  { key: "thompson", label: "Submetralhadora Thompson", skill: "armas:submetralhadora", damage: "1D10+2", range: "20 m", attacks: "1 ou rajada", ammo: "20/30/50", era: "1920" },
  { key: "fuzil", label: "Fuzil de assalto 5,56 mm", skill: "armas:rifles", damage: "2D6", range: "110 m", attacks: "1 ou rajada", ammo: "30", era: "moderna" },
  { key: "taser", label: "Taser", skill: "armas:pistolas", damage: "1D3 + atordoamento", range: "5 m", attacks: "1", ammo: "1", era: "moderna" },
  { key: "granada", label: "Granada de fragmentação", skill: "arremessar", damage: "4D10 em 3 m", range: "Arremesso", attacks: "1", ammo: "—", era: "ambas" },
];

export const weaponIndex = new Map(WEAPONS.map((w) => [w.key, w]));

/** Ataque desarmado, sempre presente na ficha. */
export const UNARMED: WeaponDef = { key: "desarmado", label: "Desarmado", skill: "lutar:briga", damage: "1D3+BD", range: "Toque", attacks: "1", ammo: "—", era: "ambas" };

export interface ArmorDef { key: string; label: string; armor: string; era: EraTag }

export const ARMORS: ArmorDef[] = [
  { key: "couro", label: "Casaco de couro grosso", armor: "1", era: "ambas" },
  { key: "aco", label: "Colete de aço pesado", armor: "3, MOV −1", era: "1920" },
  { key: "balistico", label: "Colete balístico leve", armor: "5 contra balas", era: "moderna" },
  { key: "tatico", label: "Colete tático com placas e capacete", armor: "8 contra balas, 4 contra cortes; MOV −1", era: "moderna" },
];

export const armorIndex = new Map(ARMORS.map((a) => [a.key, a]));

export interface UniformDef { key: string; label: string; sus: number; conceal: string; special: string; era: EraTag }

export const UNIFORMS: UniformDef[] = [
  { key: "civil", label: "Roupa civil", sus: 0, conceal: "P", special: "", era: "ambas" },
  { key: "terno", label: "Terno de negócios", sus: 0, conceal: "M", special: "SUS −3 em escritórios.", era: "ambas" },
  { key: "turista", label: "Turista", sus: 1, conceal: "M", special: "", era: "ambas" },
  { key: "sobretudo", label: "Sobretudo / capa de chuva", sus: 3, conceal: "G, G", special: "", era: "ambas" },
  { key: "jaleco", label: "Jaleco", sus: 2, conceal: "P", special: "SUS ignorado em hospitais e laboratórios.", era: "ambas" },
  { key: "macacao", label: "Macacão de manutenção", sus: 3, conceal: "M, M", special: "SUS só conta se alguém falar com o agente.", era: "ambas" },
  { key: "seguranca", label: "Uniforme de segurança", sus: 4, conceal: "M, G", special: "SUS −3 com civis em prédios.", era: "ambas" },
  { key: "combate", label: "Uniforme de combate", sus: 4, conceal: "G, G", special: "1 dado de bônus em Furtividade na vegetação.", era: "ambas" },
  { key: "laranja", label: "Macacão laranja Classe-D", sus: 5, conceal: "—", special: "1 dado de penalidade em Furtividade.", era: "moderna" },
  { key: "nbq", label: "Traje de proteção NBQ", sus: 6, conceal: "M", special: "Imune a gases e esporos por 2 horas.", era: "moderna" },
  { key: "smoking", label: "Fraque / smoking", sus: 2, conceal: "P", special: "SUS −3 em festas e eventos formais.", era: "ambas" },
];

export const uniformIndex = new Map(UNIFORMS.map((u) => [u.key, u]));

export const SUS_EFFECTS: { sus: string; reaction: string; effect: string }[] = [
  { sus: "0 ou menos", reaction: "Ninguém nota nem lembra.", effect: "Nenhum." },
  { sus: "1", reaction: "Alguns olham duas vezes.", effect: "Nenhum." },
  { sus: "2", reaction: "Destaca-se na multidão; revistado em portos e estações.", effect: "1 dado de penalidade." },
  { sus: "3", reaction: "Pessoas ficam nervosas e lembram do agente.", effect: "1 dado de penalidade; testemunhas descrevem o agente." },
  { sus: "4", reaction: "Pessoas saem do local; autoridades questionam.", effect: "2 dados de penalidade." },
  { sus: "5 ou mais", reaction: "Pânico, polícia a caminho.", effect: "Testes sociais com civis falham automaticamente." },
];

export type CatalogKind = "tecnologia" | "memetico" | "antimemetico" | "taumaturgico";

export interface CatalogItem {
  label: string;
  kind: CatalogKind;
  desc: string;
  era: EraTag;
  /** Nível de Segurança para requisitar sem Favor (undefined = sem controle). */
  control?: number;
}

export const CATALOG_KINDS: { key: CatalogKind; label: string }[] = [
  { key: "tecnologia", label: "Tecnologia da Fundação" },
  { key: "memetico", label: "Equipamentos meméticos" },
  { key: "antimemetico", label: "Equipamentos antimeméticos" },
  { key: "taumaturgico", label: "Itens taumatúrgicos" },
];

export const CATALOG: CatalogItem[] = [
  { label: "Amnésico Classe A", kind: "tecnologia", desc: "Apaga as últimas 1D6 horas. Comprimido, spray ou injeção. Resistir: CON Difícil.", era: "moderna", control: 1 },
  { label: "Amnésico Classe B", kind: "tecnologia", desc: "Apaga até uma semana, de forma seletiva com entrevista de 1 hora. Resistir: CON Extremo.", era: "moderna", control: 2 },
  { label: "Amnésico Classe C", kind: "tecnologia", desc: "Apaga anos ou reescreve a identidade. Exige internamento. Sem teste para resistir. Efeito colateral: INT −5.", era: "moderna", control: 3 },
  { label: "Gás amnésico de área", kind: "tecnologia", desc: "Classe A em um raio de 20 m. Afeta agentes sem máscara.", era: "moderna", control: 3 },
  { label: "Elixir de Lete", kind: "tecnologia", desc: "Amnésico à base de ópio e hipnose. Apaga 1D6 horas. Resistir: CON Regular. Efeito colateral: sonolência por 1D6 horas.", era: "1920", control: 1 },
  { label: "Âncora de Realidade Scranton (portátil)", kind: "tecnologia", desc: "Alterações de realidade num raio de 10 m recebem 2 dados de penalidade. Bateria de 1 hora.", era: "moderna", control: 4 },
  { label: "Contador Kant", kind: "tecnologia", desc: "Mede a estabilidade local da realidade em Humes. Anomalística interpreta a leitura.", era: "moderna", control: 2 },
  { label: "Sinal de recontenção", kind: "tecnologia", desc: "Rastreador de alta potência para marcar anomalias móveis.", era: "moderna", control: 2 },
  { label: "Kit de contenção de campo", kind: "tecnologia", desc: "Correntes, lacres, caixas de chumbo, sacos opacos. 1 dado de bônus em ações de contenção simples.", era: "ambas", control: 1 },
  { label: "Inoculação memética", kind: "memetico", desc: "Padrão visual mostrado ou tatuado. Imunidade total ao agente de morte de um Site específico.", era: "ambas", control: 2 },
  { label: "Filtro cognitivo", kind: "memetico", desc: "Óculos ou lente de câmera: 1 dado de bônus em RM contra cognitoperigos visuais.", era: "ambas", control: 1 },
  { label: "Protetor auricular de fase", kind: "memetico", desc: "1 dado de bônus em RM contra cognitoperigos sonoros. Escutar −20.", era: "moderna", control: 1 },
  { label: "Pílulas de imunidade memética", kind: "memetico", desc: "Imunidade a memes de Potência até Forte por 24 horas. Efeito colateral: 1 dado de penalidade em INT e tontura.", era: "moderna", control: 3 },
  { label: "Cartão calmante", kind: "memetico", desc: "1 dado de bônus em Persuasão ou Psicologia com testemunhas; anula pânico de Potência Fraca.", era: "ambas", control: 1 },
  { label: "Selo memético de documento", kind: "memetico", desc: "Leitores sem autorização testam RM (Difícil): falha causa enxaqueca e esquecimento.", era: "ambas", control: 2 },
  { label: "Granada memética de atordoamento", kind: "memetico", desc: "Pulso em 10 m: RM Difícil ou atordoado por 1D6 rodadas. Atinge aliados sem filtro.", era: "moderna", control: 3 },
  { label: "Placa de agente de morte", kind: "memetico", desc: "Defesa de perímetro. Potência Absoluta contra não inoculados. Fora de Sites exige ordem de Nível 4.", era: "ambas", control: 4 },
  { label: "Contrameme", kind: "memetico", desc: "Vacina conceitual sob medida: 2 dados de bônus contra um meme. Criar exige Memética Difícil (1D6 dias).", era: "ambas", control: 2 },
  { label: "Pigmento memético (kit de pintura)", kind: "memetico", desc: "Pintar um agente memético simples em campo com Memética e Arte e Ofício.", era: "ambas", control: 2 },
  { label: "Mnésico leve", kind: "antimemetico", desc: "1 dado de bônus em testes de Retenção por 6 horas.", era: "moderna", control: 2 },
  { label: "Mnésico forte", kind: "antimemetico", desc: "2 dados de bônus em Retenção por 2 horas. Depois, teste de CON ou 1D3 de dano e alucinações.", era: "moderna", control: 3 },
  { label: "Mnésico experimental", kind: "antimemetico", desc: "Permite testar Retenção contra Potência Absoluta (Extrema). Cada dose custa 1/1D6 SAN.", era: "moderna", control: 4 },
  { label: "Tônico de Mnemósine", kind: "antimemetico", desc: "Versão 1920 do mnésico leve: 1 dado de bônus em Retenção por 3 horas. Instável.", era: "1920", control: 2 },
  { label: "Diário-âncora", kind: "antimemetico", desc: "Reler permite repetir o teste de Retenção com 1 dado de bônus.", era: "ambas", control: 0 },
  { label: "Gravador de verificação", kind: "antimemetico", desc: "Revisar a gravação revela lacunas: Encontrar mostra que algo foi esquecido.", era: "ambas", control: 1 },
  { label: "Manto antimemético", kind: "antimemetico", desc: "Quem não tem mnésico precisa de INT Difícil para notar o usuário. 1 SAN por hora de uso.", era: "moderna", control: 4 },
  { label: "Etiqueta antimemética", kind: "antimemetico", desc: "O objeto é ignorado: uma arma etiquetada não conta para o SUS. Revistas exigem Encontrar Extremo.", era: "moderna", control: 2 },
  { label: "Fita de quarentena conceitual", kind: "antimemetico", desc: "Pessoas sem autorização não pensam em entrar. POD Extremo para ignorar.", era: "moderna", control: 3 },
  { label: "Memorando autoapagável", kind: "antimemetico", desc: "Quem não tem a inoculação correta esquece o conteúdo ao terminar de ler.", era: "moderna", control: 3 },
  { label: "Giz ritual", kind: "taumaturgico", desc: "1 dado de bônus em Taumaturgia para rituais de banimento ou proteção.", era: "ambas" },
  { label: "Amuleto de sal e ferro", kind: "taumaturgico", desc: "Entidades espirituais menores precisam de teste de POD para tocar o portador.", era: "ambas" },
  { label: "Bateria de PM (cristal carregado)", kind: "taumaturgico", desc: "Armazena até 5 PM para rituais. Recarregar exige um ritual de 1 hora.", era: "ambas" },
];

export const EVERYDAY_SLOTS = 5;
