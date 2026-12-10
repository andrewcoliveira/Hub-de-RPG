// ══════════════════════════════════════════════════════════════════
//  Ficha de agente da Ordem Paranormal em PDF preenchível, no visual
//  do site (Oswald, IBM Plex Sans, Special Elite, vermelho-sangue).
//  Campos para tudo que muda em jogo: NEX, atributos, PV/PE/SAN atuais
//  e máximos, Defesa, perícias (grau e teste), inventário, habilidades,
//  poderes, rituais, descrição e anotações.
// ══════════════════════════════════════════════════════════════════

import {
  BOTTOM, CW, X0, check, circle, createSheet, ensure, featureGrid, field, finishSheet, heading, hline,
  label, labeled, makePalette, newPage, notes, pdfName, ring, roundRect, stamp, svg, tableHead, text, textArea, wrap,
  type Ctx, type Feature, type FontSet, type Look, type Palette, type PdfTheme,
} from "@/shared/pdf/kit";
import {
  ATTRS, CLASSES, GRADES, SKILLS, activeParas, activePowers, affinityActive, attrFinal, canCastRituals, carryCapacity,
  currentDefense, currentPE, currentPV, currentSAN, currentTrail, diceText, elementLabel, expansionPowers, findPower,
  knownRituals, nexOf, originIndex, paranormalIndex, peLimit, powerSlots, proficiencies, resistances, ritualCost, ritualDT,
  simulateTraining, skillLine, versatilityTrail, type Element, type OrdemState,
} from "../engine";

/** Mesmos tokens de styles/ordem.css. */
export function palette(theme: PdfTheme): Palette {
  return makePalette(theme === "dark"
    ? { bg: "#0b0b0d", surface: "#141417", surface2: "#1c1c21", ink: "#ece9e4", inkSoft: "#a5a2aa", inkFaint: "#706e77", accent: "#e5484d", accent2: "#e2b84f", line: 0.09, strong: 0.2, soft: 0.16 }
    : { bg: "#ecebe6", surface: "#f9f8f4", surface2: "#e5e3dc", ink: "#151517", inkSoft: "#55545b", inkFaint: "#8a8990", accent: "#a61e1e", accent2: "#8a6a12", line: 0.12, strong: 0.24, soft: 0.11 });
}

const LOOK: Look = {
  label: { size: 5.4, spacing: 0.14 },
  heading: { size: 12, upper: false, spacing: 0.1, color: "ink", rule: "line", ruleWidth: 0.75 },
  card: { radius: 7, topBar: 4.5 },
  footer: "Ordem Paranormal · Ficha de agente",
};

/** Sigilo da Ordem (mesmo SVG de OrdemShell). */
function sigil(c: Ctx, x: number, top: number, size: number) {
  const a = c.pal.accent;
  svg(c, [
    { d: ring(60, 60, 52), stroke: a, width: 3 },
    { d: ring(60, 60, 40), stroke: a, width: 1.5, dash: [3, 6] },
    { d: "M60 14v92M24 81l72-42M24 39l72 42", stroke: a, width: 2 },
    { d: "M60 30l26 45H34z", stroke: a, width: 3 },
    { d: ring(60, 60, 9), fill: a },
  ], x, top, size);
}

