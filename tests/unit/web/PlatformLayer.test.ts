/**
 * SlicyWeb
 * Platform Layer Tests (online version)
 *
 * The modules the online version gives to the code of the main process
 * under the names of Node.js (lot 171, ADR-048): SHA-256 and randomUUID
 * (node-crypto.ts), the paths (node-path.ts, compared with node:path.posix)
 * and the file system of the page (node-fs.ts): files and folders,
 * errors with the codes of Node.js, /app read only, every change of
 * /userData sent to the persistence in order.
 *
 * Based on:
 * - DECISIONS.md (ADR-048)
 * - TEST_PLAN.md (Online Version)
 */

import { createHash, randomBytes } from "node:crypto";
import nodePath from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { sha256Hex } from "../../../src/web/platform/Sha256";
import webCrypto from "../../../src/web/platform/node-crypto";
import webPath from "../../../src/web/platform/node-path";
import { base64ToBytes, bytesToBase64 } from "../../../src/utils/Base64";
import fs, {
  mountFiles,
  resetFileSystem,
  setOutputListener,
  setPersistence,
  type FilePersistence,
} from "../../../src/web/platform/node-fs";

afterEach(() => {
  resetFileSystem();
});

function errorCode(run: () => unknown): string | undefined {
  try {
    run();
  } catch (error) {
    return (error as { code?: string }).code;
  }
  return undefined;
}

describe("SHA-256", () => {
  it("gives the same digest as node:crypto, at the block boundaries too", () => {
    for (const size of [
      0, 1, 3, 55, 56, 57, 63, 64, 65, 119, 120, 1000, 100_000,
    ]) {
      const bytes = new Uint8Array(randomBytes(size));
      expect(sha256Hex(bytes)).toBe(
        createHash("sha256").update(bytes).digest("hex"),
      );
    }
  });

  it("createHash of the online version hashes a text as UTF-8", () => {
    const text = 'index.json "Prusa" — מדפסת';
    expect(webCrypto.createHash("sha256").update(text).digest("hex")).toBe(
      createHash("sha256").update(text, "utf8").digest("hex"),
    );
    expect(webCrypto.createHash("sha256").update("abc").digest("hex")).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    );
  });

  it("refuses another algorithm or encoding, with what is missing", () => {
    expect(() => webCrypto.createHash("md5")).toThrow(/md5/);
    expect(() =>
      webCrypto.createHash("sha256").update("a").digest("base64"),
    ).toThrow(/base64/);
  });

  it("randomUUID gives a UUID of the browser", () => {
    expect(webCrypto.randomUUID()).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
  });
});

describe("paths", () => {
  const cases = [
    ["/userData", "printers"],
    ["/userData/", "./cache", "..", "presets", "a.json"],
    ["/app/data", "templates", "cura_family/mapping.json"],
    ["relative", "", "b"],
    ["/", ".."],
  ];

  it("join, dirname, basename and extname match node:path.posix", () => {
    for (const parts of cases) {
      const joined = webPath.join(...parts);
      expect(joined).toBe(nodePath.posix.join(...parts));
      expect(webPath.dirname(joined)).toBe(nodePath.posix.dirname(joined));
      expect(webPath.basename(joined)).toBe(nodePath.posix.basename(joined));
      expect(webPath.extname(joined)).toBe(nodePath.posix.extname(joined));
    }
    expect(webPath.basename("/a/b.json", ".json")).toBe("b");
    expect(webPath.resolve("/userData", "x", "../y")).toBe("/userData/y");
    expect(webPath.isAbsolute("/a")).toBe(true);
    expect(webPath.isAbsolute("a")).toBe(false);
  });
});

