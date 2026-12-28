# SlicyWeb SMART SLICER

# ARCHITECTURE DECISION MATRIX

Version: 2.27.0

Status: Approved

Priority: Mandatory

---

# Purpose

This document records the major architecture decisions of the project.

Objectives:

- Document architecture decisions
- Preserve architectural consistency
- Explain architectural choices
- Support governance reviews
- Support impact analysis
- Reduce architectural drift
- Improve long-term maintainability

This document is the authoritative reference for architecture-level decisions.

---

# Architecture Governance

Architecture decisions must comply with:

DOMAIN_BOUNDARIES.md

DOMAINS_DEPENDENCY_MATRIX.md

FILE_OWNERSHIP_MATRIX.md

PROJECT_IMPACT_MATRIX.md

CHANGE_CLASSIFICATION_RULES.md

CHANGE_VERIFICATION_CHECKLIST.md

DOCUMENT_UPDATE_MATRIX.md

CROSS_DOCUMENT_DEPENDENCIES.md

Purpose:

- Architecture Protection
- Dependency Governance
- Ownership Validation
- Impact Analysis
- Change Control
- Documentation Consistency

---

# Decision Lifecycle

All architecture decisions shall follow the lifecycle below:

Proposed

↓

Review

↓

Approved

↓

Implemented

↓

Maintained

Possible Status Values:

- Proposed
- Under Review
- Approved
- Deprecated
- Rejected
- Superseded

---

# Decision Classification

Critical

Impacts:

- Core Architecture
- Multiple Domains
- Project Direction

Requires:

- Impact Analysis
- Governance Validation

---

High

Impacts:

- APIs
- Services
- Data Models

Requires:

- Dependency Review

---

Medium

Impacts:

- Internal Components
- Technical Design

Requires:

- Technical Review

---

Low

Impacts:

- Internal Improvements

Requires:

- Standard Validation

---

# Architecture Decision Matrix

| ID | Title | Category | Priority | Status |
|----|---------|----------|----------|---------|
| ADM-001 | Documentation First Development | Architecture | Critical | Approved |
| ADM-002 | Local First Strategy | Architecture | Critical | Approved |
| ADM-003 | Modular Architecture | Architecture | Critical | Approved |
| ADM-004 | Domain Driven Organization | Architecture | Critical | Approved |
| ADM-005 | Electron Desktop Platform | Platform | High | Approved |
| ADM-006 | React + TypeScript Frontend | Frontend | High | Approved |
| ADM-007 | Tailwind CSS + shadcn/ui | UI | Medium | Approved |
| ADM-008 | Zustand State Management | Frontend | Medium | Approved |
| ADM-009 | Three.js Rendering Engine | Rendering | High | Approved |
| ADM-010 | Zod Validation Layer | Validation | High | Approved |
| ADM-011 | Schema Driven Development | Data | Critical | Approved |
| ADM-012 | Local JSON Storage | Storage | High | Approved |
| ADM-013 | Versioned Project Files | Persistence | High | Approved |
| ADM-014 | API Contract Architecture | API | High | Approved |
| ADM-015 | IPC Communication Layer | Electron | High | Approved |
| ADM-016 | Rule Based Analysis Engine | Analysis | Critical | Approved |
| ADM-017 | Classification Before Recommendation | Analysis | High | Approved |
| ADM-018 | Deterministic Recommendation Engine | AI | Critical | Approved |
| ADM-019 | Cache First Synchronization | Synchronization | High | Approved |
| ADM-020 | Governance Controlled Evolution | Governance | Critical | Approved |
| ADM-021 | Object Scoped Analysis And Recommendations | Data | High | Approved |
| ADM-022 | Build Tooling And Library Versions | Tooling | Medium | Approved |
| ADM-023 | WYPROJ Format Version 3.0.0 | Persistence | High | Approved |
| ADM-024 | Viewport Coordinate System And Viewport Domain Direction | Viewport | High | Approved |
| ADM-025 | Model Import In The Renderer With A Web Worker | Import | High | Approved |
| ADM-026 | 3MF Import With fflate And fast-xml-parser In The Web Worker | Import | High | Approved |
| ADM-027 | Object Transform Meaning (Rotation Unit, Order, Pivot, Scale) | Scene | High | Approved |
| ADM-028 | Printer Profile Sources, Licences and Profile Repository | Printer Database | High | Approved |
| ADM-029 | Material and Filament Profile Sources | Material Database | High | Approved |
| ADM-030 | Model Analysis Definitions and Methods | Analysis | High | Approved |
| ADM-031 | Classification and Recommendation Rules | Recommendation | High | Approved |
| ADM-032 | Orientation Optimization | Optimization | High | Approved |
| ADM-033 | Cost Estimation | Cost Estimation | Medium | Approved |
| ADM-034 | Project Persistence | Project Management | High | Approved |
| ADM-035 | Preferences Window | GUI, Storage | Medium | Approved |
| ADM-036 | Target Slicer Export | Slicer Export | High | Approved |
| ADM-037 | Print Settings Of The User And Optimization Of Time And Material | Recommendation, Optimization | High | Approved |
| ADM-038 | Preset Library | Presets, Storage, Recommendation | Medium | Approved |
| ADM-039 | Import And Export Of Profiles | Storage, Printers, Filaments, Presets, IPC | Medium | Approved |
| ADM-040 | Plates Of A 3MF File Of Bambu Studio Or OrcaSlicer | Import, Scene, Services | Medium | Approved |
| ADM-041 | Sunk Objects | Scene, Services, Analysis, Viewport, Slicer Export | Medium | Approved |
| ADM-042 | Production Release (Version 1.0 For Windows) | Synchronization, Security, Packaging, GUI | High | Approved |
| ADM-043 | Online Version (A Site Beside The Windows Version) | IPC, Storage, Security, Packaging | High | Approved |