function header(c: Ctx, s: OrdemState) {
  const { pal } = c;
  const top = c.y + 6;
  const cls = s.classKey ? CLASSES[s.classKey] : null, origin = s.origin ? originIndex.get(s.origin) : null;
  const trail = currentTrail(s);
  sigil(c, X0, top, 56);
  const tx = X0 + 56 + 14, stampW = 62;
  const tw = X0 + CW - stampW - 18 - tx;
  label(c, "Ordem Paranormal · Ficha de agente", tx, top - 9, 6);
  field(c, "nome", s.name.toLocaleUpperCase("pt-BR"), tx - 2, top - 39, tw, 27, { f: "title", size: 23, shrink: true });
  const sub = [origin?.label, cls?.label, trail?.label].filter(Boolean).join(" · ");
  field(c, "origem_classe", sub, tx - 2, top - 53, tw, 13, { f: "body", size: 8.8, shrink: true });
  field(c, "conceito", s.concept ? `“${s.concept}”` : "", tx - 2, top - 66, tw, 12, { f: "type", size: 8, color: pal.inkSoft, shrink: true });
  hline(c, tx, top - 66, tw - 2, pal.line, 0.5, [1, 1.5]);
  stamp(c, { cx: X0 + CW - stampW / 2 - 4, cy: top - 32, w: stampW, h: 52, deg: 2, color: pal.accent, caption: "NEX", captionFont: "type", name: "nex", value: `${nexOf(s)}%`, size: 24 });
  c.y = top - 76;
  hline(c, X0, c.y, CW, pal.ink, 1.5);
  c.y -= 12;
}

function meta(c: Ctx, s: OrdemState) {
  const gap = 12, w = (CW - 3 * gap) / 4;
  const cells: [string, string, string][] = [
    ["Jogador", "jogador", ""], ["Patente", "patente", ""], ["Pontos de Prestígio", "prestigio", ""], ["Deslocamento", "deslocamento", "9m"],
    ["Gênero", "genero", s.details.genero], ["Idade", "idade", s.details.idade], ["Profissão", "profissao", s.profession], ["Afinidade", "afinidade", s.affinity ? `${elementLabel(s.affinity)}${affinityActive(s) ? "" : " (conectado)"}` : ""],
  ];
  cells.forEach(([lab, name, v], i) => labeled(c, lab, name, v, X0 + (i % 4) * (w + gap), c.y - Math.floor(i / 4) * 27, w));
  c.y -= 2 * 27 + 8;
}

function attributes(c: Ctx, s: OrdemState) {
  heading(c, "Atributos");
  const { pal } = c;
  const r = 27, slot = CW / 5;
  const cy = c.y - r - 4;
  ATTRS.forEach((a, i) => {
    const cx = X0 + slot * i + slot / 2;
    circle(c, cx, cy, r, { stroke: pal.lineStrong, width: 1.5 });
    label(c, a.abbr, cx, cy + 12, 6.2, pal.inkFaint, "center");
    field(c, `atr_${a.key}`, String(attrFinal(s, a.key)), cx - 18, cy - 13, 36, 24, { f: "display", size: 21, align: "center" });
    text(c, a.label, cx, cy - r - 10, { f: "bodyBold", size: 6.4, color: pal.inkSoft, align: "center" });
  });
  c.y = cy - r - 20;
}

function vitals(c: Ctx, s: OrdemState) {
  heading(c, "Status", "atual e máximo");
  const { pal } = c;
  const gap = 6, w = (CW - 3 * gap) / 4, h = 40;
  const tiles: { lab: string; name: string; v: string; max?: string }[] = [
    { lab: "Pontos de Vida", name: "pv", v: String(currentPV(s)), max: String(currentPV(s)) },
    { lab: "Pontos de Esforço", name: "pe", v: String(currentPE(s)), max: String(currentPE(s)) },
    { lab: "Sanidade", name: "san", v: String(currentSAN(s)), max: String(currentSAN(s)) },
    { lab: "Defesa", name: "defesa", v: String(currentDefense(s)) },
    { lab: "Limite de PE por turno", name: "limite_pe", v: String(peLimit(s)) },
    { lab: "Carga máxima", name: "carga", v: String(carryCapacity(s)) },
    { lab: "DT dos rituais", name: "dt_rituais", v: canCastRituals(s) ? String(ritualDT(s)) : "" },
    { lab: "Proteção / Esquiva / Bloqueio", name: "protecao", v: "" },
  ];
  const top = c.y;
  tiles.forEach((t, i) => {
    const x = X0 + (i % 4) * (w + gap), y = top - Math.floor(i / 4) * (h + gap);
    roundRect(c, x, y - h, w, h, 6, { fill: pal.surface2 });
    label(c, t.lab, x + w / 2, y - 10, 5.2, undefined, "center");
    if (t.max !== undefined) {
      field(c, `${t.name}_atual`, t.v, x + 4, y - 34, w / 2 - 10, 22, { f: "display", size: 18, align: "right" });
      text(c, "/", x + w / 2, y - 28, { f: "display", size: 15, color: pal.inkFaint, align: "center" });
      field(c, `${t.name}_max`, t.max, x + w / 2 + 6, y - 34, w / 2 - 10, 22, { f: "display", size: 18, align: "left", color: pal.inkSoft });
    } else {
      field(c, t.name, t.v, x + 4, y - 34, w - 8, 22, { f: "display", size: 18, align: "center", shrink: true });
    }
  });
  c.y = top - 2 * h - gap - 12;
}

