# SlicyWeb SMART SLICER

# FILE STRUCTURE

Version: 2.24.0

Status: Approved

Priority: Mandatory

---

# Purpose

This document defines the official project directory structure.

Goals:

- Maintain consistency
- Simplify navigation
- Reduce technical debt
- Improve maintainability
- Prevent duplicate functionality
- Allow future expansion

This structure is the official reference for the entire project.

---

# Root Structure

```text
SlicyWeb/

├── data/
├── docs/
├── src/
├── src-electron/              = Reserved Electron source directory
├── tests/
├── assets/
├── scripts/
├── public/
│   ├── help/                  = manual and release notes, en, fr, he (lot 157)
│   └── locales/
├── release/                   = installers built by npm run dist, ignored by git (lot 154)
│
├── CLAUDE.md
├── CLAUDE_PROJECT_CONTEXT.md
├── CLAUDE_DOCUMENT_READING_ORDER.md
├── CLAUDE_CHANGE_IMPACT_RULES.md
├── CLAUDE_FILE_UPDATE_RULES.md
├── CLAUDE_GOVERNANCE_PROTOCOL.md		= Gouvernance officielle des modifications et validations
├── CLAUDE_READING_PRIORITY.md       	= Priorités de lecture et hiérarchie documentaire
│
├── README.md
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
├── LICENSE.md
│
├── index.html
├── package.json
├── package-lock.json          = Exact installed versions (npm)
├── components.json            = shadcn/ui configuration (ADR-025)
├── tsconfig.json
├── vite.config.mts
├── vitest.config.mts          = unit tests (tests/unit/), separate from vite.config.mts
├── playwright.config.mts      = end-to-end tests (tests/e2e/) on the built application
├── playwright.perf.config.mts = performance tests (tests/perf/), npm run test:perf (lot 160)
├── playwright.web.config.mts  = end-to-end tests of the site (tests/e2e-web/), npm run test:e2e:web (lot 171, ADR-048)
├── electron-builder.json      = settings of the Windows installer, npm run dist (lot 154, ADR-046)
├── eslint.config.js
├── prettier.config.js
├── .gitignore
└── .env.example
```

---

# Documentation Structure

```text
data/
│   ├── filaments/                      = profils de filaments Official (un fichier JSON par gamme, SOURCES.md, index.json)
│   ├── materials/                      = profils de matériaux Official (un fichier JSON par famille, SOURCES.md, index.json)
│   ├── presets/                        = presets Official (un fichier JSON par catégorie, 11 presets, phase 10)
│   ├── filament-systems/               = nombre de filaments des imprimantes (un fichier JSON par imprimante, SOURCES.md, index.json ; lot 189, ADR-050)
│   ├── printers/                       = profils d'imprimantes Official (un fichier JSON par imprimante, SOURCES.md, index.json)
│   └── templates/                      = données de l'export vers le slicer : bambu_family/mapping.json (OrcaSlicer, Bambu Studio), SOURCES.md (lot 117), cura_family/mapping.json (Cura, lot 118), prusa_family/mapping.json (PrusaSlicer, lot 119), index.json (lot 148 : fichiers publiés dans templates/ de slicyweb-profiles)

docs/
│
├── 00-index/
│   ├── AI_START_HERE.md                 = Point d'entrée principal pour l'IA et les nouveaux contributeurs
│   ├── AI_DEVELOPMENT_PROTOCOL.md       = Protocole officiel de développement et de revue pour les IA
│   ├── API_START_HERE.md                = Guide de démarrage rapide pour l'API et les services
│   └── PROJECT_DOCUMENTATION_INDEX.md   = Index complet de toute la documentation du projet
│
├── 01-project/
│   ├── PROJECT_DESCRIPTION.md           = Présentation générale, vision et objectifs du projet
│   ├── PROJECT_SPEC.md                  = Cahier des charges principal du projet
│   ├── ROADMAP.md                       = Planification des futures fonctionnalités et phases
│   ├── PHASES_IMPLEMENTATION_PLAN.md    = Ordre détaillé d'implémentation des modules
│   ├── CHANGELOG.md                     = Historique des modifications et versions
│   └── DECISIONS.md                     = Journal des décisions architecturales (ADR)
│
├── 02-architecture/
│   ├── ARCHITECTURE.md                  = Comment le logiciel est construit
│   ├── API_SPEC.md                      = Comment les modules communiquent entre eux
│   ├── FILE_STRUCTURE.md                = Où se trouve chaque fichier et dossier
│   ├── IMPORT_EXPORT_SPEC.md            = Gestion des imports et exports de fichiers
│   ├── SLICER_EXPORT_SPEC.md            = Export des réglages vers le slicer cible
│   ├── TECH_STACK.md                    = Technologies utilisées dans le projet
│   ├── DATA_SCHEMA.md                   = Structure officielle de toutes les données
│   └── TECHNICAL_OVERVIEW.md            = Vue technique globale du projet
│
├── 03-development/
│   ├── SYSTEM_RULES.md                  = Règles globales du projet
│   ├── CHANGE_IMPACT_RULES.md           = Analyse d'impact obligatoire avant modification
│   ├── DEVELOPMENT_WORKFLOW.md          = Workflow officiel de développement
│   ├── DEVELOPMENT_RULES.md             = Règles de codage, refactoring et maintenance
│   ├── USER_SETTINGS_SPEC.md            = Paramètres utilisateur et préférences
│   ├── DEVELOPER_MANUAL.md              = Tâches du développeur sur son PC (clé de signature, lot 148)
│   ├── ERROR_CODES_SPEC.md              = Liste normalisée des erreurs et avertissements
│   ├── DOMAIN_BOUNDARIES.md             = Limites et responsabilités des domaines
│   ├── DOMAINS_DEPENDENCY_MATRIX.md     = Dépendances autorisées entre domaines
│   ├── FILE_OWNERSHIP_MATRIX.md         = Ownership et responsabilité officiels des fichiers
│   ├── PROJECT_IMPACT_MATRIX.md         = Analyse d'impact des changements
│   ├── CROSS_DOCUMENT_DEPENDENCIES.md   = Dépendances entre documents
│   ├── DOCUMENT_UPDATE_RULES.md         = Gouvernance des mises à jour documentaires
│   ├── DOCUMENT_UPDATE_MATRIX.md        = Règles de mise à jour documentaire
│   ├── CHANGE_CLASSIFICATION_RULES.md   = Classification officielle des changements
│   ├── CHANGE_VERIFICATION_CHECKLIST.md = Vérification obligatoire avant changement
│   ├── BUG_ANALYSIS_PROTOCOL.md         = Analyse et résolution des bugs
│   ├── UPDATE_IMPACT_RULES.md           = Analyse d'impact des mises à jour
│   ├── UPDATE_GOVERNANCE_PROTOCOL.md    = Gouvernance des mises à jour externes
│   ├── UPDATE_REPORT_TEMPLATE.md        = Modèle de rapport de mise à jour
│   └── UNDO_REDO_SPEC.md                = Fonctionnement du système Undo / Redo
│
├── 04-ai/
│   ├── AI_ENGINE_SPEC.md                = Architecture du moteur IA
│   ├── RECOMMENDATION_RULES.md          = Règles utilisées pour les recommandations
│   ├── OBJECT_CLASSIFICATION_SPEC.md    = Classification automatique des modèles 3D
│   ├── SUPPORT_GENERATION_SPEC.md       = Génération intelligente des supports
│   ├── PRINT_PRESETS_SPEC.md            = Profils prédéfinis d'impression
│   └── PRINT_SETTINGS_SPEC.md           = Tous les paramètres d'impression disponibles
│
├── 05-profiles/
│   ├── MATERIAL_PROFILE_SPEC.md         = Profils des matériaux d'impression
│   ├── FILAMENT_SETTINGS_SPEC.md        = Profils détaillés des filaments
│   └── PRINTER_PROFILE_SPEC.md          = Profils et capacités des imprimantes 
│
├── 06-quality/
│   ├── TEST_PLAN.md                     = Stratégie de tests du projet
│   ├── SECURITY_SPEC.md                 = Règles de sécurité et validation
│   └── PERFORMANCE_SPEC.md              = Objectifs de performances et optimisation
│
├── 07-future/
│   ├── GCODE_ENGINE_SPEC.md             = Future architecture du moteur G-Code
│   └── PLUGIN_SYSTEM_SPEC.md            = Future architecture du système de plugins
│
├── 08-user-interface/
│   └── GUI_SPEC.md                      = Spécification complète de l'interface utilisateur
│
├── lots/                                = notes of each lot, LOTn.md and LOTn-QUESTIONS.md (from lot 101)
│
├── 09-reference/
│   ├── ARCHITECTURE_DECISION_MATRIX.md  = Comparatif et justification des choix techniques
│   ├── DIRECTORY_PURPOSES.md            = Description du rôle de chaque dossier
│   ├── GLOSSARY.md                      = Dictionnaire des termes techniques du projet
│   ├── NAMING_CONVENTIONS.md            = Conventions de nommage du code et fichiers
│   ├── PROJECT_ACRONYMS.md              = Liste des acronymes utilisés dans le projet
│   ├── TERMINOLOGY.md                   = Terminologie officielle à utiliser partout
│   └── VERSIONING_POLICY.md             = Politique de gestion des versions
│
├── README.md                            = Page d'accueil du dépôt GitHub
├── CONTRIBUTING.md                      = Guide de contribution au projet
├── CODE_OF_CONDUCT.md                   = Règles de conduite pour les contributeurs
└── LICENSE.md                           = Conditions légales d'utilisation du projet
```

