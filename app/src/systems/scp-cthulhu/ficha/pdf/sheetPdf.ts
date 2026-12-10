// ══════════════════════════════════════════════════════════════════
//  Ficha de Agente em PDF preenchível.
//  Desenha a ficha com o visual do site (cores do tema, Barlow
//  Condensed, IBM Plex Sans e Plex Mono, faixa vermelha, emblema e
//  carimbo de nível) e põe um campo de formulário em tudo que muda
//  durante o jogo: características, PV/SAN/Sorte/PM, perícias com
//  marca de evolução, armas, Aspectos, uniformes, itens, Favores,
//  histórico e anotações. ½ e ⅕ têm ação de cálculo em JavaScript
//  de formulário (para leitores que a executam, como o Acrobat).
// ══════════════════════════════════════════════════════════════════

import { LineCapStyle, degrees } from "pdf-lib";
import {
  BOTTOM, CW, TOP, X0, calc, check, createSheet, ensure, field, finishSheet, fit, heading, hline, jsCopy, jsFraction,
  label, makePalette, multiH, notes, pdfName, roundRect, ruled, slug, text, widthOf, wrap,
  type Ctx, type FieldOpts, type FontSet, type Look, type Palette, type PdfTheme, type Role,
} from "@/shared/pdf/kit";
import {
  ASPECT_TYPES, CHARS, FAVOR_KEYS, FREE_GROUPS, HISTORY_FIELDS, SECURITY_LEVELS, UNARMED, armorIndex, aspectIndex,
  build, charFinal, damageBonus, damageWithDb, deptLabel, disruption, eraDef, funcOf, hpMax, isOccupational, luckFinal,
  mov, mpMax, ritualIndex, rm, sanMax, sanStart, shownSkills, skillLabel, skillValue, specOf, startingFavors, uniformIndex,
  uniformSus, weaponSkillValue, type ScpState,
} from "../engine";

/** Mesmos tokens de styles/scp.css. */
export function palette(theme: PdfTheme): Palette {
  return makePalette(theme === "dark"
    ? { bg: "#0c0e0f", surface: "#14171a", surface2: "#1c2023", ink: "#e5e8e6", inkSoft: "#a6aeb1", inkFaint: "#6c757a", accent: "#e5484d", line: 0.09, strong: 0.2, soft: 0.16 }
    : { bg: "#e8eae7", surface: "#f8f9f7", surface2: "#e0e3df", ink: "#121619", inkSoft: "#4a5358", inkFaint: "#838b8f", accent: "#a3161b", line: 0.12, strong: 0.26, soft: 0.1 });
}

const LOOK: Look = {
  label: { size: 5.6, spacing: 0.1 },
  heading: { size: 12.5, upper: true, spacing: 0.12, color: "ink", rule: "lineStrong", ruleWidth: 0.75 },
  card: { radius: 2.5, topBar: 4.5 },
  footer: "SCP-Cthulhu · Ficha de Agente",
};

const LH = (size: number) => size * 1.32;

