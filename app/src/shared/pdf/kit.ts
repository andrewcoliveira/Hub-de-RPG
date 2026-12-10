// ══════════════════════════════════════════════════════════════════
//  Kit de fichas em PDF preenchível (pdf-lib), comum a todos os sistemas.
//
//  Cada sistema monta a sua ficha com estas peças, nas suas fontes e
//  cores: página-cartão, texto, rótulos, títulos de seção, campos de
//  texto, caixas de marcar (quadradas, redondas ou "bolinhas"), cálculo
//  em JavaScript de formulário e quebra de página automática.
//
//  Fontes por papel: as de campo (FIELD_ROLES) vão inteiras no PDF,
//  para dar para digitar qualquer letra; as outras, só com os glifos
//  usados. Papéis com os mesmos bytes viram uma fonte só.
// ══════════════════════════════════════════════════════════════════

import fontkit from "@pdf-lib/fontkit";
import {
  LineCapStyle, PDFDocument, PDFHexString, PDFName, TextAlignment, degrees, drawEllipse, rgb, setCharacterSpacing,
  type Color, type PDFField, type PDFFont, type PDFForm, type PDFImage, type PDFPage, type PDFRef,
} from "pdf-lib";

export type PdfTheme = "light" | "dark";

// ─── Fontes ───────────────────────────────────────────────────────

/**
 * display: títulos e números grandes · title: nome do personagem ·
 * body: texto e campos · bodyBold: negrito estático · italic: citações ·
 * label: rótulos pequenos em caixa-alta · type: números e "máquina de escrever".
 */
export const ROLES = ["display", "title", "body", "bodyBold", "italic", "label", "type"] as const;
export type Role = (typeof ROLES)[number];
/** Bytes TrueType/OpenType (sfnt) de cada papel. */
export type FontSet = Record<Role, Uint8Array>;
const FIELD_ROLES: ReadonlySet<Role> = new Set<Role>(["display", "title", "body", "italic", "type"]);

// ─── Paleta ───────────────────────────────────────────────────────

export interface PaletteSpec {
  bg: string; surface: string; surface2: string; ink: string; inkSoft: string; inkFaint: string; accent: string;
  /** Segundo acento (dourado, laca…); padrão = accent. */
  accent2?: string;
  /** Opacidades de --line, --line-strong e --accent-soft. */
  line: number; strong: number; soft: number;
}

export interface Palette {
  bg: Color; surface: Color; surface2: Color; ink: Color; inkSoft: Color; inkFaint: Color;
  line: Color; lineStrong: Color; accent: Color; accentSoft: Color; accent2: Color;
}

type Rgb = [number, number, number];
const hex = (h: string): Rgb => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as Rgb;
const solid = (c: Rgb) => rgb(c[0], c[1], c[2]);
/** Cor avulsa do tema ("#8c1c13"). */
export const color = (h: string) => solid(hex(h));
/** Cor `top` com opacidade `a` sobre `base` (o PDF não tem rgba nas linhas finas). */
const over = (top: Rgb, a: number, base: Rgb) => rgb(...(top.map((v, i) => v * a + base[i] * (1 - a)) as Rgb));

export function makePalette(p: PaletteSpec): Palette {
  const surface = hex(p.surface), ink = hex(p.ink), accent = hex(p.accent);
  return {
    bg: solid(hex(p.bg)), surface: solid(surface), surface2: solid(hex(p.surface2)),
    ink: solid(ink), inkSoft: solid(hex(p.inkSoft)), inkFaint: solid(hex(p.inkFaint)),
    line: over(ink, p.line, surface), lineStrong: over(ink, p.strong, surface),
    accent: solid(accent), accentSoft: over(accent, p.soft, surface), accent2: solid(hex(p.accent2 ?? p.accent)),
  };
}

// ─── Visual de cada sistema ───────────────────────────────────────

