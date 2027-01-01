/**
 * SlicyWeb
 * Profile Signing (shared by profiles-keygen.mjs and profiles-sign.mjs)
 *
 * Key of the signature of the index.json files of the SlicyWeb profile
 * repository noam76tr/slicyweb-profiles (lot 148; ADR-046, Q8 A, Q10 A;
 * Q9 A since decision 156: one key; KI-025):
 * - one Ed25519 key pair, made by npm run profiles:keygen;
 * - the public key goes into src/constants/ProfileSigningKey.ts (32
 *   bytes in base64), the only place the application reads it;
 * - the private key goes into a key file outside the project
 *   (SECURITY_SPEC.md, Profile Repository Signature), protected by a
 *   password typed at each signature (answer of Noam, 2026-12-07); a
 *   backup copy of the key file goes into the cloud or the password
 *   manager of Noam (DEVELOPER_MANUAL.md, Profile Signing Key):
 *   JSON, format 1; the private key (PKCS #8, DER) is encrypted with
 *   AES-256-GCM, with a key derived from the password by scrypt
 *   (N = 2^17, r = 8, p = 1, salt of 16 random bytes). A wrong password
 *   fails the check of AES-256-GCM: nothing is signed.
 *
 * Node.js only (node:crypto); works in Windows PowerShell. Never sends
 * a key anywhere.
 *
 * Based on:
 * - DECISIONS.md (ADR-046, Q8 to Q10)
 * - SECURITY_SPEC.md (Profile Repository Signature)
 * - DATA_SCHEMA.md (Profile Repository Index Signature Schema, Profile
 *   Signing Key File)
 * - DEVELOPER_MANUAL.md (Profile Signing Key)
 */

import {
  createCipheriv,
  createDecipheriv,
  createPrivateKey,
  createPublicKey,
  randomBytes,
  scryptSync,
  sign,
  verify,
} from "node:crypto";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/** Folder of the project (the folder of package.json) */
export const PROJECT_ROOT = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  "..",
);

/** The file of the public key of the application */
export const KEY_SOURCE = join(
  PROJECT_ROOT,
  "src",
  "constants",
  "ProfileSigningKey.ts",
);

/** Default folder of the key file: outside the project */
export const DEFAULT_KEY_FOLDER = join(homedir(), "slicyweb-keys");

/** Default key file */
export const DEFAULT_KEY_FILE = join(
  DEFAULT_KEY_FOLDER,
  "slicyweb-profiles.key",
);

/**
 * Folder prepared for slicyweb-profiles: its content is dragged as it is
 * to the root of the repository (outside the project)
 */
export const PUBLISH_FOLDER = join(homedir(), "slicyweb-publish");

/** Main branch of the repository, read to compare the index files */
const REPOSITORY =
  "https://raw.githubusercontent.com/noam76tr/slicyweb-profiles/main/";

/** The folders of the lists, in the project and in the repository */
export const LISTS = [
  { local: "data/printers", remote: "" },
  { local: "data/materials", remote: "materials/" },
  { local: "data/filaments", remote: "filaments/" },
  { local: "data/templates", remote: "templates/" },
  // Phase 20 (ADR-050): a folder of its own, never read by SlicyWeb 1.0
  // to 1.2
  { local: "data/filament-systems", remote: "filament-systems/" },
];

export const MIN_PASSWORD_LENGTH = 12;

const SCRYPT = { N: 2 ** 17, r: 8, p: 1 };
const SCRYPT_MAXMEM = 256 * 1024 * 1024;

const KEY_LINE = /export const PROFILE_SIGNING_KEY = "([A-Za-z0-9+/=]*)";/;

/** The public key written in the application ("" when not set) */
export function readPublicKey(text = readFileSync(KEY_SOURCE, "utf8")) {
  const line = KEY_LINE.exec(text);
  if (!line) {
    throw new Error(`${KEY_SOURCE}: the line of the key is missing.`);
  }
  return line[1];
}

/** Writes the public key in the file of the application */
export function writePublicKey(publicKey) {
  const text = readFileSync(KEY_SOURCE, "utf8");
  if (!KEY_LINE.test(text)) {
    throw new Error(`${KEY_SOURCE}: the line of the key is missing.`);
  }
  writeFileSync(
    KEY_SOURCE,
    text.replace(
      KEY_LINE,
      `export const PROFILE_SIGNING_KEY = "${publicKey}";`,
    ),
  );
}

