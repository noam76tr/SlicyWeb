/**
 * SlicyWeb
 * Template Repository Sync Tests
 *
 * The mapping files of the slicers published in templates/ of the
 * profile repository (lot 148; ADR-046, Q11 A, question of Noam):
 * - templates/index.json (template-index) and its signature on main, then
 *   each <family>_family/mapping.json at the tag of the index;
 * - a file of the format of this version must be valid (all or nothing);
 *   a file of another format is kept as it is;
 * - a file of another family than its id is refused (SYNC_004);
 * - an entry outside <id>/mapping.json is refused;
 * - the cache keeps the folders of the files and is valid again at the
 *   next start; a file added to it makes it invalid;
 * - an export reads a valid downloaded file first, and the file of the
 *   application when the downloaded one has another format or is not
 *   valid; a file downloaded is used from the next export.
 *
 * Based on:
 * - DATA_SCHEMA.md (Profile Repository Index Schema, Slicer Mapping
 *   Schema)
 * - SECURITY_SPEC.md (Mapping File Download)
 * - SLICER_EXPORT_SPEC.md (Template And Mapping Data)
 * - TEST_PLAN.md
 */

import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { MAPPING_FORMAT } from "../../../src/constants/SlicerExportConstants";
import { PROFILE_REPOSITORY_URL } from "../../../src/repositories/ProfileRepositorySync";
import { TemplateRepositorySync } from "../../../src/repositories/TemplateRepositorySync";
import {
  TEMPLATE_FILE_NAME,
  TemplateIndexSchema,
} from "../../../src/schemas/ProfileRepositorySchema";
import { CuraMappingSchema } from "../../../src/schemas/SlicerMappingSchema";
import { ProfileSyncService } from "../../../src/services/ProfileSyncService";
import { SlicerExportManager } from "../../../src/slicer_export/SlicerExportManager";
import { PrinterProfileCache } from "../../../src/storage/PrinterProfileCache";
import type { LoadedProfiles } from "../../../src/types/ProfileSync";
import { SIGNED, withSignatures } from "../../helpers/profileSigning";
import { request, TEMPLATES } from "../slicer_export/exportTestData";

interface Index {
  type: string;
  version: string;
  tag: string;
  profiles: { file: string; id: string; sha256: string }[];
}

const sha256 = (text: string) =>
  createHash("sha256").update(text, "utf8").digest("hex");

function bundledIndex(): Index {
  return JSON.parse(
    fs.readFileSync(path.join(TEMPLATES, "index.json"), "utf8"),
  ) as Index;
}

/** Files served: the mapping files of data/templates/, changed by `change` */
function repositoryFiles(
  tag = "v1.2.1",
  change: Record<string, string> = {},
): Map<string, string> {
  const index = bundledIndex();
  index.tag = tag;
  const files = new Map<string, string>();

  for (const entry of index.profiles) {
    const text =
      change[entry.file] ??
      fs.readFileSync(path.join(TEMPLATES, entry.file), "utf8");
    entry.sha256 = sha256(text);
    files.set(`${tag}/templates/${entry.file}`, text);
  }
  files.set("main/templates/index.json", JSON.stringify(index));
  return files;
}

function fakeFetch(files: Map<string, string>) {
  return (input: RequestInfo | URL) => {
    const url = String(input);
    const content = url.startsWith(PROFILE_REPOSITORY_URL)
      ? withSignatures(files, url.slice(PROFILE_REPOSITORY_URL.length))
      : undefined;

    return Promise.resolve(
      content === undefined
        ? new Response("Not Found", { status: 404 })
        : new Response(content, { status: 200 }),
    );
  };
}

const download = (files: Map<string, string>) =>
  new TemplateRepositorySync({ ...SIGNED, fetch: fakeFetch(files) }).download();

/** The Cura mapping file of the application, changed */
function curaText(change: (mapping: Record<string, unknown>) => void): string {
  const mapping = JSON.parse(
    fs.readFileSync(
      path.join(TEMPLATES, "cura_family", "mapping.json"),
      "utf8",
    ),
  ) as Record<string, unknown>;
  change(mapping);
  return `${JSON.stringify(mapping, null, 2)}\n`;
}

let root: string;

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "slicyweb-templates-"));
});

afterEach(() => {
  fs.rmSync(root, { recursive: true, force: true });
});

