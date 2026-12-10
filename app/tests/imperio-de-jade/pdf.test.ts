// @vitest-environment node
// PDF preenchível da ficha do Império de Jade: campos, perícias, talentos, retratos e robustez.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { PDFDocument, PDFName } from "pdf-lib";
import { beforeAll, describe, expect, it } from "vitest";
import {
  blankState, currentDefenses, currentPV, finalValueFor, fmtMod, abilityMod, type JadeState,
} from "@/systems/imperio-de-jade/ficha/engine";
import { buildSheetPdf, palette, pdfFileName } from "@/systems/imperio-de-jade/ficha/pdf/sheetPdf";
import type { FontSet } from "@/shared/pdf/kit";
import { fontSet, fs, parsePdf } from "../helpers/pdf";

let fonts: FontSet;
beforeAll(async () => {
  const mincho = fs("shippori-mincho", "700-normal"), body = fs("zen-kaku-gothic-new", "400-normal"), bold = fs("zen-kaku-gothic-new", "700-normal");
  fonts = await fontSet({
    display: mincho, title: "src/systems/imperio-de-jade/assets/fonts/shanghai-webfont.woff", body, bodyBold: bold, italic: body, label: bold, type: mincho,
  });
});

/** Samurai ryuujin de 5º nível com perícias e talentos. */
function samurai(): JadeState {
  const s = blankState();
  s.name = "Takeda Hiroshi";
  s.mode = "points";
  Object.assign(s.pointValues, { for: 16, des: 12, con: 14, int: 10, sab: 12, car: 8, hon: 14 });
  s.race = "ryuujin";
  s.raceChoices = [];
  s.classKey = "samurai";
  s.level = 5;
  s.selectedSkills = [{ name: "Atletismo", specialty: "" }, { name: "Intimidação", specialty: "olhar de dragão" }] as JadeState["selectedSkills"];
  s.selectedTalents = [{ name: "Esquiva", category: "combate" }, { name: "Foco em Arma", category: "combate" }];
  return s;
}

const out = process.env.PDF_OUT;

describe("PDF do Império de Jade", () => {
  it("gera A4 com os valores da ficha nos campos", async () => {
    const s = samurai();
    const bytes = await buildSheetPdf(s, "light", fonts);
    const p = await parsePdf(bytes);
    expect(p.pages).toBeGreaterThanOrEqual(2);
    expect(p.pages).toBeLessThanOrEqual(3);
    expect(p.title).toBe("Ficha de personagem — Takeda Hiroshi");
    expect(p.text.get("nome")).toBe("Takeda Hiroshi");
    expect(p.text.get("nivel")).toBe("5");
    expect(p.text.get("raca_classe")).toBe("Ryuujin · Samurai");
    expect(p.text.get("pv_atual")).toBe(String(currentPV(s)!.value));
    expect(p.text.get("ca")).toBe(String(currentDefenses(s).ca));
    expect(p.text.get("for_final")).toBe(String(finalValueFor(s, "for")));
    expect(p.text.get("for_mod")).toBe(fmtMod(abilityMod(finalValueFor(s, "for")!)));
    expect([...p.text.values()]).toContain("olhar de dragão");
    expect(p.text.get("talento_1")).toBe("Esquiva");
    expect(p.text.get("dinheiro")).toBe("");
    if (out) { mkdirSync(out, { recursive: true }); writeFileSync(resolve(out, "jade-light.pdf"), bytes); }
  });

  it("modificadores com JavaScript de cálculo e perícias marcadas", async () => {
    const bytes = await buildSheetPdf(samurai(), "dark", fonts);
    const doc = await PDFDocument.load(bytes);
    const form = doc.getForm();
    const mod = form.getTextField("for_mod");
    const aa = mod.acroField.dict.lookup(PDFName.of("AA"));
    expect(String(aa)).toContain("/C");
    const p = await parsePdf(bytes);
    expect([...p.boxes.values()].filter(Boolean).length).toBe(2);
    if (out) writeFileSync(resolve(out, "jade-dark.pdf"), bytes);
  });

  it("retratos de raça e classe entram como imagem", async () => {
    const png = (f: string) => readFileSync(resolve("src/systems/imperio-de-jade/assets/images", f));
    const bytes = await buildSheetPdf(samurai(), "light", fonts, { race: png("races/Ryuujin.png"), cls: png("classes/Samurai.png") });
    const doc = await PDFDocument.load(bytes);
    const xobjects = doc.getPage(0).node.Resources()!.lookup(PDFName.of("XObject"));
    expect(String(xobjects)).toMatch(/Image/);
    if (out) writeFileSync(resolve(out, "jade-retratos.pdf"), bytes);
  });

  it("ficha em branco (sem raça e classe) e nomes com acento", async () => {
    const s = blankState();
    s.name = "Ōkami Jōtarō";
    const p = await parsePdf(await buildSheetPdf(s, "light", fonts));
    expect(p.text.get("raca_classe")).toBe("");
    expect(p.text.get("nome")).not.toContain("?");
  });

  it("nome do arquivo e paleta", () => {
    expect(pdfFileName(samurai())).toBe("takeda-hiroshi-ficha-imperio-de-jade.pdf");
    expect(pdfFileName(blankState())).toBe("personagem-ficha-imperio-de-jade.pdf");
    expect(palette("dark").accent).not.toEqual(palette("light").accent);
  });
});
