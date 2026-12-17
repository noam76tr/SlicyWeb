/**
 * SlicyWeb
 * Profile Signing Key Generator
 *
 * Makes the Ed25519 key pair of the signature of the profile repository
 * (lot 148; ADR-046, Q8 A, Q10 A; Q9 A since decision 156: one key),
 * then signs at once with it (same work as npm run profiles:sign).
 *
 * Usage (Windows PowerShell), from the project folder:
 *   npm run profiles:keygen
 *   npm run profiles:keygen -- --replace   (only after a lost key)
 *
 * Asks a password twice (12 characters at least; nothing is shown while
 * typing), then:
 * - writes the private key, encrypted with the password, in
 *   C:\Users\<name>\slicyweb-keys\slicyweb-profiles.key (never over an
 *   existing file; the password goes into a password manager, a backup
 *   copy of this file into the cloud or a USB key, and npm run
 *   profiles:sign checks the password at once: DEVELOPER_MANUAL.md,
 *   Profile Signing Key, decision 173);
 * - writes the public key in src/constants/ProfileSigningKey.ts (to send
 *   to GitHub with the code);
 * - signs the four index.json of data/ and prepares the folder to drag
 *   to slicyweb-profiles (C:\Users\<name>\slicyweb-publish).
 * --replace: replaces a public key already written in the application.
 * Exit code 0 when everything is written, 1 otherwise.
 *
 * Based on:
 * - DECISIONS.md (ADR-046, Q8 to Q10)
 * - SECURITY_SPEC.md (Profile Repository Signature)
 * - DEVELOPER_MANUAL.md (Profile Signing Key)
 */

import { generateKeyPairSync } from "node:crypto";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";

import {
  DEFAULT_KEY_FILE,
  DEFAULT_KEY_FOLDER,
  MIN_PASSWORD_LENGTH,
  askPassword,
  encryptPrivateKey,
  printNextSteps,
  rawPublicKey,
  readPublicKey,
  signAndPrepare,
  writePublicKey,
} from "./profile-signing.mjs";

function fail(message) {
  console.error(message);
  process.exit(1);
}

const replace = process.argv.slice(2).includes("--replace");

if (existsSync(DEFAULT_KEY_FILE)) {
  fail(`A key file already exists, it is not replaced: ${DEFAULT_KEY_FILE}`);
}

let current;
try {
  current = readPublicKey();
} catch (error) {
  fail(error.message);
}
if (current !== "" && !replace) {
  fail(
    "The application already has a public key. Sign with npm run profiles:sign. Add --replace only after a lost or stolen key.",
  );
}

const password = await askPassword(
  `Choose the password of the key (${MIN_PASSWORD_LENGTH} characters at least): `,
);
if ([...password].length < MIN_PASSWORD_LENGTH) {
  fail(
    `Too short: ${MIN_PASSWORD_LENGTH} characters at least. Nothing written.`,
  );
}
if ((await askPassword("Type it again: ")) !== password) {
  fail("The two passwords differ. Nothing written.");
}

const { privateKey } = generateKeyPairSync("ed25519");

try {
  mkdirSync(DEFAULT_KEY_FOLDER, { recursive: true });
  writeFileSync(DEFAULT_KEY_FILE, encryptPrivateKey(privateKey, password), {
    flag: "wx",
  });
  writePublicKey(rawPublicKey(privateKey));
} catch (error) {
  fail(`The key was not written (${error.message}).`);
}

console.log(`Private key: ${DEFAULT_KEY_FILE}`);
console.log(
  "  Put a copy of this file in your cloud or on a USB key, apart from the password (decision 173).",
);
console.log(
  "Public key written in src/constants/ProfileSigningKey.ts (send it to GitHub with the code).",
);

try {
  printNextSteps(await signAndPrepare(privateKey));
} catch (error) {
  fail(error.message);
}

// Lot 167 (decision 173): the password noted is checked before anything
// is published
console.log(
  "Now check the password noted in your password manager: npm run profiles:sign (paste it).",
);
