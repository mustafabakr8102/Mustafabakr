function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(base64Url: string): Uint8Array {
  const padded = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  const padLength = (4 - (padded.length % 4)) % 4;
  const base64 = padded + '='.repeat(padLength);
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function readAllBytes(stream: ReadableStream<Uint8Array>): Promise<Uint8Array> {
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      chunks.push(value);
      total += value.byteLength;
    }
  }

  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out;
}

export async function encodeHtmlToPortableFragment(html: string): Promise<string> {
  const rawBytes = new TextEncoder().encode(html);

  if (typeof CompressionStream !== 'undefined') {
    const cs = new CompressionStream('gzip');
    const writer = cs.writable.getWriter();
    await writer.write(rawBytes);
    await writer.close();
    const compressed = await readAllBytes(cs.readable);
    return `gz.${bytesToBase64Url(compressed)}`;
  }

  return `raw.${bytesToBase64Url(rawBytes)}`;
}

export async function decodePortableFragmentToHtml(fragment: string): Promise<string | null> {
  try {
    if (fragment.startsWith('gz.')) {
      if (typeof DecompressionStream === 'undefined') return null;
      const compressed = base64UrlToBytes(fragment.slice(3));
      const ds = new DecompressionStream('gzip');
      const writer = ds.writable.getWriter();
      const bufferCopy = new Uint8Array(compressed.byteLength);
      bufferCopy.set(compressed);
      await writer.write(bufferCopy);
      await writer.close();
      const rawBytes = await readAllBytes(ds.readable);
      return new TextDecoder().decode(rawBytes);
    }

    if (fragment.startsWith('raw.')) {
      const rawBytes = base64UrlToBytes(fragment.slice(4));
      return new TextDecoder().decode(rawBytes);
    }

    return null;
  } catch {
    return null;
  }
}

export function extractPortableParamFromLocation(): string | null {
  const hash = window.location.hash;
  if (hash && hash.startsWith('#p=')) {
    return decodeURIComponent(hash.slice(3));
  }
  const params = new URLSearchParams(window.location.search);
  const q = params.get('p');
  return q && q.length > 0 ? q : null;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function slugifyInput(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

export function extractHtmlTitle(html: string): string {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (match && match[1]) {
    const cleaned = match[1].replace(/\s+/g, ' ').trim();
    if (cleaned.length > 0) return cleaned.slice(0, 120);
  }
  return '';
}
