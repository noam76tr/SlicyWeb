/**
 * SlicyWeb
 * Windows Installer Tests
 *
 * The command of the .wyproj files written by the installer (lot 154 v5,
 * check 1 of Noam, 2026-12-11): electron-builder 26.18 writes
 * C:\...\SlicyWeb.exe "%1" without quotes, and a double-click fails when
 * the folder has a space (C:\Users\My pc\...). assets/installer/
 * installer.nsh writes it again, "C:\...\SlicyWeb.exe" "%1":
 * - electron-builder.json includes it, for the ProgID of its .wyproj
 *   association;
 * - electron-builder runs it after its own association (a new version of
 *   electron-builder that changes this order fails here);
 * - the check of the built installer (scripts/build/check-installer.mjs,
 *   run by npm run dist) refuses the command without quotes and accepts
 *   it with quotes; it reads a small installer made by the test;
 * - the licence page (lot 157, decision 165 Q1 and Q2 A): the licence
 *   files of the three languages in the folder of the installer
 *   resources, the check box "I accept" (MUI_LICENSEPAGE_CHECKBOX), and
 *   the check of the built installer that finds their texts.
 *
 * Based on:
 * - DECISIONS.md (ADR-046, subject 4)
 * - DEVELOPER_MANUAL.md (Windows Installer)
 * - TEST_PLAN.md
 */

import fs from "node:fs";
import path from "node:path";
import { deflateRawSync } from "node:zlib";

import { describe, expect, it } from "vitest";

import {
  LICENSE_CHECKBOX_TEXT,
  LICENSE_FILES,
  PROG_ID,
  installerProblems,
  installerStrings,
  licenseTitles,
} from "../../../scripts/build/check-installer.mjs";

const ROOT = path.resolve(__dirname, "../../..");

const config = JSON.parse(
  fs.readFileSync(path.join(ROOT, "electron-builder.json"), "utf8"),
) as {
  nsis: { include?: string; license?: string };
  directories: { buildResources: string };
  fileAssociations: { ext: string; name: string }[];
};

/** A variable of NSIS in a text of the installer: code 3 and its number */
const APP_EXE = "\u0003\u80b8";

/** A small NSIS installer: first header, then the texts, compressed */
function installer(strings: string[]): Buffer {
  const texts = Buffer.from(`${strings.join("\u0000")}\u0000`, "utf16le");
  const header = deflateRawSync(texts);
  const first = Buffer.alloc(28);

  first.writeUInt32LE(0, 0);
  first.writeUInt32LE(0xdeadbeef, 4);
  first.write("NullsoftInst", 8, "latin1");
  first.writeUInt32LE(texts.length, 20);
  const size = Buffer.alloc(4);
  size.writeUInt32LE((header.length | 0x80000000) >>> 0, 0);

  return Buffer.concat([Buffer.alloc(64), first, size, header]);
}

const KEYS = [
  `Software\\Classes\\${PROG_ID}\\DefaultIcon`,
  `Software\\Classes\\${PROG_ID}\\shell\\open\\command`,
  `${APP_EXE},0`,
];

describe("Installer: command of the .wyproj files", () => {
  it("includes the additions of SlicyWeb for the ProgID of .wyproj", () => {
    const include = config.nsis.include ?? "";
    const script = fs.readFileSync(path.join(ROOT, include), "utf8");

    expect(include).toBe("assets/installer/installer.nsh");
    expect(config.fileAssociations).toEqual([
      expect.objectContaining({ ext: "wyproj", name: PROG_ID }),
    ]);
    expect(script).toMatch(/!macro customInstall\b/);
    expect(script).toContain(
      `WriteRegStr SHELL_CONTEXT "Software\\Classes\\${PROG_ID}\\shell\\open\\command" "" '"$appExe" "%1"'`,
    );
  });

  it("is run by electron-builder after its own association", () => {
    const section = fs.readFileSync(
      path.join(
        ROOT,
        "node_modules/app-builder-lib/templates/nsis/installSection.nsh",
      ),
      "utf8",
    );
    const own = section.indexOf("!insertmacro registerFileAssociations");
    const ours = section.indexOf("!insertmacro customInstall");

    expect(own).toBeGreaterThan(0);
    expect(ours).toBeGreaterThan(own);
  });

  it("refuses an installer whose command has no quotes", () => {
    const strings = installerStrings(installer([...KEYS, `${APP_EXE} "%1"`]));

    expect(strings).toContain('$var "%1"');
    expect(installerProblems(strings)).toEqual([
      'the command of the .wyproj files is not "<folder>\\SlicyWeb.exe" "%1" (program without quotes)',
    ]);
  });

  it("accepts the command with quotes, after the one of electron-builder", () => {
    const strings = installerStrings(
      installer([...KEYS, `${APP_EXE} "%1"`, `"${APP_EXE}" "%1"`]),
    );

    expect(installerProblems(strings)).toEqual([]);
  });

  it("says when the file is not an installer, or not associated", () => {
    expect(() => installerStrings(Buffer.from("MZ not NSIS"))).toThrow(
      /not an NSIS installer/,
    );
    expect(installerProblems(installerStrings(installer(["x"])))).toHaveLength(
      4,
    );
  });
});

describe("Installer: licence page (lot 157)", () => {
  it("takes the licence files of the three languages, with a check box", () => {
    const folder = path.join(ROOT, config.directories.buildResources);
    const script = fs.readFileSync(
      path.join(ROOT, config.nsis.include ?? ""),
      "utf8",
    );

    expect(config.directories.buildResources).toBe("assets/installer");
    // No single licence file: the files per language are used
    expect(config.nsis.license).toBeUndefined();
    expect(
      fs.readdirSync(folder).filter((file) => /^(license|eula)/i.test(file)),
    ).toEqual(LICENSE_FILES);
    // Before the macros: the define applies to the licence page
    expect(script).toMatch(/^!define MUI_LICENSEPAGE_CHECKBOX$/m);
    expect(script.indexOf("!define MUI_LICENSEPAGE_CHECKBOX")).toBeLessThan(
      script.indexOf("!macro customInstall"),
    );
  });

  it("finds the licences and the check box in the built installer", () => {
    const titles = licenseTitles(ROOT);
    const good = [
      ...KEYS,
      `"${APP_EXE}" "%1"`,
      ...titles.map((title) => `\u0011${title}\r\n\r\nText`),
      `If you accept the terms of the agreement, ${LICENSE_CHECKBOX_TEXT}. You must accept`,
    ];

    expect(titles).toEqual([
      "SLICYWEB END-USER LICENCE",
      "LICENCE D'UTILISATION DE SLICYWEB",
      "רישיון שימוש למשתמש קצה ב-SlicyWeb",
    ]);
    expect(
      installerProblems(installerStrings(installer(good)), titles),
    ).toEqual([]);
    expect(
      installerProblems(installerStrings(installer(good.slice(0, -1))), titles),
    ).toEqual([
      "the licence page has no check box (MUI_LICENSEPAGE_CHECKBOX of installer.nsh)",
    ]);
    expect(
      installerProblems(
        installerStrings(installer([...KEYS, `"${APP_EXE}" "%1"`])),
        titles,
      ),
    ).toHaveLength(4);
  });
});
