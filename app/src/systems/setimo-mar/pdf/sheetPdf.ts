// ══════════════════════════════════════════════════════════════════
//  7º Mar — Ficha de herói em PDF preenchível, no visual do site
//  (dourado sobre preto, acento da Nação, serifa à la Georgia).
//  Bolinhas para marcar em Atributos e Perícias; Ferimentos e Espiral
//  da Morte para marcar; Pontos Heroicos, Favor e Fortuna; formações,
//  vantagens, arcano, feitiçaria, duelo, histórias com passos e notas.
// ══════════════════════════════════════════════════════════════════

import {
  CW, X0, check, color, createSheet, dotRow, ensure, featureGrid, field, finishSheet, heading, hline, label, labeled,
  makePalette, multiH, notes, pdfName, roundRect, svg, text, textArea, wrap, BOTTOM, newPage,
  type Ctx, type Feature, type FontSet, type Look, type Palette,
} from "@/shared/pdf/kit";
import {
  ADVANTAGES, ARCANA, BACKGROUNDS, DUELING_STYLES, NATIONS, SKILLS, SOCIETIES, SORCERY, TRAITS, skillFinal, traitFinal,
  type Ficha, type NationKey, type SchoolKey,
} from "../engine";

/** Acento por Nação (theme/tokens.css, [data-nation]); sem Nação = dourado. */
const NATION_ACCENT: Record<NationKey, string> = {
  avalon: "#3fa9a6", castilha: "#c8452b", sarmacia: "#d3a23c", eisen: "#9aa0a8", inismore: "#3fa066",
  montaigne: "#5f7fd6", terrasaltas: "#86a04e", ussura: "#5fa0c8", vesten: "#9a78c4", vodacce: "#c04f7d",
};

/** Tokens de theme/tokens.css: o site é sempre escuro; a Nação tinge o acento, o dourado é fixo. */
export function palette(nation: NationKey | null): Palette {
  return makePalette({
    bg: "#080b0c", surface: "#14120d", surface2: "#1e1a12", ink: "#ead8b4", inkSoft: "#a9986f", inkFaint: "#7d6f52",
    accent: (nation && NATION_ACCENT[nation]) || "#d8a84c", accent2: "#d8a84c", line: 0.16, strong: 0.3, soft: 0.18,
  });
}

const LOOK: Look = {
  label: { size: 5.4, spacing: 0.16 },
  heading: { size: 13, upper: false, spacing: 0.02, color: "ink", rule: "line", ruleWidth: 0.75 },
  card: { radius: 8, topBar: 3, bar: "accent2" },
  footer: "7º Mar · Ficha de herói",
};

/** Espiral da Morte (mesmos textos do Modo Jogo). */
const SPIRAL = [
  "Dado extra em Riscos próprios",
  "Vilões ganham 2 dados extras contra você",
  "Seus 10s explodem",
  "Desamparado",
];

const GOLD = color("#d8a84c");

/** Rosa dos ventos (✦ da marca do site). */
function mark(c: Ctx, x: number, top: number, size: number) {
  const a = c.pal.accent;
  svg(c, [
    { d: "M60 6l12 42 42 12-42 12-12 42-12-42L6 60l42-12z", fill: GOLD, stroke: GOLD, width: 1.5 },
    { d: "M60 30l6 24 24 6-24 6-6 24-6-24-24-6 24-6z", fill: c.pal.surface, stroke: a, width: 2 },
  ], x, top, size);
}

const DOT = 7.6;
function dots5(c: Ctx, name: string, value: number, right: number, y: number) {
  const w = 5 * (DOT + 2.6) - 2.6;
  dotRow(c, name, 5, right - w, y, DOT, { checked: value, gap: 2.6, mark: c.pal.accent, ring: c.pal.inkSoft });
  return w;
}

function header(c: Ctx, f: Ficha) {
  const { pal } = c;
  const top = c.y + 6;
  mark(c, X0, top, 54);
  const tx = X0 + 54 + 14, tw = X0 + CW - tx;
  label(c, "7º Mar · Ficha de herói", tx, top - 9, 6);
  field(c, "nome", f.concept.name, tx - 2, top - 40, tw, 29, { f: "title", size: 24, shrink: true });
  const nation = f.nation ? NATIONS[f.nation].label : "";
  field(c, "nacao", nation, tx - 2, top - 54, tw * 0.4, 13, { f: "bodyBold", size: 9, color: pal.accent, shrink: true });
  field(c, "conceito", f.concept.concept ? `“${f.concept.concept}”` : "", tx - 2, top - 67, tw, 13, { f: "italic", size: 8.6, color: pal.inkSoft, shrink: true });
  hline(c, tx, top - 67, tw, pal.line, 0.5, [1, 1.5]);
  c.y = top - 76;
  hline(c, X0, c.y, CW, pal.accent2, 1.2);
  c.y -= 12;
}

