// ══════════════════════════════════════════════════════════════════
//  WOFF 1.0 → TrueType/OpenType (sfnt).
//  O pdf-lib embute a fonte inteira (necessário para digitar nos campos
//  do PDF) copiando os bytes como estão, e o PDF só aceita sfnt. Os
//  arquivos do Fontsource são WOFF: cada tabela vem comprimida com zlib.
// ══════════════════════════════════════════════════════════════════

const WOFF_SIGNATURE = 0x774f4646; // "wOFF"

async function inflate(bytes: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([bytes as BlobPart]).stream().pipeThrough(new DecompressionStream("deflate"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

export const isWoff = (buf: Uint8Array): boolean =>
  buf.byteLength >= 4 && new DataView(buf.buffer, buf.byteOffset, buf.byteLength).getUint32(0) === WOFF_SIGNATURE;

/** Converte WOFF em sfnt; qualquer outro formato volta intacto. */
export async function woffToSfnt(buf: Uint8Array): Promise<Uint8Array> {
  if (!isWoff(buf)) return buf;
  const v = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const flavor = v.getUint32(4);
  const numTables = v.getUint16(12);

  const tables: { tag: number; checksum: number; data: Uint8Array }[] = [];
  for (let i = 0; i < numTables; i++) {
    const o = 44 + i * 20;
    const offset = v.getUint32(o + 4), compLength = v.getUint32(o + 8), origLength = v.getUint32(o + 12);
    const raw = buf.subarray(offset, offset + compLength);
    tables.push({ tag: v.getUint32(o), checksum: v.getUint32(o + 16), data: compLength < origLength ? await inflate(raw) : raw });
  }

  let size = 12 + 16 * numTables;
  const offsets = tables.map((t) => { const at = size; size += (t.data.length + 3) & ~3; return at; });
  const out = new Uint8Array(size);
  const w = new DataView(out.buffer);
  let entrySelector = 0;
  while (1 << (entrySelector + 1) <= numTables) entrySelector++;
  const searchRange = (1 << entrySelector) * 16;
  w.setUint32(0, flavor);
  w.setUint16(4, numTables);
  w.setUint16(6, searchRange);
  w.setUint16(8, entrySelector);
  w.setUint16(10, numTables * 16 - searchRange);
  tables.forEach((t, i) => {
    const o = 12 + i * 16;
    w.setUint32(o, t.tag);
    w.setUint32(o + 4, t.checksum);
    w.setUint32(o + 8, offsets[i]);
    w.setUint32(o + 12, t.data.length);
    out.set(t.data, offsets[i]);
  });
  return out;
}