---

# Decision Details

---

ADM-001

Title:

Documentation First Development

Decision:

Documentation must exist before implementation.

Rationale:

Architecture and requirements must be defined before development.

Benefits:

- Reduced ambiguity
- Improved consistency
- Better planning

---

ADM-002

Title:

Local First Strategy

Decision:

The application shall remain fully functional without internet access.

Rationale:

Offline operation is a core project requirement.

Benefits:

- Reliability
- Privacy
- Independence from cloud services

---

ADM-003

Title:

Modular Architecture

Decision:

All major features shall be implemented as isolated modules.

Rationale:

Reduce coupling and improve maintainability.

Benefits:

- Scalability
- Testability
- Easier maintenance

---

ADM-004

Title:

Domain Driven Organization

Decision:

The system shall be organized around business domains.

Rationale:

Clear ownership boundaries and dependency control.

Benefits:

- Better governance
- Simplified evolution
- Reduced cross-domain impact

---

ADM-005

Title:

Electron Desktop Platform

Decision:

Electron is the official application platform.

Rationale:

Cross-platform desktop deployment.

Benefits:

- Windows support
- Linux support
- macOS support

---

ADM-006

Title:

React + TypeScript Frontend

Decision:

Frontend development shall use React and TypeScript.

Rationale:

Type safety and maintainability.

Benefits:

- Strong typing
- Component reusability
- Improved reliability

---

ADM-007

Title:

Tailwind CSS + shadcn/ui

Decision:

UI development shall use Tailwind CSS and shadcn/ui.

Rationale:

Consistent design system.

Benefits:

- Faster UI development
- Consistent user experience

---

ADM-008

Title:

Zustand State Management

Decision:

Application state shall be managed with Zustand.

Rationale:

Simple architecture with low complexity.

Benefits:

- Reduced boilerplate
- Easier maintenance

---

ADM-009

Title:

Three.js Rendering Engine

Decision:

Three.js is the official 3D rendering engine.

Rationale:

Mature ecosystem and strong visualization capabilities.

Benefits:

- Performance
- Extensibility
- Industry adoption

---

ADM-010

Title:

Zod Validation Layer

Decision:

Runtime validation shall be implemented using Zod schemas.

Rationale:

Prevent invalid application state.

Benefits:

- Runtime safety
- Consistent validation

---

ADM-011

Title:

Schema Driven Development

Decision:

Data structures originate from official schemas.

Rationale:

Ensure consistency across the system.

Benefits:

- Reduced duplication
- Easier validation

---

ADM-012

Title:

Local JSON Storage

Decision:

Profiles and local configuration use JSON storage.

Rationale:

Portable and easy to maintain.

Benefits:

- Human readable
- Easy backup
- Easy migration

---

ADM-013

Title:

All project files must contain version information.

Decision:

All WYPROJ project files must contain format and version information.

Rationale:

Support future migrations.

Benefits:

- Backward compatibility
- Compatibility tracking

---

ADM-014

Title:

API Contract Architecture

Decision:

All APIs must be defined by documented contracts.

Rationale:

Stable communication interfaces.

Benefits:

- Predictability
- Compatibility
- Testing support

---

ADM-015

Title:

IPC Communication Layer

Decision:

Electron processes communicate through documented IPC contracts.

Rationale:

Separation and security.

Benefits:

- Isolation
- Maintainability

---

ADM-016

Title:

Rule Based Analysis Engine

Decision:

Model analysis shall use deterministic engineering rules.

Rationale:

Consistent and repeatable analysis.

Benefits:

- Transparency
- Reliability

---

ADM-017

Title:

Classification Before Recommendation

Decision:

Object classification shall occur before recommendation generation.

Rationale:

Classification influences recommendation logic.

Benefits:

- Improved accuracy
- Better recommendations

---

ADM-018

Title:

Deterministic Recommendation Engine

Decision:

Recommendations must be reproducible from identical inputs.

Rationale:

Engineering reliability.

Benefits:

- Predictability
- User trust

---

ADM-019

Title:

Cache First Synchronization

Decision:

Data retrieval order shall be:

Local Database

↓

Local Cache

↓

Remote Sources

Rationale:

Prioritize speed and offline capability.

Benefits:

- Faster access
- Reduced network dependency

---

ADM-020

Title:

Governance Controlled Evolution

Decision:

Architecture changes require governance validation.

Rationale:

Protect architectural integrity.

Benefits:

- Controlled evolution
- Reduced regressions
- Better consistency

---

ADM-021

Title:

Object Scoped Analysis And Recommendations

Decision:

Every analysis and every recommendation belongs to one object, identified by objectId, and is marked outdated when the object is rotated or scaled.

Rationale:

A project may contain several objects, and target slicer export requires a recommendation for every exported object.

Reference:

ADR-026 (DECISIONS.md)

Benefits:

- Verifiable export validation
- No export of results computed for a previous orientation or scale
- Backward compatible schema evolution

