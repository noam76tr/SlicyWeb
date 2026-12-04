# SlicyWeb SMART SLICER

# DOMAINS DEPENDENCY MATRIX

Version: 2.9.0

Status: Approved

Priority: Critical

---

# Purpose

This document defines all allowed and forbidden dependencies between project domains.

The objective is to:

- Preserve architecture integrity
- Prevent domain coupling
- Prevent circular dependencies
- Prevent architectural violations
- Improve maintainability
- Reduce regressions
- Improve scalability
- Simplify future development

All modules, services, APIs, engines, and future extensions must comply with this matrix.

---

# Dependency Philosophy

Dependencies must always flow inward.

Business logic must remain independent from presentation logic.

Infrastructure concerns must remain isolated.

User interface components must not directly depend on low-level systems.

---

# Dependency Rule

Allowed:

```text
Higher Level
↓
Lower Level
```

Forbidden:

```text
Lower Level
↓
Higher Level
```

Example:

Allowed:

```text
GUI
↓
Services
```

Forbidden:

```text
Services
↓
GUI
```

---

# Architecture Layers

```text
GUI Domain
↓
Application Domain
↓
Service Domain
↓
Repository Domain
↓
RepositorySync Domain
↓
External Sources
```

Dependencies must follow this order.

---

# Domain Overview

Current Domains:

```text
GUI
Viewport
Scene
Import
Analysis
Classification
Recommendation
Optimization
Profiles
Presets
State Management
IPC
API
Repositories
RepositorySync
Storage
Validation
Notification
Cost Estimation
Project Management
Slicer Export
Internationalization
Security
Testing
```

---

# GUI DOMAIN

Purpose:

Responsible for:

- Rendering
- User Interaction
- User Controls
- Layout
- Menus
- Panels

Owns:

```text
GUI_SPEC.md
src/gui/ (except src/gui/viewport/, owned by the Viewport Domain)
src/components/
src/pages/
```

Can Depend On:

```text
Application Domain
Service Domain
State Management Domain
IPC Domain
Notification Domain
Internationalization Domain
Viewport Domain
```

The GUI mounts the 3D viewport component (src/gui/viewport/Viewport.tsx) in the main window and passes its translated texts as properties. The Viewport Domain does not depend on the GUI Domain (ADR-028).

The GUI reads its texts, the current language and the text direction through the Internationalization Domain (src/gui/components/I18nProvider.tsx, src/gui/hooks/useTranslation.ts). The Internationalization Domain does not depend on the GUI Domain.

Cannot Depend On:

```text
Repository Domain
RepositorySync Domain
Storage Domain
Analysis Domain
Classification Domain
Recommendation Domain
Optimization Domain
```

Forbidden:

```text
GUI
↓
Repository
```

```text
GUI
↓
Database
```

```text
GUI
↓
Remote Sources
```

---

# VIEWPORT DOMAIN

Purpose:

Responsible for:

- Three.js Integration
- Camera
- Rendering
- Selection
- Visual Transformations

Owns:

```text
src/renderer/
src/gui/viewport/
src/constants/ViewportConstants.ts
```

Can Depend On:

```text
Scene Domain
State Management Domain
Internationalization Domain
```

Cannot Depend On:

```text
GUI Domain
Repository Domain
RepositorySync Domain
Analysis Domain
Recommendation Domain
```

---

# APPLICATION DOMAIN

Purpose:

Coordinates application workflows.

Can Depend On:

```text
Service Domain
State Management Domain
IPC Domain
```

Cannot Depend On:

```text
GUI Domain
RepositorySync Domain
Remote Sources
```

---

# SERVICE DOMAIN

Purpose:

Business logic orchestration.

Can Depend On:

```text
Repository Domain
RepositorySync Domain
Validation Domain
Profiles Domain
Analysis Domain
Classification Domain
Recommendation Domain
Optimization Domain
Notification Domain
Cost Estimation Domain
State Management Domain
IPC Domain
Import Domain
Scene Domain
```

The Service Domain triggers the import (ImportService, ADR-029); the GUI calls ImportService.

Phase 15 (2.8.0, ADR-044, ADM-040; lot 135): the plates of a 3MF file are read by the Import Domain (ThreeMFPlates, in the import Web Worker). ImportManager asks which plates to import through a chooser given by ImportService; ImportService opens the window of the plates through State Management (importStore) and waits for its answer. The Import Domain never knows the GUI.

