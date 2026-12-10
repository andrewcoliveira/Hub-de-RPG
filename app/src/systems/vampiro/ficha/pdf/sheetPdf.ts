// ══════════════════════════════════════════════════════════════════
//  Ficha de Vampiro: A Máscara (5ª ed.) em PDF preenchível, no visual
//  do site (Cormorant Garamond, Source Sans 3, carmesim, emblema).
//  Bolinhas para marcar em atributos, perícias, disciplinas, vantagens
//  e Potência de Sangue; trilhas de Vitalidade, Força de Vontade,
//  Humanidade e Fome; especialidades, poderes, convicções, perdição,
//  descrição e anotações editáveis.
// ══════════════════════════════════════════════════════════════════

import {
  BOTTOM, CW, X0, check, createSheet, dotRow, ensure, featureBlock, featureHeight, field, finishSheet, heading, hline,
  label, labeled, makePalette, newPage, notes, pdfName, svg, tableHead, text, textArea, wrap,
  type Ctx, type FontSet, type Look, type Palette, type PdfTheme,
} from "@/shared/pdf/kit";
import {
  ATTRS, CATEGORY_LABEL, DISCIPLINES, SKILLS, advIndex, ageDef, attrFinal, baneSeverity, bloodPotency, bloodPotencyRow, clanDef,
  discDots, formulaIndex, grantedAdvantages, health, humanity, powerIndex, predatorDef, predatorSpecialty, ritualIndex, skillFinal,
  thinIndex, willpower, type Category, type VampState,
} from "../engine";

/** Mesmos tokens de styles/vampiro.css. */
export function palette(theme: PdfTheme): Palette {
  return makePalette(theme === "dark"
    ? { bg: "#0c0909", surface: "#161112", surface2: "#1f1819", ink: "#efe6e3", inkSoft: "#b3a5a3", inkFaint: "#7b6d6b", accent: "#d92a3a", accent2: "#d8b46a", line: 0.09, strong: 0.2, soft: 0.16 }
    : { bg: "#f2eeea", surface: "#fbf9f7", surface2: "#ebe5e0", ink: "#17100f", inkSoft: "#5d5250", inkFaint: "#918584", accent: "#8b0f17", accent2: "#8a6b2c", line: 0.12, strong: 0.26, soft: 0.1 });
}

const LOOK: Look = {
  label: { size: 5.4, spacing: 0.16 },
  heading: { size: 15, upper: false, spacing: 0.1, color: "ink", rule: "line", ruleWidth: 0.75 },
  card: { radius: 1.5, topBar: 4 },
  footer: "Vampiro: A Máscara · Ficha de personagem",
};

const CATS: Category[] = ["fisico", "social", "mental"];
const DOT = 7.4;

/** Emblema da rosa e do cálice (mesmo SVG de VampiroShell). */
function emblem(c: Ctx, x: number, top: number, size: number) {
  const a = c.pal.accent;
  svg(c, [
    { d: "M60 18c-14 0-24 9-24 21 0 14 12 22 24 22s24-8 24-22c0-12-10-21-24-21z", stroke: a, width: 2.6 },
    { d: "M60 26c-7 0-12 5-12 11 0 7 6 11 12 11", stroke: a, width: 2.6 },
    { d: "M60 30c6 2 9 6 8 11", stroke: a, width: 2.6 },
    { d: "M60 61v44", stroke: a, width: 2.6 },
    { d: "M60 78c-10-8-20-6-26 0 8 4 18 5 26 0zM60 90c10-8 20-6 26 0-8 4-18 5-26 0z", stroke: a, width: 2.6 },
    { d: "M60 105c-4 6-4 9 0 11 4-2 4-5 0-11z", stroke: a, fill: a, width: 2.6 },
  ], x, top, size);
}

/** Cinco bolinhas alinhadas à direita em `right`; devolve a largura. */
function dots5(c: Ctx, name: string, value: number, right: number, y: number, max = 5) {
  const w = max * (DOT + 2.6) - 2.6;
  dotRow(c, name, max, right - w, y, DOT, { checked: value, gap: 2.6 });
  return w;
}

