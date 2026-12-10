// ══════════════════════════════════════════════════════════════════
//  Ficha do Império de Jade em PDF preenchível, no visual do site
//  (Shanghai no nome, Shippori Mincho, Zen Kaku Gothic New, jade).
//  Campos para tudo que muda em jogo: nível, PV/PM atuais e máximos,
//  BBA, Honra, defesas, atributos (o modificador se recalcula em
//  leitores com JavaScript), perícias, talentos, habilidades,
//  equipamento, dinheiro e anotações.
// ══════════════════════════════════════════════════════════════════

import {
  CW, X0, calc, check, circle, color, createSheet, ensure, featureBlock, featureGrid, featureHeight, field, finishSheet,
  heading, hline, image, jsD20Mod, label, labeled, makePalette, notes, pdfName, roundRect, tableHead, text, textArea,
  type Ctx, type Feature, type FontSet, type Look, type Palette, type PdfTheme,
} from "@/shared/pdf/kit";
import {
  ABILITIES, CATEGORY_META, CLASSES, RACES, SKILLS_DATA, abilityMod, baseValueFor, canUseUntrained, classAbilities, classHonorFor,
  currentBBA, currentDefenses, currentPM, currentPV, finalValueFor, fmtMod, grantedTalents, honorTier, isSkillSelected,
  raceBonusFor, skillAttr, skillBonus, talentIndex, type JadeState,
} from "../engine";

/** Mesmos tokens de styles/jade.css (acento = jade, segundo acento = ouro). */
export function palette(theme: PdfTheme): Palette {
  return makePalette(theme === "dark"
    ? { bg: "#0c1411", surface: "#131e19", surface2: "#1a2822", ink: "#e6eee8", inkSoft: "#9db0a4", inkFaint: "#6f8378", accent: "#43c58b", accent2: "#e3bb62", line: 0.09, strong: 0.2, soft: 0.16 }
    : { bg: "#f1ede2", surface: "#fbf9f3", surface2: "#ebe6d8", ink: "#1b2620", inkSoft: "#5b675f", inkFaint: "#8a948d", accent: "#1d7a52", accent2: "#9a6f1c", line: 0.12, strong: 0.24, soft: 0.12 });
}
/** --red do site (modificadores negativos). */
const red = (theme: PdfTheme) => color(theme === "dark" ? "#ec6a5b" : "#b8392b");

const LOOK: Look = {
  label: { size: 5.4, spacing: 0.16 },
  heading: { size: 12.5, upper: false, spacing: 0.04, color: "ink", rule: "line", ruleWidth: 0.75 },
  card: { radius: 10, topBar: 0 },
  footer: "Império de Jade · Ficha de personagem",
};

/** Retratos de raça e classe já reduzidos (PNG). Opcionais: sem eles, o título ocupa a largura toda. */
export interface Portraits { race?: Uint8Array; cls?: Uint8Array }

interface Jade extends Ctx { red: ReturnType<typeof color> }

async function header(c: Jade, s: JadeState, portraits: Portraits) {
  const { pal } = c;
  const top = c.y + 6;
  const race = s.race ? RACES[s.race] : null, cls = s.classKey ? CLASSES[s.classKey] : null;
  const imgs = [portraits.race, portraits.cls].filter((b): b is Uint8Array => !!b && b.length > 0);
  const r = 29;
  let tx = X0;
  for (const [i, bytes] of imgs.entries()) {
    const cx = X0 + r + i * (2 * r - 13), cy = top - r - 2;
    circle(c, cx, cy, r, { fill: pal.surface2, stroke: pal.surface, width: 2.2 });
    image(c, await c.doc.embedPng(bytes), cx - r * 0.72, cy + r * 0.72, r * 1.44);
    tx = cx + r + 14;
  }
  const tw = X0 + CW - tx;
  label(c, "Império de Jade · Ficha de personagem", tx, top - 9, 6);
  field(c, "nome", s.name, tx - 2, top - 44, tw, 33, { f: "title", size: 27, color: pal.accent, shrink: true });
  const sub = [race?.label, cls?.label].filter(Boolean).join(" · ");
  field(c, "raca_classe", sub, tx - 2, top - 60, tw - 70, 14, { f: "bodyBold", size: 9, shrink: true });
  label(c, "Nível", X0 + CW - 64, top - 52);
  field(c, "nivel", String(s.level), X0 + CW - 40, top - 60, 40, 16, { f: "display", size: 13, color: pal.accent, align: "right" });
  c.y = top - 70;
  hline(c, X0, c.y, CW, pal.accent, 1.5);
  c.y -= 12;
}