The Service Domain changes the transform of the objects (TransformService, Phase 6): it uses the geometry and the meaning of the transform of the Scene Domain (GeometryRegistry, ObjectTransform, ADR-031); the GUI calls TransformService.

The Service Domain starts the model analysis (AnalysisService, Phase 9, ADR-034 D7): it reads the geometry of the Scene Domain (GeometryRegistry), runs the Analysis Domain in its Web Worker (AnalysisRunner), validates the result (AnalysisSchema) and stores it (State Management); it waits for the end of a gesture of TransformService. The GUI calls AnalysisService (Tools menu). Since Phase 10 (lot 85, ADR-035 D2), the result contains the classification; AnalysisService keeps a category chosen by the user through the Classification Domain (ClassificationEngine.keepUserChoice).

Cannot Depend On:

```text
GUI Domain
Viewport Domain
```

Required Flow:

```text
IPC
↓
Service
↓
Repository
├── Local Storage / Cache
└── RepositorySync
    ↓
    Remote Sources
```

---

# STATE MANAGEMENT DOMAIN

Purpose:

Application state ownership.

Owns:

```text
src/state/
```

Can Depend On:

```text
Service Domain
Validation Domain
```

Cannot Depend On:

```text
RepositorySync Domain
Remote Sources
GUI Components
```

---

# IMPORT DOMAIN

Purpose:

File import.

Can Depend On:

```text
Validation Domain
Scene Domain
Storage Domain
```

Cannot Depend On:

```text
GUI Domain
Recommendation Domain
```

---

# SCENE DOMAIN

Purpose:

Scene management.

Can Depend On:

```text
State Management Domain
```

Cannot Depend On:

```text
Import Domain
Repository Domain
RepositorySync Domain
```

The Import Domain registers imported objects in the scene (IMPORT_EXPORT_SPEC.md, Scene Integration); the Scene Domain does not depend on the Import Domain (no circular dependency).

Phase 15 (2.9.0, ADR-045, ADM-041; lot 139): the cut of a sunk object at the plate belongs to the Scene Domain (src/scene/MeshCut.ts, pure code, three.js only). The Analysis Domain (ModelAnalyzer), the Slicer Export Domain (SlicerExportManager), the Viewport (ObjectRenderer) and the Service Domain (TransformService, AnalysisService) use it; each of them could already depend on the Scene Domain. No new dependency between domains.

---

# ANALYSIS DOMAIN

Purpose:

Geometry analysis.

Can Depend On:

```text
Scene Domain
Profiles Domain
Validation Domain
```

Cannot Depend On:

```text
GUI Domain
Repository Domain
RepositorySync Domain
Remote Sources
```

Must Remain:

```text
Deterministic
Reproducible
Testable
```

---

Analysis Worker (Phase 10 lot 85, ADR-035 D2; DATA_SCHEMA.md 3.10.0: the classification is computed with the analysis, in the same Web Worker): the entry file of the worker (src/model_analysis/workers/modelAnalysis.worker.ts) joins the two domains. It gives the classifier of the Classification Domain (ClassificationEngine.classifyModel) to the Analysis Domain (ModelAnalyzer.runAnalysisRequest), which calls it on the placed mesh. The modules of the Analysis Domain never import the Classification Domain; the Classification Domain depends on the Analysis Domain (types of the placed mesh and of the result).

---

# CLASSIFICATION DOMAIN

Purpose:

Object classification.

Can Depend On:

```text
Analysis Domain
Profiles Domain
Validation Domain
```

Cannot Depend On:

```text
GUI Domain
Storage Domain
RepositorySync Domain
```

---

# RECOMMENDATION DOMAIN

Purpose:

Recommendation generation.

Can Depend On:

```text
Analysis Domain
Classification Domain
Profiles Domain
Presets Domain
Validation Domain
Optimization Domain
```

Cannot Depend On:

```text
GUI Domain
RepositorySync Domain
Remote Sources
```

---

# OPTIMIZATION DOMAIN

Purpose:

Optimization processing.

Can Depend On:

```text
Analysis Domain
Classification Domain
Profiles Domain
```

Cannot Depend On:

```text
GUI Domain
RepositorySync Domain
Recommendation Domain
```