/** The 32 bytes of an Ed25519 public key, in base64 */
export function rawPublicKey(key) {
  return Buffer.from(
    createPublicKey(key).export({ format: "jwk" }).x,
    "base64url",
  ).toString("base64");
}

/** Text of a key file: the private key encrypted with the password */
export function encryptPrivateKey(privateKey, password) {
  const salt = randomBytes(16);
  const iv = randomBytes(12);
  const secret = scryptSync(password.normalize("NFC"), salt, 32, {
    ...SCRYPT,
    maxmem: SCRYPT_MAXMEM,
  });
  const cipher = createCipheriv("aes-256-gcm", secret, iv);
  const der = privateKey.export({ format: "der", type: "pkcs8" });
  const data = Buffer.concat([cipher.update(der), cipher.final()]);

  return `${JSON.stringify(
    {
      format: 1,
      type: "slicyweb-profiles-signing-key",
      algorithm: "Ed25519",
      publicKey: rawPublicKey(privateKey),
      kdf: { name: "scrypt", ...SCRYPT, salt: salt.toString("base64") },
      cipher: {
        name: "aes-256-gcm",
        iv: iv.toString("base64"),
        tag: cipher.getAuthTag().toString("base64"),
      },
      privateKey: data.toString("base64"),
    },
    null,
    2,
  )}\n`;
}

/**
 * The private key of a key file; throws "Wrong password" when the
 * password does not open it
 */
export function decryptPrivateKey(text, password) {
  const file = JSON.parse(text);
  if (
    file?.format !== 1 ||
    file.type !== "slicyweb-profiles-signing-key" ||
    file.kdf?.name !== "scrypt" ||
    file.cipher?.name !== "aes-256-gcm"
  ) {
    throw new Error("This file is not a SlicyWeb signing key.");
  }

  const secret = scryptSync(
    password.normalize("NFC"),
    Buffer.from(file.kdf.salt, "base64"),
    32,
    { N: file.kdf.N, r: file.kdf.r, p: file.kdf.p, maxmem: SCRYPT_MAXMEM },
  );
  const decipher = createDecipheriv(
    "aes-256-gcm",
    secret,
    Buffer.from(file.cipher.iv, "base64"),
  );
  decipher.setAuthTag(Buffer.from(file.cipher.tag, "base64"));

  let der;
  try {
    der = Buffer.concat([
      decipher.update(Buffer.from(file.privateKey, "base64")),
      decipher.final(),
    ]);
  } catch {
    throw new Error("Wrong password.");
  }

  return createPrivateKey({ key: der, format: "der", type: "pkcs8" });
}

/** The files of a list: index.json, then the files it names */
function listFiles(local) {
  const index = JSON.parse(
    readFileSync(join(PROJECT_ROOT, local, "index.json"), "utf8"),
  );
  return { tag: index.tag, files: index.profiles.map(({ file }) => file) };
}

/** index.json of main, or null when it cannot be read */
async function publishedIndex(remote) {
  try {
    const response = await fetch(`${REPOSITORY}${remote}index.json`, {
      signal: AbortSignal.timeout(15_000),
    });
    return response.ok ? Buffer.from(await response.arrayBuffer()) : null;
  } catch {
    return undefined;
  }
}

/**
 * Signs the five index.json of the project (index.json.sig next to each)
 * and prepares PUBLISH_FOLDER: every index.json.sig, and for a list whose
 * index.json differs from main (or cannot be compared), index.json and
 * its files (and its SOURCES.md, lot 189), at their place in the repository. Returns the tags of the
 * releases to create. Writes nothing when one index cannot be signed.
 */
