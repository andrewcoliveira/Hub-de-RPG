// ══════════════════════════════════════════════════════════════════
//  Ficha de Sacramento RPG em PDF preenchível, no visual do site
//  (cartaz de "procurado": Rye, Bitter, Courier Prime, moldura dupla,
//  estrela de xerife). Campos para tudo que muda em jogo: nível e XP,
//  atributos, condições, Círculos de Dor e de Vida para marcar,
//  antecedentes, habilidades, redenção, armas, itens, dinheiro,
//  recompensa, montaria, descrição e anotações.
// ══════════════════════════════════════════════════════════════════

import {
  CW, X0, check, color, createSheet, dotRow, ensure, featureGrid, field, finishSheet, heading, hline, label, labeled,
  makePalette, newPage, notes, paragraph, pdfName, ring, roundRect, stamp, svg, tableHead, text, textArea, wrap, BOTTOM,
  type Ctx, type Feature, type FontSet, type Look, type Palette, type PdfTheme,
} from "@/shared/pdf/kit";
import {
  ANTECEDENTS, ATTRS, CUSTOM_TRAIL, FIDELITY, PAIN_TABLE, antecedentRoll, conditions, damageText, fmtLines, fmtMoney, isRedeemed,
  moneyLeft, mountStats, ownedItems, packing, scaleAt, skillIndex, trailIndex, type SacramentoState,
} from "../engine";

/** Mesmos tokens de styles/sacramento.css. */
export function palette(theme: PdfTheme): Palette {
  return makePalette(theme === "dark"
    ? { bg: "#17110b", surface: "#211912", surface2: "#2b2118", ink: "#f1e3c6", inkSoft: "#c2ad8c", inkFaint: "#8a7559", accent: "#e0773f", accent2: "#e4b65c", line: 0.1, strong: 0.22, soft: 0.16 }
    : { bg: "#efe3c8", surface: "#faf3e1", surface2: "#eadcbd", ink: "#2b1d12", inkSoft: "#6a5440", inkFaint: "#9a8468", accent: "#a3401c", accent2: "#8f6514", line: 0.14, strong: 0.28, soft: 0.12 });
}

/** --vida e --dor do site. */
const circleColors = (theme: PdfTheme) => theme === "dark"
  ? { vida: color("#f0675b"), dor: color("#c9b293") }
  : { vida: color("#8c1c13"), dor: color("#5b4a3a") };

const LOOK: Look = {
  label: { size: 5.4, spacing: 0.16 },
  heading: { size: 12.5, upper: false, spacing: 0.1, color: "ink", rule: "line", ruleWidth: 0.75 },
  card: { radius: 1.5, topBar: 0, double: true },
  footer: "Sacramento RPG · Ficha de personagem",
};

interface Sac extends Ctx { circ: { vida: ReturnType<typeof color>; dor: ReturnType<typeof color> } }

/** Estrela de xerife (mesmo SVG de SacramentoShell). */
function star(c: Ctx, x: number, top: number, size: number) {
  const g = c.pal.accent2;
  svg(c, [
    { d: ring(60, 60, 54), stroke: g, width: 2, dash: [2, 7] },
    { d: "M60 14l12 30 32 2-25 20 9 31-28-18-28 18 9-31-25-20 32-2z", stroke: g, width: 3 },
    ...[[60, 14], [104, 46], [88, 97], [32, 97], [16, 46]].map(([cx, cy]) => ({ d: ring(cx, cy, 5), fill: g })),
    { d: ring(60, 60, 13), stroke: g, width: 2.5 },
  ], x, top, size);
}

function doubleRule(c: Ctx, y: number) {
  hline(c, X0, y, CW, c.pal.ink, 0.8);
  hline(c, X0, y - 2.4, CW, c.pal.ink, 0.8);
}