Phase 11 (2.1.0, ADR-036 D7): the Optimization Domain no longer depends on the Recommendation Domain; the Recommendation Domain may still depend on the Optimization Domain. Before, each could depend on the other: a cycle (Circular Dependency Rule). The orientation search uses the functions of the Analysis Domain (overhangs, stability) on the object turned, and the build volume of the selected printer (types of the Profiles Domain, given by the caller); it never reads a recommendation. After a new orientation, the recommendation is generated again from the new analysis (DATA_SCHEMA.md, Object Reference Rules).

Phase 15 (2.5.0, ADR-041, ADM-037): the optimization of time and material (src/optimization_engine/PrintSettingsOptimizer.ts) still does not depend on the Recommendation Domain nor on the Cost Estimation: it reads only shared types (src/types/) and receives two functions from its caller, one that generates a recommendation with given print settings and one that estimates it. The caller is PrintSettingsService (Services layer), which may use the Recommendation Engine, the estimation and the stores. The values of the user (src/recommendation_engine/UserValues.ts) belong to the Recommendation Domain; the GUI reads them for the labels and the kinds of the fields only.

---

# PROFILES DOMAIN

Purpose:

Printer, material and filament profiles.

Owns:

```text
PRINTER_PROFILE_SPEC.md
MATERIAL_PROFILE_SPEC.md
FILAMENT_SETTINGS_SPEC.md
```

Can Depend On:

```text
Validation Domain
Storage Domain
Repository Domain
```

Cannot Depend On:

```text
GUI Domain
Recommendation Domain
Optimization Domain
```

---

# PRESETS DOMAIN

Purpose:

Print presets.

Can Depend On:

```text
Profiles Domain
Validation Domain
Storage Domain
```

Storage Domain (Phase 10 lot 86, ADR-035 D4): PresetLoader (src/preset_engine/) reads the preset files of data/presets/ in the main process with the reader of the profile files (PrinterProfileStorage), as the material and filament profiles.

Phase 15 (2.6.0, ADR-042, ADM-038; lot 126): UserPresetManager (src/preset_engine/) reads and writes the presets of the user in presets/ of the user data folder, with the same reader and writer (Storage Domain) and UserPresetSchema (Validation Domain). How the values of a preset of the user and of an object are put together (src/recommendation_engine/UserPresets.ts) belongs to the Recommendation Domain, with the values of the user: the Presets Domain never depends on the Recommendation Domain. In the window, PresetLibraryService (Services layer) sends the changes through the PresetIPC channels and keeps the presets of the user in presetStore (State Management); the GUI only reads them.

Cannot Depend On:

```text
GUI Domain
RepositorySync Domain
```

---

# VALIDATION DOMAIN

Purpose:

Validation of all external and internal data.

Can Depend On:

```text
DATA_SCHEMA.md
Profiles Domain
Presets Domain
```

Cannot Depend On:

```text
GUI Domain
RepositorySync Domain
```

Validation must remain independent.

---

# API DOMAIN

Purpose:

API contracts and payload specifications.

Can Depend On:

```text
Validation Domain
Data Schema Contracts
```

Cannot Depend On:

```text
GUI Domain
Service Domain (Service implements API, not vice-versa)
RepositorySync Domain
Repository Domain
Storage Domain
```

API must:

```text
Define Service Contracts
Define Payload Formats
Define Response Formats
Define Error Formats
Remain Independent from Implementation
```

API must not:

```text
Contain Business Logic
Contain Rendering Logic
Perform Validation (Validation Domain does)
Access Storage
Access Remote Sources
```

---

# IPC DOMAIN

Purpose:

Electron Renderer ↔ Main communication.

Can Depend On:

```text
Service Domain
Validation Domain
Security Domain
```

Cannot Depend On:

```text
GUI Domain (directly, GUI uses IPC through Services)
RepositorySync Domain
Remote Sources
Repository Domain (directly, through Services)
Storage Domain (directly, through Services)
```

Required Flow:

```text
Renderer (GUI)
↓
IPC
↓
Service
↓
Repository
```

IPC must:

```text
Validate All Renderer Requests
Serialize Responses Safely
Propagate Errors Safely
Enforce Request Authentication
Prevent Direct Access to Storage/Repository/RepositorySync
```

IPC must not:

```text
Contain Business Logic
Access Remote Sources
Access Storage Directly
```

