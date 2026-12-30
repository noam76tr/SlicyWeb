# SlicyWeb SMART SLICER

# API SPECIFICATION


Version: 2.18.0

Status: Approved

Priority: High

---


# Purpose

This document defines all internal and external APIs used by the project.

The objectives are:

- Standardized communication
- Consistent data exchange
- Reliable integrations
- Future scalability
- Secure external access

This document serves as the reference for:

- Internal Services
- Local Storage
- Cache
- Repositories
- RepositorySync
- Remote Sources
- Future Online Services

---

# API Philosophy

The project follows:

```text
Local First
↓
Cache
↓
Repositories
↓
RepositorySync
↓
Remote Sources
```

The application must always prioritize local data.

Remote requests should only occur when necessary.

RepositorySync is the only authorized access layer to external sources.

Remote data must be validated before it is stored or consumed.

---

# API Governance

All API modifications must comply with:

```text
DOMAIN_BOUNDARIES.md
DOMAINS_DEPENDENCY_MATRIX.md
FILE_OWNERSHIP_MATRIX.md
PROJECT_IMPACT_MATRIX.md
CHANGE_CLASSIFICATION_RULES.md
CHANGE_VERIFICATION_CHECKLIST.md
DOCUMENT_UPDATE_MATRIX.md
CROSS_DOCUMENT_DEPENDENCIES.md
```

Purpose:

```text
Protect API Consistency
Prevent Breaking Changes
Maintain Compatibility
Control API Evolution
Protect Domain Boundaries
Standardize Validation
Protect RepositorySync Access Rules
```

---

# API Categories

The system uses:

```text
Internal APIs
Repository APIs
RepositorySync APIs
Profile APIs
Cache APIs
Security Validation APIs
Future Cloud APIs
```

Repository APIs are responsible for local data access.

RepositorySync APIs are responsible for remote synchronization only.

Direct access to Remote Sources outside RepositorySync is forbidden.

---

# API Ownership Rules

Every API belongs to a domain.

Ownership must follow:

```text
FILE_OWNERSHIP_MATRIX.md
DOMAIN_BOUNDARIES.md
```

Cross-domain API modifications require impact analysis.

Ownership must be verified before modifying shared APIs.

RepositorySync APIs are owned by the RepositorySync domain.

Remote Source access is never owned by the GUI, Viewport, Analysis, Recommendation, or Optimization domains.

---

# API Architecture

```text
GUI
↓
IPC / Internal API
↓
Services
↓
Repositories
├── Local Storage / Cache
└── RepositorySync
    ↓
    Remote Sources
```

The architecture must always respect this order.

Required flow:

```text
Renderer
↓
IPC Layer
↓
Service Layer
↓
Repository Layer
├── Local Storage / Cache
└── RepositorySync
    ↓
    Remote Sources
```

Direct access that bypasses IPC, Services, Repositories, or RepositorySync is prohibited.

---

# IPC API

Purpose:

Electron Renderer ↔ Main communication.

Endpoints:

```text
ProjectIPC
StorageIPC
ImportIPC
SettingsIPC
PrinterIPC
MaterialIPC
FilamentIPC
AppIPC
```

Communication flow:

```text
Renderer
↓
IPC Layer
↓
Services
↓
Repositories
```

The IPC layer must never access Remote Sources directly.

The IPC layer must never contain business logic.

The IPC layer must validate incoming and outgoing payloads.

---

## SettingsIPC Channels

User preferences (DATA_SCHEMA.md, User Preferences Schema), stored in settings.json by StorageService (USER_SETTINGS_SPEC.md, Storage Location).

| Channel | Payload | Response data |
|---|---|---|
| `settings:get` | none | `{ settings }` |
| `settings:update` | partial preferences (`theme`, `language`, `units`, `printer` with all of its fields, `material` with all of its fields: defaultMaterial, defaultFilament, autoloadLastMaterial; `cost`, `project` and `layout` with all of their fields: `layout.objectGap`, 0 to 50 mm, since DATA_SCHEMA.md 3.17.0, lot 114); unknown fields refused, `gui` too since DATA_SCHEMA.md 3.12.0 (lot 95: the tab of the Properties Panel is no longer saved), `files` too (written by the main process only, lot 111) | `{ settings }` |
| `settings:reset` | none | `{ settings }` (default preferences) |
| `settings:theme` | `{ theme }`: dark, light or system | `{ settings }` |
| `settings:language` | `{ language }`: en, fr or he | `{ settings }` |

`settings` is always the complete stored preferences after the operation. Payloads are validated by src/schemas/UserPreferencesSchema.ts; an invalid payload returns `success: false` with the validation errors and changes nothing.

The renderer reads the saved language at start (`settings:get`) and saves each language change (`settings:language`) through src/gui/components/I18nProvider.tsx.

---

## PrinterIPC Channels

Printers (DATA_SCHEMA.md, Printer Schema), loaded at start by the main process (DECISIONS.md, ADR-032, D4): PrinterService reads the profile files of data/printers/ (Official) and of the printers/ folder of the user data folder (Local Custom), validates them (Repository Data Schema envelope, PrinterSchema) and keeps the valid ones. The renderer reads no profile file.

| Channel | Payload | Response data |
|---|---|---|
| `printer:getAll` | none | `{ printers, userPrinterIds, profiles }`: userPrinterIds = ids of the printers entered by the user (Local Custom); profiles = `{ origin, tag, checkedAt }` of the Official profiles in use: origin `repository` (cache of the SlicyWeb profile repository) or `application` (data/printers/), tag of their index.json (null when unknown), date of the last check of the repository (ISO 8601, null before the first one). Since 2.17.0 (lot 189, ADR-050) also `filamentSystems`: the filament systems of the printers (DATA_SCHEMA.md 3.32.0, Filament System Schema), one per printer that has a file, sorted by printer id; empty when none is loaded |
| `printer:get` | `{ printerId }` | `{ printer }`; unknown id: `success: false`, error `PRN_001 Printer Not Found` |
| `printer:count` | none | `{ count }` |
| `printer:add` | a printer (PrinterSchema); its id is ignored | `{ printer }`: the printer added, with the id chosen by the main process (`user_` + random UUID); same brand and model as a loaded printer: `PRN_006 Printer Already Exists` |
| `printer:update` | a printer (PrinterSchema) | `{ printer }`; unknown id: `PRN_001 Printer Not Found`; printer not entered by the user: `PRN_005 Printer Not Editable`; same brand and model as another printer: `PRN_006 Printer Already Exists` |
| `printer:remove` | `{ printerId }` | `{ printerId }`; unknown id: `PRN_001`; printer not entered by the user: `PRN_005` |
| `printer:refresh` | `{ force }` (boolean, default false); optional | `{ status, profiles }`: status `skipped` (checked less than 24 hours ago, force false), `upToDate` (same index.json, or profiles of the repository older than those of the application, which are kept), `updated` (new profiles kept in the cache and loaded), `notPublished` (the repository answers HTTP 404 for index.json or for a file at the tag: no version published yet, the profiles in use are kept; success true, no error) or `failed`; profiles as for printer:getAll. Since Phase 8 lot 72 also `materials` and `filaments`, each `{ status, profiles }` with the same statuses, for the check of the list of materials and of the list of filaments (status and profiles stay those of the printers). Since lot 148 also `templates`, `{ status, profiles }` for the check of the mapping files of the slicers (ADR-046 Q11 A). Since 2.17.0 (lot 189, ADR-050) also `filamentSystems`, `{ status, profiles }` for the check of the filament systems (folder filament-systems/). A failed check of any list returns `success: false` with `SYNC_001 Repository Synchronization Failed` (cache not written), `SYNC_002 Remote Source Unavailable`, `SYNC_003 Remote Source Timeout` or `SYNC_004 Remote Data Validation Failed`, and the profiles in use are kept |