function meta(c: Ctx, f: Ficha) {
  const gap = 12, w = (CW - 3 * gap) / 4;
  const soc = f.society.key ? SOCIETIES[f.society.key]?.label ?? f.society.key : "";
  const cells: [string, string, string][] = [
    ["Jogador", "jogador", f.concept.player], ["Religião", "religiao", f.concept.religion], ["Sociedade", "sociedade", soc], ["Navio / tripulação", "navio", ""],
  ];
  cells.forEach(([lab, name, v], i) => labeled(c, lab, name, v, X0 + i * (w + gap), c.y, w));
  c.y -= 27 + 8;
}

function traits(c: Ctx, f: Ficha) {
  const { pal } = c;
  heading(c, "Atributos", "", X0, CW, 44);
  const gap = 7, w = (CW - 4 * gap) / 5, h = 38;
  TRAITS.forEach((t, i) => {
    const x = X0 + i * (w + gap);
    roundRect(c, x, c.y - h, w, h, 6, { fill: pal.surface2, stroke: pal.line, width: 0.6 });
    label(c, t.label, x + w / 2, c.y - 11, 5.8, undefined, "center");
    const dw = 5 * (DOT + 2.6) - 2.6;
    dots5(c, `atr_${t.key}`, traitFinal(f, t.key), x + w / 2 + dw / 2, c.y - h + 9);
  });
  c.y -= h + 14;
}

function skills(c: Ctx, f: Ficha) {
  const { pal } = c;
  const rows = Math.ceil(SKILLS.length / 3), rh = 14.5;
  heading(c, "Perícias", "", X0, CW, rows * rh + 6);
  const gap = 18, w = (CW - 2 * gap) / 3;
  const top = c.y;
  SKILLS.forEach((k, i) => {
    const x = X0 + Math.floor(i / rows) * (w + gap), y = top - (i % rows + 1) * rh;
    const v = skillFinal(f, k.key);
    hline(c, x, y, w, pal.line, 0.5, [0.8, 1.6]);
    text(c, k.label, x, y + 4, { f: v ? "bodyBold" : "body", size: 8, color: v ? pal.ink : pal.inkSoft });
    dots5(c, `per_${k.key}`, v, x + w, y + 2.6);
  });
  c.y = top - rows * rh - 14;
}

function trackers(c: Ctx, f: Ficha) {
  const { pal } = c;
  const p = f.play;
  heading(c, "Em jogo", "marque Ferimentos; a cada Ferimento Dramático, a Espiral da Morte avança", X0, CW, 110);
  const gap = 7, w = (CW - 2 * gap) / 3, h = 40;
  const tiles: [string, string, string][] = [
    ["Pontos Heroicos", "pontos_heroicos", String(p.pontosHeroicos)], ["Favor", "favor", String(p.favor)], ["Fortuna", "fortuna", String(p.fortuna)],
  ];
  tiles.forEach(([lab, name, v], i) => {
    const x = X0 + i * (w + gap);
    roundRect(c, x, c.y - h, w, h, 6, { fill: pal.surface2, stroke: pal.line, width: 0.6 });
    label(c, lab, x + w / 2, c.y - 10, 5.4, undefined, "center");
    field(c, name, v, x + 6, c.y - h + 5, w - 12, 22, { f: "display", size: 17, align: "center", color: pal.accent2 });
  });
  c.y -= h + 12;

  label(c, "Ferimentos", X0, c.y - 6, 5.8);
  const size = 10, g = 2.6, groupGap = 8;
  for (let i = 0; i < 20; i++) {
    const x = X0 + i * (size + g) + Math.floor(i / 5) * groupGap;
    check(c, `ferimento_${i + 1}`, i < p.ferimentos, x, c.y - 21, size, { ring: (i + 1) % 5 ? pal.inkSoft : pal.accent, mark: pal.accent });
  }
  const sx = X0 + 20 * (size + g) + 3 * groupGap + 24;
  label(c, "Espiral da Morte", sx, c.y - 6, 5.8);
  SPIRAL.forEach((t, i) => {
    const y = c.y - 21 - i * 13;
    check(c, `espiral_${i + 1}`, i < p.ferimentosDramaticos, sx, y, size, { ring: i === 3 ? pal.accent : pal.inkSoft, mark: pal.accent });
    text(c, `${i + 1}.  ${t}`, sx + size + 5, y + 2.4, { f: "body", size: 6.8, color: i === 3 ? pal.accent : pal.inkSoft });
  });
  c.y -= 21 + 4 * 13 + 10;
}