/** Perícias (esquerda) e proficiências, resistências e inventário (direita). */
function skillsAndGear(c: Ctx, s: OrdemState) {
  const { pal } = c;
  const gap = 18, w = (CW - gap) / 2, rh = 10.4;
  const { grade } = simulateTraining(s);
  ensure(c, 30 + 13 + SKILLS.length * rh + 24);
  const top = c.y;
  heading(c, "Perícias", "* só treinada · + carga", X0, w);
  const t = tableHead(c, [["Perícia", 2.3], ["Atr.", 0.55], ["Grau", 0.95], ["Teste", 1.1]], X0, c.y, w);
  let y = c.y - 13;
  SKILLS.forEach((k, i) => {
    const l = skillLine(s, k.name, grade.get(k.name));
    const base = `pericia_${i + 1}`;
    hline(c, X0, y - rh, w, pal.line, 0.5);
    check(c, `${base}_treinada`, l.grade > 0, t.xs[0] + 3, y - rh + 2.2, 6, { shape: "dot", mark: pal.accent });
    const nm = `${k.name}${k.trainedOnly ? "*" : ""}${k.load ? "+" : ""}`;
    text(c, nm, t.xs[0] + 13, y - rh + 2.9, { f: l.grade ? "bodyBold" : "body", size: 7, color: l.usable ? pal.ink : pal.inkFaint });
    text(c, ATTRS.find((a) => a.key === k.attr)!.abbr, t.xs[1] + 4, y - rh + 2.9, { f: "label", size: 5.6, color: pal.inkFaint, spacing: 0.4 });
    field(c, `${base}_grau`, l.grade ? GRADES[l.grade].label : "", t.xs[2] + 2, y - rh + 0.5, t.ws[2] - 3, rh - 1, { f: "body", size: 6.8, shrink: true });
    field(c, `${base}_teste`, l.usable ? diceText(l.dice, l.bonus) : "—", t.xs[3] + 2, y - rh + 0.5, t.ws[3] - 3, rh - 1, { f: "type", size: 7.2, shrink: true });
    y -= rh;
  });
  text(c, "Atributo 0: role 2d20 e fique com o pior.", X0, y - 9, { f: "body", size: 6, color: pal.inkFaint });
  const leftEnd = y - 16;

  // Coluna direita
  const rx = X0 + w + gap;
  c.y = top;
  heading(c, "Proficiências", "", rx, w);
  const ph = textArea(c, "proficiencias", proficiencies(s).join(", ") + (proficiencies(s).length ? "." : ""), rx, c.y, w, { minLines: 2, size: 7.2 });
  c.y -= ph + 10;
  heading(c, "Resistências", "", rx, w);
  const rh2 = textArea(c, "resistencias", resistances(s).join(" · "), rx, c.y, w, { minLines: 2, size: 7.2 });
  c.y -= rh2 + 10;
  heading(c, "Inventário", `carga ${carryCapacity(s)} espaços`, rx, w);
  const inv = tableHead(c, [["Item", 2.6], ["Categoria", 0.8], ["Espaços", 0.7]], rx, c.y, w);
  let iy = c.y - 13;
  const rows = Math.max(6, Math.floor((iy - leftEnd - 10) / 14));
  for (let i = 0; i < rows; i++) {
    hline(c, rx, iy - 14, w, pal.line, 0.5);
    field(c, `item_${i + 1}`, "", inv.xs[0] + 2, iy - 13.5, inv.ws[0] - 3, 13, { f: "body", size: 7.4 });
    field(c, `item_${i + 1}_cat`, "", inv.xs[1] + 2, iy - 13.5, inv.ws[1] - 3, 13, { f: "type", size: 7.2, align: "center" });
    field(c, `item_${i + 1}_esp`, "", inv.xs[2] + 2, iy - 13.5, inv.ws[2] - 3, 13, { f: "type", size: 7.2, align: "center" });
    iy -= 14;
  }
  c.y = Math.min(leftEnd, iy - 10);
}