function header(c: Ctx, s: VampState) {
  const { pal } = c;
  const top = c.y + 6;
  const cl = clanDef(s), pd = predatorDef(s);
  emblem(c, X0, top, 60);
  const tx = X0 + 60 + 14, tw = X0 + CW - tx;
  label(c, "Vampiro: A Máscara · Ficha de personagem", tx, top - 9, 6);
  field(c, "nome", s.name, tx - 2, top - 42, tw, 31, { f: "title", size: 27, shrink: true });
  const sub = [cl?.label, `${s.generation}ª Geração`, ageDef(s).label, s.sect, pd?.label].filter(Boolean).join(" · ");
  field(c, "cla_geracao", sub, tx - 2, top - 56, tw, 13, { f: "bodyBold", size: 8.6, shrink: true });
  field(c, "conceito", s.concept ? `“${s.concept}”` : "", tx - 2, top - 70, tw, 13, { f: "italic", size: 8.4, color: pal.inkSoft, shrink: true });
  hline(c, tx, top - 70, tw, pal.line, 0.5, [1, 1.5]);
  c.y = top - 78;
  hline(c, X0, c.y, CW, pal.ink, 0.75);
  c.y -= 12;
}

function meta(c: Ctx, s: VampState) {
  const d = s.details;
  const gap = 12, w = (CW - 3 * gap) / 4;
  const cells: [string, string, string][] = [
    ["Jogador", "jogador", ""], ["Crônica", "cronica", ""], ["Senhor", "senhor", d.sire], ["Abraço", "abraco", d.embrace],
    ["Máscara", "mascara", d.mask], ["Nome entre os Membros", "nome_membros", d.kindredName], ["Ambição", "ambicao", d.ambition], ["Desejo", "desejo", d.desire],
  ];
  cells.forEach(([lab, name, v], i) => labeled(c, lab, name, v, X0 + (i % 4) * (w + gap), c.y - Math.floor(i / 4) * 27, w, 8.2));
  c.y -= 2 * 27 + 8;
}

function attributes(c: Ctx, s: VampState) {
  const { pal } = c;
  heading(c, "Atributos", "", X0, CW, 3 * 14 + 12);
  const gap = 18, w = (CW - 2 * gap) / 3, rh = 14;
  const top = c.y;
  CATS.forEach((cat, j) => {
    const x = X0 + j * (w + gap);
    label(c, CATEGORY_LABEL[cat], x, top - 6, 5.6, pal.accent);
    ATTRS.filter((a) => a.cat === cat).forEach((a, i) => {
      const y = top - 10 - (i + 1) * rh;
      hline(c, x, y, w, pal.line, 0.5, [0.8, 1.6]);
      text(c, a.label, x, y + 4, { f: "body", size: 8.4 });
      dots5(c, `atr_${a.key}`, attrFinal(s, a.key), x + w, y + 2.6);
    });
  });
  c.y = top - 10 - 3 * rh - 12;
}

/** Trilha de caixas quadradas: `solid` com aro forte, o resto claro (para quando aumentar). */
function track(c: Ctx, name: string, total: number, solid: number, checked: number, x: number, y: number, size = 9) {
  for (let i = 0; i < total; i++) {
    check(c, `${name}_${i + 1}`, i < checked, x + i * (size + 2.4), y, size, { ring: i < solid ? c.pal.inkSoft : c.pal.lineStrong, mark: c.pal.accent });
  }
}

