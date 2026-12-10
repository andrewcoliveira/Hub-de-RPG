// Fontes do site para o PDF (Fontsource, subconjunto latino, OFL), por papel.

import display from "@fontsource/rye/files/rye-latin-400-normal.woff?url";
import body from "@fontsource/bitter/files/bitter-latin-400-normal.woff?url";
import italic from "@fontsource/bitter/files/bitter-latin-400-italic.woff?url";
import bold from "@fontsource/bitter/files/bitter-latin-700-normal.woff?url";
import type from "@fontsource/courier-prime/files/courier-prime-latin-400-normal.woff?url";
import type { Role } from "@/shared/pdf/kit";

export const FONT_URLS: Record<Role, string> = { display, title: display, body, bodyBold: bold, italic, label: bold, type };
