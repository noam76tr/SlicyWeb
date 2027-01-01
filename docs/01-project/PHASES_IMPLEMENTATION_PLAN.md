# SlicyWeb SMART SLICER

# IMPLEMENTATION PLAN

Version: 2.33.1

Status: Approved

Priority: Medium

---


# Purpose

This document defines the implementation order of the project.

The objective is to:

- Avoid large rewrites

- Reduce bugs

- Keep development manageable

- Maintain architecture stability

- Follow the roadmap correctly


Development must follow these phases in order.

Do not skip phases.


Note:

This document defines the technical implementation sequence.

Functional project milestones are defined in:

ROADMAP.md

ROADMAP.md defines:

- Functional progression
- Project milestones
- Release objectives

PHASES_IMPLEMENTATION_PLAN.md defines:

- Technical sequencing
- Development dependencies
- Technical implementation order

If a conflict appears, ROADMAP.md governs functional objectives while this document governs technical implementation order.

---

# Roadmap And Technical Phase Mapping

The roadmap defines functional milestones.

This document defines the technical implementation sequence required to reach those milestones.

The relationship is:

```text
Technical Phases
↓
Produce the capabilities required by
↓
Functional Roadmap Phases
```

---

## Phase Mapping

The roadmap defines functional project milestones.

This document defines the technical implementation sequence required to reach those milestones.

The technical phases are organized to provide the capabilities required by the functional roadmap phases.

|-----------------|------------------------------------------|------------------------------------------------------------|
| Technical Phase | Technical Area                           | Functional Roadmap Phase                                   │
|-----------------|------------------------------------------|------------------------------------------------------------|
| Phase 0         | Foundation                               | Phase 0 - Foundation                                       |
| Phase 1         | Project Bootstrap                        | Phase 1 - GUI Foundation                                   |
| Phase 2         | Core Dependencies                        | Phase 1 - GUI Foundation and Phase 2 - 3D Rendering Engine |
| Phase 3         | GUI Foundation                           | Phase 1 - GUI Foundation                                   |
| Phase 4         | 3D Viewport                              | Phase 2 - 3D Rendering Engine                              |
| Phase 5         | Model Import                             | Phase 3 - Model Import System                              |
| Phase 6         | Transform System                         | Phase 4 - Object Manipulation                              |
| Phase 7         | Printer Database                         | Phase 5 - Printer Management                               |
| Phase 8         | Material Database and Filament Profiles  | Phase 6 - Material Management                              |
| Phase 9         | Model Analysis                           | Phase 7 - Model Analysis                                   | 
| Phase 10        | Classification and Recommendation Engine | Phase 8 - Recommendation Engine                            |
| Phase 11        | Optimization Engine                      | Phase 9 - Optimization Engine                              |
| Phase 12        | Cost Estimation                          | Phase 10 - Cost Estimation                                 |
| Phase 13        | Project Persistence                      | Phase 11 - Project Persistence                             |
| Phase 14        | Target Slicer Export                     | Phase 12 - Target Slicer Export                            |
| Phase 15        | Advanced Features                        | Phase 13 - Advanced Features                               |
| Phase 16        | Production Validation and Release        | Phase 14 - Production Release                              |
| Phase 17        | After 1.0                                | After Phase 14 (maintenance of 1.0)                        |
| Phase 18        | Online Version                           | After Phase 14 (a site beside the Windows version)         |
| Phase 19        | Targeted Supports And Expert Settings    | After Phase 14 (nothing left to set in the slicer)         |
| Phase 20        | Multi-Material And Multi-Color           | After Phase 14 (several filaments in one print)            |
|-----------------|------------------------------------------|------------------------------------------------------------|

### Mapping Rules

```text
Technical phases define implementation order.

Functional roadmap phases define project capabilities and milestones.

A functional phase may require several technical phases.

A technical phase may support more than one functional roadmap phase.

Technical dependencies must be completed before the related functional milestone is considered complete.

No functional milestone may be marked as completed until its required technical phases have been validated.
```

---

# Implementation Governance

Implementation planning must comply with:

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
- Controlled Implementation

- Dependency Governance

- Risk Reduction

- Architecture Protection

- Documentation Governance

- Change Validation
```

---

# Phase Governance Rules

Before starting any phase:

1. Verify previous phase stability

2. Verify documentation readiness

3. Verify ownership impact

4. Verify dependencies

5. Verify architectural compatibility

6. Verify roadmap alignment

7. Validate governance requirements

8. Verify ROADMAP.md consistency

No phase may begin until all governance requirements are satisfied.

---

# Required Architecture Flow

All implementation phases must preserve the following dependency flow:

```text
GUI
↓
Application / IPC
↓
Services
↓
Repositories
↓
RepositorySync
↓
Remote Sources
```

---

# PHASE 0

# FOUNDATION

Status: Completed

Date: 2026-10-14

Validation result:

- Repository Created: Git repository noam76tr/SlicyWeb
- Folder Structure Complete: every root directory and every source subdirectory listed in this phase exists
- Documentation Complete: every document listed in PROJECT_DOCUMENTATION_INDEX.md and FILE_STRUCTURE.md exists
- Root Files: README.md, LICENSE.md, CONTRIBUTING.md, CODE_OF_CONDUCT.md (the license file is named LICENSE.md, as in FILE_STRUCTURE.md)
- Tooling: Git, Node.js and npm (package.json, Phase 1)

The documentation foundation, architecture, governance rules, domain boundaries, schemas, and initial source structure have been established.

The project is transitioning from foundation definition to controlled implementation.

Existing implementation areas include:

- GUI structure
- Application services
- Repository structure
- Project management
- Internationalization
- Electron IPC structure
- Runtime schemas
- Shared types
- Analysis engines
- Recommendation engines
- Optimization engines
- Storage structure
- Recovery structure

---

## Objectives

Create the project foundation.

Phase 0 does not deliver completed business functionality.

The project may contain documented interfaces, source folders, type definitions, schemas, services, repositories, and initial module structures.

However, the following functionality is not considered complete during Phase 0:

- Complete business workflows
- Complete STL processing
- Complete 3MF processing
- Complete AI behavior
- Complete model analysis
- Complete recommendation generation
- Complete optimization workflows
- Complete production persistence

---



## Tasks



### Create Repository



```text

Initialize Git Repository

```



---



### Create Root Structure

```text

docs/
data/
src/
src-electron/
tests/
assets/
cache/
logs/
scripts/
plugins/
public/
.github/

```

---

### Create Source Subdirectory Structure

The main source directory contains the following implementation areas:

```text
src/
├── app/
├── classification_engine/
├── config/
├── constants/
├── cost_engine/
├── electron/
│   └── ipc/
├── events/
├── filament_database/
├── gui/
│   ├── panels/
│   ├── sidebar/
│   ├── statusbar/
│   └── viewport/
├── i18n/
├── importer/
├── material_database/
├── model_analysis/
├── notifications/
├── object_manager/
├── optimization_engine/
├── preset_engine/
├── printer_database/
├── project/
├── recommendation_engine/
├── recovery/
├── renderer/
├── repositories/
├── scene/
├── schemas/
├── services/
├── state/
├── storage/
├── transform/
├── types/
└── utils/
```

---

### Electron Directory Strategy

The project currently contains two Electron-related directories with different purposes.

The active Electron implementation is located in:

```text
src/electron/
├── main.ts
├── preload.ts
└── ipc/
```

This directory is currently used for:

- Electron main-process logic
- Preload bridge configuration
- IPC communication
- Renderer-to-main process coordination

The root-level directory:

```text
src-electron/
```

is currently reserved for a future Electron-specific structure.

It is intentionally kept separate from the active implementation and is not the current working code path.

This means:

```text
src/electron/
```

is the active Electron implementation directory.

```text
src-electron/
```

is a reserved directory for future use.

It must not be used for active Electron implementation unless a future architecture decision explicitly requires it.

Until that decision is made, all active Electron code must be added to:

```text
src/electron/
```

---

### Create Documentation Structure

Verify all documentation exists.


```text

PROJECT_SPEC.md

SYSTEM_RULES.md

ARCHITECTURE.md

DATA_SCHEMA.md

...

```

---



### Create Root Files



```text

README.md

LICENSE

CONTRIBUTING.md

CODE_OF_CONDUCT.md

```



---



### Configure Tooling



```text

Git

Node.js

npm

```



---



### Validation



```text

Repository Created

Folder Structure Complete

Documentation Complete

```



---



# PHASE 1

# PROJECT BOOTSTRAP

Status: Completed

Date: 2026-10-14

Validation result (Windows 11):

- Application Starts: npm start opens the application window
- Electron Works: main process and preload bridge built by vite-plugin-electron (ADR-025)
- React Works: the React application is displayed in the window
- Build Successful: npm run build
- npm run typecheck: 0 errors
- npm run lint: 0 errors, 0 warnings

The functional roadmap phase 1 (GUI Foundation) also requires technical phases 2 and 3; its status is unchanged.

---

## Objectives

Create working application shell.

---

## Tasks

### Create React Application


Technology:


```text

React

TypeScript

Vite

```

---



### Configure TypeScript



Enable:



```text

Strict Mode

```



---



### Configure ESLint



---



### Configure Prettier



---



### Configure Electron

Create:

```text

src/electron/

main.ts

preload.ts

ipc/

```

---


### Validation

```text

Application Starts

Electron Works

React Works

Build Successful

```

The Electron communication structure must follow:

```text
Renderer
↓
IPC Layer
↓
Services
↓
Repositories
├── Local Storage / Cache
└── RepositorySync
    ↓
    Remote Sources
```

---


# PHASE 2

# CORE DEPENDENCIES

Status: Completed

Date: 2026-10-14

Validation result (Windows 11):

- Three.js, Zustand, Zod: installed in Phase 1 (package.json)
- Tailwind CSS 4: the application window is styled
- Lucide React: icons displayed on the import buttons
- shadcn/ui: shadcn init (Base UI, style base-nova); Button component generated
- Build Successful: npm install and npm run dev succeed; npm run typecheck and npm run lint report 0 errors

---

## Objectives

Install and configure project dependencies.

---

## Install

```text

Three.js

Zustand

Zod

Tailwind CSS

shadcn/ui

Lucide React

```



---



## Validation



```text

Build Successful



Dependencies Working

```



---



# PHASE 3

# GUI FOUNDATION

Status: Completed

Date: 2026-10-15

Progress:

- Internationalization foundation (CHANGELOG 0.1.31): dictionaries en, fr, he with the same keys; I18nProvider and useTranslation; right-to-left direction for Hebrew; npm run check:locales
- Language persistence (CHANGELOG 0.1.32): the chosen language is saved in settings.json and restored at the next start
- Layout and theme (CHANGELOG 0.1.33): dark theme with the GUI_SPEC colors; Object Panel and Properties Panel resizable and collapsible; viewport placeholder; status bar; Hebrew font
- Menu Bar and Toolbar (CHANGELOG 0.1.34): the nine menus and the eleven toolbar buttons of GUI_SPEC.md; Language menu and File > Exit functional; other actions visible and disabled until their phase
- Right-to-left in the shadcn/ui components (CHANGELOG 0.1.35): logical classes (shadcn migrate rtl)

Validation result (Windows 11):

- Responsive Layout: the layout fits the window from the minimum size 1280x720; panel widths are kept and the viewport takes the remaining space when the window is resized; checked in Chromium at 1280x720, 1920x1080, 2560x1440 and 3840x2160 (no page scrolling, toolbar and status bar without overflow)
- Panels Resize: both separators resize the Object Panel and the Properties Panel; the panel buttons collapse and expand them; the panels swap sides in Hebrew
- Menus Functional: the nine menus open; Language changes the interface language (saved); File > Exit closes the window (npm run dev and npm start); the other items are disabled until their phase
- Localization: English, French and Hebrew (right-to-left), npm run check:locales passes; the language is restored at the next start
- npm run typecheck and npm run lint report 0 errors; npm run build succeeds

Not part of this phase (ROADMAP.md, Phase 1 - GUI Foundation): theme switching (light and system themes, Edit > Preferences) and the notification area (Notification Domain) come with the phases that provide them. The dark theme is applied by default.

Before Phase 5 (Model Import): KI-016 (allow list of IPC channels in preload.ts, unsubscribe for on()), resolved in 0.1.38.

---



## Objectives


Create the graphical interface.

No STL support.

No analysis.

No AI.

---


## Create

### Main Window


---


### Top Menu

The menus are those of GUI_SPEC.md (Menu Bar to Help Menu): nine menus.

```text

File

Edit

View

Printer

Material

Filament

Tools

Language

Help

```



---



### Toolbar

The buttons are those of GUI_SPEC.md (Toolbar Buttons): eleven buttons.

```text

Import

Save

Undo

Redo

Move

Rotate

Scale

Reset

Analyze

Optimize

Generate

```

Actions not available in Phase 3 are visible and disabled until the phase that provides them.


---


### Left Panel

Object List


---

### Center

Viewport Placeholder

---

### Right Panel

Properties

---

### Bottom

Status Bar

---

### Internationalization

Create:

src/i18n/

LanguageManager.ts

LocalizationService.ts

TranslationLoader.ts

public/locales/

en.json

fr.json

he.json

---

### Localization Requirements

All user-facing text must be externalized.

The GUI must not contain hardcoded user-facing text.

Supported initial languages:

```text
English
French
Hebrew
```

---

### Validation

```text

Responsive Layout

Panels Resize

Menus Functional

```

---

# PHASE 4

# 3D VIEWPORT

Status: Completed

Date: 2026-10-16

Progress:

- 3D viewport (CHANGELOG 0.1.36): coordinate system of ADR-028 (mm, Z up, origin at the center of the build plate); grid with adaptive spacing; axes X red, Y green, Z blue; build plate and build volume limits of the selected printer (none without a printer); camera controls of GUI_SPEC.md (wheel zoom, middle button pan, right button rotate); View menu: perspective and orthographic projections, the seven view presets (Top, Bottom, Front, Back, Left, Right, Isometric) and Reset View (Home key); the canvas follows the window and the side panels
- Bundle size warning limit (CHANGELOG 0.1.37): 1500 kB in vite.config.mts (Three.js in the renderer bundle)

Validation result (Windows 11):

- Viewport Functional: grid and axes displayed (X red, Y green, Z blue); View menu: the seven view presets, perspective and orthographic projections; Home resets the view; the viewport follows the window and the side panels (resized or collapsed) without distortion
- Smooth Navigation: wheel zoom, middle button pan and right button rotate are smooth
- npm run check:locales (225 keys), npm run typecheck and npm run lint report 0 errors; npm run build succeeds and npm start opens the application

The build plate is shown only with a selected printer (Phase 7 - Printer Database); it was checked in Chromium with a simulated 256 x 256 x 256 mm printer.

---

## Objectives

Create slicer-like workspace.

---

## Create

### Build Plate

---

### Grid

---

### Axis Display

```text

X

Y

Z

```

---

### Camera Controls


```text

Zoom

Pan

Rotate

```

---

### View Presets

```text

Top

Front

Right

Isometric

```



---



### Validation



```text

Viewport Functional

Smooth Navigation