export interface Look {
  /** Rótulos pequenos (como `.eyebrow`, `dt` e cabeçalhos de tabela do site). */
  label: { size: number; spacing: number };
  /** Títulos de seção (`.sheet-sec h4`). */
  heading: { size: number; upper: boolean; spacing: number; color: "ink" | "accent"; rule: "line" | "lineStrong"; ruleWidth: number };
  /** Cartão da página: raio, faixa colorida no topo (0 = sem), cor da faixa e moldura dupla (cartaz de "procurado"). */
  card: { radius: number; topBar: number; bar?: "accent" | "accent2"; double?: boolean };
  /** Texto do rodapé: "Sistema · Ficha de personagem". */
  footer: string;
}

// ─── Página (A4, pontos) ──────────────────────────────────────────

export const PAGE_W = 595.28, PAGE_H = 841.89;
export const MARGIN = 16;            // página → cartão
const PAD = 22;                      // cartão → conteúdo
export const X0 = MARGIN + PAD;
export const CW = PAGE_W - 2 * X0;   // largura útil
export const TOP = PAGE_H - MARGIN - 4.5 - 18;
export const BOTTOM = MARGIN + 30;   // reserva o rodapé

// ─── Contexto ─────────────────────────────────────────────────────

export interface Ctx {
  doc: PDFDocument;
  form: PDFForm;
  font: Record<Role, PDFFont>;
  glyphs: Record<Role, Set<number>>;
  pal: Palette;
  look: Look;
  pages: PDFPage[];
  page: PDFPage;
  /** Topo livre da página atual (o PDF conta y de baixo para cima). */
  y: number;
  calc: PDFRef[];
  names: Set<string>;
}

export async function createSheet(o: { fonts: FontSet; pal: Palette; look: Look; title: string; subject: string }): Promise<Ctx> {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const font = {} as Record<Role, PDFFont>;
  const glyphs = {} as Record<Role, Set<number>>;
  const byBytes = new Map<Uint8Array, { font: PDFFont; glyphs: Set<number> }>();
  for (const r of ROLES) {
    const bytes = o.fonts[r];
    let hit = byBytes.get(bytes);
    if (!hit) {
      const full = ROLES.some((x) => o.fonts[x] === bytes && FIELD_ROLES.has(x));
      // Sem ligaduras nem alternativas contextuais: o "fi" (ou o "f" alternativo do Bitter) sai com espaço sobrando no pdf-lib.
      const f = await doc.embedFont(bytes, { subset: !full, features: { liga: false, clig: false, dlig: false, calt: false } });
      hit = { font: f, glyphs: new Set(f.getCharacterSet()) };
      byBytes.set(bytes, hit);
    }
    font[r] = hit.font;
    glyphs[r] = hit.glyphs;
  }
  doc.setTitle(o.title, { showInWindowTitleBar: true });
  doc.setSubject(o.subject);
  doc.setCreator("Hub de RPG");
  doc.setProducer("Hub de RPG · pdf-lib");
  doc.setLanguage("pt-BR");
  const c: Ctx = { doc, form: doc.getForm(), font, glyphs, pal: o.pal, look: o.look, pages: [], page: null!, y: TOP, calc: [], names: new Set() };
  newPage(c);
  return c;
}

/** Rodapés, fontes dos campos no /DR (o Acrobat usa para redesenhar o que for digitado), ordem de cálculo e bytes. */
export async function finishSheet(c: Ctx, who: string): Promise<Uint8Array> {
  const n = c.pages.length;
  c.pages.forEach((page, i) => {
    c.page = page;
    const y = MARGIN + 12;
    hline(c, X0, y + 9, CW, c.pal.line, 0.5);
    label(c, `${c.look.footer}${who ? ` · ${who}` : ""}`, X0, y, 5.2);
    label(c, `Pág. ${i + 1} / ${n}`, X0 + CW, y, 5.2, undefined, "right");
  });
  const acro = c.form.acroForm.dict;
  const fonts = c.doc.context.obj({});
  for (const r of FIELD_ROLES) fonts.set(PDFName.of(c.font[r].name), c.font[r].ref);
  acro.set(PDFName.of("DR"), c.doc.context.obj({ Font: fonts }));
  if (c.calc.length) acro.set(PDFName.of("CO"), c.doc.context.obj(c.calc));
  return c.doc.save({ updateFieldAppearances: false });
}

