/**
 * SlicyWeb
 * Update of SlicyWeb 1.0 to 1.2 with the profiles v1.5.0
 *
 * Phase 20, subject 1 (ADR-050; decision 199 of Noam, Q4 A, precision):
 * the number of filaments of the printers is published in a folder of
 * its own, filament-systems/, with its own index.json and signature,
 * never in the index of the printers. SlicyWeb 1.0 to 1.2 read only the
 * lists they know, at fixed addresses (root, materials/, filaments/,
 * templates/), never a listing of the repository:
 * - a fake repository holds the profiles v1.5.0 as they will be
 *   published: data/printers/ at the root, data/materials/,
 *   data/filaments/, data/templates/ and the new data/filament-systems/,
 *   each index.json signed;
 * - the four lists of SlicyWeb 1.2.0 (PrinterRepositorySync,
 *   MaterialRepositorySync, FilamentRepositorySync, TemplateRepositorySync,
 *   unchanged since 1.2.0) all succeed, with every printer of v1.5.0
 *   valid with the strict Printer Schema of 1.2.0;
 *   none of their requests reads filament-systems/;
 * - the index of the printers names no file of filament-systems/ and no
 *   file that is not a printer profile;
 * - SlicyWeb 1.3.0 reads filament-systems/ with its own list, and every
 *   filament system is the one of a printer of v1.5.0.
 *
 * Based on:
 * - DECISIONS.md (ADR-050)
 * - DATA_SCHEMA.md (Profile Repository Index Schema, Filament System
 *   Schema)
 * - TEST_PLAN.md
 */

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { FilamentRepositorySync } from "../../../src/repositories/FilamentRepositorySync";
import { FilamentSystemRepositorySync } from "../../../src/repositories/FilamentSystemRepositorySync";
import { MaterialRepositorySync } from "../../../src/repositories/MaterialRepositorySync";
import { PrinterRepositorySync } from "../../../src/repositories/PrinterRepositorySync";
import { PROFILE_REPOSITORY_URL } from "../../../src/repositories/ProfileRepositorySync";
import { TemplateRepositorySync } from "../../../src/repositories/TemplateRepositorySync";
import { PrinterProfileFileSchema } from "../../../src/schemas/PrinterSchema";
import { SIGNED, withSignatures } from "../../helpers/profileSigning";

const DATA = path.resolve(__dirname, "../../../data");

/** The lists of the repository: folder of data/, folder of the repository */
const LISTS = [
  { local: "printers", remote: "" },
  { local: "materials", remote: "materials/" },
  { local: "filaments", remote: "filaments/" },
  { local: "templates", remote: "templates/" },
  { local: "filament-systems", remote: "filament-systems/" },
];

interface Index {
  tag: string;
  profiles: { file: string; id: string }[];
}

function readIndex(local: string): Index {
  return JSON.parse(
    fs.readFileSync(path.join(DATA, local, "index.json"), "utf8"),
  ) as Index;
}

/** The repository as published: index.json on main, the files at the tag */
function publishedFiles(): Map<string, string> {
  const files = new Map<string, string>();

  for (const { local, remote } of LISTS) {
    const text = fs.readFileSync(path.join(DATA, local, "index.json"), "utf8");
    const index = JSON.parse(text) as Index;
    files.set(`main/${remote}index.json`, text);

    for (const { file } of index.profiles) {
      files.set(
        `${index.tag}/${remote}${file}`,
        fs.readFileSync(path.join(DATA, local, file), "utf8"),
      );
    }
  }
  return files;
}

function fakeRepository() {
  const files = publishedFiles();
  const urls: string[] = [];
  const fetch = (input: RequestInfo | URL) => {
    const url = String(input);
    urls.push(url);
    const content = url.startsWith(PROFILE_REPOSITORY_URL)
      ? withSignatures(files, url.slice(PROFILE_REPOSITORY_URL.length))
      : undefined;

    return Promise.resolve(
      content === undefined
        ? new Response("Not Found", { status: 404 })
        : new Response(content, { status: 200 }),
    );
  };

  return { fetch, urls };
}

describe("Profiles v1.5.0 in SlicyWeb 1.2.0", () => {
  it("are published with the tag v1.5.0, filament systems included", () => {
    expect(readIndex("printers").tag).toBe("v1.5.0");
    expect(readIndex("filament-systems").tag).toBe("v1.5.0");
  });

  it("update the four lists of SlicyWeb 1.2.0, never reading filament-systems/", async () => {
    const repository = fakeRepository();
    const options = { ...SIGNED, fetch: repository.fetch };

    const [printers, materials, filaments, templates] = await Promise.all([
      new PrinterRepositorySync(options).download(),
      new MaterialRepositorySync(options).download(),
      new FilamentRepositorySync(options).download(),
      new TemplateRepositorySync(options).download(),
    ]);

    for (const result of [printers, materials, filaments, templates]) {
      expect(result.ok, result.ok ? "" : result.reason).toBe(true);
    }
    expect(printers.ok && printers.index.tag).toBe("v1.5.0");
    expect(printers.ok && printers.profiles).toHaveLength(
      readIndex("printers").profiles.length,
    );

    // Each request is in a folder SlicyWeb 1.2.0 knows
    expect(repository.urls.length).toBeGreaterThan(0);
    for (const url of repository.urls) {
      const name = url.slice(PROFILE_REPOSITORY_URL.length);
      expect(name).not.toContain("filament-systems");
      expect(name).toMatch(
        /^(main|v\d+\.\d+\.\d+)\/((materials|filaments)\/[a-z0-9_-]+\.json|templates\/[a-z0-9_]+(\/mapping)?\.json|[a-z0-9_-]+\.json|(materials\/|filaments\/|templates\/)?index\.json(\.sig)?)$/,
      );
    }
  });

  it("list only printer profiles in the index of the printers", () => {
    for (const { file, id } of readIndex("printers").profiles) {
      const profile = PrinterProfileFileSchema.parse(
        JSON.parse(
          fs.readFileSync(path.join(DATA, "printers", file), "utf8"),
        ) as unknown,
      );
      expect(profile.id).toBe(id);
    }
  });

  it("give SlicyWeb 1.3.0 one filament system per printer of v1.5.0", async () => {
    const repository = fakeRepository();
    const result = await new FilamentSystemRepositorySync({
      ...SIGNED,
      fetch: repository.fetch,
    }).download();

    expect(result.ok, result.ok ? "" : result.reason).toBe(true);
    if (!result.ok) return;

    const printerIds = new Set(
      readIndex("printers").profiles.map(({ id }) => id),
    );
    expect(result.profiles).toHaveLength(
      readIndex("filament-systems").profiles.length,
    );
    for (const { profile } of result.profiles) {
      expect(printerIds.has(profile.data.printerId)).toBe(true);
    }
    for (const url of repository.urls) {
      expect(url.slice(PROFILE_REPOSITORY_URL.length)).toMatch(
        /^(main|v1\.5\.0)\/filament-systems\//,
      );
    }
  });
});