function header(c: Sac, s: SacramentoState) {
  const { pal } = c;
  const top = c.y + 6;
  star(c, X0, top, 58);
  const tx = X0 + 58 + 14, stampW = 64;
  const tw = X0 + CW - stampW - 18 - tx;
  label(c, "Sacramento RPG · Ficha de personagem", tx, top - 9, 6);
  field(c, "nome", s.name, tx - 2, top - 41, tw, 29, { f: "title", size: 23, shrink: true });
  field(c, "conceito", s.concept ? `“${s.concept}”` : "", tx - 2, top - 56, tw, 13, { f: "italic", size: 9, color: pal.inkSoft, shrink: true });
  hline(c, tx, top - 56, tw - 2, pal.line, 0.5, [1, 1.5]);
  stamp(c, {
    cx: X0 + CW - stampW / 2 - 4, cy: top - 32, w: stampW, h: 58, deg: 3, color: pal.accent, caption: "Nível", captionFont: "type",
    name: "nivel", value: String(s.level), size: 24, sub: { name: "xp", value: `${s.xp} XP`, size: 7.4 },
  });
  c.y = top - 72;
  doubleRule(c, c.y);
  c.y -= 12;
}

function meta(c: Sac, s: SacramentoState) {
  const gap = 12, w = (CW - 2 * gap) / 3;
  const cells: [string, string, string][] = [["Jogador", "jogador", ""], ["Dinheiro", "dinheiro", fmtMoney(moneyLeft(s))], ["Recompensa pela cabeça", "recompensa", "$0"]];
  cells.forEach(([lab, name, v], i) => labeled(c, lab, name, v, X0 + i * (w + gap), c.y, w));
  c.y -= 27 + 8;
}

/** Atributos (caixas com borda) e condições (fichas em surface-2). */
function stats(c: Sac, s: SacramentoState) {
  const { pal } = c;
  const cond = conditions(s);
  heading(c, "Atributos");
  const gap = 8, w = (CW - 3 * gap) / 4, h = 42;
  ATTRS.forEach((a, i) => {
    const x = X0 + i * (w + gap);
    roundRect(c, x, c.y - h, w, h, 1.5, { stroke: pal.lineStrong, width: 1.1 });
    label(c, a.label, x + w / 2, c.y - 11, 5.6, undefined, "center");
    field(c, `atr_${a.key}`, String(s.attrs[a.key]), x + 4, c.y - h + 4, w - 8, 24, { f: "display", size: 20, align: "center" });
  });
  c.y -= h + 10;
  heading(c, "Condições");
  const tiles: [string, string, string, string?][] = [
    ["Movimentos", "movimentos", String(cond.movimentos)],
    ["Ações de Combate", "acoes", String(cond.acoes)],
    ["Defesa", "defesa", String(cond.defesa), cond.defesaFuria !== null ? `${cond.defesaFuria} com Fúria` : ""],
    ["Iniciativa", "iniciativa", cond.iniciativa],
  ];
  tiles.forEach(([lab, name, v, sub], i) => {
    const x = X0 + i * (w + gap), long = name === "iniciativa";
    roundRect(c, x, c.y - h, w, h, 8, { fill: pal.surface2 });
    label(c, lab, x + w / 2, c.y - 10, 5.4, undefined, "center");
    if (long) {
      field(c, name, v, x + 4, c.y - h + 5, w - 8, 26, { f: "body", size: 7.6, align: "center", multiline: true });
    } else {
      field(c, name, v, x + 4, c.y - h + (sub !== undefined ? 11 : 5), w - 8, 22, { f: "display", size: 17, align: "center" });
      if (sub !== undefined) field(c, `${name}_obs`, sub, x + 4, c.y - h + 2, w - 8, 10, { f: "body", size: 6.4, color: pal.inkSoft, align: "center", shrink: true });
    }
  });
  c.y -= h + 12;
}