export function newPage(c: Ctx) {
  const page = c.doc.addPage([PAGE_W, PAGE_H]);
  c.pages.push(page);
  c.page = page;
  const { pal, look } = c;
  page.drawRectangle({ x: 0, y: 0, width: PAGE_W, height: PAGE_H, color: pal.bg });
  const w = PAGE_W - 2 * MARGIN, h = PAGE_H - 2 * MARGIN;
  roundRect(c, MARGIN, MARGIN, w, h, look.card.radius, { fill: pal.surface, stroke: look.card.double ? pal.ink : pal.line, width: look.card.double ? 0.9 : 0.75 });
  if (look.card.double) roundRect(c, MARGIN + 3, MARGIN + 3, w - 6, h - 6, look.card.radius, { stroke: pal.ink, width: 0.9 });
  if (look.card.topBar) {
    const r = Math.min(look.card.radius, look.card.topBar);
    const bar = look.card.bar === "accent2" ? pal.accent2 : pal.accent;
    const t = look.card.topBar;
    // Faixa do topo acompanhando os cantos arredondados do cartão.
    c.page.drawSvgPath(`M0 ${t}V${r}Q0 0 ${r} 0H${w - r}Q${w} 0 ${w} ${r}V${t}Z`, { x: MARGIN, y: MARGIN + h, color: bar });
  }
  c.y = TOP;
}

/** Garante `h` pontos livres; senão, vira a página. */
export function ensure(c: Ctx, h: number) {
  if (c.y - h < BOTTOM) newPage(c);
}

// ─── Texto ────────────────────────────────────────────────────────

/** Trocas para caracteres fora do subconjunto latino das fontes. */
const FALLBACK: Record<string, string> = {
  "⅕": "1/5", "⅓": "1/3", "⅔": "2/3", "¼": "1/4", "¾": "3/4", "→": "->", "←": "<-", "△": "^", "▲": "^",
  "●": "•", "○": "o", "█": "X", "▇": "X", "■": "X", "☐": "[ ]", "☑": "[x]", "✓": "v", "✕": "x", "≤": "<=", "≥": ">=",
  "×": "x", "−": "-", "\t": " ", "\r": "",
};

export function clean(c: Ctx, text: string, f: Role): string {
  const set = c.glyphs[f];
  let out = "";
  for (const ch of text.normalize("NFC")) {
    if (ch === "\n") { out += ch; continue; }
    if (set.has(ch.codePointAt(0)!)) { out += ch; continue; }
    // Fonte decorativa sem acentos (ex.: Shanghai): "é" vira "e".
    const base = ch.normalize("NFD")[0];
    if (base !== ch && set.has(base.codePointAt(0)!)) { out += base; continue; }
    const swap = FALLBACK[ch] ?? ch;
    for (const x of swap) out += set.has(x.codePointAt(0)!) ? x : x === "-" || x === " " ? x : "?";
  }
  return out;
}

export const widthOf = (c: Ctx, text: string, f: Role, size: number, spacing = 0) =>
  c.font[f].widthOfTextAtSize(clean(c, text, f), size) + spacing * [...text].length;

/** Maior tamanho (até `size`, no mínimo `min`) em que o texto cabe na largura. */
export function fit(c: Ctx, text: string, f: Role, size: number, maxW: number, min = size * 0.7): number {
  const w = widthOf(c, text, f, size);
  return w <= maxW ? size : Math.max(min, Math.floor((size * maxW / w) * 10) / 10);
}