/** Linhas de campo (nome + observação) para listas curtas. */
function lines(c: Ctx, prefix: string, title: string, items: { name: string; obs: string }[], x: number, w: number, min: number) {
  const { pal } = c;
  const long = (s: string) => wrap(c, s, "body", 6.4, w * 0.58 - 4).length > 1;
  const rh = items.some((it) => long(it.obs)) ? multiH(c, "body", 5.4, 2) + 1 : 16;
  const total = Math.max(min, items.length + 2);
  heading(c, title, "", x, w);
  for (let i = 0; i < total; i++) {
    const it = items[i], y = c.y - rh;
    hline(c, x, y, w, pal.line, 0.5);
    field(c, `${prefix}_${i + 1}`, it?.name ?? "", x - 2, y + 1, w * 0.42, 14, { f: "bodyBold", size: 7.8, shrink: true });
    const obs = it?.obs ?? "";
    field(c, `${prefix}_${i + 1}_obs`, obs, x + w * 0.42, y + 0.5, w * 0.58, rh - 1, long(obs)
      ? { f: "body", size: 5.4, color: pal.inkSoft, multiline: true }
      : { f: "body", size: 6.4, color: pal.inkSoft, shrink: true });
    c.y = y;
  }
  return c.y;
}

function backgroundsAndAdvantages(c: Ctx, f: Ficha) {
  const gap = 18, w = (CW - gap) / 2;
  const bgs = f.backgrounds.map((k) => ({ name: BACKGROUNDS[k]?.label ?? k, obs: BACKGROUNDS[k]?.quirk ?? "" }));
  const advs = f.advantages.map((k) => ({ name: ADVANTAGES[k]?.label ?? k, obs: ADVANTAGES[k]?.desc ?? "" }));
  const n = Math.max(4, bgs.length + 2, advs.length + 2);
  ensure(c, 27 + n * 20);
  const top = c.y;
  const a = lines(c, "formacao", "Formações", bgs, X0, w, n);
  c.y = top;
  const b = lines(c, "vantagem", "Vantagens", advs, X0 + w + gap, w, n);
  c.y = Math.min(a, b) - 14;
}

function arcana(c: Ctx, f: Ficha) {
  const gap = 18, w = (CW - gap) / 2, size = 7.4;
  const v = f.arcana.virtude ? ARCANA[f.arcana.virtude] : null, h = f.arcana.hubris ? ARCANA[f.arcana.hubris] : null;
  const vt = v ? v.virtude : "", ht = h ? h.hubris : "";
  const n = Math.max(2, wrap(c, vt, "body", size, w - 4).length, wrap(c, ht, "body", size, w - 4).length);
  const hgt = n * c.font.body.heightAtSize(size) * 1.2 + 4;
  heading(c, "Arcano", "", X0, CW, 24 + hgt);
  const top = c.y;
  ([["Virtude", "virtude", v?.label ?? "", vt], ["Húbris", "hubris", h?.label ?? "", ht]] as const).forEach(([lab, name, title, desc], j) => {
    const x = X0 + j * (w + gap);
    label(c, lab, x, top - 6);
    field(c, `${name}_carta`, title, x + 40, top - 10, w - 40, 12, { f: "bodyBold", size: 8.4, color: c.pal.accent, shrink: true });
    textArea(c, name, desc, x, top - 14, w, { minLines: n, size });
  });
  c.y = top - 14 - hgt - 14;
}

