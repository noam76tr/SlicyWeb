/**
 * SlicyWeb
 * Shared Handlers
 *
 * The IPC handlers that the Windows version (src/electron/main.ts) and the
 * online version (src/web/WebMain.ts) register the same way (ADR-048,
 * decision 175 Q24 A): the profiles (printers, materials, filaments,
 * presets, mapping files of the slicers, filament systems of the printers
 * (Phase 20, ADR-050), with their synchronization with
 * the SlicyWeb profile repository), the user preferences and the storage
 * channels. Moved from main.ts in lot 171, unchanged; only the folders are
 * given: the folder of the profiles shipped with SlicyWeb (data/) and the
 * user data folder.
 * - Windows: data/ of the installation, %APPDATA%\SlicyWeb;
 * - online version: /app/data and /userData of the file system of the
 *   page (src/web/platform/node-fs.ts).
 *
 * Based on:
 * - ARCHITECTURE.md
 * - API_SPEC.md (IPC Layer)
 * - USER_SETTINGS_SPEC.md (Storage Location)
 * - DECISIONS.md (ADR-032 D4 and D5, ADR-033 D6 and D7, ADR-035 D4,
 *   ADR-042, ADR-046 Q11 A, ADR-048, ADR-050)
 */

import path from "node:path";

import { FilamentService } from "../services/FilamentService";
import { FilamentSystemService } from "../services/FilamentSystemService";
import { MaterialService } from "../services/MaterialService";
import { PresetLoader } from "../preset_engine/PresetLoader";
import { UserPresetManager } from "../preset_engine/UserPresetManager";
import { PrinterService } from "../services/PrinterService";
import { FilamentRepositorySync } from "../repositories/FilamentRepositorySync";
import { FilamentSystemRepositorySync } from "../repositories/FilamentSystemRepositorySync";
import { MaterialRepositorySync } from "../repositories/MaterialRepositorySync";
import { TemplateRepositorySync } from "../repositories/TemplateRepositorySync";
import {
  FilamentIndexSchema,
  FilamentSystemIndexSchema,
  MaterialIndexSchema,
  TEMPLATE_FILE_NAME,
  TemplateIndexSchema,
  compareTags,
} from "../schemas/ProfileRepositorySchema";
import { ProfileSyncService } from "../services/ProfileSyncService";
import { StorageService } from "../services/StorageService";
import {
  PrinterProfileCache,
  readIndexTag,
} from "../storage/PrinterProfileCache";
import { SettingsStorage } from "../storage/SettingsStorage";
import type { LoadedProfiles } from "../types/ProfileSync";
import { StorageManager } from "../storage/StorageManager";

import { FilamentIPC } from "./ipc/FilamentIPC";
import { ImportIPC } from "./ipc/ImportIPC";
import { MaterialIPC } from "./ipc/MaterialIPC";
import { PresetIPC } from "./ipc/PresetIPC";
import { PrinterIPC } from "./ipc/PrinterIPC";
import { SettingsIPC } from "./ipc/SettingsIPC";
import { StorageIPC } from "./ipc/StorageIPC";

/** Folders read and written by the shared handlers */
export interface SharedFolders {
  /** User data folder (preferences, profiles of the user, caches) */
  userData: string;
  /** Profiles shipped with SlicyWeb, read only (data/ of the project) */
  printers: string;
  materials: string;
  filaments: string;
  presets: string;
  templates: string;
  /** Filament systems of the printers (Phase 20, ADR-050) */
  filamentSystems: string;
}

/** The folders, from the folder data/ and the user data folder */
export function sharedFolders(
  dataFolder: string,
  userData: string,
): SharedFolders {
  return {
    userData,
    printers: path.join(dataFolder, "printers"),
    materials: path.join(dataFolder, "materials"),
    filaments: path.join(dataFolder, "filaments"),
    presets: path.join(dataFolder, "presets"),
    templates: path.join(dataFolder, "templates"),
    filamentSystems: path.join(dataFolder, "filament-systems"),
  };
}