```



---



# PHASE 5



# MODEL IMPORT



Status: Completed

Date: 2026-10-17

Decisions (ADR-029):

- Files read in the renderer (file dialog, drag and drop in the viewport), parsed in a Web Worker with visible progress
- Imported objects centered on the origin and placed at Z = 0
- Import Domain depends on Scene Domain, not the reverse
- Selection stored once, in the store of its domain (KI-014 resolved, CHANGELOG 0.1.41)
- Service Domain triggers the import (ImportService); Service Domain can depend on the Import Domain
- 3MF parsed with fflate and fast-xml-parser in the Web Worker; the objects of one 3MF file keep their layout (ADR-030)

Progress:

- STL import (CHANGELOG 0.1.42): File > Import STL, toolbar Import, drag and drop in the viewport; binary and ASCII STL parsed in a Web Worker with a progress bar; validation and error messages (STL_001 to STL_003); objects centered at Z = 0, shown in the viewport, the Object Panel and the status bar; duplicate names "cube (1)", "cube (2)"
- 3MF import (CHANGELOG 0.1.43): File > Import 3MF, toolbar Import and drag and drop; units, build item transforms, components, Production extension (Bambu Studio, OrcaSlicer); archive extraction limits; one object per build item, layout kept; error messages (MF_001 to MF_003)
- Import error codes (CHANGELOG 0.1.44): every refusal has a code of ERROR_CODES_SPEC.md (IMP_001, IMP_002, MF_004 added; STL_004 reserved); KI-018 resolved
- After the closure, from an external review (CHANGELOG 0.1.45): ZIP read from its central directory, decompression stopped at the declared size of each part (zip bomb with a lying header); Cancel button for each import

Validation result (Windows 11):

- Single Import: STL files (0.1.42) and the OrcaSlicer 3MF test file with its three objects (0.1.43) imported, centered on the build plate, in npm run dev and in the built application (npm run build, npm start)
- Multiple Imports: several STL files imported at once, one after the other (0.1.42)
- Error Handling: zip-bomb.3mf, bad-xml.3mf and not-zip.3mf refused with their translated message (too large, corrupted, not a valid 3MF file), in npm run dev and in the built application; a .txt file refused with "unsupported format" (0.1.44)
- 3MF test files: bambu-pa-line.3mf, layout.3mf and cube-inch.3mf imported as expected (0.1.44)
- npm run check:locales (240 keys), npm run check:ipc (22 channels), npm run typecheck and npm run lint report 0 errors

Objects cannot be moved yet and overlap at the center: moving objects is Phase 6 - Transform System. Open issues of the import: KI-019 (several build plates of a Bambu Studio file), KI-020 (3MF object names and metadata not kept).

---



## Objectives



Import models.



---



## Create



### STL Import



---



### 3MF Import



---



### File Validation



---



### Scene Registration



---



### Validation



```text

Single Import



Multiple Imports



Error Handling

```



---



# PHASE 6



# TRANSFORM SYSTEM



Status: Completed

Date: 2026-10-21

Decisions (ADR-031, KI-017 resolved):

- Rotation in degrees, right-hand rule, around the plate axes X then Y then Z (Euler order "ZYX" of Three.js)
- Scale along the axes of the object, applied before the rotation
- Pivot and position: center of the object defined at import (center of its bounding box; amendment of ADR-031, DATA_SCHEMA.md 3.4.0; previously the center of the base)
- The object is placed back on the plate after each rotation or scale
- 3MF export transform defined in DATA_SCHEMA.md (Transform Rules)
- Transform section (GUI_SPEC.md): position X, Y editable, Z computed (the object always stands on the plate); scale in % with a lock, size in mm linked to the scale; gizmo rotation free, by 15 degrees with Shift
- Order of the lots: Transform section of the Properties Panel, then gizmos and shortcuts G, R, S, then undo and redo; every change of transform goes through TransformService
- Viewport (lot 46): an object is moved by dragging it, after a threshold of a few pixels so that a selection click never moves it; Move gizmo by default; selection by click, and only a real click (no drag) in the empty space clears the selection
- Lot 47: the lock of the scale acts the same in the panel and on the Scale gizmo; buttons Move, Rotate, Scale over the viewport; Scale gizmo with one handle per axis (X right, Y front, Z top) and the center handle; Transform section rows by mode (Move: Position, Scale; Rotate: Rotation; Scale: Scale, Size), with the actions of the mode
- Lot 48: position = center of the object (option B); gizmo rotation free during the gesture, object placed back on the plate on release (only Z changes); mode buttons only over the viewport, active only with a selection; no object under the plate (sunk objects: KI-021)
- Lot 49, undo and redo (UNDO_REDO_SPEC.md): transform changes only; 50 actions; the object of the action undone or redone is selected; in a text field, Ctrl+Z undoes the typing only
- Lot 50, several objects: Ctrl+click (viewport and Object Panel), Ctrl+A, click in the empty space clears the selection; the group moves, turns and scales (uniformly) around its center, each object placed back on the plate; one undo action per change of the group; the Transform section acts like the gizmo on the group; Shift+click and rectangle selection later (KI-022)
- Lot 51: selection rectangle in the 3D viewport as in the Windows File Explorer (objects touched, Ctrl adds, same threshold, a press on an object moves it); Shift+click range in the Object Panel; KI-022 resolved
- Lot 52: Ctrl+Z in a field of the Transform section (bug found in the manual controls of lot 51): typing not applied yet is undone first, otherwise the undo of the application, at once; no extra action when the field is left
- Lot 53: closure of the phase; files never used removed (src/gui/viewport/ViewportToolbar.tsx and ViewportStatus.tsx; in src/transform/, all but TransformValidator.ts)

Progress:

- Transform foundation (CHANGELOG 0.1.47): src/scene/ObjectTransform.ts (matrix, placement on the plate, 3MF export transform); the viewport applies rotation and scale; unit tests with Vitest (npm test)
- Transform section of the Properties Panel (CHANGELOG 0.1.48): position, rotation, scale, size; Reset Position, Reset Rotation, Reset Scale, Center On Bed; TransformService
- Gizmos and selection in the viewport (CHANGELOG 0.1.49): click to select, drag on the plate, Move, Rotate and Scale gizmos, shortcuts G, R, S and ESC, toolbar Move, Rotate, Scale, Edit > Deselect All
- Corrections after the tests of Noam (CHANGELOG 0.1.50): lock on the Scale gizmo, mode buttons over the viewport, three scale handles, Transform section by mode
- Rotation around the center (CHANGELOG 0.1.51): local origin at the center of the object, free rotation during the gesture and placement on release; mode buttons only over the viewport, grayed out without selection; sunk objects for later (KI-021)
- Undo and redo (CHANGELOG 0.1.52): history of the transform changes, one action per gesture, toolbar, Edit menu, Ctrl+Z, Ctrl+Y, Ctrl+Shift+Z
- Several objects (CHANGELOG 0.1.53): selection, group transforms, Transform section of a group
- Selection rectangle and Shift+click (CHANGELOG 0.1.54)
- Undo in a field of the Transform section (CHANGELOG 0.1.55)

Validation result (Windows 11, manual controls of Noam for lots 49 to 52, 2026-10-21; all passed, control 16 of lot 51 fixed in lot 52):

- Undo Works, Redo Works, Multi-Step History Works: undo and redo of the fields, of Reset and Center On Bed, of the gizmos and of a drag on the plate, one action per gesture; toolbar, Edit menu, Ctrl+Z, Ctrl+Y, Ctrl+Shift+Z; Ctrl+Z in a field of Position, Rotation and Scale (lot 52, CHANGELOG 0.1.55)
- Accurate Transforms: position, rotation and scale from the Transform section and from the gizmos, object always on the plate (CHANGELOG 0.1.48 to 0.1.51)
- Multiple Objects Supported: Ctrl+click, Ctrl+A, selection rectangle, Shift+click in the Object Panel; group moved, turned and scaled around its center
- On Windows with lot 50 (CHANGELOG 0.1.53): npm run check:locales (251 keys), npm run check:ipc (22 channels), npm run typecheck and npm run lint with no errors, npm test 33 tests passed; 41 unit tests (Vitest) since lot 52

Open issues after the closure: KI-021 (sunk objects, Phase 15). Undo and redo cover the transforms only; import and deletion are recorded in a later phase (UNDO_REDO_SPEC.md).

---



## Objectives



Manipulate models.



---



## Create

### Undo System

### Redo System

### History Stack

### Transaction System

### Move



```text

X

Y

Z

```



---



### Rotate


```text

X

Y

Z

```

---

### Scale


```text

Uniform

Independent

```

---

### Reset

---

### Validation

Undo Works

Redo Works

Multi-Step History Works

```text

Accurate Transforms

Multiple Objects Supported

```

---

# PHASE 7

# PRINTER DATABASE

Status: Completed

Date: 2026-10-27

Decisions (ADR-032, decisions D1 to D8 of Noam, 2026-10-24):

- Profiles written by SlicyWeb from the pages of the manufacturers, never copied from a profile file of a slicer; printers entered by the user (Local Custom)
- Profile files: Repository Data Schema envelopes; the list of printers comes from noam76tr/slicyweb-profiles (public, all rights reserved, no token in the application); data/printers/ keeps only the offline fallback list; sources in SOURCES.md
- Loading and validation in the main process, printer:* IPC channels
- Unknown values of motion and thermal: null (DATA_SCHEMA.md 3.5.0)
- First printers: Bambu Lab X1 Carbon, P1S, A1, A1 mini; Prusa MK4S, CORE One, MINI+; Creality K1C, Ender-3 V3 SE; Elegoo Neptune 4 Pro
- Last printer kept in the user settings (printer.defaultPrinter, autoloadLastPrinter)
- Updates from the SlicyWeb repository noam76tr/slicyweb-profiles (main process, allowed address, integrity check, local cache, offline use)

Order of the lots:

- Lot 57: ADR-032, DATA_SCHEMA.md 3.5.0, PRINTER_PROFILE_SPEC.md 2.0.0, USER_SETTINGS_SPEC.md (documentation)
- Lot 58: loading in the main process, Printer Schema with null, printer:* IPC channels, local RepositorySync
- Lot 59: the 10 printer profiles and SOURCES.md
- Lot 60: Printer section and selector, build plate on selection, last printer kept
- Lot 61: printers entered by the user
- Lot 62: synchronization from noam76tr/slicyweb-profiles (index.json on main names the tag, SHA-256, cache in the user data folder, Printer > Refresh Profiles; ADR-032 amendment)
- Lot 63: "no published version" distinguished from "repository unreachable" (HTTP 404); Electron 44.9.3 and npm audit fix (security)
- Lot 64: closure of Phase 7; src/printer_database/PrinterCache.ts removed (never used, replaced by src/storage/PrinterProfileCache.ts)

Web version of SlicyWeb (KI-024): decided 2026-10-27, option B. The desktop application stays the target; the download and the validation of the profiles use no Electron and no Node.js module, for a future web version (ADR-032).

Progress:

- Documentation (CHANGELOG 0.1.59): ADR-032, DATA_SCHEMA.md 3.5.0, PRINTER_PROFILE_SPEC.md 2.0.0, KI-023
- Loading by the main process (CHANGELOG 0.1.60): PrinterService, PrinterManager, printer:getAll, printer:get, printer:count; printer settings
- Profiles (CHANGELOG 0.1.61): the 10 printers of data/printers/ and SOURCES.md
- Printer section (CHANGELOG 0.1.62): selector, limits ("Not published" for null), plate of the printer in the viewport and the status bar, last printer kept
- Printers of the user (CHANGELOG 0.1.63): Printer Manager, printer:add, printer:update, printer:remove, PRN_005 to PRN_007
- Synchronization (CHANGELOG 0.1.64): noam76tr/slicyweb-profiles, index.json, SHA-256, cache, printer:refresh, Refresh Profiles, setting printer.autoCheckProfiles; DATA_SCHEMA.md 3.6.0; version v1.0.0 of the profiles published (2026-10-27)
- Corrections and security (CHANGELOG 0.1.65): "no published version" (HTTP 404), Electron 44.9.3, npm audit fix

Validation result (Windows 11, checks and manual controls of Noam, lots 58 to 63, 2026-10-26 and 2026-10-27; all passed):

- Printer Loads: the 10 Official printers and the printers of the user are loaded by the main process and listed in the selector; a damaged profile file is refused without stopping the application (PRN_002); the profiles of the repository (v1.0.0) are downloaded, checked, kept in the cache and used after a restart; without network, the current profiles are kept
- Plate Updates: the plate of the selected printer in the viewport and its size in the status bar (Bambu Lab X1 Carbon 256 × 256 mm), "No printer" removes the plate, the printer is chosen again at the next start; a printer of the user updates the plate
- Hebrew checked for the Printer section, the Printer Manager and the messages of the profiles
- With lot 63 (CHANGELOG 0.1.65): npm run check:locales (318 keys), npm run check:ipc (23 channels), npm run typecheck and npm run lint with no errors, npm test 134 tests passed and 1 skipped (link test, Windows), npm run test:e2e 22 tests passed; npm audit reports only zod (KI-026)

Open issues after the closure: KI-023 (legal review of the profiles, Phase 16), KI-025 (signature of index.json, Phase 16), KI-026 (zod 4, Phase 16). Import Profile and Export Profile (Printer menu) come with Phase 15 (lot 131, ADR-043: files of SlicyWeb only). The control "Repository unreachable" without network was checked with lot 62, not again with lot 63.

---

## Objectives

Manage printers.

---

## Create

### Printer Database

---

### Printer Selection

---



### Build Plate Generation



---



### GitHub Repository Support

Repository Layer Responsibilities:

- Load local profiles
- Save local profiles
- Validate profile data
- Expose repository operations to Services

RepositorySync Responsibilities:

- Synchronize external profile sources
- Download remote profile data
- Validate remote data
- Track synchronization status
- Handle remote source failures
- Prevent direct GUI access to remote sources

Remote Source Rule:

```text
Repositories
↓
RepositorySync
↓
Remote Sources
```

---



### Validation



```text

Printer Loads

Plate Updates