---

ADM-022

Title:

Build Tooling And Library Versions

Decision:

Vite with vite-plugin-electron builds the renderer, the Electron main process and the preload bridge. React uses major version 18. Zod uses version 3.25.x from Phase 1, major version 4 (4.6.x) since CHANGELOG 0.1.146 (ADR-025 amendment, ADR-046). Electron uses major version 44, major version 45 since CHANGELOG 0.1.147 (ADR-025 amendment, ADR-046). Tailwind CSS uses major version 4 (@tailwindcss/vite), Lucide React major version 1; shadcn/ui is installed with its command line tool, with the "@/" alias for src/, Base UI and the base-nova style; font Inter, with Noto Sans Hebrew for Hebrew characters; resizable panels with react-resizable-panels major version 4 (shadcn/ui Resizable).

Rationale:

Reproducible tooling, compatible with the existing Zod 3 code; moved to Zod 4 in Phase 16 (KI-026, behavior unchanged).

Reference:

ADR-025 (DECISIONS.md)

Benefits:

- One build configuration
- Reproducible versions
- TypeScript checks inside the repository

---

ADM-023

Title:

WYPROJ Format Version 3.0.0

Decision:

The WYPROJ format version is 3.0.0. Files of another version are refused at load (PROJ_003). No migration from 2.0.0.

Rationale:

DATA_SCHEMA.md 3.0.0 changes the stored category values; no 2.0.0 file was distributed.

Reference:

ADR-027 (DECISIONS.md)

Benefits:

- No file with former category values is loaded
- No migration code

---

ADM-024

Title:

Viewport Coordinate System And Viewport Domain Direction

Decision:

Millimeters, X to the right, Y to the back, Z up; origin at the center of the build plate, Z = 0 on the plate surface; transform.position uses this system, the printer origin is applied only at export. No build plate without a selected printer. The GUI Domain depends on the Viewport Domain, not the reverse.

Rationale:

Printers, slicers and STL/3MF files use Z up; positions independent from the printer; no circular dependency between GUI and Viewport.

Reference:

ADR-028 (DECISIONS.md)

Benefits:

- No axis conversion at import
- Positions kept when the printer changes
- One dependency direction

---

ADM-025

Title:

Model Import In The Renderer With A Web Worker

Decision:

STL and 3MF files chosen by the user (file dialog or drag and drop) are read in the renderer and parsed in a Web Worker with progress. Imported objects are centered on the origin and placed at Z = 0. The Import Domain depends on the Scene Domain, not the reverse. Each selection is stored once, in the store of its domain.

Rationale:

No file path in IPC, no large IPC transfer, no UI freeze; one dependency direction; one source for each selection.

Reference:

ADR-029 (DECISIONS.md)

Benefits:

- Responsive window during import
- Only user-chosen files are read
- No duplicated selection state

---

ADM-026

Title:

3MF Import With fflate And fast-xml-parser In The Web Worker

Decision:

3MF files are parsed in the Web Worker with fflate (ZIP decompression; the archive is read from its central directory by ZipReader.ts and each part is decompressed by chunks, stopped at its declared size) and fast-xml-parser (XML), not with the 3MFLoader of three.js. Units, build item transforms, components and the Production extension are supported. Each build item becomes one object; objects of type "other" are not imported. The objects of one file keep their layout, centered on the origin at Z = 0.

Rationale:

DOMParser does not exist in a Web Worker; a proven XML parser; files of Bambu Studio and OrcaSlicer.

Reference:

ADR-030 (DECISIONS.md)

Benefits:

- Responsive window with large 3MF files
- Units and layout respected
- Archive extraction limits against zip bombs

---

ADM-027

Title:

Object Transform Meaning (Rotation Unit, Order, Pivot, Scale)

Decision:

Rotation in degrees, right-hand rule, around the plate axes X then Y then Z; scale along the axes of the object, applied first; pivot and position at the center of the object defined at import (center of the bounding box; amendment of 2026-10-19, previously the center of the base); the object is placed back on the plate after each rotation or scale; 3MF export transform defined in DATA_SCHEMA.md.

Rationale:

Readable project files; same behavior as the target slicers; export defined in advance (KI-017).

Reference:

ADR-031 (DECISIONS.md)

Benefits:

- One meaning of the transform for the viewport, the tools and the export
- Unit tests of the computation

---

ADM-028

Title:

Printer Profile Sources, Licences and Profile Repository

Decision:

Printer profiles written by SlicyWeb from the pages of the manufacturers (never copied from slicer profile files), published as Repository Data Schema envelopes in the public SlicyWeb repository noam76tr/slicyweb-profiles (all rights reserved, read without authentication, no token in the application), with an offline fallback copy in data/printers/, plus printers entered by the user; loaded and validated by the main process; unknown values null; updates from that repository only (main process, allowed address, integrity check, local cache, offline use); index.json on the main branch names the tag of the profiles (amendment, lot 62). Web version (KI-024): option B, the desktop application stays the target and the download and validation logic uses no Electron or Node.js module.

Rationale:

The profiles of the target slicers are under AGPL or LGPL, or without licence, and SlicyWeb is proprietary; Local First.

Reference:

ADR-032 (DECISIONS.md)

Benefits:

- No licence constraint from the slicers
- One profile format, checked against its source

---

ADM-029

Title:

Material and Filament Profile Sources

