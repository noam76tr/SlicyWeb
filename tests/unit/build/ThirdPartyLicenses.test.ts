/**
 * SlicyWeb
 * Third-Party Licenses Tests
 *
 * The open-source components shipped (lot 157, decision 165 of Noam,
 * Q13 A): every production dependency, the packages they need, the fonts
 * and Electron are in the list, each with a known licence and its full
 * text; a package with an unknown licence or without text is a problem
 * (npm run build stops). The list of the site has no Electron (lot 174,
 * decision 175 Q29 A).
 *
 * Based on:
 * - DECISIONS.md (ADR-046, subject 5)
 * - TEST_PLAN.md
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import {
  collectThirdPartyLicenses,
  isKnownLicense,
} from "../../../scripts/build/third-party-licenses.mjs";

const ROOT = path.resolve(__dirname, "../../..");

let temp: string | null = null;

afterEach(() => {
  if (temp) {
    fs.rmSync(temp, { recursive: true, force: true });
    temp = null;
  }
});

/** A small project with packages in node_modules */
function project(
  packages: Record<string, { pkg: Record<string, unknown>; license?: string }>,
  dependencies: string[],
): string {
  temp = fs.mkdtempSync(path.join(os.tmpdir(), "slicyweb-licenses-"));
  fs.writeFileSync(
    path.join(temp, "package.json"),
    JSON.stringify({
      dependencies: Object.fromEntries(dependencies.map((name) => [name, "*"])),
    }),
  );

  for (const [name, { pkg, license }] of Object.entries(packages)) {
    const folder = path.join(temp, "node_modules", name);

    fs.mkdirSync(folder, { recursive: true });
    fs.writeFileSync(path.join(folder, "package.json"), JSON.stringify(pkg));
    if (license !== undefined) {
      fs.writeFileSync(path.join(folder, "LICENSE"), license);
    }
  }

  return temp;
}

describe("Third-party licences", () => {
  it("lists the packages of SlicyWeb, all with a known licence and a text", () => {
    const manifest = JSON.parse(
      fs.readFileSync(path.join(ROOT, "package.json"), "utf8"),
    ) as { dependencies: Record<string, string> };
    const { packages, problems } = collectThirdPartyLicenses(ROOT);
    const names = packages.map((item) => item.name);

    expect(problems).toEqual([]);
    for (const name of Object.keys(manifest.dependencies)) {
      expect(names).toContain(name);
    }
    expect(names).toContain("electron");
    expect(names).toContain("@fontsource-variable/inter");
    expect(names).toContain("@fontsource-variable/noto-sans-hebrew");
    for (const item of packages) {
      expect(isKnownLicense(item.license)).toBe(true);
      expect(item.text.length).toBeGreaterThan(100);
    }
  });

  // Lot 174 (decision 175 Q29 A): the site ships no Electron
  it("lists no Electron for the site", () => {
    const { packages, problems } = collectThirdPartyLicenses(ROOT, []);
    const names = packages.map((item) => item.name);

    expect(problems).toEqual([]);
    expect(names).not.toContain("electron");
    expect(names).toContain("react");
  });

  it("knows SPDX expressions of known licences only", () => {
    expect(isKnownLicense("MIT")).toBe(true);
    expect(isKnownLicense("(MIT OR Apache-2.0)")).toBe(true);
    expect(isKnownLicense("MIT AND ISC")).toBe(true);
    expect(isKnownLicense("GPL-3.0")).toBe(false);
    expect(isKnownLicense("MIT OR GPL-3.0")).toBe(false);
    expect(isKnownLicense("")).toBe(false);
  });

  it("reports an unknown licence and a package without text", () => {
    const root = project(
      {
        a: {
          pkg: {
            name: "a",
            version: "1.0.0",
            license: "GPL-3.0",
            dependencies: { b: "*" },
          },
          license: "GPL text",
        },
        b: { pkg: { name: "b", version: "2.0.0", license: "ISC" } },
        electron: {
          pkg: {
            name: "electron",
            version: "45.0.0",
            license: "MIT",
            dependencies: { d: "*" },
          },
          license: "MIT text of Electron",
        },
        c: {
          pkg: {
            name: "c",
            version: "3.0.0",
            license: "MIT",
            author: "Ann <a@b.c>",
          },
        },
      },
      ["a", "c"],
    );

    const { packages, problems } = collectThirdPartyLicenses(root);

    // Electron alone, without the packages it needs to install (d)
    expect(packages.map((item) => item.name)).toEqual([
      "a",
      "b",
      "c",
      "electron",
    ]);
    expect(problems).toEqual([
      'a@1.0.0: licence "GPL-3.0" not known',
      "b@2.0.0: no licence file",
    ]);
    // MIT without a file: the MIT text with the author, without the e-mail
    const c = packages.find((item) => item.name === "c")!;
    expect(c.text).toContain("Copyright (c) Ann\n");
    expect(c.text).toContain("Permission is hereby granted");
  });
});