Phase 13 (2.2.0, ADR-038): ProjectIPC uses the Project Management Domain as its service in the main process (ProjectManager, AutoSaveService, RecoveryManager), as PresetIPC uses PresetLoader. The list of recent projects (RecentProjectsStorage, files.recentProjects of settings.json) is given to ProjectIPC at its creation by main.ts, as SettingsIPC is given its storage through StorageService: ProjectIPC only calls its add, remove, list and clear.

Phase 15 (2.7.0, ADR-043, ADM-039; lot 131): ProfileFileIPC is given PrinterService, FilamentService (Service Domain) and UserPresetManager (Presets Domain, as PresetIPC) by main.ts; it writes every profile of a file through them, never in the user data folder by itself. It opens the Windows dialogs and reads or writes the chosen .wyprofiles file itself, as ProjectIPC and ExportIPC do for the files chosen by the user. The content of the file is built and read by pure functions of the Storage Domain (src/storage/ProfileFile.ts), with the strict schemas of the Validation Domain. In the window, ProfileFileService (Services layer) calls profile:export, profile:read and profile:import and keeps the state of the windows in profileFileStore (State Management); the GUI only reads it.

---

# REPOSITORY DOMAIN

Purpose:

Local repository access and data coordination.

Can Depend On:

```text
Storage Domain
Validation Domain
RepositorySync Domain
State Management Domain
```

Cannot Depend On:

```text
GUI Domain
Analysis Domain
Recommendation Domain
Optimization Domain
Service Domain (directly, only through defined contracts)
```

Required Flow:

```text
Service
↓
Repository
├── Storage (for local data)
└── RepositorySync (for remote data)
```

Repository must:

```text
Coordinate Local Storage / Cache
Coordinate RepositorySync Requests
Validate Repository Data Before Use
Normalize External Data
Reject Invalid Data
```

---

# REPOSITORYSYNC DOMAIN

Purpose:

Validated external synchronization.

Can Depend On:

```text
Remote Sources
Validation Domain
Security Domain
```

Cannot Depend On:

```text
GUI Domain
Analysis Domain
Recommendation Domain
Optimization Domain
Repository Domain (Repository calls RepositorySync, not vice-versa)
Service Domain
```

Required Flow:

```text
Repository
↓
RepositorySync
↓
Remote Sources
↓
Validation
↓
Repository
```

RepositorySync must:

```text
Access Only Remote Sources (never Storage)
Validate All Remote Responses
Reject Invalid Remote Data
Return Normalized Synchronization Results
Handle Remote Errors Safely
Return Error Codes (never Expose Raw Errors)
```

RepositorySync must not:

```text
Write Directly to Storage
Bypass Repository
Expose Raw Remote Data
Contain Repository Logic
```

---

# STORAGE DOMAIN

Purpose:

Local persistence and cache management.

Can Depend On:

```text
Validation Domain
```

Cannot Depend On:

```text
GUI Domain
Analysis Domain
Recommendation Domain
RepositorySync Domain
Repository Domain (Repository calls Storage, not vice-versa)
```

Storage must:

```text
Persist Validated Data Only
Manage Cache Lifecycle
Invalidate Expired Cache Entries
Reject Corrupted Data
Provide Local File Access
```

Storage must not:

```text
Perform Geometry Analysis
Generate Recommendations
Access Remote Sources
Coordinate with RepositorySync Directly
```

---

# NOTIFICATION DOMAIN

Purpose:

User notifications.

Can Depend On:

```text
Service Domain
Recommendation Domain
Validation Domain
```

Cannot Depend On:

```text
RepositorySync Domain
Remote Sources
```

---

# COST ESTIMATION DOMAIN

Purpose:

Cost calculations.

Can Depend On:

```text
Profiles Domain
Recommendation Domain
Analysis Domain
```

Cannot Depend On:

```text
GUI Domain
RepositorySync Domain
```

---

# SLICER EXPORT DOMAIN

Version 2.3.0 (lot 116, ADR-040): export to the target slicer (SLICER_EXPORT_SPEC.md 2.0.0).

Purpose:

Validation, mapping and writing of the export files.

Can Depend On:

```text
Recommendation Domain (the recommendations, read only)
Analysis Domain (the dimensions, read only)
Scene Domain (the transform and the geometry of the objects)
Profiles Domain (the printer, the material, the filament, read only)
Validation Domain
```

