/**
 * SlicyWeb
 * Profile Index Generator
 *
 * Writes the index.json of a list of profiles of the SlicyWeb profile
 * repository noam76tr/slicyweb-profiles (DATA_SCHEMA.md, Profile
 * Repository Index Schema; ADR-032, D5; ADR-033, D7): the tag of the
 * release, then, for each profile file of the folder, its file name, the
 * id of its profile and the SHA-256 of the file as it is on the disk.
 *
 * Lists: printers (data/printers/index.json, type printer-index, root of
 * the repository), materials (data/materials/index.json, material-index,
 * folder materials/ of the repository), filaments
 * (data/filaments/index.json, filament-index, folder filaments/), mapping
 * files of the slicers (data/templates/index.json, template-index, folder
 * templates/; lot 148, ADR-046 Q11 A): one file
 * <family>_family/mapping.json per family, id <family>_family; filament
 * systems of the printers (data/filament-systems/index.json,
 * filament-system-index, folder filament-systems/; Phase 20, ADR-050):
 * one file per printer, id of the printer (data.printerId).
 *
 * Usage (any platform, including Windows PowerShell), with the tag of
 * the release to create on GitHub, then the list (printers when left
 * out):
 *   npm run profiles:index -- v1.0.0
 *   npm run profiles:index -- v1.1.0 materials
 *   npm run profiles:index -- v1.1.0 filaments
 *   npm run profiles:index -- v1.2.0 templates
 *   npm run profiles:index -- v1.5.0 filament-systems
 *
 * Then sign index.json (npm run profiles:sign, lot 148), send the profile
 * files, index.json and index.json.sig to slicyweb-profiles (in the
 * folder of the list), and create the release with the same tag,
 * written exactly as in index.json: a lowercase "v" (v1.1.0, never
 * V1.1.0); the files are read at this tag, and another spelling gives
 * HTTP 404. Send the files exactly as they are: a change after this
 * script (even an end of line) changes the SHA-256, and the application
 * refuses the update.
 *
 * Checks each file: valid JSON, type of the list ("printer", "material"
 * or "filament"), source "Official", id of the file = id of its profile =
 * file name without .json, 1 MB at most; a mapping file: family of its
 * folder, format a whole number;
 * 1 to 500 profiles, 20 MB at most in all; the tag is vX.Y.Z and never
 * older than the tag of the current index.json. Exit code 0
 * when index.json is written, 1 otherwise (nothing written).
 *
 * Based on:
 * - DATA_SCHEMA.md (Profile Repository Index Schema)
 * - DECISIONS.md (ADR-032, D5; ADR-033, D7)
 */

import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const INDEX_VERSION = "1.0.0";
const TAG = /^v(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})$/;
const MAX_FILE_SIZE = 1024 * 1024;
const MAX_DOWNLOAD_SIZE = 20 * 1024 * 1024;
const MAX_PROFILES = 500;

/** Order of two tags vX.Y.Z (as compareTags of ProfileRepositorySchema) */
function compareTags(a, b) {
  const left = TAG.exec(a)?.slice(1).map(Number);
  const right = TAG.exec(b)?.slice(1).map(Number);
  if (!left || !right) return (left ? 1 : 0) - (right ? 1 : 0);
  for (let part = 0; part < 3; part++) {
    if (left[part] !== right[part]) return left[part] - right[part];
  }
  return 0;
}
const FILE_NAME = /^[A-Za-z0-9_-]+\.json$/;
const TEMPLATE_ID = /^[a-z0-9]+_family$/;

/** Type of the profiles and of the index of each list */
const LISTS = {
  printers: { type: "printer", index: "printer-index" },
  materials: { type: "material", index: "material-index" },
  filaments: { type: "filament", index: "filament-index" },
  templates: { type: "mapping", index: "template-index" },
  "filament-systems": {
    type: "filament-system",
    index: "filament-system-index",
  },
};

const tag = process.argv[2];
const listName = process.argv[3] ?? "printers";
const list = LISTS[listName];

if (!tag || !TAG.test(tag)) {
  console.error(
    "Give the tag of the release, vX.Y.Z: npm run profiles:index -- v1.0.0",
  );
  process.exit(1);
}