```


---

# PHASE 8

# MATERIAL DATABASE

Status: Completed

Date: 2026-11-01

Decisions (ADR-033, decisions D1 to D11 of Noam, 2026-10-28; analysis of lot 65):

- A material is a family (PLA, PETG...); a filament is a product line of a brand that belongs to a family
- Materials and filaments written by SlicyWeb from the technical data sheets of the manufacturers, never copied from a profile file of a slicer; sources in SOURCES.md; filaments entered by the user (Manage Filaments)
- The temperature ranges of a family come from the sheets of its shipped filaments; a family without a shipped filament is not shipped
- Profile files: Repository Data Schema envelopes (types material and filament); values not published: null (DATA_SCHEMA.md 3.7.0); filament temperature ranges (temperature) and single values of the manufacturer (manufacturerSettings)
- Reference list of families and aliases of the words of the printer pages (MATERIAL_PROFILE_SPEC.md 2.0.0); a family not listed by the printer gives a warning, never a block
- Loading and validation in the main process; new IPC channels material:getAll, filament:getAll, then filament:add, filament:update, filament:remove
- First list: 5 families (PLA, PETG, ABS, ASA, TPU) and 12 product lines (Bambu Lab PLA Basic, PLA Matte, PETG HF, ABS, TPU 95A HF; Prusament PLA, PETG, ASA; Polymaker PolyLite PLA, PolyLite PETG; eSUN PLA+; Elegoo PLA)
- Material and Filament sections of the Properties panel; last choice kept in the user settings (material.defaultMaterial, defaultFilament, autoloadLastMaterial)
- Updates later from noam76tr/slicyweb-profiles (folders materials/ and filaments/, one index.json each); index.json of the printers unchanged
- Unused files replaced or deleted in the lot concerned (ADR-033 D11)

Order of the lots:

- Lot 65: analysis (inventory, sources and licences, decisions)
- Lot 66: ADR-033, DATA_SCHEMA.md 3.7.0, MATERIAL_PROFILE_SPEC.md 2.0.0, FILAMENT_SETTINGS_SPEC.md 2.0.0, USER_SETTINGS_SPEC.md, ERROR_CODES_SPEC.md (FIL_001, FIL_002), GUI_SPEC.md (documentation)
- Lot 67 (outside Phase 8, request of Noam, 2026-10-30): build plate drawn as a magnetic print sheet with a front tab, printer name on the plate (GUI_SPEC.md, Build Plate)
- Lot 68: loading in the main process, Material and Filament schemas with null, material:getAll and filament:getAll
- Lot 69: the materials and filaments of the first list, and SOURCES.md
- Lot 70: Material and Filament sections, selectors, warning, last choice kept
- Lot 71: filaments entered by the user (Manage Filaments)
- Lot 72: synchronization of the materials and filaments from noam76tr/slicyweb-profiles
- Lot 73: closure of Phase 8; no file left to remove (the deletions of the D11 table were made in lots 68 to 72; MaterialImporter.ts and FilamentImporter.ts kept for Import Material and Import Filament, Phase 15)
- After the closure of Phase 8 (decision of Noam, 2026-10-30): navigation cube in a corner of the 3D viewport (translated faces that turn with the camera, a click on a face gives its view, colored X, Y, Z axes), in place of the axes at the center of the plate: delivered in lot 74 (CHANGELOG 0.1.76; GUI_SPEC.md, Navigation Cube)

Progress:

- Analysis (lot 65) and documentation (CHANGELOG 0.1.67): ADR-033, DATA_SCHEMA.md 3.7.0
- Loading (lot 68, CHANGELOG 0.1.70): MaterialSchema and FilamentSchema with null, profile files read by the main process, material:getAll and filament:getAll
- Data (lot 69, CHANGELOG 0.1.71): 5 materials and 11 filaments (Elegoo PLA not shipped: no sheet with a bed temperature), SOURCES.md
- Interface (lot 70, CHANGELOG 0.1.72): Material and Filament sections, selectors, warning, last choice kept, Select Material and Select Filament
- Filaments of the user (lot 71, CHANGELOG 0.1.73): Filament Manager, filament:add, filament:update, filament:remove, FIL_003 to FIL_005
- Synchronization (lot 72, CHANGELOG 0.1.74): materials/index.json and filaments/index.json (v1.1.0), caches cache/materials/ and cache/filaments/, Refresh Profiles and the check at start cover the three lists, DATA_SCHEMA.md 3.8.0; MaterialCache.ts and FilamentCache.ts deleted (D11); materials/ and filaments/ published in noam76tr/slicyweb-profiles, release v1.1.0 (2026-11-01)
- Closure (lot 73, CHANGELOG 0.1.75)

Validation result (Windows 11, checks and manual controls of Noam, lots 68 to 72, 2026-10-30 to 2026-11-01; all passed):

- Material Loads: the 5 Official materials and the 11 Official filaments of data/materials/ and data/filaments/, and the filaments of the user, are loaded by the main process and listed in the Material and Filament sections; a damaged filament file of the user is refused without stopping the application (FIL_002); the last material and filament are chosen again at the next start
- Profiles Valid: the values of the materials and filaments checked against SOURCES.md and the technical data sheets (Bambu Lab PETG HF, Prusament ASA, Bambu Lab ABS, Polymaker PolyLite PLA); values not published shown as "Not published", never 0; Elegoo PLA left out (no sheet with a bed temperature)
- Filament Profiles Valid: the Filament Manager refuses a range whose maximum is below its minimum and a fan speed over 100 % at once (Save disabled), a filament of the user is created, copied from an Official filament, edited with the same file and id, and deleted
- Synchronization: materials/ and filaments/ published in noam76tr/slicyweb-profiles with the release v1.1.0, the 95 SHA-256 of the repository checked; the lists are downloaded, kept in cache/materials/ and cache/filaments/ and used after a restart
- With lot 72 (CHANGELOG 0.1.74): npm run check:locales (370 keys), npm run check:ipc (28 channels), npm run typecheck and npm run lint with no errors, npm test 279 tests passed and 1 skipped (link test, Windows), npm run test:e2e 26 tests passed

Open issues after the closure: KI-023 (legal review of the profiles, materials and filaments, Phase 16), KI-025 (signature of index.json, Phase 16), KI-026 (zod 4, Phase 16). The price per kg has no currency before the Cost Engine (Phase 12). Import Material, Import Filament and Export Filament come with Phase 15. The profiles line of the Printer section gives only the tag of the printer profiles. Next: navigation cube (decision of Noam, 2026-10-30; lot 74, CHANGELOG 0.1.76), then Phase 9.



---



## Objectives



Manage materials.



---



## Create

### Filament Profiles

### Manufacturer Filaments

### Material Database



---



### Material Profiles



---



### Material Selection



---


### Validation

```text

Material Loads

Profiles Valid

Filament Profiles Valid

```



---



# PHASE 9



# MODEL ANALYSIS

Status: Completed

Date: 2026-11-02

Decisions (ADR-034, decisions D1 to D10 of Noam, 2026-11-01; analysis of lot 75):

- Geometry only: Object Classification, Category Detection and Confidence Score are in Phase 10 (the table above); analysis.classification is null until then (DATA_SCHEMA.md 3.9.0)
- The analysis is made on the object as placed on the build plate (scale and rotation, not position); units mm, mm², mm³, degrees, percentage; definitions of each value in DATA_SCHEMA.md 3.9.0 (Analysis Rules)
- Overhangs: angle from the vertical, threshold 45 degrees; bridges: flat region facing down with at least two supports
- Stability: contactArea = real area of the faces lying on the plate; tip test and heightRatio on the convex hull of the contact points (correction of Noam: an object on legs is stable)
- Thin walls: rays towards the inside with three-mesh-bvh 0.9.17 (installed by Noam in lot 79), at most 200 000 points, detected below 0.8 mm, independent of the printer
- A mesh not closed is analyzed anyway, with a non-blocking warning (ANA_002); an empty mesh gives ANA_001
- Automatic start after the import and after a rotation or a scale, in a Web Worker; Tools > Analyze Models and Recompute Analysis; "Analyzing…" in the status bar
- Analysis section of the Properties panel (volume in cm³, area in cm²); AnalysisPanel.tsx deleted
- The files of src/model_analysis/ and AnalysisService.ts rewritten under the same names (ADR-034 D9)
- Target: 1 million triangles in less than 5 seconds (PERFORMANCE_SPEC.md)

Order of the lots:

- Lot 75: analysis (inventory, definitions and methods, decisions)
- Lot 76: ADR-034, DATA_SCHEMA.md 3.9.0, GUI_SPEC.md, ERROR_CODES_SPEC.md (ANA_002 non-blocking), PERFORMANCE_SPEC.md, TEST_PLAN.md (documentation); AnalysisSchema strict, classification null
- Lot 77: base computation in a Web Worker: welded vertices, dimensions, volume, surface area, mesh, open edges, center of gravity, stability (contact hull)
- Lot 78: overhangs and bridges
- Lot 79: thin walls (Noam installs three-mesh-bvh@0.9.17 first)
- Lot 80: interface: automatic start, Tools menu, status bar, Analysis section, ANA_* messages, texts in three languages; AnalysisPanel.tsx deleted
- Lot 81: closure of Phase 9; numbers in the format of the language in every section (remark of Noam on lot 80); no file left to remove (the deletions of the D9 table were made in lots 77 to 80)
- After the closure of Phase 9 (decision of Noam, 2026-11-01, D8 option B): a separate lot that shows the overhanging faces in red in the 3D viewport, with a button to turn it on (GUI_SPEC.md, Future GUI Features)

Progress:

- Analysis (lot 75) and documentation (lot 76, CHANGELOG 0.1.77): ADR-034, DATA_SCHEMA.md 3.9.0
- Lot 77 (CHANGELOG 0.1.78): base computation in a Web Worker (src/model_analysis/), not started by the interface yet (lot 80)
- Lot 78 (CHANGELOG 0.1.79): overhangs and bridges (PrintabilityAnalyzer.ts), part of the result of the Web Worker
- Lot 79 (CHANGELOG 0.1.80): thin walls (PrintabilityAnalyzer.ts, three-mesh-bvh 0.9.17), part of the result of the Web Worker
- Lot 80 (CHANGELOG 0.1.81): interface: automatic analysis (AnalysisService), Analysis section, Tools > Analyze Models and Recompute Analysis, "Analyzing…" in the status bar, messages ANA_001 and ANA_002, texts in three languages; AnalysisPanel.tsx deleted
- Closure (lot 81, CHANGELOG 0.1.82): numbers in the format of the language in every section (NumberFormatter, GUI_SPEC.md, Number Format)
- Lot 82 (CHANGELOG 0.1.83), after the closure: Overhang Display (D8 option B): the triangles beyond 45 degrees of all the objects in red in the 3D viewport, found by the Web Worker of the analysis, shown while the analysis is up to date; button Overhangs over the viewport and View > Show Overhangs (GUI_SPEC.md, Overhang Display)

Validation result (Windows 11, checks and manual controls of Noam, lots 76 to 80, 2026-11-01 to 2026-11-02; all passed):

- Accurate Results: the unit tests on built models give the expected values: cube of 20 mm (20 x 20 x 20 mm, 8 cm³, 24 cm², risk 0), cube scaled and turned, tower, sphere, stool on four legs (low risk, decision 80), overhangs and bridges (pillars and slab, cantilever, cube turned 45 degrees), thin walls (plate of 0.5 mm detected, full cube of 20 mm gives 20 mm, limit 0.8 mm); in the application, the Analysis section of a cube of 20 mm (end-to-end test) and the manual controls 1 to 7 of lot 80
- Repeatable Results: the same mesh gives the same analysis twice (same points of the surface for the thin walls); a move does not compute again, a rotation or a scale does, once the gesture is over (unit and end-to-end tests, manual controls 2 and 3 of lot 80)
- Performance: 1 million triangles analyzed in about 2 s on Linux (PERFORMANCE_SPEC.md: less than 5 s); the window stays fluid during "Analyzing…" on the PC of Noam (manual control 7 of lot 80); the duration on his PC was not measured
- With lot 80 (CHANGELOG 0.1.81): npm run check:locales (407 keys), npm run check:ipc (28 channels), npm run typecheck and npm run lint with no errors, npm test 354 tests passed and 1 skipped (link test, Windows), npm run test:e2e 32 tests passed
- With lot 81 (CHANGELOG 0.1.82, 2026-11-03): 407 keys, 28 channels, typecheck and lint with no errors, npm test 358 tests passed and 1 skipped, npm run test:e2e 33 tests passed, manual controls 1 to 6 passed: closure confirmed

Open issues after the closure: the analyses are not saved in a project yet (Phase 13, Project Persistence); analysis.classification stays null until Phase 10 (Object Classification, ADR-034 D1); the faces in overhang in red in the 3D viewport come in the separate lot that follows (decision of Noam, D8 option B): lot 82. Next: Phase 10.



---



## Objectives



Analyze geometry.



---



## Create



### Dimensions



---



### Bounding Box



---



### Volume



---



### Surface Area



---



### Overhang Detection



---



### Bridge Detection



---



### Stability Detection



---



### Validation



```text

Accurate Results



Repeatable Results

```



---



# PHASE 10



# AI RECOMMENDATION ENGINE

### Object Classification

### Category Detection

### Confidence Score

Moved from Phase 9 (ADR-034 D1): the classification fills analysis.classification, null until then (DATA_SCHEMA.md 3.9.0); the recommendation needs it (REC_002 while it is null).

Status: Completed (2026-11-08, after the new check of Noam with lot 92; the closure of 2026-11-07 had been suspended on 2026-11-08: analysis of 8.76 s for 1M triangles on the PC of Noam, target 5 s)

Decisions (ADR-035, decisions D1 to D13 of Noam, 2026-11-05; analysis of lot 83):

- Scope: classification, choice of the object type by the user, presets, recommendation with the limits of the printer, the material and the filament, warnings, confidence, automatic start, interface; orientation (Phase 11), cost (Phase 12), saving (Phase 13), export and vase mode (Phase 14), manual preset and Custom preset (Phase 15) stay outside
- Automatic classification from 10 measured features (OBJECT_CLASSIFICATION_SPEC.md 1.2.0): 5 categories (vase, container, miniature, figurine, mechanical_part), confidence at most 75, otherwise unknown (Balanced); file name not used
- Object type chosen by the user for each object (classification.source, confidence 100), kept after a rotation or a scale
- 11 presets in data/presets/, read by the main process, channel preset:getAll (29 channels); values of PRINT_PRESETS_SPEC.md 1.3.0; one name tree for the tree supports; no fan in the preset
- Limits (KI-008): print speed at most the printer maximum, or 100 mm/s when it is not published; travel at most the printer maximum, or 150 mm/s when it is not published (without warning, answer C of Noam); TPU at most 30 mm/s; layer height at most 75 % of the nozzle; retraction by extruder type (RECOMMENDATION_RULES.md 1.1.0)
- Temperatures {nozzle, bed} in the recommended profile (DATA_SCHEMA.md 3.10.0): published value, otherwise the middle of the range rounded to 5 °C, at most the printer maximum; fan of the filament or of the family
- Supports above 60 degrees or a bridge above 50 mm (supports {enabled, type}); brim for unstable, tall, ABS or ASA objects
- 13 warning codes, translated; a critical warning does not block; confidence 100 minus reductions (KI-010)
- Automatic recommendation when the analysis is up to date and a printer and a material are selected (Object Reference Rule 11); Tools > Generate Recommendations and the button Generate
- Recommendation section: object type, preset, warnings and confidence visible, the rest under "Details" (D12 option B); Print Preset section and status bar show the preset of the selected object
- Deletions of the D13 table, each in its lot

Order of the lots:

- Lot 83: analysis (inventory, decisions D1 to D13)
- Lot 84: documentation: ADR-035, DATA_SCHEMA.md 3.10.0, OBJECT_CLASSIFICATION_SPEC.md 1.2.0, PRINT_PRESETS_SPEC.md 1.3.0, RECOMMENDATION_RULES.md 1.1.0, SUPPORT_GENERATION_SPEC.md 1.1.0, GUI_SPEC.md, ERROR_CODES_SPEC.md 2.4.0, SLICER_EXPORT_SPEC.md 1.1.0, TEST_PLAN.md
- Lot 85: classification in the Web Worker of the analysis (features, rules, ClassificationValidator), classification.source in the schemas; copies of src/optimization_engine/ removed
- Lot 86: presets: 11 files in data/presets/, loading by the main process, preset:getAll; PresetSchema strict without fanSpeed, support types without organic; files of src/preset_engine/ and PresetService.ts removed
- Lot 87: recommendation engine: limits, temperatures and cooling, retraction, supports and adhesion, warnings, confidence; RecommendationSchema with temperature, filamentId null and the Warning Schema; unit tests (with Ultimaker S5 and Fast Prototype: print speed at most 100 mm/s)
- Lot 88: interface: automatic start (rule 11), Recommendation section with the object type, Print Preset section, status bar, Generate Recommendations and Generate, texts in three languages; RecommendationPanel.tsx and PresetPanel.tsx removed; end-to-end tests
- Lot 89: values with a unit shown left to right in Hebrew in the whole interface (remark of Noam on lot 88, 2026-11-07; done before the closure); key preset.noSelection removed
- Lot 90: closure of Phase 10 (controls on the models of Noam, thresholds of the classification adjusted if needed, duration of the convex hull)

Progress:

- Analysis (lot 83, CHANGELOG 0.1.84) and documentation (lot 84, CHANGELOG 0.1.85): ADR-035, DATA_SCHEMA.md 3.10.0
- Classification (lot 85, CHANGELOG 0.1.86): computed in the Web Worker of the analysis, open_top with the walls around the bottom (OBJECT_CLASSIFICATION_SPEC.md 1.2.1); travel without warning when maxTravelSpeed is null (RECOMMENDATION_RULES.md 1.1.1)
- Presets (lot 86, CHANGELOG 0.1.87): 11 files in data/presets/, PresetLoader in the main process, channel preset:getAll (29 channels); PresetSchema strict without fanSpeed, tree without organic; src/preset_engine/ old files and PresetService.ts removed
- Recommendation engine (lot 87, CHANGELOG 0.1.88): limits, temperatures and fan, retraction, supports and adhesion, 13 warnings, confidence (RECOMMENDATION_RULES.md 1.1.2: the travel never gives a warning, answer A of Noam); RecommendationSchema with temperature, filamentId null and the Warning Schema; delivered with lot 86 (lots grouped, Noam, 2026-11-06); lots 86 and 87 validated by Noam (2026-11-06)
- Interface (lot 88, CHANGELOG 0.1.89): automatic recommendation (rule 11), Recommendation section (object type with "Automatic", preset, warnings, confidence; the rest under "Details"), Print Preset section and status bar, Tools > Generate Recommendations and the Generate button, 61 keys in three languages; RecommendationPanel.tsx and PresetPanel.tsx removed; validated by Noam (2026-11-07, manual checks 1 to 10)
- Values with a unit in Hebrew (lot 89, CHANGELOG 0.1.90): NumberFormatter keeps each value with its unit left to right in Hebrew, in every section, the status bar and the plate size; end-to-end test in Hebrew
- Mesh defects (lot 91, CHANGELOG 0.1.92): ANA_002 only for an edge shared by an odd number of triangles; ANA_005 for parts touching along an edge (remark of Noam)
- Performance (lot 92, CHANGELOG 0.1.93): edges and BVH found once and shared, bounding box before the convex hull; same results; on Linux 1.8 to 2.3 s instead of 3.4 to 4.4 s for 1M triangles in the application
- Closure (lot 90, CHANGELOG 0.1.91): hollow decided from two bounds of the convex hull volume, the exact hull only when the ratio is close to the limit (same answer, PERFORMANCE_SPEC.md 1.2.0); thresholds of the classification unchanged, checked on the models of Noam (manual checks of lot 90)

Validation result (Windows 11, checks and manual controls of Noam, lots 84 to 89, 2026-11-05 to 2026-11-07; all passed):

- Recommendations Respect Limits: unit tests of lot 87 with the shipped printers, materials, filaments and presets (Ultimaker S5 + Fast Prototype: print speed 100 mm/s with VALUE_LIMITED, travel 150 mm/s without warning; TPU at most 30 mm/s; layer height at most 75 % of the nozzle; temperatures capped by the printer; retraction by extruder type); in the application, the Recommendation section (end-to-end tests and manual checks 1 to 10 of lot 88)
- Warnings Produced: each of the 13 codes in the unit tests, one per code, most severe first, a critical warning does not stop the recommendation; translated in three languages, critical in red (manual checks of lot 88)
- Classification: 10 features and 5 rules on models built in the tests (cube, tower, spheres, open vase, open box, plate with holes, closed box, L bracket: neither container nor vase, remark of Noam); the category chosen by the user kept after a new analysis
- Performance: on the PC of Noam (2026-11-08), a closed sphere of 998 000 triangles took 8.76 s (lot 90; target 5 s, PERFORMANCE_SPEC.md); made faster in lot 92 (on Linux, in the application: 1.8 to 2.3 s instead of 3.4 to 4.4 s); new check of Noam with the same sphere (2026-11-08): about 4 s, "Automatic (Figurine)", the view stays fluid; model Seckit: same values as before (80.93 × 59.38 × 38.52 mm, 33.37 cm³, 179.28 cm², thin walls detected, ANA_005), "Automatic (Unknown)"
- With lot 92 (CHANGELOG 0.1.93, 2026-11-08): npm run check:locales 470 keys, npm run check:ipc 29 channels, npm run typecheck and npm run lint with no errors, npm test 494 tests passed and 1 skipped, npm run test:e2e 39 tests passed: closure confirmed
- With lot 89 (CHANGELOG 0.1.90, 2026-11-07): npm run check:locales 469 keys, npm run check:ipc 29 channels, npm run typecheck and npm run lint with no errors, npm test 469 tests passed and 1 skipped, npm run test:e2e 38 tests passed, manual checks 1 to 7 passed in Hebrew, French and English

Open issues after the closure: the recommendations and the object types are not saved in a project yet (Phase 13, Project Persistence); vase mode in the recommended profile (KI-029) and the support types by slicer (KI-012) in Phase 14; choice of a preset by the user, Custom preset and change of the recommended values in Phase 15 (presetStore.selectedPreset kept for it); the 24 printers with an unknown extruder type (remark of Noam, decision 87). Next: the tabs of the Properties panel (idea of Noam, 2026-11-07; answers Q1 to Q6 A; lot 93, CHANGELOG 0.1.94, outside the phases), then Phase 11.



---



## Objectives



Create intelligent recommendations.



---



## Inputs



```text