export function wrap(c: Ctx, text: string, f: Role, size: number, maxW: number): string[] {
  const lines: string[] = [];
  for (const para of clean(c, text, f).split("\n")) {
    let cur = "";
    for (const word of para.split(/ +/)) {
      const next = cur ? `${cur} ${word}` : word;
      if (cur && c.font[f].widthOfTextAtSize(next, size) > maxW) { lines.push(cur); cur = word; } else cur = next;
    }
    lines.push(cur);
  }
  return lines;
}

export interface TextOpts { f: Role; size: number; color?: Color; spacing?: number; align?: "left" | "center" | "right"; upper?: boolean; rotate?: number }

/** Desenha uma linha de texto (baseline em `y`) e devolve a largura. */
export function text(c: Ctx, raw: string, x: number, y: number, o: TextOpts): number {
  const s = clean(c, o.upper ? raw.toLocaleUpperCase("pt-BR") : raw, o.f);
  const sp = o.spacing ?? 0;
  const w = c.font[o.f].widthOfTextAtSize(s, o.size) + sp * [...s].length;
  const dx = o.align === "center" ? -w / 2 : o.align === "right" ? -w : 0;
  if (sp) c.page.pushOperators(setCharacterSpacing(sp));
  c.page.drawText(s, { x: x + dx, y, size: o.size, font: c.font[o.f], color: o.color ?? c.pal.ink, rotate: o.rotate ? degrees(o.rotate) : undefined });
  if (sp) c.page.pushOperators(setCharacterSpacing(0));
  return w;
}

/** Parágrafo com quebra de linha; devolve a altura usada. */
export function paragraph(c: Ctx, raw: string, x: number, top: number, w: number, o: TextOpts & { lh?: number }): number {
  const lh = o.lh ?? o.size * 1.35;
  const lines = wrap(c, raw, o.f, o.size, w);
  lines.forEach((ln, i) => text(c, ln, x, top - o.size - i * lh, o));
  return lines.length * lh;
}

/** Rótulo pequeno em caixa-alta e espaçado. */
export const label = (c: Ctx, s: string, x: number, y: number, size = c.look.label.size, color?: Color, align?: TextOpts["align"]) =>
  text(c, s, x, y, { f: "label", size, color: color ?? c.pal.inkFaint, spacing: size * c.look.label.spacing, upper: true, align });

// ─── Formas ───────────────────────────────────────────────────────

export function roundRect(c: Ctx, x: number, y: number, w: number, h: number, r: number, o: { fill?: Color; stroke?: Color; width?: number; dash?: number[] }) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  const p = `M${r} 0H${w - r}Q${w} 0 ${w} ${r}V${h - r}Q${w} ${h} ${w - r} ${h}H${r}Q0 ${h} 0 ${h - r}V${r}Q0 0 ${r} 0Z`;
  c.page.drawSvgPath(p, { x, y: y + h, color: o.fill, borderColor: o.stroke, borderWidth: o.stroke ? o.width ?? 0.75 : undefined, borderDashArray: o.dash });
}

export const hline = (c: Ctx, x: number, y: number, w: number, color: Color, thickness = 0.6, dash?: number[]) =>
  c.page.drawLine({ start: { x, y }, end: { x: x + w, y }, thickness, color, dashArray: dash });

export const vline = (c: Ctx, x: number, y: number, h: number, color: Color, thickness = 0.6) =>
  c.page.drawLine({ start: { x, y }, end: { x, y: y + h }, thickness, color });

export function circle(c: Ctx, cx: number, cy: number, r: number, o: { fill?: Color; stroke?: Color; width?: number; dash?: number[] }) {
  c.page.drawCircle({ x: cx, y: cy, size: r, color: o.fill, borderColor: o.stroke, borderWidth: o.stroke ? o.width ?? 0.75 : undefined, borderDashArray: o.dash });
}

