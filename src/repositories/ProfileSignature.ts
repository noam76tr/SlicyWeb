/**
 * SlicyWeb
 * Profile Signature
 *
 * Check of the signature of an index.json of the SlicyWeb profile
 * repository (lot 148; ADR-046, Q8 A, Q9 A since decision 156, Q10 A;
 * KI-025): the file index.json.sig next to it holds the Ed25519
 * signature of the exact bytes of index.json (IndexSignatureSchema). The
 * signature is valid when the public key of the application accepts it
 * (PROFILE_SIGNING_KEY, one key).
 *
 * No dependency on Electron or Node.js (KI-024, option B): Web Crypto
 * (Ed25519) and atob only, available in Node.js and in browsers.
 *
 * Based on:
 * - DECISIONS.md (ADR-046, Q8 to Q10)
 * - DATA_SCHEMA.md (Profile Repository Index Signature Schema)
 * - SECURITY_SPEC.md (Profile Repository Signature)
 */

import { PROFILE_SIGNING_KEY } from "../constants/ProfileSigningKey";
import { IndexSignatureSchema } from "../schemas/ProfileRepositorySchema";

/** Size of an Ed25519 public key */
const PUBLIC_KEY_SIZE = 32;

/** Bytes of a base64 text, or null when it is not base64 */
export function fromBase64(text: string): Uint8Array<ArrayBuffer> | null {
  try {
    const binary = atob(text);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index++) {
      bytes[index] = binary.charCodeAt(index);
    }
    return bytes;
  } catch {
    return null;
  }
}

export type SignatureCheck = { ok: true } | { ok: false; reason: string };

/**
 * Checks index.json.sig (its text) against the exact bytes of
 * index.json, with the public key (the key of the application by
 * default).
 */
export async function verifyIndexSignature(
  indexBytes: Uint8Array<ArrayBuffer>,
  signatureText: string,
  publicKey: string = PROFILE_SIGNING_KEY,
): Promise<SignatureCheck> {
  const keyBytes = publicKey === "" ? null : fromBase64(publicKey);

  if (keyBytes?.length !== PUBLIC_KEY_SIZE) {
    return { ok: false, reason: "no public key in the application" };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(signatureText) as unknown;
  } catch {
    return { ok: false, reason: "invalid JSON" };
  }

  const file = IndexSignatureSchema.safeParse(parsed);
  const signature = file.success ? fromBase64(file.data.signature) : null;

  if (!signature || signature.length !== 64) {
    return { ok: false, reason: "invalid signature file" };
  }

  try {
    const key = await globalThis.crypto.subtle.importKey(
      "raw",
      keyBytes,
      { name: "Ed25519" },
      false,
      ["verify"],
    );

    if (
      await globalThis.crypto.subtle.verify(
        { name: "Ed25519" },
        key,
        signature,
        indexBytes,
      )
    ) {
      return { ok: true };
    }
  } catch {
    // A key that cannot be read accepts nothing
  }

  return { ok: false, reason: "signature not valid" };
}
