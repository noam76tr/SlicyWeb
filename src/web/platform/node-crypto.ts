/**
 * SlicyWeb
 * node:crypto of the online version
 *
 * The online version (npm run build:web) gives this module to the code
 * written for the main process under the name "node:crypto"
 * (vite.config.mts, mode "web"; ADR-048): only what that code uses.
 * - randomUUID(): crypto.randomUUID() of the browser;
 * - createHash("sha256").update(data).digest("hex"): Sha256.ts.
 * Any other use fails at once, with the name of what is missing.
 *
 * Based on:
 * - DECISIONS.md (ADR-048, platform layer of the online version)
 */

import { sha256Hex } from "./Sha256";

export function randomUUID(): string {
  return globalThis.crypto.randomUUID();
}

class Sha256Hash {
  private readonly parts: Uint8Array[] = [];

  public update(data: string | Uint8Array): this {
    this.parts.push(
      typeof data === "string" ? new TextEncoder().encode(data) : data,
    );
    return this;
  }

  public digest(encoding: string): string {
    if (encoding !== "hex") {
      throw new Error(`node:crypto (online version): digest("${encoding}")`);
    }

    const total = this.parts.reduce((sum, part) => sum + part.length, 0);
    const bytes = new Uint8Array(total);
    let offset = 0;

    for (const part of this.parts) {
      bytes.set(part, offset);
      offset += part.length;
    }

    return sha256Hex(bytes);
  }
}

export function createHash(algorithm: string): Sha256Hash {
  if (algorithm !== "sha256") {
    throw new Error(`node:crypto (online version): createHash("${algorithm}")`);
  }

  return new Sha256Hash();
}

export default { randomUUID, createHash };
