// Fontes do PDF, por papel: Gelasio (desenhada com as medidas da Georgia que o
// site usa) e Source Sans 3 nos rótulos (Fontsource, subconjunto latino, OFL).

import body from "@fontsource/gelasio/files/gelasio-latin-400-normal.woff?url";
import italic from "@fontsource/gelasio/files/gelasio-latin-400-italic.woff?url";
import bold from "@fontsource/gelasio/files/gelasio-latin-700-normal.woff?url";
import label from "@fontsource/source-sans-3/files/source-sans-3-latin-700-normal.woff?url";
import type { Role } from "@/shared/pdf/kit";

export const FONT_URLS: Record<Role, string> = { display: bold, title: bold, body, bodyBold: bold, italic, label, type: body };
