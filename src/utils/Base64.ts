/**
 * SlicyWeb
 * Base64
 *
 * Base64 of bytes, the same text in the main process of Electron
 * (Node.js: Buffer) and in the page of the online version, which has no
 * Buffer (lot 172, ADR-048): Uint8Array.toBase64 and fromBase64 when the
 * browser has them, otherwise btoa and atob, by pieces.
 *
 * Used for meshData of the project file (MeshDataCodec.ts): the text
 * must be the same everywhere, so that a project saved on the site opens
 * in Windows, and the reverse.
 *
 * Based on:
 * - DATA_SCHEMA.md (Project File, meshData)
 */

interface NodeBuffer {
  from(
    data: ArrayBuffer | string,
    offsetOrEncoding?: number | string,
    length?: number,
  ): Uint8Array & { toString(encoding: string): string };
}

interface Base64Bytes {
  toBase64?: () => string;
}

interface Base64Constructor {
  fromBase64?: (text: string) => Uint8Array;
}

/** Bytes by piece for btoa: a multiple of 3 gives no "=" in the middle */
const PIECE = 3 * 8192;

function nodeBuffer(): NodeBuffer | null {
  const candidate = (globalThis as { Buffer?: NodeBuffer }).Buffer;
  return candidate ?? null;
}

export function bytesToBase64(bytes: Uint8Array): string {
  const buffer = nodeBuffer();

  if (buffer) {
    return buffer
      .from(bytes.buffer as ArrayBuffer, bytes.byteOffset, bytes.byteLength)
      .toString("base64");
  }

  const native = (bytes as Base64Bytes).toBase64;

  if (typeof native === "function") {
    return native.call(bytes);
  }

  const pieces: string[] = [];

  for (let start = 0; start < bytes.length; start += PIECE) {
    const piece = bytes.subarray(start, start + PIECE);
    let binary = "";

    for (let index = 0; index < piece.length; index += 1) {
      binary += String.fromCharCode(piece[index]);
    }
    pieces.push(btoa(binary));
  }

  return pieces.join("");
}

/** Bytes of a base64 text already checked by the caller */
export function base64ToBytes(text: string): Uint8Array {
  const buffer = nodeBuffer();

  if (buffer) {
    return buffer.from(text, "base64");
  }

  const native = (Uint8Array as Base64Constructor).fromBase64;

  if (typeof native === "function") {
    return native(text);
  }

  const binary = atob(text);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return bytes;
}