100 printers of the user at most (2.6.0, lot 131, decision 142): printer:add past the limit returns `PRN_007 Printer Not Saved (LIMIT)` and changes nothing.

A value of motion or thermal of a printer may be null (unknown, never 0). An invalid payload returns `success: false` with the validation errors ("path: message"); for printer:add and printer:update, the default nozzle must be one of the nozzles of the printer. A refused profile file (PRN_002) is left out of the printers and reported in the log of the main process.

printer:add, printer:update and printer:remove change only the printers entered by the user (Local Custom, Phase 7 lot 61): the main process writes or deletes their file in the printers/ folder of the user data folder (one file per printer, Repository Data Schema envelope, source Local Custom), then changes the printers. A file that cannot be written or deleted returns `PRN_007 Printer Not Saved`, and nothing is changed. The renderer never gives a path.

printer:refresh checks the SlicyWeb profile repository (DECISIONS.md, ADR-032, D5; Phase 7 lot 62): the main process downloads index.json from the main branch, then each profile at the tag named by the index (SECURITY_SPEC.md, Printer Profile Download), keeps them in the cache of the user data folder and loads them in place of data/printers/. The renderer asks for a check at start when the setting printer.autoCheckProfiles is true (force false: at most once every 24 hours) and with Printer > Refresh Profiles (force true). The profiles of the repository are used only when their tag (vX.Y.Z) is the same as, or more recent than, the tag of data/printers/index.json. After `updated`, the renderer reads the printers again. Printers entered by the user are never changed. Since Phase 8 lot 72 (ADR-033, D7), the same call checks the materials and the filaments (folders materials/ and filaments/ of the repository, SECURITY_SPEC.md, Material and Filament Profile Download), each list on its own, with its own cache, its own 24 hours and the tag of data/materials/index.json or data/filaments/index.json; errors lists the errors of the failed lists once each. After `updated` of the materials or of the filaments, the renderer reads both lists again (material:getAll, filament:getAll); filaments entered by the user are never changed. Since lot 148 (ADR-046, Q8 to Q11): every list is accepted only with a valid index.json.sig (SECURITY_SPEC.md, Profile Repository Signature; otherwise SYNC_004), and the same call checks the mapping files of the slicers (folder templates/, SECURITY_SPEC.md, Mapping File Download), with their own cache and the tag of data/templates/index.json; an `updated` of the mapping files counts in the message of Refresh Profiles, and the next export reads them (the renderer reads no mapping file). Since 2.17.0 (lot 189, Phase 20 subject 1, ADR-050): the same call checks the filament systems of the printers (folder filament-systems/, SECURITY_SPEC.md, Filament System Download), with their own cache (cache/filament-systems/) and the tag of data/filament-systems/index.json; after `updated`, the renderer reads the printers again (printer:getAll gives the filament systems). No channel is added (48). The details of a failure (file, HTTP status) go to the log of the main process, never a local path.

---

## MaterialIPC Channels

Materials (DATA_SCHEMA.md, Complete Material Schema), loaded at start by the main process (DECISIONS.md, ADR-033, D6; Phase 8 lot 68): MaterialService reads the profile files of data/materials/ (Official), validates them (Repository Data Schema envelope, MaterialSchema; the four temperatures are required for a shipped material) and keeps the valid ones. The renderer reads no profile file.

| Channel | Payload | Response data |
|---|---|---|
| `material:getAll` | none | `{ materials }` |

A value of a material may be null (not published, never 0). A refused profile file (MAT_002) is left out of the materials and reported in the log of the main process.

---

## FilamentIPC Channels

Filaments (DATA_SCHEMA.md, Filament Schema), loaded at start by the main process (DECISIONS.md, ADR-033, D6; Phase 8 lot 68): FilamentService reads the profile files of data/filaments/ (Official), then of the filaments/ folder of the user data folder (Local Custom), validates them (Repository Data Schema envelope, FilamentSchema; a shipped filament has its four temperatures, and its color and price per kg are null) and keeps the valid ones. A filament of the user never replaces an Official filament with the same id. The renderer reads no profile file.

| Channel | Payload | Response data |
|---|---|---|
| `filament:getAll` | none | `{ filaments, userFilamentIds }`: userFilamentIds = ids of the filaments entered by the user (Local Custom) |
| `filament:add` | a filament (FilamentSchema); its id is ignored | `{ filament }`: the filament added, with the id chosen by the main process (`user_` + random UUID without dashes); same brand, name and color as a loaded filament: `FIL_004 Filament Already Exists` |
| `filament:update` | a filament (FilamentSchema) | `{ filament }`; unknown id: `FIL_001 Filament Not Found`; filament not entered by the user: `FIL_003 Filament Not Editable`; same brand, name and color as another filament: `FIL_004 Filament Already Exists` |
| `filament:remove` | `{ filamentId }` | `{ filamentId }`; unknown id: `FIL_001`; filament not entered by the user: `FIL_003` |

100 filaments of the user at most (2.6.0, lot 131, decision 142): filament:add past the limit returns `FIL_005 Filament Not Saved (LIMIT)` and changes nothing.

density, pricePerKg, the values of temperature and of manufacturerSettings of a filament may be null (not published, never 0). An invalid payload returns `success: false` with the validation errors ("path: message"). A refused profile file (FIL_002) is left out of the filaments and reported in the log of the main process.

filament:add, filament:update and filament:remove change only the filaments entered by the user (Local Custom, Manage Filaments, Phase 8 lot 71): the main process writes or deletes their file in the filaments/ folder of the user data folder (one file per filament, Repository Data Schema envelope, type filament, source Local Custom), then changes the filaments. The brand, name and color are compared with case and outer spaces ignored; a filament without color has the color null. A file that cannot be written or deleted returns `FIL_005 Filament Not Saved`, and nothing is changed. The renderer never gives a path.

---

## PresetIPC Channels