Decision:

Materials (families) and filaments (product lines) written by SlicyWeb from the technical data sheets of the manufacturers (never copied from slicer profile files), as Repository Data Schema envelopes in data/materials/ and data/filaments/, plus filaments entered by the user; the ranges of a family come from the sheets of its shipped filaments; values not published are null; loaded and validated by the main process (material:* and filament:* IPC channels); updates later from noam76tr/slicyweb-profiles, one index per type.

Rationale:

Same licence situation as the printer profiles (ADM-028); Local First; no guessed value.

Reference:

ADR-033 (DECISIONS.md)

Benefits:

- One rule for printers, materials and filaments
- Each number checked against its source

---

ADM-030

Title:

Model Analysis Definitions and Methods

Decision:

Phase 9 computes the geometry only (classification in Phase 10, analysis.classification null until then); the analysis is made on the object as placed on the build plate (scale and rotation, not position), in mm, mm², mm³, degrees and percentages; definitions of dimensions, center of gravity, overhangs (angle from the vertical, 45 degrees), bridges (flat region with two supports), stability (contact area of the faces lying on the plate, tip test and height ratio on the convex hull of the contact points) and thin walls (rays towards the inside, three-mesh-bvh, 0.8 mm, independent of the printer); computed automatically in a Web Worker; a mesh not closed gives a non-blocking warning (ANA_002).

Rationale:

DATA_SCHEMA.md gave the fields without their meaning; the analysis must stay deterministic, repeatable and testable (DOMAIN_BOUNDARIES.md, Analysis Domain), and independent of the printer and the material.

Reference:

ADR-034 (DECISIONS.md)

Benefits:

- Each value defined and tested on built models
- An analysis outdated only by a rotation or a scale (ADR-026)

---

ADM-031

Title:

Classification and Recommendation Rules

Decision:

Phase 10 classifies each object from measured geometric features (5 categories detected automatically, confidence at most 75, file name not used) and the user can choose the category of an object (classification.source); 11 presets shipped in data/presets/, read by the main process (preset:getAll), one name tree for the tree supports; the recommendation applies the limits of the printer, the material and the filament (100 mm/s print and 150 mm/s travel when the printer does not publish its speed), a nozzle and bed temperature, the fan of the filament or of the family, supports above 60 degrees or 50 mm of bridge, a brim for unstable, tall, ABS or ASA objects; 13 warning codes; confidence 100 minus reductions; generated automatically when the analysis is up to date and a printer and a material are selected (Object Reference Rule 11).

Rationale:

The documents gave words and ranges; every number proposed by the application must be written and validated (RECOMMENDATION_RULES.md, Golden Rule; GUI_SPEC.md, rule 7: the AI helps the user, it does not decide for them).

Reference:

ADR-035 (DECISIONS.md)

Benefits:

- Deterministic and explainable recommendations, tested printer by printer
- KI-008 and KI-010 resolved by written rules

---

ADM-032

Title:

Orientation Optimization

Decision:

Phase 11 optimizes the orientation only (time, material and preset optimization in Phase 15, after the estimation of Phase 12): the object is laid on one of its flat sides (6 directions of the axes and the faces of the convex hull of at least 1 % of its area, 50 at most), each orientation measured with the definitions of the analysis and scored 100 - S - T - H (supports, tip risk, height); an orientation with a risk of 100, outside the build volume, or above 60 when the current one is not, is never chosen; applied only with 5 points more, at the request of the user (Tools > Optimize Orientation, Optimize), in a Web Worker, as one history action; nothing stored; no automatic suggestion; the Optimization Domain no longer depends on the Recommendation Domain.

Rationale:

The documents gave the factors of the Orientation Score without weights or method, and nothing measures the time or the material before Phase 12; every number must be written and measured (AI_ENGINE_SPEC.md, Safety Rules; RECOMMENDATION_RULES.md, Optimization Rules: "Reliability Not Reduced").

Reference:

ADR-036 (DECISIONS.md)

Benefits:

- Fewer supports and a lower tip risk, measured with the same definitions as the Analysis section
- Undone with Ctrl+Z; no new stored field and no new IPC channel

---

ADM-033

Title:

Cost Estimation

Decision:

Phase 12 estimates, without slicing, the print time, the layer count, the length and the weight of the filament and the costs of each object whose recommendation is up to date: volumes of plastic from the areas of the faces (found by the Web Worker of the analysis), a line width of 1.0 x the nozzle, the settings of the recommendation, a speed factor of 1.88 and the minimum layer time (1.1 and 1.5 until the measure against Cura of lot 151, KI-032); currency, price of a kWh, power of each printer and price of the shipped filaments in the preferences (block cost); a section Costs (Printer tab), a section Estimation (Settings tab) and the plate in the status bar; computed by itself, never stored; supports, brim, skirt and raft not counted.

Rationale:

The documents named the values without a method, a currency or a power; every number must be written, and checked against a slicer (OrcaSlicer) on the models of Noam before the closure.

Reference:

ADR-037 (DECISIONS.md)

Benefits:

- An estimation before the export, from data already computed
- No new field in a project, no new IPC channel

---

ADM-034

Title:

Project Persistence

Decision:

