// Tiny ZIP reader using the browser's native DecompressionStream (no dependency).
// shortcut: reads local file headers only (no ZIP64, no data descriptors with unknown sizes); fine for SPV e-Factura archives.
export async function unzip(buf: ArrayBuffer): Promise<{ name: string; text: string }[]> {
  const v = new DataView(buf);
  const out: { name: string; text: string }[] = [];
  let p = 0;
  while (p + 30 <= buf.byteLength && v.getUint32(p, true) === 0x04034b50) {
    const flags = v.getUint16(p + 6, true);
    const method = v.getUint16(p + 8, true);
    const csize = v.getUint32(p + 18, true);
    const nlen = v.getUint16(p + 26, true);
    const xlen = v.getUint16(p + 28, true);
    const name = new TextDecoder().decode(new Uint8Array(buf, p + 30, nlen));
    const start = p + 30 + nlen + xlen;
    if (flags & 0x08 && csize === 0) throw new Error("Arhiva folosește un format ZIP necunoscut. Dezarhiveaz-o și încarcă XML-ul.");
    const data = new Uint8Array(buf, start, csize);
    let bytes: Uint8Array;
    if (method === 0) bytes = data;
    else if (method === 8) bytes = new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
    else throw new Error("Arhiva folosește o compresie necunoscută.");
    out.push({ name, text: new TextDecoder().decode(bytes) });
    p = start + csize;
  }
  return out;
}
