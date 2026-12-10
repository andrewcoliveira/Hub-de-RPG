// Fontes do site para o PDF (Fontsource, subconjunto latino, OFL), por papel.

import display from "@fontsource/oswald/files/oswald-latin-600-normal.woff?url";
import body from "@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff?url";
import italic from "@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-italic.woff?url";
import bold from "@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-700-normal.woff?url";
import type from "@fontsource/special-elite/files/special-elite-latin-400-normal.woff?url";
import type { Role } from "@/shared/pdf/kit";

export const FONT_URLS: Record<Role, string> = { display, title: display, body, bodyBold: bold, italic, label: bold, type };