/** Círculos de Dor e de Vida (para marcar) e antecedentes. */
function circlesAndAntecedents(c: Sac, s: SacramentoState) {
  const { pal } = c;
  const cond = conditions(s);
  const gap = 18, w = (CW - gap) / 2, size = 12;
  ensure(c, 210);
  const top = c.y;
  heading(c, "Círculos de Dor", "marque o que sofrer", X0, w);
  dotRow(c, "dor", cond.dor, X0, c.y - size, size, { ring: c.circ.dor, mark: c.circ.dor });
  c.y -= size + 8;
  label(c, "Ao sofrer Dor, role 1d6:", X0, c.y - 5);
  c.y -= 10;
  const kw = 62;
  PAIN_TABLE.forEach((p) => {
    text(c, `${p.roll}. ${p.name}`, X0, c.y - 6.6, { f: "bodyBold", size: 6.6 });
    c.y -= paragraph(c, p.effect, X0 + kw, c.y, w - kw, { f: "body", size: 6.6, color: pal.inkSoft, lh: 8.4 }) + 1;
  });
  c.y -= 10;
  const extra = 4;
  heading(c, "Círculos de Vida", `${cond.vida} no total`, X0, w);
  const perRow = Math.floor((w + 3) / (size + 3));
  const total = cond.vida + extra;
  for (let row = 0; row * perRow < total; row++) {
    const n = Math.min(perRow, total - row * perRow);
    for (let i = 0; i < n; i++) {
      const k = row * perRow + i;
      check(c, `vida_${k + 1}`, false, X0 + i * (size + 3), c.y - size, size, { shape: "dot", ring: k < cond.vida ? c.circ.vida : pal.lineStrong, mark: c.circ.vida });
    }
    c.y -= size + 4;
  }
  text(c, "Aros claros: Círculos extras, para quando a Vida aumentar.", X0, c.y - 7, { f: "body", size: 6, color: pal.inkFaint });
  const leftEnd = c.y - 14;

  const rx = X0 + w + gap;
  c.y = top;
  heading(c, "Antecedentes", "", rx, w);
  const t = tableHead(c, [["Antecedente", 2.6], ["Pontos", 0.6], ["Teste", 1]], rx, c.y, w);
  let y = c.y - 13;
  const rh = 17;
  ANTECEDENTS.forEach((a) => {
    const roll = antecedentRoll(s, a.key);
    hline(c, rx, y - rh, w, pal.line, 0.5);
    text(c, a.label, t.xs[0] + 4, y - 8, { f: s.antecedents[a.key] ? "bodyBold" : "body", size: 7.6 });
    if (roll.best.length) text(c, `2d6 (${roll.best.map((b) => b.skill).join(", ")})`, t.xs[0] + 4, y - 14.5, { f: "body", size: 5.6, color: pal.inkFaint });
    field(c, `ant_${a.key}`, String(s.antecedents[a.key]), t.xs[1] + 2, y - rh + 2, t.ws[1] - 4, 13, { f: "display", size: 10.5, align: "center" });
    field(c, `ant_${a.key}_teste`, roll.text, t.xs[2] + 2, y - rh + 2, t.ws[2] - 4, 13, { f: "type", size: 8.4, align: "center", shrink: true });
    y -= rh;
  });
  text(c, "Sucesso com resultado igual ou maior que o NA (normalmente 6).", rx, y - 9, { f: "body", size: 6.2, color: pal.inkFaint });
  c.y = Math.min(leftEnd, y - 16);
}

function skills(c: Sac, s: SacramentoState) {
  const list: Feature[] = [...new Set(s.skills)].map((k) => {
    const def = skillIndex.get(k)!, n = s.skills.filter((x) => x === k).length, sc = scaleAt(def, s.level);
    return { title: `${def.name}${n > 1 ? ` ×${n}` : ""}`, sub: sc ? `${def.scale!.title}: ${sc}` : "", desc: def.desc };
  });
  featureGrid(c, "habilidade", list, "Habilidades", { blank: list.length % 2 ? 3 : 2 });
}