---

# Documentation Statistics

Documentation Count Maintained In:

```text
PROJECT_DOCUMENTATION_INDEX.md
```

Governance & AI Control Files:

```text
CLAUDE.md

CLAUDE_PROJECT_CONTEXT.md

CLAUDE_DOCUMENT_READING_ORDER.md

CLAUDE_CHANGE_IMPACT_RULES.md

CLAUDE_FILE_UPDATE_RULES.md

CLAUDE_GOVERNANCE_PROTOCOL.md

CLAUDE_READING_PRIORITY.md
```

---

# Governance Documentation:

```text
Domain Governance

Impact Analysis

Document Dependency Management

File Ownership Management

Bug Analysis Framework

Update Governance Framework

Change Verification Framework
```

GitHub Repository Documents:

```text
README.md

CONTRIBUTING.md

CODE_OF_CONDUCT.md

LICENSE.md
```

---

# Documentation Status:

```text
Core Documentation Complete

Architecture Documentation Complete

AI Governance Layer Complete

Impact Analysis Layer Complete

Update Governance Layer Complete

Bug Analysis Layer Complete

Reference Documentation Complete

Ready For AI Assisted Development
```

---

# Source Structure

```text

src/
├── i18n/
├── gui/
├── renderer/
├── scene/
├── object_manager/
├── transform/
├── importer/
├── printer_database/
├── material_database/
├── model_analysis/
├── recommendation_engine/
├── optimization_engine/
├── filament_database/
├── classification_engine/
├── project/
├── preset_engine/
├── recovery/
├── cost_engine/
├── slicer_export/
├── repositories/
├── schemas/
├── storage/
├── electron/
├── web/                       = the online version: start of the site, web bridge, platform layer (lot 171, ADR-048)
├── services/
├── state/
├── constants/
├── utils/
└── types/
```

---

# Electron Layer

The Electron integration is located in:

```text
src/electron/
```

Purpose:

```text
Electron Main Process
Preload Bridge
IPC Communication
Desktop Application Integration
```

Structure:

```text
src/electron/

├── main.ts                    = one SlicyWeb at a time; a second .wyproj sent to the window (lot 154)
├── preload.ts
├── LaunchFile.ts              = the .wyproj of the command line (double-click in Windows, lot 154)
├── SharedHandlers.ts          = handlers shared by Windows and the site: import, printers, materials, filaments, presets, settings, storage (lot 171, ADR-048)

└── ipc/
    ├── AppIPC.ts              = app:launchFile, update:check, update:download (lot 154, ADR-046); app:info, app:open (lot 157)
    ├── ExportIPC.ts           = export:slicer, export:showInFolder; Save dialog and files of the export (Phase 14)
    ├── FilamentIPC.ts         = filament:getAll, filament:add, filament:update, filament:remove (Phase 8)
    ├── ImportIPC.ts
    ├── IpcChannels.ts         = allow list of the IPC channels (API_SPEC.md)
    ├── MaterialIPC.ts         = material:getAll (Phase 8)
    ├── PresetIPC.ts           = preset:getAll (Phase 10)
    ├── PrinterIPC.ts
    ├── ProfileFileIPC.ts      = profile:export, profile:read, profile:import; dialogs and profile files (Phase 15, ADR-043)
    ├── ProjectIPC.ts
    ├── SettingsIPC.ts
    └── StorageIPC.ts
```

Rules:

```text
The Electron layer must not contain business logic.

IPC handlers must validate incoming payloads.

IPC handlers must delegate operations to Services.

IPC handlers must not access Remote Sources directly.

Renderer communication must pass through the IPC layer.
```

The root-level directory:

```text
src-electron/
```

is reserved for future use and must not duplicate the active implementation in:

```text
src/electron/
```

---

# Online Version Layer

The site of the online version (lot 171, ADR-048) is located in:

```text
src/web/

├── main.ts                    = start of the site: browser check, one tab, licence, then the window of src/gui/
├── AppData.ts                 = reads app-data.json (the files of data/) into /app/data
├── BrowserCheck.ts            = a computer, and the parts of the browser that SlicyWeb needs
├── LicenseGate.ts             = the user licence accepted at the first visit, /userData/web-license.json (lot 174)
├── ReloadNotice.ts            = "A new version of SlicyWeb is online. Reload the page." (lot 174)
├── SingleTab.ts               = one SlicyWeb per browser (Web Locks), Use here (BroadcastChannel)
├── StartupPage.ts             = pages before the window: computer, browser, other tab, failure, licence (lot 174)
├── WebAppIPC.ts               = app:* and update:* in the site
├── WebBridge.ts               = window.slicyWeb of the site (same allow list)
├── WebFiles.ts                = files of the computer: windows of the browser, downloads, recent projects (lot 172)
├── WebMain.ts                 = data of the browser, shipped profiles, handlers
└── platform/                  = given to the code of the main process in the build of the site
    ├── BrowserFileStore.ts    = files of /userData kept in IndexedDB
    ├── Sha256.ts              = SHA-256 without Node.js
    ├── electron.ts            = ipcMain of the site
    ├── node-crypto.ts         = randomUUID, createHash("sha256")
    ├── node-fs.ts             = file system in memory (/app read-only, /userData kept, /files chosen by the user)
    ├── node-os.ts             = homedir() = /files (lot 172)
    └── node-path.ts           = POSIX paths
```

Rules:

```text
Only the build of the site (vite --mode web) uses src/web/; the Windows version never does.

The window (src/gui/) does not know if it runs in Windows or in the site, except by window.slicyWeb.platform.

No handler is written twice: a handler shared with Windows is registered by src/electron/SharedHandlers.ts.
```

---

# GUI Layer

