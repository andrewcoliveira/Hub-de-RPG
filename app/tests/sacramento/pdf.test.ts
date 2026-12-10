// @vitest-environment node
// PDF preenchível da ficha de Sacramento RPG: campos, círculos e robustez.

import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import {
  addSkill, antecedentRoll, blankState, conditions, selectTrail, setLevel, setQty, type SacramentoState,
} from "@/systems/sacramento/ficha/engine";
import { buildSheetPdf, palette, pdfFileName } from "@/systems/sacramento/ficha/pdf/sheetPdf";
import type { FontSet } from "@/shared/pdf/kit";
import { fontSet, fs, parsePdf } from "../helpers/pdf";

let fonts: FontSet;
beforeAll(async () => {
  const display = fs("rye", "400-normal"), bold = fs("bitter", "700-normal");
  fonts = await fontSet({
    display, title: display, body: fs("bitter", "400-normal"), bodyBold: bold, italic: fs("bitter", "400-italic"),
    label: bold, type: fs("courier-prime", "400-normal"),
  });
});

/** Pistoleira de nível 3 em busca de vingança, com montaria e armas. */
function outlaw(): SacramentoState {
  const s = blankState();
  s.name = "Josefa Bravo";
  s.concept = "Viúva com uma lista de nomes";
  setLevel(s, 3);
  s.xp = 12;
  s.extraMoney = 60;
  Object.assign(s.attrs, { fisico: 1, velocidade: 1, intelecto: 1, coragem: 1 });
  Object.assign(s.antecedents, { violencia: 2, atencao: 1, montaria: 1, medicina: 1 });
  addSkill(s, "quebra-ossos");
  addSkill(s, "furia-dos-aflitos");
  selectTrail(s, "vinganca");
  s.redemption.done[0] = true;
  setQty(s, "armas-revolver", 2);
  setQty(s, "armas-espingarda", 1);
  setQty(s, "acessorios-coldre", 1);
  setQty(s, "acessorios-municao-de-revolver-caixa-com-12", 2);
  setQty(s, "roupas-chapeu", 1);
  Object.assign(s.mount, { enabled: true, name: "Trovão", potencia: 1, resistencia: 1, fidelidade: 1 });
  Object.assign(s.details, { aparencia: "Chapéu preto de aba larga e um lenço vermelho.", historia: "Perdeu o marido e o rancho para a Companhia.", notas: "Primeiro nome da lista: Coronel Amâncio." });
  return s;
}

const out = process.env.PDF_OUT;

describe("PDF de Sacramento", () => {
  it("gera A4 com os valores da ficha nos campos", async () => {
    const s = outlaw();
    const bytes = await buildSheetPdf(s, "light", fonts);
    const p = await parsePdf(bytes);
    expect(p.pages).toBeGreaterThanOrEqual(2);
    expect(p.pages).toBeLessThanOrEqual(3);
    expect(p.title).toBe("Ficha de personagem — Josefa Bravo");
    expect(p.text.get("nome")).toBe("Josefa Bravo");
    expect(p.text.get("nivel")).toBe("3");
    expect(p.text.get("xp")).toBe("12 XP");
    expect(p.text.get("atr_coragem")).toBe("1");
    expect(p.text.get("movimentos")).toBe(String(conditions(s).movimentos));
    expect(p.text.get("defesa_obs")).toContain("Fúria");
    expect(p.text.get("ant_violencia")).toBe("2");
    expect(p.text.get("ant_violencia_teste")).toBe(antecedentRoll(s, "violencia").text);
    expect(p.text.get("redencao_trilha")).toBe("Vingança");
    expect(p.text.get("montaria_nome")).toBe("Trovão");
    expect(p.text.get("anotacoes")).toContain("Coronel Amâncio");
    if (out) { mkdirSync(out, { recursive: true }); writeFileSync(resolve(out, "sacramento-light.pdf"), bytes); }
  });

  it("círculos de Dor e de Vida, passos da redenção e equipamento", async () => {
    const s = outlaw();
    const p = await parsePdf(await buildSheetPdf(s, "dark", fonts));
    const boxes = [...p.boxes.keys()];
    expect(boxes.filter((k) => /^dor_\d+$/.test(k))).toHaveLength(conditions(s).dor);
    expect(boxes.filter((k) => /^vida_\d+$/.test(k)).length).toBeGreaterThan(conditions(s).vida);
    expect(p.boxes.get("passo_1_feito")).toBe(true);
    expect(p.boxes.get("passo_2_feito")).toBe(false);
    expect(p.text.get("arma_1")).toBe("Revólver ×2");
    expect(p.text.get("arma_2_dano")).toBe("1 Vida longe / 2 Vida perto");
    const items = [...p.text.entries()].filter(([k]) => /^item_\d+$/.test(k)).map(([, v]) => v);
    expect(items).toEqual(expect.arrayContaining(["Coldre", "Munição de revólver (caixa com 12) ×2", "Chapéu"]));
    expect(p.text.get("habilidade_1")).toBe("Quebra-Ossos");
    if (out) writeFileSync(resolve(out, "sacramento-dark.pdf"), await buildSheetPdf(s, "dark", fonts));
  });

  it("ficha em branco: redenção e montaria ficam vazias para preencher", async () => {
    const p = await parsePdf(await buildSheetPdf(blankState(), "light", fonts));
    expect(p.text.get("nome")).toBe("");
    expect(p.text.get("redencao_trilha")).toBe("");
    expect(p.text.get("montaria_nome")).toBe("");
    expect(p.text.get("passo_6")).toBe("");
  });

  it("nome do arquivo e paleta", () => {
    expect(pdfFileName(outlaw())).toBe("josefa-bravo-ficha-sacramento.pdf");
    expect(pdfFileName(blankState())).toBe("forasteiro-ficha-sacramento.pdf");
    expect(palette("dark").bg).not.toEqual(palette("light").bg);
  });
});