Print presets (DATA_SCHEMA.md 3.10.0, Print Preset Schema), loaded at start by the main process (DECISIONS.md, ADR-035, D4; Phase 10 lot 86): PresetLoader reads the preset files of data/presets/ (Official), validates them (Repository Data Schema envelope of type preset, PresetSchema strict) and keeps the valid ones, in the order of their file names. No synchronization in Phase 10; the presets of the user since 2.5.0 (below). The renderer reads no preset file.

| Channel | Payload | Response data |
|---|---|---|
| `preset:getAll` | none | `{ presets, userPresets }`: userPresets (2.5.0) = the presets of the user (User Preset Schema), by name |
| `preset:add` | a preset of the user without its id (UserPresetSchema without id) | `{ preset }`: the preset added, with the id chosen by the main process (`user_` + random UUID without dashes); the same name as another preset of the user (case ignored): `PRE_004 Preset Name Already Used`; 100 presets already: `PRE_005 Preset Not Saved (LIMIT)` |
| `preset:update` | a preset of the user (UserPresetSchema) | `{ preset }`; unknown id: `PRE_001 Preset Not Found`; a shipped preset: `PRE_003 Preset Not Editable`; same name as another preset of the user: `PRE_004` |
| `preset:remove` | `{ presetId }` | `{ presetId }`; unknown id: `PRE_001`; a shipped preset: `PRE_003` |

A refused preset file (SCH_001) is left out of the presets and reported in the log of the main process (PRINT_PRESETS_SPEC.md 1.3.1, Shipped Presets).

Presets of the user (2.5.0, Phase 15 lot 126, Preset Library; DECISIONS.md, ADR-042; PRINT_PRESETS_SPEC.md 1.5.0): read at start by the main process (UserPresetManager) from the presets/ folder of the user data folder (one file per preset, Repository Data Schema envelope, type preset, source Local Custom). A refused file (PRE_002: not valid, the same id or name twice, more than 100) is left out and reported in the log of the main process. preset:add, preset:update and preset:remove write or delete the file of the preset first, then change the presets; a file that cannot be written or deleted returns `PRE_005 Preset Not Saved` (the reason is a system code, never a path), and nothing is changed. An invalid payload returns `success: false` with the validation errors ("path: message"). The shipped presets are never changed. The renderer never gives a path.

---

## ProfileFileIPC Channels

Files of profiles of the user (2.6.0, Phase 15 lot 131, Import And Export Of Profiles; DECISIONS.md, ADR-043; DATA_SCHEMA.md 3.24.0, Profile File Schema; IMPORT_EXPORT_SPEC.md 3.9.0, Profile Files; src/electron/ipc/ProfileFileIPC.ts). The Windows dialogs, the reading and the writing of the files are done by the main process only; the window knows a file read only by a token (SECURITY_SPEC.md 2.4.0, Profile Files Chosen By The User).

| Channel | Payload | Response data |
|---|---|---|
| `profile:export` | `{ selection: { printerIds, filamentIds, presetIds }, texts: { title, filterName, defaultName } }` (texts of the Save dialog, translated by the window) | `{ fileName, count }`: the file written (.wyprofiles added when missing) and the number of profiles in it; dialog cancelled: `{ canceled: true }`. Only the profiles of the user are written; an id of SlicyWeb or unknown is ignored; nothing left: `success: false` |
| `profile:read` | `{ texts: { title, filterName } }` (Open dialog) or `{ filePath }` (absolute path of a .wyprofiles dropped on the view) | `{ token, fileName, entries }`; dialog cancelled: `{ canceled: true }`. entries = `[{ index, kind, name, status, refusal, detail }]`: kind printer, filament, preset or null; status new, identical, different or refused; refusal invalid, official, duplicate, limit or null; detail the first error of the schema ("path: message") or null. Nothing is written |
| `profile:import` | `{ token, choices: [{ index, action }] }`: action import (a new profile), replace or keepBoth (a different profile) | `{ summary: { added, replaced, skipped, failed } }`: failed = `[{ index, name, code, limit }]`, the profiles not written, with the code of their manager (PRN, FIL or PRE) and limit true when the limit of 100 was reached; skipped = the other profiles of the file. The token is used once; an unknown token: `success: false` |

Errors: `success: false`, `errors: ["PRF_00X Name (reason)"]`, `data: { code }` with code PRF_001 (file not read), PRF_002 (another extension, another format, a newer major version), PRF_003 (over 5 MB or 300 profiles) or PRF_005 (file not written) (ERROR_CODES_SPEC.md 2.14.0); the reason is a system code or a field, never a path. An invalid payload returns `success: false` with `data: { code: null }` without throwing. One file read is kept at a time: a new profile:read replaces the token. Each profile is written as a profile entered by the user (Local Custom) through PrinterService, FilamentService or UserPresetManager: an existing id of the user is replaced (update), a new id keeps the id of the file, "Keep both" gives a new id chosen by the main process; a name already taken gets "(2)", "(3)"…

---

## ProjectIPC Channels

Projects (DATA_SCHEMA.md 3.16.0, Project File; IMPORT_EXPORT_SPEC.md 3.2.0; DECISIONS.md, ADR-038; Phase 13 lot 111). The Windows dialogs, the reading and the writing of the files are done by the main process only (src/electron/ipc/ProjectIPC.ts). The window never sends a path to write: an opened or saved project is known by a token (random UUID) kept by the main process with its path; a new token is given at each opening and each Save As. Every file read is validated in full (ProjectManager, WYPROJImporter) before it is sent to the window.

A project read is sent as `{ project, meshes, token, projectName, recentProjects }`: project without the meshData of its objects; meshes = the triangles of each object as a Float32Array, by objectId; projectName = the file name without .wyproj.

content (sent by the window) = `{ objects, meshes, analysis, recommendations, printer, material, filament, targetSlicer, userPresets }`: userPresets (2.5.0, optional) = the presets of the user its objects use, copied in the file only for the objects that use them (DATA_SCHEMA.md 3.23.0); meshes as Float32Array by objectId; printer, material and filament are the profiles of the project or null; targetSlicer is a Target Slicer Value or null (DATA_SCHEMA.md 3.18.0; lot 117, optional for a window of an older version); filamentSlots (2.18.0, lot 190, optional) the slots of the filaments of the project, 64 at most (DATA_SCHEMA.md 3.33.0, Filament Slot Schema), and each object may carry filamentSlot and parts. identity = `{ projectId, createdAt }` of the project opened or saved, or null for a new project.