describe("Mapping files of the repository", () => {
  it("ships an index of the 3 mapping files of the format of this version", () => {
    const index = TemplateIndexSchema.parse(bundledIndex());

    expect(index.profiles.map(({ file }) => file)).toEqual([
      "bambu_family/mapping.json",
      "cura_family/mapping.json",
      "prusa_family/mapping.json",
    ]);
    for (const { file, sha256: hash } of index.profiles) {
      const text = fs.readFileSync(path.join(TEMPLATES, file), "utf8");
      expect(sha256(text)).toBe(hash);
      expect((JSON.parse(text) as { format: number }).format).toBe(
        MAPPING_FORMAT,
      );
    }
  });

  it("reads templates/index.json, then each mapping file at its tag", async () => {
    const result = await download(repositoryFiles());

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.index.tag).toBe("v1.2.1");
    expect(result.profiles.map(({ fileName }) => fileName)).toEqual([
      "bambu_family/mapping.json",
      "cura_family/mapping.json",
      "prusa_family/mapping.json",
    ]);
  });

  it("keeps a file of another format, refuses an invalid file of this format", async () => {
    const future = curaText((mapping) => {
      mapping.format = MAPPING_FORMAT + 1;
      mapping.newPart = { anything: true };
      delete mapping.settings;
    });
    expect(
      (
        await download(
          repositoryFiles("v1.2.1", { "cura_family/mapping.json": future }),
        )
      ).ok,
    ).toBe(true);

    const invalid = curaText((mapping) => {
      delete mapping.settings;
    });
    expect(
      await download(
        repositoryFiles("v1.2.1", { "cura_family/mapping.json": invalid }),
      ),
    ).toMatchObject({
      ok: false,
      code: "SYNC_004",
      reason: expect.stringContaining(
        "templates/cura_family/mapping.json: settings",
      ) as string,
    });
  });

  it("refuses a file of another family than its id", async () => {
    const bambu = fs.readFileSync(
      path.join(TEMPLATES, "bambu_family", "mapping.json"),
      "utf8",
    );

    expect(
      await download(
        repositoryFiles("v1.2.1", { "cura_family/mapping.json": bambu }),
      ),
    ).toEqual({
      ok: false,
      code: "SYNC_004",
      reason:
        "templates/cura_family/mapping.json: not the mapping file cura_family",
    });
  });

  it("refuses an entry outside <id>/mapping.json", () => {
    const entry = { id: "cura_family", sha256: "0".repeat(64) };

    for (const file of [
      "../cura_family/mapping.json",
      "cura_family/other.json",
      "bambu_family/mapping.json",
      "cura_family.json",
    ]) {
      expect(
        TemplateIndexSchema.safeParse({
          ...bundledIndex(),
          profiles: [{ ...entry, file }],
        }).success,
      ).toBe(false);
    }
  });

  it("keeps the files in their folders in the cache, used by the next export", async () => {
    const cache = new PrinterProfileCache(
      path.join(root, "cache", "templates"),
      TemplateIndexSchema,
      TEMPLATE_FILE_NAME,
    );
    const reload = (): LoadedProfiles => {
      const valid = cache.readValid();
      return valid
        ? { origin: "repository", tag: valid.tag }
        : { origin: "application", tag: "v1.2.0" };
    };
    const changed = curaText((mapping) => {
      const cura = (mapping.slicers as { cura: { versions: string[] } }).cura;
      cura.versions = ["9.9"];
    });
    const service = new ProfileSyncService(cache, reload, {
      applicationTag: "v1.2.0",
      sync: new TemplateRepositorySync({
        ...SIGNED,
        fetch: fakeFetch(
          repositoryFiles("v1.2.1", { "cura_family/mapping.json": changed }),
        ),
      }),
    });
    await service.start();

    const folders = () => {
      const valid = cache.readValid();
      return valid ? [valid.folder, TEMPLATES] : [TEMPLATES];
    };
    const manager = new SlicerExportManager(folders);
    const cura = { ...request(), slicer: "cura" as const };

    expect(manager.check(cura).versions).toEqual(
      CuraMappingSchema.parse(
        JSON.parse(
          fs.readFileSync(
            path.join(TEMPLATES, "cura_family", "mapping.json"),
            "utf8",
          ),
        ),
      ).slicers.cura.versions,
    );

    expect(await service.check(true)).toMatchObject({
      status: "updated",
      profiles: { origin: "repository", tag: "v1.2.1" },
    });
    expect(
      fs.readFileSync(
        path.join(
          root,
          "cache",
          "templates",
          "profiles",
          "cura_family",
          "mapping.json",
        ),
        "utf8",
      ),
    ).toBe(changed);
    expect(manager.check(cura).versions).toEqual(["9.9"]);

    // A file added to the cache makes it invalid: the files of the application
    fs.writeFileSync(
      path.join(
        root,
        "cache",
        "templates",
        "profiles",
        "cura_family",
        "extra.json",
      ),
      "{}",
    );
    expect(cache.readValid()).toBeNull();
    expect(manager.check(cura).versions).not.toEqual(["9.9"]);
  });

  it("uses the file of the application for a downloaded file of another format", () => {
    const downloaded = path.join(root, "downloaded");
    fs.mkdirSync(path.join(downloaded, "cura_family"), { recursive: true });
    fs.writeFileSync(
      path.join(downloaded, "cura_family", "mapping.json"),
      curaText((mapping) => {
        mapping.format = MAPPING_FORMAT + 1;
        (mapping.slicers as { cura: { versions: string[] } }).cura.versions = [
          "9.9",
        ];
      }),
    );
    const cura = { ...request(), slicer: "cura" as const };

    const versions = new SlicerExportManager(() => [
      downloaded,
      TEMPLATES,
    ]).check(cura).versions;
    expect(versions).not.toEqual(["9.9"]);
    expect(versions.length).toBeGreaterThan(0);

    // The Bambu file is not downloaded: the one of the application
    expect(
      new SlicerExportManager(() => [downloaded, TEMPLATES]).check(request())
        .errors,
    ).toEqual([]);
  });
});
