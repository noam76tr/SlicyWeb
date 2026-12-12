/**
 * SlicyWeb
 * Installer Check
 *
 * Reads the Windows installer built by npm run dist
 * (release/SlicyWeb-Setup-<version>.exe) and checks the command written
 * for the .wyproj files (lot 154 v5, check 1 of Noam): the program must
 * be in quotes, "<folder>\SlicyWeb.exe" "%1", or a folder with a space
 * (C:\Users\My pc\...) breaks the double-click. electron-builder 26.18
 * writes it without quotes; assets/installer/installer.nsh writes it
 * again with quotes. Also checks the icon of the .wyproj files
 * (DefaultIcon: "<folder>\SlicyWeb.exe,0", the form that Windows reads,
 * spaces allowed).
 *
 * Lot 157 (decision 165 of Noam, Q1 and Q2 A): also checks the licence
 * page, the texts of assets/installer/license_en_US.txt, license_fr_FR.txt
 * and license_he_IL.txt (found by their first line), and the check box
 * "I accept the terms of the License Agreement" (MUI_LICENSEPAGE_CHECKBOX
 * of installer.nsh: Next stays disabled until it is checked).
 *
 * The NSIS installer keeps its instructions and their texts in a header
 * compressed with Deflate, after the signature "NullsoftInst"; the texts
 * are UTF-16, a variable ($appExe) is a code 3 and its number. Nothing is
 * run, nothing is written.
 *
 * Usage (any platform, including Windows PowerShell):
 *   npm run check:installer
 *   node scripts/build/check-installer.mjs <installer.exe>
 * npm run dist runs it after the build.
 *
 * Exit code 0 when the installer is right, 1 otherwise.
 *
 * Based on:
 * - DECISIONS.md (ADR-046, subject 4)
 * - DEVELOPER_MANUAL.md (Windows Installer)
 */

import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { inflateRawSync } from "node:zlib";

const SIGNATURE = Buffer.from([
  0xef,
  0xbe,
  0xad,
  0xde,
  ...Buffer.from("NullsoftInst", "latin1"),
]);

/** The ProgID of the .wyproj files (electron-builder.json, fileAssociations) */
export const PROG_ID = "SlicyWeb.Project";

/** The licence files of the installer, one per language (lot 157) */
export const LICENSE_FILES = [
  "license_en_US.txt",
  "license_fr_FR.txt",
  "license_he_IL.txt",
];

/** Text of the licence page with a check box (English text of NSIS) */
export const LICENSE_CHECKBOX_TEXT = "click the check box below";

/** The first line of each licence file of assets/installer/ */
export function licenseTitles(root) {
  return LICENSE_FILES.map((file) =>
    readFileSync(join(root, "assets", "installer", file), "utf8")
      .replace(/^\uFEFF/, "")
      .split(/\r?\n/)[0]
      .trim(),
  );
}

/**
 * The texts of an NSIS installer (Unicode). A variable is written "$var",
 * a shell folder "$shell", a language text "$lang".
 */
export function installerStrings(installer) {
  const at = installer.indexOf(SIGNATURE);

  if (at < 4) {
    throw new Error("not an NSIS installer (no signature NullsoftInst)");
  }

  // First header: flags, signature (16 bytes), header length, total length
  const start = at - 4 + 28;
  const size = installer.readUInt32LE(start);
  const compressed = (size & 0x80000000) !== 0;
  const data = installer.subarray(start + 4, start + 4 + (size & 0x7fffffff));
  const header = compressed ? inflateRawSync(data) : data;
  const text = header.toString("utf16le");

  return text
    .split("\u0000")
    .map((value) =>
      value
        .replace(/\u0001[\s\S]/g, "$lang")
        .replace(/\u0002[\s\S]/g, "$shell")
        .replace(/\u0003[\s\S]/g, "$var")
        .replace(/\u0004([\s\S])/g, "$1"),
    )
    .filter((value) => value !== "");
}

/**
 * The problems of the installer; none when it is right. titles: the first
 * line of each licence (licenseTitles).
 */
export function installerProblems(strings, titles = []) {
  const problems = [];

  for (const title of titles) {
    if (!strings.some((value) => value.includes(title))) {
      problems.push(`no licence page with the text "${title}"`);
    }
  }
  if (
    titles.length > 0 &&
    !strings.some((value) => value.includes(LICENSE_CHECKBOX_TEXT))
  ) {
    problems.push(
      "the licence page has no check box (MUI_LICENSEPAGE_CHECKBOX of installer.nsh)",
    );
  }

  if (
    !strings.includes(`Software\\Classes\\${PROG_ID}\\shell\\open\\command`)
  ) {
    problems.push(`no command for ${PROG_ID} (.wyproj not associated)`);
  }
  if (!strings.includes('"$var" "%1"')) {
    problems.push(
      'the command of the .wyproj files is not "<folder>\\SlicyWeb.exe" "%1" (program without quotes)',
    );
  }
  if (!strings.includes(`Software\\Classes\\${PROG_ID}\\DefaultIcon`)) {
    problems.push(`no icon for ${PROG_ID}`);
  }
  if (!strings.includes("$var,0")) {
    problems.push(
      'the icon of the .wyproj files is not "<folder>\\SlicyWeb.exe,0"',
    );
  }

  return problems;
}

function main() {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
  const { version } = JSON.parse(
    readFileSync(join(root, "package.json"), "utf8"),
  );
  const file = process.argv[2]
    ? resolve(process.argv[2])
    : join(root, "release", `SlicyWeb-Setup-${version}.exe`);

  let problems;

  try {
    problems = installerProblems(
      installerStrings(readFileSync(file)),
      licenseTitles(root),
    );
  } catch (error) {
    problems = [`cannot read ${file}: ${error.message}`];
  }

  if (problems.length > 0) {
    console.error(`Installer check failed: ${file}`);
    for (const problem of problems) {
      console.error(`- ${problem}`);
    }
    process.exit(1);
  }

  console.log(
    `Installer check passed: ${file}\n- .wyproj command: "<folder>\\SlicyWeb.exe" "%1"\n- .wyproj icon: <folder>\\SlicyWeb.exe,0\n- licence page: English, French, Hebrew, with the check box "I accept"`,
  );
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  main();
}