Inputs

Printer

Material

Filament

Geometry Analysis

Object Classification

```



---



## Outputs



```text

Layer Height

Supports

Speed

Cooling

Retraction

Warnings

Print Preset

Support Strategy

Confidence Score

```



---



### Validation



```text

Recommendations Respect Limits



Warnings Produced

```



---



# PHASE 11

# OPTIMIZATION ENGINE

Status: Completed (2026-11-12, lot 99; confirmed by the manual checks of Noam on his models and his PC, back to In Progress if one fails)

Decisions (ADR-036, decisions D1 to D8 of Noam, 2026-11-09, all A; analysis of lot 94):

- Scope: the orientation only (Orientation Search and Support Optimization: the object is turned before supports are added); Time Optimization, Material Optimization and Preset Optimization move to Phase 15, after the estimation of Phase 12
- Candidates: the object laid on one of its flat sides: 6 directions of the axes and the faces of the convex hull of at least 1 % of its area (50 at most), the turn around the vertical axis kept as close as possible
- Orientation Score 100 - S - T - H (supports at most 60, tip risk at most 30, height at most 10; AI_ENGINE_SPEC.md 1.1.0); Reliability Rules: never a risk of 100, never outside the build volume, never a risk above 60 unless the current one is above; applied only with 5 points more; finish quality not measured
- Tools > Optimize Orientation and the button Optimize: selected objects (all when none is selected), Web Worker, applied at once as one history action (Ctrl+Z), message of the result over the viewport; never started by itself; target less than 5 s for 1 million triangles
- Nothing stored (DATA_SCHEMA.md 3.13.0, Optimization Result Rules); no new IPC channel; no automatic suggestion
- DOMAINS_DEPENDENCY_MATRIX.md: the Optimization Domain no longer depends on the Recommendation Domain (cycle removed)
- SupportOptimizer.ts, SpeedOptimizer.ts and MaterialOptimizer.ts removed; OptimizationEngine.ts and OrientationOptimizer.ts rewritten; keys optimization.title, .run, .material and .time removed
- Test models of Noam: an open vase standing stays standing; a figurine (result shown); the tower of 20 x 20 x 100 mm (orientation explained)

Order of the lots:

- Lot 94: analysis (inventory, decisions D1 to D8)
- Lot 95: Printer tab at every start (answer Q3 of the tabs changed to B; outside the phase)
- Lot 96: documentation: ADR-036, AI_ENGINE_SPEC.md 1.1.0, DATA_SCHEMA.md 3.13.0, RECOMMENDATION_RULES.md 1.1.4, GUI_SPEC.md, UNDO_REDO_SPEC.md 2.3.0, ERROR_CODES_SPEC.md 2.6.0, DOMAINS_DEPENDENCY_MATRIX.md 2.1.0, PERFORMANCE_SPEC.md 1.4.0, TEST_PLAN.md, this plan, ROADMAP.md 2.2.0
- Lot 97: computation: orientation search in a Web Worker (OrientationOptimizer, OptimizationEngine, OptimizationRunner), OptimizationSchema strict, the three optimizers removed, tests on built models, duration measured
- Lot 98: interface: Tools > Optimize Orientation and the button Optimize, one history action, message of the result, texts in three languages, the four keys removed, end-to-end tests
- Lot 99: closure: the models of Noam, weights adjusted if needed (with his answer), duration on the PC of Noam

Progress:

- Analysis (lot 94, CHANGELOG 0.1.94 unchanged: analysis only) and documentation (lot 96, CHANGELOG 0.1.96)
- Computation (lot 97, CHANGELOG 0.1.97): delivered with lot 96 (lots grouped, Noam, 2026-11-06); lots 96 and 97 validated by Noam (2026-11-10; tower, open vases and figurine accepted)
- Interface (lot 98, CHANGELOG 0.1.98): Tools > Optimize Orientation and the button Optimize, OptimizationService (selected objects or all, one at a time in the Web Worker, applied together after any gesture), one history action OPTIMIZATION, message of the result, "Optimizing…" in the status bar, 8 keys added and 4 removed (479 keys); validated by Noam (2026-11-12, manual checks 1 to 10)
- Closure (lot 99, CHANGELOG 0.1.99): duration measured in the application (PERFORMANCE_SPEC.md 1.4.1); weights of the Orientation Score unchanged, checked on the models of Noam (manual checks of lot 99); no change of code

Validation result (checks of Noam, lots 96 to 98, 2026-11-10 to 2026-11-12; all passed):

- Printability Improves: the tower of 20 x 20 x 100 mm is laid on its left side (score 66 to 98, tip risk 80 to 0, answer of Noam on D3); a cone tip down is turned on its base (8 to 98, overhangs 100 % less, supports no longer needed); an L bracket is laid on its side (92 to 97); unit tests of lots 97 and 98, end-to-end tests and manual checks 2, 5 and 6 of lot 98
- Reliability Maintained: Reliability Rules (never a risk of 100, never outside the build volume, never a risk above 60 unless the current one is above) and 5 points more needed; a cube (90), an open vase standing (74, vase mode) and a figurine (42) are kept; a sphere is never turned; one history action (Ctrl+Z gives back the orientations); the analysis and the recommendation computed again after the turn; never started by itself; manual checks 3, 4, 7, 8 and 10 of lot 98
- Duration (target less than 5 s for 1 million triangles, PERFORMANCE_SPEC.md 1.4.1): on Linux in the application built, "Optimizing…" shown 2.4 to 2.9 s (tower of 1 016 576 triangles) and 2.4 s (sphere of 998 000 triangles); on the PC of Noam: manual checks of lot 99
- With lot 98 (CHANGELOG 0.1.98, 2026-11-12): npm run check:locales 479 keys, npm run check:ipc 29 channels, npm run typecheck and npm run lint with no errors, npm test 537 tests passed and 1 skipped, npm run test:e2e 45 tests passed, manual checks 1 to 10 passed (Hebrew included)

Open issues after the closure: nothing about the optimization is saved in a project (ADR-036 D5); Time Optimization, Material Optimization and Preset Optimization in Phase 15, after the estimation of Phase 12; the Optimization API of API_SPEC.md (KI-030); the finish quality of the surface is not measured; in a narrow window, the messages over the viewport can hide the text of the button Overhangs (remark of lot 98, nothing changed). Next: Phase 12 (Cost Estimation).

---

## Objectives

Optimize settings.

---

## Create

### Orientation Search


---

### Time Optimization

---

### Material Optimization

---

### Support Optimization

---

### Validation

```text

Printability Improves

Reliability Maintained

```
---

# PHASE 12

# COST ESTIMATION

Status: Completed (2026-11-24, lot 109; closed by Noam after his checks of lot 108)

Decisions (ADR-037, answers of Noam Q1 to Q16, 2026-11-20, all A; analysis of lot 107, LOT107-QUESTIONS.md; slicer of the comparison: OrcaSlicer):

- Scope: for each object whose recommendation is up to date: print time, layer count, filament length and weight, cost of the filament, cost of the electricity, total; the sum of the visible objects of the plate; supports, brim, skirt and raft not counted; no warning for a long print; the optimization of time and material stays in Phase 15
- Without slicing: line width = nozzle x 1.1; walls, top and bottom from the areas of the faces (Web Worker of the analysis); shell at most the volume; infill = the rest x infill density; time of the lines at the speeds of the recommendation x 1.5, at least the minimum layer time for each layer
- Accuracy: first a target of 15 % on the weight and 30 % on the time (Q4 A); changed to Q4 C by Noam (2026-11-24): indicative estimation ("≈"), no target in numbers, speed factor 1.5 kept; accuracy of the time not measured (KI-032, Phase 14)
- Costs: block cost of the User Preferences Schema (DATA_SCHEMA.md 3.15.0): currency (8, the one of the language at the first start, not converted), price of a kWh, power of each printer, price per kg of the shipped filaments; total = the known costs
- Interface: section Costs (Printer tab), section Estimation (Settings tab), Plate in the status bar; computed by itself, no menu, no button
- Nothing stored; WYPROJ 3.0.0 unchanged; 29 IPC channels; the four files of src/cost_engine/ rewritten, getMaterialCostRatio, getElectricityCostRatio and calculateTotalCost removed; KI-031 (Cost API of API_SPEC.md)

Order of the lots (one delivery for the whole phase, rule of the subjects of Noam, 2026-11-18):

- Lot 107: analysis (inventory, questions Q1 to Q16)
- Lot 108: documentation, computation, interface, tests and one series of manual checks, with the comparison against OrcaSlicer on 3 models of Noam
- Lot 109: closure; in Hebrew the number before its unit everywhere (request of Noam on check I of lot 108), Q4 C and KI-032

Progress:

- Analysis (lot 107, no CHANGELOG entry: analysis only)
- Lot 108 (CHANGELOG 0.1.108): checks of Noam (2026-11-24): H passed; I: units before their number in Hebrew (lot 109); J: one try against Cura, weight +12.5 %, time -42 % (minimum layer time 10 s in Cura against 5 s), Q4 changed to C
- Lot 109 (CHANGELOG 0.1.109): Hebrew (amounts "0.12 €", values inside the texts formatted as parameters, end-to-end test on every screen), Q4 C, KI-032; Phase 12 Completed

Validation result (checks of Noam on lot 108, 2026-11-24):

- Filament Usage, Material Weight, Material Cost, Electricity Cost, Print Duration: shown for each object and for the plate (lot 108); the cube of 20 mm against Cura: weight +12.5 %, length +10 %, time -42 %
- Values Consistent: the same result for the same object (unit tests); total = the known costs; the sum of several objects; check H (currency changed, values kept after a new start) passed
- Hebrew: lot 109, end-to-end test on every screen

Open issues after the closure: accuracy of the time not measured (KI-032, Phase 14, then Phase 15); the Cost API of API_SPEC.md (KI-031); supports, brim and raft not counted; the cost settings move to the Preferences window when it exists. Next: Phase 13 (Project Persistence).



---



## Objectives



Estimate printing resources.



---



## Create



### Filament Usage



---



### Material Weight



---



### Material Cost



---



### Electricity Cost



---



### Print Duration



---



### Validation



```text

Values Consistent

```

---

# PHASE 13

# PROJECT PERSISTENCE

Status: Completed (2026-11-26, lot 112; closed by Noam after his checks of lot 111)

Decisions (ADR-038, answers of Noam Q1 to Q22, 2026-11-25, all A; analysis of lot 110, LOT110-QUESTIONS.md; decision 119):

- Scope: New, Open, Save, Save As, Close; a .wyproj dropped; unsaved changes; recent projects (10); automatic save every 5 minutes and recovery after a crash; the Preferences window, the export (Phase 14) and the cloud stay outside
- Format: one JSON file, version 3.0.0; triangles in meshData (base64); full copies of the printer, the material and the filament; the scene keeps the objects only
- Security: dialogs, reading and writing in the main process; 10 project channels (35 in all); a token for the file, never a path to write from the window
- Lots: lot 110 (analysis and questions, no CHANGELOG entry); lot 111 (the whole phase, CHANGELOG 0.1.111; version 2: 30 s for the tests that read and write files); lot 112 (closure, CHANGELOG 0.1.112)
- Checks of Noam (2026-11-26, Windows 11): 575 keys, 35 channels, 731 + 1 tests, 83 e2e; manual checks A to G (save, open, recent projects, "Save the changes?", recovery after a forced close with the Task Manager) and M (Hebrew) passed; H to L not made, covered by the automatic tests

Open issues after the closure: the HTTP Project API of API_SPEC.md (KI-033); a project of an older format cannot be opened before its conversion is written (ADR-038); the durations of saving and opening a large project are measured on Linux only (PERFORMANCE_SPEC.md 1.5.0); the key project.none and SceneFactory, SceneSerializer, SceneValidator and sceneStore are not used (to decide later). Next (choice of Noam, 2026-11-26): the Preferences window (with the gap between objects and the costs; lot 114, ADR-039, outside the phases), then Phase 14 (Target Slicer Export).

## Objectives

Implement the native WYPROJ project lifecycle.

## Required Modules

```text
src/project/