| Channel | Payload | Response data |
|---|---|---|
| `project:open` | `{ dialog: { title, filterName } }` (texts of the Open dialog, translated by the window) | a project read; dialog cancelled: `{ cancelled: true }` |
| `project:openRecent` | `{ index }` (0 to 9, number in the list of recent projects) | a project read; file not found: `PROJ_001`, and the file leaves the list |
| `project:openPath` | `{ filePath }` (absolute path of a .wyproj dropped on the view) | a project read; another file or a relative path: `PROJ_002` |
| `project:save` | `{ token, content, identity }` | `{ saved, token, recentProjects }`: saved = `{ projectId, createdAt, updatedAt, projectName }`; unknown token: `PROJ_002` |
| `project:saveAs` | `{ content, identity, suggestedName, dialog }` | `{ saved, token, recentProjects }` with a new token; .wyproj added when missing; dialog cancelled: `{ cancelled: true }` |
| `project:recent` | none | `{ recentProjects }`: `[{ name, path }]`, the most recent first |
| `project:clearRecent` | none | `{ recentProjects: [] }` |
| `project:autosave` | `{ content, identity, token, projectName }` (token null for a project never saved) | `{ savedAt }`: the copy of the automatic save is written in the recovery folder of the user data folder |
| `project:recovery` | `{ action: "check" }` | `{ available: true, projectName, savedAt }`, or `{ available: false, quarantined }` (quarantined: an invalid copy was moved to recovery/quarantine) |
| `project:recovery` | `{ action: "restore" }` | a project read (project, meshes, projectName) with the token of the file of the project, or null |
| `project:discardRecovery` | none | `{}`: the copy is removed |

Errors: `success: false`, `errors: [message]`, `data: { code, params }` with code PROJ_001 to PROJ_005 (ERROR_CODES_SPEC.md 2.8.0). An invalid payload returns PROJ_002 without throwing. A save adds the file to the recent projects and removes the copy of the automatic save. The main process removes the copy when the window is closed normally (after the question "Save the changes?").

---

## ExportIPC Channels

Export to a target slicer (Phase 14, lot 117; SLICER_EXPORT_SPEC.md 2.1.0; DECISIONS.md, ADR-040; src/electron/ipc/ExportIPC.ts). The mapping file is read and validated, the Save dialog is opened and the files are written by the main process only. The window never sends a path: the main process gives an export id (random UUID) for the 3MF written.

request (sent by the window) = `{ slicer, name, objects, hiddenCount, printer, material, filament }`: slicer a Target Slicer Value; name the name proposed for the files (the project, otherwise the first object, at most 200 characters; the main process removes the extension .stl or .3mf of the file of an object, 2.4.1, lot 121); objects the visible objects, 1 to 500, each `{ objectId, name, transform, positions, recommendation }` with positions the triangles as a Float32Array (9 finite numbers per triangle, 20 000 000 triangles at most in all) and recommendation the Recommendation Schema or null; hiddenCount the number of hidden objects; printer, material (Printer Schema, Complete Material Schema) and filament (Filament Schema or null) selected. Each object is validated strictly.

supports (2.15.0, lot 182, Phase 19 subject 3, ADR-049; SLICER_EXPORT_SPEC.md 2.7.0, Support Zones): each object may carry `supports: { enabled, zones, blocked, onPart }`: enabled true when the supports of the object are on and at least one zone is kept; zones the zones kept (chosen by SlicyWeb with the corrections of the user), blocked the zones left without support, each zone a Uint32Array of triangle indices; onPart true when a zone kept is on the part itself. 100 000 zones at most in each list; every index must be below the number of triangles of positions, otherwise the request is refused as any invalid request. Without the field (an older window), the export uses the automatic supports of the slicer, as before. No channel is added (48).

filamentSlots (2.18.0, lot 190, Phase 20 subject 2, ADR-050; SLICER_EXPORT_SPEC.md 2.9.0, Filament Slots): with two slots or more, the request carries `filamentSlots`, 2 to 64 entries `{ material, filament, color, colorName, values }`: slot 1 is the material and the filament of the request; material a Complete Material Schema or null (not chosen: EXP_020 stops the export); color "#RRGGBB"; colorName the name shown (the name given, or the name of the color of SlicyWeb translated by the window, or the color); values `{ temperature: { nozzle, bed }, cooling: { fanSpeed, minimumLayerTime }, retraction: { distance, speed } }` computed by the window (RecommendationEngine.filamentValues) or null. Each object may carry `filamentSlot` (from 1) and `parts` (2 to 1000 `{ name, triangleStart, triangleCount, filamentSlot }`, one after the other, ending at the last triangle of positions); a slot above the number of slots, or parts not valid, refuse the request as any invalid request. The window sends only the slots the printer accepts; an object of a slot beyond takes the last one. The check gives the same fields; the report gives `filamentSlots`: `{ slot, material, color, colorName, profile }` of each slot to choose in the slicer (empty with one slot, and for Cura when the plate is printed with one filament, EXP_019). Without the fields (one slot), the export is the one of before. No channel is added (48).

| Channel | Payload | Response data |
|---|---|---|
| `export:slicer` | `{ action: "check", request, projectToken }` | `{ check }`: `{ errors, warnings, versions, printerProfile, filamentProfile }`; nothing is written |
| `export:slicer` | `{ action: "export", request, projectToken, dialog: { title, filterName } }` | the plate is checked again; a rule failed: `{ blocked: true, errors }` and no dialog; dialog cancelled: `{ cancelled: true }`; otherwise `{ report, exportId }` (the Export Report: files, folder, objects, profiles, warnings, manualSettings) |
| `export:showInFolder` | `{ exportId }` | `{}`: the folder window of Windows opens with the 3MF selected; an unknown id: EXP_006 |

projectToken is the token of the project opened or saved (ProjectIPC Channels), or null: the folder proposed is the folder of the last export of the session, otherwise the folder of the project, otherwise Documents. .3mf is added when missing; the profiles are written next to the 3MF (2.14.0, lot 181: one filament profile for OrcaSlicer and Bambu Studio, the stable profile for Cura).

manualSettings (2.4.0, lot 119; SLICER_EXPORT_SPEC.md 2.3.0, Prusa Family): the settings of the whole plate to set by hand in the slicer, each `{ setting, value }`: setting one of nozzleTemperature, bedTemperature, fanSpeed, minimumLayerTime, retractionDistance, retractionSpeed, travelSpeed (value a number, in °C, %, s, mm or mm/s) or skirt, vaseMode (value true or false). Empty for every slicer but PrusaSlicer. The window validates the report with Zod (SlicerExportService). Since 2.14.0 (lot 181, decision 187 Q23 A): for PrusaSlicer, only `{ setting: "vaseMode", value: true }` when every object is a vase, otherwise empty; the other settings stay in the union for compatibility, unused.

Zero setting (2.14.0, lot 181, ADR-049; SLICER_EXPORT_SPEC.md 2.6.0), fields added to the Export Report: profileFingerprint, for Cura the fingerprint of the values of the stable profile (8 hexadecimal digits), null for the other slicers or without profile; printer, the brand and model of the printer of SlicyWeb; material, the brand and name of the filament, or the name of the material without filament (both shown in the steps of PrusaSlicer). presetName: for Cura, the name of the stable profile of the printer, the filament and the layer height (its file is "<presetName>.curaprofile"); otherwise "<name> - SlicyWeb". processProfile: for OrcaSlicer and Bambu Studio, the name of the process of the slicer to choose (no process profile is written any more); null for Cura and PrusaSlicer. The window compares profileFingerprint with export.curaProfiles (DATA_SCHEMA.md 3.30.0) and saves the list with settings:update.