/** Desenha um SVG (viewBox `box`×`box`) com o canto superior esquerdo em (x, top) e lado `size`. */
export function svg(c: Ctx, paths: { d: string; stroke?: Color; fill?: Color; width?: number; dash?: number[]; cap?: "round" | "butt" }[], x: number, top: number, size: number, box = 120) {
  const scale = size / box;
  for (const p of paths) {
    c.page.drawSvgPath(p.d, {
      x, y: top, scale, color: p.fill, borderColor: p.stroke, borderWidth: p.stroke ? p.width ?? 2 : undefined,
      borderDashArray: p.dash, borderLineCap: p.cap === "butt" ? LineCapStyle.Butt : LineCapStyle.Round,
    });
  }
}

/** Caminho SVG de um círculo (para `svg`). */
export const ring = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

export function image(c: Ctx, img: PDFImage, x: number, top: number, size: number) {
  const k = Math.min(size / img.width, size / img.height);
  const w = img.width * k, h = img.height * k;
  c.page.drawImage(img, { x: x + (size - w) / 2, y: top - size + (size - h) / 2, width: w, height: h });
}

// ─── Campos ───────────────────────────────────────────────────────

export interface FieldOpts { f: Role; size: number; color?: Color; align?: "left" | "center" | "right"; multiline?: boolean; shrink?: boolean }

function claim(c: Ctx, name: string) {
  if (c.names.has(name)) throw new Error(`campo duplicado: ${name}`);
  c.names.add(name);
}

/** Campo de texto transparente (o visual é desenhado à parte). */
export function field(c: Ctx, name: string, value: string, x: number, y: number, w: number, h: number, o: FieldOpts) {
  claim(c, name);
  const font = c.font[o.f];
  const v = clean(c, value, o.f);
  const tf = c.form.createTextField(name);
  if (o.multiline) tf.enableMultiline();
  tf.setText(v);
  tf.setAlignment(o.align === "center" ? TextAlignment.Center : o.align === "right" ? TextAlignment.Right : TextAlignment.Left);
  tf.addToPage(c.page, { x, y, width: w, height: h, font, textColor: o.color ?? c.pal.ink, backgroundColor: undefined, borderColor: undefined, borderWidth: 0 });
  const size = o.shrink && !o.multiline && v ? fit(c, v, o.f, o.size, w - 4, o.size * 0.6) : o.size;
  tf.setFontSize(size);
  tf.defaultUpdateAppearances(font);
  return tf;
}

export interface CheckOpts {
  /** square: caixa com ✓ · dot: bolinha que fica cheia (Vampiro, Sacramento) · bare: só a marca (sobre um desenho). */
  shape?: "square" | "dot" | "bare";
  mark?: Color;
  ring?: Color;
  /** Cor do fundo sob uma caixa "bare" (o pdf-lib contorna com 1pt mesmo sem borda). */
  under?: Color;
}

export function check(c: Ctx, name: string, on: boolean, x: number, y: number, size: number, o: CheckOpts = {}) {
  claim(c, name);
  const shape = o.shape ?? "square";
  const cb = c.form.createCheckBox(name);
  cb.addToPage(c.page, {
    x, y, width: size, height: size, textColor: o.mark ?? c.pal.accent, backgroundColor: undefined,
    borderColor: shape === "square" ? o.ring ?? c.pal.inkSoft : o.under ?? c.pal.surface, borderWidth: shape === "square" ? 0.9 : 0,
  });
  if (shape === "dot") {
    const ringC = o.ring ?? c.pal.inkSoft, fill = o.mark ?? c.pal.ink;
    cb.updateAppearances((_cb, widget) => {
      const { width, height } = widget.getRectangle();
      const r = Math.min(width, height) / 2 - 0.6;
      const base = { x: width / 2, y: height / 2, xScale: r, yScale: r, borderWidth: 0.9 };
      const off = drawEllipse({ ...base, color: undefined, borderColor: ringC });
      const onOps = drawEllipse({ ...base, color: fill, borderColor: fill });
      return { normal: { on: onOps, off }, down: { on: onOps, off } };
    });
  }
  if (on) cb.check();
  return cb;
}

