/**
 * SlicyWeb
 * Application Update Check Tests
 *
 * The search for a new version of SlicyWeb (Phase 16, subject 4, lot 154,
 * ADR-046; decision 160 of Noam, Q5, Q6, Q8 A):
 * - the versions are read and ordered as in Semantic Versioning (a
 *   release candidate is older than its release);
 * - latest.json of slicyweb-releases on raw.githubusercontent.com (lot
 *   154 v5, Q5 B, decision 163) gives: a new version, the latest version,
 *   no version published (404), an answer refused (too big, not JSON,
 *   another format, page of another site);
 * - the limit of the server (403 with X-RateLimit-Remaining 0, 429):
 *   limited, with the minutes to wait; another HTTP status: serverError
 *   with the status; no answer (network, time out): unreachable (lot 154
 *   v5);
 * - a version with a pre-release part is never proposed (Q6 A).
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
  LATEST_VERSION_URL,
  UPDATE_MAX_ANSWER_BYTES,
} from "../../../src/constants/UpdateConstants";
import {
  checkForUpdate,
  compareVersions,
  parseVersion,
  rateLimitMinutes,
} from "../../../src/repositories/AppUpdateCheck";

const PAGE =
  "https://github.com/noam76tr/slicyweb-releases/releases/tag/v1.0.1";

function release(
  fields: Record<string, unknown> = {},
): Record<string, unknown> {
  return {
    format: 1,
    version: "1.0.1",
    url: PAGE,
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
  it("reads latest.json of slicyweb-releases, without redirect", async () => {
    const calls: Call[] = [];

    await checkForUpdate("1.0.0", { fetch: fakeFetch(json(release()), calls) });

    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe(
      "https://raw.githubusercontent.com/noam76tr/slicyweb-releases/main/latest.json",
    );
    expect(calls[0].url).toBe(LATEST_VERSION_URL);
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

  it("never proposes a pre-release (Q6 A), ignores other fields", async () => {
    for (const fields of [
      { version: "1.1.0-rc.1" },
      { version: "v1.1.0-rc.1" },
    ]) {
      await expect(
        checkForUpdate("1.0.0", { fetch: fakeFetch(json(release(fields))) }),
      ).resolves.toEqual({ status: "upToDate", current: "1.0.0" });
    }

    await expect(
      checkForUpdate("1.0.0", {
        fetch: fakeFetch(json(release({ notes: "later", date: "2027-01-01" }))),
      }),
    ).resolves.toMatchObject({ status: "available", version: "1.0.1" });
  });

  it("says no version published when latest.json is missing (Q8 A)", async () => {
    await expect(
      checkForUpdate("1.0.0-rc.1", {
        fetch: fakeFetch(() => new Response("404: Not Found", { status: 404 })),
      }),
    ).resolves.toEqual({ status: "notPublished", current: "1.0.0-rc.1" });
  });

  it("says the connection failed only when there is no answer", async () => {
    await expect(
      checkForUpdate("1.0.0", {
        fetch: fakeFetch(() => {
          throw new TypeError("fetch failed");
        }),
      }),
    ).resolves.toEqual({ status: "unreachable", current: "1.0.0" });
  });

  it("gives the status of an error of the server (the connection works)", async () => {
    for (const code of [403, 500, 503, 301]) {
      await expect(
        checkForUpdate("1.0.0", {
          fetch: fakeFetch(() => new Response("error", { status: code })),
        }),
      ).resolves.toEqual({ status: "serverError", current: "1.0.0", code });
    }
  });

  it("says the limit of the server is reached, with the minutes to wait", async () => {
    const now = Date.parse("2026-12-11T09:00:00.000Z");
    const limited = (status: number, headers: Record<string, string>) => () =>
      new Response(JSON.stringify({ message: "API rate limit exceeded" }), {
        status,
        headers: { "content-type": "application/json", ...headers },
      });

    // As the answer of the API of GitHub to Noam (2026-12-11): 0 left
    await expect(
      checkForUpdate("1.0.0", {
        now: () => now,
        fetch: fakeFetch(
          limited(403, {
            "x-ratelimit-limit": "60",
            "x-ratelimit-remaining": "0",
            "x-ratelimit-reset": String(now / 1000 + 37 * 60 + 5),
          }),
        ),
      }),
    ).resolves.toEqual({ status: "limited", current: "1.0.0", minutes: 38 });

    await expect(
      checkForUpdate("1.0.0", {
        fetch: fakeFetch(limited(429, { "retry-after": "90" })),
      }),
    ).resolves.toEqual({ status: "limited", current: "1.0.0", minutes: 2 });
  });

  it("reads the wait of the limit, one hour when it is not given", () => {
    const now = Date.parse("2026-12-11T09:00:00.000Z");
    const answer = (status: number, headers: Record<string, string> = {}) =>
      new Response("{}", { status, headers });

    expect(rateLimitMinutes(answer(429), now)).toBe(60);
    expect(rateLimitMinutes(answer(403, { "retry-after": "5" }), now)).toBe(1);
    // A reset already passed: 1 minute; far away: 24 hours at most
    expect(
      rateLimitMinutes(
        answer(403, {
          "x-ratelimit-remaining": "0",
          "x-ratelimit-reset": String(now / 1000 - 30),
        }),
        now,
      ),
    ).toBe(1);
    expect(
      rateLimitMinutes(answer(429, { "retry-after": "999999" }), now),
    ).toBe(1440);
    // Not the limit: a 403 with requests left, another status
    expect(
      rateLimitMinutes(answer(403, { "x-ratelimit-remaining": "12" }), now),
    ).toBeNull();
    expect(rateLimitMinutes(answer(403), now)).toBeNull();
    expect(rateLimitMinutes(answer(500), now)).toBeNull();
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

  it("refuses an answer too big, not JSON, or not latest.json", async () => {
    const refused: (() => Response)[] = [
      () => new Response("{", { status: 200 }),
      () => new Response("x".repeat(UPDATE_MAX_ANSWER_BYTES + 1)),
      json({ version: "1.0.1" }),
      json(release({ version: "latest" })),
      json(release({ format: 2 })),
      json(release({ url: undefined })),
      // The page must be a release page of slicyweb-releases
      json(release({ url: "https://example.com/SlicyWeb-Setup.exe" })),
      json(
        release({
          url: "https://github.com/noam76tr/slicyweb-releases/releases/tag/v1?x=<script>",
        }),
      ),
      json(
        release({
          url: "https://github.com/noam76tr/slicyweb-releases.evil.com/x",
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