function featureList(s: OrdemState): Feature[] {
  const out: Feature[] = [];
  const cls = s.classKey ? CLASSES[s.classKey] : null, origin = s.origin ? originIndex.get(s.origin) : null;
  const nex = nexOf(s), trail = currentTrail(s), vt = versatilityTrail(s);
  if (origin) out.push({ title: origin.power.name, sub: "origem", desc: origin.power.desc });
  cls?.features.filter((f) => f.nex <= nex).forEach((f) => out.push({ title: f.name, sub: `${cls.label} ${f.nex}%`, desc: f.desc }));
  trail?.abilities.filter((a) => a.nex <= nex).forEach((a) => out.push({ title: a.name, sub: `${trail.label} ${a.nex}%`, desc: a.desc }));
  if (vt) out.push({ title: vt.abilities[0].name, sub: `${vt.label}, Versatilidade`, desc: vt.abilities[0].desc });
  powerSlots(s).filter((p) => p.pick).forEach((p) => {
    const def = findPower(p.pick!.id, s.classKey);
    const ch = p.pick!.choice;
    const extra = ch ? ` — ${def?.choice === "element" ? elementLabel(ch as Element) : ch}` : p.pick!.skills.length ? ` — ${p.pick!.skills.join(", ")}` : "";
    out.push({ title: `${def?.name ?? "Poder"}${extra}`, sub: `poder ${p.nex}%`, desc: def?.special === "transcender" ? "" : def?.desc ?? "" });
  });
  activePowers(s).filter((a) => a.source === "versatility").forEach((a) => out.push({ title: `${a.def?.name ?? ""}${a.pick.choice ? ` — ${a.pick.choice}` : ""}`, sub: "Versatilidade", desc: a.def?.special === "transcender" ? "" : a.def?.desc ?? "" }));
  expansionPowers(s).forEach((x) => out.push({ title: x.def.name, sub: `${CLASSES[x.cls].label}, Expansão de Conhecimento`, desc: x.def.desc }));
  return out;
}

function features(c: Ctx, s: OrdemState) {
  featureGrid(c, "habilidade", featureList(s), "Habilidades e poderes");
  const paras = activeParas(s).map((p) => {
    const d = paranormalIndex.get(p.pick.id)!;
    return {
      title: `${d.name}${p.pick.element ? ` (${elementLabel(p.pick.element)})` : ""}${p.pick.id === "aprender-ritual" && p.pick.choice ? `: ${p.pick.choice}` : ""}`,
      sub: p.source === "origin" ? "origem" : `${p.nex}%`, desc: d.desc,
    };
  });
  featureGrid(c, "paranormal", paras, "Poderes paranormais", { note: s.affinity ? `afinidade: ${elementLabel(s.affinity)}` : "", blank: 1 });
}

