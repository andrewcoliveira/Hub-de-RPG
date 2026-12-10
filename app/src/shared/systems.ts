// ══════════════════════════════════════════════════════════════════
//  Registro dos sistemas e ferramentas mostrados no hub.
//  Para um sistema novo: adicione um item aqui, crie src/systems/<sistema>/
//  e registre as páginas em site.config.mjs.
// ══════════════════════════════════════════════════════════════════

export type ToolKind = "ficha" | "recompensa";

export interface ToolDef {
  kind: ToolKind;
  title: string;
  desc: string;
  /** Endereço publicado, relativo à raiz do site. */
  href: string;
}

export interface SystemDef {
  key: string;
  name: string;
  tags: string[];
  desc: string;
  /** Variável CSS de cor do cartão (definida em hub.css). */
  color: string;
  /** Desenho do brasão do cartão (conteúdo de um <svg viewBox="0 0 120 120">). */
  banner: string;
  tools: ToolDef[];
}

export const TOOL_KINDS: { key: ToolKind | "all"; label: string }[] = [
  { key: "all", label: "Tudo" },
  { key: "ficha", label: "Fichas" },
  { key: "recompensa", label: "Recompensas" },
];

export const SYSTEMS: SystemDef[] = [
  {
    key: "imperio-de-jade",
    name: "Império de Jade",
    tags: ["Fantasia oriental", "d20"],
    desc: "Samurais, ninjas, shugenjas e youkai num império de honra e intriga.",
    color: "var(--sys-jade)",
    banner: '<circle cx="60" cy="60" r="44"/><circle cx="60" cy="60" r="16"/><path d="M60 16v28M60 76v28M16 60h28M76 60h28"/>',
    tools: [
      { kind: "ficha", title: "Criador de Fichas", desc: "Atributos, raça, classe, perícias e talentos passo a passo", href: "imperio-de-jade/ficha.html" },
      { kind: "recompensa", title: "Gerador de Recompensas", desc: "Riquezas e equipamentos aleatórios por ND", href: "imperio-de-jade/gerador.html" },
    ],
  },
  {
    key: "setimo-mar",
    name: "7º Mar",
    tags: ["Capa e espada", "d10"],
    desc: "Heróis, duelistas e piratas nas intrigas das nações de Théah.",
    color: "var(--sys-sea)",
    banner: '<circle cx="60" cy="60" r="44"/><path d="M60 22v76M42 40h36M60 98c-20 0-34-12-38-26M60 98c20 0 34-12 38-26"/><circle cx="60" cy="30" r="8"/>',
    tools: [
      { kind: "ficha", title: "Criador de Fichas", desc: "Traços, formações, perícias, vantagens e arcanos", href: "setimo-mar/index.html" },
    ],
  },
  {
    key: "ordem-paranormal",
    name: "Ordem Paranormal",
    tags: ["Terror investigativo", "d20"],
    desc: "Agentes da Ordo Realitas contra as entidades do Outro Lado: Sangue, Morte, Conhecimento, Energia e Medo.",
    color: "var(--sys-ordem)",
    banner: '<circle cx="60" cy="60" r="44"/><path d="M60 16v88M22 82l76-44M22 38l76 44"/><path d="M60 34l23 40H37z"/>',
    tools: [
      { kind: "ficha", title: "Criador de Fichas", desc: "Atributos, origem, classe e NEX, perícias, poderes e rituais", href: "ordem-paranormal/ficha.html" },
    ],
  },
  {
    key: "sacramento",
    name: "Sacramento",
    tags: ["Faroeste mineiro", "d6"],
    desc: "Pistoleiros, vigaristas e foragidos atrás de redenção no Oeste Selvagem de 1880 — com cafézin e pão de queijo.",
    color: "var(--sys-sacramento)",
    banner: '<circle cx="60" cy="60" r="44"/><path d="M60 22l9 22 24 2-18 15 6 23-21-13-21 13 6-23-18-15 24-2z"/>',
    tools: [
      { kind: "ficha", title: "Criador de Fichas", desc: "Atributos, antecedentes, habilidades, Redenção, montaria e equipamento", href: "sacramento/ficha.html" },
    ],
  },
  {
    key: "vampiro",
    name: "Vampiro: A Máscara",
    tags: ["Horror pessoal", "d10", "5ª edição"],
    desc: "Membros da Camarilla e Anarquistas lutando contra a Besta, a Segunda Inquisição e uns contra os outros.",
    color: "var(--sys-vampiro)",
    banner: '<path d="M60 18c-14 0-24 9-24 21 0 14 12 22 24 22s24-8 24-22c0-12-10-21-24-21z"/><path d="M60 61v40M60 78c-10-8-20-6-26 0 8 4 18 5 26 0zM60 90c10-8 20-6 26 0-8 4-18 5-26 0z"/>',
    tools: [
      { kind: "ficha", title: "Criador de Fichas", desc: "Clã, Atributos, Perícias, predador, Disciplinas, Vantagens e Convicções", href: "vampiro/ficha.html" },
    ],
  },
  {
    key: "scp-cthulhu",
    name: "SCP-Cthulhu",
    tags: ["Horror anômalo", "d100", "CoC 7e"],
    desc: "Agentes da Fundação SCP em 1920 ou na Era Moderna, com as regras de Call of Cthulhu: Sanidade, memes, antimemes e brechas de contenção.",
    color: "var(--sys-scp)",
    banner: '<circle cx="60" cy="60" r="44"/><circle cx="60" cy="60" r="12"/><path d="M60 16v22M51 30l9 10 9-10"/><g transform="rotate(120 60 60)"><path d="M60 16v22M51 30l9 10 9-10"/></g><g transform="rotate(240 60 60)"><path d="M60 16v22M51 30l9 10 9-10"/></g>',
    tools: [
      { kind: "ficha", title: "Criador de Fichas", desc: "Era, características, idade, Disrupção, Função, perícias, Aspectos e uniformes", href: "scp-cthulhu/ficha.html" },
    ],
  },
];
