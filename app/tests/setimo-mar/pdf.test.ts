// @vitest-environment node
// PDF preenchível da ficha de 7º Mar: campos, bolinhas, trilhas de jogo e robustez.

import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { defaultFicha, skillFinal, traitFinal, type Ficha } from "@/systems/setimo-mar/engine";
import { buildSheetPdf, palette, pdfFileName } from "@/systems/setimo-mar/pdf/sheetPdf";
import type { FontSet } from "@/shared/pdf/kit";
import { fontSet, fs, parsePdf } from "../helpers/pdf";

let fonts: FontSet;
beforeAll(async () => {
  const bold = fs("gelasio", "700-normal"), body = fs("gelasio", "400-normal");
  fonts = await fontSet({
    display: bold, title: bold, body, bodyBold: bold, italic: fs("gelasio", "400-italic"), label: fs("source-sans-3", "700-normal"), type: body,
  });
});

/** Heroína de Avalon com Glamour, duelo, história e marcas de jogo. */
function heroine(): Ficha {
  const f = defaultFicha();
  f.concept = { name: "Morwenna Ashgrove", player: "", concept: "Corsária que fala com as marés", religion: "Antiga Fé" };
  f.nation = "avalon";
  f.nationTrait = "panache";
  f.traits = { vigor: 2, finesse: 3, determinacao: 2, argucia: 2, panache: 3 };
  f.backgrounds = ["cacador", "ator"];
  f.skills = { ...f.skills, armas: 2, atletismo: 1, atuar: 3 };
  f.advantages = ["linguista", "equilibriomar"];
  f.arcana = { virtude: "olouco", hubris: "atorre" };
  f.sorcery = { school: "glamour", powers: ["gl_maisforte", "gl_balas"] };
  f.dueling = { style: "aldana" };
  f.stories = [{ nome: "O Navio Fantasma", final: "Libertar a tripulação amaldiçoada", recompensa: "1 Vantagem", passos: [{ texto: "Encontrar o mapa", feito: true }, { texto: "Sobreviver à tempestade", feito: false }] }];
  f.finalTouches = { reputacoes: ["Destemida"], idiomas: ["Avalonês", "Montaigne"], fortunaInicial: 2 };
  f.play = { ferimentos: 3, ferimentosDramaticos: 1, pontosHeroicos: 2, fortuna: 5, favor: 2, notas: "Devo um favor ao capitão Reis." };
  return f;
}

const out = process.env.PDF_OUT;

describe("PDF do 7º Mar", () => {
  it("gera A4 com os valores da ficha nos campos", async () => {
    const f = heroine();
    const bytes = await buildSheetPdf(f, fonts);
    const p = await parsePdf(bytes);
    expect(p.pages).toBeGreaterThanOrEqual(2);
    expect(p.pages).toBeLessThanOrEqual(3);
    expect(p.title).toBe("Ficha de herói — Morwenna Ashgrove");
    expect(p.text.get("nome")).toBe("Morwenna Ashgrove");
    expect(p.text.get("nacao")).toBe("Avalon");
    expect(p.text.get("religiao")).toBe("Antiga Fé");
    expect(p.text.get("pontos_heroicos")).toBe("2");
    expect(p.text.get("fortuna")).toBe("5");
    expect(p.text.get("formacao_1")).toBe("Caçador");
    expect(p.text.get("vantagem_1")).toBe("Linguista");
    expect(p.text.get("virtude_carta")).toBe("O Louco");
    expect(p.text.get("poder_1")).toBe("Mais Forte que Há");
    expect(p.text.get("historia_1")).toBe("O Navio Fantasma");
    expect(p.text.get("idiomas")).toBe("Avalonês, Montaigne");
    expect(p.text.get("anotacoes")).toBe("Devo um favor ao capitão Reis.");
    if (out) { mkdirSync(out, { recursive: true }); writeFileSync(resolve(out, "setimo-mar.pdf"), bytes); }
  });

  it("bolinhas, ferimentos, espiral e passos marcados", async () => {
    const f = heroine();
    const p = await parsePdf(await buildSheetPdf(f, fonts));
    const on = (re: RegExp) => [...p.boxes.entries()].filter(([k, v]) => re.test(k) && v).length;
    expect(on(/^atr_panache_\d+$/)).toBe(traitFinal(f, "panache"));
    expect(on(/^per_atuar_\d+$/)).toBe(skillFinal(f, "atuar"));
    expect(on(/^ferimento_\d+$/)).toBe(3);
    expect([...p.boxes.keys()].filter((k) => /^ferimento_\d+$/.test(k))).toHaveLength(20);
    expect(on(/^espiral_\d+$/)).toBe(1);
    expect(p.boxes.get("historia_1_passo_1_feito")).toBe(true);
    expect(p.boxes.get("historia_1_passo_2_feito")).toBe(false);
  });

  it("ficha padrão (sem nação) não quebra e usa o dourado", async () => {
    const p = await parsePdf(await buildSheetPdf(defaultFicha(), fonts));
    expect(p.text.get("nome")).toBe("");
    expect(p.text.get("historia_1")).toBe("");
    expect(palette(null).accent).toEqual(palette(null).accent2);
    expect(palette("castilha").accent).not.toEqual(palette(null).accent);
  });

  it("nome do arquivo", () => {
    expect(pdfFileName(heroine())).toBe("morwenna-ashgrove-ficha-7-mar.pdf");
    expect(pdfFileName(defaultFicha())).toBe("heroi-ficha-7-mar.pdf");
  });
});
