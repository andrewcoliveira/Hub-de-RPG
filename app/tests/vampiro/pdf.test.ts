// @vitest-environment node
// PDF preenchível da ficha de Vampiro: A Máscara: bolinhas, trilhas, campos e robustez.

import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import {
  addAdvantage, addSpecialty, blankState, bloodPotency, health, humanity, setAttr, setClan, setClanDisc, setPredator, setSkill,
  setSkillDist, togglePower, willpower, type Attr, type VampState,
} from "@/systems/vampiro/ficha/engine";
import { buildSheetPdf, palette, pdfFileName } from "@/systems/vampiro/ficha/pdf/sheetPdf";
import type { FontSet } from "@/shared/pdf/kit";
import { fontSet, fs, parsePdf } from "../helpers/pdf";

let fonts: FontSet;
beforeAll(async () => {
  const display = fs("cormorant-garamond", "700-normal"), bold = fs("source-sans-3", "700-normal");
  fonts = await fontSet({
    display, title: display, body: fs("source-sans-3", "400-normal"), bodyBold: bold, italic: fs("source-sans-3", "400-italic"),
    label: bold, type: fs("cormorant-sc", "600-normal"),
  });
});

/** Nosferatu neófita com disciplinas, predador, vantagens e convicção. */
function kindred(): VampState {
  const s = blankState();
  s.name = "Irmã Lúcia";
  s.concept = "Freira que ouve as confissões da Camarilla";
  s.sect = "Camarilla";
  const v: Record<Attr, number> = { autocontrole: 4, vigor: 1, determinacao: 3, carisma: 3, raciocinio: 3, forca: 2, destreza: 2, manipulacao: 2, inteligencia: 2 };
  (Object.keys(v) as Attr[]).forEach((a) => setAttr(s, a, v[a]));
  setSkillDist(s, "balanced");
  (["investigacao", "intuicao", "percepcao"] as const).forEach((k) => setSkill(s, k, 3));
  (["briga", "armasDeFogo", "lideranca", "furtividade", "manha"] as const).forEach((k) => setSkill(s, k, 2));
  (["atletismo", "conducao", "etiqueta", "persuasao", "labia", "medicina", "tecnologia"] as const).forEach((k) => setSkill(s, k, 1));
  addSpecialty(s, "intuicao");
  s.specialties[s.specialties.length - 1].name = "Confissões";
  setClan(s, "nosferatu");
  setClanDisc(s, 0, "ofuscacao");
  setClanDisc(s, 1, "animalismo");
  togglePower(s, "cloak-of-shadows");
  togglePower(s, "unseen-passage");
  togglePower(s, "bond-famulus");
  setPredator(s, "alleycat");
  addAdvantage(s, "resources", 2);
  s.convictions = [{ text: "Nunca trair um segredo de confissão.", touchstone: "Padre Inácio", touchstoneDesc: "o pároco que a acolheu" }];
  Object.assign(s.details, { sire: "Madre Hildegard", mask: "Lúcia Abrantes", ambition: "Ser a guardiã dos segredos da cidade", desire: "Descobrir quem a delatou", appearance: "Hábito negro, rosto sempre coberto.", notes: "Dívida com o Xerife." });
  return s;
}

const out = process.env.PDF_OUT;

describe("PDF de Vampiro", () => {
  it("gera A4 com os valores da ficha nos campos", async () => {
    const s = kindred();
    const bytes = await buildSheetPdf(s, "light", fonts);
    const p = await parsePdf(bytes);
    expect(p.pages).toBeGreaterThanOrEqual(2);
    expect(p.pages).toBeLessThanOrEqual(4);
    expect(p.title).toBe("Ficha de personagem — Irmã Lúcia");
    expect(p.text.get("nome")).toBe("Irmã Lúcia");
    expect(p.text.get("cla_geracao")).toContain("Nosferatu");
    expect(p.text.get("senhor")).toBe("Madre Hildegard");
    expect(p.text.get("vitalidade")).toBe(String(health(s)));
    expect(p.text.get("vontade")).toBe(String(willpower(s)));
    expect(p.text.get("humanidade")).toBe(String(humanity(s)));
    expect(p.text.get("potencia_sangue")).toBe(String(bloodPotency(s)));
    expect(p.text.get("esp_intuicao")).toContain("Confissões");
    expect(p.text.get("conviccao_1")).toBe("Nunca trair um segredo de confissão.");
    expect(p.text.get("pedra_1")).toBe("Padre Inácio");
    expect(p.text.get("perdicao")).not.toBe("");
    expect(p.text.get("anotacoes")).toBe("Dívida com o Xerife.");
    if (out) { mkdirSync(out, { recursive: true }); writeFileSync(resolve(out, "vampiro-light.pdf"), bytes); }
  });

  it("bolinhas marcadas conforme atributos, perícias e trilhas", async () => {
    const s = kindred();
    const p = await parsePdf(await buildSheetPdf(s, "dark", fonts));
    const on = (prefix: string) => [...p.boxes.entries()].filter(([k, v]) => k.startsWith(`${prefix}_`) && /_\d+$/.test(k) && v).length;
    expect(on("atr_autocontrole")).toBe(4);
    expect(on("atr_vigor")).toBe(1);
    expect(on("per_intuicao")).toBe(3);
    expect(on("per_ocultismo")).toBe(0);
    expect(on("humanidade")).toBe(humanity(s));
    expect(on("vitalidade")).toBe(0);
    expect([...p.boxes.keys()].filter((k) => /^vitalidade_\d+$/.test(k))).toHaveLength(10);
    expect(on("disc_1_pontos")).toBeGreaterThan(0);
    const powers = [...p.text.entries()].filter(([k]) => /^poder_\d+$/.test(k)).map(([, v]) => v).filter(Boolean);
    expect(powers.length).toBeGreaterThanOrEqual(3);
    if (out) writeFileSync(resolve(out, "vampiro-dark.pdf"), await buildSheetPdf(s, "dark", fonts));
  });

  it("ficha em branco (sem clã) não quebra", async () => {
    const p = await parsePdf(await buildSheetPdf(blankState(), "light", fonts));
    expect(p.text.get("nome")).toBe("");
    expect(p.text.get("perdicao")).toBe("");
    expect(p.text.get("disc_1")).toBe("");
  });

  it("nome do arquivo e paleta", () => {
    expect(pdfFileName(kindred())).toBe("irma-lucia-ficha-vampiro.pdf");
    expect(pdfFileName(blankState())).toBe("membro-ficha-vampiro.pdf");
    expect(palette("dark").accent).not.toEqual(palette("light").accent);
  });
});
