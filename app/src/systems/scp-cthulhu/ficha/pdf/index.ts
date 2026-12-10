// Ponto de entrada carregado sob demanda (import dinâmico) pelo botão "Baixar PDF":
// pdf-lib, fontkit e as fontes só são baixados quando alguém pede o PDF.

import type { ScpState } from "../engine";
import { loadFonts } from "./fonts";
import { buildSheetPdf, pdfFileName, type PdfTheme } from "./sheetPdf";

export { pdfFileName };

export async function makeSheetPdf(s: ScpState, theme: PdfTheme): Promise<Blob> {
  const bytes = await buildSheetPdf(s, theme, await loadFonts());
  return new Blob([bytes as BlobPart], { type: "application/pdf" });
}