```text
src/gui/

├── main.tsx                   = Renderer entry point (ADR-025)
├── App.tsx
├── MainLayout.tsx
├── viewport/
│   ├── NavigationCube.tsx     = navigation cube in the corner of the viewport (lot 74)
│   └── Viewport.tsx
├── sidebar/
│   ├── LeftSidebar.tsx
│   ├── RightSidebar.tsx
│   ├── SidebarSection.tsx
│   ├── PrinterSection.tsx     = Printer section of the Properties Panel (Phase 7)
│   ├── MaterialSection.tsx    = Material section of the Properties Panel (Phase 8)
│   ├── FilamentSection.tsx    = Filament section of the Properties Panel (Phase 8)
│   ├── ProjectFilamentsSection.tsx = Filaments of the project of the Printer tab: slots, colors, add and remove (lot 190, ADR-050)
│   ├── ObjectFilamentSection.tsx = Filament section of the Object tab: slot of the object and of each part (lot 190, ADR-050)
│   ├── AnalysisSection.tsx    = Analysis section of the Properties Panel (Phase 9)
│   ├── RecommendationSection.tsx = Recommendation section of the Properties Panel (Phase 10)
│   ├── PresetSection.tsx      = Print Preset section: list Automatic and the 11 presets (Phase 15)
│   ├── SettingsDetails.tsx    = "Details" with the values that can be changed (Phase 15)
│   ├── SupportZonesRow.tsx    = line Supports of the Recommendation section: zones, message, Back to the zones of SlicyWeb (lot 182)
│   ├── ValueField.tsx         = one value of "Details": field or list, ↺, "Lowered to" (Phase 15)
│   ├── EstimationSection.tsx  = Estimation section of the Settings tab (Phase 12)
│   ├── estimationFormat.ts    = values of the estimation with "≈" and their unit (Phase 12)
│   ├── profileRows.tsx        = rows of values of the Material and Filament sections (Phase 8)
│   ├── userPresets.ts         = presets of the user in the lists: values, groups, text (Phase 15, ADR-042)
│   ├── TransformSection.tsx   = Transform section of the Properties Panel (Phase 6)
│   ├── objectNames.ts         = display names of the objects: name given or file name, "cube (1)" (lot 106)
│   └── renameStore.ts         = object whose name is edited in its row, F2 (lot 106)
├── import/
│   ├── openImportDialog.ts    = system file dialog for File > Import… (Ctrl+I) and the toolbar
│   ├── ImportDropZone.tsx     = drag and drop of files in the viewport
│   └── ImportStatus.tsx       = progress, Cancel, confirmation and errors of the imports
├── analysis/
│   └── AnalysisMessages.tsx   = messages ANA_001 and ANA_002 over the viewport (Phase 9)
├── optimization/
│   ├── OptimizationMessages.tsx = message of the result of the orientation search over the viewport (Phase 11)
│   └── PrintSettingsMessages.tsx = messages of the print settings over the viewport (Phase 15)
├── plate/
│   └── PlateMessage.tsx       = message SCN_001 over the viewport, objects out of the build volume (lot 101)
├── help/
│   ├── AboutDialog.tsx        = Help > About: version, releases page, versions, Copy Information, licence, open-source components (lot 157)
│   ├── HelpDocumentDialog.tsx = Help > Documentation (F1) and Release Notes: contents and one section (lot 157)
│   └── HelpMarkdownView.tsx   = draws a section of a help file with React elements (lot 157)
├── update/
│   └── UpdateBar.tsx          = bar under the Toolbar: new version, Download, ×, result of Help > Check For Updates (lot 154)
├── statusbar/
│   └── StatusBar.tsx
├── layouts/
├── windows/
├── dialogs/
│   ├── DeleteObjectsDialog.tsx = confirmation before deleting several objects (lot 100)
│   ├── ExportDialog.tsx       = Export window: slicer, check of the plate, Export…, report (Phase 14)
│   ├── FilamentManagerDialog.tsx = Filament Manager: filaments entered by the user (Phase 8)
│   ├── ProfileExportDialog.tsx = Export Profiles: profiles of the user to put in a file (Phase 15, ADR-043)
│   ├── PlateChoiceDialog.tsx  = Window Of The Plates: plates of a 3MF file to import (Phase 15, ADR-044)
│   ├── ProfileImportDialog.tsx = Import Profiles: status of each profile of a file, Keep both or Replace (Phase 15, ADR-043)
│   ├── PresetManagerDialog.tsx = Manage Presets: presets of the user, Rename, Delete (Phase 15, ADR-042)
│   ├── SavePresetDialog.tsx   = Save As Preset: name of a new preset of the user (Phase 15, ADR-042)
│   ├── filamentForm.ts        = form of the Filament Manager and its conversion to a filament
│   ├── PreferencesDialog.tsx  = Preferences window: pages General, Plate, Costs, Project (lot 114)
│   ├── PrintOptimizationDialog.tsx = Time And Material Window (Phase 15)
│   ├── preferences/
│   │   ├── CostPage.tsx       = Costs page: currency, prices, power (Phase 12; Printer tab until lot 114)
│   │   └── SettingField.tsx   = a number of the window, kept when left or with Enter, error under it (lot 114)
│   ├── PrinterManagerDialog.tsx = Printer Manager: printers entered by the user (Phase 7)
│   ├── printerForm.ts         = form of the Printer Manager and its conversion to a printer
│   ├── RecoveryDialog.tsx     = "SlicyWeb did not close normally": Recover or Ignore (Phase 13)
│   ├── DownloadNoticeDialog.tsx = site, Firefox and Safari: "Save downloads the project" (lot 174)
│   └── UnsavedChangesDialog.tsx = "Save the changes?": Save, Don't Save, Cancel (Phase 13)
├── project/
│   ├── ProjectMessages.tsx    = messages of the project over the viewport: PROJ_001 to PROJ_005, profiles (Phase 13)
│   └── projectFormat.ts       = name of the project ("Untitled"), date and time of the language (Phase 13)
├── menus/
│   ├── ContextMenu.tsx        = menu of the right click: object and scene (lot 105)
│   └── MenuBar.tsx            = the nine menus of GUI_SPEC.md
├── toolbars/
│   ├── Toolbar.tsx            = the toolbar buttons of GUI_SPEC.md (Export, lot 117)
│   └── TransformModeBar.tsx   = buttons Move, Rotate, Scale over the viewport, the only mode buttons (Phase 6)
├── components/
│   ├── I18nProvider.tsx       = translations, language and text direction for the GUI
│   └── ui/                    = shadcn/ui components (button, dialog, dropdown-menu, menubar, resizable, tabs)
├── themes/
├── hooks/
│   ├── useEditShortcuts.ts    = Delete, Ctrl+D (lot 100)
│   ├── useHelpShortcut.ts     = F1 (lot 157)
│   ├── useObjectStateShortcuts.ts = F2, H, Alt+H (lot 106)
│   ├── usePreferencesShortcut.ts = Ctrl+, (lot 114)
│   ├── useProjectShortcuts.ts = Ctrl+N, Ctrl+O, Ctrl+S, Ctrl+Shift+S (Phase 13), Ctrl+E (lot 117)
│   ├── useSelectAllShortcut.ts = Ctrl+A (Phase 6)
│   ├── useTranslation.ts      = access to translations from GUI components
│   └── useUndoRedoShortcuts.ts = Ctrl+Z, Ctrl+Y, Ctrl+Shift+Z (Phase 6)
└── styles/
    └── global.css             = Tailwind CSS 4 entry point (ADR-025)
```

---

# Renderer Layer

```text
src/renderer/

├── RendererManager.ts
├── CameraManager.ts
├── LightingManager.ts
├── SceneRenderer.ts
├── ObjectRenderer.ts          = meshes of the scene objects in the viewport
├── ObjectInteraction.ts       = click to select, drag an object on the build plate (Phase 6), cursor (lot 102)
├── TransformGizmo.ts          = Move, Rotate and Scale gizmos of the selected object (Phase 6)
├── MoveGizmo.ts               = arrows of the Move gizmo, tips beside the object (lot 102)
├── RotateGizmo.ts             = rings of the Rotate gizmo, around the object (lot 103)
├── ScaleGizmo.ts              = handles of the Scale gizmo, beside the object (lot 103)
├── NavigationCube.ts          = layout of the navigation cube from the camera orientation (lot 74)
└── helpers/
    └── WorkspaceHelpers.ts    = grid and build plate of the viewport (ADR-028)
```

---

# Repositories

Purpose:

```text
Local Data Access
Repository Coordination
Cache Coordination
RepositorySync Coordination
Validated Data Retrieval
```

Repository files are located in:

```text
src/repositories/
```

Structure:

