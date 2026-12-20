/**
 * SlicyWeb
 * Online Version Site Tests
 *
 * What only the site has (lot 174, ADR-048, decision 175):
 * - the user licence accepted at the first visit (Q28 A): not accepted
 *   without the file, with a damaged file or with an older version of
 *   the text; accepted once written;
 * - Help > About names the browser and its version (Q29 A);
 * - the parts of the site that cannot be loaded (a new version online)
 *   are recognized (Q20 A).
 *
 * Based on:
 * - DECISIONS.md (ADR-048)
 * - TEST_PLAN.md (Online Version)
 */

import { afterEach, describe, expect, it } from "vitest";

import { LICENSE_TEXT_VERSION } from "../../../src/utils/LicenseText";
import { browserVersion } from "../../../src/utils/Platform";
import {
  LICENSE_ACCEPTED_FILE,
  acceptLicense,
  licenseAccepted,
} from "../../../src/web/LicenseGate";
import fs, { resetFileSystem } from "../../../src/web/platform/node-fs";
import { isMissingModule } from "../../../src/web/ReloadNotice";

afterEach(() => {
  resetFileSystem();
});

describe("user licence of the site", () => {
  it("is asked at the first visit, then kept", () => {
    expect(licenseAccepted()).toBe(false);

    acceptLicense(LICENSE_TEXT_VERSION, new Date("2026-12-20T10:00:00Z"));

    expect(licenseAccepted()).toBe(true);
    expect(
      JSON.parse(fs.readFileSync(LICENSE_ACCEPTED_FILE, "utf8") as string),
    ).toEqual({
      version: LICENSE_TEXT_VERSION,
      acceptedAt: "2026-12-20T10:00:00.000Z",
    });
  });

  it("is asked again when the licence changes", () => {
    acceptLicense(1);

    expect(licenseAccepted(1)).toBe(true);
    expect(licenseAccepted(2)).toBe(false);
  });

  it("is asked again when the file is damaged", () => {
    fs.mkdirSync("/userData", { recursive: true });
    for (const content of [
      "{",
      "{}",
      JSON.stringify({ version: "2", acceptedAt: "x" }),
      JSON.stringify({ version: 2, acceptedAt: "x", other: true }),
    ]) {
      fs.writeFileSync(LICENSE_ACCEPTED_FILE, content);
      expect(licenseAccepted()).toBe(false);
    }
  });
});

describe("browser of Help > About", () => {
  it("names the browser and its version", () => {
    expect(
      browserVersion(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36 Edg/140.0.3485.54",
      ),
    ).toBe("Edge 140.0.3485.54");
    expect(
      browserVersion(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36",
      ),
    ).toBe("Chrome 140.0.0.0");
    expect(
      browserVersion(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:143.0) Gecko/20100101 Firefox/143.0",
      ),
    ).toBe("Firefox 143.0");
    expect(
      browserVersion(
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Safari/605.1.15",
      ),
    ).toBe("Safari 18.6");
    expect(
      browserVersion(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Safari/537.36 OPR/123.0.0.0",
      ),
    ).toBe("Opera 123.0.0.0");
    expect(browserVersion("")).toBe("");
  });
});

describe("new version online", () => {
  it("recognizes a part of the site that cannot be loaded", () => {
    expect(
      isMissingModule(
        new TypeError(
          "Failed to fetch dynamically imported module: https://x/assets/a.js",
        ),
      ),
    ).toBe(true);
    expect(
      isMissingModule(new TypeError("Importing a module script failed.")),
    ).toBe(true);
    expect(
      isMissingModule(
        new TypeError("error loading dynamically imported module: x"),
      ),
    ).toBe(true);
    expect(isMissingModule(new Error("Project refused"))).toBe(false);
    expect(isMissingModule(undefined)).toBe(false);
  });
});
