// Fontes do site para o PDF (Fontsource, subconjunto latino, OFL), por papel.

import display from "@fontsource/cormorant-garamond/files/cormorant-garamond-latin-700-normal.woff?url";
import body from "@fontsource/source-sans-3/files/source-sans-3-latin-400-normal.woff?url";
import italic from "@fontsource/source-sans-3/files/source-sans-3-latin-400-italic.woff?url";
import bold from "@fontsource/source-sans-3/files/source-sans-3-latin-700-normal.woff?url";
import type from "@fontsource/cormorant-sc/files/cormorant-sc-latin-600-normal.woff?url";
import type { Role } from "@/shared/pdf/kit";

export const FONT_URLS: Record<Role, string> = { display, title: display, body, bodyBold: bold, italic, label: bold, type };
