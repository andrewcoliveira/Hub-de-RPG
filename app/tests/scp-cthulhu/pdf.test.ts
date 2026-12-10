// @vitest-environment node
// PDF preenchível da Ficha de Agente: fontes, campos e valores.
// Para inspecionar os arquivos gerados: SCP_PDF_DIR=<pasta> npx vitest run tests/scp-cthulhu/pdf.test.ts

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { PDFCheckBox, PDFDocument, PDFName, PDFTextField } from "pdf-lib";
import { beforeAll, describe, expect, it } from "vitest";
import {
  addWeapon, blankState, charFinal, hpMax, luckFinal, sanMax, sanStart, setAge, setAspectChoice, setChar, setEduCheck, setEra,
  setFunction, setMethod, skillValue, toggleAspect, toggleRitual, type Char, type ScpState,
} from "@/systems/scp-cthulhu/ficha/engine";
import { FONT_KEYS, buildSheetPdf, palette, pdfFileName, type FontBytes, type FontKey } from "@/systems/scp-cthulhu/ficha/pdf/sheetPdf";
import { isWoff, woffToSfnt } from "@/systems/scp-cthulhu/ficha/pdf/woff";

const FILES: Record<FontKey, string> = {
  display: "barlow-condensed/files/barlow-condensed-latin-700-normal.woff",
  sans: "ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff",
  sansItalic: "ibm-plex-sans/files/ibm-plex-sans-latin-400-italic.woff",
  sansSemi: "ibm-plex-sans/files/ibm-plex-sans-latin-600-normal.woff",
  sansBold: "ibm-plex-sans/files/ibm-plex-sans-latin-700-normal.woff",
  mono: "ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff",
  monoSemi: "ibm-plex-mono/files/ibm-plex-mono-latin-600-normal.woff",
};

let fonts: FontBytes;
beforeAll(async () => {
  const pairs = await Promise.all(FONT_KEYS.map(async (k) => [k, await woffToSfnt(readFileSync(resolve("node_modules/@fontsource", FILES[k])))] as const));
  fonts = Object.fromEntries(pairs) as FontBytes;
});

/** Pesquisadora taumaturga com armas, uniformes, depósito e histórico. */
function agent(): ScpState {
  const s = blankState();
  setEra(s, "moderna");
  s.name = "Dra. Helena Vasquez";
  s.title = "A Bibliotecária";
  s.player = "Ana";
  s.sex = "Feminino";
  s.residence = "Site-19";
  s.birthplace = "São Paulo";
  setMethod(s, "points");
  const v: Record<Char, number> = { for: 40, con: 50, tam: 60, des: 55, apa: 50, int: 70, pod: 65, edu: 70 };
  (Object.keys(v) as Char[]).forEach((c) => setChar(s, c, v[c]));
  s.luck = 50;
  setAge(s, 30);
  setEduCheck(s, 0, 85, 6);
  setFunction(s, "pesquisador");
  toggleAspect(s, "sobrevivente");
  setAspectChoice(s, "sobrevivente", "Euclid");
  s.aspects.push({ key: "taumaturgo", note: "", choice: "" }); // 2º Aspecto (vaga extra de Disrupção)
  toggleRitual(s, "circulo");
  addWeapon(s, "pistola9");
  addWeapon(s, "faca");
  addWeapon(s, null);
  s.weapons[2].label = "Bastão de memória — protótipo “Ω”";
  s.uniforms[0] = { key: "jaleco", hidden: "Pistola 9 mm" };
  s.everyday[0] = "Caderno de campo com anotações cifradas";
  s.everyday[1] = "Amnésico Classe-A (2 doses)";
  s.storage = "Cofre 12-B: relatório SCP-2316.\nChave do arquivo morto.";
  s.history.desc = "Alta, cabelo grisalho preso, óculos de aro fino.";
  s.history.phobias = "Medo de lagos.";
  return s;
}

async function form(bytes: Uint8Array) {
  const doc = await PDFDocument.load(bytes);
  return { doc, form: doc.getForm() };
}
const textOf = (f: Awaited<ReturnType<typeof form>>["form"], name: string) => f.getTextField(name).getText() ?? "";

describe("WOFF → sfnt", () => {
  it("converte o WOFF do Fontsource numa fonte TrueType válida", async () => {
    const raw = readFileSync(resolve("node_modules/@fontsource", FILES.sans));
    expect(isWoff(raw)).toBe(true);
    const sfnt = await woffToSfnt(raw);
    expect(isWoff(sfnt)).toBe(false);
    expect(new DataView(sfnt.buffer, sfnt.byteOffset).getUint32(0)).toBe(0x00010000);
    expect(sfnt.byteLength).toBeGreaterThan(raw.byteLength);
  });

  it("devolve intacto o que não é WOFF", async () => {
    const other = new Uint8Array([0, 1, 0, 0, 9, 9]);
    expect(await woffToSfnt(other)).toBe(other);
  });
});

