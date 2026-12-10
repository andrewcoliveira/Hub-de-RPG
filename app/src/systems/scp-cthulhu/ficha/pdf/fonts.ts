// Fontes do site para o PDF (Fontsource, subconjunto latino, OFL), por papel.

import display from "@fontsource/barlow-condensed/files/barlow-condensed-latin-700-normal.woff?url";
import body from "@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff?url";
import italic from "@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-italic.woff?url";
import bodyBold from "@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-700-normal.woff?url";
import type from "@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff?url";
import label from "@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-600-normal.woff?url";
import type { Role } from "@/shared/pdf/kit";

export const FONT_URLS: Record<Role, string> = { display, title: display, body, bodyBold, italic, label, type };