cutDepth (2.7.0, lot 139, ADR-045; SLICER_EXPORT_SPEC.md 2.4.0, Sunk Objects): in each object of the report, the depth in mm cut from an object sunk under the plate, or null for an object on the plate. A sunk object whose cut cannot be closed blocks the export: EXP_018 in errors (check and export).

expert (2.16.0, lot 183, Phase 19 subject 4, ADR-049; SLICER_EXPORT_SPEC.md 2.8.0, Expert Settings): in each object of the report, the expert settings written for it in the chosen slicer, in this order, each one of seamCorner, seamBack, scarf, variableLayers, ironing, strongerWalls, smallPart, preciseWall (EXPERT_CODES); an empty list when none (vase mode, no recommendation). Only those the slicer received: no scarf or preciseWall for Bambu Studio, preciseWall for OrcaSlicer only, variableLayers for Cura only when every object has them, and not for PrusaSlicer when the object has tree supports (organic in PrusaSlicer, refused with variable layers; lot 183 v2). The request does not change: the settings are computed from the triangles and the recommendation already sent.

An error and a warning are `{ code, severity, key, params }`: code EXP_001 to EXP_018 (ERROR_CODES_SPEC.md 2.16.0), key the translation key of the message, params the names and values it shows.

Errors: `success: false`, `errors: [message]`, `data: { code, params }` with code EXP_001, EXP_005 or EXP_006. An invalid payload returns EXP_006 without throwing.

---

## AppIPC Channels

The application itself (2.9.0, Phase 16 subject 4, lot 154, ADR-046; decision 160 of Noam; src/electron/ipc/AppIPC.ts): the project file given by Windows, and the search for a new version of SlicyWeb (DATA_SCHEMA.md 3.27.0, Application Update Schema; SECURITY_SPEC.md, Application Update Check). The Help menu (2.10.0, subject 5, lot 157; decision 165 of Noam, Q11, Q13, Q14 A): the versions and the bar "SlicyWeb X is installed.", and two places opened outside SlicyWeb (DATA_SCHEMA.md 3.28.0, Last Version File; SECURITY_SPEC.md, Help Menu).

| Channel | Payload | Response data |
|---|---|---|
| `app:launchFile` | `{}` | `{ filePath }`: the .wyproj of the command line at the start (double-click in Windows), an existing file, given once; then `null` |
| `update:check` | `{ force }` | `{ result }`: the Update Check Result. force false (the start): skipped within 24 hours of the last search; force true (Help > Check For Updates): a search now |
| `update:download` | `{}` | `{}`: the page of the version found by the last search (available) opens in the browser; no version found: an error. The window never gives an address |
| `app:info` | `{}` | `{ version, electron, chrome, node, newlyInstalled }` (2.10.0, lot 157): the version of SlicyWeb and of Electron, Chromium and Node.js; newlyInstalled true at the first start of a version newer than the one written in last-version.json (read once at start, the same answer until the next start; no file or an unreadable file: false) |
| `app:open` | `{ target }` | `{}` (2.10.0, lot 157): target `releases` opens https://github.com/noam76tr/slicyweb-releases/releases in the browser; `chromiumLicenses` opens LICENSES.chromium.html of the installation folder with its program (missing: an error). `site` (2.13.0, lot 177, decision 183 Q39 A) opens SlicyWeb online (https://slicyweb.pages.dev/, SITE_URL of HelpConstants.ts) in the browser. Only these three targets: the window never gives an address or a path |

Receive channel (main process to the window, `on`): `app:openFile` with `{ filePath }`, the .wyproj of a second start of SlicyWeb (one SlicyWeb at a time, Q1 A); the window opens it like a recent project, after "Save the changes?" when the project is modified.

Errors: `success: false`, `errors: [message]` (an invalid payload, no version found). The search itself never fails: a network error is the result unreachable.

---

## Online Version Bridge

In the site of the online version (2.11.0, lot 171; DECISIONS.md, ADR-048; decision 175 Q24 A), window.slicyWeb is given by src/web/WebBridge.ts: platform "web", isElectron false, the same version. invoke accepts the same INVOKE_CHANNELS and calls the same handlers as the main process, with the same payloads and the same answers; the request and the answer are copied (structuredClone). The handlers shared with Windows are registered by src/electron/SharedHandlers.ts: import, printer (with printer:refresh), material, filament, preset, settings, storage.

Answers proper to the site, subject 1 (src/web/WebAppIPC.ts):

| Channel | Response data in the site |
|---|---|
| `app:launchFile` | `{ filePath: null }`: no file given by the system |
| `update:check` | `{ result: { status: "skipped", current } }`: no search for a new version on the site (Q20 A) |
| `update:download` | an error |
| `app:info` | `{ version, electron: "", chrome: "", node: "", newlyInstalled: false }`; Help > About and Copy Information read the browser and its version in the page (2.12.1, lot 174, Q29 A): no channel added |
| `app:open` | `releases` (and `site`, 2.13.0) opens its page in a new tab; `chromiumLicenses`: an error |

Files of the computer, subject 2 (2.12.0, lot 172; decision 175 Q12 to Q17, Q23 A; src/web/WebFiles.ts): the handlers of Windows for projects (ProjectIPC), export (ExportIPC) and profile files (ProfileFileIPC) are registered in the site too, with the same channels, payloads and answers; every channel of the allow list has its handler. A file chosen by the user has a path of the file system of the page, /files/<id>/<name of the file> (the window sees it only in the recent list, never shown):

| Step | Chrome and Edge (File System Access) | Firefox and Safari |
|---|---|---|
| Open dialog (project:open, profile:read) | the Open window of the browser; the file is read and put at its path for the handler, then removed after the channel | the file dialog of the browser (file input); the same |
| Save dialog (project:saveAs, profile:export) | the Save window of the browser, the name proposed by the handler; the file written by the handler is written to the file chosen | no window: the file written by the handler is downloaded, with the name proposed |
| project:save | the same file of the computer (permission to write asked once); a project without a file of the computer (dropped, recovered) asks where to save it, once | downloaded again, with the same name |
| export:slicer | downloaded, 1 to 3 files (Q14 A); since 2.18.0 the 3MF and one filament profile per slot of the filaments (lot 190) | the same |
| export:showInFolder | does nothing (the window shows no folder and no button) | the same |
| project:recent, project:openRecent | the projects opened or saved; the file of each one is kept by the browser (IndexedDB) and asked for permission again when opened; permission refused: `{ cancelled: true }` | always `{ recentProjects: [] }` |
| project:autosave, project:recovery | the copy of the automatic save is kept in the browser (/userData/recovery), offered at the next start (Q17 A) | the same |

