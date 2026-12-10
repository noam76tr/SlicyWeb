/**
 * SlicyWeb
 * Profile Signature Tests
 *
 * Signature of the index.json files of the profile repository (lot 148;
 * ADR-046, Q8 A, Q10 A; Q9 A since decision 156: one key; KI-025):
 * - a signature made with the key is accepted; another key, a changed
 *   index.json or a damaged index.json.sig is refused;
 * - without a public key, nothing is accepted;
 * - a download whose index.json.sig is missing (HTTP 404), not valid or
 *   made with another key is refused (SYNC_004, never notPublished), and
 *   no profile is read;
 * - the file of the public key keeps the line that
 *   npm run profiles:keygen replaces.
 *
 * Based on:
 * - DATA_SCHEMA.md (Profile Repository Index Signature Schema)
 * - SECURITY_SPEC.md (Profile Repository Signature)
 * - ERROR_CODES_SPEC.md (SYNC_004)
 * - TEST_PLAN.md
 */

import { generateKeyPairSync } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { PROFILE_SIGNING_KEY } from "../../../src/constants/ProfileSigningKey";
import { PrinterRepositorySync } from "../../../src/repositories/PrinterRepositorySync";
import { PROFILE_REPOSITORY_URL } from "../../../src/repositories/ProfileRepositorySync";
import { verifyIndexSignature } from "../../../src/repositories/ProfileSignature";
import {
  SIGNED,
  TEST_KEY,
  signatureOf,
  withSignatures,
} from "../../helpers/profileSigning";

/**
 * The key of the application as a string: once profiles:keygen has
 * written it, TypeScript knows its exact text and refuses a comparison
 * with "" (TS2367; lot 151)
 */
const APPLICATION_KEY: string = PROFILE_SIGNING_KEY;

const INDEX = fs.readFileSync(
  path.resolve(__dirname, "../../../data/printers/index.json"),
  "utf8",
);

const bytes = (text: string) => new Uint8Array(Buffer.from(text, "utf8"));

/** Fake repository: index.json on main, its signature, one profile */
function repository(signature?: string | null) {
  const index = JSON.parse(INDEX) as {
    tag: string;
    profiles: { file: string }[];
  };
  const files = new Map<string, string>([["main/index.json", INDEX]]);
  if (typeof signature === "string")
    files.set("main/index.json.sig", signature);
  for (const { file } of index.profiles) {
    files.set(
      `${index.tag}/${file}`,
      fs.readFileSync(
        path.resolve(__dirname, "../../../data/printers", file),
        "utf8",
      ),
    );
  }

  const urls: string[] = [];
  const fetch = (input: RequestInfo | URL) => {
    const url = String(input);
    urls.push(url);
    const name = url.slice(PROFILE_REPOSITORY_URL.length);
    const content =
      signature === undefined ? withSignatures(files, name) : files.get(name);
    return Promise.resolve(
      content === undefined
        ? new Response("Not Found", { status: 404 })
        : new Response(content, { status: 200 }),
    );
  };

  return { fetch, urls };
}

describe("Signature of index.json", () => {
  it("accepts the key", async () => {
    expect(
      await verifyIndexSignature(
        bytes(INDEX),
        signatureOf(INDEX),
        TEST_KEY.key,
      ),
    ).toEqual({ ok: true });
  });

  it("refuses another key, a changed index and a damaged file", async () => {
    const other = generateKeyPairSync("ed25519").privateKey;

    expect(
      await verifyIndexSignature(
        bytes(INDEX),
        signatureOf(INDEX, other),
        TEST_KEY.key,
      ),
    ).toEqual({ ok: false, reason: "signature not valid" });
    expect(
      await verifyIndexSignature(
        bytes(`${INDEX} `),
        signatureOf(INDEX),
        TEST_KEY.key,
      ),
    ).toEqual({ ok: false, reason: "signature not valid" });
    expect(await verifyIndexSignature(bytes(INDEX), "{", TEST_KEY.key)).toEqual(
      { ok: false, reason: "invalid JSON" },
    );

    const file = JSON.parse(signatureOf(INDEX)) as Record<string, unknown>;
    for (const changed of [
      { ...file, algorithm: "RSA" },
      { ...file, format: 2 },
      { ...file, signature: "AAAA" },
      { ...file, extra: true },
    ]) {
      expect(
        await verifyIndexSignature(
          bytes(INDEX),
          JSON.stringify(changed),
          TEST_KEY.key,
        ),
      ).toEqual({ ok: false, reason: "invalid signature file" });
    }
  });

  it("accepts nothing without a public key", async () => {
    for (const key of ["", "not base64!", "AAAA"]) {
      expect(
        await verifyIndexSignature(bytes(INDEX), signatureOf(INDEX), key),
      ).toEqual({ ok: false, reason: "no public key in the application" });
    }
  });

  it("keeps the line of the key written by profiles:keygen", () => {
    const text = fs.readFileSync(
      path.resolve(__dirname, "../../../src/constants/ProfileSigningKey.ts"),
      "utf8",
    );

    expect(text).toContain(
      `export const PROFILE_SIGNING_KEY = "${PROFILE_SIGNING_KEY}";`,
    );
    expect(
      APPLICATION_KEY === "" || /^[A-Za-z0-9+/]{43}=$/.test(APPLICATION_KEY),
    ).toBe(true);
  });
});

describe("Download with the signature", () => {
  it("reads index.json.sig on main before any profile", async () => {
    const { fetch, urls } = repository();
    const result = await new PrinterRepositorySync({
      ...SIGNED,
      fetch,
    }).download();

    expect(result.ok).toBe(true);
    expect(urls.slice(0, 2)).toEqual([
      `${PROFILE_REPOSITORY_URL}main/index.json`,
      `${PROFILE_REPOSITORY_URL}main/index.json.sig`,
    ]);
  });

  it("refuses a missing signature (SYNC_004, not notPublished)", async () => {
    const { fetch, urls } = repository(null);

    expect(
      await new PrinterRepositorySync({ ...SIGNED, fetch }).download(),
    ).toEqual({
      ok: false,
      code: "SYNC_004",
      reason: "index.json.sig: missing",
    });
    expect(urls).toHaveLength(2);
  });

  it("refuses a signature of another key, without reading a profile", async () => {
    const other = generateKeyPairSync("ed25519").privateKey;
    const { fetch, urls } = repository(signatureOf(INDEX, other));

    expect(
      await new PrinterRepositorySync({ ...SIGNED, fetch }).download(),
    ).toEqual({
      ok: false,
      code: "SYNC_004",
      reason: "index.json.sig: signature not valid",
    });
    expect(urls).toHaveLength(2);
  });

  it("refuses the signature of the tests with the key of the application", async () => {
    const { fetch } = repository(signatureOf(INDEX));
    const result = await new PrinterRepositorySync({ fetch }).download();

    // The key of Noam never accepts the key of the tests
    expect(result).toMatchObject({ ok: false, code: "SYNC_004" });
    if (APPLICATION_KEY === "") {
      expect(result).toMatchObject({
        reason: "index.json.sig: no public key in the application",
      });
    }
  });
});
