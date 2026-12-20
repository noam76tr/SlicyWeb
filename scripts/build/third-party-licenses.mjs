/**
 * SlicyWeb
 * Third-Party Licenses
 *
 * The open-source software shipped inside SlicyWeb (lot 157, Phase 16
 * subject 5, decision 165 Q13 A): the production dependencies of
 * package.json and the packages they need, read in node_modules/. For
 * each: name, version, licence (SPDX expression of its package.json) and
 * the full text of its licence file (LICENSE, LICENCE, COPYING, with or
 * without extension; for a package that declares MIT without a file, the
 * MIT text with the author of its package.json). Most open-source
 * licences (MIT, ISC, BSD, Apache, OFL) ask that their text be shipped
 * with the program. The fonts (Inter, Noto Sans Hebrew) are production
 * dependencies: they are in the list. Electron is a development
 * dependency of package.json but is shipped as the program itself: it is
 * added, without the packages it needs to install (SHIPPED_TOOLS).
 *
 * Used by vite.config.mts (thirdPartyLicenses plugin): at each npm run
 * build, the list is written to dist/renderer/licenses/third-party.json,
 * read by Help > About. A package without a licence file or with a
 * licence outside KNOWN_LICENSES stops the build
 * (tests/unit/build/ThirdPartyLicenses.test.ts checks the same).
 * The licences of Chromium and of the parts it uses are the file
 * LICENSES.chromium.html of the installation folder (several MB), opened
 * from Help > About.
 *
 * Based on:
 * - DECISIONS.md (ADR-046, subject 5)
 * - SECURITY_SPEC.md (Help Windows)
 */

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";

/** Licences accepted in the program (all allow a free closed program) */
export const KNOWN_LICENSES = [
  "MIT",
  "ISC",
  "BSD-2-Clause",
  "BSD-3-Clause",
  "Apache-2.0",
  "OFL-1.1",
  "0BSD",
  "Unlicense",
];

/** The MIT text, for a package that declares MIT without a licence file */
const MIT_TEXT = `Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`;

/** The author of a package ("Name <mail> (url)" or { name }), without mail and url */
function authorOf(pkg) {
  const author =
    typeof pkg.author === "string" ? pkg.author : (pkg.author?.name ?? "");

  return author.replace(/\s*[<(].*$/, "").trim();
}

/** Development dependencies shipped as the program itself */
export const SHIPPED_TOOLS = ["electron"];

const LICENSE_FILE = /^(licen[cs]e|copying)(\.(md|txt|markdown))?$/i;

function readJson(file) {
  return JSON.parse(readFileSync(file, "utf8"));
}

/** The folder of a package needed by the package in `from`, as Node finds it */
function findPackage(name, from, root) {
  let folder = from;

  for (;;) {
    const candidate = join(folder, "node_modules", name);

    if (existsSync(join(candidate, "package.json"))) {
      return candidate;
    }
    if (folder === root || dirname(folder) === folder) {
      return null;
    }
    folder = dirname(folder);
    // Inside node_modules: go up to the folder that holds node_modules
    while (folder.endsWith("node_modules") || folder.endsWith("@")) {
      folder = dirname(folder);
    }
    if (folder.startsWith(join(root, "node_modules", "@"))) {
      folder = dirname(folder);
    }
  }
}

/** "MIT", "(MIT OR Apache-2.0)", or the old form { type } */
function licenseOf(pkg) {
  const value = pkg.license ?? pkg.licenses;

  if (typeof value === "string") {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => item.type ?? item).join(" OR ");
  }
  if (value && typeof value === "object" && typeof value.type === "string") {
    return value.type;
  }
  return "";
}

/** Whether every licence of the expression (AND, OR) is known */
export function isKnownLicense(expression) {
  const parts = expression
    .replace(/[()]/g, " ")
    .split(/\s+(?:OR|AND)\s+|\s+/)
    .filter(Boolean);

  return (
    parts.length > 0 && parts.every((part) => KNOWN_LICENSES.includes(part))
  );
}

/**
 * The packages shipped, sorted by name, and the problems found (a package
 * without a licence file, or with an unknown licence). The site of the
 * online version ships no Electron (lot 174, decision 175 Q29 A): its
 * build gives an empty list of tools.
 */
export function collectThirdPartyLicenses(root, shippedTools = SHIPPED_TOOLS) {
  const manifest = readJson(join(root, "package.json"));
  const found = new Map();
  const problems = [];
  const queue = [
    ...Object.keys(manifest.dependencies ?? {}).map((name) => ({
      name,
      from: root,
      optional: false,
      alone: false,
    })),
    ...shippedTools.map((name) => ({
      name,
      from: root,
      optional: false,
      alone: true,
    })),
  ];

  while (queue.length > 0) {
    const { name, from, optional, alone } = queue.shift();
    const folder = findPackage(name, from, root);

    if (folder === null) {
      if (!optional) {
        problems.push(`${name}: not installed`);
      }
      continue;
    }

    const pkg = readJson(join(folder, "package.json"));
    const key = `${pkg.name}@${pkg.version}`;

    if (found.has(key)) {
      continue;
    }

    const license = licenseOf(pkg);
    const file = readdirSync(folder).find((entry) => LICENSE_FILE.test(entry));
    let text = file ? readFileSync(join(folder, file), "utf8").trim() : "";

    // MIT declared without a file: the MIT text with the author
    if (text === "" && license === "MIT" && authorOf(pkg) !== "") {
      text = `MIT License (no licence file in the package: the MIT text, with the author named in its package.json)\n\nCopyright (c) ${authorOf(pkg)}\n\n${MIT_TEXT}`;
    }

    if (!isKnownLicense(license)) {
      problems.push(`${key}: licence "${license}" not known`);
    }
    if (text === "") {
      problems.push(`${key}: no licence file`);
    }

    found.set(key, { name: pkg.name, version: pkg.version, license, text });

    if (alone) {
      continue;
    }

    for (const dependency of Object.keys(pkg.dependencies ?? {})) {
      queue.push({
        name: dependency,
        from: folder,
        optional: false,
        alone: false,
      });
    }
    for (const dependency of Object.keys(pkg.optionalDependencies ?? {})) {
      queue.push({
        name: dependency,
        from: folder,
        optional: true,
        alone: false,
      });
    }
  }

  const packages = [...found.values()].sort(
    (a, b) =>
      a.name.localeCompare(b.name) || a.version.localeCompare(b.version),
  );

  return { packages, problems };
}
