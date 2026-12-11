/**
 * SlicyWeb
 * Application Update Check Tests
 *
 * The search for a new version of SlicyWeb (Phase 16, subject 4, lot 154,
 * ADR-046; decision 160 of Noam, Q5, Q6, Q8 A):
 * - the versions are read and ordered as in Semantic Versioning (a
 *   release candidate is older than its release);
 * - the answer of the GitHub API (releases/latest of slicyweb-releases)
 *   gives: a new version, the latest version, no version published (404),
 *   a failure (network, other HTTP status), an answer refused (too big,
 *   not JSON, page of another site);
 * - a draft, a pre-release, or a tag with a pre-release part is never
 *   proposed (Q6 A).
 *
 * fetch is replaced by a fake one: nothing goes to the network.
 *
 * Based on:
 * - SECURITY_SPEC.md (Application Update Check)
 * - DATA_SCHEMA.md (Latest Release Schema, Update Check Result)
 * - TEST_PLAN.md
 */

import { describe, expect, it } from "vitest";

import {
  LATEST_RELEASE_URL,
  UPDATE_MAX_ANSWER_BYTES,
} from "../../../src/constants/UpdateConstants";
import {
  checkForUpdate,
  compareVersions,
  parseVersion,
} from "../../../src/repositories/AppUpdateCheck";

const PAGE =
  "https://github.com/noam76tr/slicyweb-releases/releases/tag/v1.0.1";

function release(
  fields: Record<string, unknown> = {},
): Record<string, unknown> {
  return {
    tag_name: "v1.0.1",
    html_url: PAGE,
    draft: false,
    prerelease: false,
    name: "SlicyWeb 1.0.1",
    assets: [],
    ...fields,
  };
}

interface Call {
  url: string;
  init: RequestInit | undefined;
}

function fakeFetch(
  answer: () => Response | Promise<Response>,
  calls: Call[] = [],
): typeof fetch {
  return (async (input: RequestInfo | URL, init?: RequestInit) => {
    calls.push({ url: String(input), init });
    return answer();
  }) as typeof fetch;
}

function json(body: unknown, status = 200): () => Response {
  return () =>
    new Response(JSON.stringify(body), {
      status,
      headers: { "content-type": "application/json" },
    });
}

function compare(a: string, b: string): number {
  const x = parseVersion(a);
  const y = parseVersion(b);

  if (!x || !y) {
    throw new Error("version not read");
  }

  return Math.sign(compareVersions(x, y));
}

describe("App update check: versions", () => {
  it("reads X.Y.Z with an optional v and pre-release", () => {
    expect(parseVersion("1.0.0")).toEqual({
      major: 1,
      minor: 0,
      patch: 0,
      pre: [],
    });
    expect(parseVersion("v2.10.3-rc.1")).toEqual({
      major: 2,
      minor: 10,
      patch: 3,
      pre: ["rc", "1"],
    });
    expect(parseVersion("1.0")).toBeNull();
    expect(parseVersion("01.0.0")).toBeNull();
    expect(parseVersion("1.0.0-")).toBeNull();
    expect(parseVersion("1.0.0 ; rm")).toBeNull();
    expect(parseVersion("1.0.0+build")).toBeNull();
  });

  it("orders the versions, a release candidate before its release", () => {
    expect(compare("1.0.0", "1.0.0")).toBe(0);
    expect(compare("1.0.1", "1.0.0")).toBe(1);
    expect(compare("1.1.0", "1.0.9")).toBe(1);
    expect(compare("2.0.0", "1.99.99")).toBe(1);
    expect(compare("1.0.0-rc.1", "1.0.0")).toBe(-1);
    expect(compare("1.0.0-rc.2", "1.0.0-rc.1")).toBe(1);
    expect(compare("1.0.0-rc.10", "1.0.0-rc.9")).toBe(1);
    expect(compare("1.0.0-alpha", "1.0.0-alpha.1")).toBe(-1);
    expect(compare("1.0.0-1", "1.0.0-alpha")).toBe(-1);
    expect(compare("1.0.0-beta", "1.0.0-alpha")).toBe(1);
  });
});