Before a channel, the files dropped are read; an answer of WebFiles (cancelled, permission refused) replaces the handler. After a channel, every file written under /files/ is sent (to the file of the computer, or downloaded) then removed from the page; a file not sent makes the channel fail with the code of the channel: PROJ_004 (project:save, project:saveAs), EXP_006 (export:slicer), PRF_005 (profile:export), `data { code, params: {} }`. send and on: the same allow lists; on app:openFile never calls back in the site. getPathForFile gives the path of a file dropped on the window (/files/<id>/<name>), read before the next channel.

---

## Allowed IPC Channels

The preload bridge (src/electron/preload.ts, window.slicyWeb) accepts only the channels of the allow list src/electron/ipc/IpcChannels.ts:

| Bridge method | Allow list | Channels |
|---|---|---|
| `invoke(channel, payload)` | INVOKE_CHANNELS | the channels registered with ipcMain.handle (48): `app:info`, `app:launchFile`, `app:open`, `export:showInFolder`, `export:slicer`, `filament:add`, `filament:getAll`, `filament:remove`, `filament:update`, `import:3mf`, `import:stl`, `import:validate`, `material:getAll`, `preset:add`, `preset:getAll`, `preset:remove`, `preset:update`, `printer:add`, `printer:count`, `printer:get`, `printer:getAll`, `printer:refresh`, `printer:remove`, `printer:update`, `profile:export`, `profile:import`, `profile:read`, `project:autosave`, `project:clearRecent`, `project:discardRecovery`, `project:open`, `project:openPath`, `project:openRecent`, `project:recent`, `project:recovery`, `project:save`, `project:saveAs`, `settings:get`, `settings:language`, `settings:reset`, `settings:theme`, `settings:update`, `storage:clear`, `storage:delete`, `storage:load`, `storage:save`, `update:check`, `update:download` |
| `send(channel, data)` | SEND_CHANNELS | none yet |
| `on(channel, callback)` | RECEIVE_CHANNELS | `app:openFile` (2.9.0, lot 154) |

Rules:

```text
invoke with a channel outside the allow list: the promise is rejected
send or on with a channel outside the allow list: an error is thrown
on returns a function that removes its listener
the callback of on receives the data only, never the Electron event
```

The model import does not use the channels import:stl, import:3mf and import:validate: the files chosen by the user are read and parsed in the renderer (DECISIONS.md, ADR-029). These channels stay registered for a later use.

A new IPC handler is added to the allow list in the same change. `npm run check:ipc` (scripts/build/check-ipc-channels.mjs) compares INVOKE_CHANNELS with the ipcMain.handle and this.handle registrations of src/electron/ipc/ (this.handle: helper of ProjectIPC, ExportIPC and AppIPC that calls ipcMain.handle).

---

# Internal API Rules

All internal APIs must:

```text
Be Typed
Be Validated
Be Documented
Be Testable
Use Defined Schemas
Follow Domain Boundaries
```

All payloads must be validated against:

```text
PrinterSchema
MaterialSchema
FilamentSchema
AnalysisSchema
RecommendationSchema
PrintPresetSchema
ErrorSchema
```

Validation is mandatory for:

```text
Requests
Responses
Imports
Repository Data
RepositorySync Results
Remote Data
IPC Payloads
Project Files
Cache Entries
```

Unvalidated payloads are forbidden.

---

# API Validation Rules

All API payloads must be validated using:

```text
Zod Schemas
```

Located in:

```text
src/schemas/
```

Validation must occur:

```text
Before Processing
Before Storage
Before Caching
Before Synchronization
Before Returning Data
```

Invalid data must be rejected safely.

Validation failures must return structured errors and never raw exceptions.

---

# Response Format

Standard success format:

```json
{
  "success": true,
  "data": {},
  "errors": []
}
```

Standard error format:

```json
{
  "success": false,
  "data": null,
  "errors": [
    {
      "code": "",
      "message": "",
      "module": "",
      "severity": "error",
      "timestamp": ""
    }
  ]
}
```

Error object rules:

```text
code: Machine-readable error identifier
message: Safe human-readable error message
module: Responsible module or domain
severity: Information, Warning, Error, or Critical
timestamp: ISO 8601 timestamp
```

All API errors must use this structure.

---

# Error Validation Rules

Every API error must:

```text
Use a Unique Error Code
Include a Severity
Include the Responsible Module
Include a Safe Message
Include a Timestamp
Be Serializable
Be Loggable
Be Safe For User Display
```

Errors must use the codes defined in:

```text
docs/03-development/ERROR_CODES_SPEC.md
```

The API must never expose:

```text
Raw Stack Traces
Internal File Paths
Authentication Tokens
Credentials
Private Environment Variables
Raw Remote Responses
Internal IPC Payloads
```

---

# API Status Rules

API responses must use consistent status values.

Success responses:

```text
success: true
data: Populated Response Data
errors: Empty Array
```

Failure responses:

```text
success: false
data: null or Safe Partial Data
errors: Structured Error Array
```

Allowed response states:

```text
Success
Validation Failed
Not Found
Unauthorized
Forbidden
Conflict
Unavailable
Timeout
Internal Error
```

An API must never return an undefined response state.

---

# Cache API

Purpose:

```text
Read Validated Local Data
Store Validated Data
Invalidate Expired Data
Rebuild Corrupted Data
Coordinate Local-First Access
```

Required cache flow:

```text
Request
↓
Local Data
↓
Cache Lookup
↓
Validate Cached Data
↓
Return Valid Data
```

If valid local data or cache data is unavailable:

```text
Repository
↓
RepositorySync
↓
Remote Source
↓
Validate Remote Data
↓
Update Cache
↓
Return Validated Data
```

Cache rules:

```text
Cached data must never bypass validation.

Expired data must not be treated as current data.

Corrupted cache data must be rejected.

Invalid cache data must be removed or rebuilt.

Remote data must be validated before entering the cache.
```

---

# RepositorySync API

Purpose:

```text
Synchronize Validated Data From External Sources
```

RepositorySync must be called only by:

```text
Repositories
```

RepositorySync must not be called directly by:

```text
GUI
Renderer
IPC
State Management
Analysis
Recommendation
Optimization
```

Required flow:

```text
Service
↓
Repository
↓
RepositorySync
↓
Remote Source
↓
Remote Data Validation
↓
Repository
↓
Service
```

RepositorySync must:

```text
Identify the Remote Source
Request Remote Data
Handle Timeout Errors
Handle Unavailable Sources
Validate the Response
Reject Invalid Data
Normalize Valid Data
Report Synchronization Errors
Return Validated Data
```

RepositorySync must never:

```text
Return Unvalidated Data
Write Invalid Data To Storage
Bypass The Repository Layer
Expose Raw Remote Errors
Modify GUI State Directly
Generate Business Recommendations
```

---

# Remote Source API

Remote Sources include:

```text
GitHub Repositories
Official Manufacturer Sources
Verified Community Repositories
Future REST APIs
Future Cloud Sources
```

Remote Sources are untrusted by default.

Remote Sources may only be accessed through:

```text
RepositorySync
```

Required remote data flow:

