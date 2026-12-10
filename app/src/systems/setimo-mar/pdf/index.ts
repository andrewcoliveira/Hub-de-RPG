// Carregado sob demanda pelo botão "Baixar PDF" (pdf-lib e fontes só baixam no clique).
// O 7º Mar é sempre escuro (dourado sobre preto), tingido pela Nação.

import type { PdfFile } from "@/shared/components/PdfButton";
import { loadFontSet } from "@/shared/pdf/fonts";
import type { Ficha } from "../engine";
import { FONT_URLS } from "./fonts";
import { buildSheetPdf, pdfFileName } from "./sheetPdf";

export async function makeSheetPdf(f: Ficha): Promise<PdfFile> {
  const bytes = await buildSheetPdf(f, await loadFontSet(FONT_URLS));
  return { name: pdfFileName(f), blob: new Blob([bytes as BlobPart], { type: "application/pdf" }) };
}