/** What the handlers of the Windows version only need */
export interface SharedHandlers {
  printerService: PrinterService;
  filamentService: FilamentService;
  userPresetManager: UserPresetManager;
  settingsStorage: SettingsStorage;
  /** Folders of the mapping files of an export, the downloaded ones first */
  templateFolders: () => string[];
}

/**
 * Printer profiles: the Official list, then the printers of the user
 * (<user data folder>/printers/, Local Custom). No other folder is read.
 * The Official list is the cache of the SlicyWeb profile repository
 * (<user data folder>/cache/printers/profiles/) when it is valid and
 * not older than the copy shipped with the application (the most recent
 * tag wins), otherwise that copy (data/printers/, read only; CACHE_001
 * when a cache exists but fails).
 */

/**
 * Folder of an Official list: the cache of the repository when it is
 * valid and not older than the copy of the application, otherwise that
 * copy (CACHE_001 when a cache exists but fails).
 */
function officialFolder(
  cache: PrinterProfileCache,
  bundled: string,
  applicationTag: string | null,
  kind: "printer" | "material" | "filament" | "mapping" | "filament system",
): { folder: string; loaded: LoadedProfiles } {
  const cached = cache.readValid();
  const valid =
    cached &&
    (applicationTag === null || compareTags(cached.tag, applicationTag) >= 0)
      ? cached
      : null;

  if (!cached && cache.exists()) {
    console.warn(
      `CACHE_001 Cache Corrupted: ${kind} profiles of the application used`,
    );
  }

  return valid
    ? { folder: valid.folder, loaded: { origin: "repository", tag: valid.tag } }
    : {
        folder: bundled,
        loaded: { origin: "application", tag: applicationTag },
      };
}

function loadPrinters(
  folders: SharedFolders,
  printerService: PrinterService,
  cache: PrinterProfileCache,
  applicationTag: string | null,
): LoadedProfiles {
  const official = officialFolder(
    cache,
    folders.printers,
    applicationTag,
    "printer",
  );

  const result = printerService.loadProfiles([
    {
      folder: official.folder,
      source: "Official",
    },
    {
      folder: path.join(folders.userData, "printers"),
      source: "Local Custom",
    },
  ]);

  for (const { code, source, fileName, reason } of result.rejected) {
    console.warn(
      `${code} ${source} printer profile refused: ${fileName} (${reason})`,
    );
  }

  return official.loaded;
}

/**
 * Material and filament profiles (Phase 8 lots 68 and 72): the Official
 * materials, then the Official filaments and the filaments of the user
 * (<user data folder>/filaments/, Local Custom). No other folder is read.
 * Each Official list is the cache of the SlicyWeb profile repository
 * (<user data folder>/cache/materials/profiles/,
 * cache/filaments/profiles/) when it is valid and not older than the copy
 * of the application, otherwise that copy (data/materials/,
 * data/filaments/, read only), as for the printers (ADR-033, D7).
 * A refused file is reported in the log (MAT_002, FIL_002).
 */

function loadMaterials(
  folders: SharedFolders,
  materialService: MaterialService,
  cache: PrinterProfileCache,
  applicationTag: string | null,
): LoadedProfiles {
  const official = officialFolder(
    cache,
    folders.materials,
    applicationTag,
    "material",
  );

  const result = materialService.loadProfiles([
    { folder: official.folder, source: "Official" },
  ]);

  for (const { code, source, fileName, reason } of result.rejected) {
    console.warn(
      `${code} ${source} material profile refused: ${fileName} (${reason})`,
    );
  }

  return official.loaded;
}

function loadFilaments(
  folders: SharedFolders,
  filamentService: FilamentService,
  cache: PrinterProfileCache,
  applicationTag: string | null,
): LoadedProfiles {
  const official = officialFolder(
    cache,
    folders.filaments,
    applicationTag,
    "filament",
  );

  const result = filamentService.loadProfiles([
    { folder: official.folder, source: "Official" },
    {
      folder: path.join(folders.userData, "filaments"),
      source: "Local Custom",
    },
  ]);

  for (const { code, source, fileName, reason } of result.rejected) {
    console.warn(
      `${code} ${source} filament profile refused: ${fileName} (${reason})`,
    );
  }

  return official.loaded;
}