function vitals(c: Ctx, s: VampState) {
  const { pal } = c;
  const bp = bloodPotency(s), row = bloodPotencyRow(bp);
  heading(c, "Trilhas", "marque dano Superficial com / e Agravado com X à caneta, ou só marque a caixa", X0, CW, 80);
  const gap = 18, w = (CW - gap) / 2, rh = 24;
  const top = c.y;
  const rows: [string, string, number, number, number, number][] = [
    // rótulo, campo, total de caixas, com aro forte, marcadas, valor
    ["Vitalidade", "vitalidade", 10, health(s), 0, health(s)],
    ["Força de Vontade", "vontade", 10, willpower(s), 0, willpower(s)],
    ["Humanidade", "humanidade", 10, 10, humanity(s), humanity(s)],
    ["Fome", "fome", 5, 5, 1, 1],
  ];
  rows.forEach(([lab, name, total, solid, checked, v], i) => {
    const x = X0 + (i % 2) * (w + gap), y = top - Math.floor(i / 2) * rh;
    label(c, lab, x, y - 7, 5.8);
    track(c, name, total, solid, checked, x, y - 21);
    field(c, name, String(v), x + total * 11.4 + 4, y - 23, 26, 13, { f: "body", size: 10, color: pal.inkSoft });
  });
  c.y = top - 2 * rh - 6;
  const px = X0 + label(c, "Potência de Sangue", X0, c.y - 7, 5.8) + 8;
  dotRow(c, "potencia", 10, px, c.y - 9.6, DOT, { checked: bp, gap: 2.6 });
  field(c, "potencia_sangue", String(bp), px + 10 * 10 + 4, c.y - 12, 26, 13, { f: "body", size: 10, color: pal.inkSoft });
  const sx = X0 + w + gap;
  field(c, "severidade", String(baneSeverity(s)), sx + label(c, "Severidade da Perdição", sx, c.y - 7, 5.8) + 6, c.y - 12, 26, 13, { f: "body", size: 10, color: pal.inkSoft });
  c.y -= 18;
  const note = `Surto de sangue ${row.surge} · cura ${row.mend} por Teste de Despertar · bônus de poder ${row.powerBonus} · rerrolar Despertar ${row.rerouse} · alimentação: ${row.feeding}.`;
  const lines = Math.max(1, wrap(c, note, "body", 6.8, CW - 4).length);
  field(c, "potencia_efeitos", note, X0 - 2, c.y - lines * 9.4 - 2, CW + 2, lines * 9.4 + 2, { f: "body", size: 6.8, color: pal.inkSoft, multiline: lines > 1 });
  c.y -= lines * 9.4 + 14;
}

function skills(c: Ctx, s: VampState) {
  const { pal } = c;
  const ps = predatorSpecialty(s);
  const rh = 15;
  heading(c, "Perícias", "especialidades entre parênteses", X0, CW, 9 * rh + 12);
  const gap = 18, w = (CW - 2 * gap) / 3;
  const top = c.y;
  CATS.forEach((cat, j) => {
    const x = X0 + j * (w + gap);
    label(c, CATEGORY_LABEL[cat], x, top - 6, 5.6, pal.accent);
    SKILLS.filter((k) => k.cat === cat).forEach((k, i) => {
      const y = top - 10 - (i + 1) * rh;
      const v = skillFinal(s, k.key);
      const sp = [...s.specialties.filter((x) => x.skill === k.key && x.name.trim()).map((x) => x.name), ...(ps?.skill === k.key ? [ps.name] : [])];
      hline(c, x, y, w, pal.line, 0.5, [0.8, 1.6]);
      const lw = text(c, k.label, x, y + 4, { f: "body", size: 8, color: v ? pal.ink : pal.inkFaint });
      const dw = dots5(c, `per_${k.key}`, v, x + w, y + 2.6);
      field(c, `esp_${k.key}`, sp.join(", "), x + lw + 3, y + 1, w - lw - dw - 6, 11, { f: "italic", size: 6.6, color: pal.inkSoft, shrink: true });
    });
  });
  c.y = top - 10 - 9 * rh - 14;
}

interface Power { title: string; sub: string; desc: string }