function meta(c: Jade, s: JadeState) {
  const gap = 12, w = (CW - 3 * gap) / 4;
  const cells: [string, string, string][] = [
    ["Jogador", "jogador", ""], ["Devoção", "devocao", s.devotion ?? ""], ["Experiência", "experiencia", ""], ["Atributos por", "metodo", s.mode === "roll" ? "Dados" : "Pontos"],
  ];
  cells.forEach(([lab, name, v], i) => labeled(c, lab, name, v, X0 + i * (w + gap), c.y, w));
  c.y -= 27 + 8;
}

function vitals(c: Jade, s: JadeState) {
  const { pal } = c;
  const pv = currentPV(s), pm = currentPM(s), bba = currentBBA(s), def = currentDefenses(s);
  heading(c, "Combate", "atual e máximo", X0, CW, 92);
  const gap = 6, w = (CW - 3 * gap) / 4, h = 40;
  const tiles: { lab: string; name: string; v: string; max?: string }[] = [
    { lab: "Pontos de Vida", name: "pv", v: pv ? String(pv.value) : "", max: pv ? String(pv.value) : "" },
    { lab: "Pontos de Magia", name: "pm", v: pm === null ? "" : String(pm), max: pm === null ? "" : String(pm) },
    { lab: "BBA", name: "bba", v: bba === null ? "" : `+${bba}` },
    { lab: "Honra", name: "honra", v: String(finalValueFor(s, "hon") ?? "") },
    { lab: "Classe de Armadura", name: "ca", v: String(def.ca) },
    { lab: "Fortitude", name: "fortitude", v: fmtMod(def.fort) },
    { lab: "Reflexos", name: "reflexos", v: fmtMod(def.ref) },
    { lab: "Vontade", name: "vontade", v: fmtMod(def.von) },
  ];
  const top = c.y;
  tiles.forEach((t, i) => {
    const x = X0 + (i % 4) * (w + gap), y = top - Math.floor(i / 4) * (h + gap);
    roundRect(c, x, y - h, w, h, 8, { fill: pal.surface2 });
    label(c, t.lab, x + w / 2, y - 10, 5.2, undefined, "center");
    if (t.max !== undefined) {
      field(c, `${t.name}_atual`, t.v, x + 4, y - 34, w / 2 - 10, 22, { f: "display", size: 17, align: "right" });
      text(c, "/", x + w / 2, y - 28, { f: "display", size: 14, color: pal.inkFaint, align: "center" });
      field(c, `${t.name}_max`, t.max, x + w / 2 + 6, y - 34, w / 2 - 10, 22, { f: "display", size: 17, color: pal.inkSoft });
    } else {
      field(c, t.name, t.v, x + 4, y - 34, w - 8, 22, { f: "display", size: 17, align: "center", shrink: true });
    }
  });
  c.y = top - 2 * h - gap - 8;
  text(c, "CA = 10 + ½ nível + Des; resistências = ½ nível + mod. (com traços raciais e talentos). Some armadura, escudo e habilidades de classe.", X0, c.y - 7, { f: "body", size: 6.2, color: pal.inkFaint });
  c.y -= 20;
}