function rituals(c: Ctx, s: OrdemState) {
  const { pal } = c;
  const list = knownRituals(s);
  const rows = list.length + 3, rh = 22;
  ensure(c, 30 + 13 + Math.min(rows, 4) * rh);
  heading(c, "Rituais", canCastRituals(s) ? `DT ${ritualDT(s)}` : "");
  const t = tableHead(c, [["Ritual", 2.4], ["Círc.", 0.45], ["Elemento", 0.8], ["Execução", 0.8], ["Alcance", 0.8], ["Duração", 0.9], ["PE", 0.4]], X0, c.y, CW);
  c.y -= 13;
  for (let i = 0; i < rows; i++) {
    if (c.y - rh < BOTTOM) { newPage(c); }
    const r = list[i];
    const y = c.y - rh;
    hline(c, X0, y, CW, pal.line, 0.5);
    const n = `ritual_${i + 1}`;
    const cell = (k: number, key: string, v: string, o: { f?: "body" | "type" | "display"; size?: number; align?: "center" } = {}) =>
      field(c, `${n}_${key}`, v, t.xs[k] + 2, y + 8, t.ws[k] - 3, 13, { f: o.f ?? "body", size: o.size ?? 7.2, align: o.align, shrink: true });
    field(c, n, r ? `${r.def.name}${r.grimoire ? " (grimório)" : ""}` : "", t.xs[0] + 2, y + 9, t.ws[0] - 3, 12, { f: "display", size: 8.6, shrink: true });
    field(c, `${n}_resumo`, r?.def.summary ?? "", t.xs[0] + 2, y + 1, t.ws[0] - 3, 9, { f: "body", size: 5.8, color: pal.inkFaint, shrink: true });
    cell(1, "circulo", r ? `${r.def.circle}º` : "", { align: "center" });
    cell(2, "elemento", r?.element ? elementLabel(r.element) : r ? "—" : "");
    cell(3, "execucao", r?.def.exec ?? "");
    cell(4, "alcance", r?.def.range ?? "");
    cell(5, "duracao", r?.def.duration ?? "");
    cell(6, "pe", r ? String(ritualCost(s, r.def, r.element)) : "", { f: "display", size: 9, align: "center" });
    c.y = y;
  }
  c.y -= 14;
}

function description(c: Ctx, s: OrdemState) {
  const d = s.details;
  const items: [string, string, string][] = [
    ["Aparência", "aparencia", d.aparencia], ["Personalidade", "personalidade", d.personalidade],
    ["Histórico", "historico", d.historico], ["Objetivo", "objetivo", d.objetivo],
  ];
  heading(c, "Descrição");
  const gap = 18, w = (CW - gap) / 2;
  for (let i = 0; i < items.length; i += 2) {
    const pair = items.slice(i, i + 2);
    const lines = Math.max(3, ...pair.map(([, , v]) => wrap(c, v, "body", 7.4, w - 4).length));
    const h = lines * c.font.body.heightAtSize(7.4) * 1.2 + 4;
    ensure(c, h + 18);
    const top = c.y;
    pair.forEach(([lab, name, v], j) => {
      const x = X0 + j * (w + gap);
      label(c, lab, x, top - 6);
      textArea(c, `desc_${name}`, v, x, top - 9, w, { minLines: lines, size: 7.4 });
    });
    c.y = top - h - 18;
  }
}

export async function buildSheetPdf(s: OrdemState, theme: PdfTheme, fonts: FontSet): Promise<Uint8Array> {
  const name = s.name.trim();
  const c = await createSheet({
    fonts, pal: palette(theme), look: LOOK,
    title: name ? `Ficha de agente — ${name}` : "Ficha de agente", subject: "Ordem Paranormal · Ficha de agente preenchível",
  });
  header(c, s);
  meta(c, s);
  attributes(c, s);
  vitals(c, s);
  skillsAndGear(c, s);
  features(c, s);
  rituals(c, s);
  description(c, s);
  notes(c, "pistas, contatos, itens amaldiçoados, evolução");
  return finishSheet(c, name);
}

export const pdfFileName = (s: OrdemState) => pdfName(s.name, "agente", "ficha-ordem-paranormal");
