// Fontes do site para o PDF, por papel: Shanghai (do próprio site) no nome,
// Shippori Mincho e Zen Kaku Gothic New (Fontsource, subconjunto latino, OFL).

import title from "../../assets/fonts/shanghai-webfont.woff?url";
import display from "@fontsource/shippori-mincho/files/shippori-mincho-latin-700-normal.woff?url";
import body from "@fontsource/zen-kaku-gothic-new/files/zen-kaku-gothic-new-latin-400-normal.woff?url";
import bold from "@fontsource/zen-kaku-gothic-new/files/zen-kaku-gothic-new-latin-700-normal.woff?url";
import type { Role } from "@/shared/pdf/kit";

// A Zen Kaku não tem itálico: o papel "italic" usa a regular.
export const FONT_URLS: Record<Role, string> = { display, title, body, bodyBold: bold, italic: body, label: bold, type: display };