/** Ação "Calcular" em JavaScript (PDF 1.3 /AA /C) + ordem de cálculo em /CO. */
export function calc(c: Ctx, target: PDFField, js: string) {
  const action = c.doc.context.obj({ S: "JavaScript", JS: PDFHexString.fromText(js) });
  target.acroField.dict.set(PDFName.of("AA"), c.doc.context.obj({ C: action }));
  c.calc.push(target.ref);
}

export const jsFraction = (src: string, div: number) =>
  `var s=String(this.getField(${JSON.stringify(src)}).value);var v=parseInt(s,10);event.value=isNaN(v)?"":String(Math.floor(v/${div}));`;
/** Modificador de atributo d20: ⌊(valor − 10) / 2⌋, com sinal. */
export const jsD20Mod = (src: string) =>
  `var v=parseInt(String(this.getField(${JSON.stringify(src)}).value),10);if(isNaN(v)){event.value="";}else{var m=Math.floor((v-10)/2);event.value=(m>=0?"+":"")+m;}`;
export const jsCopy = (src: string) => `event.value=this.getField(${JSON.stringify(src)}).value;`;

// ─── Blocos ───────────────────────────────────────────────────────

/** Título de seção com fio embaixo; avança o cursor. `keep` = altura do conteúdo que não pode ficar separado do título. */
export function heading(c: Ctx, title: string, note?: string, x = X0, w = CW, keep = 13) {
  ensure(c, 27 + keep);
  const h = c.look.heading;
  const base = c.y - h.size;
  const tw = text(c, title, x, base, { f: "display", size: h.size, upper: h.upper, spacing: h.spacing, color: h.color === "accent" ? c.pal.accent : c.pal.ink });
  if (note) text(c, note, x + tw + 6, base, { f: "body", size: 6.6, color: c.pal.inkFaint });
  hline(c, x, base - 5, w, h.rule === "line" ? c.pal.line : c.pal.lineStrong, h.ruleWidth);
  c.y = base - 13;
}

/** Subtítulo menor (dentro de uma seção). */
export function subheading(c: Ctx, title: string, x: number, y: number) {
  const h = c.look.heading;
  return text(c, title, x, y, { f: "display", size: h.size * 0.8, upper: h.upper, spacing: h.spacing, color: h.color === "accent" ? c.pal.accent : c.pal.ink });
}

/** Entrelinha do pdf-lib em campos multilinha (altura da fonte + 20%). */
export const fieldLH = (c: Ctx, f: Role, size: number) => c.font[f].heightAtSize(size) * 1.2;
/** Altura de um campo multilinha com `n` linhas. */
export const multiH = (c: Ctx, f: Role, size: number, n: number) => fieldLH(c, f, size) * n + 4;

/** Linhas pautadas sob um campo multilinha. */
export function ruled(c: Ctx, x: number, top: number, w: number, lines: number, lh: number) {
  for (let i = 1; i <= lines; i++) hline(c, x, top - i * lh, w, c.pal.line, 0.5);
}

/** Campo multilinha pautado, com altura pelo conteúdo (mín. `minLines`). Devolve a altura. */
export function textArea(c: Ctx, name: string, value: string, x: number, top: number, w: number, o: { minLines?: number; maxLines?: number; size?: number; color?: Color } = {}): number {
  const size = o.size ?? 7.4;
  const lines = Math.min(o.maxLines ?? 40, Math.max(o.minLines ?? 3, wrap(c, value, "body", size, w - 4).length));
  const h = multiH(c, "body", size, lines);
  ruled(c, x, top, w, lines, h / lines);
  field(c, name, value.trim(), x - 2, top - h, w + 2, h, { f: "body", size, multiline: true, color: o.color });
  return h;
}