```text
src/repositories/

├── ProfileRepositorySync.ts   = download of one list of profiles of noam76tr/slicyweb-profiles, without Electron (Phase 8)
├── PrinterRepositorySync.ts   = the printers, root of the repository (Phase 7)
├── MaterialRepositorySync.ts  = the materials, folder materials/ (Phase 8)
├── FilamentRepositorySync.ts  = the filaments, folder filaments/ (Phase 8)
├── TemplateRepositorySync.ts  = the mapping files of the slicers, folder templates/ (lot 148)
├── FilamentSystemRepositorySync.ts = the filament systems of the printers, folder filament-systems/ (lot 189, ADR-050)
├── ProfileSignature.ts        = check of index.json.sig, Ed25519, Web Crypto (lot 148)
└── AppUpdateCheck.ts          = search for a new version in latest.json of slicyweb-releases, without Electron (lot 154, v5)
```

Repository rules:

```text
Repositories must access local data through the Storage and Cache layers.

Repositories must use RepositorySync when remote data is required.

Repositories must validate data received from RepositorySync.

Repositories must not access the GUI.

Repositories must not contain rendering logic.

Repositories must not perform geometry analysis.

Repositories must not generate recommendations.

Repositories must not access Remote Sources outside RepositorySync.

```

Required communication flow:

```text
Services
↓
Repositories
├── Local Storage / Cache
└── RepositorySync
    ↓
    Remote Sources
```

Remote Sources must not be represented as a direct application directory.

They are external systems accessed only through RepositorySync.

---

# Schemas

```text
src/schemas/

├── AnalysisSchema.ts
├── AppUpdateSchema.ts         = latest.json of slicyweb-releases, version pattern (lot 154, v5)
├── ErrorSchema.ts
├── FilamentSchema.ts
├── FilamentSystemSchema.ts    = filament system of a printer and its file (lot 189, ADR-050)
├── MaterialSchema.ts
├── PrintPresetSchema.ts
├── PrinterSchema.ts
├── ProfileRepositorySchema.ts = index.json of the profile repository (printers, materials, filaments), cache.json, last check (Phases 7 and 8)
├── ProfileFileSchema.ts      = header of a profile file .wyprofiles (Phase 15, ADR-043)
├── ProjectSchema.ts
├── RecommendationSchema.ts
├── PrintSettingsSchema.ts     = print settings of an object (Phase 15)
├── UserPresetSchema.ts       = preset of the user and its file (Phase 15, ADR-042)
├── SlicerMappingSchema.ts     = mapping file of a family of target slicers (Phase 14)
└── UserPreferencesSchema.ts
```

---

# Scene

```text
src/scene/

├── GeometryRegistry.ts        = triangle geometry of the objects, by objectId (ADR-029)
├── ObjectTransform.ts         = meaning of the transform: matrix, placement on the plate, 3MF export (ADR-031)
├── ObjectSnapshots.ts         = objects taken out of the scene and put back as they were (Delete, Duplicate, undo; lot 100)
├── ObjectBounds.ts            = box of an object on the plate, kept between two moves (lot 101)
├── MeshCut.ts                 = sunk objects: depth, cut at the plate closed by a face (lot 139, ADR-045)
├── PaintCodec.ts              = text of a painted triangle of the slicers: read, write, main color, states changed, pure (lot 191, ADR-050)
├── PlateLayout.ts             = out of the build volume, Arrange, free place of a copy (lot 101)
└── SceneIntegration.ts        = registers imported models in the scene (ADR-029, ADR-030)
```

---

# Object Management

```text
src/object_manager/

├── ObjectFactory.ts
└── ObjectDuplicator.ts
```

---

# Transformations

```text
src/transform/

└── TransformValidator.ts
```

---

# Import System

```text
src/importer/

├── STLImporter.ts
├── StlParser.ts               = binary and ASCII STL parser with validation (no DOM)
├── ThreeMFImporter.ts
├── ThreeMFParser.ts           = 3MF parser with fflate and fast-xml-parser (no DOM, ADR-030)
├── ThreeMFPlates.ts           = plates of Bambu Studio and OrcaSlicer, pure (lot 135, ADR-044)
├── ThreeMFParts.ts            = parts of an object of a 3MF and their extruders, pure (lot 190, ADR-050)
├── ThreeMFColors.ts           = filaments a 3MF names and colors of the 3MF standard, pure (lot 191, ADR-050)
├── ZipReader.ts               = ZIP central directory, parts decompressed by chunks with limits
├── ImportRunner.ts            = file reading with progress, parser worker, cancel (STL and 3MF)
├── ImportManager.ts
├── ImportError.ts             = import errors with their code (ERROR_CODES_SPEC.md)
├── FileValidator.ts
└── workers/
    ├── stlParser.worker.ts    = Web Worker parsing STL files (ADR-029)
    └── threeMfParser.worker.ts = Web Worker parsing 3MF files (ADR-030)
```

---

# Printer Database

```text
src/printer_database/

├── PrinterManager.ts
├── PrinterRepository.ts
└── PrinterValidator.ts
```

Phase 15 (lot 131, ADR-043, Q20 A): PrinterImporter.ts removed (never used); Import Profile reads a profile file in the main process.

---

# Material Database

```text
src/material_database/

├── MaterialManager.ts         = loading of the material profile files (Phase 8)
├── MaterialFamilies.ts        = words of a printer compared with the families, aliases (Phase 8)
└── MaterialRepository.ts
```

Phase 15 (lot 131, ADR-043, Q20 A): MaterialImporter.ts removed (no material of the user).

---
# Filament Database

```text
src/filament_database/

├── FilamentManager.ts         = loading of the filament profile files, filaments of the user (Phase 8)
├── FilamentRepository.ts
└── FilamentImporter.ts        = not used yet (Import Filament, Phase 15)
```

---

# Analysis Engine

```text
src/model_analysis/

├── AnalysisError.ts           = analysis errors with their code (ANA_001), computation dropped
├── AnalysisRunner.ts          = one analysis in the worker, cancel (ADR-034 D7)
├── GeometryAnalyzer.ts        = dimensions, volume, surface area, center of gravity
├── MeshAnalyzer.ts            = welded vertices, object as placed (scale and rotation), mesh
├── MeshValidator.ts           = mesh readable (ANA_001), open edges (ANA_002)
├── ModelAnalyzer.ts           = analysis of one object, messages of the worker
├── PrintabilityAnalyzer.ts    = overhangs, bridges and thin walls (three-mesh-bvh)
├── StabilityAnalyzer.ts       = contact area, contact hull, height ratio, tip risk (ADR-034 D4)
├── SupportZoneAnalyzer.ts     = zones of support: beyond 60 degrees, islands, small zones and short bridges left out, on the part (lot 182)
└── workers/
    └── modelAnalysis.worker.ts = Web Worker of the analysis (ADR-034 D7)
```

---

# Classification Engine

```text
src/classification_engine/

├── ClassificationEngine.ts
├── CategoryDetector.ts
├── ConfidenceScorer.ts
├── ClassificationValidator.ts
└── FeatureDetector.ts
```
---

# Preset Engine

```text
src/preset_engine/

├── PresetLoader.ts            = loading of the presets of data/presets/ (Phase 10 lot 86)
└── UserPresetManager.ts       = presets of the user in presets/ of the user data folder (Phase 15, ADR-042)
```

---

# Recommendation Engine

```text
src/recommendation_engine/

├── RecommendationEngine.ts
├── DecisionEngine.ts
├── ValidationEngine.ts
├── WarningEngine.ts
├── UserPresets.ts             = values of a preset of the user and of the object put together (Phase 15, ADR-042)
├── UserValues.ts              = values of the user: fields, bounds, limits of the printer and the material (Phase 15, ADR-041)
└── RecommendationBuilder.ts
```

---

# Optimization Engine

