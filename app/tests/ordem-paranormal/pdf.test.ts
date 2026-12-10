// @vitest-environment node
// PDF preenchível da ficha de Ordem Paranormal: campos, caixas e robustez.

import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import {
  blankState, currentPE, currentPV, currentSAN, nexIndexOf, selectClass, selectOrigin, selectTrail, setNex, setPower,
  toggleFreeSkill, toggleRitual, type OrdemState,
} from "@/systems/ordem-paranormal/ficha/engine";
import { buildSheetPdf, palette, pdfFileName } from "@/systems/ordem-paranormal/ficha/pdf/sheetPdf";
import type { FontSet } from "@/shared/pdf/kit";
import { fontSet, fs, parsePdf } from "../helpers/pdf";

let fonts: FontSet;
beforeAll(async () => {
  const display = fs("oswald", "600-normal"), bold = fs("ibm-plex-sans", "700-normal");
  fonts = await fontSet({
    display, title: display, body: fs("ibm-plex-sans", "400-normal"), bodyBold: bold, italic: fs("ibm-plex-sans", "400-italic"),
    label: bold, type: fs("special-elite", "400-normal"),
  });
});

/** Ocultista graduada, NEX 25%, com rituais e um poder. */
function agent(): OrdemState {
  const s = blankState();
  s.name = "Ágatha Moreira";
  s.concept = "Bibliotecária que leu o livro errado";
  Object.assign(s.attrs, { agi: 1, int: 3, pre: 2, vig: 1, for: 1 });
  selectOrigin(s, "academico");
  selectClass(s, "ocultista");
  setNex(s, nexIndexOf(25));
  selectTrail(s, "graduado");
  ["Percepção", "Intuição", "Religião"].forEach((k) => toggleFreeSkill(s, k));
  setPower(s, 0, "envolto-em-misterio");
  ["Cicatrização", "Decadência", "Luz", "Descarnar"].forEach((r) => toggleRitual(s, r));
  Object.assign(s.details, { genero: "Feminino", idade: "34", aparencia: "Óculos redondos, cardigã manchado de tinta.", historico: "Encontrou um códice sem título no acervo da universidade." });
  return s;
}

const out = process.env.PDF_OUT;

describe("PDF da Ordem Paranormal", () => {
  it("gera A4 com campos preenchidos com os valores da ficha", async () => {
    const s = agent();
    const bytes = await buildSheetPdf(s, "light", fonts);
    const p = await parsePdf(bytes);
    expect(p.pages).toBeGreaterThanOrEqual(2);
    expect(p.pages).toBeLessThanOrEqual(3);
    expect(p.title).toBe("Ficha de agente — Ágatha Moreira");
    expect(p.text.get("nome")).toBe("ÁGATHA MOREIRA");
    expect(p.text.get("nex")).toBe("25%");
    expect(p.text.get("origem_classe")).toBe("Acadêmico · Ocultista · Graduado");
    expect(p.text.get("atr_int")).toBe("3");
    expect(p.text.get("pv_atual")).toBe(String(currentPV(s)));
    expect(p.text.get("pe_max")).toBe(String(currentPE(s)));
    expect(p.text.get("san_atual")).toBe(String(currentSAN(s)));
    expect(p.text.get("deslocamento")).toBe("9m");
    expect(p.text.get("desc_aparencia")).toContain("cardigã");
    expect(p.text.get("anotacoes")).toBe("");
    if (out) { mkdirSync(out, { recursive: true }); writeFileSync(resolve(out, "ordem-light.pdf"), bytes); }
  });

  it("perícias com grau, teste e caixa de treino", async () => {
    const p = await parsePdf(await buildSheetPdf(agent(), "dark", fonts));
    const names = [...p.text.keys()];
    const ocult = names.find((n) => /^pericia_\d+_grau$/.test(n) && p.text.get(n) === "Treinado");
    expect(ocult).toBeTruthy();
    expect([...p.boxes.values()].filter(Boolean).length).toBeGreaterThanOrEqual(4);
    expect(names.filter((n) => /^pericia_\d+_teste$/.test(n))).toHaveLength(28);
    expect(names.filter((n) => /^item_\d+$/.test(n)).length).toBeGreaterThanOrEqual(6);
  });

  it("rituais, poderes e habilidades viram campos editáveis", async () => {
    const p = await parsePdf(await buildSheetPdf(agent(), "light", fonts));
    const rituals = [...p.text.entries()].filter(([k]) => /^ritual_\d+$/.test(k)).map(([, v]) => v);
    expect(rituals).toEqual(expect.arrayContaining(["Cicatrização", "Decadência", "Luz", "Descarnar"]));
    expect(rituals.filter((v) => v === "")).toHaveLength(3);
    const feats = [...p.text.entries()].filter(([k]) => /^habilidade_\d+$/.test(k)).map(([, v]) => v);
    expect(feats.some((v) => v.startsWith("Envolto em Mistério"))).toBe(true);
    expect(feats.filter((v) => v === "")).toHaveLength(2);
    if (out) writeFileSync(resolve(out, "ordem-dark.pdf"), await buildSheetPdf(agent(), "dark", fonts));
  });

  it("ficha em branco e caracteres fora da fonte não quebram", async () => {
    const s = blankState();
    s.name = "Ω → ⅕";
    const p = await parsePdf(await buildSheetPdf(s, "light", fonts));
    expect(p.text.get("nome")).toBe("? -> 1/5");
    expect(p.text.get("nex")).toBe("5%");
  });

  it("nome do arquivo e paleta", () => {
    expect(pdfFileName(agent())).toBe("agatha-moreira-ficha-ordem-paranormal.pdf");
    expect(pdfFileName(blankState())).toBe("agente-ficha-ordem-paranormal.pdf");
    expect(palette("dark").accent).not.toEqual(palette("light").accent);
  });
});
