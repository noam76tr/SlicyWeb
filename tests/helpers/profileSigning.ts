/**
 * SlicyWeb
 * Profile Signing (tests)
 *
 * A key made for the tests (lot 148, ADR-046 Q8 to Q10): the key of the
 * application (PROFILE_SIGNING_KEY) is the key of Noam, whose private key
 * is never in the project. withSignatures() serves
 * index.json.sig next to every index.json of a fake repository, signed
 * with the key of the tests, unless the files already have one.
 *
 * Based on:
 * - DATA_SCHEMA.md (Profile Repository Index Signature Schema)
 * - SECURITY_SPEC.md (Profile Repository Signature)
 */

import { generateKeyPairSync, sign, type KeyObject } from "node:crypto";

function keyPair(): { privateKey: KeyObject; key: string } {
  const { privateKey, publicKey } = generateKeyPairSync("ed25519");
  const jwk = publicKey.export({ format: "jwk" });

  return {
    privateKey,
    key: Buffer.from(jwk.x ?? "", "base64url").toString("base64"),
  };
}

export const TEST_KEY = keyPair();

/** Options of a RepositorySync that checks with the key of the tests */
export const SIGNED = { publicKey: TEST_KEY.key } as const;

/** Text of index.json.sig for the exact text of an index.json */
export function signatureOf(
  indexText: string,
  privateKey: KeyObject = TEST_KEY.privateKey,
): string {
  const signature = sign(null, Buffer.from(indexText, "utf8"), privateKey);

  return `${JSON.stringify(
    {
      format: 1,
      algorithm: "Ed25519",
      signature: signature.toString("base64"),
    },
    null,
    2,
  )}\n`;
}

/**
 * The file of a fake repository at a path: an index.json.sig missing
 * from the files is the signature of its index.json (key of the tests)
 */
export function withSignatures(
  files: Map<string, string>,
  path: string,
): string | undefined {
  const content = files.get(path);
  if (content !== undefined || !path.endsWith("index.json.sig")) {
    return content;
  }

  const index = files.get(path.slice(0, -".sig".length));
  return index === undefined ? undefined : signatureOf(index);
}