/**
 * Filament systems of the printers (Phase 20, subject 1, ADR-050;
 * decision 199 of Noam, Q4 A): the cache of the SlicyWeb profile
 * repository (<user data folder>/cache/filament-systems/profiles/) when it
 * is valid and not older than the copy of the application, otherwise
 * that copy (data/filament-systems/, read only), as for the materials.
 * A refused file is reported in the log (SCH_001).
 */
function loadFilamentSystems(
  folders: SharedFolders,
  service: FilamentSystemService,
  cache: PrinterProfileCache,
  applicationTag: string | null,
): LoadedProfiles {
  const official = officialFolder(
    cache,
    folders.filamentSystems,
    applicationTag,
    "filament system",
  );

  const result = service.loadProfiles(official.folder);

  for (const { code, fileName, reason } of result.rejected) {
    console.warn(`${code} filament system refused: ${fileName} (${reason})`);
  }

  return official.loaded;
}

/**
 * Print presets (Phase 10 lot 86, ADR-035 D4): the presets shipped with
 * the application (data/presets/, Official, read only). No cache and no
 * synchronization in Phase 10. The presets of the user: loadUserPresets
 * (lot 126).
 * A refused file is reported in the log (SCH_001); the other presets
 * stay available.
 */

function loadPresets(folders: SharedFolders, presetLoader: PresetLoader): void {
  const result = presetLoader.loadPresets([
    { folder: folders.presets, source: "Official" },
  ]);

  for (const { code, source, fileName, reason } of result.rejected) {
    console.warn(`${code} ${source} preset refused: ${fileName} (${reason})`);
  }
}

/**
 * Presets of the user (Phase 15, lot 126, Preset Library; ADR-042;
 * decision 138, Q15 A): one file per preset in <user data folder>/presets/
 * (Local Custom). A refused file is reported in the log (PRE_002); the
 * other presets stay available.
 */
function loadUserPresets(
  folders: SharedFolders,
  manager: UserPresetManager,
): void {
  const result = manager.load(path.join(folders.userData, "presets"));

  for (const { code, fileName, reason } of result.rejected) {
    console.warn(`${code} user preset refused: ${fileName} (${reason})`);
  }
}

/**
 * Mapping files of the export to the target slicer (SLICER_EXPORT_SPEC.md
 * 2.1.0, Template And Mapping Data): data/templates/, read only.
 * Lot 148 (ADR-046 Q11 A): the mapping files of the profile repository
 * (templates/) are kept in <user data folder>/cache/templates/profiles/;
 * when that cache is valid and not older than data/templates/index.json,
 * an export reads its files first, then data/templates/ (a file of
 * another format, or not valid, is not used: SlicerExportManager).
 */

/** Folders of the mapping files of an export, the downloaded ones first */
export function templateFolders(
  folders: SharedFolders,
  cache: PrinterProfileCache,
  applicationTag: string | null,
): string[] {
  const official = officialFolder(
    cache,
    folders.templates,
    applicationTag,
    "mapping",
  );

  return official.folder === folders.templates
    ? [folders.templates]
    : [official.folder, folders.templates];
}

/**
 * Registers the shared handlers. The handlers that need Electron (dialogs,
 * shell) stay in main.ts: files of the profiles (ProfileFileIPC), projects,
 * export, application (lot 171).
 */