describe("file system of the page", () => {
  it("writes, reads, lists, renames and removes files and folders", () => {
    fs.mkdirSync("/userData/printers", { recursive: true });
    fs.writeFileSync("/userData/printers/b.json", '{"b":1}');
    fs.writeFileSync(
      "/userData/printers/a.json",
      new TextEncoder().encode("é"),
    );
    fs.mkdirSync("/userData/printers/sub");

    expect(fs.readdirSync("/userData/printers")).toEqual([
      "a.json",
      "b.json",
      "sub",
    ]);
    const entries = fs.readdirSync("/userData/printers", {
      withFileTypes: true,
    }) as {
      name: string;
      isFile(): boolean;
      isDirectory(): boolean;
    }[];
    expect(
      entries.map((entry) => [entry.name, entry.isFile(), entry.isDirectory()]),
    ).toEqual([
      ["a.json", true, false],
      ["b.json", true, false],
      ["sub", false, true],
    ]);
    expect(fs.readFileSync("/userData/printers/a.json", "utf8")).toBe("é");
    expect(fs.readFileSync("/userData/printers/a.json")).toEqual(
      new Uint8Array([0xc3, 0xa9]),
    );
    expect(fs.statSync("/userData/printers/b.json").size).toBe(7);
    expect(fs.lstatSync("/userData/printers/sub").isDirectory()).toBe(true);

    fs.renameSync("/userData/printers/b.json", "/userData/printers/sub/c.json");
    expect(fs.existsSync("/userData/printers/b.json")).toBe(false);
    expect(fs.readFileSync("/userData/printers/sub/c.json", "utf8")).toBe(
      '{"b":1}',
    );

    fs.renameSync("/userData/printers", "/userData/moved");
    expect(fs.readFileSync("/userData/moved/sub/c.json", "utf8")).toBe(
      '{"b":1}',
    );
    expect(fs.existsSync("/userData/printers")).toBe(false);

    fs.rmSync("/userData/moved", { recursive: true, force: true });
    expect(fs.existsSync("/userData/moved/sub/c.json")).toBe(false);
    expect(fs.readdirSync("/userData")).toEqual([]);
  });

  it("gives the error codes of Node.js", () => {
    expect(errorCode(() => fs.readFileSync("/missing.json"))).toBe("ENOENT");
    expect(errorCode(() => fs.readdirSync("/missing"))).toBe("ENOENT");
    expect(errorCode(() => fs.writeFileSync("/no/parent/file.json", "x"))).toBe(
      "ENOENT",
    );
    fs.mkdirSync("/userData");
    expect(errorCode(() => fs.mkdirSync("/userData"))).toBe("EEXIST");
    expect(errorCode(() => fs.readFileSync("/userData"))).toBe("EISDIR");
    expect(errorCode(() => fs.rmSync("/userData"))).toBe("EISDIR");
    expect(errorCode(() => fs.rmSync("/userData/none.json"))).toBe("ENOENT");
    expect(() =>
      fs.rmSync("/userData/none.json", { force: true }),
    ).not.toThrow();
    fs.mkdirSync("/userData/a/b", { recursive: true });
    fs.writeFileSync("/userData/a/b/f.json", "x");
    fs.mkdirSync("/userData/c");
    fs.writeFileSync("/userData/c/g.json", "y");
    expect(errorCode(() => fs.renameSync("/userData/a", "/userData/c"))).toBe(
      "ENOTEMPTY",
    );
  });

  it("keeps /app read only", () => {
    mountFiles([["/app/data/printers/p.json", new TextEncoder().encode("{}")]]);

    expect(fs.readFileSync("/app/data/printers/p.json", "utf8")).toBe("{}");
    expect(
      errorCode(() => fs.writeFileSync("/app/data/printers/q.json", "{}")),
    ).toBe("EROFS");
    expect(errorCode(() => fs.rmSync("/app/data", { recursive: true }))).toBe(
      "EROFS",
    );
    expect(
      errorCode(() =>
        fs.renameSync("/app/data/printers/p.json", "/userData.json"),
      ),
    ).toBe("EROFS");
  });

  it("sends every change of /userData to the persistence, in order", () => {
    const changes: string[] = [];
    const persistence: FilePersistence = {
      put: (file, bytes) =>
        changes.push(`put ${file} ${new TextDecoder().decode(bytes)}`),
      remove: (file) => changes.push(`remove ${file}`),
    };
    setPersistence(persistence);

    fs.mkdirSync("/userData/cache/printers/profiles.tmp", { recursive: true });
    fs.writeFileSync("/userData/cache/printers/profiles.tmp/a.json", "1");
    fs.renameSync(
      "/userData/cache/printers/profiles.tmp",
      "/userData/cache/printers/profiles",
    );
    fs.writeFileSync("/userData/settings.json.tmp", "{}");
    fs.renameSync("/userData/settings.json.tmp", "/userData/settings.json");
    fs.rmSync("/userData/cache", { recursive: true, force: true });
    fs.mkdirSync("/tmp");
    fs.writeFileSync("/tmp/not-kept.json", "x");

    expect(changes).toEqual([
      "put /userData/cache/printers/profiles.tmp/a.json 1",
      "remove /userData/cache/printers/profiles.tmp/a.json",
      "put /userData/cache/printers/profiles/a.json 1",
      "put /userData/settings.json.tmp {}",
      "remove /userData/settings.json.tmp",
      "put /userData/settings.json {}",
      "remove /userData/cache/printers/profiles/a.json",
    ]);
  });

  it("reads back the files given at start, without sending them again", () => {
    const changes: string[] = [];
    setPersistence({
      put: (file) => changes.push(file),
      remove: (file) => changes.push(file),
    });

    mountFiles([["/userData/presets/p.json", new TextEncoder().encode("{}")]]);

    expect(fs.readdirSync("/userData/presets")).toEqual(["p.json"]);
    expect(changes).toEqual([]);
  });
});