function sorcery(c: Ctx, f: Ficha) {
  const school = f.sorcery.school ? SORCERY[f.sorcery.school as SchoolKey] : null;
  const list: Feature[] = school ? [...school.maiores, ...school.menores].filter((p) => f.sorcery.powers.includes(p.key)).map((p) => ({ title: p.nome, sub: school.maiores.includes(p) ? "maior" : "menor", desc: p.desc })) : [];
  if (!school && f.nation && !NATIONS[f.nation].feiticaria) return;
  featureGrid(c, "poder", list, school ? `Feitiçaria · ${school.label}` : "Feitiçaria", { note: school ? school.custo : "", blank: list.length % 2 ? 1 : 2 });
}

function dueling(c: Ctx, f: Ficha) {
  const d = f.dueling.style ? DUELING_STYLES[f.dueling.style] : null;
  ensure(c, 70);
  heading(c, "Estilo de Duelo", "", X0, CW, 30);
  labeled(c, "Estilo", "duelo_estilo", d?.label ?? "", X0, c.y, CW * 0.3);
  label(c, "Bônus", X0 + CW * 0.33, c.y - 6);
  const h = textArea(c, "duelo_bonus", d?.bonus ?? "", X0 + CW * 0.33, c.y - 9, CW * 0.67, { minLines: 2, size: 7.2 });
  c.y -= Math.max(27, h + 9) + 12;
}

function stories(c: Ctx, f: Ficha) {
  const { pal } = c;
  const list = [...f.stories.filter((s) => s.nome || s.final || s.passos.some((p) => p.texto)), { nome: "", final: "", recompensa: "", passos: [] }];
  list.forEach((st, i) => {
    const steps = Math.max(4, st.passos.length + 1), rh = 14;
    const need = 27 + 27 * 2 + steps * rh;
    if (i === 0) heading(c, "Histórias", "marque cada passo concluído", X0, CW, need - 27);
    else ensure(c, need - 27);
    const n = `historia_${i + 1}`;
    const gap = 12, w = (CW - gap) / 2;
    labeled(c, "Nome", n, st.nome, X0, c.y, w);
    labeled(c, "Recompensa", `${n}_recompensa`, st.recompensa, X0 + w + gap, c.y, w);
    c.y -= 27;
    labeled(c, "Final (objetivo)", `${n}_final`, st.final, X0, c.y, CW);
    c.y -= 27;
    for (let k = 0; k < steps; k++) {
      if (c.y - rh < BOTTOM) newPage(c);
      const p = st.passos[k], y = c.y - rh;
      check(c, `${n}_passo_${k + 1}_feito`, !!p?.feito, X0, y + 2.4, 9, { mark: pal.accent });
      field(c, `${n}_passo_${k + 1}`, p?.texto ?? "", X0 + 14, y + 1, CW - 14, rh - 2, { f: "body", size: 7.6, shrink: true });
      hline(c, X0 + 14, y + 1, CW - 14, pal.line, 0.5);
      c.y = y;
    }
    c.y -= 14;
  });
}

function finalTouches(c: Ctx, f: Ficha) {
  const ft = f.finalTouches;
  const gap = 12, w = (CW - gap) / 2;
  ensure(c, 70);
  heading(c, "Toques finais", "", X0, CW, 30);
  const top = c.y;
  label(c, "Reputação", X0, top - 6);
  const a = textArea(c, "reputacao", ft.reputacoes.join(", "), X0, top - 9, w, { minLines: 2, size: 7.4 });
  label(c, "Idiomas", X0 + w + gap, top - 6);
  const b = textArea(c, "idiomas", ft.idiomas.join(", "), X0 + w + gap, top - 9, w, { minLines: 2, size: 7.4 });
  c.y = top - 9 - Math.max(a, b) - 14;
}

export async function buildSheetPdf(f: Ficha, fonts: FontSet): Promise<Uint8Array> {
  const name = f.concept.name.trim();
  const c = await createSheet({
    fonts, pal: palette(f.nation), look: LOOK,
    title: name ? `Ficha de herói — ${name}` : "Ficha de herói", subject: "7º Mar · Ficha de herói preenchível",
  });
  header(c, f);
  meta(c, f);
  traits(c, f);
  skills(c, f);
  trackers(c, f);
  backgroundsAndAdvantages(c, f);
  arcana(c, f);
  sorcery(c, f);
  dueling(c, f);
  stories(c, f);
  finalTouches(c, f);
  notes(c, "aliados, vilões, dívidas e segredos", f.play.notas);
  return finishSheet(c, name);
}

export const pdfFileName = (f: Ficha) => pdfName(f.concept.name, "heroi", "ficha-7-mar");