ProjectManager.ts

ProjectSerializer.ts

ProjectDeserializer.ts

ProjectValidator.ts

WYPROJImporter.ts

WYPROJExporter.ts
```

Project can be created.

Project can be serialized.

Project can be deserialized.

Invalid projects are rejected.

Unsupported project versions are detected.

Project data remains language-neutral.

Existing project data remains backward compatible.

---

# PHASE 14

# TARGET SLICER EXPORT

Status: Completed (2026-12-01, lot 121; analysis lot 115, documentation and test files lot 116, OrcaSlicer and Bambu Studio lot 117, Cura lot 118, PrusaSlicer lot 119, closure checks lot 120)

Decisions (ADR-040, answers of Noam to lot 115, Q1 to Q36, 2026-11-28, all A with four precisions; LOT115-QUESTIONS.md; decision 126):

- Scope: OrcaSlicer, Bambu Studio, Cura and PrusaSlicer, Export For Slicer only; the command line of the slicer (G-Code) stays outside (Q2 A)
- What arrives: the visible objects at their place, the settings of each object, and the common settings in a profile that inherits from the slicer's own printer and filament, named by their name only (Q4, Q5 A); a printer without equivalent exports the objects and their settings with a warning (Q6 A)
- Checks: outside the build volume and objects touching block the export (EXP_013, EXP_014); the window waits for the recommendations in progress (Q19 to Q22 A)
- Interface: File > Export To Slicer (Ctrl+E), the Export button, one window with the report (Q23 to Q26 A); the slicer chosen is kept in the project (targetSlicer, DATA_SCHEMA.md 3.18.0) and the last one in settings.json (Q27 A)
- Security: logic without Electron in the main process, two channels (37) (Q30 A)
- Versions on the PC of Noam (Q3): Cura 5.13.0, OrcaSlicer 2.5.2 (portable); Bambu Studio and PrusaSlicer not installed: Noam installs them for a short test in their lot (decision 127)
- Lots (Q36, order of Noam): 115 analysis; 116 documentation and test files; 117 OrcaSlicer and Bambu Studio; 118 Cura (the main slicer of Noam); 119 PrusaSlicer; 120 closure; KI-032 measured with Cura (Q34)
- KI-019 moves to Phase 15 (Q33 A); KI-012 and KI-029 resolved in the documentation of lot 116
- Lot 116 test files: check 3 (one 3MF only) not done; Noam keeps the 3MF plus the profiles to import (decision 128, 2026-11-29)
- Lot 117 (2026-11-29): OrcaSlicer 2.5 and Bambu Studio 2 exported (File > Export To Slicer…, Ctrl+E, button Export, Export window and report, targetSlicer and export.lastSlicer, vaseMode); KI-012 and KI-029 removed
- Lot 118 (2026-11-29): Cura 5.13 exported (the 3MF with the settings of each object, the profile "<name> - SlicyWeb.curaprofile", the place on the plate of SlicyWeb with the warning EXP_017 when Cura shifts the objects, decision 130); 25 printers of SlicyWeb have a printer in Cura
- Lot 119 (2026-12-01): PrusaSlicer 2.9 exported (decision 131): the 3MF with the settings of each object, imported so that PrusaSlicer keeps the profiles of the user and centers the objects on its plate; no profile written (PrusaSlicer fills a partial profile with its factory values), the settings of the whole plate listed in the report, to set by hand; answer A of Noam (decision 132)
- Lot 120 (2026-12-01): closure; no code; the 5 manual checks of the phase (Cura profile, Cura 3MF, Cura duration and weight against SlicyWeb for KI-032, OrcaSlicer, PrusaSlicer optional) replace those of lots 117 to 119 (decision 133: no manual check during a phase, at most 5 at the closure); the phase becomes Completed with the results of Noam
- Lot 121 (2026-12-01): results of the closure checks (decision 134); the name proposed for the export without the extension of the file of the object; Phase 14 Completed

Validation result (closure checks of Noam, 2026-12-01, decision 134):

- Exported files open without error: the profile of Cura imported (check 1, Cura 5.13.0); the 3MF in Cura, the files in OrcaSlicer and PrusaSlicer not checked by hand (checks 2, 4, 5 not done); the files are read back by the unit and end-to-end tests
- Every exported setting has the expected value: checked by the tests on the files written; the mapping entries stay Verified (source)
- Unsupported settings are reported: EXP_007 to EXP_017 in the window and the report (tests)

Open issues after the closure: accuracy of the time not measured (KI-032, check 3 not done, moved to Phase 15); the entries of the mapping files Verified (source) only; Mode 2 (G-Code by the command line) outside the scope. Next: Phase 15.

## Objectives

Export the model and its generated print settings to the target slicer selected by the user.

Reference: SLICER_EXPORT_SPEC.md

## Required Modules (planned)

```text
src/services/SlicerExportService.ts

src/slicer_export/

SlicerExportManager.ts

SettingsMapper.ts

ExportValidator.ts

ExportReportBuilder.ts

BambuFamilyExporter.ts

PrusaFamilyExporter.ts

CuraFamilyExporter.ts

src/schemas/SlicerMappingSchema.ts

src/types/SlicerExport.ts