function redemption(c: Sac, s: SacramentoState) {
  const { pal } = c;
  const r = s.redemption;
  const trail = !r.trail ? "" : r.trail === CUSTOM_TRAIL ? "Trilha própria" : trailIndex.get(r.trail)!.label;
  const rh = 15;
  ensure(c, 27 + 34 + 6 * rh);
  heading(c, "Redenção", isRedeemed(s) ? "redimido" : "marque cada passo cumprido");
  label(c, "Trilha", X0, c.y - 6);
  field(c, "redencao_trilha", trail, X0 - 2, c.y - 21, CW * 0.3, 14, { f: "display", size: 10, shrink: true });
  label(c, "Premissa", X0 + CW * 0.32, c.y - 6);
  const pw = CW * 0.68;
  const lines = Math.max(1, Math.min(2, wrap(c, r.premise, "italic", 7.6, pw - 4).length));
  field(c, "redencao_premissa", r.premise, X0 + CW * 0.32 - 2, c.y - 10 - lines * 10.5 - 2, pw + 2, lines * 10.5 + 2, { f: "italic", size: 7.6, color: pal.inkSoft, multiline: lines > 1 });
  hline(c, X0, c.y - 21, CW * 0.3 - 4, pal.line, 0.5);
  c.y -= Math.max(27, 14 + lines * 10.5) + 4;
  r.steps.forEach((st, i) => {
    const y = c.y - rh;
    check(c, `passo_${i + 1}_feito`, r.done[i], X0, y + 3, 9, { ring: pal.inkSoft, mark: pal.accent });
    text(c, `${i + 1}.`, X0 + 14, y + 5, { f: "type", size: 8, color: pal.inkFaint });
    field(c, `passo_${i + 1}`, st, X0 + 26, y + 2, CW - 26, 13, { f: "body", size: 7.6, shrink: true });
    hline(c, X0 + 26, y + 2, CW - 26, pal.line, 0.5);
    c.y = y;
  });
  c.y -= 14;
}

function gear(c: Sac, s: SacramentoState) {
  const { pal } = c;
  const owned = ownedItems(s);
  const lines = packing(s).lines;
  const weapons = owned.filter((x) => x.def.damage), items = owned.filter((x) => !x.def.damage);
  const gap = 18, w = (CW - gap) / 2, rh = 15;
  const wRows = Math.max(4, weapons.length + 2), iRows = Math.max(6, items.length + 3);
  ensure(c, 27 + 13 + Math.min(Math.max(wRows, iRows), 8) * rh);
  const top = c.y;
  heading(c, "Armas", "", X0, w);
  const t = tableHead(c, [["Arma", 1.6], ["Dano", 1.7], ["Balas", 0.8]], X0, c.y, w);
  let y = c.y - 13;
  for (let i = 0; i < wRows; i++) {
    const x = weapons[i], n = `arma_${i + 1}`;
    hline(c, X0, y - rh, w, pal.line, 0.5);
    field(c, n, x ? `${x.def.name}${x.qty > 1 ? ` ×${x.qty}` : ""}` : "", t.xs[0] + 2, y - rh + 1, t.ws[0] - 3, rh - 2, { f: "bodyBold", size: 7.6, shrink: true });
    field(c, `${n}_dano`, x ? [damageText(x.def.damage), x.def.damage2 ? damageText(x.def.damage2) : ""].filter(Boolean).join(" / ") : "", t.xs[1] + 2, y - rh + 1, t.ws[1] - 3, rh - 2, { f: "body", size: 7, shrink: true });
    field(c, `${n}_balas`, x ? x.def.bullets ?? "—" : "", t.xs[2] + 2, y - rh + 1, t.ws[2] - 3, rh - 2, { f: "type", size: 7, shrink: true });
    y -= rh;
  }
  const leftEnd = y - 10;

  const rx = X0 + w + gap;
  c.y = top;
  heading(c, "Itens", "espaço na mochila", rx, w);
  const it = tableHead(c, [["Item", 3], ["Espaço", 1]], rx, c.y, w);
  y = c.y - 13;
  for (let i = 0; i < iRows; i++) {
    const x = items[i], n = `item_${i + 1}`;
    hline(c, rx, y - rh, w, pal.line, 0.5);
    field(c, n, x ? `${x.def.name}${x.qty > 1 ? ` ×${x.qty}` : ""}` : "", it.xs[0] + 2, y - rh + 1, it.ws[0] - 3, rh - 2, { f: "body", size: 7.4, shrink: true });
    field(c, `${n}_espaco`, x ? x.def.cat === "roupas" ? "vestida" : fmtLines(lines.get(x.def.key) ?? 0) : "", it.xs[1] + 2, y - rh + 1, it.ws[1] - 3, rh - 2, { f: "type", size: 7, align: "center", shrink: true });
    y -= rh;
  }
  c.y = Math.min(leftEnd, y - 10);
}