export async function signAndPrepare(privateKey) {
  const publicKey = createPublicKey(privateKey);
  const signatures = [];

  for (const list of LISTS) {
    const indexFile = join(PROJECT_ROOT, list.local, "index.json");
    if (!existsSync(indexFile)) {
      throw new Error(`Missing: ${list.local}/index.json. Nothing signed.`);
    }
    const bytes = readFileSync(indexFile);
    const signature = sign(null, bytes, privateKey);
    if (!verify(null, bytes, publicKey, signature)) {
      throw new Error(
        `${list.local}/index.json: the signature does not check. Nothing signed.`,
      );
    }
    signatures.push({
      list,
      bytes,
      text: `${JSON.stringify(
        {
          format: 1,
          algorithm: "Ed25519",
          signature: signature.toString("base64"),
        },
        null,
        2,
      )}\n`,
    });
  }

  rmSync(PUBLISH_FOLDER, { recursive: true, force: true });
  const target = join(PUBLISH_FOLDER, "slicyweb-profiles");
  const tags = new Set();
  const copied = [];
  let offline = false;

  for (const { list, bytes, text } of signatures) {
    writeFileSync(join(PROJECT_ROOT, list.local, "index.json.sig"), text);

    const folder = join(target, list.remote);
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, "index.json.sig"), text);

    const published = await publishedIndex(list.remote);
    if (published === undefined) offline = true;
    if (published && published.equals(bytes)) continue;

    // A new or changed list: index.json and its files, then a release
    const { tag, files } = listFiles(list.local);
    copyFileSync(
      join(PROJECT_ROOT, list.local, "index.json"),
      join(folder, "index.json"),
    );
    for (const file of files) {
      mkdirSync(dirname(join(folder, file)), { recursive: true });
      copyFileSync(join(PROJECT_ROOT, list.local, file), join(folder, file));
    }
    // The sources of the list go with it (lot 189)
    if (existsSync(join(PROJECT_ROOT, list.local, "SOURCES.md"))) {
      copyFileSync(
        join(PROJECT_ROOT, list.local, "SOURCES.md"),
        join(folder, "SOURCES.md"),
      );
    }
    tags.add(tag);
    // Lot 191 (remark of Noam, decision 203): each list copied is shown,
    // with its number of files, so that a missing folder is seen at once
    copied.push({
      folder: join(target, list.remote),
      count: readdirSync(join(target, list.remote), { recursive: true }).filter((name) =>
        statSync(join(target, list.remote, name)).isFile(),
      ).length,
    });
  }

  return { folder: target, tags: [...tags], offline, copied };
}

/** Lines typed when the input is not a terminal (tests, pipes) */
let pipedLines = null;

async function readPipedLine() {
  if (pipedLines === null) {
    let text = "";
    for await (const chunk of process.stdin) text += chunk;
    pipedLines = text.split(/\r?\n/);
  }
  return pipedLines.shift() ?? "";
}

/**
 * Asks a password; what is typed is not shown (a "*" per character in a
 * terminal, PowerShell included)
 */
export function askPassword(question) {
  process.stdout.write(question);

  if (!process.stdin.isTTY) {
    return readPipedLine().then((line) => {
      process.stdout.write("\n");
      return line;
    });
  }

  return new Promise((resolvePassword) => {
    let password = "";
    const stdin = process.stdin;
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");

    const onData = (chunk) => {
      for (const char of chunk) {
        if (char === "\r" || char === "\n") {
          stdin.setRawMode(false);
          stdin.pause();
          stdin.off("data", onData);
          process.stdout.write("\n");
          resolvePassword(password);
          return;
        }
        if (char === "\u0003") {
          stdin.setRawMode(false);
          process.stdout.write("\n");
          process.exit(1);
        }
        if (char === "\b" || char === "\u007f") {
          if (password.length > 0) {
            password = [...password].slice(0, -1).join("");
            process.stdout.write("\b \b");
          }
          continue;
        }
        if (char >= " ") {
          password += char;
          process.stdout.write("*");
        }
      }
    };

    stdin.on("data", onData);
  });
}

/** What to do after a signature, in short sentences */
export function printNextSteps({ folder, tags, offline, copied = [] }) {
  console.log(
    "Signed: data/printers, data/materials, data/filaments, data/templates, data/filament-systems (index.json.sig).",
  );
  console.log(`Ready to publish: ${folder}`);
  for (const list of copied) {
    console.log(`  Written: ${list.folder} (${list.count} files)`);
  }
  console.log(
    "  If a window of this folder was open, close it and open the folder again: it was emptied and filled again.",
  );
  console.log(
    "  Drag everything inside this folder to the root of slicyweb-profiles on GitHub.",
  );
  if (tags.length > 0) {
    console.log(
      `  Then create the release ${tags.join(", ")} (written exactly so) on main.`,
    );
  }
  if (offline) {
    console.log(
      "  GitHub was not reached: every list was added to the folder; sending an unchanged file changes nothing.",
    );
  }
}