Phase 13 saves and opens a project as one .wyproj file (JSON, format 3.0.0) holding the triangles of each object (meshData, base64 of 32-bit numbers), its analysis, its recommendation and a full copy of the printer, the material and the filament; the scene keeps the objects only. The dialogs, the reading and the writing are in the main process only, behind 10 project channels: the window knows a file by a token, never sends a path to write, and every file read is validated in full. Unsaved changes are followed with the place of the history at the save; "Save the changes?" before every action that would lose them. A copy of the project modified is written every 5 minutes in the recovery folder of the user data folder and offered at the next start after a crash.

Rationale:

ADR-020 asks for one file holding all the data; a project must open on another computer and survive a crash, and the window must not be able to write anywhere on the disk.

Reference:

ADR-038 (DECISIONS.md)

Benefits:

- A project complete in one file, a file refused or a save that fails never changes the scene or the file
- No path to write sent by the window
- At most 5 minutes of work lost after a crash

---

ADM-035

Title:

Preferences Window

Decision:

Edit > Preferences and Ctrl+, open a window of the application with four pages (General, Plate, Costs, Project). Each value is kept at once in settings.json through the existing channel settings:update. New block layout of the User Preferences Schema (objectGap, 0 to 50 mm, 10 by default), read by Arrange, Duplicate, the move after Optimize and the import, never stored in the project. The Costs section and the check of the profiles leave the Printer tab for the window; the settings of the start and of the automatic save are shown there.

Rationale:

The settings of the user were spread in the Properties Panel or could not be changed at all; the space between the objects was fixed in the code.

Reference:

ADR-039 (DECISIONS.md)

Benefits:

- One place for the settings of the user
- No new IPC channel, no change of the WYPROJ format

---

ADM-036

Title:

Target Slicer Export

Decision:

SlicyWeb exports the visible objects of the plate and their settings to OrcaSlicer, Bambu Studio, Cura and PrusaSlicer (Export For Slicer only). The settings of each object go with the object; the common settings go in a profile that inherits from the slicer's own printer and filament, named by their name (names only, never a value of a slicer). The logic lives in src/slicer_export/ without Electron and runs in the main process; the mapping files of data/templates/ are the only place of the slicer names. Two channels, export:slicer and export:showInFolder (37).

Rationale:

The slicer must receive everything SlicyWeb computes, without a guessed value and without copying the profiles of the slicers.

Reference:

ADR-040 (DECISIONS.md), SLICER_EXPORT_SPEC.md 2.0.0

Benefits:

- The user prints without typing the settings again
- A change of a slicer touches its mapping file and its exporter only (Rule V3)

---

ADM-037

Title:

Print Settings Of The User And Optimization Of Time And Material

Decision:

Each object keeps its print settings (printSettings: the preset chosen, or Automatic, and the values changed by the user), saved in the project. The Recommendation Engine applies them under the limits of the printer and of the material (Custom preset when a value is changed). The optimization of time and material (src/optimization_engine/PrintSettingsOptimizer.ts) has no dependency on the Recommendation or Cost domains: it receives the generation of a recommendation and the estimation as functions, given by PrintSettingsService. No new IPC channel (37).

Rationale:

A proposal must follow exactly the rules of the recommendation and the figures of the estimation, without a second copy of these rules.

Reference:

ADR-041 (DECISIONS.md), DATA_SCHEMA.md 3.22.0, AI_ENGINE_SPEC.md 1.2.0

Benefits:

- One place for the rules of the settings (Recommendation Engine)
- The optimizer can be tested with any recommendation and any estimation

---

ADM-038

Title:

Preset Library

Decision:

The presets of the user are files of the user data folder (presets/, Local Custom, one file per preset), read and written by the main process only (UserPresetManager, Presets Domain), as the filaments of the user. Three new IPC channels: preset:add, preset:update, preset:remove (40); preset:getAll also sends the presets of the user. An object keeps a link to its preset of the user (printSettings.userPresetId); the values of the preset and of the object are put together by a pure function of the Recommendation Domain (UserPresets.ts) before the Recommendation Engine, which only names the preset. A project keeps a copy of the presets of the user its objects use.

Rationale:

A preset of the user is what an object already keeps (a shipped preset and values), with a name: the recommendation, its limits, its warnings, the export and the optimization serve it without a second copy of their rules.

Reference:

ADR-042 (DECISIONS.md), DATA_SCHEMA.md 3.23.0, PRINT_PRESETS_SPEC.md 1.5.0, API_SPEC.md 2.5.0

Benefits:

- The same pattern as the printers and the filaments of the user (files, channels, errors)
- A preset changed changes every object that uses it, and a project still opens on a computer without it

ADM-039

Title:

Import And Export Of Profiles

Decision:

The printers, the filaments and the presets of the user are exported in one JSON file (.wyprofiles): a header and the Repository Data Schema envelopes of the user data folder, source Local Custom only. The main process alone opens the Windows dialogs, reads the file, checks each profile with the strict schemas and writes the profiles chosen through the managers of the user (ProfileFileIPC, Storage Domain for the pure reading: ProfileFile.ts). Three IPC channels: profile:export, profile:read, profile:import (43); the window gets a token for the file read, never a path. 100 printers, 100 filaments and 100 presets of the user at most.

Rationale:

A file of profiles is the user data folder put together: no conversion, the same schemas, the same managers and the same error codes as a profile entered by the user.

Reference:

ADR-043 (DECISIONS.md), DATA_SCHEMA.md 3.24.0, IMPORT_EXPORT_SPEC.md 3.9.0, API_SPEC.md 2.6.0, SECURITY_SPEC.md 2.4.0