export async function registerSharedHandlers(
  folders: SharedFolders,
): Promise<SharedHandlers> {
  const importIPC = new ImportIPC();
  importIPC.register();

  const printerService = new PrinterService();
  const profileCache = new PrinterProfileCache(
    path.join(folders.userData, "cache", "printers"),
  );
  const applicationTag = readIndexTag(folders.printers);
  const profileSync = new ProfileSyncService(
    profileCache,
    () => loadPrinters(folders, printerService, profileCache, applicationTag),
    { applicationTag },
  );
  await profileSync.start();

  const materialService = new MaterialService();
  const materialCache = new PrinterProfileCache(
    path.join(folders.userData, "cache", "materials"),
    MaterialIndexSchema,
  );
  const materialTag = readIndexTag(folders.materials, MaterialIndexSchema);
  const materialSync = new ProfileSyncService(
    materialCache,
    () => loadMaterials(folders, materialService, materialCache, materialTag),
    { applicationTag: materialTag, sync: new MaterialRepositorySync() },
  );
  await materialSync.start();

  const filamentService = new FilamentService();
  const filamentCache = new PrinterProfileCache(
    path.join(folders.userData, "cache", "filaments"),
    FilamentIndexSchema,
  );
  const filamentTag = readIndexTag(folders.filaments, FilamentIndexSchema);
  const filamentSync = new ProfileSyncService(
    filamentCache,
    () => loadFilaments(folders, filamentService, filamentCache, filamentTag),
    { applicationTag: filamentTag, sync: new FilamentRepositorySync() },
  );
  await filamentSync.start();

  // Lot 148 (ADR-046 Q11 A): the mapping files of the slicers
  const templateCache = new PrinterProfileCache(
    path.join(folders.userData, "cache", "templates"),
    TemplateIndexSchema,
    TEMPLATE_FILE_NAME,
  );
  const templateTag = readIndexTag(folders.templates, TemplateIndexSchema);
  const templateSync = new ProfileSyncService(
    templateCache,
    () =>
      officialFolder(templateCache, folders.templates, templateTag, "mapping")
        .loaded,
    { applicationTag: templateTag, sync: new TemplateRepositorySync() },
  );
  await templateSync.start();

  // Phase 20 (ADR-050): the filament systems of the printers
  const filamentSystemService = new FilamentSystemService();
  const filamentSystemCache = new PrinterProfileCache(
    path.join(folders.userData, "cache", "filament-systems"),
    FilamentSystemIndexSchema,
  );
  const filamentSystemTag = readIndexTag(
    folders.filamentSystems,
    FilamentSystemIndexSchema,
  );
  const filamentSystemSync = new ProfileSyncService(
    filamentSystemCache,
    () =>
      loadFilamentSystems(
        folders,
        filamentSystemService,
        filamentSystemCache,
        filamentSystemTag,
      ),
    {
      applicationTag: filamentSystemTag,
      sync: new FilamentSystemRepositorySync(),
    },
  );
  await filamentSystemSync.start();

  // Printer > Refresh Profiles checks the three lists (ADR-033, D7), the
  // mapping files (lot 148) and the filament systems (ADR-050)
  const printerIPC = new PrinterIPC(
    printerService,
    profileSync,
    {
      materials: materialSync,
      filaments: filamentSync,
      templates: templateSync,
      filamentSystems: filamentSystemSync,
    },
    filamentSystemService,
  );
  printerIPC.register();

  const materialIPC = new MaterialIPC(materialService);
  materialIPC.register();

  const filamentIPC = new FilamentIPC(filamentService);
  filamentIPC.register();

  const presetLoader = new PresetLoader();
  loadPresets(folders, presetLoader);

  // Lot 126 (ADR-042): the presets of the user, <user data folder>/presets/
  const userPresetManager = new UserPresetManager();
  loadUserPresets(folders, userPresetManager);

  const presetIPC = new PresetIPC(presetLoader, userPresetManager);
  presetIPC.register();

  // User preferences: settings.json in the user data folder
  // (Windows: %APPDATA%\SlicyWeb), separate from WYPROJ project files
  // (USER_SETTINGS_SPEC.md, Storage Location).
  const settingsStorage = new SettingsStorage(
    path.join(folders.userData, "settings.json"),
  );
  const storageService = new StorageService(
    new StorageManager(settingsStorage),
  );

  const settingsIPC = new SettingsIPC(storageService);
  settingsIPC.register();

  const storageIPC = new StorageIPC();
  storageIPC.register();

  return {
    printerService,
    filamentService,
    userPresetManager,
    settingsStorage,
    templateFolders: () => templateFolders(folders, templateCache, templateTag),
  };
}
