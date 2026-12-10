// Carregado sob demanda pelo botão "Baixar PDF" (pdf-lib e fontes só baixam no clique).

import type { PdfFile } from "@/shared/components/PdfButton";
import { loadFontSet } from "@/shared/pdf/fonts";
import type { PdfTheme } from "@/shared/pdf/kit";
import type { SacramentoState } from "../engine";
import { FONT_URLS } from "./fonts";
import { buildSheetPdf, pdfFileName } from "./sheetPdf";

export async function makeSheetPdf(s: SacramentoState, theme: PdfTheme): Promise<PdfFile> {
  const bytes = await buildSheetPdf(s, theme, await loadFontSet(FONT_URLS));
  return { name: pdfFileName(s), blob: new Blob([bytes as BlobPart], { type: "application/pdf" }) };
}