Benefits:

- Nothing of a file is written before the user sees the status of each profile
- The renderer never reads nor writes a file chosen by the user

ADM-040

Title:

Plates Of A 3MF File Of Bambu Studio Or OrcaSlicer

Decision:

The import Web Worker reads Metadata/model_settings.config of a 3MF file (src/importer/ThreeMFPlates.ts, pure code): the number, the name and the objects of each plate. With two plates or more that have objects, ImportManager asks the user which plates to import through a chooser given by ImportService (window of the plates, importStore); each plate chosen is registered as one group at the free place nearest to the center (SceneIntegration). A config that cannot be read gives the warning MF_005 and the import of every object together. SlicyWeb keeps one build plate; nothing new in the project, no new IPC channel.

Rationale:

The plates are read where the 3MF file is already read (the Worker), and placed by the rule of the free place: no new layer, no change of the project format or of the export.

Reference:

ADR-044 (DECISIONS.md), IMPORT_EXPORT_SPEC.md 3.10.0, ERROR_CODES_SPEC.md 2.15.0, GUI_SPEC.md 2.8.0

Benefits:

- The Import Domain stays without GUI: the window is a chooser given by the Service Domain
- A file never refused for its plates

ADM-041

Title:

Sunk Objects

Decision:

Position Z of one object can go down under "on the plate" (TransformService.setPositionZ, limits: at least 0.1 mm above the plate). The cut at the plate is one pure module of the Scene Domain (src/scene/MeshCut.ts): the analysis (in its Web Worker), the export (main process) and the viewport (the line of the cut) use the same cut. The analysis and the export cut the mesh at Z = 0 and close the cut; a cut that cannot be closed gives the analysis of the whole object (ANA_002) and stops the export (EXP_018). The viewport does not cut the mesh: its materials clip at Z = 0. Nothing new in the project (position.z already stored), no new IPC channel.

Rationale:

One cut for everything that counts (what is analyzed is what is exported); the meshes of the scene and of the project never change, so the user can raise the object at any time.

Reference:

ADR-045 (DECISIONS.md), DATA_SCHEMA.md 3.25.0, SLICER_EXPORT_SPEC.md 2.4.0, ERROR_CODES_SPEC.md 2.16.0, GUI_SPEC.md 2.9.0

Benefits:

- The 4 slicers receive the printed part only, without a setting to change
- No new dependency between domains

---

ADM-042

Title:

Production Release (Version 1.0 For Windows)

Decision:

Version 1.0 for Windows 10 and 11 (64 bits). Each index.json of slicyweb-profiles is signed with Ed25519 (index.json.sig) and checked with Web Crypto against one public key shipped in SlicyWeb (Q9 A since decision 156; two keys before), without a dependency on Electron (KI-024 B); an index without a valid signature is refused (SYNC_004). The mapping files of the slicers can be downloaded (templates/ of slicyweb-profiles, a format number, the shipped file kept otherwise). The installer is built by electron-builder on the PC of the developer; the application only looks for a newer version and opens its page (no update installed by itself); no data leaves the PC except the requests to GitHub. The modules are named in the lot of each subject.

Subject 2 (lot 148): src/repositories/ProfileSignature.ts (check of index.json.sig, Web Crypto), src/constants/ProfileSigningKey.ts (the public key, written by npm run profiles:keygen), src/repositories/TemplateRepositorySync.ts (templates/, cache cache/templates/), SlicerExportManager reading the downloaded mapping files first; scripts/build/profiles-keygen.mjs and profiles-sign.mjs (Node.js, PC of the developer only).

Subject 4 (lot 154, decision 160): electron-builder.json and npm run dist (NSIS installer in release/, ignored by git; icon assets/icons/icon.png); one instance at a time (requestSingleInstanceLock in src/electron/main.ts, a second .wyproj sent to the window open on the receive channel app:openFile); src/electron/LaunchFile.ts (the .wyproj of the command line); src/electron/ipc/AppIPC.ts (app:launchFile, update:check, update:download); src/repositories/AppUpdateCheck.ts (search in latest.json of slicyweb-releases on raw.githubusercontent.com since lot 154 v5, without Electron, KI-024 B) with src/schemas/AppUpdateSchema.ts and src/constants/UpdateConstants.ts; in the window, src/services/UpdateService.ts, src/state/updateStore.ts and src/gui/update/UpdateBar.tsx; settings block updates (DATA_SCHEMA.md 3.27.0).

Subject 5 (lot 157, decision 165): the user licence in three languages (assets/installer/license_*.txt, the folder of the installer resources), shown by the installer with a check box and by Help > About; the Help windows in the GUI domain (src/gui/help/: HelpDocumentDialog, AboutDialog, HelpMarkdownView; src/gui/hooks/useHelpShortcut.ts, F1), src/services/HelpService.ts and src/state/helpStore.ts; the help files in public/help/<language>/ (manual.md, release-notes.md) read by src/utils/HelpMarkdown.ts (no HTML); src/electron/ipc/AppIPC.ts adds app:info (versions, last-version.json) and app:open (two fixed targets); the list of the open-source components made by the build (scripts/build/third-party-licenses.mjs, a Vite plugin, licenses/third-party.json). No new package, no new dependency between domains.

