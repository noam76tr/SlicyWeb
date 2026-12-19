/**
 * SlicyWeb
 * Online Version Start Tests
 *
 * What the site checks and does before the window of SlicyWeb (lot 171,
 * ADR-048, decision 175):
 * - app-data.json holds the files of data/ that the Windows installer
 *   ships (no SOURCES.md, no signature), and the page refuses a file of
 *   another format or a name outside /app/data/;
 * - the browser check: a device without mouse (Q2 A), a browser without
 *   a part needed (Q10 A), or a browser that has them all;
 * - the language of the pages before the window (Q10 A);
 * - one tab at a time (Q18 A): the second tab waits, "Use here" stops the
 *   first one after it wrote what is pending.
 *
 * Based on:
 * - DECISIONS.md (ADR-048)
 * - TEST_PLAN.md (Online Version)
 */

import { webcrypto } from "node:crypto";

import { describe, expect, it } from "vitest";

import { buildAppData } from "../../../scripts/build/web-app-data.mjs";
import { readAppData } from "../../../src/web/AppData";
import { checkBrowser, type BrowserParts } from "../../../src/web/BrowserCheck";
import { SingleTab, type TabParts } from "../../../src/web/SingleTab";
import { browserLanguage } from "../../../src/web/StartupPage";

describe("app-data.json", () => {
  it("holds the shipped files of data/ only, sorted", () => {
    const files = (
      JSON.parse(buildAppData("data")) as {
        format: number;
        files: Record<string, string>;
      }
    ).files;
    const names = Object.keys(files);

    expect(names).toEqual([...names].sort());
    expect(names).toContain("printers/index.json");
    expect(names).toContain("templates/cura_family/mapping.json");
    expect(names.some((name) => name.endsWith("SOURCES.md"))).toBe(false);
    expect(names.some((name) => name.endsWith(".sig"))).toBe(false);
    expect(names.some((name) => name.startsWith("cache/"))).toBe(false);
    expect(readAppData(buildAppData("data"))[0][0]).toMatch(/^\/app\/data\//);
  });

  it("is refused with another format or a name outside /app/data/", () => {
    expect(() => readAppData(JSON.stringify({ format: 2, files: {} }))).toThrow(
      /format/,
    );
    expect(() =>
      readAppData(JSON.stringify({ format: 1, files: { "../x.json": "{}" } })),
    ).toThrow(/invalid file/);
    expect(() =>
      readAppData(JSON.stringify({ format: 1, files: { "/x.json": "{}" } })),
    ).toThrow(/invalid file/);
    expect(() =>
      readAppData(JSON.stringify({ format: 1, files: { "a/x.json": 3 } })),
    ).toThrow(/invalid file/);
  });
});

describe("browser check", () => {
  const complete: BrowserParts = {
    matchMedia: () => ({ matches: true }),
    isSecureContext: true,
    indexedDB: {},
    locks: {},
    structuredClone: () => undefined,
    Worker: function Worker() {},
    subtle: webcrypto.subtle as SubtleCrypto,
    webgl2: () => true,
  };

  it("accepts a browser that has every part", async () => {
    expect(await checkBrowser(complete)).toEqual({ ok: true });
  });

  it("asks for a computer without mouse or trackpad", async () => {
    expect(
      await checkBrowser({
        ...complete,
        matchMedia: () => ({ matches: false }),
      }),
    ).toMatchObject({ ok: false, reason: "device" });
  });

  it("names every part missing", async () => {
    expect(
      await checkBrowser({
        ...complete,
        isSecureContext: false,
        webgl2: () => false,
        indexedDB: undefined,
        locks: undefined,
        subtle: undefined,
      }),
    ).toEqual({
      ok: false,
      reason: "browser",
      missing: [
        "secure context (HTTPS)",
        "WebGL 2",
        "IndexedDB",
        "Web Locks",
        "Ed25519 (Web Crypto)",
      ],
    });
  });

  it("refuses a Web Crypto without Ed25519", async () => {
    const subtle = {
      importKey: () => Promise.reject(new Error("NotSupportedError")),
    } as unknown as SubtleCrypto;

    expect(await checkBrowser({ ...complete, subtle })).toMatchObject({
      ok: false,
      missing: ["Ed25519 (Web Crypto)"],
    });
  });
});

describe("language of the pages before the window", () => {
  it("takes the first language of the browser that SlicyWeb has", () => {
    expect(browserLanguage(["fr-FR", "en"])).toBe("fr");
    expect(browserLanguage(["de-DE", "he-IL"])).toBe("he");
    expect(browserLanguage(["en-GB", "fr"])).toBe("en");
    expect(browserLanguage(["de", "es"])).toBe("en");
    expect(browserLanguage([])).toBe("en");
  });
});

/** Web Locks and BroadcastChannel of one site, shared by the tabs */
function browserOfOneSite(): {
  tab: (name: string) => TabParts & { reloaded: number };
} {
  let holder: string | null = null;
  const waiting: { name: string; grant: () => void }[] = [];
  const channels = new Set<{
    onmessage: ((event: MessageEvent) => void) | null;
  }>();

  const tab = (name: string) => {
    const parts = {
      reloaded: 0,
      reload: () => {
        parts.reloaded += 1;
      },
      openChannel: () => {
        const channel = {
          onmessage: null as ((event: MessageEvent) => void) | null,
          postMessage: (data: unknown) => {
            for (const other of channels) {
              if (other !== channel) {
                other.onmessage?.({ data } as MessageEvent);
              }
            }
          },
          close: () => channels.delete(channel),
        };
        channels.add(channel);
        return channel as unknown as BroadcastChannel;
      },
      locks: {
        request: (
          _lock: string,
          options: { ifAvailable: boolean },
          callback: (lock: Lock | null) => Promise<void> | undefined,
        ) => {
          const run = async (): Promise<void> => {
            holder = name;
            await callback({
              name: "slicyweb-instance",
              mode: "exclusive",
            } as Lock);
            holder = null;
            waiting.shift()?.grant();
          };

          if (holder === null) {
            return run();
          }
          if (options.ifAvailable) {
            return Promise.resolve(callback(null));
          }
          return new Promise<void>((resolve) => {
            waiting.push({ name, grant: () => void run().then(resolve) });
          });
        },
      } as unknown as LockManager,
    };
    return parts;
  };

  return { tab };
}

describe("one tab at a time", () => {
  it("lets the second tab take over after the first one wrote its data", async () => {
    const site = browserOfOneSite();
    const firstParts = site.tab("first");
    const secondParts = site.tab("second");
    const written: string[] = [];

    const first = new SingleTab(async () => {
      written.push("first flushed");
    }, firstParts);
    const second = new SingleTab(async () => undefined, secondParts);

    expect(await first.tryAcquire()).toBe(true);
    expect(await second.tryAcquire()).toBe(false);

    await second.takeOver();

    expect(written).toEqual(["first flushed"]);
    expect(firstParts.reloaded).toBe(1);
    expect(secondParts.reloaded).toBe(0);

    // The first tab, loaded again, finds SlicyWeb open in the second one
    expect(
      await new SingleTab(async () => undefined, firstParts).tryAcquire(),
    ).toBe(false);
  });
});