/** Rótulo + campo de uma linha + fio (como os `dl` de dados do site). Devolve a altura. */
export function labeled(c: Ctx, lab: string, name: string, value: string, x: number, top: number, w: number, size = 8.4): number {
  label(c, lab, x, top - 6);
  field(c, name, value, x - 2, top - 22, w + 2, 14, { f: "body", size, shrink: true });
  hline(c, x, top - 22, w, c.pal.line, 0.5);
  return 27;
}

/** Seção "Anotações" ocupando o resto da última página (ou uma página nova). */
export function notes(c: Ctx, note = "o que acontecer na campanha", value = "") {
  if (c.y - BOTTOM < 70) newPage(c);
  heading(c, "Anotações", note);
  const size = 7.6;
  const lh = fieldLH(c, "body", size);
  const lines = Math.max(3, Math.floor((c.y - BOTTOM - 8) / lh));
  const fh = lh * lines + 4;
  ruled(c, X0, c.y, CW, lines, fh / lines);
  field(c, "anotacoes", value.trim(), X0 - 2, c.y - fh, CW + 2, fh, { f: "body", size, multiline: true });
  c.y -= fh;
}

/** Tabela com cabeçalho em faixa e linhas de campos. `cols` = [rótulo, peso]. Devolve as posições x e larguras. */
export function tableHead(c: Ctx, cols: readonly (readonly [string, number])[], x: number, top: number, w: number, hh = 13) {
  const sum = cols.reduce((a, [, p]) => a + p, 0);
  const xs: number[] = [], ws: number[] = [];
  let acc = x;
  for (const [, p] of cols) { xs.push(acc); ws.push((w * p) / sum); acc += (w * p) / sum; }
  c.page.drawRectangle({ x, y: top - hh, width: w, height: hh, color: c.pal.surface2 });
  cols.forEach(([t], i) => label(c, t, xs[i] + 4, top - hh / 2 - 2.2, 5.4));
  return { xs, ws };
}

/** Lista de itens (nome em destaque + descrição) como campos editáveis com barra lateral. Devolve a altura. */
export function featureBlock(c: Ctx, name: string, title: string, sub: string, desc: string, x: number, top: number, w: number, o: { bar?: Color; descSize?: number; minLines?: number } = {}): number {
  const ds = o.descSize ?? 6.8;
  const lines = Math.max(o.minLines ?? 1, wrap(c, desc, "body", ds, w - 12).length);
  const dh = desc || o.minLines ? multiH(c, "body", ds, lines) : 0;
  const h = 14 + dh + 5;
  c.page.drawRectangle({ x, y: top - h + 4, width: 2, height: h - 4, color: o.bar ?? c.pal.accentSoft });
  const tw = Math.min(w * 0.62, Math.max(w * 0.35, widthOf(c, title, "display", 9.4) + 10));
  field(c, `${name}`, title, x + 6, top - 13, tw, 13, { f: "display", size: 9.4, shrink: true });
  field(c, `${name}_obs`, sub, x + 6 + tw, top - 13, w - tw - 6, 13, { f: "body", size: 6.3, color: c.pal.inkFaint, shrink: true });
  if (!title) hline(c, x + 8, top - 13, w - 8, c.pal.line, 0.5);
  if (dh) field(c, `${name}_desc`, desc, x + 6, top - 14 - dh, w - 6, dh, { f: "body", size: ds, color: c.pal.inkSoft, multiline: true });
  return h;
}

/** Altura que `featureBlock` vai ocupar. */
export function featureHeight(c: Ctx, desc: string, w: number, o: { descSize?: number; minLines?: number } = {}): number {
  const ds = o.descSize ?? 6.8;
  const lines = Math.max(o.minLines ?? 1, wrap(c, desc, "body", ds, w - 12).length);
  return 14 + (desc || o.minLines ? multiH(c, "body", ds, lines) : 0) + 5;
}

/**
 * Carimbo inclinado (NEX, Nível…): só a moldura gira, como o `rotate()` do site;
 * legenda, número e subtítulo ficam retos para serem campos editáveis.
 */