```text
Remote Source
↓
RepositorySync
↓
Schema Validation
↓
Integrity Validation
↓
Version Validation
↓
Data Normalization
↓
Repository
```

Direct access to Remote Sources is forbidden from:

```text
GUI
Renderer
IPC
State Management
Analysis
Recommendation
Optimization
```

A remote response must be rejected when:

```text
The Response Is Unavailable
The Response Times Out
The Schema Is Invalid
Required Fields Are Missing
The Version Is Unsupported
The Integrity Check Fails
The Source Is Not Authorized
```

---

# API Compatibility Rules

Existing APIs must remain backward compatible whenever possible.

Before modifying an API, verify:

```text
Existing Consumers
Existing Payloads
Existing Responses
Existing Error Codes
Existing Schemas
Existing IPC Channels
Existing Repository Contracts
```

API changes must not silently:

```text
Remove Existing Fields
Rename Stable Fields
Change Field Meaning
Change Data Types
Change Error Codes
Change Event Names
Break Existing Consumers
```

Breaking changes require:

```text
Impact Analysis
Version Update
Migration Strategy
Documentation Update
Compatibility Validation
Changelog Evaluation
```

---

# API Versioning

The current API uses unversioned routes:

```text
/api/...
```

Examples:

```text
/api/printers
/api/materials
/api/filaments
/api/presets
```

A version prefix may be introduced when a breaking API change requires a new contract.

Future versioned routes may use:

```text
/api/v1/...
/api/v2/...
/api/v3/...
```

A new API version is required only when:

```text
A Stable Contract Is Broken
A Required Field Is Removed
A Field Meaning Changes
A Response Structure Becomes Incompatible
An Existing Consumer Requires Migration
```

Non-breaking additions must remain compatible with the current `/api/...` routes.

---

# API Testing Rules

Every API must have:

```text
Unit Tests
Validation Tests
Error Tests
Integration Tests
Regression Tests
```

RepositorySync APIs must additionally test:

```text
Successful Synchronization
Unavailable Remote Source
Remote Timeout
Invalid Remote Response
Missing Remote Fields
Unsupported Remote Version
Corrupted Remote Data
Cache Fallback
Local-First Behavior
```

IPC APIs must additionally test:

```text
Valid Request
Invalid Request
Invalid Payload
Missing Handler
Service Failure
Structured Error Response
```

An API is not complete until the required tests pass.

---

# Printer API

Purpose:

```text
Manage Printer Profiles
```

---

## Get All Printers

```text
GET
/api/printers
```

---

## Response

```json
{
  "printers": []
}
```

---

## Get Printer

```text
GET
/api/printers/{id}
```

---

## Response

```json
{
  "printer": {}
}
```

---

## Search Printers

```text
GET
/api/printers/search
```

---

## Parameters

```json
{
  "brand": "",
  "model": ""
}
```

---

## Import Printer Profile

```text
POST
/api/printers/import
```

---

## Input

```json
{
  "profile": {}
}
```

--- 

## Validation



Verify:



```text

Schema

Required Fields

Version

```



---



# Material API

Purpose:

Manage materials.

---

## Get Materials


```text

GET

/api/materials

```

---

## Get Material

```text

GET


/api/materials/{id}

```

---

## Search Material



```text

GET



/api/materials/search

```



---



## Parameters



```json

{

  "category": "",

  "brand": ""

}

```



---



## Import Material



```text

POST



/api/materials/import

```



---

# Filament API

Purpose:

Manage filament profiles.

---

# Print Preset API

Purpose:

Manage print presets.

Known issue KI-034 (CHANGELOG.md): no HTTP API exists in the application (as KI-007, KI-030, KI-031 and KI-033). The presets, those of the user included, are read and changed through the PresetIPC Channels (IPC Layer, Phase 15 lot 126, ADR-042); the HTTP routes below are not implemented.

---

## Get Presets

GET

/api/presets

---

## Get Preset

GET

/api/presets/{id}

---

## Select Preset

POST

/api/presets/select

---

## Import Preset

POST

/api/presets/import

---

## Get Filaments

```text
GET
/api/filaments
```

---

## Get Filament

```text
GET
/api/filaments/{id}
```

---

## Search Filaments

```text
GET
/api/filaments/search
```

---

## Parameters

```json
{
  "brand": "",
  "material": "",
  "color": ""
}
```

---

## Import Filament

```text
POST
/api/filaments/import
```
---

# Model Import API



Purpose:

Handle STL and 3MF model imports.

Project loading is handled separately by the Project API using the WYPROJ format.



---



## Import File



```text

POST



/api/import

```



---



## Accepted Formats



```text

STL



3MF

```



---



## Response



```json

{

  "objectId": "",

  "status": "imported"

}

```



---



# Scene API



Purpose:



Manage workspace objects.



---



## Get Scene



```text

GET



/api/scene

```



---



## Add Object



```text

POST



/api/scene/object

```



---



## Remove Object



```text

DELETE



/api/scene/object/{id}

```



---



## Duplicate Object



```text

POST



/api/scene/object/{id}/duplicate

```



---



# Transform API



Purpose:



Move, rotate and scale objects.



---



## Move Object



```text

POST



/api/object/{id}/move

```



---



## Input



```json

{

  "x": 0,

  "y": 0,

  "z": 0

}

```



---



## Rotate Object



```text

POST



/api/object/{id}/rotate

```



---



## Input



```json

{

  "x": 0,

  "y": 0,

  "z": 0

}

```



---



## Scale Object



```text

POST



/api/object/{id}/scale

```



---



## Input



```json

{

  "x": 1,

  "y": 1,

  "z": 1

}

```



---



# Analysis API



Purpose:



Launch and retrieve analysis.



---



## Analyze Object



```text

POST



/api/analysis/object/{id}

```



---



## Analyze Scene



```text

POST



/api/analysis/scene

```



---



## Analysis Result



```json

{

  "analysisId": "",

  "objectId": "",

  "status": "generated",

  "dimensions": {},

  "geometry": {},

  "mesh": {},

  "stability": {},

  "overhangs": {},

  "bridges": {},

  "thinWalls": {},

  "classification": {}

}

```

The result follows the Complete Analysis Schema (DATA_SCHEMA.md 3.9.0, Analysis Rules); classification is null until the object is classified (Phase 10, ADR-034).



---

# Classification API

Purpose:

Classify imported objects.

## Classify Object

POST

/api/classification/object/{id}

## Response

{
  "category": "",
  "subcategory": "",
  "confidenceScore": 0
}

---

# Recommendation API



Purpose:



Generate AI recommendations.



---



## Generate Recommendation



```text

POST



/api/recommendation/generate

```



---



## Input



```json

{

  "printerId": "",

  "materialId": "",

  "filamentId": "",

  "objectIds": []

}

```



---



## Response



One recommendation is returned for each objectId of the input, indexed by objectId (ADR-026).

```json
{
  "recommendations": {
    "<objectId>": {
      "recommendationId": "",
      "objectId": "",
      "analysisId": "",
      "recommendedProfile": {},
      "printPreset": {},
      "warnings": [],
      "confidenceScore": 95,
      "status": "generated"
    }
  }
}
```