function abilities(c: Jade, s: JadeState) {
  const { pal } = c;
  const rh = 15;
  heading(c, "Atributos", "o modificador se recalcula no Acrobat", X0, CW, 13 + 7 * rh);
  const t = tableHead(c, [["Atributo", 2.2], ["Base", 1], ["Raça", 1], ["Nível / classe", 1.2], ["Final", 1], ["Mod", 1]], X0, c.y, CW);
  c.y -= 13;
  let total = 0;
  ABILITIES.forEach((a) => {
    const y = c.y - rh;
    const fin = finalValueFor(s, a.key), mod = fin === null ? null : abilityMod(fin);
    total += mod ?? 0;
    const rb = raceBonusFor(s, a.key), inc = a.key === "hon" ? 0 : s.abilityIncrements[a.key] ?? 0, ch = classHonorFor(s, a.key);
    hline(c, X0, y, CW, pal.line, 0.5);
    const lw = text(c, a.label, t.xs[0] + 4, y + 4.4, { f: "bodyBold", size: 7.8 });
    if (a.key === "hon") field(c, "honra_grau", honorTier(fin) ?? "", t.xs[0] + 8 + lw, y + 1, t.ws[0] - lw - 10, rh - 2, { f: "body", size: 6.6, color: pal.inkFaint, shrink: true });
    const cell = (k: number, key: string, v: string, o: { f?: "body" | "display"; size?: number; color?: typeof pal.ink } = {}) =>
      field(c, `${a.key}_${key}`, v, t.xs[k] + 2, y + 1, t.ws[k] - 4, rh - 2, { f: o.f ?? "body", size: o.size ?? 8, align: "center", color: o.color });
    const base = baseValueFor(s, a.key);
    cell(1, "base", base === null ? "" : String(base));
    cell(2, "raca", rb ? fmtMod(rb) : "—");
    cell(3, "nivel", ch ? fmtMod(ch) : inc ? `+${inc}` : "—");
    cell(4, "final", fin === null ? "" : String(fin), { f: "display", size: 10 });
    const m = cell(5, "mod", mod === null ? "" : fmtMod(mod), { f: "display", size: 10, color: (mod ?? 0) < 0 ? c.red : pal.accent });
    calc(c, m, jsD20Mod(`${a.key}_final`));
    c.y = y;
  });
  text(c, `Soma dos modificadores: ${fmtMod(total)}`, X0, c.y - 9, { f: "body", size: 6.4, color: pal.inkFaint });
  c.y -= 22;
}

/** Perícias (esquerda) e talentos (direita); talentos que não couberem continuam embaixo, em largura total. */
function skillsAndTalents(c: Jade, s: JadeState) {
  const { pal } = c;
  const gap = 18, w = (CW - gap) / 2, rh = 11.6;
  const names = Object.keys(SKILLS_DATA).sort((a, b) => a.localeCompare(b, "pt"));
  ensure(c, 27 + 13 + names.length * rh + 18);
  const top = c.y;
  heading(c, "Perícias", "● treinada", X0, w);
  const t = tableHead(c, [["Perícia", 3], ["Atr.", 0.6], ["Total", 0.8]], X0, c.y, w);
  let y = c.y - 13;
  names.forEach((name, i) => {
    const sel = isSkillSelected(s, name);
    const entry = s.selectedSkills.find((x) => x.name === name);
    const unusable = !canUseUntrained(s, name) && !sel;
    const b = `pericia_${i + 1}`;
    hline(c, X0, y - rh, w, pal.line, 0.5);
    check(c, `${b}_treinada`, sel, t.xs[0] + 3, y - rh + 2.6, 6, { shape: "dot", mark: pal.accent, ring: pal.lineStrong });
    const lw = text(c, name, t.xs[0] + 13, y - rh + 3.2, { f: sel ? "bodyBold" : "body", size: 7.2, color: unusable ? pal.inkFaint : pal.ink });
    field(c, `${b}_esp`, entry?.specialty ?? "", t.xs[0] + 15 + lw, y - rh + 1, t.ws[0] - lw - 16, rh - 2, { f: "body", size: 6.2, color: pal.inkSoft, shrink: true });
    text(c, skillAttr(s, name) ?? "", t.xs[1] + 4, y - rh + 3.2, { f: "label", size: 5.8, color: pal.inkFaint, spacing: 0.4 });
    const bonus = skillBonus(s, name, sel);
    field(c, `${b}_total`, unusable || bonus === null ? "—" : fmtMod(bonus), t.xs[2] + 2, y - rh + 0.5, t.ws[2] - 4, rh - 1, { f: "display", size: 8.2, align: "center" });
    y -= rh;
  });
  text(c, "Treinada: 3 + nível + mod · demais: ½ nível + mod.", X0, y - 9, { f: "body", size: 6, color: pal.inkFaint });
  const leftEnd = y - 16;

  const rx = X0 + w + gap;
  c.y = top;
  const cls = s.classKey ? CLASSES[s.classKey] : null;
  const granted = grantedTalents(s);
  heading(c, "Talentos", "", rx, w);
  label(c, "Iniciais da classe", rx, c.y - 6);
  c.y -= 9;
  c.y -= textArea(c, "talentos_iniciais", cls?.talentos_iniciais ?? "", rx, c.y, w, { minLines: 1, size: 7, maxLines: 4 }) + 6;
  if (granted.size) {
    label(c, "Concedidos", rx, c.y - 6);
    c.y -= 9;
    c.y -= textArea(c, "talentos_concedidos", [...granted].map(([n, src]) => `${n} (${src})`).join(", "), rx, c.y, w, { minLines: 1, size: 7, maxLines: 4 }) + 6;
  }
  const list: Feature[] = s.selectedTalents.map((x) => ({ title: x.name, sub: CATEGORY_META[x.category as keyof typeof CATEGORY_META]?.label ?? x.category, desc: talentIndex.get(x.name)?.data.desc ?? "" }));
  // Vagas em branco na coluna, enquanto houver espaço até o fim das perícias.
  let i = 0;
  for (; i < list.length; i++) {
    const h = featureHeight(c, list[i].desc, w, { minLines: 1 });
    if (c.y - h < leftEnd) break;
    featureBlock(c, `talento_${i + 1}`, list[i].title, list[i].sub, list[i].desc, rx, c.y, w, { minLines: 1 });
    c.y -= h + 2;
  }
  let blank = 0;
  if (i === list.length) {
    const h = featureHeight(c, "", w, { minLines: 1 });
    while (blank < 4 && c.y - h >= leftEnd) {
      featureBlock(c, `talento_${list.length + ++blank}`, "", "", "", rx, c.y, w, { minLines: 1 });
      c.y -= h + 2;
    }
  }
  c.y = Math.min(c.y, leftEnd) - 6;
  const rest = list.slice(i);
  if (rest.length) featureGrid(c, "talento_extra", rest, "Talentos (continuação)", { blank: rest.length % 2 ? 1 : 2 });
}