```text
src/optimization_engine/

├── OptimizationEngine.ts      = orientation optimization of one object, OPT_002 (ADR-036)
├── OptimizationError.ts       = optimization errors with their code (OPT_002), search dropped
├── OptimizationRunner.ts      = one search in the worker, cancel (ADR-036 D4)
├── OrientationOptimizer.ts    = candidates, Orientation Score, Reliability Rules (ADR-036 D2, D3)
├── PrintSettingsOptimizer.ts  = proposals of time and material of one object (Phase 15, ADR-041)
└── workers/
    └── orientationSearch.worker.ts = Web Worker of the orientation search (ADR-036 D4)
```

Phase 11 lot 97: SupportOptimizer.ts, SpeedOptimizer.ts and MaterialOptimizer.ts removed (ADR-036 D8).

---

# Recovery System

```text
src/recovery/

├── RecoveryManager.ts         = the copy of the automatic save at start: offered, restored, quarantine, removed (Phase 13)
├── AutoSaveService.ts         = writes the copy of the automatic save in recovery/ (Phase 13)
├── RecoveryValidator.ts       = description of the copy (autosave.json)
└── backups/
```

Phase 13 (lot 111, Q22 A): SessionRestorer.ts removed; a normal start opens an empty scene (Q19 A). The copy is in the recovery folder of the user data folder (Windows: %APPDATA%\SlicyWeb\recovery), not in src/recovery/backups/.

---

# Cost Engine

```text
src/cost_engine/

├── CostCalculator.ts          = estimation of one object and sum of several objects (Phase 12, ADR-037)
├── MaterialEstimator.ts       = volumes of plastic without slicing, length, weight and cost of the filament (Phase 12)
├── EnergyEstimator.ts         = cost of the electricity (Phase 12)
└── TimeEstimator.ts           = print time and layer count (Phase 12)
```

---

# Slicer Export

```text
src/slicer_export/

├── SlicerExportManager.ts     = mapping file of each family read once (EXP_005), check, export, files written through temporary files (EXP_006) (Phase 14, ADR-040)
├── ExportValidator.ts         = Validation Rules: EXP_001, EXP_003, EXP_004, EXP_013, EXP_014
├── SettingsMapper.ts          = settings of each object and of the plate with the names of the slicer, profile names, EXP_007 to EXP_016, a filament profile per slot (lot 190)
├── BambuFamilyExporter.ts     = 3MF and the two profiles of OrcaSlicer and Bambu Studio
├── CuraSettingsMapper.ts      = settings of each object and of the plate with the names of Cura, plate rules of Cura (lot 118)
├── CuraFamilyExporter.ts      = 3MF with the settings cura:* of each object and the profile .curaprofile of Cura (lot 118)
├── PrusaSettingsMapper.ts     = settings of each object with the names of PrusaSlicer, values of the whole plate to set by hand (lot 119)
├── PrusaFamilyExporter.ts     = 3MF with Metadata/Slic3r_PE_model.config (settings of each object), without profile (lot 119)
├── ExportReportBuilder.ts     = the export report
├── ExpertSettings.ts          = expert settings of each object computed at the export: seam, scarf joint, variable layer height, ironing, stronger walls, small part, precise outer wall (lot 183)
└── ExportError.ts             = export errors with their code (EXP_001, EXP_005, EXP_006)
```

Without Electron (KI-024 B); run by the main process (ExportIPC).

---

# Project Persistence

```text
src/project/

├── ProjectManager.ts          = the only creator of a project; open and save a file, written through a temporary file (Phase 13, ADR-038)
├── ProjectError.ts            = project errors with their code (PROJ_001 to PROJ_005)
├── MeshDataCodec.ts           = triangles of an object to meshData (base64 of 32-bit numbers) and back (Phase 13)
├── ProjectSerializer.ts
├── ProjectDeserializer.ts
├── ProjectValidator.ts
├── WYPROJImporter.ts          = reads and validates a file in full, size limit (PROJ_005)
└── WYPROJExporter.ts
```

---

# Services

```text
src/services/

├── AnalysisService.ts         = automatic analysis, Tools menu, validation and storage of the results (Phase 9)
├── FilamentService.ts
├── FilamentSystemService.ts   = filament systems of the printers in the main process, SCH_001 (lot 189, ADR-050)
├── FilamentSlotService.ts     = filaments of the project and of each object and part, one history action FILAMENT (lot 190, ADR-050)
├── FilamentCapacity.ts        = the line Filaments of the Printer section (lot 189, ADR-050)
├── MaterialService.ts
├── PrinterService.ts
├── ProjectService.ts          = New, Open, Save, Save As, Close, recent projects, automatic save and recovery for the window (Phase 13)
├── RecommendationService.ts  = recommendation of one object through the engine (Phase 10)
├── ProfileFileService.ts      = Export Profiles and Import Profiles windows, profile files dropped (Phase 15, ADR-043)
├── PresetLibraryService.ts    = save as preset, update, rename, delete a preset of the user (Phase 15, ADR-042)
├── PrintSettingsService.ts    = preset chosen, values of the user, proposals of time and material, one history action each (Phase 15)
├── SlicerExportService.ts     = Export window: slicer of the project and last slicer, check of the plate, export through export:slicer (Phase 14)
├── SupportZoneService.ts      = zones of support of an object with the corrections of the user, click on a zone, Back to the zones of SlicyWeb, one history action each (lot 182)
├── ImportService.ts           = import queue, progress, cancel and errors for the GUI (ADR-029)
├── ObjectEditService.ts       = Edit > Delete and Edit > Duplicate, one history action each (lot 100), copy inside the plate (lot 101)
├── ObjectStateService.ts      = Rename, Hide and Show, Lock and Unlock, one history action each (lot 106)
├── ArrangeService.ts          = Edit > Arrange, one history action (lot 101)
├── CostSettingsService.ts     = currency, prices and powers of the cost settings, saved in the preferences (Phase 12)
├── CostEstimationService.ts   = estimation of the objects whose recommendation is up to date, sum of the plate (Phase 12)
├── PlateCheckService.ts       = objects out of the build volume, as soon as they go out (lot 101)
├── PreferencesService.ts      = space between the objects, settings of the start and of the automatic save, saved in the preferences (lot 114)
├── TransformService.ts        = the only way to change the transform of an object (Phase 6)
├── PrinterSelectionService.ts = printers of the window, last printer (Phase 7)
├── MaterialSelectionService.ts = materials and filaments of the window, last choice (Phase 8)
├── OptimizationService.ts     = orientation search of the objects at the request of the user, one history action (Phase 11)
├── PropertiesTabService.ts    = tab chosen in the Properties Panel, not saved (lots 93 and 95)
├── ProfileSyncService.ts      = check of the profile repository, once a day or forced (Phase 7)
├── UpdateService.ts           = search for a new version at start and by the Help menu, Download, setting (lot 154)
├── HelpService.ts             = Help menu: versions, bar "is installed", help files, components, licence, app:open (lot 157)
└── StorageService.ts
```

---

# State Management

```text
src/state/

├── filamentStore.ts
├── filamentSlotStore.ts       = filaments of the project after slot 1, saved in the project (lot 190)
├── presetStore.ts             = list of the presets (the selection of the application removed in Phase 15)
├── printSettingsMessageStore.ts = messages of the print settings over the viewport (Phase 15)
├── objectStore.ts
├── printerStore.ts
├── profileFileStore.ts        = state of the Export Profiles and Import Profiles windows (Phase 15)
├── materialStore.ts
├── analysisStore.ts
├── analysisTaskStore.ts       = objects being analyzed, warnings and messages of the analysis (Phase 9), triangles beyond 45 degrees (lot 82), areas of the faces (Phase 12)
├── recommendationStore.ts
├── recommendationTaskStore.ts = errors of the last generation of each recommendation (Phase 10), not saved
├── optimizationTaskStore.ts   = orientation search running, messages of the result (Phase 11), not saved
├── importStore.ts             = imports in progress and their result
├── historyStore.ts            = undo and redo stacks (Phase 6; Delete and Duplicate, lot 100; Arrange, lot 101)
├── plateCheckStore.ts         = objects out of the build volume (lot 101), not saved
├── preferencesStore.ts        = space between the objects and settings of the window read from the preferences (lot 114)
├── costSettingsStore.ts       = cost settings read from the preferences (Phase 12)
├── estimationStore.ts         = estimations of the objects (Phase 12), not saved
├── exportStore.ts             = Export window: open, step, check, report, slicer of the project, last slicer (Phase 14), the report not saved
├── propertiesPanelStore.ts    = open tab of the Properties Panel (lot 93)
├── updateStore.ts             = message of the Update Bar, setting updates.autoCheck (lot 154), not saved
├── helpStore.ts               = Help window open, versions of app:info (lot 157), not saved
├── projectStore.ts            = project of the window: token, name, place of the history saved, modified, messages, recent projects (Phase 13)
└── viewportStore.ts           = projection and view presets of the viewport, Overhang Display on or off (lot 82)
```