function disciplines(c: Ctx, s: VampState) {
  const { pal } = c;
  const list = DISCIPLINES.filter((d) => discDots(s, d.key)).map((d) => {
    const powers: Power[] = s.powers.map((k) => powerIndex.get(k)!).filter((p) => p.disc === d.key).sort((a, b) => a.level - b.level)
      .map((p) => ({ title: p.label, sub: `nível ${p.level} · ${p.cost}`, desc: p.desc }));
    if (d.key === "feiticaria") s.rituals.map((k) => ritualIndex.get(k)!).forEach((r) => powers.push({ title: `Ritual: ${r.label}`, sub: `nível ${r.level}`, desc: r.desc }));
    if (d.key === "alquimia") s.formulas.map((k) => formulaIndex.get(k)!).forEach((r) => powers.push({ title: `Fórmula: ${r.label}`, sub: `nível ${r.level}`, desc: r.desc }));
    return { name: d.label, dots: discDots(s, d.key), powers };
  });
  list.push({ name: "", dots: 0, powers: [] });
  const gap = 18, w = (CW - gap) / 2;
  let n = 0;
  list.forEach((d, i) => {
    // Espaço para poderes novos: completa a dupla, ou duas vagas na disciplina em branco.
    const items = [...d.powers];
    if (!d.name) items.push({ title: "", sub: "", desc: "" }, { title: "", sub: "", desc: "" });
    else if (items.length % 2) items.push({ title: "", sub: "", desc: "" });
    const hs = items.map((p) => featureHeight(c, p.desc, w, { minLines: p.title ? 1 : 2 }));
    const firstRow = 20 + Math.max(hs[0], hs[1] ?? 0);
    if (i === 0) heading(c, "Disciplinas", "", X0, CW, firstRow);
    else ensure(c, firstRow);
    const y = c.y - 16;
    field(c, `disc_${i + 1}`, d.name, X0 - 2, y, CW * 0.5, 15, { f: "display", size: 12.5, shrink: true });
    dots5(c, `disc_${i + 1}_pontos`, d.dots, X0 + CW, y + 3.4);
    hline(c, X0, y, CW, pal.lineStrong, 0.6);
    c.y = y - 5;
    for (let k = 0; k < items.length; k += 2) {
      const rowH = Math.max(hs[k], hs[k + 1] ?? 0);
      ensure(c, rowH);
      for (let j = 0; j < 2 && k + j < items.length; j++) {
        const p = items[k + j];
        featureBlock(c, `poder_${++n}`, p.title, p.sub, p.desc, X0 + j * (w + gap), c.y, w, { minLines: p.title ? 1 : 2 });
      }
      c.y -= rowH + 2;
    }
    c.y -= 8;
  });
}

function advantages(c: Ctx, s: VampState) {
  const { pal } = c;
  const rows: { name: string; note: string; dots: number; flaw: boolean }[] = [
    ...grantedAdvantages(s).map((g) => ({ key: g.grant.adv, dots: g.grant.dots, note: [g.grant.note, g.source].filter(Boolean).join(" · ") })),
    ...s.advantages.map((a) => ({ key: a.key, dots: a.dots, note: a.note })),
  ].map((a) => {
    const def = advIndex.get(a.key)!;
    return { name: `${def.kind === "flaw" ? "Defeito: " : ""}${def.label}`, note: a.note, dots: a.dots, flaw: def.kind === "flaw" };
  });
  s.thinMerits.forEach((k) => rows.push({ name: `Mérito de sangue-ralo: ${thinIndex.get(k)!.label}`, note: "", dots: 0, flaw: false }));
  s.thinFlaws.forEach((k) => rows.push({ name: `Defeito de sangue-ralo: ${thinIndex.get(k)!.label}`, note: "", dots: 0, flaw: true }));
  const total = Math.max(8, rows.length + 4), rh = 15;
  ensure(c, 27 + 13 + Math.min(total, 6) * rh);
  heading(c, "Vantagens e Defeitos", "", X0, CW, 13 + 3 * rh);
  const t = tableHead(c, [["Vantagem ou defeito", 2.3], ["Detalhe", 2], ["Pontos", 0.75]], X0, c.y, CW);
  c.y -= 13;
  for (let i = 0; i < total; i++) {
    if (c.y - rh < BOTTOM) newPage(c);
    const r = rows[i], y = c.y - rh;
    hline(c, X0, y, CW, pal.line, 0.5);
    field(c, `vantagem_${i + 1}`, r?.name ?? "", t.xs[0] + 2, y + 1, t.ws[0] - 4, rh - 2, { f: "bodyBold", size: 7.6, color: r?.flaw ? pal.accent : pal.ink, shrink: true });
    field(c, `vantagem_${i + 1}_obs`, r?.note ?? "", t.xs[1] + 2, y + 1, t.ws[1] - 4, rh - 2, { f: "body", size: 7, color: pal.inkSoft, shrink: true });
    dots5(c, `vantagem_${i + 1}_pontos`, r?.dots ?? 0, t.xs[2] + t.ws[2] - 4, y + 3.6);
    c.y = y;
  }
  c.y -= 14;
}