function classAndRace(c: Jade, s: JadeState) {
  const gained = classAbilities(s).gained.map((a) => ({ title: a.name, sub: `${a.level}º nível`, desc: a.desc }));
  featureGrid(c, "hab_classe", gained, "Habilidades de classe", { blank: gained.length % 2 ? 1 : 2 });
  const race = s.race ? RACES[s.race] : null;
  const traits = (race?.abilities ?? []).map((t) => {
    const i = t.indexOf(": ");
    return i > 0 && i < 48 ? { title: t.slice(0, i), sub: "", desc: t.slice(i + 2) } : { title: "Traço", sub: "", desc: t };
  });
  featureGrid(c, "hab_racial", traits, race ? `Habilidades raciais · ${race.label}` : "Habilidades raciais", { blank: traits.length % 2 ? 1 : 0 });
}

function equipment(c: Jade) {
  const { pal } = c;
  const gap = 18, w = (CW - gap) / 2, rh = 15, rows = 6;
  heading(c, "Equipamento", "armas, armadura e itens", X0, CW, 13 + 3 * rh);
  const top = c.y;
  for (let j = 0; j < 2; j++) {
    const x = X0 + j * (w + gap);
    const t = tableHead(c, [["Item", 3.2], ["Qtd.", 0.6], ["Notas", 1.6]], x, top, w);
    let y = top - 13;
    for (let i = 0; i < rows; i++) {
      const n = `item_${j * rows + i + 1}`;
      hline(c, x, y - rh, w, pal.line, 0.5);
      field(c, n, "", t.xs[0] + 2, y - rh + 1, t.ws[0] - 4, rh - 2, { f: "body", size: 7.4 });
      field(c, `${n}_qtd`, "", t.xs[1] + 2, y - rh + 1, t.ws[1] - 4, rh - 2, { f: "body", size: 7.4, align: "center" });
      field(c, `${n}_obs`, "", t.xs[2] + 2, y - rh + 1, t.ws[2] - 4, rh - 2, { f: "body", size: 6.8 });
      y -= rh;
    }
  }
  c.y = top - 13 - rows * rh - 8;
  labeled(c, "Dinheiro", "dinheiro", "", X0, c.y, w);
  c.y -= 27 + 6;
}

export async function buildSheetPdf(s: JadeState, theme: PdfTheme, fonts: FontSet, portraits: Portraits = {}): Promise<Uint8Array> {
  const name = s.name.trim();
  const base = await createSheet({
    fonts, pal: palette(theme), look: LOOK,
    title: name ? `Ficha de personagem — ${name}` : "Ficha de personagem", subject: "Império de Jade · Ficha de personagem preenchível",
  });
  const c: Jade = Object.assign(base, { red: red(theme) });
  await header(c, s, portraits);
  meta(c, s);
  vitals(c, s);
  abilities(c, s);
  skillsAndTalents(c, s);
  classAndRace(c, s);
  ensure(c, 120);
  equipment(c);
  notes(c, "missões, aliados, dívidas de honra");
  return finishSheet(c, name);
}

export const pdfFileName = (s: JadeState) => pdfName(s.name, "personagem", "ficha-imperio-de-jade");