describe("App update check: answers", () => {
  it("asks the API of slicyweb-releases, without redirect", async () => {
    const calls: Call[] = [];

    await checkForUpdate("1.0.0", { fetch: fakeFetch(json(release()), calls) });

    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe(
      "https://api.github.com/repos/noam76tr/slicyweb-releases/releases/latest",
    );
    expect(calls[0].url).toBe(LATEST_RELEASE_URL);
    expect(calls[0].init?.redirect).toBe("error");
  });

  it("gives a newer version and its page", async () => {
    await expect(
      checkForUpdate("1.0.0-rc.1", { fetch: fakeFetch(json(release())) }),
    ).resolves.toEqual({
      status: "available",
      current: "1.0.0-rc.1",
      version: "1.0.1",
      url: PAGE,
    });
  });

  it("gives the latest version when it is not newer", async () => {
    for (const current of ["1.0.1", "1.2.0"]) {
      await expect(
        checkForUpdate(current, { fetch: fakeFetch(json(release())) }),
      ).resolves.toEqual({ status: "upToDate", current });
    }
  });

  it("never proposes a draft or a pre-release (Q6 A)", async () => {
    for (const fields of [
      { draft: true },
      { prerelease: true },
      { tag_name: "v1.1.0-rc.1" },
    ]) {
      await expect(
        checkForUpdate("1.0.0", { fetch: fakeFetch(json(release(fields))) }),
      ).resolves.toEqual({ status: "upToDate", current: "1.0.0" });
    }
  });

  it("says no version published when the API answers 404 (Q8 A)", async () => {
    await expect(
      checkForUpdate("1.0.0-rc.1", {
        fetch: fakeFetch(json({ message: "Not Found" }, 404)),
      }),
    ).resolves.toEqual({ status: "notPublished", current: "1.0.0-rc.1" });
  });

  it("says the search failed on a network error or another status", async () => {
    const failures: (() => Response)[] = [
      () => {
        throw new TypeError("fetch failed");
      },
      json({ message: "API rate limit exceeded" }, 403),
      json({}, 500),
    ];

    for (const answer of failures) {
      await expect(
        checkForUpdate("1.0.0", { fetch: fakeFetch(answer) }),
      ).resolves.toEqual({ status: "unreachable", current: "1.0.0" });
    }
  });

  it("gives up after the time limit", async () => {
    const never = ((_input: RequestInfo | URL, init?: RequestInit) =>
      new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () =>
          reject(new DOMException("aborted", "AbortError")),
        );
      })) as typeof fetch;

    await expect(
      checkForUpdate("1.0.0", { fetch: never, timeoutMs: 20 }),
    ).resolves.toEqual({ status: "unreachable", current: "1.0.0" });
  });

  it("refuses an answer too big, not JSON, or not a release", async () => {
    const refused: (() => Response)[] = [
      () => new Response("{", { status: 200 }),
      () => new Response("x".repeat(UPDATE_MAX_ANSWER_BYTES + 1)),
      json({ tag_name: "v1.0.1" }),
      json(release({ tag_name: "latest" })),
      json(release({ draft: "no" })),
      // The page must be a release page of slicyweb-releases
      json(release({ html_url: "https://example.com/SlicyWeb-Setup.exe" })),
      json(
        release({
          html_url:
            "https://github.com/noam76tr/slicyweb-releases/releases/tag/v1?x=<script>",
        }),
      ),
      json(
        release({
          html_url: "https://github.com/noam76tr/slicyweb-releases.evil.com/x",
        }),
      ),
    ];

    for (const answer of refused) {
      await expect(
        checkForUpdate("1.0.0", { fetch: fakeFetch(answer) }),
      ).resolves.toEqual({ status: "refused", current: "1.0.0" });
    }
  });
});