if (!Object.hasOwn(LISTS, listName)) {
  console.error(
    `Unknown list ${listName}: printers, materials, filaments, templates or filament-systems (npm run profiles:index -- v1.1.0 materials).`,
  );
  process.exit(1);
}

const folder = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  "..",
  "data",
  listName,
);

// The applications keep the most recent list: a tag older than the
// current one would never be used
let previous = null;
try {
  previous = JSON.parse(readFileSync(join(folder, "index.json"), "utf8")).tag;
} catch {
  // No index.json yet
}
if (typeof previous === "string" && compareTags(tag, previous) < 0) {
  console.error(`The tag ${tag} is older than the current tag ${previous}.`);
  process.exit(1);
}

let errors = 0;
let total = 0;
const profiles = [];

// The mapping files: <family>_family/mapping.json; the profiles: the
// .json files of the folder
const files =
  listName === "templates"
    ? readdirSync(folder, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => `${entry.name}/mapping.json`)
        .filter((file) => existsSync(join(folder, file)))
        .sort()
    : readdirSync(folder, { withFileTypes: true })
        .filter(
          (entry) =>
            entry.isFile() &&
            entry.name.toLowerCase().endsWith(".json") &&
            entry.name.toLowerCase() !== "index.json",
        )
        .map((entry) => entry.name)
        .sort();

for (const file of files) {
  const bytes = readFileSync(join(folder, file));
  total += bytes.length;
  let profile;

  if (bytes.length > MAX_FILE_SIZE) {
    console.error(`${file}: more than 1 MB`);
    errors++;
    continue;
  }

  try {
    profile = JSON.parse(bytes.toString("utf8"));
  } catch (error) {
    console.error(`${file}: invalid JSON (${error.message})`);
    errors++;
    continue;
  }

  if (listName === "templates") {
    const id = file.slice(0, -"/mapping.json".length);

    if (!TEMPLATE_ID.test(id)) {
      console.error(`${file}: the folder must be <family>_family (letters and digits)`);
      errors++;
    } else if (`${profile?.family}_family` !== id) {
      console.error(`${file}: the family must be "${id.slice(0, -"_family".length)}"`);
      errors++;
    } else if (!Number.isInteger(profile.format) || profile.format < 1) {
      console.error(`${file}: "format" must be a whole number from 1`);
      errors++;
    } else {
      profiles.push({
        file,
        id,
        sha256: createHash("sha256").update(bytes).digest("hex"),
      });
    }
    continue;
  }

  const id = file.slice(0, -".json".length);

  if (!FILE_NAME.test(file)) {
    console.error(`${file}: only letters, digits, "_" and "-" in a file name`);
    errors++;
  } else if (profile?.type !== list.type || profile?.source !== "Official") {
    console.error(`${file}: not an Official ${list.type} profile`);
    errors++;
  } else if (
    profile.id !== id ||
    (listName === "filament-systems"
      ? profile.data?.printerId
      : profile.data?.id) !== id
  ) {
    console.error(`${file}: the id must be "${id}"`);
    errors++;
  } else {
    profiles.push({
      file,
      id,
      sha256: createHash("sha256").update(bytes).digest("hex"),
    });
  }
}

if (profiles.length === 0 || profiles.length > MAX_PROFILES) {
  console.error(`1 to ${MAX_PROFILES} profiles are needed in data/${listName}/`);
  errors++;
}

// index.json is about 150 bytes per profile
if (total + 1000 + profiles.length * 200 > MAX_DOWNLOAD_SIZE) {
  console.error("The profiles and index.json exceed 20 MB.");
  errors++;
}

if (errors > 0) {
  console.error(`index.json not written: ${errors} error(s).`);
  process.exit(1);
}

writeFileSync(
  join(folder, "index.json"),
  `${JSON.stringify({ type: list.index, version: INDEX_VERSION, tag, profiles }, null, 2)}\n`,
);

console.log(
  `data/${listName}/index.json written: tag ${tag}, ${profiles.length} profiles.`,
);
console.log(
  `Then sign it: npm run profiles:sign (index.json.sig must be sent with it).`,
);
console.log(
  `Release tag: ${tag}, written exactly so (lowercase "v"); a new tag must be newer than every tag already in slicyweb-profiles.`,
);