Subject 6 (lot 160, decision 167): files never used deleted (src/renderer/Renderer.ts (KI-015) and 30 files never imported by the window, the main process, the preload bridge or a test: src/app/ (Main.ts, Startup.ts), src/config/ (ApplicationConfig.ts, EnvironmentConfig.ts, FeatureFlags.ts), src/constants/MaterialConstants.ts and PrinterConstants.ts, src/events/ (EventBus.ts, EventTypes.ts), src/notifications/ (NotificationFactory.ts, NotificationManager.ts, NotificationService.ts, NotificationValidator.ts), src/object_manager/ObjectManager.ts, ObjectRepository.ts and ObjectValidator.ts, src/repositories/GitHubRepository.ts and PresetRepositorySync.ts, src/scene/SceneFactory.ts, SceneManager.ts, SceneSerializer.ts and SceneValidator.ts, src/state/sceneStore.ts, src/types/Notification.ts, Optimization.ts and Scene.ts, src/utils/FileUtils.ts, JsonUtils.ts, MathUtils.ts and ValidationUtils.ts (2 007 lines; the build packed none of them; src/renderer/SelectionRenderer.ts, the 31st file of the list of Q6, 64 lines, was forgotten in lot 160 and deleted in lot 161)); the domains Notification and Scene Management keep their description, without code in 1.0; the spell checker of the session has no language (nothing downloaded from Google); the performance tests in tests/perf/ (npm run test:perf) and a network test in tests/e2e/; no new package.

Rationale:

A version 1.0 that another person can install and update, with downloaded data accepted only from its author.

Reference:

ADR-046 (DECISIONS.md, amended by lots 148, 154, 157 and 160), ROADMAP.md 2.4.0, PHASES_IMPLEMENTATION_PLAN.md 2.15.11

Benefits:

- Downloaded data authenticated; a lost private key does not stop the updates of the profiles
- No update installed by itself and no telemetry

---

ADM-043

Title:

Online Version (A Site Beside The Windows Version)

Decision:

One code base for Windows and the site (Q24 A, decision 175). The window (src/gui/) talks only to window.slicyWeb; in the site, src/web/WebBridge.ts gives it, with the same allow list of invoke channels, and calls the same handlers as the main process. The build of the site (vite build --mode web, dist/web/, relative paths) gives node:fs, node:path, node:crypto and electron to a platform layer (src/web/platform/): a synchronous file system in memory, read-only under /app (data/ from app-data.json, made by scripts/build/web-app-data.mjs), kept in IndexedDB under /userData (BrowserFileStore.ts); an IPC registry in place of ipcMain. The build stops when the page would need another module of Node.js or Electron. src/electron/SharedHandlers.ts registers the handlers shared by Windows and the site (import, printers with Refresh Profiles, materials, filaments, presets, settings, storage); The handlers of projects, export and profile files (ProjectIPC, ExportIPC, ProfileFileIPC) are registered by src/electron/main.ts with the windows of Windows, and in the site (lot 172, subject 2) with the windows and downloads of the browser given by src/web/WebFiles.ts (their dialogs and shell options); a file chosen by the user has a path /files/<id>/<name> of the page, sent to the computer after the channel. src/web/: the start of the site (BrowserCheck.ts, SingleTab.ts, StartupPage.ts, WebMain.ts, main.ts), the answers proper to the site (WebAppIPC.ts) and the files of the computer (WebFiles.ts). Lot 174 (subject 3): the user licence accepted before the window (LicenseGate.ts, the text of src/utils/LicenseText.ts, shared with Help > About of Windows) and the band "Reload the page" (ReloadNotice.ts) stay in src/web/; the window reads isWeb() and browserVersion() of src/utils/Platform.ts only for what it shows (About, menus, the notice of the first save). Lot 177 (subject 4): the host gets dist/web/_headers from the build (scripts/build/web-headers.mjs, with the same policy as the page); the address of the site is one constant (SITE_URL), opened by app:open "site".

Rationale:

The tested code of the main process runs unchanged in the page; no second copy of the rules of the profiles, the settings and the caches.

Reference:

ADR-048 (DECISIONS.md), PHASES_IMPLEMENTATION_PLAN.md 2.21.0, SECURITY_SPEC.md 2.11.0, API_SPEC.md 2.12.1, DATA_SCHEMA.md 3.29.0 (Online Version Files)

Benefits:

- A change of a handler reaches Windows and the site at once
- No dependency added between domains: the platform layer stands in for Node.js and Electron only

---

ADM-044

Title:

Zero Setting In The Slicer (Phase 19, Subject 2)

Decision:

Lot 181 (ADR-049, decision 187 Q21 to Q23 A). The Export Domain (src/slicer_export/) decides where each value goes: with each object in the 3MF whenever the slicer accepts it for one object; otherwise from the profiles of the slicer itself, named in the report (OrcaSlicer and Bambu Studio: their process; PrusaSlicer: their printer and filament profiles), or from one stable Cura profile per printer, filament and layer height. The mappers give the plate what is left (MappedPlate: the vase mode of the plate for the Bambu Family, the name and the fingerprint of the stable profile of Cura); the exporters write it. The record of the profiles of Cura exported is a user preference (settings.json, export.curaProfiles), read and written by SlicerExportService in the window through settings:update, compared with the fingerprint of the report: the main process keeps no state between two exports. The mapping files and their format do not change.

Rationale:

