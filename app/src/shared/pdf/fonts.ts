// Baixa as fontes de um sistema para o PDF (só quando alguém pede o PDF).
// Papéis com a mesma URL compartilham os mesmos bytes, e o kit embute uma vez só.

import { ROLES, type FontSet, type Role } from "./kit";
import { woffToSfnt } from "./woff";

const cache = new Map<string, Promise<Uint8Array>>();

function fetchFont(url: string): Promise<Uint8Array> {
  let p = cache.get(url);
  if (!p) {
    p = fetch(url).then(async (res) => {
      if (!res.ok) throw new Error(`fonte ${url}: HTTP ${res.status}`);
      return woffToSfnt(new Uint8Array(await res.arrayBuffer()));
    });
    p.catch(() => cache.delete(url));
    cache.set(url, p);
  }
  return p;
}

export async function loadFontSet(urls: Record<Role, string>): Promise<FontSet> {
  const pairs = await Promise.all(ROLES.map(async (r) => [r, await fetchFont(urls[r])] as const));
  return Object.fromEntries(pairs) as FontSet;
}