/** Emblema da Fundação (mesmo SVG 120×120 de ScpShell). `x, y` = canto superior esquerdo. */
function emblem(c: Ctx, x: number, y: number, size: number) {
  const s = size / 120;
  const color = c.pal.accent;
  const ring = (r: number) => `M${60 - r} 60a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
  const rot = (px: number, py: number, deg: number) => {
    const a = (deg * Math.PI) / 180, dx = px - 60, dy = py - 60;
    return `${(60 + dx * Math.cos(a) - dy * Math.sin(a)).toFixed(2)} ${(60 + dx * Math.sin(a) + dy * Math.cos(a)).toFixed(2)}`;
  };
  const arrows = [0, 120, 240].map((d) => `M${rot(60, 10, d)}L${rot(60, 36, d)}M${rot(49, 27, d)}L${rot(60, 40, d)}L${rot(71, 27, d)}`).join("");
  const base = { x, y, scale: s, borderColor: color, borderLineCap: LineCapStyle.Round };
  c.page.drawSvgPath(ring(50), { ...base, borderWidth: 4 });
  c.page.drawSvgPath(ring(41), { ...base, borderWidth: 1.6, borderDashArray: [3, 5], borderLineCap: LineCapStyle.Butt });
  c.page.drawSvgPath(ring(12), { ...base, borderWidth: 5 });
  c.page.drawSvgPath(arrows, { ...base, borderWidth: 5 });
}

/** Campo de valor com ½ e ⅕ calculados a partir dele. */
function fractions(c: Ctx, base: string, value: number, half: [number, number, number], fifth: [number, number, number], o: FieldOpts) {
  const h = field(c, `${base}_meio`, String(Math.floor(value / 2)), half[0], half[1], half[2], o.size + 4, o);
  const f = field(c, `${base}_quinto`, String(Math.floor(value / 5)), fifth[0], fifth[1], fifth[2], o.size + 4, o);
  calc(c, h, jsFraction(base, 2));
  calc(c, f, jsFraction(base, 5));
}

function header(c: Ctx, s: ScpState) {
  const { pal } = c;
  const top = c.y + 6;
  const f = funcOf(s);
  emblem(c, X0, top, 54);
  const tx = X0 + 54 + 14;
  const stampW = 66, stampH = 58;
  const stampX = X0 + CW - stampW - 4;
  const tw = stampX - tx - 14;
  label(c, `SCP-Cthulhu · Ficha de Agente · ${s.era ? eraDef(s.era).label : ""}`, tx, top - 9, 6.2);
  field(c, "nome", s.name.toLocaleUpperCase("pt-BR"), tx - 2, top - 40, tw, 28, { f: "display", size: 24, shrink: true });
  field(c, "titulo", s.title ? `“${s.title}”` : "", tx - 2, top - 56, tw * 0.45, 14, { f: "italic", size: 9.5, color: pal.accent, shrink: true });
  field(c, "funcao", f?.label ?? "", tx + tw * 0.45, top - 56, tw * 0.55, 14, { f: "body", size: 9.5, shrink: true });
  hline(c, tx, top - 57, tw - 2, pal.line, 0.5, [1, 1.5]);

  // Carimbo de nível (só a moldura vai inclinada, como o `rotate(2deg)` do site)
  const cx = stampX + stampW / 2, cy = top - 30;
  const a = (-2 * Math.PI) / 180;
  const bx = cx - (Math.cos(a) * stampW / 2 - Math.sin(a) * stampH / 2);
  const by = cy - (Math.sin(a) * stampW / 2 + Math.cos(a) * stampH / 2);
  c.page.drawRectangle({ x: bx, y: by, width: stampW, height: stampH, rotate: degrees(-2), borderColor: pal.accent, borderWidth: 1.5 });
  label(c, "Nível", cx, cy + 18, 5.4, pal.accent, "center");
  field(c, "nivel", String(s.security), cx - 24, cy - 13, 48, 28, { f: "display", size: 27, color: pal.accent, align: "center" });
  field(c, "nivel_nome", SECURITY_LEVELS[s.security]?.label.toLocaleUpperCase("pt-BR") ?? "", cx - 31, cy - 25, 62, 10, { f: "type", size: 5.6, color: pal.accent, align: "center", shrink: true });

  c.y = top - 68;
  hline(c, X0, c.y, CW, pal.ink, 1.5);
  c.y -= 12;
}

function meta(c: Ctx, s: ScpState) {
  const gap = 12, colW = (CW - 3 * gap) / 4;
  const cell = (col: number, row: number, span: number, lab: string, name: string, value: string, w = colW * span + gap * (span - 1), dx = 0) => {
    const x = X0 + col * (colW + gap) + dx, top = c.y - row * 27;
    label(c, lab, x, top - 6);
    field(c, name, value, x - 2, top - 22, w + 2, 14, { f: "body", size: 8.4, shrink: true });
    hline(c, x, top - 22, w, c.pal.line, 0.5);
  };
  const half = (colW - gap / 2) / 2;
  cell(0, 0, 1, "Departamento", "departamento", s.dept ? `${s.dept} · ${deptLabel(s.dept, s.era)}` : "");
  cell(1, 0, 1, "Classe de Pessoal", "classe_pessoal", s.personnel);
  cell(2, 0, 1, "Classe de Disrupção", "classe_disrupcao", disruption(s).label);
  cell(3, 0, 1, "Jogador", "jogador", s.player);
  cell(0, 1, 1, "Idade", "idade", s.age === null ? "" : String(s.age), half);
  cell(0, 1, 1, "Sexo", "sexo", s.sex, half, half + gap / 2);
  cell(1, 1, 1, "Residência", "residencia", s.residence);
  cell(2, 1, 1, "Local de nascimento", "nascimento", s.birthplace);
  cell(3, 1, 1, "Capítulos sobrevividos", "capitulos", String(s.chapters));
  c.y -= 2 * 27 + 8;
}

function characteristics(c: Ctx, s: ScpState) {
  heading(c, "Características");
  const gap = 5, w = (CW - 7 * gap) / 8, h = 52;
  const top = c.y;
  CHARS.forEach((ch, i) => {
    const x = X0 + i * (w + gap), v = charFinal(s, ch.key);
    roundRect(c, x, top - h, w, h, 2.5, { stroke: c.pal.lineStrong, width: 1.1 });
    const extra = ch.key === "int" ? "Ideia" : ch.key === "edu" ? "Saber" : "";
    const aw = widthOf(c, ch.abbr, "label", 7, 0.28) + (extra ? 3 + widthOf(c, extra, "body", 5.2) : 0);
    const ax = x + w / 2 - aw / 2;
    const used = text(c, ch.abbr, ax, top - 10, { f: "label", size: 7, color: c.pal.accent, spacing: 0.28 });
    if (extra) text(c, extra, ax + used + 3, top - 10, { f: "body", size: 5.2, color: c.pal.inkFaint });
    const base = `car_${ch.abbr}`;
    field(c, base, String(v), x + 3, top - 36, w - 6, 24, { f: "display", size: 21, align: "center" });
    text(c, "·", x + w / 2, top - 46, { f: "type", size: 6.6, color: c.pal.inkSoft, align: "center" });
    fractions(c, base, v, [x + 3, top - 49, w / 2 - 7], [x + w / 2 + 4, top - 49, w / 2 - 7], { f: "type", size: 6.6, color: c.pal.inkSoft, align: "center" });
  });
  c.y = top - h - 14;
}

const STATES = ["Lesão Grave", "Morrendo", "Inconsciente", "Insanidade temporária", "Insanidade indefinida", "Classe E"];

function derived(c: Ctx, s: ScpState) {
  heading(c, "Atributos derivados", "atual e máximo");
  const { pal } = c;
  const gap = 5, w = (CW - 7 * gap) / 8, h = 54;
  const top = c.y;
  const tiles = ["Pontos de Vida", "Sanidade", "Sorte", "Pontos de Magia", "Res. Memética", "Movimento", "Dano extra / Corpo", "Reverência"];
  tiles.forEach((t, i) => {
    const x = X0 + i * (w + gap);
    roundRect(c, x, top - h, w, h, 2.5, { fill: pal.surface2 });
    label(c, t, x + w / 2, top - 9, 5.2, undefined, "center");
  });
  const big = (i: number, name: string, v: string | number, dx = 0, ww = w - 6) =>
    field(c, name, String(v), X0 + i * (w + gap) + 3 + dx, top - 35, ww, 22, { f: "display", size: 18, align: "center", shrink: true });
  const small = (i: number, pre: string, name: string, v: number) => {
    const x = X0 + i * (w + gap);
    text(c, pre, x + w / 2 - 2, top - 46, { f: "body", size: 6.2, color: pal.inkSoft, align: "right" });
    field(c, name, String(v), x + w / 2, top - 49, w / 2 - 4, 10, { f: "type", size: 6.6, color: pal.inkSoft });
  };
  big(0, "pv_atual", hpMax(s)); small(0, "máx.", "pv_max", hpMax(s));
  big(1, "san_atual", sanStart(s)); small(1, "máx.", "san_max", sanMax(s));
  big(2, "sorte", luckFinal(s));
  big(3, "pm_atual", mpMax(s)); small(3, "máx.", "pm_max", mpMax(s));
  big(4, "rm", rm(s));
  {
    const x = X0 + 4 * (w + gap);
    text(c, "·", x + w / 2, top - 46, { f: "type", size: 6.6, color: pal.inkSoft, align: "center" });
    fractions(c, "rm", rm(s), [x + 3, top - 49, w / 2 - 7], [x + w / 2 + 4, top - 49, w / 2 - 7], { f: "type", size: 6.6, color: pal.inkSoft, align: "center" });
  }
  big(5, "mov", mov(s));
  {
    const x = X0 + 6 * (w + gap);
    field(c, "bd", damageBonus(s), x + 2, top - 35, w / 2 - 5, 22, { f: "display", size: 15, align: "right", shrink: true });
    text(c, "/", x + w / 2, top - 29, { f: "display", size: 15, color: pal.inkFaint, align: "center" });
    field(c, "corpo", String(build(s)), x + w / 2 + 3, top - 35, w / 2 - 5, 22, { f: "display", size: 15, align: "left", shrink: true });
    text(c, "BD", x + w / 4 + 1, top - 46, { f: "body", size: 5.6, color: pal.inkFaint, align: "center" });
    text(c, "Corpo", x + (3 * w) / 4 - 1, top - 46, { f: "body", size: 5.6, color: pal.inkFaint, align: "center" });
  }
  {
    // Reverência: 5 triângulos; cada um é uma caixa de marcar sem moldura
    const x = X0 + 7 * (w + gap), t = 8.6, g = (w - 5 * t) / 6;
    for (let k = 0; k < 5; k++) {
      const tx = x + g + k * (t + g), ty = top - 24;
      c.page.drawSvgPath(`M${t / 2} 0L${t} ${t}L0 ${t}Z`, { x: tx, y: ty, borderColor: pal.inkSoft, borderWidth: 0.9 });
      check(c, `reverencia_${k + 1}`, false, tx + 1.3, ty - t + 0.6, t - 2.6, { shape: "bare", under: pal.surface2 });
    }
    text(c, "marque ao ganhar", x + w / 2, top - 46, { f: "body", size: 5.6, color: pal.inkFaint, align: "center" });
  }
  c.y = top - h - 10;

  // Estados
  let x = X0;
  const y = c.y - 8;
  for (const st of STATES) {
    const lw = widthOf(c, st, "body", 7.4);
    if (x + 11 + lw > X0 + CW) break;
    check(c, `estado_${fieldKey(st)}`, false, x, y - 1, 7.2);
    text(c, st, x + 10.5, y, { f: "body", size: 7.4, color: pal.inkSoft });
    x += 10.5 + lw + 13;
  }
  c.y = y - 14;
}

/** "Lesão Grave" → "lesao_grave" (nomes de campo). */
const fieldKey = (v: string) => slug(v).replace(/-/g, "_");

function skills(c: Ctx, s: ScpState) {
  const { pal } = c;
  type Row = { label: string; v: number; occ: boolean; mark: boolean; group?: string; blank?: boolean; key?: string };
  const emptyGroups = FREE_GROUPS.filter((g) => !s.specs.some((sp) => sp.group === g.key));
  const rows: Row[] = [
    ...shownSkills(s).map((k) => {
      // Especialização ainda sem nome ("Ciência (—)") vira "Ciência:" + campo para escrever
      const sp = specOf(s, k);
      const group = sp && !sp.name.trim() ? FREE_GROUPS.find((g) => g.key === sp.group)?.label : undefined;
      return { key: k, label: group ?? skillLabel(s, k), group, v: skillValue(s, k), occ: isOccupational(s, k), mark: k !== "conhecimento" && k !== "credito" };
    }),
    ...emptyGroups.map((g) => ({ label: g.label, group: g.label, v: g.base, occ: false, mark: true })),
  ].sort((a, b) => a.label.localeCompare(b.label, "pt-BR"));
  const blanks = 3 + ((3 - (rows.length % 3)) % 3);
  for (let i = 0; i < blanks; i++) rows.push({ label: "", v: 0, occ: false, mark: true, blank: true });
  const gap = 14, colW = (CW - 2 * gap) / 3, rh = 11.4;
  const perCol = Math.ceil(rows.length / 3);

  // Cabeçalho com legenda desenhada (● e ☐ não existem nas fontes)
  ensure(c, 30 + perCol * rh + 4);
  const base = c.y - 12;
  let lx = X0 + text(c, "Perícias", X0, base, { f: "display", size: 12.5, upper: true, spacing: 0.12 }) + 6;
  const note = (t: string) => { lx += text(c, t, lx, base, { f: "body", size: 6.6, color: pal.inkFaint }); };
  note("valor, ½ e 1/5 ·  ");
  c.page.drawCircle({ x: lx + 2, y: base + 2.2, size: 1.8, color: pal.accent });
  lx += 6; note("ocupacional ·  ");
  c.page.drawRectangle({ x: lx, y: base - 0.5, width: 5.6, height: 5.6, borderColor: pal.inkSoft, borderWidth: 0.8 });
  lx += 8.5; note("marque para evolução (teste ao fim do capítulo)");
  hline(c, X0, base - 5, CW, pal.lineStrong, 0.75);
  c.y = base - 11;

  const numW = 14;
  const labelW = colW - 10 - 3 * numW - 3;
  const top = c.y;
  const fieldOf = new Map<string, string>();
  rows.forEach((r, i) => {
    const col = Math.floor(i / perCol), row = i % perCol;
    const x = X0 + col * (colW + gap), y = top - (row + 1) * rh;
    const base = `pericia_${i + 1}`;
    if (r.key) fieldOf.set(r.key, base);
    hline(c, x, y, colW, pal.lineStrong, 0.45, [0.6, 1.4]);
    if (r.mark) check(c, `${base}_evo`, false, x + 0.5, y + 2.4, 6.4);
    let tx = x + 10;
    if (r.occ) { c.page.drawCircle({ x: tx + 1.8, y: y + 4.6, size: 1.6, color: pal.accent }); tx += 5.5; }
    const lw = x + 10 + labelW - tx;
    const color = r.v > 0 || r.blank ? pal.ink : pal.inkFaint;
    if (r.blank) {
      field(c, `${base}_nome`, "", tx - 1.5, y + 0.5, lw + 1.5, rh - 1, { f: "body", size: 7.2 });
    } else if (r.group) {
      const gw = text(c, `${r.group}:`, tx, y + 3, { f: "body", size: 7.2, color });
      field(c, `${base}_nome`, "", tx + gw + 1, y + 0.5, lw - gw - 1, rh - 1, { f: "body", size: 7.2 });
    } else {
      const f: Role = r.occ ? "bodyBold" : "body";
      text(c, r.label, tx, y + 3, { f, size: fit(c, r.label, f, 7.2, lw, 5.4), color });
    }
    const nx = x + colW - 3 * numW;
    const v = r.blank ? "" : String(r.v).padStart(2, "0");
    field(c, base, v, nx, y + 0.5, numW, rh - 1, { f: "type", size: 7.2, align: "right", color });
    if (r.blank) {
      field(c, `${base}_meio`, "", nx + numW, y + 0.5, numW, rh - 1, { f: "type", size: 6.3, align: "right", color: pal.inkFaint });
      field(c, `${base}_quinto`, "", nx + 2 * numW, y + 0.5, numW, rh - 1, { f: "type", size: 6.3, align: "right", color: pal.inkFaint });
      calc(c, c.form.getTextField(`${base}_meio`), jsFraction(base, 2));
      calc(c, c.form.getTextField(`${base}_quinto`), jsFraction(base, 5));
    } else {
      fractions(c, base, r.v, [nx + numW, y + 0.5, numW], [nx + 2 * numW, y + 0.5, numW], { f: "type", size: 6.3, align: "right", color: pal.inkFaint });
    }
  });
  c.y = top - perCol * rh - 14;
  return fieldOf;
}

function combat(c: Ctx, s: ScpState, skillField: Map<string, string>) {
  const { pal } = c;
  const db = damageBonus(s);
  const list = [
    { label: UNARMED.label, skill: UNARMED.skill, damage: UNARMED.damage, range: UNARMED.range, attacks: UNARMED.attacks, ammo: UNARMED.ammo, malf: "—" },
    ...s.weapons,
  ];
  const rows = Math.max(6, list.length + 2);
  const rh = 14, hh = 13;
  ensure(c, 30 + hh + rows * rh + 22);
  heading(c, "Combate");
  const cols = [
    ["Arma", 1.6], ["Perícia", 1.45], ["Valor", 0.42], ["½", 0.34], ["1/5", 0.34], ["Dano", 1.15], ["Alcance", 0.9], ["Ataques", 0.6], ["Munição", 0.8], ["Defeito", 0.6],
  ] as const;
  const sum = cols.reduce((a, [, p]) => a + p, 0);
  const xs: number[] = [];
  let acc = X0;
  for (const [, p] of cols) { xs.push(acc); acc += (CW * p) / sum; }
  const ws = cols.map(([, p]) => (CW * p) / sum);
  const top = c.y;
  c.page.drawRectangle({ x: X0, y: top - hh, width: CW, height: hh, color: pal.surface2 });
  cols.forEach(([t], i) => label(c, t, xs[i] + 4, top - 8.6, 5.4));
  for (let r = 0; r < rows; r++) {
    const w = list[r];
    const y = top - hh - (r + 1) * rh;
    hline(c, X0, y, CW, pal.line, 0.6);
    const name = `arma_${r + 1}`;
    const v = w ? weaponSkillValue(s, w.skill) : null;
    const cell = (i: number, key: string, value: string, o: Partial<FieldOpts> = {}) =>
      field(c, `${name}_${key}`, value, xs[i] + 2, y + 1, ws[i] - 3, rh - 2, { f: "body", size: 7.4, shrink: true, ...o });
    cell(0, "nome", w ? w.label || "Arma" : "", { f: "display", size: 9.2 });
    cell(1, "pericia", w ? skillLabel(s, w.skill) : "");
    cell(2, "valor", v === null ? "" : String(v), { f: "type", size: 7.4 });
    cell(3, "meio", v === null ? "" : String(Math.floor(v / 2)), { f: "type", size: 7.4, color: pal.inkSoft });
    cell(4, "quinto", v === null ? "" : String(Math.floor(v / 5)), { f: "type", size: 7.4, color: pal.inkSoft });
    calc(c, c.form.getTextField(`${name}_meio`), jsFraction(`${name}_valor`, 2));
    calc(c, c.form.getTextField(`${name}_quinto`), jsFraction(`${name}_valor`, 5));
    cell(5, "dano", w ? damageWithDb(w.damage, db) : "");
    cell(6, "alcance", w?.range ?? "");
    cell(7, "ataques", w?.attacks ?? "");
    cell(8, "municao", w?.ammo ?? "");
    cell(9, "defeito", w ? w.malf || "—" : "");
  }
  c.y = top - hh - rows * rh - 13;

  // Armadura e Esquivar (espelha a perícia)
  const y = c.y;
  const aw = text(c, "Armadura:", X0, y, { f: "bodyBold", size: 7.8 });
  const armor = s.armor ? armorIndex.get(s.armor) : undefined;
  field(c, "armadura", armor ? `${armor.label} (${armor.armor})` : "", X0 + aw + 3, y - 3.5, 210, 13, { f: "body", size: 7.8, shrink: true });
  hline(c, X0 + aw + 4, y - 3.5, 208, pal.line, 0.5);
  const ex = X0 + CW / 2 + 40;
  const ew = text(c, "Esquivar:", ex, y, { f: "bodyBold", size: 7.8 });
  const dodge = skillValue(s, "esquivar");
  const src = skillField.get("esquivar");
  const parts: [string, string][] = [["esquivar", String(dodge)], ["esquivar_meio", String(Math.floor(dodge / 2))], ["esquivar_quinto", String(Math.floor(dodge / 5))]];
  parts.forEach(([n, v], i) => {
    const fx = ex + ew + 4 + i * 26;
    const fld = field(c, n, v, fx, y - 3.5, 20, 13, { f: "type", size: 7.8, align: "center", color: i ? pal.inkSoft : pal.ink });
    if (src) calc(c, fld, jsCopy(i === 0 ? src : `${src}_${i === 1 ? "meio" : "quinto"}`));
    if (i < 2) text(c, "·", fx + 23, y, { f: "type", size: 7.8, color: pal.inkFaint, align: "center" });
  });
  c.y = y - 16;
}

/** Aspectos (esquerda) e Uniformes + itens + depósito (direita). */
function columns(c: Ctx, s: ScpState) {
  const { pal } = c;
  const gap = 18, w = (CW - gap) / 2;
  const descSize = 6.6;
  const aspects = s.aspects.map((a) => {
    const d = aspectIndex.get(a.key)!;
    const extra = [a.choice && d.choice !== "armas" ? a.choice : d.choice === "armas" ? skillLabel(s, a.choice || "armas:pistolas") : "", a.note].filter(Boolean).join(" · ");
    const type = ASPECT_TYPES.find((t) => t.key === d.type)!.label;
    const lines = Math.max(1, wrap(c, d.desc, "body", descSize, w - 14).length);
    return { name: d.label, sub: extra ? `${type} · ${extra}` : type, desc: d.desc, lines };
  });
  for (let i = 0; i < 2; i++) aspects.push({ name: "", sub: "", desc: "", lines: 2 });
  const aspH = (a: (typeof aspects)[number]) => 14 + multiH(c, "body", descSize, a.lines) + 6;
  const ritualText = s.rituals.map((k) => `${ritualIndex.get(k)!.label} (${ritualIndex.get(k)!.cost})`).join("; ");
  const ritualLines = Math.max(2, wrap(c, ritualText, "body", 7.2, w).length);
  const leftH = 25 + aspects.reduce((t, a) => t + aspH(a), 0) + 18 + ritualLines * LH(7.2) + 6;

  const storageLines = Math.min(18, Math.max(4, wrap(c, s.storage, "body", 7.4, w).length));
  const rightH = 25 + 13 + 2 * 26 + 30 + s.everyday.length * 14 + 30 + storageLines * LH(7.4) + 6;
  ensure(c, Math.min(Math.max(leftH, rightH), TOP - BOTTOM));
  const top = c.y;
  const startPage = c.page;

  // ── Aspectos
  c.y = top;
  heading(c, "Aspectos", "", X0, w);
  aspects.forEach((a, i) => {
    const h = aspH(a);
    ensure(c, h);
    const y = c.y;
    c.page.drawRectangle({ x: X0, y: y - h + 6, width: 2, height: h - 6, color: pal.accent });
    field(c, `aspecto_${i + 1}`, a.name, X0 + 6, y - 13, w * 0.55, 13, { f: "display", size: 9.6, shrink: true });
    field(c, `aspecto_${i + 1}_tipo`, a.sub, X0 + 6 + w * 0.55, y - 13, w * 0.45 - 6, 13, { f: "body", size: 6.4, color: pal.inkFaint, shrink: true });
    const dh = multiH(c, "body", descSize, a.lines);
    if (!a.name) hline(c, X0 + 8, y - 13, w - 8, pal.line, 0.5);
    field(c, `aspecto_${i + 1}_desc`, a.desc, X0 + 6, y - 14 - dh, w - 6, dh, { f: "body", size: descSize, color: pal.inkSoft, multiline: true });
    c.y = y - h;
  });
  ensure(c, 18 + ritualLines * LH(7.2));
  const ry = c.y - 4;
  text(c, "Rituais", X0, ry - 8, { f: "display", size: 10, upper: true, spacing: 0.1 });
  const rh = multiH(c, "body", 7.2, ritualLines);
  ruled(c, X0, ry - 12, w, ritualLines, rh / ritualLines);
  field(c, "rituais", ritualText, X0 - 2, ry - 12 - rh, w + 2, rh, { f: "body", size: 7.2, multiline: true });
  const leftEnd = { page: c.page, y: ry - 12 - rh - 10 };

  // ── Uniformes, itens, depósito (na página onde as colunas começaram)
  c.page = startPage;
  c.y = top;
  const rx = X0 + w + gap;
  heading(c, "Uniformes", "", rx, w);
  const ucols = [["", 0.12], ["Uniforme", 1.4], ["SUS", 0.32], ["Ocultar", 0.5], ["Arma oculta", 1.1]] as const;
  const usum = ucols.reduce((a, [, p]) => a + p, 0);
  const uxs: number[] = []; let ux = rx;
  for (const [, p] of ucols) { uxs.push(ux); ux += (w * p) / usum; }
  const uws = ucols.map(([, p]) => (w * p) / usum);
  let y = c.y;
  c.page.drawRectangle({ x: rx, y: y - 13, width: w, height: 13, color: pal.surface2 });
  ucols.forEach(([t], i) => label(c, t, uxs[i] + 3, y - 8.6, 5.4));
  y -= 13;
  s.uniforms.forEach((u, i) => {
    const d = u.key ? uniformIndex.get(u.key) : undefined;
    const n = `uniforme_${"ab"[i]}`;
    text(c, "AB"[i], uxs[0] + 3, y - 10.5, { f: "display", size: 9.6 });
    field(c, n, d?.label ?? "", uxs[1] + 1, y - 14, uws[1] - 2, 13, { f: "body", size: 7.4, shrink: true });
    field(c, `${n}_sus`, d ? String(uniformSus(s, d.key)) : "", uxs[2] + 1, y - 14, uws[2] - 2, 13, { f: "type", size: 7.4, align: "center" });
    field(c, `${n}_ocultar`, d?.conceal ?? "", uxs[3] + 1, y - 14, uws[3] - 2, 13, { f: "body", size: 7.4, shrink: true });
    field(c, `${n}_arma`, u.hidden, uxs[4] + 1, y - 14, uws[4] - 2, 13, { f: "body", size: 7.4, shrink: true });
    field(c, `${n}_obs`, d?.special ?? "", uxs[1] + 1, y - 25, w - (uxs[1] - rx) - 2, 11, { f: "body", size: 6.3, color: pal.inkFaint, shrink: true });
    y -= 26;
    hline(c, rx, y, w, pal.line, 0.6);
  });
  y -= 8;
  text(c, "Itens de uso diário", rx, y - 9, { f: "display", size: 10, upper: true, spacing: 0.1 });
  y -= 14;
  s.everyday.forEach((it, i) => {
    text(c, `${i + 1}.`, rx + 2, y - 10, { f: "type", size: 6.8, color: pal.inkFaint });
    field(c, `item_${i + 1}`, it, rx + 12, y - 13, w - 12, 13, { f: "body", size: 7.6, shrink: true });
    hline(c, rx + 12, y - 13, w - 12, pal.line, 0.5);
    y -= 14;
  });
  y -= 10;
  text(c, "Depósito", rx, y - 9, { f: "display", size: 10, upper: true, spacing: 0.1 });
  y -= 13;
  const sh = multiH(c, "body", 7.4, storageLines);
  ruled(c, rx, y, w, storageLines, sh / storageLines);
  field(c, "deposito", s.storage.trim(), rx - 2, y - sh, w + 2, sh, { f: "body", size: 7.4, multiline: true });
  y -= sh + 10;

  // Continua abaixo da coluna mais longa
  c.page = leftEnd.page;
  c.y = leftEnd.page === startPage ? Math.min(leftEnd.y, y) : leftEnd.y;
  c.y -= 4;
}

function favors(c: Ctx, s: ScpState) {
  const { pal } = c;
  const fav = startingFavors(s);
  ensure(c, 95);
  heading(c, "Favores do grupo", "máximo 7 por tipo");
  const top = c.y, n = FAVOR_KEYS.length, w = CW / n, hh = 13, rh = 22;
  c.page.drawRectangle({ x: X0, y: top - hh, width: CW, height: hh, color: pal.surface2 });
  FAVOR_KEYS.forEach((k, i) => {
    const x = X0 + i * w;
    label(c, k, x + w / 2, top - 8.6, 5.8, undefined, "center");
    field(c, `favor_${k}`, fav[k] !== undefined ? String(fav[k]) : "", x + 2, top - hh - rh + 1, w - 4, rh - 2, { f: "display", size: 14, color: pal.accent, align: "center" });
    if (i) c.page.drawLine({ start: { x, y: top - hh }, end: { x, y: top - hh - rh }, thickness: 0.5, color: pal.line });
  });
  hline(c, X0, top - hh - rh, CW, pal.line, 0.6);
  const rec = s.aspects.find((a) => a.key === "recrutado");
  const note = rec ? `+1 Favor com ${rec.choice || "o Grupo de Interesse"} (Recrutado do GdI).` : "";
  const y = top - hh - rh - 14;
  const nw = text(c, "Outros:", X0, y + 3.5, { f: "bodyBold", size: 7.4 });
  field(c, "favores_obs", note, X0 + nw + 3, y, CW - nw - 3, 12, { f: "body", size: 7.4, shrink: true });
  hline(c, X0 + nw + 4, y, CW - nw - 4, pal.line, 0.5);
  c.y = y - 16;
}

function history(c: Ctx, s: ScpState) {
  heading(c, "Histórico");
  const gap = 18, w = (CW - gap) / 2, size = 7.4;
  for (let i = 0; i < HISTORY_FIELDS.length; i += 2) {
    const pair = HISTORY_FIELDS.slice(i, i + 2);
    const lines = Math.max(3, ...pair.map((h) => wrap(c, s.history[h.key], "body", size, w).length));
    const fh = multiH(c, "body", size, lines);
    ensure(c, fh + 18);
    const top = c.y;
    pair.forEach((h, j) => {
      const x = X0 + j * (w + gap);
      label(c, h.label, x, top - 6);
      ruled(c, x, top - 9, w, lines, fh / lines);
      field(c, `historico_${h.key}`, s.history[h.key].trim(), x - 2, top - 9 - fh, w + 2, fh, { f: "body", size, multiline: true });
    });
    c.y = top - fh - 18;
  }
}

export async function buildSheetPdf(s: ScpState, theme: PdfTheme, fonts: FontSet): Promise<Uint8Array> {
  const name = s.name.trim();
  const c = await createSheet({
    fonts, pal: palette(theme), look: LOOK,
    title: name ? `Ficha de Agente — ${name}` : "Ficha de Agente", subject: "SCP-Cthulhu · Ficha de Agente preenchível",
  });
  header(c, s);
  meta(c, s);
  characteristics(c, s);
  derived(c, s);
  const skillField = skills(c, s);
  combat(c, s, skillField);
  columns(c, s);
  favors(c, s);
  history(c, s);
  notes(c, "pistas, contatos, sequelas, evolução");
  return finishSheet(c, name);
}

export const pdfFileName = (s: ScpState) => pdfName(s.name, "agente", "ficha-scp");