Fewer steps in the slicer without writing a partial configuration of the slicer (its missing settings would take factory values) and without copying a value of a slicer profile (decision 47).

Reference:

ADR-049 (DECISIONS.md), SLICER_EXPORT_SPEC.md 2.6.0, DATA_SCHEMA.md 3.30.0, API_SPEC.md 2.14.0

Benefits:

- One file to import for OrcaSlicer and Bambu Studio, a Cura profile imported once, nothing to copy for PrusaSlicer
- The same code for Windows and the site (the preference is stored by the shared settings handlers)

---

ADM-045

Title:

Targeted Supports (Phase 19, Subject 3)

Decision:

Lot 182 (ADR-049, decision 187 Q4, Q6 to Q10, Q24 to Q26 A). The Model Analysis Domain computes the zones of support in the Web Worker of the analysis (src/model_analysis/SupportZoneAnalyzer.ts, without Electron, KI-024); only their summary goes in the analysis (Analysis.supportZones), the triangles stay in the store of the analysis tasks (src/state/analysisTaskStore.ts) as the other results not saved. The Services layer (src/services/SupportZoneService.ts) joins the zones and the corrections of the user (Object.supportEdits, Project Management Domain, WYPROJ 3.1.0) into the plan of an object, used by the 3D viewport (presentation only: colors and the triangle under a click), the Recommendation section and the request of the export. The Export Domain writes the plan for each slicer (paint of the triangles for the Bambu and Prusa Families, blockers for Cura). The renderer reports the triangle clicked; it decides nothing.

Rationale:

One computation of the zones for the preview, the recommendation and the four slicers; the slicer supports exactly what the user saw in green (OrcaSlicer, Bambu Studio, PrusaSlicer).

Reference:

ADR-049 (DECISIONS.md), SUPPORT_GENERATION_SPEC.md 1.2.0, SLICER_EXPORT_SPEC.md 2.7.0, DATA_SCHEMA.md 3.31.0, API_SPEC.md 2.15.0, GUI_SPEC.md 2.17.0, UNDO_REDO_SPEC.md 2.9.0

Benefits:

- No dependency added between domains: the viewport and the export read the plan through the Services layer
- The same code for Windows and the site; no channel added (48)

---

ADM-046

Title:

Expert Settings (Phase 19, Subject 4)

Decision:

Lot 183 (ADR-049, decision 187 Q14 to Q20 A). The Export Domain computes the expert settings of each object at the export (src/slicer_export/ExpertSettings.ts), from the triangles and the recommendation already in the request: nothing is added to the analysis, the project or the request. The mappers of the three families write them (settings of each object, height ranges, variable layer heights); the exporters of the Bambu and Prusa Families add the layer files to the 3MF; the report builder lists the codes written. The export window only shows the report and the import safety note (presentation, translated texts).

Rationale:

The settings depend on the object as printed (rotation, scale, sink cut), known at the export only; computed in one place for the four slicers, on Windows and on the site.

Reference:

ADR-049 (DECISIONS.md), SLICER_EXPORT_SPEC.md 2.8.0, API_SPEC.md 2.16.0, GUI_SPEC.md 2.18.0

Benefits:

- No schema, WYPROJ or channel change (48 channels)
- Only choices and computations of SlicyWeb, never a value of a slicer profile (decision 47)

---

ADM-047

Title:

Filament Systems Of The Printers (Phase 20, Subject 1)

Decision:

Lot 189 (ADR-050, decision 199 Q3 to Q11 A). The Repository Layer reads the filament systems with its generic list (src/repositories/FilamentSystemRepositorySync.ts, folder filament-systems/, without Electron, KI-024); the Storage Layer keeps their cache (PrinterProfileCache, cache/filament-systems/); the Services layer loads them in the main process (src/services/FilamentSystemService.ts) and printer:getAll serves them with the printers. In the window, the printer store keeps them by printer id, and FilamentCapacity (Services) gives the line Filaments that the Printer section shows (presentation, translated texts). The Printer Schema does not change.

Rationale:

The old versions keep their updates (a folder they never read); one source for the Printer section now and for the filaments of the objects at subject 2.

Reference:

ADR-050 (DECISIONS.md), DATA_SCHEMA.md 3.32.0, API_SPEC.md 2.17.0, SECURITY_SPEC.md 2.13.0, GUI_SPEC.md 2.20.0

Benefits:

- No channel added (48); the same code for Windows and the site
- No value of a slicer (decision 47); every number from the page of a manufacturer

---

# Architecture Review Triggers

Architecture review is required when:

- Domain boundaries change
- New APIs are introduced
- Schemas are modified
- Storage strategy changes
- Synchronization strategy changes
- New architectural layers are added
- Core workflows change

---

# Architecture Decision Rules

Before approving a new architecture decision:

1. Identify the problem

2. Evaluate alternatives

3. Select the preferred solution

4. Document rationale

5. Identify impacted domains

6. Perform impact analysis

7. Update required documentation

8. Validate governance requirements

---

# Architecture Governance Validation

Before implementation:

Verify:

- Ownership respected

- Dependencies validated

- Impact analysis completed

- Documentation updated

- Compatibility maintained

- Governance requirements satisfied

Reference:

CHANGE_VERIFICATION_CHECKLIST.md

---

# Golden Rule

Architecture decisions must prioritize long-term maintainability, consistency, and reliability over short-term implementation convenience.

---

# End Of Document
