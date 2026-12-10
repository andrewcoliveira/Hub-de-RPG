// Carregado sob demanda pelo botão "Baixar PDF" (pdf-lib e fontes só baixam no clique).

import type { PdfFile } from "@/shared/components/PdfButton";
import { loadFontSet } from "@/shared/pdf/fonts";
import type { PdfTheme } from "@/shared/pdf/kit";
import { imageUrl } from "../../assets";
import { CLASSES, RACES, type JadeState } from "../engine";
import { FONT_URLS } from "./fonts";
import { buildSheetPdf, pdfFileName } from "./sheetPdf";

/** Retrato reduzido para ~200 px (os PNGs originais têm ~1 MB cada). Falhou → sem retrato. */
async function smallPng(url: string, max = 200): Promise<Uint8Array | undefined> {
  if (!url) return undefined;
  try {
    const bmp = await createImageBitmap(await (await fetch(url)).blob());
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * k);
    canvas.height = Math.round(bmp.height * k);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/png"));
    return blob ? new Uint8Array(await blob.arrayBuffer()) : undefined;
  } catch {
    return undefined;
  }
}

export async function makeSheetPdf(s: JadeState, theme: PdfTheme): Promise<PdfFile> {
  const [fonts, race, cls] = await Promise.all([
    loadFontSet(FONT_URLS),
    s.race ? smallPng(imageUrl(RACES[s.race].img)) : undefined,
    s.classKey ? smallPng(imageUrl(CLASSES[s.classKey].img)) : undefined,
  ]);
  const bytes = await buildSheetPdf(s, theme, fonts, { race, cls });
  return { name: pdfFileName(s), blob: new Blob([bytes as BlobPart], { type: "application/pdf" }) };
}
