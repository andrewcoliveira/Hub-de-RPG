// ══════════════════════════════════════════════════════════════════
//  Fontes do site para o PDF (Fontsource, subconjunto latino, OFL).
//  O Vite publica os .woff como arquivos à parte; só são baixados
//  quando alguém pede o PDF.
// ══════════════════════════════════════════════════════════════════

import display from "@fontsource/barlow-condensed/files/barlow-condensed-latin-700-normal.woff?url";
import sans from "@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff?url";
import sansItalic from "@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-italic.woff?url";
import sansSemi from "@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-600-normal.woff?url";
import sansBold from "@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-700-normal.woff?url";
import mono from "@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff?url";
import monoSemi from "@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-600-normal.woff?url";
import { FONT_KEYS, type FontBytes, type FontKey } from "./sheetPdf";
import { woffToSfnt } from "./woff";

const URLS: Record<FontKey, string> = { display, sans, sansItalic, sansSemi, sansBold, mono, monoSemi };

let cache: Promise<FontBytes> | null = null;

export function loadFonts(): Promise<FontBytes> {
  cache ??= Promise.all(
    FONT_KEYS.map(async (k) => {
      const res = await fetch(URLS[k]);
      if (!res.ok) throw new Error(`fonte ${k}: HTTP ${res.status}`);
      return [k, await woffToSfnt(new Uint8Array(await res.arrayBuffer()))] as const;
    }),
  ).then((pairs) => Object.fromEntries(pairs) as FontBytes);
  cache.catch(() => { cache = null; });
  return cache;
}