---

# Shared Types

```text
src/types/

├── Printer.ts
├── Material.ts
├── Filament.ts
├── FilamentSystem.ts          = number of filaments of a printer (lot 189, ADR-050)
├── FilamentSlot.ts            = filament of a slot of the project (lot 190, ADR-050)
├── PrintPreset.ts
├── Analysis.ts
├── Classification.ts
├── Recommendation.ts
├── PrintSettings.ts           = print settings of an object (Phase 15)
├── UserPreset.ts              = preset of the user (Phase 15, ADR-042)
├── ProfileFile.ts             = profile files: kinds, status, choices, summary (Phase 15, ADR-043)
├── Project.ts
├── Object3D.ts
├── Warning.ts
├── CostEstimation.ts
├── SlicerExport.ts            = request, issues, mapped plate, export report (Phase 14)
├── ProfileSync.ts             = origin of the profiles, ProfileCacheStore contract (Phase 7)
└── UserPreferences.ts
```

---

# Internationalization

```text
src/i18n/

├── LanguageManager.ts
├── LocalizationService.ts
├── NumberFormatter.ts = numbers in the format of the language (lot 81)
└── TranslationLoader.ts
```

---

# Storage

```text
src/storage/

├── CacheStorage.ts
├── PrinterProfileCache.ts     = cache of the downloaded profiles, cache/printers/ (Phase 7), cache/materials/ and cache/filaments/ (Phase 8)
├── PrinterProfileStorage.ts
├── ProfileFile.ts             = content and reading of a profile file, status and profiles to write (Phase 15, ADR-043)
├── RecentProjectsStorage.ts   = the 10 last projects, files.recentProjects of settings.json (Phase 13)
├── SettingsStorage.ts
└── StorageManager.ts
```

Phase 13 (lot 111, Q22 A): ProjectStorage.ts removed (a project kept in memory, never used).

---

# constants

```text
src/constants

├── AnalysisConstants.ts
├── ApplicationConstants.ts
├── CostConstants.ts           = numbers of the estimation, currencies (Phase 12)
├── FilamentSlotConstants.ts   = limits of the slots and parts, default colors (lot 190)
├── ObjectConstants.ts         = longest name of an object, name kept for a text (lot 106, Phase 13)
├── PresetConstants.ts
├── RecommendationConstants.ts = numbers of the recommendation rules (Phase 10)
├── SlicerExportConstants.ts   = target slicers, slicers exported, names, material families, limits of a request (Phase 14)
├── OptimizationConstants.ts   = numbers of the orientation search (Phase 11)
├── HistoryConstants.ts        = MAX_HISTORY_SIZE (undo and redo)
├── LayoutConstants.ts         = space between the objects: 10 mm by default, 0 to 50 mm; minutes of the automatic save (lot 114)
├── ProfileFileConstants.ts    = profile files: extension, format, limits; 100 printers and filaments of the user (Phase 15)
├── ProfileSigningKey.ts       = the public key of the signature of slicyweb-profiles, written by npm run profiles:keygen (lot 148; one key, decision 156)
├── ProjectConstants.ts        = extension, size limit, recovery folder and files (Phase 13)
├── UpdateConstants.ts         = address of latest.json, 24 hours, 15 s, 64 KB (lot 154, v5)
├── HelpConstants.ts           = releases page, last-version.json, LICENSES.chromium.html, help files (lot 157)
└── ViewportConstants.ts       = coordinate system, colors and camera of the viewport (ADR-028)
```
---

# Utils

```text
src/utils/

├── Base64.ts                  = base64 of bytes, the same text in Node.js and the page (lot 172)
├── HelpMarkdown.ts            = reads the small Markdown of the help files, no HTML (lot 157)
├── LicenseText.ts             = the user licence of Windows and the site, its text version (lot 174)
├── Platform.ts                = Windows or the site: what the window shows differently, the browser (lots 172, 174)
├── ZodConfig.ts               = Zod without generated code in the page, imported first (lot 171 v2)
└── cn.ts
```

---

# Tests

