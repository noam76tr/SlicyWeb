/**
 * SlicyWeb
 * Profile Index Signature
 *
 * Signs the index.json of each list of the profile repository (lot 148;
 * ADR-046, Q8 A, Q10 A; KI-025): data/printers/, data/materials/,
 * data/filaments/, data/templates/ and data/filament-systems/ (Phase 20,
 * ADR-050) of the project, the copies of the folders of
 * noam76tr/slicyweb-profiles (root, materials/, filaments/, templates/,
 * filament-systems/). Writes index.json.sig next to each index.json (DATA_SCHEMA.md,
 * Profile Repository Index Signature Schema), then prepares the folder
 * to drag to slicyweb-profiles (C:\Users\<name>\slicyweb-publish): every
 * index.json.sig, and the lists whose index.json differs from main, with
 * the release to create.
 *
 * Usage (Windows PowerShell), from the project folder:
 *   npm run profiles:sign
 *   npm run profiles:sign -- D:\copy\slicyweb-profiles.key
 *
 * Without a file, the key of C:\Users\<name>\slicyweb-keys. Asks the
 * password of the key (nothing is shown while typing). Refuses a key that
 * is not the key of the application (src/constants/ProfileSigningKey.ts).
 * Exit code 0 when every index.json is signed, 1 otherwise.
 *
 * Based on:
 * - DECISIONS.md (ADR-046, Q8 to Q10)
 * - SECURITY_SPEC.md (Profile Repository Signature)
 * - DEVELOPER_MANUAL.md (Profile Signing Key)
 */

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

import {
  DEFAULT_KEY_FILE,
  askPassword,
  decryptPrivateKey,
  printNextSteps,
  rawPublicKey,
  readPublicKey,
  signAndPrepare,
} from "./profile-signing.mjs";

function fail(message) {
  console.error(message);
  process.exit(1);
}

const keyFile = resolve(process.argv[2] ?? DEFAULT_KEY_FILE);

if (!existsSync(keyFile)) {
  fail(`No key file: ${keyFile}`);
}

let keyText;
let publicKey;
try {
  keyText = readFileSync(keyFile, "utf8");
  publicKey = readPublicKey();
} catch (error) {
  fail(error.message);
}

const password = await askPassword(`Password of ${keyFile}: `);

let privateKey;
try {
  privateKey = decryptPrivateKey(keyText, password);
} catch (error) {
  fail(`${error.message} Nothing signed.`);
}

if (rawPublicKey(privateKey) !== publicKey) {
  fail(
    "This key is not the key of the application (src/constants/ProfileSigningKey.ts): SlicyWeb would refuse its signatures. Nothing signed.",
  );
}

try {
  printNextSteps(await signAndPrepare(privateKey));
} catch (error) {
  fail(error.message);
}
