/**
 * SlicyWeb
 * Electron Main Process
 *
 * Based on:
 * - ARCHITECTURE.md
 * - TECH_STACK.md
 * - GUI_SPEC.md
 * - API_SPEC.md (IPC Layer)
 * - USER_SETTINGS_SPEC.md (Storage Location)
 * - DECISIONS.md (ADR-032, D4: printer profiles loaded by the main process;
 *   D5: profiles synchronized with the SlicyWeb profile repository;
 *   ADR-033, D6: material and filament profiles loaded by the main
 *   process; D7: synchronized with the same repository;
 *   ADR-035, D4: print presets loaded by the main process;
 *   ADR-038: projects read and written by the main process, copy of the
 *   automatic save removed at a normal close;
 *   ADR-046, subject 4, lot 154, decision 160: one SlicyWeb at a time, a
 *   .wyproj file given by Windows opened in it; search for a new version)
 */

import { app, BrowserWindow, session } from "electron";

import path from "node:path";

import { RECOVERY_FOLDER } from "../constants/ProjectConstants";
import { FilamentService } from "../services/FilamentService";
import { MaterialService } from "../services/MaterialService";
import { PresetLoader } from "../preset_engine/PresetLoader";
import { UserPresetManager } from "../preset_engine/UserPresetManager";
import { PrinterService } from "../services/PrinterService";
import { FilamentRepositorySync } from "../repositories/FilamentRepositorySync";
import { MaterialRepositorySync } from "../repositories/MaterialRepositorySync";
import { TemplateRepositorySync } from "../repositories/TemplateRepositorySync";
import {
  FilamentIndexSchema,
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
import { RecentProjectsStorage } from "../storage/RecentProjectsStorage";
import { SettingsStorage } from "../storage/SettingsStorage";
import type { LoadedProfiles } from "../types/ProfileSync";
import { StorageManager } from "../storage/StorageManager";

import { ExportIPC } from "./ipc/ExportIPC";
import { ProjectIPC } from "./ipc/ProjectIPC";
import { FilamentIPC } from "./ipc/FilamentIPC";
import { ImportIPC } from "./ipc/ImportIPC";
import { MaterialIPC } from "./ipc/MaterialIPC";
import { PresetIPC } from "./ipc/PresetIPC";
import { ProfileFileIPC } from "./ipc/ProfileFileIPC";
import { PrinterIPC } from "./ipc/PrinterIPC";
import { SettingsIPC } from "./ipc/SettingsIPC";
import { StorageIPC } from "./ipc/StorageIPC";
import { AppIPC } from "./ipc/AppIPC";
import { projectFileFromArgs } from "./LaunchFile";
import { LAST_VERSION_FILE } from "../constants/HelpConstants";
import { UPDATE_STATE_FILE } from "../constants/UpdateConstants";

/** Version of package.json, written by the build (vite.config.mts) */
declare const __SLICYWEB_VERSION__: string;

let mainWindow: BrowserWindow | null = null;

let projectIPC: ProjectIPC | null = null;

/**
 * One SlicyWeb at a time (lot 154, Q1 A): a second start gives its .wyproj
 * file to the SlicyWeb already open, which comes to the front, and quits.
 */
const firstInstance = app.requestSingleInstanceLock();

if (!firstInstance) {
  app.quit();
}

app.on("second-instance", (_event, args) => {
  if (!mainWindow) {
    return;
  }

  if (mainWindow.isMinimized()) {
    mainWindow.restore();
  }
  mainWindow.focus();

  const filePath = projectFileFromArgs(args);

  if (filePath) {
    mainWindow.webContents.send("app:openFile", { filePath });
  }
});

/**
 * Printer profiles: the Official list, then the printers of the user
 * (<user data folder>/printers/, Local Custom). No other folder is read.
 * The Official list is the cache of the SlicyWeb profile repository
 * (<user data folder>/cache/printers/profiles/) when it is valid and
 * not older than the copy shipped with the application (the most recent
 * tag wins), otherwise that copy (data/printers/, read only; CACHE_001
 * when a cache exists but fails).
 * The main process runs from dist/electron/; the location of data/ in the
 * installed application is decided with the packaging (Phase 16).
 */
const BUNDLED_PRINTERS = path.join(__dirname, "../../data/printers");

/**
 * Folder of an Official list: the cache of the repository when it is
 * valid and not older than the copy of the application, otherwise that
 * copy (CACHE_001 when a cache exists but fails).
 */
function officialFolder(
  cache: PrinterProfileCache,
  bundled: string,
  applicationTag: string | null,
  kind: "printer" | "material" | "filament" | "mapping",
): { folder: string; loaded: LoadedProfiles } {
  const cached = cache.readValid();
  const valid =
    cached &&
    (applicationTag === null || compareTags(cached.tag, applicationTag) >= 0)
      ? cached
      : null;

  if (!cached && cache.exists()) {
    console.warn(`CACHE_001 Cache Corrupted: ${kind} profiles of the application used`);
  }

  return valid
    ? { folder: valid.folder, loaded: { origin: "repository", tag: valid.tag } }
    : { folder: bundled, loaded: { origin: "application", tag: applicationTag } };
}

function loadPrinters(
  printerService: PrinterService,
  cache: PrinterProfileCache,
  applicationTag: string | null,
): LoadedProfiles {
  const official = officialFolder(
    cache,
    BUNDLED_PRINTERS,
    applicationTag,
    "printer",
  );

  const result = printerService.loadProfiles([
    {
      folder: official.folder,
      source: "Official",
    },
    {
      folder: path.join(app.getPath("userData"), "printers"),
      source: "Local Custom",
    },
  ]);

  for (const { code, source, fileName, reason } of result.rejected) {
    console.warn(`${code} ${source} printer profile refused: ${fileName} (${reason})`);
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
const BUNDLED_MATERIALS = path.join(__dirname, "../../data/materials");
const BUNDLED_FILAMENTS = path.join(__dirname, "../../data/filaments");

function loadMaterials(
  materialService: MaterialService,
  cache: PrinterProfileCache,
  applicationTag: string | null,
): LoadedProfiles {
  const official = officialFolder(
    cache,
    BUNDLED_MATERIALS,
    applicationTag,
    "material",
  );

  const result = materialService.loadProfiles([
    { folder: official.folder, source: "Official" },
  ]);

  for (const { code, source, fileName, reason } of result.rejected) {
    console.warn(`${code} ${source} material profile refused: ${fileName} (${reason})`);
  }

  return official.loaded;
}

function loadFilaments(
  filamentService: FilamentService,
  cache: PrinterProfileCache,
  applicationTag: string | null,
): LoadedProfiles {
  const official = officialFolder(
    cache,
    BUNDLED_FILAMENTS,
    applicationTag,
    "filament",
  );

  const result = filamentService.loadProfiles([
    { folder: official.folder, source: "Official" },
    {
      folder: path.join(app.getPath("userData"), "filaments"),
      source: "Local Custom",
    },
  ]);

  for (const { code, source, fileName, reason } of result.rejected) {
    console.warn(`${code} ${source} filament profile refused: ${fileName} (${reason})`);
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
const BUNDLED_PRESETS = path.join(__dirname, "../../data/presets");

function loadPresets(presetLoader: PresetLoader): void {
  const result = presetLoader.loadPresets([
    { folder: BUNDLED_PRESETS, source: "Official" },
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
function loadUserPresets(manager: UserPresetManager): void {
  const result = manager.load(path.join(app.getPath("userData"), "presets"));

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
const BUNDLED_TEMPLATES = path.join(__dirname, "../../data/templates");

/** Folders of the mapping files of an export, the downloaded ones first */
function templateFolders(
  cache: PrinterProfileCache,
  applicationTag: string | null,
): string[] {
  const official = officialFolder(
    cache,
    BUNDLED_TEMPLATES,
    applicationTag,
    "mapping",
  );

  return official.folder === BUNDLED_TEMPLATES
    ? [BUNDLED_TEMPLATES]
    : [official.folder, BUNDLED_TEMPLATES];
}

async function registerIPCHandlers(): Promise<void> {
  const importIPC = new ImportIPC();
  importIPC.register();

  const printerService = new PrinterService();
  const profileCache = new PrinterProfileCache(
    path.join(app.getPath("userData"), "cache", "printers"),
  );
  const applicationTag = readIndexTag(BUNDLED_PRINTERS);
  const profileSync = new ProfileSyncService(
    profileCache,
    () => loadPrinters(printerService, profileCache, applicationTag),
    { applicationTag },
  );
  await profileSync.start();

  const materialService = new MaterialService();
  const materialCache = new PrinterProfileCache(
    path.join(app.getPath("userData"), "cache", "materials"),
    MaterialIndexSchema,
  );
  const materialTag = readIndexTag(BUNDLED_MATERIALS, MaterialIndexSchema);
  const materialSync = new ProfileSyncService(
    materialCache,
    () => loadMaterials(materialService, materialCache, materialTag),
    { applicationTag: materialTag, sync: new MaterialRepositorySync() },
  );
  await materialSync.start();

  const filamentService = new FilamentService();
  const filamentCache = new PrinterProfileCache(
    path.join(app.getPath("userData"), "cache", "filaments"),
    FilamentIndexSchema,
  );
  const filamentTag = readIndexTag(BUNDLED_FILAMENTS, FilamentIndexSchema);
  const filamentSync = new ProfileSyncService(
    filamentCache,
    () => loadFilaments(filamentService, filamentCache, filamentTag),
    { applicationTag: filamentTag, sync: new FilamentRepositorySync() },
  );
  await filamentSync.start();

  // Lot 148 (ADR-046 Q11 A): the mapping files of the slicers
  const templateCache = new PrinterProfileCache(
    path.join(app.getPath("userData"), "cache", "templates"),
    TemplateIndexSchema,
    TEMPLATE_FILE_NAME,
  );
  const templateTag = readIndexTag(BUNDLED_TEMPLATES, TemplateIndexSchema);
  const templateSync = new ProfileSyncService(
    templateCache,
    () =>
      officialFolder(templateCache, BUNDLED_TEMPLATES, templateTag, "mapping")
        .loaded,
    { applicationTag: templateTag, sync: new TemplateRepositorySync() },
  );
  await templateSync.start();

  // Printer > Refresh Profiles checks the three lists (ADR-033, D7) and
  // the mapping files (lot 148)
  const printerIPC = new PrinterIPC(printerService, profileSync, {
    materials: materialSync,
    filaments: filamentSync,
    templates: templateSync,
  });
  printerIPC.register();

  const materialIPC = new MaterialIPC(materialService);
  materialIPC.register();

  const filamentIPC = new FilamentIPC(filamentService);
  filamentIPC.register();

  const presetLoader = new PresetLoader();
  loadPresets(presetLoader);

  // Lot 126 (ADR-042): the presets of the user, <user data folder>/presets/
  const userPresetManager = new UserPresetManager();
  loadUserPresets(userPresetManager);

  const presetIPC = new PresetIPC(presetLoader, userPresetManager);
  presetIPC.register();

  // Lot 131 (ADR-043): files of the profiles of the user (.wyprofiles)
  const profileFileIPC = new ProfileFileIPC({
    printers: printerService,
    filaments: filamentService,
    presets: userPresetManager,
  });
  profileFileIPC.register();

  // User preferences: settings.json in the user data folder
  // (Windows: %APPDATA%\SlicyWeb), separate from WYPROJ project files
  // (USER_SETTINGS_SPEC.md, Storage Location).
  const settingsStorage = new SettingsStorage(
    path.join(app.getPath("userData"), "settings.json"),
  );
  const storageService = new StorageService(
    new StorageManager(settingsStorage),
  );

  const settingsIPC = new SettingsIPC(storageService);
  settingsIPC.register();

  const storageIPC = new StorageIPC();
  storageIPC.register();

  // Projects (Phase 13, ADR-038): the copy of the automatic save in
  // <user data folder>/recovery (Windows: %APPDATA%\SlicyWeb\recovery),
  // the recent projects in settings.json.
  projectIPC = new ProjectIPC({
    recoveryFolder: path.join(app.getPath("userData"), RECOVERY_FOLDER),
    recentProjects: new RecentProjectsStorage(settingsStorage),
  });
  projectIPC.register();

  // Export to the target slicer (Phase 14, ADR-040): the mapping files
  // downloaded (lot 148), then those of data/templates/ (read only); the
  // Save dialog proposes the folder of the project
  const openedProjects = projectIPC;
  const exportIPC = new ExportIPC({
    templatesFolder: () => templateFolders(templateCache, templateTag),
    projectPath: (token) => openedProjects.pathOf(token),
  });
  exportIPC.register();

  // The .wyproj file of the command line (double-click in Windows), and
  // the search for a new version (lot 154, decision 160)
  const appIPC = new AppIPC({
    version: __SLICYWEB_VERSION__,
    stateFile: path.join(app.getPath("userData"), UPDATE_STATE_FILE),
    launchFile: projectFileFromArgs(process.argv.slice(1)),
    // The bar "SlicyWeb X is installed." (lot 157, decision 165 Q11 A)
    lastVersionFile: path.join(app.getPath("userData"), LAST_VERSION_FILE),
  });
  appIPC.register();
}

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1600,
    height: 900,
    minWidth: 1280,
    minHeight: 720,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      // No spell checker (lot 160): see disableSpellChecker
      spellcheck: false,
    },
  });

  mainWindow.once("ready-to-show", () => {
    mainWindow?.show();
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    void mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    void mainWindow.loadFile(
      path.join(__dirname, "../renderer/index.html"),
    );
  }

  mainWindow.on("closed", () => {
    mainWindow = null;

    // A normal close: the copy of the automatic save is no longer needed
    // (the window asked to save the changes first; lot 111, Q18 A). A
    // forced close keeps it for the recovery at the next start (Q19 A).
    try {
      projectIPC?.discardRecovery();
    } catch (error) {
      console.warn("The copy of the automatic save was not removed.", error);
    }
  });
}

/**
 * No spell checker (lot 160, ADR-046 subject 6, decision 167 Q4 A): with
 * a language, Chromium downloads its dictionaries from a Google server
 * (redirector.gvt1.com) at the first window, even when the window has no
 * spell checker. No data leaves the PC except for GitHub: no language,
 * so nothing is downloaded.
 */
function disableSpellChecker(): void {
  session.defaultSession.setSpellCheckerEnabled(false);
  session.defaultSession.setSpellCheckerLanguages([]);
}

app.whenReady().then(async () => {
  if (!firstInstance) {
    return;
  }

  disableSpellChecker();

  // Register all IPC handlers
  await registerIPCHandlers();

  // Create application window
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