```text
tests/

├── unit/
│   ├── build/
│   │   ├── HelpFiles.test.ts = manual (11 sections since lot 174) and release notes in 3 languages, user licence (lot 157)
│   │   ├── Installer.test.ts = .wyproj command with quotes: installer.nsh included and run after electron-builder, check of the installer (lot 154 v5); licence page (lot 157)
│   │   ├── ThirdPartyLicenses.test.ts = open-source components shipped, known licences, texts (lot 157)
│   │   └── WebHeaders.test.ts = _headers of the site (lot 177)
│   ├── cost_engine/
│   │   ├── CostEngine.test.ts = volumes, time, electricity, sum, areas of the faces (Phase 12)
│   │   └── CuraMeasure.test.ts = the estimation of the 3 models of the measure against Cura, mean gap within ±20 % (lot 151, KI-032)
│   ├── electron/
│   │   ├── AppIPC.test.ts = .wyproj of the command line, app:launchFile, update:check (24 hours, the limit of GitHub not counted), update:download (lot 154); app:info, app:open (lot 157)
│   │   ├── ExportIPC.test.ts = export:slicer, export:showInFolder, Save dialog replaced (Phase 14)
│   │   ├── MaterialIPC.test.ts = material:getAll, filament:* channels (Phase 8)
│   │   └── PrinterIPC.test.ts = printer:* channels (Phase 7)
│   ├── gui/
│   │   ├── dialogs/
│   │   │   ├── filamentForm.test.ts = form of the Filament Manager (Phase 8)
│   │   │   └── printerForm.test.ts = form of the Printer Manager (Phase 7)
│   │   └── hooks/
│   │       └── UndoRedoShortcuts.test.ts = keys of undo and redo (Phase 6)
│   ├── importer/
│   │   ├── ThreeMFPaint.test.ts = painted colors of a 3MF read and exported, standard colors, mirrored, sunk, EXP_021 (lot 191)
│   │   ├── ThreeMFParts.test.ts = parts of a 3MF of OrcaSlicer and PrusaSlicer read back, modifier left out (lot 190)
│   │   └── ThreeMFPlates.test.ts = plates of a 3MF file of Bambu Studio and OrcaSlicer, MF_005 (lot 135)
│   ├── filament_systems/
│   │   └── FilamentSystems.test.ts = data/filament-systems/, schema, service, line Filaments, SYNC_004 (lot 189)
│   ├── i18n/
│   │   └── NumberFormatter.test.ts = numbers in the format of the language (lot 81)
│   ├── material_database/
│   │   ├── MaterialLoading.test.ts = material and filament profile files, MaterialSchema, FilamentSchema (Phase 8)
│   │   ├── MaterialProfiles.test.ts = the profiles of data/materials/ and data/filaments/ (Phase 8)
│   │   └── UserFilaments.test.ts = filaments entered by the user (Phase 8)
│   ├── model_analysis/
│   │   ├── ModelAnalyzer.test.ts = base of the model analysis, stability, overhangs, bridges, thin walls, worker (Phase 9)
│   │   └── SupportZones.test.ts = zones of support: a small island always kept, small zones and short bridges left out, on the part, sunk object (lot 182)
│   ├── preset_engine/
│   │   └── PresetLoading.test.ts = presets of data/presets/, PresetSchema, preset:getAll (Phase 10)
│   ├── printer_database/
│   │   ├── PrinterLoading.test.ts = printer profile files, PrinterSchema (Phase 7)
│   │   ├── PrinterProfiles.test.ts = the profiles of data/printers/ and their index.json (Phase 7)
│   │   └── UserPrinters.test.ts = printers entered by the user (Phase 7)
│   ├── recommendation_engine/
│   │   └── RecommendationEngine.test.ts = limits, temperatures, retraction, supports, warnings, confidence (Phase 10)
│   ├── repositories/
│   │   ├── MaterialRepositorySync.test.ts = download of the materials and filaments of the profile repository (Phase 8)
│   │   ├── AppUpdateCheck.test.ts = versions, latest.json, errors and limit of the server, page refused (lot 154, v5)
│   │   ├── PrinterRepositorySync.test.ts = download of the profile repository (Phase 7)
│   │   ├── ProfileSignature.test.ts = signature of index.json with the key of the tests (lot 148)
│   │   ├── OldVersionUpdate.test.ts = the profiles v1.5.0 with filament-systems/ accepted by the lists of SlicyWeb 1.2.0 (lot 189)
│   │   └── TemplateRepositorySync.test.ts = mapping files of templates/, their cache, read by the export (lot 148)
│   ├── renderer/
│   │   ├── NavigationCube.test.ts = navigation cube: faces, axes, face looked at (lot 74)
│   │   ├── ObjectRenderer.test.ts = selection rectangle (Phase 6)
│   │   └── WorkspaceHelpers.test.ts = plate seen from below: camera under the plate, grid lighter (lot 184)
│   ├── scene/
│   │   ├── MeshCut.test.ts = cut of a sunk object at the plate: area, volume, hole, open mesh (lot 139)
│   │   ├── ObjectTransform.test.ts = Transform Rules (ADR-031)
│   │   ├── PaintCodec.test.ts = text of a painted triangle as the slicers write it (lot 191)
│   │   ├── PlateLayout.test.ts = out of the build volume, Arrange, free place of a copy (lot 101); objects turned moved apart, 10 mm (lot 106)
│   │   └── SceneIntegration.test.ts = place of a new object: center, or the nearest free place (lot 106)
│   ├── slicer_export/
│   │   ├── CuraExport.test.ts = Cura: mapping file, plate rules, 3MF and profile read back, placement, EXP_017 (lot 118)
│   │   ├── exportTestData.ts = requests of an export made by the real engines (Phase 14)
│   │   ├── SinkExport.test.ts = sunk object cut at the export, depth in the report, EXP_018 (lot 139)
│   │   ├── SupportExport.test.ts = zones of support painted for OrcaSlicer and PrusaSlicer, manual type, build plate only, blockers of Cura (lot 182)
│   │   ├── FilamentSlotExport.test.ts = a filament per object and part for the four slicers, EXP_019, EXP_020, sunk parts (lot 190)
│   │   ├── ExpertExport.test.ts = expert settings of each object, the settings and layer files of each slicer, the codes of the report (lot 183)
│   │   ├── PrusaExport.test.ts = PrusaSlicer: mapping file, settings of each object, values by hand, 3MF read back, placement (lot 119)
│   │   └── SlicerExport.test.ts = mapping file, conversions, plate rules, Validation Rules, 3MF and profiles read back, files written (Phase 14)
│   ├── schemas/
│   │   └── AnalysisSchema.test.ts = Complete Analysis Schema, classification null (Phase 9)
│   ├── storage/
│   │   └── SettingsStorage.test.ts = settings.json, printer, material and gui settings (Phases 7 and 8, lot 93), cost (Phase 12), layout (lot 114), export (lot 117), updates (lot 154), export.curaProfiles (lot 181)
│   ├── services/
│   │   ├── Arrange.test.ts = Plate Check, Arrange, copy inside the plate (lot 101), space of the preferences (lot 114)
│   │   ├── CostEstimation.test.ts = estimation of the objects, prices and powers, values typed in the Costs section (Phase 12)
│   │   ├── AnalysisService.test.ts = automatic analysis, gesture, dropped computation, ANA_001, ANA_002, Tools menu (Phase 9)
│   │   ├── FilamentSlotService.test.ts = slots of the project, object and parts, removal, undo and redo (lot 190)
│   │   ├── GroupTransform.test.ts = several objects selected (Phase 6)
│   │   ├── ObjectEdit.test.ts = Delete and Duplicate, undo and redo (lot 100)
│   │   ├── ObjectState.test.ts = Rename, Hide, Lock, Arrange around a locked object, undo and redo (lot 106)
│   │   ├── MaterialSelection.test.ts = materials and filaments of the window, last choice, families of a printer (Phase 8)
│   │   ├── Preferences.test.ts = values typed in the Preferences window, settings saved, settings:update with layout (lot 114)
│   │   ├── PrinterSelection.test.ts = printers of the window, last printer, profiles (Phase 7)
│   │   ├── ProfileSync.test.ts = check of the profile repository, cache (Phase 7)
│   │   ├── PropertiesTab.test.ts = open tab of the Properties Panel (lot 95)
│   │   ├── SlicerExportProfile.test.ts = stable profile of Cura: new, unchanged, changed, 50 at most (lot 181)
│   │   ├── SupportZoneService.test.ts = corrections of the zones, placement changed, click, Back to the zones of SlicyWeb, undo (lot 182)
│   │   ├── TransformService.test.ts = transform changes, object on the plate, gesture state
│   │   ├── UpdateService.test.ts = search at start and by the Help menu, bar, setting (lot 154)
│   │   ├── HelpService.test.ts = bar "is installed", help files, components, licence, app:open (lot 157)
│   │   └── UndoRedo.test.ts = undo and redo of the transform changes
│   ├── utils/
│   │   └── HelpMarkdown.test.ts = small Markdown of the help files: sections, lists, bold, links; no HTML (lot 157)
│   └── web/
│       ├── PlatformLayer.test.ts = SHA-256, paths and file system of the site against Node.js, Base64 (lots 171, 172)
│       ├── WebFiles.test.ts = windows of the browser, files sent or downloaded, dropped files, recent projects (lot 172)
│       ├── WebMain.test.ts = handlers of Windows on the platform layer, answers of the site, files, web bridge (lots 171, 172)
│       ├── WebSite.test.ts = licence of the site, browser of About, part of the site missing (lot 174)
│       └── WebStartup.test.ts = app-data.json, browser check, language, one tab (lot 171)
├── fixtures/
│   └── ki032/ = the 3 STL models of the measure against Cura and the numbers of Cura 5.13.0 (cura-5.13.0.json) (lot 151)
├── helpers/
│   ├── paint3mf.ts = a painted cube of OrcaSlicer with the filaments of the project (lot 191)
│   ├── parts3mf.ts = 3MF files with parts and extruders (lot 190)
│   ├── plates3mf.ts = 3MF files with plates of Bambu Studio and OrcaSlicer (lot 135)
│   └── profileSigning.ts = keys of the tests, signed fake repositories (lot 148)
├── e2e/
    ├── fixtures.ts = starts the built application, test files, opens a tab of the Properties Panel, opens the Preferences window, kills the main process by its id (killApp), starts without Playwright (startDirect) (lot 154 v4)
    ├── analysis.spec.ts = analysis shown after the import and a change of scale, ANA_002, Tools menu (Phase 9)
    ├── app.spec.ts = main window, languages, numbers in the format of the language
    ├── estimation.spec.ts = Estimation section, Costs page of the Preferences window, Plate in the status bar, amounts in three languages (Phase 12)
    ├── hebrew-units.spec.ts = in Hebrew, every number drawn at the left of its unit, on every screen (lot 109)
    ├── filaments.spec.ts = filaments of the project, right click and undo, parts of a 3MF, export to Cura and OrcaSlicer (lot 190)
    ├── paint.spec.ts = a painted 3MF: its slots, its painted triangles drawn, export to OrcaSlicer and the steps of the slots (lot 191)
    ├── edit.spec.ts = Edit > Delete and Edit > Duplicate, Delete key, Ctrl+D, confirmation, undo (lot 100)
    ├── export.spec.ts = Export window, 3MF and profiles written, report, Show in folder, EXP_013 (Phase 14); Cura (lot 118); PrusaSlicer (lot 119)
    ├── import.spec.ts = STL and 3MF import, refused files
    ├── import-plates.spec.ts = plates of a 3MF file: one plate, both plates, Cancel, MF_005 (lot 135)
    ├── object-state.spec.ts = Rename, Hide, Unhide All (Alt+H in three languages), Lock, click in the empty part of the Object Panel (lot 106)
    ├── sink.spec.ts = sunk object: Position Z, limits, undo, project, export read back (lot 139)
    ├── supports.spec.ts = Support Display, a small island, a click on a zone, undo, export painted for OrcaSlicer (lot 182)
    ├── plate.spec.ts = warning out of the plate, Arrange, Ctrl+D near the edge (lot 101)
    ├── material.spec.ts = materials and filaments served by the main process (Phase 8)
    ├── preferences.spec.ts = Preferences window: menu and Ctrl+, pages, space between objects, start and automatic save, Hebrew (lot 114)
    ├── preset.spec.ts = presets served by the main process (Phase 10)
    ├── printer.spec.ts = printers served by the main process, Printer section, Printer Manager, profiles (Phase 7)
    ├── tabs.spec.ts = tabs of the Properties Panel, Printer at start, red dot (lots 93 and 95)
    ├── transform.spec.ts = transforms, undo and redo, several objects (Phase 6)
    ├── network.spec.ts = no data leaves the PC: only raw.githubusercontent.com, during a start, Refresh Profiles and Check For Updates (lot 160)
    ├── support/
    │   └── network-hook.cjs = loaded before SlicyWeb (electron -r): notes and closes each connection of the main process (lot 160)
    ├── help.spec.ts = F1 and the manual, French and Hebrew, Release Notes, About, bar "is installed" (lot 157)
    ├── updates.spec.ts = .wyproj at start and from a second start (a real one quits at once, v4), Update Bar with a fake server (error and limit of the server, v5), setting (lot 154)
    └── viewport.spec.ts = navigation cube (lot 74)
├── e2e-web/                   = npm run test:e2e:web, playwright.web.config.mts (lot 171)
│   ├── files.spec.ts = the site in Chromium: save, open, recent projects, export downloaded, copy of the automatic save, leaving a modified tab (lot 172), notice of the first save (lot 174)
│   ├── site.spec.ts = the site in Chromium: start, printers, import, language kept, Refresh Profiles, one tab, browser not supported, phone; licence, About, Reload the page (lot 174)
│   ├── siteFixtures.ts = opens the site, the licence accepted (lot 174)
│   └── smoke.spec.ts = @smoke: licence, import, save and open; Chromium, Firefox, WebKit (lot 177)
└── perf/                      = npm run test:perf, playwright.perf.config.mts (lot 160)
    ├── performance.spec.ts = start, STL of 50 MB (import, analysis, memory, optimization), automatic save and recovery, STL of 500 MB noted only
    ├── perfSupport.ts = a measure, strict or noted only
    ├── PerfReporter.ts = table of the measures, test-results-perf/performance.json
    └── sphereStl.ts = binary STL of a closed sphere, written in pieces
```