export function stamp(c: Ctx, o: {
  cx: number; cy: number; w: number; h: number; deg: number; color: Color; caption: string; captionFont?: Role;
  name: string; value: string; size: number; sub?: { name: string; value: string; size: number }; frame?: number;
}) {
  const a = (-o.deg * Math.PI) / 180;
  const bx = o.cx - (Math.cos(a) * o.w / 2 - Math.sin(a) * o.h / 2);
  const by = o.cy - (Math.sin(a) * o.w / 2 + Math.cos(a) * o.h / 2);
  c.page.drawRectangle({ x: bx, y: by, width: o.w, height: o.h, rotate: degrees(-o.deg), borderColor: o.color, borderWidth: o.frame ?? 1.5 });
  const capF = o.captionFont ?? "label";
  text(c, o.caption, o.cx, o.cy + o.h / 2 - 11, { f: capF, size: capF === "label" ? 5.4 : 7, color: o.color, align: "center", upper: capF === "label", spacing: capF === "label" ? 0.7 : 0 });
  const vy = o.sub ? o.cy - o.size * 0.45 : o.cy - o.size * 0.55;
  field(c, o.name, o.value, o.cx - o.w / 2 + 4, vy, o.w - 8, o.size * 1.05, { f: "display", size: o.size, color: o.color, align: "center", shrink: true });
  if (o.sub) field(c, o.sub.name, o.sub.value, o.cx - o.w / 2 + 3, o.cy - o.h / 2 + 3, o.w - 6, o.sub.size + 4, { f: "body", size: o.sub.size, color: o.color, align: "center", shrink: true });
}

export interface Feature { title: string; sub: string; desc: string }

/**
 * Título de seção + itens em duas colunas (nome, origem e descrição editáveis),
 * com `blank` itens vazios no fim para o que for ganho em jogo.
 */
export function featureGrid(c: Ctx, prefix: string, items: Feature[], title: string, o: { note?: string; blank?: number; bar?: Color } = {}) {
  const list = [...items, ...Array.from({ length: o.blank ?? 2 }, () => ({ title: "", sub: "", desc: "" }))];
  const gap = 18, w = (CW - gap) / 2;
  const hs = list.map((f) => featureHeight(c, f.desc, w, { minLines: f.title ? 1 : 2 }));
  heading(c, title, o.note, X0, CW, Math.max(hs[0] ?? 0, hs[1] ?? 0));
  for (let i = 0; i < list.length; i += 2) {
    const rowH = Math.max(hs[i], hs[i + 1] ?? 0);
    ensure(c, rowH);
    for (let j = 0; j < 2 && i + j < list.length; j++) {
      const f = list[i + j];
      featureBlock(c, `${prefix}_${i + j + 1}`, f.title, f.sub, f.desc, X0 + j * (w + gap), c.y, w, { bar: o.bar ?? c.pal.accentSoft, minLines: f.title ? 1 : 2 });
    }
    c.y -= rowH + 2;
  }
  c.y -= 6;
}

/** Fileira de caixas redondas para marcar (Círculos, trilhas): `solid` primeiras com aro forte, o resto tracejado-claro. */
export function dotRow(c: Ctx, name: string, total: number, x: number, y: number, size: number, o: { solid?: number; ring?: Color; mark?: Color; gap?: number; checked?: number } = {}) {
  const gap = o.gap ?? 3;
  for (let i = 0; i < total; i++) {
    const strong = i < (o.solid ?? total);
    check(c, `${name}_${i + 1}`, i < (o.checked ?? 0), x + i * (size + gap), y, size, { shape: "dot", ring: strong ? o.ring ?? c.pal.inkSoft : c.pal.lineStrong, mark: o.mark ?? c.pal.ink });
  }
  return total * (size + gap) - gap;
}

/** "Nome do Herói" → "nome-do-heroi". */
export const slug = (v: string) => v.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const pdfName = (name: string, fallback: string, suffix: string) => `${slug(name) || fallback}-${suffix}.pdf`;