describe("PDF preenchível", () => {
  it("gera um PDF A4 com formulário, nos dois temas", async () => {
    const s = agent();
    for (const theme of ["light", "dark"] as const) {
      const bytes = await buildSheetPdf(s, theme, fonts);
      if (process.env.SCP_PDF_DIR) {
        mkdirSync(process.env.SCP_PDF_DIR, { recursive: true });
        writeFileSync(resolve(process.env.SCP_PDF_DIR, `ficha-${theme}.pdf`), bytes);
      }
      expect(new TextDecoder().decode(bytes.slice(0, 5))).toBe("%PDF-");
      const { doc, form: f } = await form(bytes);
      expect(doc.getPageCount()).toBeGreaterThanOrEqual(2);
      const { width, height } = doc.getPage(0).getSize();
      expect([Math.round(width), Math.round(height)]).toEqual([595, 842]);
      expect(doc.getTitle()).toBe("Ficha de Agente — Dra. Helena Vasquez");
      expect(f.getFields().length).toBeGreaterThan(250);
    }
  });

  it("preenche identidade, características e atributos com os valores da ficha", async () => {
    const s = agent();
    const { form: f } = await form(await buildSheetPdf(s, "light", fonts));
    expect(textOf(f, "nome")).toBe("DRA. HELENA VASQUEZ");
    expect(textOf(f, "titulo")).toBe("“A Bibliotecária”");
    expect(textOf(f, "funcao")).toBe("Pesquisador");
    expect(textOf(f, "nascimento")).toBe("São Paulo");
    expect(textOf(f, "car_EDU")).toBe(String(charFinal(s, "edu")));
    expect(textOf(f, "car_INT_meio")).toBe("35");
    expect(textOf(f, "car_INT_quinto")).toBe("14");
    expect(textOf(f, "pv_atual")).toBe(String(hpMax(s)));
    expect(textOf(f, "pv_max")).toBe(String(hpMax(s)));
    expect(textOf(f, "san_atual")).toBe(String(sanStart(s)));
    expect(textOf(f, "san_max")).toBe(String(sanMax(s)));
    expect(textOf(f, "sorte")).toBe(String(luckFinal(s)));
  });

  it("tem caixas de evolução nas perícias, estados e Reverência, todas desmarcadas", async () => {
    const { form: f } = await form(await buildSheetPdf(agent(), "light", fonts));
    const boxes = f.getFields().filter((x): x is PDFCheckBox => x instanceof PDFCheckBox);
    const names = boxes.map((b) => b.getName());
    expect(names.filter((n) => n.endsWith("_evo")).length).toBeGreaterThan(40);
    expect(names).toEqual(expect.arrayContaining(["estado_lesao_grave", "estado_classe_e", "reverencia_1", "reverencia_5"]));
    expect(boxes.every((b) => !b.isChecked())).toBe(true);
  });

  it("perícias, combate e Esquivar batem com o motor", async () => {
    const s = agent();
    const { form: f } = await form(await buildSheetPdf(s, "light", fonts));
    const values = new Map<string, string>();
    for (const x of f.getFields()) if (x instanceof PDFTextField) values.set(x.getName(), x.getText() ?? "");
    const dodge = String(skillValue(s, "esquivar"));
    expect(values.get("esquivar")).toBe(dodge);
    const skillRow = [...values].find(([k, v]) => /^pericia_\d+$/.test(k) && v === dodge.padStart(2, "0"));
    expect(skillRow).toBeDefined();
    expect(values.get("arma_1_nome")).toBe("Desarmado");
    expect(values.get("arma_2_nome")).toBe("Pistola 9 mm");
    expect(values.get("arma_2_valor")).toBe(String(skillValue(s, "armas:pistolas")));
    expect(values.get("arma_4_nome")).toBe("Bastão de memória — protótipo “?”"); // Ω não existe na fonte
    expect(values.get("arma_6_nome")).toBe(""); // linhas em branco para armas novas
    expect(values.get("uniforme_a")).toBe("Jaleco");
    expect(values.get("uniforme_a_arma")).toBe("Pistola 9 mm");
    expect(values.get("item_2")).toBe("Amnésico Classe-A (2 doses)");
    expect(values.get("deposito")).toBe("Cofre 12-B: relatório SCP-2316.\nChave do arquivo morto.");
    expect(values.get("rituais")).toMatch(/^Círculo/);
    expect(values.get("historico_phobias")).toBe("Medo de lagos.");
    expect(values.has("anotacoes")).toBe(true);
  });

  it("½ e ⅕ se recalculam via JavaScript de formulário e as fontes dos campos ficam no /DR", async () => {
    const { doc, form: f } = await form(await buildSheetPdf(agent(), "light", fonts));
    const acro = f.acroForm.dict;
    const co = acro.lookup(PDFName.of("CO"));
    expect(co?.toString()).toContain("R");
    const half = f.getTextField("car_FOR_meio").acroField.dict.lookup(PDFName.of("AA"));
    expect(half?.toString()).toContain("/JavaScript");
    const dr = acro.lookup(PDFName.of("DR"));
    expect(dr?.toString()).toContain("/Font");
    expect(doc.getPageCount()).toBeLessThanOrEqual(3);
  });

  it("não quebra com ficha mínima, texto fora das fontes e muitos dados", async () => {
    const s = agent();
    s.name = "Agente “Ω” ⅕ → ★";
    for (let i = 0; i < 6; i++) addWeapon(s, "fuzil");
    s.storage = Array.from({ length: 40 }, (_, i) => `Linha ${i + 1}`).join("\n");
    s.history.encounters = "SCP-173. ".repeat(80);
    const bytes = await buildSheetPdf(s, "dark", fonts);
    const { form: f } = await form(bytes);
    expect(textOf(f, "nome")).toBe("AGENTE “?” 1/5 -> ?");
    expect(textOf(f, "arma_8_nome")).toBe("Fuzil de assalto 5,56 mm");
  });

  it("nome de arquivo e paleta", () => {
    const s = agent();
    expect(pdfFileName(s)).toBe("dra-helena-vasquez-ficha-scp.pdf");
    s.name = "";
    expect(pdfFileName(s)).toBe("agente-ficha-scp.pdf");
    expect(palette("light").accent).toEqual(palette("light").accent);
    expect(palette("dark").bg).not.toEqual(palette("light").bg);
  });
});
