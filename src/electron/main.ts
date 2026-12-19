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
import { RecentProjectsStorage } from "../storage/RecentProjectsStorage";

import { ExportIPC } from "./ipc/ExportIPC";
import { ProjectIPC } from "./ipc/ProjectIPC";
import { ProfileFileIPC } from "./ipc/ProfileFileIPC";
import { AppIPC } from "./ipc/AppIPC";
import { projectFileFromArgs } from "./LaunchFile";
import { registerSharedHandlers, sharedFolders } from "./SharedHandlers";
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
 * Folder of the profiles shipped with SlicyWeb (data/, read only). The main
 * process runs from dist/electron/; electron-builder.json packs data/ with
 * dist/.
 */
const DATA_FOLDER = path.join(__dirname, "../../data");

async function registerIPCHandlers(): Promise<void> {
  // Profiles, preferences and storage: the same as the online version
  // (lot 171, ADR-048)
  const shared = await registerSharedHandlers(
    sharedFolders(DATA_FOLDER, app.getPath("userData")),
  );

  // Lot 131 (ADR-043): files of the profiles of the user (.wyprofiles)
  const profileFileIPC = new ProfileFileIPC({
    printers: shared.printerService,
    filaments: shared.filamentService,
    presets: shared.userPresetManager,
  });
  profileFileIPC.register();

  // Projects (Phase 13, ADR-038): the copy of the automatic save in
  // <user data folder>/recovery (Windows: %APPDATA%\SlicyWeb\recovery),
  // the recent projects in settings.json.
  projectIPC = new ProjectIPC({
    recoveryFolder: path.join(app.getPath("userData"), RECOVERY_FOLDER),
    recentProjects: new RecentProjectsStorage(shared.settingsStorage),
  });
  projectIPC.register();

  // Export to the target slicer (Phase 14, ADR-040): the mapping files
  // downloaded (lot 148), then those of data/templates/ (read only); the
  // Save dialog proposes the folder of the project
  const openedProjects = projectIPC;
  const exportIPC = new ExportIPC({
    templatesFolder: shared.templateFolders,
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
