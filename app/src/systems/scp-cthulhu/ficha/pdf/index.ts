// Ponto de entrada carregado sob demanda (import dinâmico) pelo botão "Baixar PDF":
// pdf-lib, fontkit e as fontes só são baixados quando alguém pede o PDF.

import type { PdfFile } from "@/shared/components/PdfButton";
import { loadFontSet } from "@/shared/pdf/fonts";
import type { PdfTheme } from "@/shared/pdf/kit";
import type { ScpState } from "../engine";
import { FONT_URLS } from "./fonts";
import { buildSheetPdf, pdfFileName } from "./sheetPdf";

export async function makeSheetPdf(s: ScpState, theme: PdfTheme): Promise<PdfFile> {
  const bytes = await buildSheetPdf(s, theme, await loadFontSet(FONT_URLS));
  return { name: pdfFileName(s), blob: new Blob([bytes as BlobPart], { type: "application/pdf" }) };
}