data/templates/
```

## Prerequisites

Every mapping entry used is Verified (source) at least, and Verified (file) after the manual checks of its lot (SLICER_EXPORT_SPEC.md 2.0.0, Rule V1).

The data model extensions of SLICER_EXPORT_SPEC.md 2.0.0 are documented (DATA_SCHEMA.md 3.18.0: targetSlicer, vaseMode, export.lastSlicer) and implemented in lot 117.

## Validation

Exported files open without error in each supported slicer.

Every exported setting has the expected value in the target slicer.

Unsupported settings are reported in the export report.

---

# PHASE 15

# ADVANCED FEATURES

Moved from Phase 11 (ADR-036 D1): Time Optimization, Material Optimization and Preset Optimization, measurable only with the estimation of Phase 12 (Cost Estimation), with the manual choice of a preset and the Custom preset (ADR-035 D1).

Status: Completed (2026-12-07, lot 141; subject 1, print settings and optimization of time and material: Completed, lots 122 to 124; subject 2, Preset Library: Completed, lots 125 to 128; both closed at lot 129, decision 141; subject 3, import and export of profiles: Completed, lots 130 to 132, closed at lot 133, decision 144; subject 4, plates of a 3MF file (KI-019): Completed, lots 134 to 136, closed at lot 137, decision 147; subject 5, sunk objects (KI-021): Completed, lots 138 to 140, closed at lot 141, decision 150)

Subject 1, Print Settings And Optimization Of Time And Material (ADR-041, answers of Noam to lot 122, Q1 to Q28, 2026-12-01, all A with one addition to Q9; LOT122-QUESTIONS.md; decision 135):

- Scope: the preset of an object, its values (Custom), the optimization of time and material; the other points of Phase 15 (KI-019 several plates, KI-021 sunk objects, import and export of profiles, preset library) come later, each as its own subject with its questions (Q1 A)
- Delivery: lot 123 everything (documentation, code, tests, three languages), no manual check; lot 124 closure with at most 5 manual checks (Q2 A; decision 133); KI-032 measured at the closure with Cura (Q3 A)
- Preset: a list in the Print Preset section, "Automatic (<preset>)" then the 11 presets; the Preset submenu of the context menu for several objects; VASE_MODE_MANUAL (Q4 to Q6 A)
- Values: every value of "Details" that the export writes, with ↺ and "Back to the recommendation"; limits of the printer and the material, simple bounds; a temperature outside the range of the filament kept with a medium warning (NOZZLE_OUT_OF_RANGE, BED_OUT_OF_RANGE, addition of Noam to Q9); confidence unchanged (Q7 to Q10 A)
- Data: printSettings of the object in the project (DATA_SCHEMA.md 3.22.0, WYPROJ 3.0.0); another material removes the temperatures, the fan and the retraction; Duplicate keeps them; one action PRINT_SETTINGS; project modified (Q11 to Q15 A)
- Optimization: on request, for one object, the other presets and three lightenings, each through every rule of the recommendation and the estimation; reliability rules; a gain of at least 5 %, 8 at most, sorted by time; time, weight, cost and their gains; Apply as one action with a message (Q16 to Q25 A; AI_ENGINE_SPEC.md 1.2.0)
- Hebrew: each number at the left of its unit, window mirrored (Q26 A); presetStore.selectedPreset and its functions removed (Q27 A)
- Lot 123 (2026-12-01): everything above; 52 keys added (715), no new channel (37); validated by Noam on 2026-12-02 (860 + 1 skipped, 94 e2e; decision 136)
- Lot 124 (2026-12-02): closure of the subject; no code; 5 manual checks (TEST_PLAN.md 2.5.1): a preset and values exported to Cura, a project saved and opened again, Cura before and after an optimization on a model of Noam (KI-032), the Time And Material Window with undo; the subject becomes Completed with the results of Noam

## Objectives (subject 1)

The user chooses the preset of each object, changes its values, and gets proposals that save time or material without lowering reliability.

Reference: ADR-041, PRINT_PRESETS_SPEC.md 1.4.0, RECOMMENDATION_RULES.md 1.3.0, AI_ENGINE_SPEC.md 1.2.0, GUI_SPEC.md 2.5.0

## Create (subject 1)

```text
src/types/PrintSettings.ts
src/schemas/PrintSettingsSchema.ts
src/recommendation_engine/UserValues.ts
src/optimization_engine/PrintSettingsOptimizer.ts
src/services/PrintSettingsService.ts
src/state/printSettingsMessageStore.ts
src/gui/sidebar/PresetSection.tsx, SettingsDetails.tsx, ValueField.tsx
src/gui/dialogs/PrintOptimizationDialog.tsx
src/gui/optimization/PrintSettingsMessages.tsx
```

## Validation (subject 1)

A preset chosen and a value changed reach the export of the slicer; a project saved and opened again keeps them; the gains of a proposal applied are compared with Cura (KI-032, closure lot 124).

Subject 2, Preset Library (ADR-042, answers of Noam to lot 125, Q1 to Q24, 2026-12-02, all A; LOT125-QUESTIONS.md; decision 138). Order of the subjects after it (decision 137): import and export of profiles, several plates (KI-019), object sunk into the plate (KI-021).

- Scope: save the settings of an object as a preset of the user, find it, apply it, update it, rename it, delete it; files of presets to import or export with the next subject; no Preset Marketplace (Q1 A)
- Delivery: lot 126 everything (documentation, code, tests, three languages), no manual check; lot 127 closure with at most 5 manual checks in all, the checks of lot 124 included (Q2 A; message of Noam of 2026-12-02)
- Content: name, base preset, family of the material, values changed (the 19 fields of "Details"); the material values used only with the same family; name of 1 to 50 characters, unique (case ignored); 100 presets at most (Q3 to Q7 A)
- Interface: "Save as preset…" and "Update “<name>”" under Details; the group "My presets" in the list and in the Preset submenu; the window Manage Presets (Tools menu, "Manage…"): values read only, Rename, Delete with a confirmation (Q8 to Q14 A)
- Data: one file per preset in presets/ of the user data folder, main process only; preset:add, preset:update, preset:remove (40 channels); PRE_001 to PRE_005; a copy in the project of each preset used, "This project" when it is missing here (Q15 to Q18 A)
- With the rest: the name in the Preset line, the status bar and the export report; the recommendation keeps category custom with the name; the optimization proposes only the shipped presets; Hebrew end-to-end test of the window (Q19 to Q22 A); no code deleted, KI-034 for the HTTP Print Preset API (Q23, Q24 A)
- Lot 126 (2026-12-02): everything above; 40 keys added (755), 3 channels added (40); validated by Noam on 2026-12-02 (886 + 1 skipped, 96 e2e; decision 139)
- Lot 127 (2026-12-02): closure of subjects 1 and 2; no code; 5 manual checks in all (TEST_PLAN.md 2.6.1), those of lot 124 included: a preset of the user saved, applied, updated and exported to Cura; the application started again and a project opened without the preset; the same plate in OrcaSlicer; Cura before and after an optimization on a model of Noam (KI-032); both subjects become Completed with the results of Noam
- Lot 128 (2026-12-02): the 5 checks of lot 127 reduced to 2 (rule of Noam: at most 2 manual checks at the closure of a subject; decision 140; TEST_PLAN.md 2.6.2): the preset of the user in Cura; Cura before and after an optimization (KI-032)
- Lot 129 (2026-12-03): both checks done by Noam in a short version (decision 141); subjects 1 and 2 Completed; the numbers of duration not given, KI-032 stays open

## Create (subject 2)

```text
src/types/UserPreset.ts
src/schemas/UserPresetSchema.ts
src/preset_engine/UserPresetManager.ts
src/recommendation_engine/UserPresets.ts
src/services/PresetLibraryService.ts
src/gui/sidebar/userPresets.ts
src/gui/dialogs/SavePresetDialog.tsx, PresetManagerDialog.tsx
```

## Validation (subject 2)

A preset of the user saved, applied to another object and updated changes both objects; a project with a preset of the user opens on a computer without it; the export report names it (closure lot 127).

Subject 3, Import And Export Of Profiles (ADR-043, answers of Noam to lot 130, Q1 to Q22, 2026-12-03, all A; LOT130-QUESTIONS.md; decision 142, with 100 printers and 100 filaments of the user at most, as the presets).

- Scope: the printers, the filaments and the presets of the user exported in a file of SlicyWeb (.wyprofiles) and imported from it; no profiles of a slicer (KI-023, Phase 16), no sharing on line (Q1 A)
- Delivery: lot 131 everything (documentation, code, tests, three languages), no manual check; lot 132 closure with 2 checks of 2 short steps at most (Q2 A; decision 142)
- File: a header and the Repository Data Schema envelopes, kinds mixed, 300 profiles and 5 MB at most; only the profiles of the user (Local Custom), price and color of the filaments included; each profile stands alone (Q3 to Q6, Q8 A)
- Interface: File > Export Profiles… (window with check boxes, all checked) and File > Import Profiles… (Open dialog, or a file dropped); the Printer and Filament menus open the same windows; the Import window shows each profile New, Already here (same or different), or Refused; Keep both or Replace; "(2)" for a name taken (Q7, Q9 to Q12 A)
- Rules: a profile not valid refused alone, a file not readable, too big or newer refused whole; the profiles past the limit of 100 refused; not undoable, a Replace marks the project modified (Q13 to Q15 A)
- Data: main process only; profile:export, profile:read, profile:import (43 channels); source Local Custom; PRF_001 to PRF_005 (Q16 to Q18 A)
- Cleaning: Import Material and Export Material removed from the Material menu; PrinterImporter.ts and MaterialImporter.ts deleted (Q19, Q20 A); three languages and a Hebrew end-to-end test of the windows (Q21 A)
- Lot 131 (2026-12-03): everything above; 41 keys added and 2 removed (794), 3 channels added (43); validated by Noam on 2026-12-03 (902 + 1 skipped, 97 e2e; decision 143)
- Lot 132 (2026-12-03): closure of the subject; no code; 2 manual checks of 2 short steps (TEST_PLAN.md 2.7.1): the profiles exported with the Save dialog of Windows, then the file dropped on the view (all the same); a filament changed, then the file imported with Replace; the subject becomes Completed with the results of Noam
- Lot 133 (2026-12-03): both checks passed (decision 144); subject 3 Completed

## Create (subject 3)

```text
src/constants/ProfileFileConstants.ts
src/types/ProfileFile.ts
src/schemas/ProfileFileSchema.ts
src/storage/ProfileFile.ts
src/electron/ipc/ProfileFileIPC.ts
src/services/ProfileFileService.ts
src/state/profileFileStore.ts
src/gui/dialogs/ProfileExportDialog.tsx, ProfileImportDialog.tsx
```

## Validation (subject 3)

All the profiles of the user exported, then imported in an empty SlicyWeb; a file imported where a profile already exists (closure lot 132).

Subject 4, Plates Of A 3MF File (KI-019; ADR-044, answers of Noam to lot 134, Q1 to Q19, 2026-12-03, all A, part E without object; LOT134-QUESTIONS.md; decision 145).

- Scope: import only; SlicyWeb keeps one build plate, the export does not change; the 3MF files of Bambu Studio and OrcaSlicer (Metadata/model_settings.config), PrusaSlicer read as before (Q1, Q3 A)
- Delivery: lot 135 everything (documentation, code, tests, three languages), no manual check; lot 136 closure with 2 checks of 2 short steps at most, and a test file with 2 plates for Noam (Q2 A; decision 145)
- Reading: the number, the name and the objects of each plate; an object on no plate goes with the first plate; one plate with objects: as before; a config not readable: all the objects together and the warning MF_005 (Q4 to Q7 A)
- Interface: the window "This file has N plates", a check box per plate, all checked, the names of the objects; Check all, Uncheck all, Import, Cancel; each plate keeps its layout at the free place nearest to the center; Cancel imports nothing from the file; File > Import, the Import button and a file dropped (Q8 to Q12 A)
- Rules: not undoable, the project becomes modified; nothing new in the project; the export unchanged; MF_005 only, no new channel (Q13 to Q16 A)
- Tests and documents: test files built from the format of OrcaSlicer and Bambu Studio; unit and end-to-end tests, Hebrew included; KI-019 resolved (Q17 to Q19 A)
- Lot 134 (2026-12-03): the questions; answers all A (decision 145)
- Lot 135 (2026-12-03): everything above; 8 keys added (802), no channel added (43); validated by Noam on 2026-12-03 (907 + 1 skipped, 100 e2e; decision 146)
- Lot 136 (2026-12-03): closure of the subject; no code; 2 manual checks of 2 short steps (TEST_PLAN.md 2.8.1): one plate chosen with the Open dialog of Windows; both plates with a file dropped from the Explorer; a test file with 2 plates given to Noam; the subject becomes Completed with the results of Noam
- Lot 137 (2026-12-04): both checks passed (decision 147); subject 4 Completed

## Create (subject 4)

```text
src/importer/ThreeMFPlates.ts
src/gui/dialogs/PlateChoiceDialog.tsx
tests/helpers/plates3mf.ts
```

## Validation (subject 4)

A project of Bambu Studio or OrcaSlicer with 2 plates: one plate chosen, then both plates (closure lot 136).

Subject 5, Sunk Objects (KI-021; ADR-045, answers of Noam to lot 138, Q1 to Q20, 2026-12-04, all A; LOT138-QUESTIONS.md; decision 148). The last subject of Phase 15.

- Scope: sink an object under the plate; the part under the plate is not printed; never floating (Q1 A)
- Delivery: lot 139 everything (documentation, code, tests, three languages), no manual check; lot 140 closure with 2 checks of 2 short steps at most, with Cura and OrcaSlicer only (Q2 A; decision 148)
- Sinking: Position Z editable for one object, down only; above "on the plate": on the plate; at least 0.1 mm above the plate, no message; greyed out for several objects; a rotation or a scale puts it back on the plate; a move, Arrange, the free place and Duplicate keep it; the optimization of the orientation resets it; a locked object cannot be sunk; one action of the history (Q3 to Q8 A)
- Display: the part under the plate not drawn, a line of the cut; "Sunk by N mm" under the Position row (Q9, Q10 A)
- Computations: analysis, classification, recommendation and estimation on the printed part; the Plate Check counts the height above the plate, the footprint of the whole object (Q11 to Q14 A)
- Project and export: WYPROJ unchanged, limits at the opening; the mesh cut at Z = 0 and closed at the export for the 4 slicers; one line per sunk object in the report; EXP_018 when the cut cannot be closed (Q15 to Q18 A)
- Tests and documents: three languages, unit and end-to-end tests, Hebrew included; ADR-045, ADM-041; KI-021 resolved; after the closure, Phase 15 Completed and KI-032 moved to Phase 16 (Q19, Q20 A)
- Lot 138 (2026-12-04): the questions; answers all A (decision 148)
- Lot 139 (2026-12-04): everything above; 4 keys added (806), no channel added (43); validated by Noam on 2026-12-04 (926 + 1 skipped, 103 e2e; decision 149)
- Lot 140 (2026-12-04): closure of the subject and of Phase 15; no code; 2 manual checks of 2 short steps (TEST_PLAN.md 2.9.1): a cube sunk by 6 mm, exported to Cura, then to OrcaSlicer, opened in each; the subject and Phase 15 become Completed with the results of Noam, KI-032 moves to Phase 16
- Lot 141 (2026-12-07): check 1 (Cura) passed, check 2 (OrcaSlicer) failed outside the cut: OrcaSlicer loads the 3MF as geometry only (KI-035, lot 142); Noam closes the subject (decision 150); subject 5 and Phase 15 Completed; KI-032 moves to Phase 16
- Lot 142 (2026-12-07): the 3MF for OrcaSlicer carries the metadata "OrcaSlicer" (KI-035); check of Noam in OrcaSlicer 2.5.2 x64 passed (lot 143, decision 151)

## Create (subject 5)

```text
src/scene/MeshCut.ts
```

## Validation (subject 5)

An object sunk, exported to Cura and to OrcaSlicer: only the part above the plate arrives (closure lot 140).

Validation result (closure checks of Noam, 2026-12-07, decision 150): the cube sunk by 6 mm is 20 x 20 x 14 mm in Cura (check 1) and in the 3MF for OrcaSlicer (read by the reviewer of Noam); OrcaSlicer 2.5.2 loads that 3MF as geometry only (check 2 failed, KI-035, lot 142).

Open issues after the closure of Phase 15: KI-032 (accuracy of the time, Phase 16); KI-035 resolved (lot 142, check passed, decision 151). Next: Phase 16.

---

## Future

### G-Code Engine

### Multi Material

### Remote Printers

### Cloud

### Plugins

### Plugin Marketplace

### Machine Learning

### Webcam Monitoring

### Community Profiles

### Filament Tracking

### Vision Classification

### Preset Marketplace

---

# PHASE 16

# PRODUCTION VALIDATION AND RELEASE

Status: Completed (2026-12-15, lot 163, decision 170: SlicyWeb 1.0.0 published, both closure checks passed; lot 162; questions lot 144, documentation lot 145; subject 1: Completed, zod 4 in lot 146, fast-xml-parser, npm audit fix and Electron 45 in lot 147, closed with the results of Noam, decision 155; subject 2, downloaded data: Completed, the whole subject in lot 148, closed in lot 149 with the results and the check of Noam, decision 157; subject 3, accuracy of the time: questions lot 150, all A, decision 158; Completed, the whole subject in lot 151, closed in lot 152 with the results of Noam, without manual check, decision 159; subject 4, installation and updates: questions lot 153, all A, decision 160; Completed, the whole subject in lot 154 (v5), closed in lot 155 with the results and the 2 checks of Noam, decision 164; subject 5, Help menu: questions lot 156, all A, decision 165; Completed, the whole subject in lot 157, closed in lot 158 with the results and the 2 checks of Noam, decision 166; subject 6, cleaning, performance and release: questions lot 159, all A, decision 167; Completed, the whole work of the subject in lot 160, closed in lot 161 with the results, npm run test:perf and the 2 checks of Noam, decision 168; the user licence read by Noam, unchanged, and 1.0 published without the review of a lawyer (KI-023 open, no longer before 1.0), decision 169; release of 1.0.0 in lot 162; Phase 16 closed in lot 163 with the publication and the 2 checks of Noam)

Decisions (ADR-046, answers of Noam to lot 144, Q1 to Q34, 2026-12-07, all A except Q9 B; LOT144-QUESTIONS.md; decision 152):

- Scope: a version 1.0 for Windows 10 and 11 (64 bits), in 6 subjects, in this order; outside the phase: the web version (KI-024), the reading of the profiles of a slicer (after the legal review, after 1.0), the type of extruder of the 24 printers "unknown" (after 1.0) (Q1, Q2, Q12, Q16, Q34)
- Delivery: the answers to lot 144 hold for the whole phase; each subject is one delivery (two if it is too big), without manual check; at its closure, at most 2 checks of 2 short steps, only for what the end-to-end tests cannot verify; a new question is asked alone, before its lot (Q3 A)
- Subject 1, dependencies and security: every schema to zod 4 in a lot of its own, behavior unchanged, ADR-025 amended (KI-026); fast-xml-parser to the latest 5.x; npm audit fix without --force, the rest of the development tools noted (KI-027, KI-028) and not blocking 1.0; Electron to its latest version, checked again before 1.0 (Q4 to Q7 A)
- Subject 2, downloaded data: Ed25519 signature, a file index.json.sig next to each index.json of slicyweb-profiles, signed by Noam with npm run profiles:sign; one public key in SlicyWeb, the pair created by npm run profiles:keygen (Q9 A since decision 156; Q9 B, two keys, before); an index without a valid signature refused (SYNC_004) from the lot of the subject; the mapping files of the slicers in a folder templates/ of slicyweb-profiles, with a format number, updated by Refresh Profiles (Q8, Q10, Q11 A); the private key protected by a password typed at each signature (answer of Noam, 2026-12-07), its backup copy in the cloud or the password manager of Noam (decision 156, DEVELOPER_MANUAL.md); the lot explains how to choose it and where to write it down
- Subject 3, accuracy of the time (KI-032): 3 files exported for Cura, the time and the weight of each given by Noam after slicing in Cura, the calculation adjusted in one lot; target: mean deviation within ±20 % of Cura; "≈" stays (Q14, Q15 A); answers to lot 150 all A (decision 158): BIQU B1 and PLA, 3 models made by Claude, Balanced, the existing numbers first, a test keeps the measure, no manual check
- Subject 4, installation and updates: electron-builder, Windows installer with an assistant in three languages, for the current user without administrator rights, Start menu and Desktop shortcuts; .wyproj opened by a double-click; installer not signed (new Known Issue); built on the PC of Noam by npm run dist; downloads from the Releases of noam76tr/slicyweb-releases; update check at the start (at most once per 24 hours) and by Help > Check For Updates, a message with a Download button, nothing installed automatically; the data of the user kept at the uninstall; icon drawn by Claude; package.json 1.0.0-rc.1, then 1.0.0 (Q17 to Q25 A)
- Subject 5, Help menu: Documentation (short manual inside the application, without Internet, three languages, no images), Release Notes (new features of the installed version, three languages), About (name, version, copyright, licence, download link, no affiliation with a manufacturer or a slicer, open-source software and licences); licence all rights reserved, shown in the installer (Q26 to Q29 A)
- Subject 6, cleaning, performance and release: the targets of PERFORMANCE_SPEC.md measured by the end-to-end tests on the PC of Noam, only a missed target optimized; no data sent outside the PC except to GitHub (profiles, updates); README.md rewritten for a user; the empty placeholder files and src/renderer/Renderer.ts (KI-015) deleted, the exact list in the lot; the Known Issues of the HTTP API stay open; a one-page summary for a lawyer (KI-023), the public 1.0 waits for the decision of Noam (Q13, Q30 to Q32 A)
- Release of 1.0.0: the 6 subjects closed, no known critical bug; closure checks: install 1.0.0-rc and open it, then uninstall it; then Noam publishes 1.0.0 (Q33 A)
- Lot 144 (2026-12-07): inventory and the 34 questions; answers all A except Q9 B (decision 152)
- Lot 145 (2026-12-07): documentation of the phase (ADR-046, ADM-042, this section, ROADMAP.md 2.4.0); no code
- Lot 146 (2026-12-08, subject 1): every schema to zod 4 (4.6.x), behavior unchanged, ADR-025 amended, KI-026 resolved; next lot of the subject: fast-xml-parser, npm audit fix without --force, Electron (KI-036)
- Lot 147 (2026-12-08, subject 1): fast-xml-parser 5.12.1, npm audit fix without --force (npm audit: 0 vulnerabilities; KI-027, KI-028 and KI-036 resolved), Electron 45.6.1 (ADR-025 amended); no code changed; subject 1 closes with the results of Noam for this lot (no manual check: the end-to-end tests run on Windows)
- Lot 148 (2026-12-09, subject 2, the whole subject; decision 155: lot 147 validated, Electron 45.6.2 installed by npm): signature of every index.json (index.json.sig, Ed25519, checked with Web Crypto against the key of src/constants/ProfileSigningKey.ts (one key, decision 156); SYNC_004 without a valid signature), npm run profiles:keygen and npm run profiles:sign (private key encrypted with a password; the files to publish prepared in one folder), the mapping files of the slicers in templates/ of slicyweb-profiles (data/templates/index.json, tag v1.2.0, "format": 1 in each file, cache cache/templates/, read first by the export); DATA_SCHEMA.md 3.26.0, SECURITY_SPEC.md 2.5.0, SLICER_EXPORT_SPEC.md 2.5.0, DEVELOPER_MANUAL.md 1.0.0 (new), ADR-046 amended; KI-025 resolved; closure of the subject after Noam has made his keys, signed and published slicyweb-profiles v1.2.0 (1 check in LOT148.md)
- Lot 149 (2026-12-10, closure of subject 2, documents only): lot 148 v2 validated by Noam (main d80f3eb; 806 keys, 43 channels, 942 + 1, 103 e2e), his key made, slicyweb-profiles v1.2.0 published with the signatures and templates/; closure check passed (the 3 mapping files of v1.2.0 in the cache after Refresh Profiles); decision 157; 0.1.148 Completed; subject 2 Completed
- Lot 150 (2026-12-10, questions of subject 3, Q1 to Q7, with the 3 files for Cura): answers all A and the numbers of Cura (decision 158)
- Lot 151 (2026-12-10, subject 3, the whole subject): line width x 1.0 and speed factor 1.88 from the measure against Cura 5.13.0 (time -23 %, -4 %, +18 %, mean 15 %; weight +7 %, 0 %, +1 %, mean 3 %); tests/fixtures/ki032/ and CuraMeasure.test.ts; KI-032 resolved; DATA_SCHEMA.md 3.26.1, ADR-037 and ADR-046 amended; no manual check (Q7 A)
- Lot 152 (2026-12-10, closure of subject 3, documents only): lot 151 validated by Noam (main 314157d; 806 keys, 43 channels, 946 + 1, 103 e2e); decision 159; 0.1.151 Completed; subject 3 Completed
- Lot 153 (2026-12-10, questions of subject 4, Q1 to Q8): answers all A (decision 160): one SlicyWeb at a time, a bar at the top of the window, a check box in Preferences > General, no "Ignore this version", the GitHub API of slicyweb-releases, pre-releases never proposed, the installer in the language of Windows, slicyweb-releases created with 1.0
- Lot 154 (2026-12-10, subject 4, the whole subject): electron-builder 26.18 and npm run dist (NSIS installer for the current user, x64, release/), icon, .wyproj associated and opened in the window open (one SlicyWeb at a time), search for a new version (AppUpdateCheck, AppIPC, UpdateService, Update Bar, Help > Check For Updates, Preferences > General), package.json 1.0.0-rc.1; DATA_SCHEMA.md 3.27.0, API_SPEC.md 2.9.0 (46 channels), SECURITY_SPEC.md 2.6.0, GUI_SPEC.md 2.10.0, USER_SETTINGS_SPEC.md 2.7.0, TECH_STACK.md 2.2.0, DEVELOPER_MANUAL.md 1.1.0; KI-037 and KI-038 added; closure with 2 checks (TEST_PLAN.md 2.11.0); v4 (decision 162): the lock as in v1, the end-to-end tests kill the real main process of SlicyWeb (on Windows, Playwright starts it through cmd.exe); v5 (decision 163): the .wyproj command with the program in quotes (installer.nsh, check of the installer), the search in latest.json of slicyweb-releases (Q5 B), the error and the limit of the server with their own messages
- Lot 155 (2026-12-12, closure of subject 4): lot 154 v5 validated by Noam (818 keys, 46 channels, 982 + 1, 110 e2e, npm audit as expected, "Installer check passed"), both closure checks passed (decision 164); subject 4 Completed
- Lot 156 (2026-12-12, questions of subject 5, Q1 to Q14): answers all A (decision 165): a user licence in three languages next to LICENSE.md (code), the page of slicyweb-releases as the only contact, the manual in a window with its table of contents (Markdown per language, own small reader, 9 sections, F1), the notes of every version, the bar "SlicyWeb X is installed.", the list of the open-source components made at the build, About with the releases page, the versions and the licence
- Lot 157 (2026-12-12, subject 5, the whole subject): the user licence (assets/installer/license_en_US.txt, license_fr_FR.txt, license_he_IL.txt) on the licence page of the installer with a check box and in About; Help > Documentation (F1), Release Notes and About (src/gui/help/, HelpService, helpStore, HelpMarkdown); public/help/<language>/manual.md and release-notes.md; the bar "SlicyWeb X is installed." (last-version.json); app:info and app:open (48 channels); licenses/third-party.json written by npm run build; DATA_SCHEMA.md 3.28.0, API_SPEC.md 2.10.0, SECURITY_SPEC.md 2.7.0, GUI_SPEC.md 2.11.0, DEVELOPER_MANUAL.md 1.2.0, TEST_PLAN.md 2.12.0 (2 closure checks)
- Lot 158 (2026-12-12, closure of subject 5): lot 157 validated by Noam (839 keys, 48 channels, 1017 + 1, 115 e2e, "Installer check passed"), both closure checks passed (decision 166); subject 5 Completed. Kept for subject 6 (Noam): his detailed review of the user licence, a change in a small lot of its own before the release of 1.0; in the steps of the creation of slicyweb-releases, the tab Issues stays enabled (article 12 of the licence gives this page as the contact)
- Lot 159 (2026-12-12, questions of subject 6, Q1 to Q13): answers all A (decision 167): every target of PERFORMANCE_SPEC.md measured by npm run test:perf except the images per second and the warm start, the STL of 500 MB noted only; a network test; the empty folders and 30 other files never used deleted; README.md for a user; a summary for a lawyer in English and French, outside GitHub; the release in three steps (lot 160 with 1.0.0-rc.2 and 2 checks, a lot for the licence if needed, the lot of 1.0.0); slicyweb-releases with Issues, a template, the SHA-256 of the installer; the code repository stays public
- Lot 160 (2026-12-12, subject 6, the whole work): Electron 45.7.0; deleted: src/renderer/Renderer.ts (KI-015 resolved), 30 other files never used, 24 empty placeholder files and the 19 folders left empty; README.md rewritten; tests/perf/ (npm run test:perf) and tests/e2e/network.spec.ts; the spell checker of Chromium without language (it downloaded dictionaries from a Google server); package.json 1.0.0-rc.2; closure: the results of Noam, npm run test:perf and 2 checks (install rc.2 over rc.1 and open it, uninstall it)
- Lot 161 (2026-12-14, closure of subject 6): lot 160 validated by Noam (839 keys, 48 channels, 1017 + 1, 116 e2e, npm audit 12 and 0 with --omit=dev, "Installer check passed"), npm run test:perf every target met, both closure checks passed (decision 168); subject 6 Completed; src/renderer/SelectionRenderer.ts deleted (in the list of Q6, forgotten in lot 160; 31 files besides Renderer.ts, not 30)
- Lot 162 (2026-12-15, release of 1.0.0, decision 169): package.json 1.0.0; the month in the release notes; a test: the version of package.json is the newest section of the notes; the files of slicyweb-releases (README.md, licence/, the template Bug report), the English notes of v1.0.0 and latest.json, with the steps of publication; closure of Phase 16: 2 checks after the publication
- Lot 163 (2026-12-15, closure of Phase 16, documents only): lot 162 validated by Noam (839 keys, 48 channels, 1018 + 1, 116 e2e, "Installer check passed"); slicyweb-releases created, release v1.0.0 published, latest.json written last; check 1 (installer of the release, About 1.0.0) and check 2 ("SlicyWeb 1.0.0 is the latest version.") passed (decision 170); Phase 16 Completed

Open issues after the closure of Phase 16: KI-023 (legal review, before the reading of the profiles of a slicer), KI-037 (unsigned installer), KI-038 (build tools of electron-builder); KI-007, KI-030, KI-031, KI-033 and KI-034 (HTTP APIs of API_SPEC.md, none in the application). Phase 16 is the last phase of this plan: the next work is chosen by Noam.

## Objectives

Turn SlicyWeb into a version 1.0 that another person than Noam can install, update and use without help.

Reference: ADR-046, ROADMAP.md 2.4.0 (Phase 14, Production Release), PERFORMANCE_SPEC.md, SECURITY_SPEC.md

## Create (planned)

The files of each subject are named in its lot (FILE_STRUCTURE.md and DIRECTORY_PURPOSES.md updated then). Already decided:

```text
electron-builder.json (FILE_STRUCTURE.md, subject 4; done in lot 154)
npm run profiles:keygen, npm run profiles:sign (subject 2)
npm run dist (subject 4; done in lot 154)
index.json.sig in each folder of slicyweb-profiles; templates/ in slicyweb-profiles (subject 2)
noam76tr/slicyweb-releases (public repository, created by Noam with 1.0, subject 6; decision 160 Q8 A)
```

## Validation

No known critical bug.

The profiles and the mapping files downloaded are accepted only with a valid signature.

The estimated time and weight are within ±20 % of Cura on average (KI-032; lot 151: 15 % on the time, 3 % on the weight).

SlicyWeb 1.0.0-rc installs, opens and uninstalls on the PC of Noam (Windows 11); a .wyproj file opens with a double-click. SlicyWeb 1.0.0, downloaded from its release, installs and finds itself the latest version (lot 163).

The Help menu opens the manual, the release notes and the About window in the three languages.

The targets of PERFORMANCE_SPEC.md are met on the PC of Noam.

---

# PHASE 17

# AFTER 1.0

Status: Completed (2026-12-17, lot 168, decision 174: SlicyWeb 1.0.1 and the profiles v1.3.0 published, both closure checks passed; lots 165 to 167; questions lot 164, all A except Q9 B, decision 171; new key and SlicyWeb 1.0.1, decision 173)

Subjects, in this order (ADR-047):

- Subject 1, extruder type of the 24 printers marked unknown: pages of the manufacturers only (decision 47), the type named for the model or its series; lot 165: 12 direct_drive, 12 unknown; published by Noam in slicyweb-profiles (tag v1.3.0); one closure check
- Subject 2, KI-038: wait for electron-builder 27 stable, no overrides; documents only (lot 165), no check
- Subject 3, KI-037: no signature now, a new research in June 2027; the Microsoft Store as an idea for a future phase; documents only (lot 165)

Outside the phase: KI-023 (legal review) and the web version (KI-024).

Lots:

- Lot 164 (2026-12-15): questions Q1 to Q12 (docs/lots/LOT164-QUESTIONS.md), with the research on the signature of code; decision 171
- Lot 165 (2026-12-16): subject 1 (data/printers, SOURCES.md, index.json v1.3.0), ADR-047 and the documents of subjects 2 and 3
- Lot 166 (2026-12-16): only the last search for updates started keeps the page of Download; end-to-end tests without the search at start (decision 172)
- Lot 167 (2026-12-16): new key of the signature of the profiles (the password of the first key was lost) and SlicyWeb 1.0.1, which knows only the new key; all the lists of slicyweb-profiles signed again, printers v1.3.0 (decision 173, ADR-047 amendment); two closure checks, the one of subject 1 included
- Lot 168 (2026-12-17): closure of Phase 17 with the publication and the 2 checks of Noam (decision 174); the signature of the filaments made with the new key added to the code repository

## Validation

After Refresh Profiles, the recommendation for the 12 printers corrected no longer shows EXTRUDER_UNKNOWN; their sources are quoted in data/printers/SOURCES.md.

---

# PHASE 18

# ONLINE VERSION

Status: Completed (2026-12-21, lot 178, decision 184: SlicyWeb 1.1.0 published, Windows and the site https://slicyweb.pages.dev/ on Cloudflare Pages, both closure checks of subject 4 passed; lot 177 with v2 and v3: subject 4; lot 176: subjects 1 to 3 Completed, decisions 178 to 182; subject 4: questions lot 175, all A except Q35 B, decision 183; questions lot 169, all A except Q3 and Q4, decision 175; lot 170: Q3, Q4 and Q33, decision 176)

A site that runs SlicyWeb in the browser, beside the Windows version, with the same code (ADR-048). Nothing is sent to a server.

Subjects, in this order (Q31 A), with their manual checks (Q32 A):

- Subject 1, foundations (Completed, lot 171 and v2): web bridge answering the same invoke channels, platform layer (file system in memory, kept in IndexedDB), shipped profiles and Refresh Profiles, npm run build:web and dev:web, Content Security Policy of the site, pages "needs a computer", "browser not supported", "already open in another tab" (one tab, Use here); no manual check
- Subject 2, files (Completed, lots 172 to 173): open and save projects (File System Access API on Chrome and Edge, download elsewhere), recent projects on Chrome and Edge, automatic save and recovery in the browser, export to the slicers as downloads, profile files; 2 checks at the closure
- Subject 3, what is proper to the site (Completed, lots 174 to 176): license amended and accepted at the first visit, About with the browser, help, Privacy section, notices of Firefox and Safari, message when a part of the site is missing after a publication; 1 check
- Subject 4, publication (Completed, lots 177 to 178): host and address chosen by Noam (decision 176), headers of the host, smoke tests on Firefox and WebKit, SlicyWeb 1.1.0 for Windows and the site; 2 checks. Answers (lot 175, decision 183): Cloudflare Pages, upload of dist/web by hand at each version (Q34 A); the free address of Cloudflare Pages for now, a domain may be bought later (Q35 B); a _headers file (Q36 A); the host named in the Privacy section only, the licence stays at version 2 (Q37 A); smoke tests in Firefox and WebKit, npm run test:e2e:web:smoke (Q38 A); the address of the site in About of Windows, the manual, the README of slicyweb-releases and the notes of 1.1.0 (Q39 A); one release lot: release v1.1.0, then the site, then latest.json (Q40 A); 2 checks at the closure (Q41 A)

electron-builder 27 is checked again at the start of each phase (KI-038): not stable on 2026-12-17 (latest 26.18.x), nor on 2026-12-21 (latest 26.18.0, next 27.0.0-alpha.18).

Lots:

- Lot 169 (2026-12-17): analysis of what depends on Electron and questions Q1 to Q32 (docs/lots/LOT169-ANALYSE.md, LOT169-QUESTIONS.md); decision 175
- Lot 170 (2026-12-18): host, address and private code repository asked again (Q3, Q4, Q33, docs/lots/LOT170-QUESTIONS.md); decision 176
- Lot 171 (2026-12-19): subject 1, foundations; ADR-048
- Lot 171 v2 (2026-12-19, decision 177): Refresh Profiles reads only the index files when the profiles are up to date, 6 files at a time; Zod without generated code (Content Security Policy); validated by Noam on 2026-12-20
- Lot 172 v2 (2026-12-20, decision 179): WebMain.test.ts made to run under Windows (the test only); both checks of subject 2 passed (check 2 in Chrome)
- Lot 173 (2026-12-20, decision 180): closure of subject 2, documents only; subject 2 Completed
- Lot 172 (2026-12-20, decision 178): subject 2, files (src/web/WebFiles.ts; the handlers of projects, export and profile files of Windows registered in the site; WebProjectIPC.ts removed, as announced in lot 171); 2 checks at the closure
- Lot 174 (2026-12-20, decision 181): subject 3, the whole subject (licence text version 2 for Windows and the site, accepted at the first visit; About with the browser; no search for new versions on the site and "Reload the page"; notice of Firefox and Safari at the first save; manual sections SlicyWeb online and Privacy); ADR-048 amended; 1 check at the closure
- Lot 175 (2026-12-20): questions of subject 4, Q34 to Q41 (docs/lots/LOT175-QUESTIONS.md); decision 183
- Lot 176 (2026-12-20, decision 182): closure of subject 3, documents only; subject 3 Completed
- Lot 177 (2026-12-20, decision 183): subject 4, the whole subject: _headers, Cloudflare in the Privacy section, smoke set in Firefox and WebKit, the address of the site in About of Windows, SlicyWeb 1.1.0 (package.json, notes, files of slicyweb-releases, latest.json); 2 checks at the closure, after the publication
- Lot 177 v2 (2026-12-20): the pages of a browser not supported and of a phone show "Missing: ..." (what the check found missing); the smoke tests give that line when they fail
- Lot 177 v3 (2026-12-21): the browser is asked to keep the data after "I accept", never awaited (Firefox waited for the answer of the user before the licence); WebKit of Playwright for Windows (no Ed25519, not Safari) runs only the test tagged @webkit
- Lot 178 (2026-12-21, decision 184): closure of subject 4 and of Phase 18, documents only; subject 4 and Phase 18 Completed

## Validation (subject 1)

npm run test:e2e:web passes in Chromium: the site opens SlicyWeb with the shipped printers, imports an STL file, keeps the language after a new load, refreshes the profiles (signatures checked by the browser), shows one SlicyWeb per browser and the pages of a browser not supported and of a phone.

## Validation (subject 2)

npm run test:e2e:web passes in Chromium (files.spec.ts): Save As and Save download or write the file chosen, Open reads it, Recent Projects only with File System Access, export downloaded, the copy of the automatic save offered in the next tab, the question of the browser before a modified tab is closed. The two checks of TEST_PLAN.md (Online Version Tests, subject 2): a project saved by Edge opened by Windows; Firefox downloads and opens a project.

## Validation (subject 3)

npm run test:e2e:web passes in Chromium: the licence at the first visit only (I refuse, Read the licence again, I accept), About with the browser and without Electron, no Check For Updates, "Reload the page" when a part is missing, the notice of the first save without File System Access. The check of TEST_PLAN.md (Online Version Tests, subject 3): the licence and About in Edge.

## Validation (subject 4)

npm run test:e2e:web (19 tests, with _headers, the smoke set and, lot 177 v3, the storage question never answered or refused) and npm run test:e2e:web:smoke (3 tests: the smoke set in Firefox, the @webkit test in WebKit) pass; SlicyWeb 1.1.0 published (release v1.1.0, site on Cloudflare Pages, latest.json). The two checks of TEST_PLAN.md (Online Version Tests, subject 4): the published site in Edge; 1.0.1 updated to 1.1.0, About opens the site. Then Phase 18 Completed: done (lot 178, decision 184).

---

# PHASE 19

# TARGETED SUPPORTS, EXPERT SETTINGS, ZERO SETTING IN THE SLICER

Status: Completed (2026-12-27, lot 187, decision 196: SlicyWeb 1.2.0 published for Windows and the site, with the printer profiles v1.4.0, both checks of the release passed; opened by Noam on 2026-12-21; subject 1 at lot 179; analysis and questions of the other subjects at lot 180, answers = decision 187, ADR-049; subject 2 at lot 181, Completed (decision 188); subject 3 at lot 182, Completed (decision 189); subject 4 at lot 183, Completed (decision 192); subject 5 at lot 184, Completed (decision 193); SlicyWeb 1.2.0 at lot 185, with the printer profiles v1.4.0 at lot 186, Completed (decision 196))

Goal (Noam, 2026-12-21): from an STL or 3MF file imported (no design of objects), give the slicer everything it needs so that each part comes out as precise and smooth as possible. SlicyWeb makes no G-code; in the slicer, only slicing is left, without any setting.

Subjects (order and contents asked at lot 180, Q2):

- Subject 1, one line File > Import… (Completed, lot 179; tests of Noam on 2026-12-22, decision 187): Import STL and Import 3MF replaced by Import… (Ctrl+I, decision 186), the STL and 3MF files together, as the Import button of the toolbar; in Windows and in the site
- Subject 2, zero setting in the slicer (Completed, lot 181; tests and 2 checks of Noam on 2026-12-22, decision 188; Q21 to Q23 A, SLICER_EXPORT_SPEC.md 2.6.0): OrcaSlicer and Bambu Studio without process profile (one filament file to import, the process of the slicer named in the report, the vase mode of a plate of vases in the 3MF); Cura with one stable profile per printer, filament and layer height, imported once (the report says when to import it again, settings.json export.curaProfiles); PrusaSlicer without values to copy (its printer and filament profiles, named in the report); the filters "STL only" and "3MF only" removed (Q28 A)
- Subject 3, targeted supports (Completed, lot 182; tests and 2 checks of Noam on 2026-12-22, decision 189; Q6 to Q10, Q24 to Q26; SUPPORT_GENERATION_SPEC.md 1.2.0, SLICER_EXPORT_SPEC.md 2.7.0): the zones of support computed by SlicyWeb (more than 60 degrees, not on the plate, zones under 4 mm2 and bridges under 10 mm left out), the islands always supported whatever their size (precision of Noam, decision 187; a test with a model with a small island), enforcers only in OrcaSlicer, Bambu Studio and PrusaSlicer, blockers in Cura, type per part, supports on the plate only when no zone is above the part, the preview in green and the correction by a click; WYPROJ 3.1.0 (fields added, Q4 A)
- Subject 4, expert settings (Completed, lot 183 v3; tests and 2 checks of Noam on 2026-12-25, decision 192; Q14 to Q20; SLICER_EXPORT_SPEC.md 2.8.0): seam, variable layer height, ironing, stronger walls in the fragile zones, small parts, precise outer wall, computed at the export for each object; with the request of Noam on the export window (decision 189): the note "Your settings are not changed" checked in the code of each slicer, where to save them, the steps in a box with the name of the slicer
- Subject 5, orientation (Completed, lot 184; tests and 2 checks of Noam on 2026-12-25, decision 193; Q11 to Q13; AI_ENGINE_SPEC.md 1.3.0, GUI_SPEC.md 2.19.0): a surface score Q, vertical round holes of a mechanical part; with the request of Noam (decision 191): the plate becomes transparent when the camera looks at the part from below (as OrcaSlicer and Cura), in Windows and in the site
- Then SlicyWeb 1.2.0 for Windows and the site (Completed, lots 185 and 186, published on 2026-12-27, decision 196; Q3 A; lot 185: the version, the release notes, the steps of the publication; lot 186: the printer profiles v1.4.0, decisions 194 and 195). At the closure of each subject: 2 checks at most, with OrcaSlicer and Cura, of 2 short steps each (Q27 A)

electron-builder 27 checked again at the start of the phase (KI-038): not stable on 2026-12-21 (latest 26.18.0, next 27.0.0-alpha.18).

Lots:

- Lot 179 (2026-12-21, decisions 185 and 186): subject 1
- Lot 180 (2026-12-21): analysis and questions Q1 to Q28; answers of Noam = decision 187 (2026-12-22), all A, with the islands on Q6
- Lot 181 (2026-12-22, decision 187): subject 2, with ADR-049, ROADMAP.md 2.7.0 and this plan 2.25.0 (Q1 A); validated by Noam (decision 188)
- Lot 182 (2026-12-22, decision 188): subject 3, with the closure of subject 2 (decision 185); validated by Noam (decision 189)
- Lot 183 (2026-12-22, decision 189): subject 4 and the export window, with the closure of subject 3 (decision 185); v2 (decision 190): never variable layers with organic supports; v3 (decision 191): no code, the check of Cura written again; validated by Noam (decision 192)
- Lot 184 (2026-12-25, decision 192): subject 5, with the closure of subject 4 (decision 185); validated by Noam (decision 193)
- Lot 185 (2026-12-25, decision 193): closure of subject 5 and SlicyWeb 1.2.0 (package.json, release notes in three languages, latest.json, notes of the release); electron-builder 27 still not stable (KI-038: latest 26.18.0, next 27.0.0-alpha.18), npm audit --omit=dev 0
- Lot 186 (2026-12-26, decisions 194 and 195): printer profiles v1.4.0 (17 printers, the speed rule of SOURCES.md), in the same delivery as lot 185
- Lot 187 (2026-12-27, decision 196): closure of Phase 19, documents and one end-to-end test (viewport.spec.ts: the menu View named exactly, the View menu closed before it opens again); Phase 19 Completed

## Validation (subject 1)

npm run test:e2e passes (Ctrl+I and File > Import…: STL and 3MF together); npm run test:e2e:web passes in Chromium and npm run test:e2e:web:smoke in Firefox and Edge (Ctrl+I taken by the page, the dialog of SlicyWeb opened). No manual check.

## Validation (subject 2)

npm test passes (no process profile, the plate of vases, the stable profile of Cura and its fingerprint, the record of the profiles in settings.json, PrusaSlicer without values to copy); npm run test:e2e passes (the reports of OrcaSlicer, Cura with a second export "unchanged", PrusaSlicer); npm run test:e2e:web passes (the downloads of an export to OrcaSlicer). At the closure of the subject, 2 checks (Q27 A): OrcaSlicer, one file imported, the project opened and sliced without changing any setting; Cura, the profile imported, the 3MF opened and sliced without changing any setting.
Result (Noam, 2026-12-22, decision 188): passed (TEST_PLAN.md 2.22.0).

## Validation (subject 3)

npm test passes (the zones of support with a small island, the corrections of the user, the paint of the Bambu and Prusa Families, the blockers of Cura, WYPROJ 3.1.0); npm run test:e2e passes (Support Display, a click on a zone with Ctrl+Z, the export to OrcaSlicer painted). At the closure of the subject, 2 checks (Q27 A): OrcaSlicer, the supports generated only on the green zones, the small island included; Cura, the blockers seen and no support under the zones left without one.
Result (Noam, 2026-12-22, decision 189): passed (TEST_PLAN.md 2.23.0).

## Validation (subject 4)

npm test passes (the expert plan of each object: seam and scarf by category, ironing, variable layers, narrow stem and thin wall, small part, vase mode; the keys of the four slicers, the layer heights and height ranges files, the adaptive layers of Cura in their own profile, the codes of the report); npm run test:e2e passes (the note on the settings of the user with its menu, the box of the steps, the expert settings of the cube). At the closure of the subject, 2 checks: OrcaSlicer, the variable layer heights, the height range of the stem and the ironing of the top of the test model; Cura, the adaptive profile and the settings of the object.
Result (Noam, 2026-12-25, decision 192): passed (TEST_PLAN.md 2.24.0).

## Validation (subject 5)

npm test passes (the surface score Q, the round holes of a mechanical part, the 13 orientations of Phase 11 unchanged, the plate seen from below); npm run test:e2e and npm run test:e2e:web pass (View > Bottom: the plate transparent, in Windows and in the site). At the closure of the subject, 2 checks: SlicyWeb, the plate seen from below; OrcaSlicer, the test model optimized with its holes vertical.
Result (Noam, 2026-12-25, decision 193): passed (TEST_PLAN.md 2.25.0).

## Validation (SlicyWeb 1.2.0)

The same tests as lot 184 with the version 1.2.0; npm run dist gives SlicyWeb-Setup-1.2.0.exe; release v1.2.0 in slicyweb-releases, a new deployment of the project slicyweb on Cloudflare Pages, then latest.json. 2 checks (TEST_PLAN.md 2.25.0): the published site shows 1.2.0 in Edge; SlicyWeb 1.1.0 for Windows finds 1.2.0 and installs it. Then Phase 19 Completed: done (lot 187, decision 196; Noam, 2026-12-27: all the tests passed, the publication checked on GitHub by his reviewer, both checks passed, the profiles v1.4.0 in 1.2.0).

---

# PHASE 20

# MULTI-MATERIAL AND MULTI-COLOR

Status: In Progress (opened by Noam on 2026-12-27, decision 198; answers to the questions of lot 188: decision 199, 2026-12-28)

Goal (Noam, 2026-12-27): from an imported STL or 3MF (no design of objects, no G-code), a filament for each object and each part, the painted colors of a 3MF, the multi-material settings (purge tower, purge volumes, compatibilities, material of the support interface, order of the filaments), exported to OrcaSlicer, Bambu Studio, PrusaSlicer and Cura, checked in the code of each slicer, no value of a slicer copied (decision 47). ADR-050.

Subjects (Q1 A):

- Subject 1, data (Completed, lot 189; tests of Noam on 2026-12-28, profiles v1.5.0 signed and published, decision 201; Q3 to Q15 A; DATA_SCHEMA.md 3.32.0): the number of filaments of the printers in a folder of its own of slicyweb-profiles (filament-systems/), proved accepted by SlicyWeb 1.2.0; the line Filaments of the Printer section; the printer profiles v1.5.0 (Bambu Lab H2D, H2S, P2S, Creality Ender-3 V4, Anycubic Kobra 4, Elegoo Centauri Carbon 2, OrangeStorm Giga, Prusa XL+ 5-Toolhead)
- Subject 2, a filament per object and per part, with the export (Completed, lot 190; tests and both checks of Noam on 2026-12-30, profiles v1.5.1 published, decision 202; Q16 to Q21, Q27, Q35 to Q37 A; DATA_SCHEMA.md 3.33.0, WYPROJ 3.2.0, SLICER_EXPORT_SPEC.md 2.9.0): the filaments of the project (Printer tab), the filament of each object and each part (Object tab, right click), the parts of a 3MF kept, the colors in the 3D view, the export to OrcaSlicer, Bambu Studio, PrusaSlicer and Cura (2 heads or more), in Windows and in the site; the names of the printers of the profiles v1.5.0 in the slicers (profiles v1.5.1)
- Subject 3, the painted colors of a 3MF (In Progress, lot 191; Q19 A, Q22 A to Q25 A, Q36 A; DATA_SCHEMA.md 3.34.0, still WYPROJ 3.2.0, SLICER_EXPORT_SPEC.md 2.10.0): the paint of OrcaSlicer, Bambu Studio and PrusaSlicer and the colors of the 3MF standard read, kept in the object, drawn by their main color, exported as they are (not to Cura, EXP_021); with the export steps of decision 202 (the project opened before the profile of each slot) and the 3D Effect plate of Bambu Studio (profiles v1.5.2)
- Subject 4, the multi-material settings (Planned)
- Subject 5, the infill adapted to the part (Planned; added by Noam on 2026-12-28, decision 200; questions in LOT190-QUESTIONS.md, answered by decision 202: all A except Q6, one more top layer in the four slicers on the objects with a large flat top surface, no gradual infill and no modifier; Q8 B kept as an idea for later)
- Subject 6, SlicyWeb 1.3.0 for Windows and the site (Planned)

electron-builder 27 checked again at the start of the phase (KI-038): not stable on 2026-12-27 (next 27.0.0-alpha.18).

Lots:

- Lot 188 (2026-12-27, decision 198): analysis and questions Q1 to Q38, with the closure documents of Phase 19; answers of Noam = decision 199 (2026-12-28), all A, with a precision on Q4
- Lot 189 (2026-12-28, decision 199): subject 1, with ADR-050, ROADMAP.md 2.8.0 and this plan 2.31.0 (Q2 A), and the printer profiles v1.5.0 in the same delivery (Q15 A); validated by Noam (decision 201)
- Lot 190 (2026-12-28, decision 201): subject 2, with the closure of subject 1 (decision 185), the profiles v1.5.1 (mapping of the slicers) and the 13 questions of subject 5 (decision 200); validated by Noam (decision 202)
- Lot 191 (2026-12-30, decision 202): subject 3, with the closure of subject 2 (decision 185), the export steps and the profiles v1.5.2 asked by Noam
- Lot 192 (2026-12-31, decision 203): the export step on the colors of the slicer before the profiles are chosen, and profiles:sign lists the folders it writes; lot 191 applied, profiles v1.5.2 published

## Validation (subject 1)

npm test passes (OldVersionUpdate.test.ts: the profiles v1.5.0 accepted by the four lists of SlicyWeb 1.2.0, filament-systems/ never read by them; FilamentSystems.test.ts); npm run test:e2e passes (printer.spec.ts: 87 printers, the line Filaments). The profiles v1.5.0 signed by Noam (npm run profiles:sign, five index.json) and published in slicyweb-profiles (release v1.5.0). 2 checks at most at the closure of the subject. Done: lot 189 tests of Noam (900 keys, 48 channels, 1229 passed and 1 skipped under Windows), profiles v1.5.0 published (release v1.5.0) and received by SlicyWeb 1.2.0 (Refresh Profiles); no check needed (decision 201).

## Validation (subject 2)

npm test passes (FilamentSlotExport.test.ts: the four slicers, EXP_019, EXP_020, a sunk object with parts; ThreeMFParts.test.ts; FilamentSlotService.test.ts; WYPROJ 3.2.0 and 3.1.0); npm run test:e2e passes (filaments.spec.ts: the slots, the right click with Ctrl+Z, the 3MF parts, the export to Cura and OrcaSlicer); npm run test:e2e:web passes (two filaments on the site). The profiles v1.5.1 signed and published. At the closure of the subject, 2 checks: OrcaSlicer, the two filament files and the 3MF, each cube on its filament; Cura on an UltiMaker S5, each cube on its extruder.

Result (Noam, 2026-12-30, decision 202): passed (TEST_PLAN.md 2.28.0).

## Validation (subject 3)

npm test passes (PaintCodec.test.ts; ThreeMFPaint.test.ts: the paint of the three slicers, the colors of the 3MF standard, the filaments of the file, a mirrored object, a sunk object, EXP_021, the request refused; ProjectFile.test.ts: the paint saved and refused; FilamentSlotService.test.ts: a slot removed); npm run test:e2e passes (paint.spec.ts: a painted 3MF, its slots, its painted triangles drawn, the export to OrcaSlicer with the steps of decision 202). The profiles v1.5.2 signed and published. At the closure of the subject, 1 check (Cura receives no paint, nothing to see there): OrcaSlicer, the painted cube of the test file in its colors, each line of the Filament list on its SlicyWeb profile after the project is opened, sliced without the message of the plate.

---

# Implementation Plan Change Rules

Before modifying this plan:

1. Identify impacted phases

2. Identify impacted documentation

3. Identify impacted domains

4. Verify dependencies

5. Perform impact analysis

6. Update ROADMAP.md if required

7. Update CHANGELOG.md

8. Validate consistency

9. Validate governance requirements

---

# IMPLEMENTATION ORDER GUARANTEE

Phases must be implemented sequentially.

A phase may only begin when:

- Development Complete
- Validation Complete
- Tests Passing
- Previous Phase Stable

---

# DEVELOPMENT RULE


Before starting a phase:


```text

Previous Phase Must Be Stable

```

---

# FORBIDDEN

Do NOT:

```text

Jump Directly To AI

Jump Directly To G-Code

Skip Validation

Skip Testing

```

---

# Implementation Governance Validation

Before approving implementation plan changes:

Verify:

- Ownership respected

- Dependencies validated

- Documentation updated

- Impact analysis completed

- Roadmap consistency maintained

- Governance requirements satisfied

Reference:

CHANGE_VERIFICATION_CHECKLIST.md

---

# GOLDEN RULE


Build the foundation first.

Build intelligence second.

Build automation last.

---

# End Of Document