---

# Assets

```text
assets/

├── icons/
│   └── icon.png               = icon of the application and of the installer, 512 x 512 (lot 154)
└── installer/
    ├── installer.nsh          = additions to the NSIS installer: the .wyproj command with the program in quotes (lot 154 v5); check box of the licence page (lot 157)
    ├── license_en_US.txt      = user licence, English, the text that prevails (lot 157)
    ├── license_fr_FR.txt      = user licence, French (lot 157)
    └── license_he_IL.txt      = user licence, Hebrew (lot 157)
```

---

# Scripts

```text
scripts/

└── build/
    ├── check-locales.mjs      = checks that en, fr and he dictionaries share the same keys
    ├── check-ipc-channels.mjs = checks the IPC allow list against the registered handlers
    ├── check-installer.mjs    = checks the .wyproj command and icon in the built installer, run by npm run dist (lot 154 v5)
    ├── check-installer.d.mts  = types of check-installer.mjs, for the unit tests (lot 154 v5)
    ├── third-party-licenses.mjs = open-source components shipped and their licence texts, for npm run build (lot 157)
    ├── third-party-licenses.d.mts = types of third-party-licenses.mjs (lot 157)
    ├── web-app-data.mjs       = app-data.json of the site: the files of data/ that the installer ships (lot 171)
    ├── web-app-data.d.mts     = types of web-app-data.mjs (lot 171)
    ├── web-headers.mjs        = _headers of the site for Cloudflare Pages (lot 177)
    ├── web-headers.d.mts      = types of web-headers.mjs (lot 177)
    ├── generate-profile-index.mjs = writes data/printers/index.json (npm run profiles:index -- vX.Y.Z), data/materials/, data/filaments/, data/templates/ or data/filament-systems/index.json (-- vX.Y.Z materials, filaments, templates, filament-systems)
    ├── profile-signing.mjs    = key file, password, public key of the application, folder to publish (shared, lot 148)
    ├── profiles-keygen.mjs    = npm run profiles:keygen: the key pair, then signs (lot 148)
    └── profiles-sign.mjs      = npm run profiles:sign: writes index.json.sig next to the four index.json (lot 148)
```

---

# Public

```text
public/
├── help/                      = read by Help > Documentation and Release Notes (lot 157)
│   ├── en/
│   │   ├── manual.md
│   │   └── release-notes.md
│   ├── fr/
│   └── he/
├── locales/
│   ├── en.json
│   ├── fr.json
│   └── he.json
```

---

# Planned Items (Not Yet Created)

This document describes the target structure of the project.

The following items are part of the target structure but do not exist yet in the repository.

They must not be assumed to exist.

Root configuration files (Phase 1 - Project Bootstrap, ADR-025):

```text
electron-builder.json
```

Application packaging is not configured yet: no packaging setting (application identifier, product name, targets) is documented.

Source directories and files:

```text
src/gui/layouts/
src/gui/windows/
src/gui/themes/
src/recovery/backups/
src/schemas/ErrorSchema.ts
```

When one of these items is created, remove it from this list.

---

# Structure Rules

1. Every directory must have a single responsibility.

2. Business logic must never be placed in GUI.

3. Shared logic must be extracted into Services or Utils.

4. New modules must be documented.

5. Architecture changes require documentation updates.

6. Documentation structure must remain synchronized with implementation structure.

7. File ownership must follow FILE_OWNERSHIP_MATRIX.md

8. Domain boundaries must follow DOMAIN_BOUNDARIES.md

9. Domain dependencies must follow DOMAINS_DEPENDENCY_MATRIX.md

10. Impact analysis is mandatory before modifications

11. Documentation updates must follow DOCUMENT_UPDATE_MATRIX.md

12. Bug fixes must follow BUG_ANALYSIS_PROTOCOL.md

---

# Future Reserved Modules

```text
machine_learning/

multi_material/

cloud/

remote_printer/

webcam/

marketplace/
```

---

# Governance Rules

All modifications must follow:

CLAUDE_GOVERNANCE_PROTOCOL.md

CLAUDE_CHANGE_IMPACT_RULES.md

CLAUDE_FILE_UPDATE_RULES.md

CHANGE_CLASSIFICATION_RULES.md

PROJECT_IMPACT_MATRIX.md

CHANGE_VERIFICATION_CHECKLIST.md

DOCUMENT_UPDATE_MATRIX.md

BUG_ANALYSIS_PROTOCOL.md

UPDATE_GOVERNANCE_PROTOCOL.md

---

# Golden Rule

---

A new contributor should be able to understand where a file belongs in less than 60 seconds.

---

# End Of Document
