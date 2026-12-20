/**
 * SlicyWeb
 * Help Files Tests
 *
 * The texts of the Help menu and of the installer (Phase 16, subject 5,
 * lot 157, ADR-046; decision 165 of Noam, Q1 to Q3, Q7, Q9, Q10 A):
 * - the manual has the same 11 sections, in the same order, in English,
 *   French and Hebrew (Q7, Q9 A; lot 174: SlicyWeb online and Privacy,
 *   decision 175 Q8 A); each link goes to a section;
 * - the release notes have the same versions in the three languages, the
 *   newest first, and the known limits of 1.0 (Q10 A);
 * - the user licence exists in the three languages, says that the English
 *   text prevails, gives the page of slicyweb-releases as contact and no
 *   e-mail address (Q1 to Q3 A); its files start with a byte order mark
 *   (electron-builder writes one into the file otherwise); lot 174
 *   (decision 175 Q27 A): one text for Windows and the site, its number
 *   is LICENSE_TEXT_VERSION;
 * - no help file holds HTML.
 *
 * Based on:
 * - DATA_SCHEMA.md (Help File)
 * - TEST_PLAN.md
 */

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import {
  compareVersions,
  parseVersion,
} from "../../../src/repositories/AppUpdateCheck";
import { parseHelpMarkdown } from "../../../src/utils/HelpMarkdown";
import {
  LICENSE_TEXT_VERSION,
  licenseText,
} from "../../../src/utils/LicenseText";

const ROOT = path.resolve(__dirname, "../../..");

const LANGUAGES = ["en", "fr", "he"] as const;

const SECTIONS = [
  "install",
  "printer",
  "import",
  "analysis",
  "export",
  "project",
  "profiles",
  "shortcuts",
  "online",
  "privacy",
  "faq",
];

function helpFile(language: string, name: string): string {
  return fs.readFileSync(
    path.join(ROOT, "public", "help", language, name),
    "utf8",
  );
}

function licenseFile(file: string): Buffer {
  return fs.readFileSync(path.join(ROOT, "assets", "installer", file));
}

const LICENSE_FILES = {
  en: "license_en_US.txt",
  fr: "license_fr_FR.txt",
  he: "license_he_IL.txt",
};

describe("Help files", () => {
  it.each(LANGUAGES)(
    "manual (%s): the 11 sections, links to sections",
    (language) => {
      const text = helpFile(language, "manual.md");
      const document = parseHelpMarkdown(text);
      const ids = document.sections.map((section) => section.id);

      expect(document.title).not.toBe("");
      expect(ids).toEqual(SECTIONS);
      expect(text).not.toMatch(/<[a-z/!]/i);

      for (const match of text.matchAll(/\]\(([^)]*)\)/g)) {
        expect(match[1].startsWith("#")).toBe(true);
        expect(ids).toContain(match[1].slice(1));
      }
    },
  );

  it.each(LANGUAGES)(
    "release notes (%s): newest first, 1.0 and its limits",
    (language) => {
      const text = helpFile(language, "release-notes.md");
      const document = parseHelpMarkdown(text);
      const versions = document.sections.map((section) =>
        parseVersion(section.title.replace(/^SlicyWeb\s+/, "")),
      );

      expect(text).not.toMatch(/<[a-z/!]/i);
      expect(versions.length).toBeGreaterThan(0);
      expect(versions.every((version) => version !== null)).toBe(true);
      for (let i = 1; i < versions.length; i++) {
        expect(compareVersions(versions[i - 1]!, versions[i]!)).toBeGreaterThan(
          0,
        );
      }
      expect(document.sections.at(-1)?.id).toBe("v1.0.0");
      // What 1.0 does, and the known limits (two headings, a list)
      const blocks = document.sections.at(-1)!.blocks;
      expect(blocks.filter((block) => block.type === "heading")).toHaveLength(
        2,
      );
      expect(blocks.some((block) => block.type === "list")).toBe(true);
    },
  );

  it("release notes: the same versions in the three languages", () => {
    const ids = LANGUAGES.map((language) =>
      parseHelpMarkdown(helpFile(language, "release-notes.md")).sections.map(
        (section) => section.id,
      ),
    );

    expect(ids[1]).toEqual(ids[0]);
    expect(ids[2]).toEqual(ids[0]);
  });

  // Lot 162 (decision 169): the version built is the newest section of the
  // notes; a pre-release (1.0.0-rc.2) points to the section of its version
  it("release notes: the version of package.json is the newest section", () => {
    const { version } = JSON.parse(
      fs.readFileSync(path.join(ROOT, "package.json"), "utf8"),
    ) as { version: string };
    const release = version.split("-")[0];

    for (const language of LANGUAGES) {
      const sections = parseHelpMarkdown(
        helpFile(language, "release-notes.md"),
      ).sections;

      expect(sections[0]?.id).toBe(`v${release}`);
    }
  });
});

describe("User licence", () => {
  it.each(LANGUAGES)(
    "licence (%s): byte order mark, English prevails, contact",
    (language) => {
      const bytes = licenseFile(LICENSE_FILES[language]);
      const text = bytes.toString("utf8");

      expect([...bytes.subarray(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
      expect(text).toContain("https://github.com/noam76tr/slicyweb-releases");
      expect(text).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.]+/);
      expect(text).toContain("LICENSE.md");
      expect(text).toContain("Electron");
      // 12 articles
      expect(text).toMatch(/^12\. /m);
    },
  );

  it("each text says that the English text prevails", () => {
    expect(licenseFile(LICENSE_FILES.en).toString("utf8")).toContain(
      "the English text prevails",
    );
    expect(licenseFile(LICENSE_FILES.fr).toString("utf8")).toContain(
      "le texte anglais prévaut",
    );
    expect(licenseFile(LICENSE_FILES.he).toString("utf8")).toContain(
      "הנוסח האנגלי גובר",
    );
  });

  // Lot 174 (decision 175 Q27 A): one licence for Windows and the site
  it("the three texts: the same version, the site named", () => {
    expect(licenseText("en")).toContain(
      `Text version: ${LICENSE_TEXT_VERSION} `,
    );
    expect(licenseText("fr")).toContain(
      `Version du texte : ${LICENSE_TEXT_VERSION} `,
    );
    expect(licenseText("he")).toContain(`גרסת הטקסט: ${LICENSE_TEXT_VERSION} `);
    expect(licenseText("en")).toContain("SlicyWeb online");
    expect(licenseText("fr")).toContain("SlicyWeb en ligne");
    expect(licenseText("he")).toContain("SlicyWeb באינטרנט");
    // Without byte order mark, lines "\n" (the page of the site)
    expect(licenseText("en").charCodeAt(0)).not.toBe(0xfeff);
    expect(licenseText("fr")).not.toContain("\r");
  });
});