function convictions(c: Ctx, s: VampState) {
  const { pal } = c;
  const list = s.convictions.filter((x) => x.text || x.touchstone);
  const total = Math.max(3, list.length + 1), rh = 26;
  heading(c, "Convicções e Pedras de Toque", "", X0, CW, 13 + 2 * rh);
  const t = tableHead(c, [["Convicção", 1], ["Pedra de Toque", 1]], X0, c.y, CW);
  c.y -= 13;
  for (let i = 0; i < total; i++) {
    if (c.y - rh < BOTTOM) newPage(c);
    const x = list[i], y = c.y - rh;
    hline(c, X0, y, CW, pal.line, 0.5);
    field(c, `conviccao_${i + 1}`, x?.text ?? "", t.xs[0] + 2, y + 2, t.ws[0] - 8, rh - 4, { f: "body", size: 7.6, multiline: true });
    field(c, `pedra_${i + 1}`, x?.touchstone ?? "", t.xs[1] + 2, y + 12, t.ws[1] - 4, 12, { f: "bodyBold", size: 7.6, shrink: true });
    field(c, `pedra_${i + 1}_obs`, x?.touchstoneDesc ?? "", t.xs[1] + 2, y + 2, t.ws[1] - 4, 10, { f: "body", size: 6.4, color: pal.inkSoft, shrink: true });
    c.y = y;
  }
  c.y -= 14;
}

function bane(c: Ctx, s: VampState) {
  const { pal } = c;
  const cl = clanDef(s);
  const baneText = cl ? `${cl.bane}${s.details.baneNote ? ` — ${s.details.baneNote}` : ""}` : "";
  const comp = cl?.compulsion ? `${cl.compulsion.name}: ${cl.compulsion.desc}` : "";
  const size = 7.2, lh = c.font.body.heightAtSize(size) * 1.2;
  const bl = Math.max(2, wrap(c, baneText, "body", size, CW - 4).length), cl2 = Math.max(2, wrap(c, comp, "body", size, CW - 4).length);
  heading(c, cl ? `Perdição e Compulsão de ${cl.label}` : "Perdição e Compulsão", `Severidade ${baneSeverity(s)}`, X0, CW, 12 + bl * lh);
  label(c, "Perdição", X0, c.y - 6);
  c.y -= 9;
  c.y -= textArea(c, "perdicao", baneText, X0, c.y, CW, { minLines: bl, size }) + 8;
  ensure(c, 12 + cl2 * lh);
  label(c, "Compulsão", X0, c.y - 6);
  c.y -= 9;
  c.y -= textArea(c, "compulsao", comp, X0, c.y, CW, { minLines: cl2, size, color: pal.ink }) + 14;
}

function description(c: Ctx, s: VampState) {
  const gap = 18, w = (CW - gap) / 2, size = 7.4;
  const d = s.details;
  const lines = Math.max(4, wrap(c, d.appearance, "body", size, w - 4).length, wrap(c, d.history, "body", size, w - 4).length);
  const h = lines * c.font.body.heightAtSize(size) * 1.2 + 4;
  heading(c, "Descrição", "", X0, CW, h + 12);
  const top = c.y;
  ([["Aparência", "aparencia", d.appearance], ["História", "historia", d.history]] as const).forEach(([lab, name, v], j) => {
    const x = X0 + j * (w + gap);
    label(c, lab, x, top - 6);
    textArea(c, `desc_${name}`, v, x, top - 9, w, { minLines: lines, size });
  });
  c.y = top - h - 22;
}

export async function buildSheetPdf(s: VampState, theme: PdfTheme, fonts: FontSet): Promise<Uint8Array> {
  const name = s.name.trim();
  const c = await createSheet({
    fonts, pal: palette(theme), look: LOOK,
    title: name ? `Ficha de personagem — ${name}` : "Ficha de personagem", subject: "Vampiro: A Máscara · Ficha de personagem preenchível",
  });
  header(c, s);
  meta(c, s);
  attributes(c, s);
  vitals(c, s);
  skills(c, s);
  disciplines(c, s);
  advantages(c, s);
  convictions(c, s);
  bane(c, s);
  description(c, s);
  notes(c, "Fome, contatos, dívidas de sangue, Experiência", s.details.notes);
  return finishSheet(c, name);
}

export const pdfFileName = (s: VampState) => pdfName(s.name, "membro", "ficha-vampiro");