Cannot Depend On:

```text
GUI Domain
Project Management Domain (an export never changes the project)
RepositorySync Domain
```

The IPC Domain calls the Slicer Export Domain in the main process (export:slicer); the GUI reaches it only through the IPC Domain.

Version 2.4.0 (lot 117): the Target Slicer Values (src/constants/SlicerExportConstants.ts, TargetSlicerSchema of src/schemas/SlicerMappingSchema.ts) are data of this domain that the Project Management Domain and the Storage Domain may read, to validate targetSlicer of a project and export.lastSlicer of the settings. The window side of the export (SlicerExportService, exportStore) is in the Services and State layers; it calls the main process only through export:slicer and export:showInFolder.

---

# PROJECT MANAGEMENT DOMAIN

Purpose:

Save, load and recovery.

Can Depend On:

```text
Storage Domain
Validation Domain
Scene Domain
Analysis Domain (data only)
Recommendation Domain (data only)
Profiles Domain (data only)
Slicer Export Domain (the Target Slicer Values only, 2.4.0)
```

Phase 13 (2.2.0; DECISIONS.md, ADR-038; decision 119 of Noam, Q22 A): Project Management reads and writes the analyses, the recommendations and the copies of the printer, material and filament profiles of a project (their schemas and types), and never computes them: the analysis, the recommendation and the selection of the profiles stay in their domains.

Cannot Depend On:

```text
GUI Domain
RepositorySync Domain
```

---

# INTERNATIONALIZATION DOMAIN

Purpose:

Localization and language management.

Responsible For:

```text
- Language Selection
- Translation Loading
- Translation Resolution
- Localization Services
- Language Persistence
```

Owns:

```text
src/i18n/
LanguageManager.ts
LocalizationService.ts
TranslationLoader.ts
public/locales/
```

Can Depend On:

```text
Validation Domain
Storage Domain
```

Cannot Depend On:

```text
GUI Domain
RepositorySync Domain
Remote Sources
```

Requirements:

```text
- No hardcoded UI text
- Language-neutral project files
- Externalized translations
- Consistent localization behavior
```

Managed Languages:

```text
English
French
Hebrew
```

---

# SECURITY DOMAIN

Purpose:

Security enforcement and trust validation.

Can Depend On:

```text
Validation Domain
Repository Domain
Storage Domain
API Domain
Data Schema Contracts
```

Cannot Depend On:

```text
GUI Domain
RepositorySync Domain (but receives data from it for validation)
Analysis Domain
Recommendation Domain
```

Security must:

```text
Define Security Policies
Validate Input Safety
Validate Repository Data Integrity
Validate Remote Source Trust
Protect Credentials
Protect Sensitive Data
Control Error Exposure
```

Security must not:

```text
Perform Geometry Analysis
Generate Recommendations
Render UI
Access Remote Sources Directly
```

Required Flow:

```text
RepositorySync
↓
Security Validation
↓
Repository
↓
Storage
```

---

# TESTING DOMAIN

Purpose:

Verification.

Can Depend On:

```text
Any Domain
```

Production domains must never depend on testing domains.

---

# Remote Sources

Examples:

```text
GitHub
REST APIs
External Repositories
Cloud Providers
```

Remote sources must only be accessed through:

```text
RepositorySync Domain
```

Direct access is forbidden.

---

# Circular Dependency Rule

Circular dependencies are prohibited.

Forbidden Example:

```text
GUI
↓
Service
↓
GUI
```

Forbidden Example:

```text
Repository
↓
Analysis
↓
Repository
```

---

# New Domain Rule

Before creating a new domain:

Verify:

```text
Existing Responsibility?
Existing Domain?
Existing Service?
Existing Module?
```

Create a new domain only if:

```text
Responsibility is unique
Responsibility is reusable
Responsibility is clearly isolated
```

---

# Dependency Verification Rule

Before introducing a dependency:

Verify:

```text
Domain Boundaries

Ownership Rules

Architecture Rules

Impact Analysis

Documentation Impact
```

---

# Enforcement Rule

Any dependency violating this matrix must be:

```text
Rejected
```

or

```text
Explicitly Approved
```

through documented architectural review.

---

# Golden Rule

Domains must communicate through approved architecture paths.

A working architecture is more valuable than a convenient shortcut.

Protect separation of responsibilities at all times.