describe("files of the computer and project files (lot 172)", () => {
  it("node:fs promises of the page: the same results as the functions", async () => {
    await fs.promises.mkdir("/files/a", { recursive: true });
    await fs.promises.writeFile("/files/a/.p.tmp", "project");
    await fs.promises.rename("/files/a/.p.tmp", "/files/a/p.wyproj");

    expect(await fs.promises.readFile("/files/a/p.wyproj", "utf8")).toBe(
      "project",
    );
    expect((await fs.promises.stat("/files/a/p.wyproj")).size).toBe(7);
    await fs.promises.rm("/files/a/p.wyproj", { force: true });
    await expect(fs.promises.access("/files/a/p.wyproj")).rejects.toMatchObject(
      { code: "ENOENT" },
    );
  });

  it("tells every file written under /files/, never under /userData/", () => {
    const written: string[] = [];
    setOutputListener((file) => written.push(file));

    fs.mkdirSync("/files/a", { recursive: true });
    fs.mkdirSync("/userData", { recursive: true });
    fs.writeFileSync("/files/a/.x.tmp", "x");
    fs.renameSync("/files/a/.x.tmp", "/files/a/x.3mf");
    fs.writeFileSync("/userData/settings.json", "{}");
    mountFiles([["/files/b/opened.wyproj", new Uint8Array([1])]]);

    expect(written).toEqual(["/files/a/.x.tmp", "/files/a/x.3mf"]);
  });

  it("Base64 of the page gives the text of Node.js Buffer, both ways", () => {
    const cases = [0, 1, 2, 3, 24_575, 24_576, 24_577, 100_003].map((size) => {
      const bytes = new Uint8Array(randomBytes(size));
      return { bytes, text: Buffer.from(bytes).toString("base64") };
    });

    // The page has no Buffer
    vi.stubGlobal("Buffer", undefined);
    try {
      for (const { bytes, text } of cases) {
        expect(bytesToBase64(bytes)).toBe(text);
        expect(Array.from(base64ToBytes(text))).toEqual(Array.from(bytes));
      }
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
