/**
 * SlicyWeb
 * Headers Of The Online Version Tests
 *
 * The file _headers of the site (lot 177, decision 183 Q36 A): every page
 * and file, the policy given with frame-ancestors 'none', no frame, no
 * guessed type, no referrer, no camera, microphone or position; a policy
 * on several lines is refused.
 *
 * Based on:
 * - SECURITY_SPEC.md (Online Version Security)
 * - TEST_PLAN.md
 */

import { describe, expect, it } from "vitest";

import {
  HEADERS_FILE,
  buildWebHeaders,
} from "../../../scripts/build/web-headers.mjs";

describe("_headers of the site", () => {
  it("gives the headers of every file of the site", () => {
    const text = buildWebHeaders("default-src 'none'; script-src 'self'");

    expect(HEADERS_FILE).toBe("_headers");
    expect(text.split("\n")).toEqual([
      "/*",
      "  Content-Security-Policy: default-src 'none'; script-src 'self'; frame-ancestors 'none'",
      "  X-Frame-Options: DENY",
      "  X-Content-Type-Options: nosniff",
      "  Referrer-Policy: no-referrer",
      "  Permissions-Policy: camera=(), microphone=(), geolocation=()",
      "",
    ]);
  });

  it("refuses a policy on several lines", () => {
    expect(() => buildWebHeaders("default-src 'none'\n/evil")).toThrow(
      /one line/,
    );
  });
});