function mount(c: Sac, s: SacramentoState) {
  const on = s.mount.enabled, m = mountStats(s);
  ensure(c, 27 + 27 * 2 + 40);
  heading(c, "Montaria", on ? "" : "para quando conseguir uma");
  const gap = 12, w = (CW - 3 * gap) / 4;
  const cells: [string, string, string][] = [
    ["Nome", "montaria_nome", on ? s.mount.name : ""], ["Tipo", "montaria_tipo", on ? s.mount.kind : ""],
    ["Potência", "montaria_potencia", on ? String(m.potencia) : ""], ["Resistência", "montaria_resistencia", on ? String(m.resistencia) : ""],
  ];
  cells.forEach(([lab, name, v], i) => labeled(c, lab, name, v, X0 + i * (w + gap), c.y, w));
  c.y -= 27;
  labeled(c, "Teste de Potência", "montaria_teste", on ? m.teste : "", X0, c.y, w);
  labeled(c, "Fidelidade", "montaria_fidelidade", on ? `${s.mount.fidelidade}: ${FIDELITY[s.mount.fidelidade]}` : "", X0 + w + gap, c.y, CW - w - gap);
  c.y -= 27 + 4;
  const size = 11;
  label(c, "Dor", X0, c.y - 8);
  dotRow(c, "montaria_dor", m.dor, X0 + 22, c.y - 11, size, { ring: c.circ.dor, mark: c.circ.dor });
  const vx = X0 + CW / 2;
  label(c, "Vida", vx, c.y - 8);
  const vida = on ? m.vida : 6;
  dotRow(c, "montaria_vida", vida + 3, vx + 24, c.y - 11, size, { solid: vida, ring: c.circ.vida, mark: c.circ.vida });
  c.y -= size + 16;
}

function description(c: Sac, s: SacramentoState) {
  const gap = 18, w = (CW - gap) / 2, size = 7.4;
  const d = s.details;
  const lines = Math.max(4, wrap(c, d.aparencia, "body", size, w - 4).length, wrap(c, d.historia, "body", size, w - 4).length);
  const h = lines * c.font.body.heightAtSize(size) * 1.2 + 4;
  heading(c, "Descrição", "", X0, CW, h + 12);
  const top = c.y;
  ([["Aparência", "aparencia", d.aparencia], ["História", "historia", d.historia]] as const).forEach(([lab, name, v], j) => {
    const x = X0 + j * (w + gap);
    label(c, lab, x, top - 6);
    textArea(c, `desc_${name}`, v, x, top - 9, w, { minLines: lines, size });
  });
  c.y = top - h - 22;
}

export async function buildSheetPdf(s: SacramentoState, theme: PdfTheme, fonts: FontSet): Promise<Uint8Array> {
  const name = s.name.trim();
  const base = await createSheet({
    fonts, pal: palette(theme), look: LOOK,
    title: name ? `Ficha de personagem — ${name}` : "Ficha de personagem", subject: "Sacramento RPG · Ficha de personagem preenchível",
  });
  const c: Sac = Object.assign(base, { circ: circleColors(theme) });
  header(c, s);
  meta(c, s);
  stats(c, s);
  circlesAndAntecedents(c, s);
  skills(c, s);
  redemption(c, s);
  gear(c, s);
  mount(c, s);
  description(c, s);
  if (c.y - BOTTOM < 70) newPage(c);
  notes(c, "rastros, desafetos, dívidas e promessas", s.details.notas);
  return finishSheet(c, name);
}

export const pdfFileName = (s: SacramentoState) => pdfName(s.name, "forasteiro", "ficha-sacramento");
