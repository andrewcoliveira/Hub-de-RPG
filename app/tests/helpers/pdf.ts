// Auxiliares dos testes de PDF: fontes lidas do node_modules e leitura dos campos.

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { PDFCheckBox, PDFDocument, PDFTextField } from "pdf-lib";
import { ROLES, type FontSet, type Role } from "@/shared/pdf/kit";
import { woffToSfnt } from "@/shared/pdf/woff";

const cache = new Map<string, Promise<Uint8Array>>();

/** Caminhos relativos a app/ (ex.: "node_modules/@fontsource/rye/files/rye-latin-400-normal.woff"). */
export async function fontSet(paths: Record<Role, string>): Promise<FontSet> {
  const load = (p: string) => {
    let v = cache.get(p);
    if (!v) { v = woffToSfnt(readFileSync(resolve(p))); cache.set(p, v); }
    return v;
  };
  return Object.fromEntries(await Promise.all(ROLES.map(async (r) => [r, await load(paths[r])] as const))) as FontSet;
}

export const fs = (pkg: string, file: string) => `node_modules/@fontsource/${pkg}/files/${pkg}-latin-${file}.woff`;

export interface Parsed {
  pages: number;
  title: string | undefined;
  text: Map<string, string>;
  boxes: Map<string, boolean>;
}

export async function parsePdf(bytes: Uint8Array): Promise<Parsed> {
  const doc = await PDFDocument.load(bytes);
  const text = new Map<string, string>(), boxes = new Map<string, boolean>();
  for (const f of doc.getForm().getFields()) {
    if (f instanceof PDFTextField) text.set(f.getName(), f.getText() ?? "");
    else if (f instanceof PDFCheckBox) boxes.set(f.getName(), f.isChecked());
  }
  return { pages: doc.getPageCount(), title: doc.getTitle(), text, boxes };
}