---


# Optimization API


Purpose:

Optimize print settings.


---



## Optimize Orientation


```text

POST



/api/optimization/orientation

```



---



## Response



```json

{

  "orientationScore": 92,

  "rotation": {}

}

```



---



## Optimize Supports



```text

POST



/api/optimization/supports

```



---



## Optimize Time



```text

POST



/api/optimization/time

```


Optimize Material

```text
POST

/api/optimization/material
```

---

# Cost API



Purpose:



Estimate production cost.



---



## Estimate Cost



```text

POST



/api/cost/estimate

```



---



## Response



```json

{

  "materialCost": 0,

  "energyCost": 0,

  "totalCost": 0,

  "printTime": 0

}

```



---



# Project API


Purpose:

Save and load projects.

Known issue KI-033 (CHANGELOG.md): no HTTP API exists in the application (as KI-007, KI-030 and KI-031). Projects are saved and opened through the ProjectIPC Channels (IPC Layer, Phase 13 lot 111, ADR-038); the HTTP routes below are not implemented.


Supported Project Format:

WYPROJ


Project Extension:

.wyproj


Project Storage Format:

JSON

---

## Project File Structure

Project Container:

WYPROJ

Underlying Structure:

JSON

Required Metadata:

- format
- version
- projectId
- createdAt
- updatedAt

---

## Save Project


```text

POST

/api/project/save

```

Output Format:

WYPROJ

---

## Load Project



```text

POST



/api/project/load

```

Accepted Format:

WYPROJ

Accepted Extension:

.wyproj

---



## Create Project

```text
POST

/api/project/new
```

---

## Auto Save

```text
POST

/api/project/autosave
```

---

## Recovery

```text
POST

/api/project/recovery
```


---


# Cache API

Purpose:

```text
Read validated local data
Store validated data
Invalidate expired data
Rebuild corrupted data
Coordinate local-first access
```

Required cache flow:

```text
Request
↓
Local Data
↓
Cache Lookup
↓
Validate Cached Data
↓
Return Valid Data
```

If valid local data or cache data is unavailable:

```text
Repository
↓
RepositorySync
↓
Remote Source
↓
Validate Remote Data
↓
Update Cache
↓
Return Validated Data
```

Cache rules:

```text
Cached data must never bypass validation.

Expired data must not be treated as current data.

Corrupted cache data must be rejected.

Invalid cache data must be removed or rebuilt.

Remote data must be validated before entering the cache.
```

---

## Refresh Cache



```text

POST



/api/cache/refresh

```



---



## Clear Cache



```text

DELETE



/api/cache

```



---



# Repository API


Purpose:


Access online repositories.


Repository Resolution Order:

Local Database
↓
Local Cache
↓
Official Profiles
↓
Verified Repositories
↓
Community Sources

---


## GitHub Repository Service


Sources:


```text

Official Profiles
Verified Repositories
Community Sources

```


---


## Refresh Printer Profiles


```text

POST

/api/repositories/printers/refresh

```

Refresh Print Presets

```text
POST

/api/repositories/presets/refresh
```

---


## Refresh Material Profiles


```text

POST

/api/repositories/materials/refresh
```


---

---

## Refresh Filament Profiles

```text
POST

/api/repositories/filaments/refresh
```


# Repository Validation


Every downloaded file must pass:


```text

Schema Validation
Integrity Validation
Version Validation

```

Before import.

---


# Download Queue


Purpose:

Prevent excessive requests.

---


## Queue States


```text

Pending
Running
Completed
Failed

```


---


# Rate Limiting


Remote requests should be limited.


---


## Recommended Rules


```text

Maximum Requests Per Minute
Maximum Parallel Downloads
Cache First Strategy

```

---

# Event API


Purpose:

System notifications.


---


## Events

```text

ObjectAdded
ObjectRemoved
ObjectMoved
ObjectRotated
AnalysisCompleted
RecommendationGenerated
ProfileUpdated

```

---


# Notification API


Purpose:


Display messages.


---


## Types


```text

Info
Success
Warning
Error

```


---


# Validation API


Purpose:


Validate imported data.


---

## STL Validation

File Structure
Geometry
Corruption

---

## 3MF Validation

File Structure
Metadata
Geometry
Corruption

---

## WYPROJ Validation

Project Structure
Schema Validation
Version Validation
Compatibility Validation
Corruption Detection

---

## Profile Validation


```text

Printer Profiles
Material Profiles
Filament Profiles
Print Presets
Schemas

```



---



# Authentication



Version 1.x



```text

None Required

```



Application is local.



---



# Future Authentication



Reserved



```text

Local User



Cloud User



Organization Account

```



---



# Cloud APIs



Reserved



Future Support



```text

Project Sync



Cloud Profiles



Remote Printers

```



---

# API Change Rules

Before modifying an API:

1. Identify impacted domains

2. Identify impacted services

3. Identify impacted repositories

4. Identify impacted schemas

5. Identify impacted documentation

6. Perform impact analysis

7. Update validation schemas

8. Update API documentation

9. Update CHANGELOG.md

10. Validate backward compatibility

---

# API Versioning



Format:



```text

v1

v2

v3

```



---



## Example



```text

/api/v1/printers

```



---

# API Documentation Rules

Every API modification requires review of:

API_SPEC.md

DATA_SCHEMA.md

PROJECT_SPEC.md

CHANGELOG.md

Documentation updates must be completed before implementation is considered finished.

---

# Backward Compatibility

API versions must remain available whenever possible.

Breaking changes require:


```text

Migration Documentation

Version Increment

Changelog Entry

```



---



# Error Codes



Examples:



```text

PRINTER_NOT_FOUND



MATERIAL_NOT_FOUND



INVALID_PROFILE



IMPORT_FAILED



ANALYSIS_FAILED



RECOMMENDATION_FAILED

```



---



# Logging Requirements


Every API operation must log:


```text

Timestamp
Action
Result
Duration

```


---

# API Security Rules

All APIs must:

- Validate Inputs
- Validate Outputs
- Reject Invalid Schemas
- Reject Corrupted Data
- Reject Unsupported Versions

Unknown data must never be trusted.

---

# Security Requirements



Validate:



```text

Files
Profiles
Repository Data

```

Before processing.

---


# Future APIs


Reserved


```text

G-Code API
Remote Print API
Webcam API
Machine Learning API
Plugin API
Plugin Marketplace API
Community Profiles API
Filament Tracking API
Vision Classification API

```



---

# API Governance Validation

Before accepting an API change:

Verify:

- Ownership respected

- Dependencies validated

- Schemas updated

- Documentation updated

- Impact analysis completed

- Backward compatibility verified

Reference:

CHANGE_VERIFICATION_CHECKLIST.md

---

# Golden Rule


APIs must remain simple, predictable, documented, and backward compatible.


---


# End Of Document
