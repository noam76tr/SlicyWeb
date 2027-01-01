# SlicyWeb SMART SLICER

# CHANGELOG

Version: 2.0.0

Status: Approved

Priority: Medium

This file records all significant changes made to the project.

---

The purpose of this document is to:


- Track project evolution

- Maintain development history

- Improve debugging

- Improve maintainability

- Track architectural decisions

- Document breaking changes

- Document migrations

- Reduce regression risks


---


# CHANGELOG FORMAT

Project follows:

Semantic Versioning


Format:

MAJOR.MINOR.PATCH


Example:

1.0.0


Where:

MAJOR = Breaking Changes

MINOR = New Features

PATCH = Fixes


---


# RELEASE STATUS DEFINITIONS

## Planned

Feature not started.


---


## In Progress


Feature being developed.


---



## Completed

Feature validated and approved.

---

## Deprecated

Feature scheduled for removal.

---


## Removed

Feature no longer supported.

---

# VERSION 0.1.0

Release Type: Foundation Release

Status: Completed

Date: 2026-10-14 (formal closure of Phase 0)

---


## Added

Project Documentation

- PROJECT_SPEC.md
- PROJECT_DESCRIPTION.md
- ARCHITECTURE.md
- DATA_SCHEMA.md
- FILE_STRUCTURE.md
- PROJECT_DOCUMENTATION_INDEX.md
- AI_START_HERE.md
- AI_DEVELOPMENT_PROTOCOL.md
- API_SPEC.md
- ROADMAP.md
- CHANGELOG.md
- DEVELOPMENT_RULES.md
- SYSTEM_RULES.md
- GUI_SPEC.md

---


## Added


Initial Project Structure

```text

data/
docs/
src/
src-electron/
tests/
assets/
cache/
logs/
scripts/
plugins/
public/
releases/
.github/

```


---


## Added


Architecture Definition


---


## Added


Development Rules


---


## Added


Versioning Rules


---


## Added


Data Schema Specification


---

# VERSION 0.1.1

Release Type:

Documentation Governance Update

Status: Completed

Date: TBD

---

## Added

Governance Framework

AI Governance Layer

Impact Analysis Layer

Domain Governance Layer

Ownership Management Layer

Documentation Governance Layer

Update Governance Layer

Bug Analysis Framework

Architecture Governance Framework

---

## Added Documents

- CLAUDE.md
- CLAUDE_GOVERNANCE_PROTOCOL.md
- CLAUDE_READING_PRIORITY.md
- CLAUDE_CHANGE_IMPACT_RULES.md
- CLAUDE_FILE_UPDATE_RULES.md

- DOMAIN_BOUNDARIES.md
- DOMAINS_DEPENDENCY_MATRIX.md
- FILE_OWNERSHIP_MATRIX.md
- PROJECT_IMPACT_MATRIX.md

- CROSS_DOCUMENT_DEPENDENCIES.md
- DOCUMENT_UPDATE_MATRIX.md

- CHANGE_CLASSIFICATION_RULES.md
- CHANGE_VERIFICATION_CHECKLIST.md

- BUG_ANALYSIS_PROTOCOL.md

- UPDATE_GOVERNANCE_PROTOCOL.md
- UPDATE_IMPACT_RULES.md
- UPDATE_REPORT_TEMPLATE.md

- DIRECTORY_PURPOSES.md
---

## Documentation Updated

- AI_START_HERE.md
- PROJECT_DOCUMENTATION_INDEX.md
- FILE_STRUCTURE.md
- DIRECTORY_PURPOSES.md
- README.md
- ARCHITECTURE.md
- PROJECT_SPEC.md
- PROJECT_DESCRIPTION.md
- CHANGELOG.md
- FILE_OWNERSHIP_MATRIX.md

- SlicyWeb files explication.txt

---

## Purpose

Establish a complete governance framework for:

- Architecture Protection

- Dependency Governance

- Ownership Management

- Documentation Governance

- Impact Analysis

- Change Verification

- Update Governance

- AI-Assisted Development

---

## Validation Result

Governance Layer Complete

Documentation Synchronized

Ready For AI Assisted Development

---

# VERSION 0.1.2

Release Type:
Architecture & Internationalization Update

Status:
Completed

Date:
TBD

---

## Added

Project Management Domain

Internationalization Domain

WYPROJ Project System

ProjectManager
ProjectSerializer
ProjectDeserializer
ProjectValidator
WYPROJImporter
WYPROJExporter

LanguageManager
LocalizationService
TranslationLoader

English Localization
French Localization
Hebrew Localization

---

## Documentation Updated

ARCHITECTURE.md

DATA_SCHEMA.md

IMPORT_EXPORT_SPEC.md

TECHNICAL_OVERVIEW.md

GUI_SPEC.md

DOMAIN_BOUNDARIES.md

PROJECT_IMPACT_MATRIX.md

---

## Result

Project Persistence Layer Defined

Internationalization Layer Defined

WYPROJ Format Standardized

Documentation Synchronized

---

# VERSION 0.1.3

Release Type:
Scope And Documentation Update

Status:
Completed

Date:
2026-10-06

## Changed

- PROJECT_SPEC.md 2.1.0: target slicer export added to the project scope
- DIRECTORY_PURPOSES.md 2.1.0: uniform format and role of every source file
- DECISIONS.md: ADR-024 Target Slicer Export
- IMPORT_EXPORT_SPEC.md 2.1.0: target slicer export formats

## Removed

- DIRECTORY_PRUPOSES-old.md

## Fixed

- FilamentManager.ts: duplicate removeFilament replaced by addFilament
- PrinterRepositorySync.ts: reference to missing REPOSITORY_SPEC.md removed
- WYPROJExporter.ts: missing ProjectMetadata import and metadata field
- .gitignore: folder replaced by a root file (node_modules/, dist/, .env, *.log)
- DIRECTORY_PURPOSES.md: missing governance files and public/locales/ section added

---

# VERSION 0.1.4

Release Type:
Documentation Update

Status:
Completed

Date:
2026-10-08

## Added

- SLICER_EXPORT_SPEC.md 1.0.0 (Draft): target slicer export specification
- DIRECTORY_PURPOSES.md: data/cache/ and data/templates/ sections

## Changed

- CLAUDE_DOCUMENT_READING_ORDER.md: single official AI reading sequence, small change reading path, slicer export tasks
- CLAUDE_DOCUMENT_READING_ORDER.md: SlicyWeb files explication.txt removed from the AI reading sequence (personal reference file)
- AI_START_HERE.md, API_START_HERE.md, PROJECT_DOCUMENTATION_INDEX.md: authority hierarchy refers to CLAUDE_READING_PRIORITY.md
- CLAUDE_PROJECT_CONTEXT.md, AI_START_HERE.md: target slicer export scope
- FILE_STRUCTURE.md: config, events and storage sections, planned items list, undo_redo/ removed from future modules
- Project name unified to SlicyWeb in all documents

---

# VERSION 0.1.5

Release Type:
Roadmap Update

Status:
Completed

Date:
2026-10-09

## Changed

- ROADMAP.md 2.1.0: new Phase 12 - Target Slicer Export; Advanced Features becomes Phase 13; Production Release becomes Phase 14
- PHASES_IMPLEMENTATION_PLAN.md 2.1.0: new technical Phase 14 - Target Slicer Export; Advanced Features becomes Phase 15; Production Validation and Release becomes Phase 16
- PHASES_IMPLEMENTATION_PLAN.md: Phase 12 (Cost Estimation) section placed before Phase 13 (Project Persistence)

## Fixed

- Escaped Markdown characters removed from documentation files

---

# VERSION 0.1.6

Release Type:
Schema Update

Status:
Completed

Date:
2026-10-09

## Added

- DECISIONS.md: ADR-026 Object-Scoped Analysis And Recommendations
- ARCHITECTURE_DECISION_MATRIX.md 2.1.0: ADM-021 (reference to ADR-026)
- DATA_SCHEMA.md: Object Reference Rules (removal, duplication, transformation)

## Changed

- DATA_SCHEMA.md 2.1.0: analysisId, objectId and status added to the Complete Analysis Schema; objectId added to the Recommendation Schema; status values defined (generated, outdated); analysis and recommendations indexed by objectId in the Project Schema
- API_SPEC.md 2.1.0: Analysis Result gains analysisId, objectId and status; Generate Recommendation returns one recommendation per objectId
- Note: the DATA_SCHEMA.md changes are additive. The Generate Recommendation response change in API_SPEC.md is non-additive (recommendation becomes recommendations, indexed by objectId); the API is not implemented yet, no migration required
- IMPORT_EXPORT_SPEC.md 2.2.0: Project Schema aligned with DATA_SCHEMA.md (WYPROJ format unchanged, 2.0.0)

## Fixed

- Source file headers: "Based on" references to missing documents (STARTUP_SPEC, CONFIG_SPEC, EVENT_SPEC, SCENE_SPEC, OBJECT_MANAGEMENT_SPEC, UTILS_SPEC, I18N_SPEC) replaced by existing documents (20 files)

---

# VERSION 0.1.7

Release Type:
Schema Implementation

Status:
Completed

Date:
2026-10-12

## Added

- src/schemas/ProjectSchema.ts: Zod runtime validation for the Project Schema and the Project File Schema (DATA_SCHEMA.md 2.1.0), including Object Reference Rules 3 to 5 (ADR-026)

## Changed

- FILE_STRUCTURE.md: ProjectSchema.ts added to the Schemas section
- DIRECTORY_PURPOSES.md: ProjectSchema.ts added to src/schemas/

## Fixed

- src/electron/ipc/ProjectIPC.ts: missing module ../../schemas/ProjectSchema (blocked the Electron main process build)

---

# VERSION 0.1.8

Release Type:
Schema Update

Status:
Completed

Date:
2026-10-12

## Added

- DATA_SCHEMA.md: Selection Fields in the Project Schema and in the Scene Schema (printer, material, filament and preset are null while no selection has been made)
- DATA_SCHEMA.md: Known Duplication note (the four selections exist in both the Project Schema and the Scene Schema; source of truth to be defined in a later change)

## Changed

- DATA_SCHEMA.md 2.2.0 (additive; WYPROJ format unchanged, 2.0.0)
- src/schemas/ProjectSchema.ts: preset, printer, material and filament accept null

---

# VERSION 0.1.9

Release Type:
Type Alignment

Status:
Completed

Date:
2026-10-12

## Changed

- src/types/Project.ts: Project aligned with the Project Schema of DATA_SCHEMA.md 2.2.0 (projectId, projectName, projectFormat, createdAt, updatedAt, version, scene, settings, analysis and recommendations indexed by objectId, nullable preset, printer, material and filament)
- src/types/Project.ts: unused ProjectMetadata removed (not part of the Project Schema)
- src/services/ProjectService.ts: createProject sets projectFormat, analysis, and printer, material and filament to null

## Fixed

- TypeScript errors on the Project type in ProjectService.ts, RecoveryValidator.ts and SessionRestorer.ts (10 errors)

---

# VERSION 0.1.10

Release Type:
Project Format Implementation

Status:
Completed

Date:
2026-10-12

## Changed

- src/project/: ProjectState and ProjectMetadata replaced by the Project type (DATA_SCHEMA.md 2.2.0) in ProjectManager, ProjectSerializer, ProjectDeserializer, ProjectValidator, WYPROJImporter and WYPROJExporter
- src/project/ProjectValidator.ts: validation delegated to ProjectSchema (Project Schema and Object Reference Rules 3 to 5)
- src/project/WYPROJExporter.ts: the file metadata contains application only (IMPORT_EXPORT_SPEC.md); project identity, version and dates stay in the project
- src/services/ProjectService.ts: serialization and deserialization delegated to the Project layer (ProjectSerializer, ProjectDeserializer, ProjectValidator)

## Fixed

- WYPROJ files were read and written in the former structure (metadata, printers, materials, filaments, presets, analysis and recommendations as arrays)
- src/project/WYPROJExporter.ts: the file name is based on projectName instead of the application name; letters of every language are kept
- src/services/ProjectService.ts: new projects are created with version 2.0.0 (WYPROJ format version) instead of 1.0.0

---

# VERSION 0.1.11

Release Type:
Bug Fix

Status:
Completed

Date:
2026-10-12

## Fixed

- src/project/WYPROJExporter.ts: file name keeps accents and vowel marks (Unicode normalization NFC, combining marks kept)
- src/project/WYPROJExporter.ts: Windows reserved names (CON, PRN, AUX, NUL, COM1 to COM9, LPT1 to LPT9) are prefixed with "_"
- src/project/WYPROJExporter.ts: file name limited to 60 characters before the extension

---

# VERSION 0.1.12

Release Type:
Refactor

Status:
Completed

Date:
2026-10-13

## Changed

- src/services/ProjectService.ts: createProject delegated to ProjectManager.createProject; ProjectManager is the only project creator (CLAUDE.md, Project Management Rule)

## Removed

- src/services/ProjectService.ts: duplicate construction of the Project object

---

# VERSION 0.1.13

Release Type:
Schema Implementation

Status:
Completed

Date:
2026-10-13

## Added

- src/types/Analysis.ts: analysisId, objectId and status (Complete Analysis Schema, ADR-026); ResultStatus type (generated, outdated)
- src/types/Recommendation.ts: recommendationId, objectId, analysisId and status (Recommendation Schema, ADR-026)
- src/schemas/AnalysisSchema.ts: analysisId, objectId and status
- src/schemas/RecommendationSchema.ts: recommendationId, objectId, analysisId and status

## Changed

- src/recommendation_engine/RecommendationBuilder.ts: the recommendation references the object and the analysis it is built from (Object Reference Rules 2 and 5); status is generated
- src/recommendation_engine/RecommendationEngine.ts: the analysis is passed to RecommendationBuilder
- src/state/analysisStore.ts: one analysis per object, indexed by objectId; removal (Object Reference Rule 6) and outdated status (Object Reference Rule 8)
- src/state/recommendationStore.ts: one recommendation per object, indexed by objectId; removal (Object Reference Rule 6) and outdated status (Object Reference Rules 8 and 9)

## Fixed

- Projects containing analyses or recommendations were rejected at load: the entries had no analysisId, objectId or status

---

# VERSION 0.1.14

Release Type:
Documentation

Status:
Completed

Date:
2026-10-13

## Added

- CHANGELOG.md: KNOWN ISSUES section (KI-001 to KI-004), inconsistencies left after 0.1.13 (ADR-026)

---

# VERSION 0.1.15

Release Type:
Architecture Decision

Status:
Completed

Date:
2026-10-13

## Added

- DECISIONS.md: ADR-025 Build Tooling And Library Versions (Vite with vite-plugin-electron, React 18, Zod 3.25.x from Phase 1)
- ARCHITECTURE_DECISION_MATRIX.md 2.2.0: ADM-022 (reference to ADR-025)

## Changed

- TECH_STACK.md 2.1.0: React version 18 instead of "Latest Stable"; Zod version 3.25.x; Vite builds the Electron main process and the preload bridge through vite-plugin-electron; renderer entry index.html and src/gui/main.tsx
- FILE_STRUCTURE.md: index.html added to the root structure and to the planned root files (Phase 1)

---

# VERSION 0.1.16

Release Type:
Project Bootstrap

Status:
Completed

Date:
2026-10-13

## Added

- package.json: dependencies, versions and scripts (dev, build, start, typecheck, lint, format, format:check)
- tsconfig.json: TypeScript strict mode
- vite.config.ts: renderer build (dist/renderer/), Electron main process and preload bridge build (dist/electron/) with vite-plugin-electron
- index.html and src/gui/main.tsx: renderer entry point
- eslint.config.js and prettier.config.js
- .env.example: no environment variable required
- README.md: Development section (requirements and commands)
- CONTRIBUTING.md: check commands in Coding Standards
- DIRECTORY_PURPOSES.md: Root Configuration Files; src/gui/main.tsx

## Changed

- DECISIONS.md: ADR-025 defines the Electron version (major version 44)
- ARCHITECTURE_DECISION_MATRIX.md: ADM-022 includes the Electron version
- TECH_STACK.md: Electron version 44
- FILE_STRUCTURE.md: created root files removed from Planned Items; src/gui/main.tsx added to the GUI Layer

## Validation Result

- Phase 1 validation on Windows 11 (2026-10-14): npm install, npm run build, npm run dev and npm start succeed; the application window opens and displays the React application (Application Starts, Electron Works, React Works, Build Successful)
- Phase 1 closed in 0.1.22, after KI-005 was resolved (0.1.21)

---

# VERSION 0.1.17

Release Type:
Bug Fix

Status:
Completed

Date:
2026-10-13

## Fixed

- prettier.config.js: endOfLine "auto" instead of "lf"; with Git for Windows (core.autocrlf), files checked out with CRLF were reported by format:check
- .env.example: file missing from the repository (not uploaded with 0.1.16)

## Added

- README.md: Windows note (npm.cmd when PowerShell blocks npm.ps1)

---

# VERSION 0.1.18

Release Type:
Tooling

Status:
Completed

Date:
2026-10-13

## Changed

- vite.config.ts renamed to vite.config.mts: the configuration is loaded as an ES module; Vite no longer reports "ESM syntax in a file loaded as CommonJS". package.json stays without "type": "module" (ADR-025)
- package.json (lint, format, format:check), tsconfig.json, FILE_STRUCTURE.md and DIRECTORY_PURPOSES.md: vite.config.mts

## Added

- KNOWN ISSUES: KI-005 (10 TypeScript errors, 5 ESLint errors, decisions for MaterialOptimizer and ProjectDeserializer)

---

# VERSION 0.1.19

Release Type:
Schema Implementation

Status:
Completed

Date:
2026-10-13

## Changed

- src/types/Recommendation.ts: Recommendation aligned with the Recommendation Schema (DATA_SCHEMA.md): printerId, materialId, filamentId, classification, preset and createdAt added; printPreset and optimization removed
- src/schemas/RecommendationSchema.ts: same fields; preset validated with PresetSchema (object) instead of a string; classification validated with AnalysisClassificationSchema
- src/schemas/AnalysisSchema.ts: classification schema extracted as AnalysisClassificationSchema (content unchanged)
- src/recommendation_engine/RecommendationBuilder.ts, RecommendationEngine.ts and src/services/RecommendationService.ts: the printer, material and filament identifiers are inputs of the generation (API_SPEC.md, Generate Recommendation input)
- src/gui/panels/RecommendationPanel.tsx: displays the preset name; the optimization result is an optional separate property (Optimization Result Schema)

## Fixed

- KI-001 and KI-002 resolved
- TypeScript error in RecommendationPanel.tsx:56 (PrintPreset displayed as a React node)

## Added

- KNOWN ISSUES: KI-006 (sub-types of the Recommendation) and KI-007 (API_SPEC.md Generate Recommendation response)

---

# VERSION 0.1.20

Release Type:
Schema Update

Status:
Completed

Date:
2026-10-14

## Changed

- DATA_SCHEMA.md 2.3.0: Recommended Profile Schema gains infillDensity and infillPattern at the profile level (not in quality); Export Values rule: the target slicer export uses the recommended profile values, never preset.settings
- src/recommendation_engine/DecisionEngine.ts: generate receives the selected print preset instead of building an empty preset
- src/recommendation_engine/RecommendationEngine.ts and src/services/RecommendationService.ts: the available presets are an input; the preset is selected with DecisionEngine.selectPreset; generation fails when no preset is available

## Fixed

- Recommendations generated with an empty preset failed RecommendationSchema (KI-006)
- CHANGELOG 0.1.16: status Completed (Phase 1 validation on Windows 11)

---

# VERSION 0.1.21

Release Type:
Bug Fix

Status:
Completed

Date:
2026-10-14

## Fixed

- src/classification_engine/ClassificationEngine.ts: ConfidenceScorer.calculate called as a static method
- src/classification_engine/ConfidenceScorer.ts: an unknown category gives a confidence score of 0, as in src/optimization_engine/ConfidenceScorer.ts; category typed as ClassificationCategory
- src/cost_engine/CostCalculator.ts: calculate returns the Cost Estimation Schema only; printTime and layerCount belong to the Print Estimation Schema (DATA_SCHEMA.md)
- src/i18n/LocalizationService.ts: TranslationLoader.load called as a static method; unused constructor dependency removed
- src/notifications/NotificationFactory.ts: create accepts a NotificationType
- src/optimization_engine/ClassificationEngine.ts: ClassificationValidator used as an instance
- src/optimization_engine/OptimizationEngine.ts: optimize receives the recommended profile; materialReduction is the percentage computed by MaterialOptimizer.optimizeInfillDensity and estimateMaterialReduction
- src/optimization_engine/MaterialOptimizer.ts: material parameter removed from optimize (no documented rule uses the material for infill; validateMaterialSettings keeps it)
- src/preset_engine/PresetManager.ts: uses PresetRepository.save and count
- src/project/ProjectDeserializer.ts: the rethrown error keeps the parse error as cause
- src/electron/ipc/ProjectIPC.ts and src/scene/SceneManager.ts: unused imports removed
- KI-005 resolved

## Validation Result

- npm run typecheck and npm run lint on Windows 11 (2026-10-14): 0 errors

---

# VERSION 0.1.22

Release Type:
Phase Closure

Status:
Completed

Date:
2026-10-14

## Completed

- Technical Phase 1 - Project Bootstrap (PHASES_IMPLEMENTATION_PLAN.md): Application Starts, Electron Works, React Works, Build Successful; npm run typecheck and npm run lint report 0 errors on Windows 11

## Changed

- PHASES_IMPLEMENTATION_PLAN.md: Phase 1 status Completed, with the validation result
- README.md: Current Status

---

# VERSION 0.1.23

Release Type:
Schema Update

Status:
Completed

Date:
2026-10-14

## Completed

- Phase 0 - Foundation closed: PHASES_IMPLEMENTATION_PLAN.md Phase 0 status Completed with its validation result; CHANGELOG 0.1.0 status Completed

## Changed

- DATA_SCHEMA.md 3.0.0 (breaking: allowed category values changed): Classification Categories with the 15 categories of OBJECT_CLASSIFICATION_SPEC.md and their stored values; Print Preset Categories with the 12 categories of PRINT_PRESETS_SPEC.md and their stored values; Category Value Format (lowercase snake_case); Print Preset Schema gains confidenceScore; Object Classification Schema notes (classificationVersion, confidence level not stored)
- PRINT_PRESETS_SPEC.md 1.1.0: Classification To Preset Mapping (15 categories), Default Preset (Balanced), Preset Selection Warnings (CLASSIFICATION_UNCERTAIN, EXPECTED_PRESET_UNAVAILABLE), Recommended Profile Initialization; "Brackets" removed from the intended objects of the Functional preset; Example Mapping replaced by the mapping table
- OBJECT_CLASSIFICATION_SPEC.md 1.1.0: Print Preset Influence refers to the mapping of PRINT_PRESETS_SPEC.md; Unknown Object Strategy also applies to the Unknown confidence level
- src/types/Classification.ts: Classification follows the Object Classification Schema (subcategory, detectedTags, classificationVersion added; confidenceLevel and validated removed); ConfidenceLevel gains very_high; ClassificationCategory derived from CLASSIFICATION_CATEGORIES
- src/types/PrintPreset.ts: PresetCategory derived from PRESET_CATEGORIES (12 categories)
- src/types/Recommendation.ts and src/schemas/RecommendationSchema.ts: RecommendedProfile.printPreset renamed preset; RecommendedProfileSchema validates preset
- src/schemas/AnalysisSchema.ts: AnalysisClassificationSchema validates the whole Object Classification Schema
- src/schemas/PrintPresetSchema.ts: category, supportType and adhesionType validated against their allowed values; confidenceScore validated
- src/constants/AnalysisConstants.ts: CLASSIFICATION_CATEGORIES and CLASSIFICATION_VERSION
- src/constants/PresetConstants.ts: PRESET_CATEGORIES (12), DEFAULT_PRESET_CATEGORY, CLASSIFICATION_PRESET_CATEGORIES
- src/classification_engine and src/optimization_engine (ClassificationEngine, ConfidenceScorer, ClassificationValidator, CategoryDetector): Classification output aligned; confidence levels computed with CONFIDENCE_LEVELS (40, 60, 75, 90); structural_component renamed structural_part; the features "functional" and "engineering" give functional_part
- src/preset_engine/PresetSelector.ts: uses the mapping table
- src/recommendation_engine/DecisionEngine.ts: the profile is initialized from preset.settings, then adjusted (supports when overhangs are detected); the preset is selected with the mapping table and the default preset rules; the first preset of the list is never used as a fallback
- src/recommendation_engine/RecommendationEngine.ts: the preset selection warnings are added to the recommendation warnings; REC_002 when no Balanced preset is available
- src/services/AnalysisService.ts: getConfidenceLevel
- src/gui/panels/AnalysisPanel.tsx: the confidence level is an optional property

## Removed

- ClassificationValidator: validateState (classification_engine), validateConsistency and validateComplete (optimization_engine); no code used the validated field to make a decision

## Fixed

- KI-006 resolved

## Added

- KNOWN ISSUES: KI-008 (printer and material limits not applied to the recommended profile)

---

# VERSION 0.1.24

Release Type:
Project Format Update

Status:
Completed

Date:
2026-10-14

## Changed

- WYPROJ format version 3.0.0 (ADR-027): DATA_SCHEMA.md Project File Schema (WYPROJ Version Rule), IMPORT_EXPORT_SPEC.md 3.0.0 (Project Schema example, Compatibility Policy exception), PROJECT_SPEC.md (container example)
- src/constants/ApplicationConstants.ts: WYPROJ_FORMAT_VERSION 3.0.0 (moved from src/project/ProjectManager.ts, which re-exports it)
- src/project/ProjectValidator.ts: validateFormatVersion; a project of another version, or without a version, is refused with PROJ_003 Project Version Mismatch and a message giving the found and supported versions
- src/project/WYPROJImporter.ts: the version of the file container is checked before the project is read
- TERMINOLOGY.md: Quality Preset renamed High Quality Preset; reference to the preset categories of PRINT_PRESETS_SPEC.md
- DIRECTORY_PURPOSES.md: data/presets/ examples use the preset categories of PRINT_PRESETS_SPEC.md

## Added

- DECISIONS.md: ADR-027 WYPROJ Format Version 3.0.0
- ARCHITECTURE_DECISION_MATRIX.md 2.3.0: ADM-023 (reference to ADR-027)
- KNOWN ISSUES: KI-009 (fixed speeds above the preset print speed), KI-010 (recommendation confidence ignores the classification confidence), KI-011 (ClassificationValidator not called; confidence level not displayed), KI-012 (supports.type value table per target slicer)

## Breaking Changes

- WYPROJ 2.0.0 files are refused at load. No migration: no 2.0.0 file was distributed.

---

# VERSION 0.1.25

Release Type:
Validation Update

Status:
Completed

Date:
2026-10-14

## Changed

- src/schemas/ProjectSchema.ts: analysis and recommendation entries are validated in full with AnalysisSchema and RecommendationSchema at project load (previously reference fields only); Object Reference Rules 3 to 5 unchanged
- src/schemas/AnalysisSchema.ts: ResultStatusSchema defined here (removes the import cycle with ProjectSchema); ProjectSchema re-exports it
- src/schemas/RecommendationSchema.ts: imports ResultStatusSchema from AnalysisSchema

## Removed

- src/schemas/ProjectSchema.ts: AnalysisEntryReferenceSchema and RecommendationEntryReferenceSchema (replaced by the full schemas; not used elsewhere)

## Fixed

- KI-003 resolved

---

# VERSION 0.1.26

Release Type:
Feature Implementation

Status:
Completed

Date:
2026-10-14

## Added

- src/project/ProjectManager.ts: Object Reference Rules 6 to 9 (ADR-026) on the project: removeObject (rule 6), duplicateObject (rule 7), updateObjectTransform (rule 8), setObjectAnalysis (rule 9, recomputed analysis keeps its analysisId), markAnalysisOutdated (rules 8 and 9)
- src/transform/TransformValidator.ts: changesOrientation (rule 8: rotation or scale changed; position alone does not count)
- src/state/objectStore.ts: removeObject removes the analysis and the recommendation of the object (rule 6); updateObjectTransform (rule 8)

## Changed

- src/state/analysisStore.ts: setAnalysis keeps the analysisId of the object and makes its recommendation outdated; markAnalysisOutdated also makes the recommendation outdated (rule 9, link between the two stores)
- DATA_SCHEMA.md 3.1.0: Object Reference Rule 9 states that a recomputed analysis keeps the analysisId of the object (rule 5)

## Fixed

- KI-004 resolved

---

# VERSION 0.1.27

Release Type:
Bug Fix

Status:
Completed

Date:
2026-10-14

## Fixed

- src/recommendation_engine/DecisionEngine.ts: the outer wall, inner wall and infill speeds of the recommended profile are limited to preset.settings.printSpeed; the travel speed is unchanged
- PRINT_PRESETS_SPEC.md 1.2.0: Recommended Profile Initialization states the speed limit
- KI-009 resolved

---

# VERSION 0.1.28

Release Type:
Core Dependencies

Status:
Completed

Date:
2026-10-14

## Added

- Technical Phase 2 - Core Dependencies: Three.js, Zustand and Zod were already installed (0.1.16); Tailwind CSS 4 (tailwindcss, @tailwindcss/vite) and Lucide React (lucide-react) added
- src/gui/styles/global.css: Tailwind CSS 4 entry point, imported by src/gui/main.tsx
- vite.config.mts: @tailwindcss/vite plugin and "@/" alias for src/ (shadcn/ui prerequisite)
- tsconfig.json: "@/*" path for src/*
- src/gui/App.tsx: Lucide Upload icon on the import buttons (dependency check)

## Changed

- DECISIONS.md: ADR-025 defines Tailwind CSS 4, Lucide React 1 and the shadcn/ui installation (shadcn command line tool, "@/" alias)
- ARCHITECTURE_DECISION_MATRIX.md: ADM-022 updated
- TECH_STACK.md: Tailwind CSS, Lucide React and shadcn/ui installation details
- FILE_STRUCTURE.md: src/gui/styles/global.css created; removed from Planned Items
- DIRECTORY_PURPOSES.md: src/gui/styles/global.css

## Validation Result

- Windows 11 (2026-10-14): npm install and npm run dev succeed; the window is styled by Tailwind CSS; Lucide icons are displayed; npm run typecheck and npm run lint report 0 errors
- shadcn init completed (Base UI, preset Nova); generated files integrated in 0.1.29

---

# VERSION 0.1.29

Release Type:
Phase Closure

Status:
Completed

Date:
2026-10-14

## Added

- shadcn/ui, initialized with shadcn init (component library Base UI, preset Nova, style base-nova, Lucide icons): components.json, src/gui/components/ui/button.tsx, src/utils/cn.ts; dependencies @base-ui/react, class-variance-authority, cn, shadcn, tw-animate-css
- src/gui/styles/global.css: shadcn/ui theme variables (light and dark) generated by shadcn init
- Font Inter (@fontsource-variable/inter), fallback Segoe UI, Roboto, sans-serif (GUI_SPEC.md, Font)
- package-lock.json listed in FILE_STRUCTURE.md and DIRECTORY_PURPOSES.md

## Changed

- Files generated by shadcn init moved to the documented structure: src/components/ui/button.tsx to src/gui/components/ui/button.tsx, src/lib/utils.ts to src/utils/cn.ts; components.json aliases updated so that shadcn add writes there
- The Geist font of the Nova preset is replaced by Inter (GUI_SPEC.md)
- DECISIONS.md: ADR-025 records the shadcn/ui settings and the font; ARCHITECTURE_DECISION_MATRIX.md (ADM-022) and TECH_STACK.md updated
- FILE_STRUCTURE.md: root files package-lock.json and components.json; src/gui/components/ui/; src/utils/cn.ts; src/gui/components/ removed from Planned Items
- DIRECTORY_PURPOSES.md: package-lock.json, components.json, button.tsx, cn.ts

## Completed

- Technical Phase 2 - Core Dependencies (PHASES_IMPLEMENTATION_PLAN.md): Three.js, Zustand, Zod, Tailwind CSS, shadcn/ui, Lucide React

---

# VERSION 0.1.30

Release Type:
Security

Status:
Completed

Date:
2026-10-15

## Changed

- package.json: shadcn moved from dependencies to devDependencies. It is used by the command line tool and by the CSS import resolved at build time (src/gui/styles/global.css, "shadcn/tailwind.css"); it is not needed at runtime and is no longer part of the shipped dependencies

## Added

- KNOWN ISSUES: KI-013 (braces advisory GHSA-vfj7-8cjw-p6xm reported by npm audit; no patched version; npm audit fix --force rejected)

---

# VERSION 0.1.31

Release Type:
GUI Foundation

Status:
Completed

Date:
2026-10-15

## Added

- Technical Phase 3 - GUI Foundation, internationalization foundation
- src/gui/components/I18nProvider.tsx: loads the dictionary of the current language (default English, fallback to English when a dictionary cannot be loaded) and provides it to the GUI; sets lang and dir on the document (dir="rtl" for Hebrew, LanguageManager.isRTL)
- src/gui/hooks/useTranslation.ts: access to the translated texts, the current language, the supported languages and the language change
- scripts/build/check-locales.mjs and npm script check:locales: checks that fr.json and he.json have exactly the keys of en.json, with no empty value
- public/locales: keys for the GUI_SPEC menus (9 menus and their items), the 11 toolbar buttons, the object and properties panels, the status bar fields, the 12 preset categories (PRINT_PRESETS_SPEC), the 15 classification categories and the 5 confidence levels (OBJECT_CLASSIFICATION_SPEC), and app.notAvailable for actions not available yet

## Changed

- public/locales/en.json: reference dictionary (217 keys); obsolete keys removed: preset.fast, preset.quality, preset.prototype, preset.mechanical (not preset categories), menu.settings (not a GUI_SPEC menu)
- public/locales/fr.json: aligned on en.json; "app.loadin" corrected to "app.loading"; existing translations kept
- public/locales/he.json: rebuilt on the en.json keys (it used a different key scheme: 42 keys in common out of 120); existing Hebrew translations kept where the meaning matched
- src/i18n/TranslationLoader.ts: dictionaries loaded with a path relative to the page (./locales/), so that they are found in the built application loaded from disk (BrowserWindow.loadFile); XMLHttpRequest is used for file: pages, since Chromium's fetch does not accept file: URLs; invalid JSON reported with its cause
- src/gui/main.tsx: App mounted inside I18nProvider
- src/gui/App.tsx: texts read from the dictionaries; temporary language buttons in the footer, to be replaced by the Language menu
- DOMAINS_DEPENDENCY_MATRIX.md: the GUI Domain can depend on the Internationalization Domain
- FILE_STRUCTURE.md: I18nProvider.tsx, hooks/useTranslation.ts, scripts/build/check-locales.mjs; src/gui/hooks/ removed from Planned Items
- DIRECTORY_PURPOSES.md: src/gui/ files, public/locales/ reference rule, scripts/build/ files
- PHASES_IMPLEMENTATION_PLAN.md: Phase 3 In Progress

## Validation Result

- Windows 11 (2026-10-15): npm run check:locales, npm run typecheck and npm run lint report 0 errors; npm run dev and the built application (npm run build, npm start) switch between English, French and Hebrew; Hebrew is displayed right-to-left

---

# VERSION 0.1.32

Release Type:
GUI Foundation

Status:
Completed

Date:
2026-10-15

## Added

- Language persistence: the chosen language is saved in the user settings and restored at the next start (USER_SETTINGS_SPEC.md, General Settings)
- src/storage/SettingsStorage.ts: reads and writes settings.json in the user data folder (Windows: %APPDATA%\SlicyWeb); missing or invalid file gives the default preferences; an invalid field takes its default value; other top-level entries are kept; write through a temporary file and a rename
- src/schemas/UserPreferencesSchema.ts: Zod schemas of the user preferences (theme, language, units), partial update schema, default preferences (ApplicationConstants)
- StorageManager and StorageService: loadSettings/getSettings, saveSettings/updateSettings, resetSettings
- API_SPEC.md: SettingsIPC Channels (payloads and response data)
- USER_SETTINGS_SPEC.md: location and content of settings.json, reading rules

## Changed

- src/electron/ipc/SettingsIPC.ts: the five channels (settings:get, settings:update, settings:reset, settings:theme, settings:language) call StorageService instead of TODO stubs; payloads validated by UserPreferencesSchema (settings:update no longer casts the payload); responses carry the stored preferences in data.settings
- src/electron/main.ts: creates the settings storage (app.getPath("userData")/settings.json) and passes StorageService to SettingsIPC
- src/gui/components/I18nProvider.tsx: reads the saved language at start (settings:get) and saves each language change (settings:language); outside Electron nothing is saved
- src/types/UserPreferences.ts: Language limited to en, fr, he (DATA_SCHEMA.md, Language Values); es, de, it are Future Extensions
- FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md: SettingsStorage.ts, UserPreferencesSchema.ts

## Validation Result

- Windows 11 (2026-10-15): the application starts in the last chosen language; settings.json is created in %APPDATA%\SlicyWeb with the chosen language

---

# VERSION 0.1.33

Release Type:
GUI Foundation

Status:
Completed

Date:
2026-10-15

## Added

- src/gui/components/ui/resizable.tsx: shadcn/ui Resizable component (shadcn add resizable), on react-resizable-panels ^4.14.5
- @fontsource-variable/noto-sans-hebrew ^5.3.0: Hebrew font placed after Inter in the font stack (Inter has no Hebrew glyphs)
- Dark theme colors of GUI_SPEC.md (Color Philosophy) in the .dark variables of global.css; viewport, warning and success colors (bg-viewport, text-warning, text-success)
- Locale keys: project.none, object.noSelection, result.generated, result.outdated, panel.collapse, panel.expand (223 keys)
- KNOWN ISSUES: KI-014 (selection state duplicated between stores)

## Changed

- index.html: class "dark" on <html> (dark theme by default, GUI_SPEC.md, Visual Style)
- src/gui/MainLayout.tsx: main window layout with resizable panels; Object Panel (start side) and Properties Panel (end side) resizable and collapsible, their width kept when the window is resized; a collapsed panel stays visible as a 40 px bar with an expand button; sides swap in right-to-left
- src/gui/App.tsx: uses MainLayout; header with the application name and the temporary language buttons; viewport placeholder (#renderer-container)
- src/gui/sidebar/LeftSidebar.tsx: Object Panel content: objects of the object store with icon, name, visibility and lock state, selection on click; empty state
- src/gui/sidebar/RightSidebar.tsx: Properties Panel content: the nine sections of GUI_SPEC.md (Properties Sections) with the current selection or an empty state
- src/gui/sidebar/SidebarSection.tsx, src/gui/statusbar/StatusBar.tsx: texts from the dictionaries; colors from the theme variables; the status bar shows the nine fields of GUI_SPEC.md (Status Bar)
- src/gui/hooks/useTranslation.ts: LANGUAGE_NAME_KEYS shared by the header and the status bar
- DECISIONS.md (ADR-025), ARCHITECTURE_DECISION_MATRIX.md (ADM-022), TECH_STACK.md: Noto Sans Hebrew, react-resizable-panels 4
- GUI_SPEC.md (Font): Noto Sans Hebrew for Hebrew characters
- FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md: resizable.tsx; roles of MainLayout, sidebar and status bar files
- PHASES_IMPLEMENTATION_PLAN.md: Phase 3 progress

## Validation Result

- Windows 11 (2026-10-15): npm install, npm run check:locales (223 keys), npm run typecheck and npm run lint report 0 errors; in npm run dev both separators resize the panels, the panel buttons collapse and expand them, the panels swap sides in Hebrew, and Rendered Fonts shows Noto Sans Hebrew Variable for Hebrew text

---

# VERSION 0.1.34

Release Type:
GUI Foundation

Status:
Completed

Date:
2026-10-15

## Added

- src/gui/components/ui/menubar.tsx and dropdown-menu.tsx: shadcn/ui Menubar and Dropdown Menu components (shadcn add menubar, Base UI); no new dependency
- src/gui/menus/MenuBar.tsx: the nine menus of GUI_SPEC.md (File, Edit, View, Printer, Material, Filament, Tools, Language, Help) with their items and the shortcuts of GUI_SPEC.md (Keyboard Shortcuts, displayed only); Language changes the interface language; File > Exit closes the window; the other items are disabled until their phase
- src/gui/toolbars/Toolbar.tsx: the eleven buttons of GUI_SPEC.md (Toolbar Buttons) with Lucide icons, in four groups; disabled (aria-disabled, tooltip "Available in a later version") until their phase; Undo and Redo icons mirrored in right-to-left
- Locale keys: menu.title, toolbar.title (225 keys)

## Changed

- src/gui/App.tsx: header with the Menu Bar and the Toolbar (the temporary language buttons are removed); DirectionProvider (Base UI) receives the direction of the current language
- PHASES_IMPLEMENTATION_PLAN.md (Phase 3): Top Menu and Toolbar follow GUI_SPEC.md (nine menus, eleven buttons); actions not available in Phase 3 are visible and disabled
- FILE_STRUCTURE.md: src/gui/menus/MenuBar.tsx, src/gui/toolbars/Toolbar.tsx, menubar and dropdown-menu components; src/gui/menus/ and src/gui/toolbars/ removed from Planned Items
- DIRECTORY_PURPOSES.md, TECH_STACK.md: menu and toolbar files; Base UI DirectionProvider


## Validation Result

- Windows 11 (2026-10-15): npm run check:locales (225 keys), npm run typecheck and npm run lint report 0 errors; npm run build succeeds; the nine menus open, only Exit and the three languages are active; Language changes the whole interface and closes the menu; the toolbar tooltips are shown in the three languages; File > Exit closes the window

---

# VERSION 0.1.35

Release Type:
Phase Closure

Status:
Completed

Date:
2026-10-15

## Changed

- components.json: "rtl": true (shadcn migrate rtl)
- src/gui/components/ui/button.tsx, resizable.tsx, menubar.tsx, dropdown-menu.tsx: left and right classes replaced by logical classes (ms, me, ps, pe, start, end) by shadcn migrate rtl; in Hebrew the check mark of the Language menu is on the right and the shortcuts on the left; submenus open on the inline end side; project headers kept
- DECISIONS.md (ADR-025), TECH_STACK.md, DIRECTORY_PURPOSES.md: right-to-left support of the shadcn/ui components
- PHASES_IMPLEMENTATION_PLAN.md: Phase 3 - GUI Foundation Completed, with the validation result; theme switching and the notification area (ROADMAP.md, Phase 1) left to the phases that provide them

## Added

- KNOWN ISSUES: KI-015 (unused GUI components with hardcoded English text), KI-016 (preload bridge open to any IPC channel; no unsubscribe for on())


## Validation Result

- Windows 11 (2026-10-16): npm run typecheck and npm run lint report 0 errors; in Hebrew the check mark of the Language menu is on the right and the shortcuts are against the left edge of the menu; in English and French the shortcuts stay on the right

---

# VERSION 0.1.36

Release Type:
3D Viewport

Status:
Completed

Date:
2026-10-16

## Added

- Technical Phase 4 - 3D Viewport
- DECISIONS.md: ADR-028 (viewport coordinate system: mm, X right, Y back, Z up, origin at the center of the build plate; no build plate without a selected printer; the GUI Domain depends on the Viewport Domain, not the reverse); ARCHITECTURE_DECISION_MATRIX.md: ADM-024
- src/renderer/helpers/WorkspaceHelpers.ts: grid on Z = 0 with adaptive spacing (1 to 100 mm, lines at least 10 pixels apart, one major line out of five), axes at the origin always visible (X red, Y green, Z blue), build plate and build volume limits sized from the build volume of the selected printer
- src/state/viewportStore.ts: projection (perspective, orthographic) and requested view preset
- src/constants/ViewportConstants.ts: background #252526 (GUI_SPEC.md), default workspace 400 x 400 mm, grid, colors and camera values
- Locale key viewport.unavailable (message when WebGL is not available); viewport.placeholder removed (225 keys)
- KNOWN ISSUES: KI-017 (unit and order of rotation not defined in the Transform Schema)

## Changed

- src/renderer/CameraManager.ts: perspective and orthographic cameras with Z up; view presets framing the workspace or the build volume; projection change keeping the point of view; controls (OrbitControls): wheel zoom towards the cursor, middle button pan, right button rotate, left button left free for selection, damping; pixels per millimeter for the grid spacing
- src/renderer/RendererManager.ts: uses the camera of CameraManager instead of its own; background color of GUI_SPEC.md; canvas positioned over its container; resize ignores an empty container
- src/renderer/SceneRenderer.ts: start() accepts a frame callback (camera damping, grid spacing)
- src/gui/viewport/Viewport.tsx: builds the viewport (renderer, camera, lights, workspace helpers, render loop); follows its container size (ResizeObserver: window, side panels), the selected printer (printer store), the View menu (viewport store) and the Home key (Reset View); shows a message when WebGL is not available; receives its translated texts from the GUI
- src/gui/App.tsx: the viewport replaces the placeholder
- src/gui/menus/MenuBar.tsx: View menu active: Perspective and Orthographic as a choice, Top, Bottom, Front, Back, Left, Right, Isometric, Reset View
- DATA_SCHEMA.md 3.2.0: Transform Schema states the coordinate system of position (ADR-028); no field change
- GUI_SPEC.md (Build Plate): no plate without a selected printer, default workspace, coordinate system
- DOMAINS_DEPENDENCY_MATRIX.md: GUI Domain can depend on the Viewport Domain; Viewport Domain owns src/renderer/, src/gui/viewport/ and ViewportConstants.ts, can depend on Scene, State Management and Internationalization, and cannot depend on the GUI Domain
- FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md: WorkspaceHelpers.ts, viewportStore.ts, ViewportConstants.ts; roles of the renderer files; src/renderer/helpers/ removed from Planned Items
- PHASES_IMPLEMENTATION_PLAN.md: Phase 4 In Progress
- KNOWN ISSUES: KI-015 updated (Viewport.tsx is used; Renderer.ts is unused and duplicates RendererManager)
- PASSATION.md: working rules (Windows PowerShell, no git status, check of the GitHub upload)


## Validation Result

- Windows 11 (2026-10-16): npm run check:locales (225 keys), npm run typecheck and npm run lint report 0 errors; grid and axes displayed; zoom, pan and rotation work and are smooth; all View menu items work; Home resets the view; resizing and collapsing the side panels do not distort the viewport; npm run build succeeds (warning: renderer bundle larger than 500 kB, see 0.1.37) and npm start opens the application

---

# VERSION 0.1.37

Release Type:
Phase Closure

Status:
Completed

Date:
2026-10-16

## Changed

- vite.config.mts: build.chunkSizeWarningLimit 1500 kB; the renderer bundle includes Three.js (about 950 kB) and is loaded from disk by Electron
- DECISIONS.md (ADR-025): bundle size warning limit
- PHASES_IMPLEMENTATION_PLAN.md: Phase 4 - 3D Viewport Completed, with the validation result

## Validation Result

- Windows 11 (2026-10-16): npm run build succeeds without the bundle size warning; npm run lint reports 0 errors

---

# VERSION 0.1.38

Release Type:
Security

Status:
Completed

Date:
2026-10-16

## Added

- src/electron/ipc/IpcChannels.ts: allow list of the IPC channels the renderer may use: INVOKE_CHANNELS (the 22 channels registered with ipcMain.handle), SEND_CHANNELS and RECEIVE_CHANNELS (none yet)
- scripts/build/check-ipc-channels.mjs and npm script check:ipc: checks that INVOKE_CHANNELS matches the ipcMain.handle registrations of src/electron/ipc/
- API_SPEC.md: Allowed IPC Channels

## Changed

- src/electron/preload.ts: invoke() rejects a channel outside the allow list; send() and on() throw an error for such a channel; on() returns a function that removes its listener; the callback of on() receives the data only, not the Electron event
- FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md: IpcChannels.ts, check-ipc-channels.mjs
- PHASES_IMPLEMENTATION_PLAN.md: KI-016 resolved

## Fixed

- KI-016 resolved (preload bridge open to any IPC channel; no unsubscribe for on())

## Validation Result

- Windows 11 (2026-10-16): npm run check:ipc (22 invoke channels), npm run check:locales (225 keys), npm run typecheck and npm run lint report 0 errors; in the console, window.slicyWeb.invoke("fs:readFile") is refused with "IPC channel not allowed: fs:readFile"

---

# VERSION 0.1.39

Release Type:
Security

Status:
Completed

Date:
2026-10-16

## Added

- Content Security Policy of the renderer page, added to index.html by vite.config.mts (plugin slicyweb-content-security-policy): strict policy for the built application (only files of the application, no inline script, no eval, no network access); development policy for npm run dev (inline script of React Fast Refresh, style elements of Vite, WebSocket of hot reload on localhost, no eval)
- SECURITY_SPEC.md: Renderer Content Security Policy

## Changed

- SECURITY_SPEC.md (IPC Security Rules): reference to the IPC allow list
- DECISIONS.md (ADR-025): Content Security Policy in vite.config.mts

## Fixed

- Electron Security Warning "Insecure Content-Security-Policy" in npm run dev: the page had no Content Security Policy

## Validation Result

- Windows 11 (2026-10-16): npm run dev shows no Content Security Policy warning or violation; npm run build and npm start: two fonts refused by font-src 'self' (Noto Sans Hebrew cyrillic-ext and greek-ext subsets, 1.2 kB each, inlined by Vite as data: URLs), fixed in 0.1.40

---

# VERSION 0.1.40

Release Type:
Security

Status:
Completed

Date:
2026-10-16

## Fixed

- Built application: two font files of Noto Sans Hebrew (cyrillic-ext and greek-ext subsets, 1.2 kB each) were inlined by Vite as data: URLs and refused by the Content Security Policy (font-src 'self'). vite.config.mts: build.assetsInlineLimit 0, every asset is a file of the application; the policy stays strict

## Changed

- SECURITY_SPEC.md (Renderer Content Security Policy): built assets are never inlined as data: URLs

## Validation Result

- Windows 11 (2026-10-16): npm run build writes the small Noto Sans Hebrew font as a file (the cyrillic-ext and greek-ext subsets have the same content, Vite writes one file); npm start shows no Content Security Policy violation; npm run lint reports 0 errors

---

# VERSION 0.1.41

Release Type:
Model Import

Status:
Completed

Date:
2026-10-16

## Added

- Technical Phase 5 - Model Import started: decisions recorded before implementation
- DECISIONS.md: ADR-029 (files read in the renderer, parsed in a Web Worker with progress; imported objects centered on the origin at Z = 0; Import Domain depends on Scene Domain; one store per selection); ARCHITECTURE_DECISION_MATRIX.md: ADM-025
- DIRECTORY_PURPOSES.md (src/state/): Selection Reference table

## Changed

- src/state/sceneStore.ts: keeps the scene only; selectedObject, setSelectedObject and clearSelection removed (objectStore.selectedObjectId is the reference)
- DOMAINS_DEPENDENCY_MATRIX.md: the Scene Domain no longer depends on the Import Domain (circular dependency removed); the Import Domain keeps its dependency on the Scene Domain
- FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md: appStore.ts removed, sceneStore.ts role
- PHASES_IMPLEMENTATION_PLAN.md: Phase 5 In Progress, with its decisions

## Removed

- src/state/appStore.ts: its four selections (printer, material, filament, preset) duplicated printerStore, materialStore, filamentStore and presetStore; it was not used

## Fixed

- KI-014 resolved (selection state duplicated between stores)

## Validation Result

- Windows 11 (2026-10-16): npm run typecheck and npm run lint report 0 errors; npm run dev starts, the interface is unchanged; src/state/appStore.ts removed locally and on GitHub

---

# VERSION 0.1.42

Release Type:
Model Import

Status:
Completed

Date:
2026-10-16

## Added

- STL import (Technical Phase 5): File > Import STL and the toolbar Import button open the system file dialog (several files at once); STL files can be dropped in the viewport (GUI_SPEC.md, Drag And Drop)
- src/importer/StlParser.ts: binary and ASCII STL parser without DOM; format detection (size of the binary data first, then "solid" with facets); validation of SECURITY_SPEC.md (empty file, truncated data, triangle count, malformed facet, no triangle, non finite coordinates) with the codes STL_002 and STL_003; normals recomputed from the vertices; bounds, volume and surface area
- src/importer/workers/stlParser.worker.ts: Web Worker running the parser, with progress messages (ADR-029)
- src/importer/ImportError.ts: import errors with their code
- src/scene/GeometryRegistry.ts, src/scene/SceneIntegration.ts: geometry of the scene objects; registration of an imported model, centered on the origin and placed at Z = 0, with its Model Geometry (width, depth, height, volume, surface area) and Mesh Statistics; the new object is selected
- src/services/ImportService.ts, src/state/importStore.ts: files imported one after the other; progress, success and errors for the GUI
- src/renderer/ObjectRenderer.ts: one mesh per object in the viewport; selected object in the accent color
- src/gui/import/: file dialog, drop zone, import status over the viewport (progress bar, confirmation, translated error message that stays until closed)
- src/gui/sidebar/objectNames.ts: display names, "cube (1)", "cube (2)" for objects from files with the same name
- Locale keys import.* (237 keys)
- IMPORT_EXPORT_SPEC.md: Import Error Codes, Import Progress And Placement
- KNOWN ISSUES: KI-018 (import errors without code in ERROR_CODES_SPEC.md)

## Changed

- src/importer/STLImporter.ts: reads the file with progress and parses it in the Web Worker (three.js STLLoader no longer used)
- src/importer/ImportManager.ts: import workflow with errors and codes; registers the objects in the scene; 3MF refused with "available in a later version" until the 3MF step
- src/importer/FileValidator.ts: getMaxFileSize()
- src/gui/viewport/Viewport.tsx: displays the scene objects (ObjectRenderer, object store)
- src/renderer/LightingManager.ts: directional light from the front right above the plate (Z up), ambient light 0.8
- src/gui/menus/MenuBar.tsx: File > Import STL active; src/gui/toolbars/Toolbar.tsx: Import active (STL)
- src/gui/App.tsx: the viewport is wrapped in the import drop zone
- src/gui/sidebar/LeftSidebar.tsx, RightSidebar.tsx, src/gui/statusbar/StatusBar.tsx: display names of the objects
- src/constants/ViewportConstants.ts: object colors
- vite.config.mts, SECURITY_SPEC.md: worker-src 'self' in the Content Security Policy (both modes)
- DOMAINS_DEPENDENCY_MATRIX.md: Service Domain can depend on the Import Domain
- API_SPEC.md: the import does not use the import:* IPC channels (ADR-029)
- FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md: new files and src/gui/import/
- PHASES_IMPLEMENTATION_PLAN.md: Phase 5 progress

## Validation Result

- Windows 11 (2026-10-16): STL files imported, centered on the build plate; 3MF refused with "available in a later version"; same behavior with npm run build and npm start (Web Worker in the built application); src/gui/import/ and src/importer/workers/ on GitHub. Objects cannot be moved yet and overlap at the center: expected (ADR-029; moving objects is Phase 6 - Transform System)

---

# VERSION 0.1.43

Release Type:
Model Import

Status:
Completed

Date:
2026-10-16

## Added

- 3MF import (Technical Phase 5): File > Import 3MF and the toolbar Import button (STL and 3MF) open the system file dialog; 3MF files can be dropped in the viewport
- DECISIONS.md: ADR-030 (3MF parsed with fflate and fast-xml-parser in the Web Worker, not with the 3MFLoader of three.js; layout of the file kept); ARCHITECTURE_DECISION_MATRIX.md: ADM-026
- Dependencies: fflate (ZIP archive) and fast-xml-parser (XML), MIT licenses
- src/importer/ThreeMFParser.ts: 3MF parser without DOM; package and relationships; XML checked with XMLValidator, then read tag by tag without XML tree; units converted to millimeters; build item and component transforms; Production extension (model parts 3D/Objects/*.model of Bambu Studio and OrcaSlicer); objects of type "other" not imported; mirror transforms keep the normals outward; codes MF_002 and MF_003
- src/importer/workers/threeMfParser.worker.ts: Web Worker running the 3MF parser, with progress messages
- src/importer/ImportRunner.ts: file reading with progress and parser worker, shared by the STL and 3MF importers
- SECURITY_SPEC.md: how the 3MF import applies the 3MF rules; Archive Extraction Limits (only the needed parts decompressed; 500 MB per part, 1 GB in total, checked before decompression; 20 million triangles)
- IMPORT_EXPORT_SPEC.md: 3MF Reading; codes MF_001 to MF_003; 3MF placement
- Locale keys import.error.MF_001, MF_002, MF_003, MF_TOO_LARGE (240 keys)
- KNOWN ISSUES: KI-019 (several build plates of a Bambu Studio file), KI-020 (3MF object names and metadata not kept)

## Changed

- src/importer/ThreeMFImporter.ts: reads the file with progress and parses it in the Web Worker (placeholder replaced)
- src/importer/STLImporter.ts: uses ImportRunner.ts (same behavior)
- src/importer/StlParser.ts: TriangleCollector exported for the 3MF parser, with the error code of the format
- src/importer/ImportManager.ts: 3MF files imported; one object per build item
- src/scene/SceneIntegration.ts: registerImportedObjects, the objects of one file keep their layout, the group centered on the origin at Z = 0; the first object is selected; vertex count of the mesh statistics given by the parser (3MF)
- src/importer/ImportError.ts: reason MF_TOO_LARGE (3MF content over the extraction limits); MF_NOT_AVAILABLE removed
- src/gui/menus/MenuBar.tsx: File > Import 3MF active; src/gui/toolbars/Toolbar.tsx: Import accepts STL and 3MF; src/gui/import/openImportDialog.ts: accepted extensions
- Locale key import.dropHint: STL or 3MF
- TECH_STACK.md: STL Support (project parser, STLLoader not used since 0.1.42) and 3MF Support (fflate, fast-xml-parser)
- IMPORT_EXPORT_SPEC.md (Unit Conversion): micron and foot for 3MF files
- FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md: new files
- PHASES_IMPLEMENTATION_PLAN.md: Phase 5 progress

## Removed

- Locale key import.error.MF_NOT_AVAILABLE

## Validation Result

- Windows 11 (2026-10-17): npm install fflate@0.8.3 fast-xml-parser@5.11.2; npm run check:locales (240 keys), npm run check:ipc (22 channels), npm run typecheck and npm run lint report 0 errors; orca-badge.3mf imported; zip-bomb.3mf, bad-xml.3mf and not-zip.3mf refused with their translated message, in npm run dev and in the built application (npm run build, npm start); package.json and package-lock.json on GitHub with the two dependencies

---

# VERSION 0.1.44

Release Type:
Model Import

Status:
Completed

Date:
2026-10-17

## Added

- ERROR_CODES_SPEC.md 2.1.0: Import Errors IMP_001 (Unsupported File Format) and IMP_002 (File Too Large); MF_004 (3MF Content Too Large, archive extraction limits)
- PASSATION.md: decision rule (options marked "Recommended" applied without asking, except for data and file formats, security, choices visible to the user, removal of code or features, contradictions between documents of the same priority; listed in each lot under "Décisions prises seul")
- Technical Phase 5 - Model Import closed (PHASES_IMPLEMENTATION_PLAN.md: validation result)

## Changed

- src/importer/ImportError.ts, ImportManager.ts, ThreeMFParser.ts: codes IMP_001, IMP_002 and MF_004 replace the reasons UNSUPPORTED_FORMAT, FILE_TOO_LARGE and MF_TOO_LARGE
- Locale keys import.error.UNSUPPORTED_FORMAT, FILE_TOO_LARGE and MF_TOO_LARGE renamed import.error.IMP_001, IMP_002 and MF_004 (same texts, 240 keys)
- ERROR_CODES_SPEC.md: STL_004 reserved, not used (no STL format has a version)
- IMPORT_EXPORT_SPEC.md (Import Error Codes), SECURITY_SPEC.md (Archive Extraction Limits), DIRECTORY_PURPOSES.md: codes
- PHASES_IMPLEMENTATION_PLAN.md: Phase 5 Completed

## Fixed

- KI-018 resolved (import refusals without code in ERROR_CODES_SPEC.md)

## Validation Result

- Windows 11 (2026-10-17): npm run check:locales (240 keys), npm run check:ipc (22 channels), npm run typecheck and npm run lint report 0 errors; a .txt file refused with "unsupported format", zip-bomb.3mf with "too large"; bambu-pa-line.3mf (8 thin lines in 2 columns), layout.3mf (3 cubes in a row, the last one raised) and cube-inch.3mf (254 mm cube) imported; files on GitHub

---

# VERSION 0.1.45

Release Type:
Security

Status:
Completed

Date:
2026-10-17

## Added

- src/importer/ZipReader.ts: ZIP reader of the 3MF import; central directory (data descriptor, Zip64), declared sizes checked before decompression, parts decompressed by chunks of 16 kB with the Inflate stream of fflate and stopped as soon as they produce more than their declared size; encrypted parts, unknown compression methods, duplicate names and offsets outside the file refused
- Cancel button for each import waiting or in progress (src/gui/import/ImportStatus.tsx, ImportService.cancel): the reading is aborted or the parser worker is terminated at once, nothing is added to the scene, the next file starts
- src/importer/ImportError.ts: ImportCancelledError (cancel, not an error)
- Locale key import.cancel (241 keys)
- PASSATION.md rewritten: rules, current state, lots 1 to 42, decisions, remaining work

## Changed

- src/importer/ThreeMFParser.ts: the archive is read by ZipReader.ts instead of fflate unzipSync; progress during the decompression
- src/importer/ImportRunner.ts, STLImporter.ts, ThreeMFImporter.ts, ImportManager.ts, src/services/ImportService.ts: cancel signal (AbortSignal)
- DECISIONS.md (ADR-030): amendment; ARCHITECTURE_DECISION_MATRIX.md (ADM-026), TECH_STACK.md (3MF Support), SECURITY_SPEC.md (Archive Extraction Limits), IMPORT_EXPORT_SPEC.md (Import Error Codes, Import Progress And Placement), FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md

## Fixed

- A 3MF file whose ZIP header declares a small size for a part that inflates to gigabytes was refused (MF_003) with bounded memory, but only after inflating all the data: 47 s for 3 GB, hours for larger files. It is now refused after the first chunk (0.2 s)
- A part with a data descriptor (Bambu Studio) whose data contains the bytes of the data descriptor signature is read correctly (checked with a test file; the streaming Unzip of fflate cut it)

## Validation Result

- Windows 11 (2026-10-18): bombe-annonce-1ko.3mf and bombe-annonce-400mo.3mf refused ("the 3MF file is corrupted"); bit3-fausse-signature.3mf imported (one cube); Cancel works (nothing added, the next file starts); a 3MF file exported by the user imported; console: only the expected import errors, no Content Security Policy violation; files on GitHub
- After Cancel, the line disappears without message (choice confirmed by Noam)
- Windows 11 (2026-10-18): npm run build writes both parser workers (stlParser.worker, threeMfParser.worker) in dist/renderer/assets; npm start opens the application

---

# VERSION 0.1.46

Release Type:
GUI Foundation

Status:
Completed

Date:
2026-10-18

## Changed

- public/locales/he.json: import.cancel "בטל" instead of "ביטול" (Noam)

## Validation Result

- Windows 11 (2026-10-18): files on GitHub

---

# VERSION 0.1.47

Release Type:
Transform System

Status:
Completed

Date:
2026-10-18

## Added

- Technical Phase 6 - Transform System started
- DECISIONS.md: ADR-031 (meaning of the transform: rotation in degrees, right-hand rule, around the plate axes X then Y then Z; scale along the object axes, applied first; pivot and position at the center of the base defined at import; object placed back on the plate after each rotation or scale; 3MF export transform); ARCHITECTURE_DECISION_MATRIX.md: ADM-027
- DATA_SCHEMA.md 3.3.0: Transform Rules (Transform Schema); conversion at export (3MF build item transform)
- src/scene/ObjectTransform.ts: matrix of an object, lowest point, placement on the plate, 3MF export transform
- Vitest 5.0.3 (development dependency, TECH_STACK.md), vitest.config.mts, npm script test; tests/unit/scene/ObjectTransform.test.ts (7 tests, among them: a cube stretched to 200 % along X, then turned +90° around Z, is long along Y)

## Changed

- src/renderer/ObjectRenderer.ts: applies the full transform (scale, rotation, position)
- tsconfig.json: tests/ and vitest.config.mts type-checked; npm script lint: tests/ and vitest.config.mts linted
- TECH_STACK.md (Testing Framework, Vitest), FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md, PHASES_IMPLEMENTATION_PLAN.md (Phase 6 In Progress)

## Fixed

- KI-017 resolved (unit and order of rotation not defined in the Transform Schema)

## Validation Result

- Windows 11 (2026-10-18): npm install -D vitest@5.0.3; scripts test and lint added (npm pkg set with a value containing a space fails in PowerShell; done with node -e); npm test: 7 tests passed; npm run check:locales (241 keys), npm run check:ipc (22 channels), npm run typecheck and npm run lint report 0 errors; npm run dev: nothing changed on screen; files on GitHub
- tests/README.md and tests/unit/README.me removed on GitHub by Noam (placeholders of folders that are no longer empty)

---

# VERSION 0.1.48

Release Type:
Transform System

Status:
Completed

Date:
2026-10-18

## Added

- Transform section of the Properties Panel (src/gui/sidebar/TransformSection.tsx): position X and Y in mm, position Z shown and computed (the object always stands on the plate), rotation X, Y, Z in degrees, scale X, Y, Z in % with a lock that keeps the proportions (on by default), size X, Y, Z in mm linked to the scale; Reset Position, Reset Rotation, Reset Scale, Center On Bed (GUI_SPEC.md, Transform Section, Transform Actions)
- src/services/TransformService.ts: the only way to change the transform of an object; refuses values that are not finite and scales of 0.1 % or less; places the object on the plate; undo and redo will be recorded there
- src/scene/ObjectTransform.ts: worldBounds (bounding box on the plate)
- tests/unit/services/TransformService.test.ts (7 tests)
- Locale keys transform.position, rotation, size, keepProportions, onPlate, resetPosition, resetRotation, resetScale, centerOnBed, unit.mm, unit.degree, unit.percent (253 keys)

## Changed

- src/gui/sidebar/RightSidebar.tsx: the Transform section shows TransformSection for the selected object
- DOMAINS_DEPENDENCY_MATRIX.md: the Service Domain can depend on the Scene Domain (TransformService)
- GUI_SPEC.md: details of the Transform section and of the Transform Actions; Move Gizmo along X and Y only; Rotate Gizmo free, by 15 degrees with Shift
- PASSATION.md: commands with a value containing a space (npm pkg set) replaced by node -e
- FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md, PHASES_IMPLEMENTATION_PLAN.md

## Validation Result

- Windows 11 (2026-10-18): npm run check:locales (253 keys), npm run typecheck and npm run lint report 0 errors, npm test: 14 tests passed; files on GitHub
- A rotation changes position Z by itself (the object stays on the plate); the lock keeps the proportions; a size in mm updates the scale; Hebrew unit "מ״מ" approved; console: only the React DevTools message
- Reported: a value typed in Position X without Enter, then Escape, stayed in the field (fixed in 0.1.49)

---

# VERSION 0.1.49

Release Type:
Transform System

Status:
Completed

Date:
2026-10-18

## Added

- src/renderer/ObjectInteraction.ts: left mouse in the viewport; a click on an object selects it, a click in the empty space clears the selection; pressing on an object and dragging moves it on the build plate (X, Y); the move starts after 4 pixels (DRAG_THRESHOLD_PX), so a selection click never moves the object and a drag in the empty space keeps the selection
- src/renderer/TransformGizmo.ts: Move (X, Y), Rotate (rings X, Y, Z of the plate, by 15 degrees with Shift) and Scale (one axis or uniform) gizmos of the selected object, with TransformControls of Three.js; each change goes through TransformService
- Shortcuts G, R, S (mode of the gizmo, read by key position, so they work with any keyboard layout) and ESC (clears the selection) in the viewport; not active while a text field has the focus
- Toolbar Move, Rotate, Scale: choose the mode of the gizmo; the active button is shown pressed
- Edit > Deselect All active
- src/state/viewportStore.ts: transformMode (Move by default); src/constants/ViewportConstants.ts: ROTATION_SNAP_DEGREES, DRAG_THRESHOLD_PX

## Changed

- src/renderer/ObjectRenderer.ts: object under the pointer (pick); src/renderer/CameraManager.ts: the camera controls are turned off while a gizmo is dragged
- src/gui/viewport/Viewport.tsx: gizmo, selection and drag; the change callback is given by App.tsx (the Viewport Domain does not depend on the Service Domain)
- GUI_SPEC.md (Toolbar Buttons, Viewport Controls, Rotate Gizmo, Scale Gizmo, Keyboard Shortcuts), FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md, PHASES_IMPLEMENTATION_PLAN.md, PASSATION.md

## Fixed

- Transform section: Escape in a field restores the previous value and keeps the selection, on every engine (the restore no longer depends on the order of the blur and key events)

## Validation Result

- Windows 11 (2026-10-19): a click on the cube selects it and the cube can be dragged; a click in the empty space clears the selection; keys R and S, then the toolbar button Move, change the mode and the button is highlighted; a rotation keeps the object on the plate; the Scale gizmo enlarges and reduces
- Reported, corrected in 0.1.50: the Scale gizmo ignored the lock of the scale; the mode buttons were not found; too many handles on the Scale gizmo; Transform section to adapt to the mode
- releases/README.me, scripts/README.me, scripts/build/README.me, scripts/release/README.me removed on GitHub by Noam (misnamed placeholders)

---

# VERSION 0.1.50

Release Type:
Transform System

Status:
Completed

Date:
2026-10-19

## Added

- src/gui/toolbars/TransformModeBar.tsx: buttons Move, Rotate, Scale over the 3D viewport (top, start side), active tool highlighted (existing keys transform.title, transform.move, transform.rotate, transform.scale; 253 keys)
- src/state/viewportStore.ts: keepProportions, the lock of the scale shared by the Transform section and the Scale gizmo (on by default)

## Changed

- src/renderer/TransformGizmo.ts: Scale gizmo with one handle per axis, X on the right, Y in front, Z on top, and the center handle; plane handles removed
- src/gui/sidebar/TransformSection.tsx: rows and actions by mode of the gizmo (Move: Position, Scale, Reset Position, Center On Bed, Reset Scale; Rotate: Rotation, Reset Rotation; Scale: Scale, Size, Reset Scale); the lock is read from the viewport store
- src/gui/toolbars/Toolbar.tsx: active mode highlighted in the accent color of the application (primary)
- GUI_SPEC.md (Toolbar Buttons, Scale Gizmo, Transform Section), FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md, PHASES_IMPLEMENTATION_PLAN.md, PASSATION.md

## Fixed

- Scale gizmo: with the lock closed, an axis handle changed that axis only; it now scales the three axes by the same factor, as the Transform section

## Validation Result

- Windows 11 (2026-10-19): npm run check:locales (253 keys), npm run check:ipc (22 channels), npm run typecheck and npm run lint report 0 errors, npm test: 14 tests passed; console without error; lots 46 and 47 on GitHub
- Scale: lock closed, uniform; lock open, one axis only; Transform section by mode; in Hebrew, the mode buttons are at the top right of the viewport; a click with a 2 px jiggle selects without moving
- Reported, changed in 0.1.51: the mode buttons were shown twice (toolbar and viewport); the gizmo rotation kept the object on the plate during the gesture and did not turn around its center

---

# VERSION 0.1.51

Release Type:
Transform System

Status:
Completed

Date:
2026-10-19

## Added

- tests/unit/services/TransformService.test.ts: a cube of 20 mm imported at X = 0, Y = 0, turned 90° around X: position X = 0, Y = 0 kept, Z = 10, standing on the plate (test asked by Noam); free rotation during a gesture, placed on the plate at the end (16 tests)
- KNOWN ISSUES: KI-021 (sunk objects, partly under the plate)

## Changed

- DATA_SCHEMA.md 3.4.0 (Transform Rules): the local origin of an object is the center of its bounding box at import (X, Y and Z), no longer the center of its base; the object turns around its center; position is the place of its center (position Z = height of the center); decision of Noam (option B)
- DECISIONS.md: amendment of ADR-031; ARCHITECTURE_DECISION_MATRIX.md (ADM-027); IMPORT_EXPORT_SPEC.md (Import Progress And Placement)
- src/scene/SceneIntegration.ts: geometry stored relative to the center of the object; position of the center (a cube of 20 mm is imported at Z = 10)
- src/renderer/TransformGizmo.ts, src/services/TransformService.ts (apply, option live): with the Rotate gizmo, the object turns freely around its center during the gesture and may go under the plate for a moment; on release it is placed back on the plate (only Z changes), as in Bambu Studio and OrcaSlicer
- src/gui/toolbars/Toolbar.tsx: Move, Rotate, Scale removed from the toolbar (they stay over the viewport); locale keys toolbar.move, toolbar.rotate, toolbar.scale removed (250 keys)
- src/gui/toolbars/TransformModeBar.tsx: buttons grayed out without selection; src/gui/viewport/Viewport.tsx: keys G, R, S active only with a selection
- tests/unit/scene/ObjectTransform.test.ts: test cube with its local origin at its center
- GUI_SPEC.md (Toolbar Buttons, Rotate Gizmo, Transform Section, Keyboard Shortcuts), FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md, PHASES_IMPLEMENTATION_PLAN.md, PASSATION.md

## Validation Result

- Windows 11 (2026-10-20): npm run check:locales (250 keys), npm run check:ipc (22 channels), npm run typecheck and npm run lint report no errors, npm test: 16 tests passed (ObjectTransform 7, TransformService 9); files on GitHub
- External review: transform formulas and 3MF export matrix checked, correct
- Windows 11 (2026-10-20, reported with lot 49): free rotation with the gizmo then placement on release, Position Z = half the height, mode buttons grayed out without selection: OK

---

# VERSION 0.1.52

Release Type:
Transform System

Status:
Completed

Date:
2026-10-20

## Added

- Undo and redo of the transform changes (UNDO_REDO_SPEC.md; decisions of Noam): fields of the Transform section, Reset and Center On Bed, gizmos, drag on the plate; a gesture (drag on the plate, drag of a handle of a gizmo) is one action; the object of the action undone or redone is selected; selection changes are not recorded
- src/state/historyStore.ts (undo and redo stacks, History Entry Schema), src/constants/HistoryConstants.ts (MAX_HISTORY_SIZE = 50)
- src/services/TransformService.ts: each change recorded; beginGesture, endGesture, undo, redo, clearHistory (project closed or opened, Phase 13)
- Toolbar Undo and Redo, Edit > Undo and Edit > Redo: active, disabled while their history is empty
- src/gui/hooks/useUndoRedoShortcuts.ts: Ctrl+Z, Ctrl+Y, Ctrl+Shift+Z (Cmd on macOS); in a text field, the shortcuts undo the typing only
- tests/unit/services/UndoRedo.test.ts (7 tests; 23 tests in total)

## Changed

- src/renderer/TransformGizmo.ts, src/renderer/ObjectInteraction.ts, src/gui/viewport/Viewport.tsx, src/gui/App.tsx: start and end of a gesture sent to TransformService
- UNDO_REDO_SPEC.md 2.1.0: 50 actions (decision of Noam, previously 100); implementation status of Phase 6 (transforms only); selection on undo; shortcuts in a text field; history entry of Phase 6
- GUI_SPEC.md (Edit Menu, Toolbar Buttons, Keyboard Shortcuts: CTRL + SHIFT + Z), FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md (src/transform/HistoryManager.ts and UndoRedoManager.ts marked not used), PHASES_IMPLEMENTATION_PLAN.md, PASSATION.md

## Validation Result

- Windows 11 (2026-10-20): npm run check:locales (250 keys), npm run check:ipc (22 channels), npm run typecheck and npm run lint report no errors, npm test: 23 tests passed (ObjectTransform 7, UndoRedo 7, TransformService 9; the message "Undo or redo: object not found" is expected); files on GitHub
- History size kept at 50 actions (Noam)
- Not reported: the manual controls of undo and redo; asked again with lot 50

---

# VERSION 0.1.53

Release Type:
Transform System

Status:
Completed

Date:
2026-10-20

## Added

- Selection of several objects (GUI_SPEC.md, Multi Selection; decisions of Noam): Ctrl+click (Cmd+click) on an object, in the 3D viewport or in the Object Panel, adds it to the selection or removes it; Ctrl+A and Edit > Select All select all the objects; a click in the empty space clears the selection
- src/state/objectStore.ts: selectedObjectIds (selectedObjectId is the last object added), selectObjects, toggleObjectSelection, selectAllObjects
- Group of objects: moved, turned around its center and scaled uniformly around its center, with the gizmo (at the center of the group) or by dragging one of its objects; each object placed back on the plate after a rotation or a scale; one undo action per change of the group
- Transform section with several objects: acts like the gizmo on the group (Position = center of the group; Rotation relative, back to 0; Scale 100 % = size of the group, lock closed; Size = size of the group); Reset Position and Center On Bed center the group; Reset Rotation and Reset Scale reset each object
- src/scene/ObjectTransform.ts: groupBounds, boundsCenter, rotateAroundPoint, scaleAroundPoint; src/services/TransformService.ts: applyMany, groupInfo, moveGroup, centerGroupOnBed, rotateGroup, scaleGroup, setGroupSize, resetGroupRotation, resetGroupScale; beginGesture takes several objects
- src/gui/hooks/useSelectAllShortcut.ts (Ctrl+A, not in a text field)
- Locale key object.multipleSelected ("{count} objects selected"; 251 keys)
- tests/unit/services/GroupTransform.test.ts (10 tests; 33 tests in total)
- KNOWN ISSUES: KI-022 (selection with a rectangle and Shift+click)

## Changed

- src/renderer/TransformGizmo.ts, src/renderer/ObjectInteraction.ts, src/renderer/ObjectRenderer.ts, src/gui/viewport/Viewport.tsx, src/gui/App.tsx: one object or a group (transforms by objectId)
- src/gui/sidebar/LeftSidebar.tsx, RightSidebar.tsx, TransformSection.tsx, src/gui/statusbar/StatusBar.tsx, src/gui/menus/MenuBar.tsx: several objects selected
- GUI_SPEC.md (Multi Selection, Scale Gizmo, Transform Section, Keyboard Shortcuts), UNDO_REDO_SPEC.md (Multiple Object Transformations), FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md, PHASES_IMPLEMENTATION_PLAN.md, PASSATION.md

## Validation Result

- Windows 11 (2026-10-20): npm run check:locales (251 keys), npm run check:ipc (22 channels), npm run typecheck and npm run lint report no errors, npm test: 33 tests passed; Ctrl+click and Ctrl+A OK; console without error
- Requested next (Noam): selection with a rectangle in the 3D viewport, Shift+click in the Object Panel (0.1.54)
- Not reported: the manual controls of the group transforms and of undo and redo; asked again with lot 51

---

# VERSION 0.1.54

Release Type:
Transform System

Status:
Completed

Date:
2026-10-20

## Added

- Selection rectangle in the 3D viewport, as in the Windows File Explorer (decision of Noam): left button pressed in the empty space and dragged (after the threshold of 4 pixels); on release, the objects touched by the rectangle are selected; Ctrl + rectangle adds them to the selection; a press on an object still moves it
- src/renderer/ObjectRenderer.ts: objectsInRect (outline of the box of each object, seen from the camera, overlapping the rectangle)
- Object Panel: Shift+click selects the range from the last object clicked; Ctrl+Shift+click adds the range
- tests/unit/renderer/ObjectRenderer.test.ts (4 tests; 37 tests in total)

## Changed

- src/renderer/ObjectInteraction.ts, src/gui/viewport/Viewport.tsx: a drag in the empty space draws a selection rectangle; a rectangle without Ctrl replaces the selection, so a rectangle that touches nothing clears it (before: a drag in the empty space kept the selection)
- src/gui/sidebar/LeftSidebar.tsx: Shift+click
- GUI_SPEC.md (Multi Selection, Viewport Controls, Keyboard Shortcuts), FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md, PHASES_IMPLEMENTATION_PLAN.md, PASSATION.md

## Fixed

- KI-022 resolved (selection with a rectangle and Shift+click)

## Validation Result

- Windows 11 (2026-10-21): files on GitHub (27 files checked); manual controls A, B, C passed (undo and redo, group transforms, selection rectangle and Shift+click); D passed except control 16 (fixed in 0.1.55)
- A rectangle that touches nothing clears the selection: accepted (Noam)
- Requested next (Noam): fix of control 16, then the closure of Phase 6, then automatic tests with Playwright

---

# VERSION 0.1.55

Release Type:
Transform System

Status:
Completed

Date:
2026-10-21

## Added

- tests/unit/gui/hooks/UndoRedoShortcuts.test.ts (3 tests); tests/unit/services/UndoRedo.test.ts: no action when a field is left after an undo (41 tests in total)
- src/gui/hooks/useUndoRedoShortcuts.ts: undoRedoCommand (keys of undo and redo, shared by the window and the fields)

## Changed

- UNDO_REDO_SPEC.md 2.2.0 (Keyboard Shortcuts): Ctrl+Z in a field of the Transform section; GUI_SPEC.md (Transform Section), FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md, PHASES_IMPLEMENTATION_PLAN.md, PASSATION.md

## Fixed

- Control 16 of lot 51 (src/gui/sidebar/TransformSection.tsx): after a value was applied in a field (Scale X = 50 %) with the focus still in a field, Ctrl+Z used the undo history of the browser: the field showed 100 but the object did not change, and leaving the field applied 100 as a new action. Rule of Noam: typing not applied yet -> Ctrl+Z undoes the typing (the field shows the applied value again, no action); nothing pending -> Ctrl+Z is the undo of the application, the object changes at once and the field shows the new value; Ctrl+Y and Ctrl+Shift+Z redo when nothing is pending. Leaving the field afterwards adds no action
- The fields now follow the value while they have the focus and nothing is typed (before: only when they did not have the focus)

## Validation Result

- Windows 11 (2026-10-21): files on GitHub (11 files, identical to lot 52); Ctrl+Z in a field: typing not applied yet undone alone, a value already applied undone in the application with the object; checked in Position, Rotation and Scale (Noam)

---

# VERSION 0.1.56

Release Type:
Transform System

Status:
Completed

Date:
2026-10-21

## Added

- Technical Phase 6 - Transform System closed (PHASES_IMPLEMENTATION_PLAN.md: validation result, from the manual controls of Noam for lots 49 to 52)

## Changed

- PHASES_IMPLEMENTATION_PLAN.md: Phase 6 Completed
- PASSATION.md: Phase 6 Completed; next: automatic tests with Playwright (requested by Noam), then Phase 7
- KNOWN ISSUES: KI-015 updated (ViewportToolbar and ViewportStatus removed; the panels of Phases 7 to 10 and Renderer.ts remain)
- FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md: removed files; src/transform/ keeps TransformValidator.ts only

## Removed

- Files never used, replaced by the code of Phase 6 (decision of Noam): src/gui/viewport/ViewportToolbar.tsx and ViewportStatus.tsx (hardcoded English text, KI-015; replaced by the mode buttons over the viewport and the status bar); src/transform/HistoryManager.ts, UndoRedoManager.ts, TransformManager.ts, MoveTool.ts, RotateTool.ts, ScaleTool.ts (replaced by TransformService and historyStore)

## Validation Result

- Windows 11 (2026-10-21): files on GitHub (d11cd96); the 8 files removed on main and in the local folder; npm run check:locales (251 keys), npm run check:ipc (22 channels), npm run typecheck and npm run lint report no errors, npm test: 41 tests passed (6 files), npm run build OK

---

# VERSION 0.1.57

Release Type:
Tooling

Status:
Completed

Date:
2026-10-21

## Added

- End-to-end tests with Playwright (requested by Noam; TECH_STACK.md, Playwright; TEST_PLAN.md, End-To-End Testing): @playwright/test 1.64.1 (development dependency), playwright.config.mts, npm script test:e2e (vite build, then playwright test); the tests start the built Electron application, in a new user data folder for each test (the settings of the user are not changed)
- tests/e2e/fixtures.ts; tests/e2e/app.spec.ts (3 tests: main window, language kept after a restart, Hebrew from right to left); tests/e2e/import.spec.ts (5 tests: STL, several files, 3MF, unsupported and corrupted files); tests/e2e/transform.spec.ts (8 tests: fields, undo and redo, Ctrl+Z in a field, modes G, R, S and Escape, Ctrl+A, Shift+click, selection rectangle, group); 16 tests in total
- The test of Ctrl+Z in a field fails with the code before 0.1.55 (control 16 of lot 51)

## Changed

- tsconfig.json: playwright.config.mts type-checked; npm script lint: playwright.config.mts linted; .gitignore: test-results/ and playwright-report/
- TECH_STACK.md (End-To-End Testing, Playwright), FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md, PASSATION.md

## Validation Result

- Windows 11 (2026-10-23): npm install -D @playwright/test@1.64.1 and the node -e command run; package.json and package-lock.json sent (same scripts and versions as the lot); npm run check:locales (251 keys), npm run check:ipc (22 channels), npm run typecheck and npm run lint report no errors, npm test: 41 tests passed; npm run test:e2e: 16 tests passed (29.8 s)
- Bug reported (Noam): the message "... imported" over the 3D viewport stops the clicks under it (fixed in 0.1.58)

---

# VERSION 0.1.58

Release Type:
Bug Fix

Status:
Completed

Date:
2026-10-23

## Fixed

- src/gui/import/ImportStatus.tsx: the import messages over the 3D viewport (progress, confirmation, error) stopped the clicks in the viewport under them for 3 seconds after an import, and until closed for an error (bug found by Noam in 0.1.57). The messages now let the pointer through; only their Cancel and Close buttons receive it

## Changed

- tests/e2e/transform.spec.ts: the selection rectangle is tested from the top corner of the view, under the import message, and from the bottom corner (the test from the top corner fails without the fix)
- tests/e2e/import.spec.ts: the error message is closed with its Close button (17 end-to-end tests in total)
- GUI_SPEC.md (Error Handling UI), DIRECTORY_PURPOSES.md, PASSATION.md

## Validation Result

- Windows 11 (2026-10-24): files on GitHub (72ab053, identical to the lot); npm run check:locales (251 keys), npm run check:ipc (22 channels), npm run typecheck and npm run lint report no errors, npm test: 41 tests passed; npm run test:e2e: 17 tests passed (31.0 s); a click under an import error reaches the 3D viewport, the error closes with its Close button; Cancel still works on a large file (Noam)

---

# VERSION 0.1.59

Release Type:
Architecture Decision

Status:
Completed

Date:
2026-10-24

## Added

- ADR-032 (DECISIONS.md) and ADM-028 (ARCHITECTURE_DECISION_MATRIX.md 2.4.0): sources of the printer profiles (written by SlicyWeb from the pages of the manufacturers, never copied from a profile file of a slicer), licences, profile files as Repository Data Schema envelopes, loading by the main process, list of printers from the public SlicyWeb repository noam76tr/slicyweb-profiles (all rights reserved, no token in the application), data/printers/ as the offline fallback list (decisions D1 to D8 of Noam, analysis of lot 56)
- DATA_SCHEMA.md 3.5.0: null = unknown for the values of motion and thermal of a printer; User Preferences Schema: printer.defaultPrinter (id or null) and printer.autoloadLastPrinter (USER_SETTINGS_SPEC.md)
- KNOWN ISSUES: KI-023 (legal review of the printer profiles and of the licences before the public release), KI-024 (web version of SlicyWeb, to decide)

## Changed

- PRINTER_PROFILE_SPEC.md 2.0.0: aligned with DATA_SCHEMA.md (flat Printer Schema, names of DATA_SCHEMA.md, null for unknown values, Repository Data Schema envelope); sections without a field in DATA_SCHEMA.md marked future; sources Official and Local Custom
- USER_SETTINGS_SPEC.md (Printer Settings): defaultPrinter null when no printer was selected
- PHASES_IMPLEMENTATION_PLAN.md: Phase 7 In Progress, its decisions and the order of the lots 57 to 63; PASSATION.md

## Validation Result

- Windows 11 (2026-10-26): lots 56 and 57 on GitHub (0ac47d9, identical to the lot; DATA_SCHEMA.md 3.5.0, PRINTER_PROFILE_SPEC.md 2.0.0, ADR-032, KI-023, KI-024 checked by Noam); npm run check:locales (251 keys), npm run check:ipc (22 channels), npm run typecheck and npm run lint report no errors, npm test: 41 tests passed

---

# VERSION 0.1.60

Release Type:
Feature

Status:
Completed

Date:
2026-10-26

## Added

- Printer profiles loaded by the main process at start (ADR-032, D4): src/storage/PrinterProfileStorage.ts reads the *.json files of data/printers/ (Official) and of the printers/ folder of the user data folder (Local Custom), and nothing else (subfolders and links not followed, 1 MB at most per file); PrinterManager validates each file (Repository Data Schema envelope, PrinterSchema, source of its folder, id not already loaded) and refuses an invalid file with PRN_002 without stopping the others
- printer:getAll, printer:get (PRN_001 for an unknown id) and printer:count serve the loaded printers (API_SPEC.md, PrinterIPC Channels)
- User preferences: printer (defaultPrinter null, autoloadLastPrinter true; DATA_SCHEMA.md 3.5.0) in UserPreferencesSchema and settings.json; a settings.json without printer keeps its theme, language and units
- Tests: tests/unit/printer_database/PrinterLoading.test.ts, tests/unit/storage/SettingsStorage.test.ts, tests/unit/electron/PrinterIPC.test.ts (59 unit tests in total); tests/e2e/printer.spec.ts (19 end-to-end tests in total)

## Changed

- src/schemas/PrinterSchema.ts: null (unknown) for the values of motion and thermal, unknown fields refused, id, brand and model not empty, at least one nozzle; PrinterProfileFileSchema (printer profile file)
- src/types/Printer.ts: number or null for the values of motion and thermal
- src/printer_database/PrinterValidator.ts: validation with PrinterSchema (a missing field is refused instead of a crash); validateThermal accepts null
- printer:add, printer:update and printer:remove: payload validated, then refused (success false, nothing changed) until the printers entered by the user (lot 61); before, they answered success without doing anything
- API_SPEC.md (PrinterIPC Channels, settings:update), ERROR_CODES_SPEC.md (PRN_001, PRN_002), SECURITY_SPEC.md (Printer Profile Files), USER_SETTINGS_SPEC.md (Backward Compatibility), PRINTER_PROFILE_SPEC.md (loading), FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md, PASSATION.md

## Validation Result

- Windows 11 (2026-10-26): lot 58 on GitHub (4d0023d, identical to the lot); npm run check:locales (251 keys), npm run check:ipc (22 channels), npm run typecheck and npm run lint report no errors, npm test: 58 tests passed, 1 skipped (link test: no right to create a link on Windows); npm run test:e2e: 19 tests passed; manual check: a damaged abime.json in %APPDATA%\SlicyWeb\printers is refused with "PRN_002 Local Custom printer profile refused: abime.json (Invalid JSON)" and the application starts normally (Noam)

---

# VERSION 0.1.61

Release Type:
Feature

Status:
Completed

Date:
2026-10-26

## Added

- data/printers/: the 10 first printer profiles (ADR-032, D7), written from the pages of the manufacturers: Bambu Lab X1 Carbon, P1S, A1, A1 mini; Prusa MK4S, CORE One+, MINI+; Creality K1C, Ender-3 V3 SE; Elegoo Neptune 4 Pro. A value not published by the manufacturer is null; no value is copied from a slicer profile
- data/printers/SOURCES.md: for each printer, the pages of the manufacturer read and the date of verification (2026-10-26), the values taken from each page, the null values, and the rules used (fans, extruder, nozzles, speeds, bed temperature, materials)
- tests/unit/printer_database/PrinterProfiles.test.ts: each profile passes the schema, file name = id, source Official, listed in SOURCES.md, all loaded (72 unit tests in total)

## Changed

- tests/e2e/printer.spec.ts: the 10 printers of data/printers/ are served by printer:getAll with the printer of the user
- DIRECTORY_PURPOSES.md (data/printers/), FILE_STRUCTURE.md, PASSATION.md

## Validation Result

- Windows 11 (2026-10-27): lot 59 on GitHub (4280ee9, identical to the lot); npm run check:locales (251 keys), npm run check:ipc (22 channels), npm run typecheck and npm run lint report no errors, npm test: 71 tests passed, 1 skipped (link test: no right to create a link on Windows); npm run test:e2e: 19 tests passed (Noam)

---

# VERSION 0.1.62

Release Type:
Feature

Status:
Completed

Date:
2026-10-27

## Added

- Printer section of the Properties Panel (GUI_SPEC.md, Printer Section, Printer Selector): src/gui/sidebar/PrinterSection.tsx; selector with "No printer" first, then the printers grouped by brand (brands and models in alphabetical order); Brand, Model, Build Volume, Nozzle, Nozzles and Printer Limits of the selected printer; a value not published by the manufacturer (null) is shown as "Not published"
- src/services/PrinterSelectionService.ts: at start, the printers served by printer:getAll are checked with PrinterSchema and put in the printer store; the last printer (printer.defaultPrinter) is chosen again when autoloadLastPrinter is true and the printer is still loaded; a choice is saved with settings:update (autoloadLastPrinter kept as saved)
- Plate Display (GUI_SPEC.md): "Plate: X × Y mm" of the selected printer at the bottom of the 3D viewport; the build plate and the status bar follow the printer chosen
- Printer > Select Printer: gives the focus to the printer selector when the menu closes
- Translations (en, fr, he): 15 keys of the Printer section and of the plate (266 keys)
- Tests: tests/unit/services/PrinterSelection.test.ts (82 unit tests in total); tests/e2e/printer.spec.ts, Printer section: printer chosen, limits, plate, status bar, menu, printer chosen again at the next start, "No printer" (20 end-to-end tests in total)

## Changed

- src/gui/sidebar/RightSidebar.tsx: the Printer section shows PrinterSection instead of the name of the printer only
- src/gui/menus/MenuBar.tsx: an item can give the focus to an element of the window when its menu closes (focusId)
- GUI_SPEC.md (Printer Menu, Printer Section, Printer Selector, Plate Display), FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md, PASSATION.md
- KNOWN ISSUES: KI-015 updated (PrinterPanel removed; the panels of Phases 8 to 10 and Renderer.ts remain)

## Removed

- src/gui/panels/PrinterPanel.tsx: never used, hardcoded English text (KI-015); replaced by the Printer section of the Properties Panel (decision of Noam)

## Validation Result

- Windows 11 (2026-10-27): lot 60 on GitHub (6ea31df, identical to the lot); npm run check:locales (266 keys), npm run check:ipc (22 channels), npm run typecheck and npm run lint report no errors, npm test: 81 tests passed, 1 skipped (link test: no right to create a link on Windows); npm run test:e2e: 20 tests passed; manual checks: X1 Carbon plate 256 × 256 mm and status bar, "Not published" for the jerk and the chamber temperature, MK4S speeds and acceleration "Not published", MK4S chosen again after a restart, "No printer" hides the plate and its size, Printer > Select Printer gives the focus to the list, plate size at the bottom right in Hebrew (Noam)

---

# VERSION 0.1.63

Release Type:
Feature

Status:
Completed

Date:
2026-10-27

## Added

- Printers entered by the user (Local Custom, Phase 7 lot 61): printer:add, printer:update and printer:remove change them (API_SPEC.md, PrinterIPC Channels). The main process chooses the id of a new printer (user_ + random UUID), writes one file per printer in the printers/ folder of the user data folder (Repository Data Schema envelope, source Local Custom), then changes the printers; Official printers are never changed
- Printer Manager (GUI_SPEC.md): src/gui/dialogs/PrinterManagerDialog.tsx and printerForm.ts, opened by Printer > Manage Printers and by the "Manage…" button of the Printer section; My printers, New printer, Copy a printer (copy named "Model (copy)"), form of all the fields of the Printer Schema (a limit left empty is null, "Not published"), Save, Delete with a confirmation
- Printer selector: the printers of the user in the group "My printers", after "No printer"
- src/gui/components/ui/dialog.tsx: shadcn/ui Dialog component (Base UI, no new npm dependency)
- ERROR_CODES_SPEC.md 2.2.0: PRN_005 Printer Not Editable, PRN_006 Printer Already Exists, PRN_007 Printer Not Saved
- Translations (en, fr, he): 42 keys of the Printer Manager (308 keys)
- Tests: tests/unit/printer_database/UserPrinters.test.ts, tests/unit/gui/dialogs/printerForm.test.ts, printers of the user in PrinterIPC.test.ts and PrinterSelection.test.ts (104 unit tests in total); tests/e2e/printer.spec.ts, Printer Manager (21 end-to-end tests in total)

## Changed

- printer:getAll also returns userPrinterIds (ids of the printers of the user); printers unchanged
- printer:add and printer:update: the default nozzle must be one of the nozzles; validation errors given as "path: message"
- src/storage/PrinterProfileStorage.ts: writes (temporary file, then renamed) and deletes a profile file, by file name only
- src/services/PrinterSelectionService.ts: add, update, remove; the selected printer follows its update and is cleared (with the saved choice) when it is removed
- API_SPEC.md (PrinterIPC Channels), GUI_SPEC.md (Printer Menu, Printer Selector, Printer Manager), SECURITY_SPEC.md (Printer Profile Files), PRINTER_PROFILE_SPEC.md (printers of the user), FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md, PASSATION.md

## Validation Result

- Windows 11 (2026-10-27): npm run check:locales (308 keys), npm run check:ipc (22 channels), npm run typecheck and npm run lint report no errors, npm test: 103 tests passed, 1 skipped (link test); npm run test:e2e: 21 tests passed; the 10 manual checks of the Printer Manager passed, Hebrew included (Noam). src/gui/panels/PresetPanel.tsx restored and src/gui/panels/PrinterPanel.tsx deleted on main. Repository noam76tr/slicyweb-profiles created (public, LICENSE.md all rights reserved, the 10 profiles and SOURCES.md). Sending of lot 61 to GitHub: checked with lot 62

---

# VERSION 0.1.64

Release Type:
Feature

Status:
Completed

Date:
2026-10-27

## Added

- Synchronization of the printer profiles with the SlicyWeb profile repository noam76tr/slicyweb-profiles (ADR-032 D5 and its amendment, Phase 7 lot 62): src/repositories/PrinterRepositorySync.ts downloads index.json from the main branch, then each profile file at the tag named by the index; HTTPS under https://raw.githubusercontent.com/noam76tr/slicyweb-profiles/ only, no redirection, 15 seconds and 1 MB per file, 20 MB for the whole download, at most 500 profiles; SHA-256, Repository Data Schema envelope, PrinterSchema, source Official and id checked; all or nothing (SYNC_002, SYNC_003, SYNC_004)
- src/services/ProfileSyncService.ts: check at start in the background, at most once every 24 hours, or at once with Printer > Refresh Profiles; version rule: profiles of the repository older than those of the application (tag vX.Y.Z) are never kept, and the cache is used only when its tag is not older than data/printers/index.json; a new index.json is kept in the cache, then the printers are loaded again; a failure keeps the profiles in use; each check is saved (RepositorySync Result Schema); a cache lost after a successful check is rebuilt at the next start
- src/storage/PrinterProfileCache.ts: cache in cache/printers/ of the user data folder (profile files and index.json, cache.json in the Cache Schema, sync.json); written in a temporary folder then swapped; validated again at each start, and used in place of data/printers/ only when it is complete and unchanged (CACHE_001 otherwise)
- printer:refresh (23 IPC channels): `{ force }`, answers `{ status, profiles }`; printer:getAll also returns `profiles` (origin, tag, date of the last check)
- Printer section: a line gives the profiles in use ("Profiles v1.0.0 (SlicyWeb repository)" or "Profiles v1.0.0 of the application"); Printer > Refresh Profiles is available and shows its result in this line; updated profiles replace the list without restart
- Setting "Check for profile updates automatically" (printer.autoCheckProfiles, true by default): a check box under the profiles line; when unchecked, no check at start (Refresh Profiles still works); a settings.json without it loads with true
- DATA_SCHEMA.md 3.6.0: Profile Repository Index Schema (index.json, tag vX.Y.Z, version rule); cache.json of the printer profile cache; User Preferences Schema: printer.autoCheckProfiles
- data/printers/index.json (tag v1.0.0, 10 profiles) and scripts/build/generate-profile-index.mjs (npm run profiles:index -- vX.Y.Z)
- src/schemas/ProfileRepositorySchema.ts, src/types/ProfileSync.ts (ProfileCacheStore contract)
- Translations (en, fr, he): 9 keys of the profiles (317 keys)
- Tests: tests/unit/repositories/PrinterRepositorySync.test.ts, tests/unit/services/ProfileSync.test.ts, printer:refresh in PrinterIPC.test.ts, refresh and autoCheckProfiles in PrinterSelection.test.ts, index.json in PrinterProfiles.test.ts (134 unit tests in total); tests/e2e/printer.spec.ts, profiles line, Refresh Profiles and the setting (22 end-to-end tests in total)

## Changed

- src/repositories/PrinterRepositorySync.ts: the placeholder (never used, never registered) is replaced by the download of the profile repository
- src/electron/main.ts: the Official printers come from the cache when it is valid, otherwise from data/printers/; the IPC handlers are registered after the printers are loaded
- src/storage/PrinterProfileStorage.ts: index.json is not read as a profile
- DECISIONS.md: ADR-032 amended (tag read from index.json on main; KI-024 decided, option B)
- API_SPEC.md (PrinterIPC Channels, Allowed IPC Channels), SECURITY_SPEC.md (Printer Profile Download), GUI_SPEC.md (Printer Section), PRINTER_PROFILE_SPEC.md (profile repository, publishing an update), ERROR_CODES_SPEC.md (use of CACHE_001, SYNC_001 to SYNC_004 for the printer profiles; no new code), FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md, PASSATION.md
- USER_SETTINGS_SPEC.md (Printer Settings, Backward Compatibility)
- KNOWN ISSUES: KI-025 added (signature of index.json)
- KI-024 resolved (decision of Noam, option B: the desktop application stays the target; the logic of the download and of the validation of the profiles uses no Electron and no Node.js module, for a future web version)

## Validation Result

- Windows 11 (2026-10-27): lots 61 and 62 on GitHub (3fa56a2, identical to the lots); npm ci, npm run check:locales (317 keys), npm run check:ipc (23 channels), npm run typecheck and npm run lint report no errors, npm test: 133 tests passed, 1 skipped (link test); npm run test:e2e: 22 tests passed. index.json sent to noam76tr/slicyweb-profiles and release v1.0.0 created (external review: the tag points to main, the 10 SHA-256 match). Manual checks: Refresh Profiles gives "Profiles updated (v1.0.0)" and "Profiles v1.0.0 (SlicyWeb repository)", kept after a restart; without network "Repository unreachable, current profiles kept"; setting "Check for profile updates automatically" and Hebrew correct (Noam). Defect reported: before the release, the message "Repository unreachable" was shown while index.json was missing (fixed in 0.1.65)

---

# VERSION 0.1.65

Release Type:
Fix and Security

Status:
Completed

Date:
2026-10-27

## Fixed

- Refresh Profiles: a repository that answers HTTP 404 for index.json or for a file at the tag (no version published yet, or tag not created yet) is no longer shown as "Repository unreachable": printer:refresh answers the status notPublished (success, no error) and the Printer section shows "No published version of the profiles yet, current profiles kept."; network errors, timeouts and other HTTP errors stay "Repository unreachable" (SYNC_002, SYNC_003)

## Security

- Electron 44.9.3 (was 44.7.1): GHSA-jr5w-w6x2-84p9, compromised eMudhra intermediate certificates (Electron 44.0.0 to 44.9.0)
- npm audit fix (without --force): shadcn 4.23.0 (development dependency, command line tool, not shipped with the application) no longer depends on express and body-parser (GHSA-27r3-jxmh-p828); fast-uri 3.1.9 (through ajv, used by shadcn; GHSA-w74x-v6f9-j3xg, GHSA-xhq7-xmqj-769h, GHSA-wjr9-j795-jxcr, GHSA-333x-w4r6-6crp); undici 7.30.1 (through shadcn and @electron/get, used at install time to download Electron; GHSA-4qv8-2p9j-2685, GHSA-f72v-6w45-q472, GHSA-xjj6-f33q-929c). None of these three packages is part of the built application
- npm audit now reports only zod (KI-026)

## Changed

- API_SPEC.md (printer:refresh, status notPublished), GUI_SPEC.md (Printer Section), ERROR_CODES_SPEC.md (SYNC_002), PRINTER_PROFILE_SPEC.md, DECISIONS.md (ADR-025, Electron 44.9.3), DIRECTORY_PURPOSES.md, PASSATION.md
- Translations (en, fr, he): 1 key, printer.profiles.notPublished (318 keys)
- Tests: HTTP 404 and 503 in PrinterRepositorySync.test.ts, notPublished in ProfileSync.test.ts and PrinterSelection.test.ts, message accepted in tests/e2e/printer.spec.ts (135 unit tests in total, 22 end-to-end tests)
- KNOWN ISSUES: KI-013 resolved (npm audit no longer reports braces); KI-026 added (zod 3)

## Validation Result

- Windows 11 (2026-10-27): lot 63 on GitHub (81e9964, identical to the lot), with package.json and package-lock.json produced by Noam (electron 44.9.3, shadcn 4.23.0, undici 7.30.1, fast-uri 3.1.9, body-parser no longer installed); npx electron --version: v44.9.3; npm audit reports only zod (KI-026); npm run check:locales (318 keys), npm run check:ipc (23 channels), npm run typecheck and npm run lint report no errors, npm test: 134 tests passed, 1 skipped (link test); npm run test:e2e: 22 tests passed; manual checks: import, printer and move, Refresh Profiles "Profiles up to date", Hebrew (Noam). The check without network was not repeated (checked with lot 62)

---

# VERSION 0.1.66

Release Type:
Printer Database

Status:
Completed

Date:
2026-10-27

## Added

- Technical Phase 7 - Printer Database closed (PHASES_IMPLEMENTATION_PLAN.md: progress and validation result, from the checks and manual controls of Noam for lots 58 to 63)

## Changed

- PHASES_IMPLEMENTATION_PLAN.md: Phase 7 Completed
- PASSATION.md: Phase 7 Completed; next: Phase 8 - Material Database
- ARCHITECTURE.md (Printer Repository Module), FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md: PrinterCache replaced by PrinterProfileCache; PrinterImporter.ts kept for Import Profile (Phase 15)

## Removed

- src/printer_database/PrinterCache.ts: never used (an in-memory Map), replaced by src/storage/PrinterProfileCache.ts (lot 62)

## Validation Result

- Windows 11 (2026-10-27): lot 64 on GitHub (ff9c550, identical to the lot), PrinterCache.ts deleted on GitHub and in the local folder; npm run check:locales (318 keys), npm run check:ipc (23 channels), npm run typecheck and npm run lint report no errors, npm test: 134 tests passed, 1 skipped (link test); npm run test:e2e: 22 tests passed; manual check: printer list unchanged (Noam). Technical Phase 7 closed

---

# VERSION 0.1.67

Release Type:
Architecture Decision

Status:
Completed

Date:
2026-10-28

## Added

- ADR-033 (DECISIONS.md) and ADM-029 (ARCHITECTURE_DECISION_MATRIX.md 2.5.0): sources of the materials and filaments (written by SlicyWeb from the technical data sheets of the manufacturers, never copied from a profile file of a slicer), a material is a family whose ranges come from its shipped filaments, profile files as Repository Data Schema envelopes, null for values not published, families and aliases, loading by the main process and new IPC channels, first list (5 families, 12 product lines), Material and Filament sections, filaments of the user, later updates from noam76tr/slicyweb-profiles (decisions D1 to D11 of Noam, analysis of lot 65)
- DATA_SCHEMA.md 3.7.0: Material rules (brand and description optional, null when not published, ranges of a shipped family); Filament rules (temperature ranges with the structure of Material Thermal Properties, decision of Noam in lot 66; manufacturerSettings with exactly its five fields; color, density and pricePerKg may be null; recommendedProfile empty until Phase 10); Repository Data Schema types printer, material and filament; User Preferences Schema: material.defaultMaterial, material.defaultFilament (new) and material.autoloadLastMaterial
- ERROR_CODES_SPEC.md: Filament Errors FIL_001 (Filament Not Found) and FIL_002 (Invalid Filament Profile)

## Changed

- MATERIAL_PROFILE_SPEC.md 2.0.0: aligned with DATA_SCHEMA.md (flat Complete Material Schema, null, envelope); Material Families (reference list) and aliases of the words of the printer pages; sections without a field in DATA_SCHEMA.md marked future
- FILAMENT_SETTINGS_SPEC.md 2.0.0: aligned with DATA_SCHEMA.md (flat Filament Schema, temperature ranges and single values, null, envelope); sources Official and Custom User Profile; sections without a field in DATA_SCHEMA.md marked future
- USER_SETTINGS_SPEC.md (Material Settings): defaultMaterial null instead of "PLA", defaultFilament added
- GUI_SPEC.md: Material Section and Filament Section (Phase 8 behaviour); Printer Manager: supportedFilaments empty until the filaments exist (Phase 8, was "Phase 9")
- PHASES_IMPLEMENTATION_PLAN.md: Phase 8 In Progress, its decisions and the order of the lots 65 to 72; PASSATION.md
- KNOWN ISSUES: KI-023 also covers the materials and filaments (ADR-033)

## Validation Result

- Windows 11 (2026-10-30): lot 66 on GitHub (d5d414f, identical to the lot), checked with the printer profiles v1.0.1 (0.1.68, same run of Noam)

---

# VERSION 0.1.68

Release Type:
Printer Database (data)

Status:
Completed

Date:
2026-10-28

## Added

- Printer profiles v1.0.1: 69 printers added to data/printers/ (79 in total, the 10 printers of v1.0.0 unchanged): 47 printers on sale from ten brands and 22 older printers or printers of other brands, written from pages of the manufacturers read on 2026-10-28 (ADR-032, D2): Anycubic (10), Artillery (2), Bambu Lab (2), BIQU (3), Creality (19), Elegoo (4), Flashforge (6), Prusa (2), QIDI (6), Raise3D (2), Snapmaker (2), Sovol (5), UltiMaker (6, with the MakerBot Sketch Sprint); a value that is not published is null (DATA_SCHEMA.md 3.5.0)
- data/printers/SOURCES.md: one section per new printer (pages and values read), and the rules added in v1.0.1 (nozzle 0.4 when no diameter is published, volume of one nozzle for a printer with several nozzles, lower value kept when two pages differ), and a list of the printers whose official sheet was not found (not added)

## Changed

- data/printers/index.json: tag v1.0.1, 79 profiles with their SHA-256 (fewer than MAX_INDEX_PROFILES, 500)
- Tests: PrinterProfiles.test.ts (79 profiles with the 10 first printers, SOURCES.md read on 2026-10-28), PrinterRepositorySync.test.ts (79 profiles, first file anycubic_kobra2_max.json), ProfileSync.test.ts (tag v1.0.1 of data/printers/, 80 files in the cache folder), tests/e2e/printer.spec.ts (79 printers and the printer of the user, line "Profiles v1.0.1")
- DIRECTORY_PURPOSES.md, PASSATION.md

## Validation Result

- Windows 11 (2026-10-30): printer profiles v1.0.1 on GitHub; npm test: 203 tests passed, 1 skipped (link test); npm run test:e2e: 22 tests passed; release v1.0.1 of noam76tr/slicyweb-profiles published; Printer > Refresh Profiles shows "Profiles updated (v1.0.1)" with the new printers (Noam)

---

# VERSION 0.1.69

Release Type:
3D Viewport

Status:
Completed

Date:
2026-10-30

## Added

- Build plate drawn as a magnetic print sheet when a printer is selected (request of Noam, 2026-10-30; GUI_SPEC.md, Build Plate): dark sheet with a light grain (tiled texture drawn by the application), rounded corners and a thin rim; a tab centered on the front edge (Y negative, ADR-028) shows the front of the printer, with no arrow and no "Front" text; the grid stays visible on the sheet and stops at its rounded corners
- Name of the printer (brand and model) written on the sheet along the front edge, in text only and with low contrast; no logo of a manufacturer
- tests/e2e/printer.spec.ts: the plate and the printer name are drawn with a printer and removed with "No printer"; a click on the plate is a click in the empty space, a click on the object over the plate selects it (23 end-to-end tests)

## Changed

- src/renderer/helpers/WorkspaceHelpers.ts: sheet (ShapeGeometry, grain, rim, tab), grid clipped at the rounded corners, printer name (setPrinterName), getPlateState for the tests; the sheet and the name are never picked (only the objects are), they follow the size of the plate and disappear without a printer
- src/constants/ViewportConstants.ts: BUILD_PLATE_COLOR #1A1A1D, grain, rim, corner radius and tab sizes, text of the printer name (PLATE_NAME_*)
- src/gui/viewport/Viewport.tsx: printerName property; data-plate and data-plate-name attributes of the viewport, read by the end-to-end tests
- src/gui/App.tsx: passes the name of the selected printer to the viewport
- GUI_SPEC.md (Build Plate): appearance of the plate; DIRECTORY_PURPOSES.md
- PHASES_IMPLEMENTATION_PLAN.md: lot 67 outside Phase 8; the Phase 8 lots become 68 to 73; navigation cube after the closure of Phase 8 (decision of Noam, 2026-10-30); lot numbers updated in DECISIONS.md (ADR-033), GUI_SPEC.md, FILAMENT_SETTINGS_SPEC.md, ERROR_CODES_SPEC.md and PASSATION.md
- PASSATION.md

## Known Limitations

- No light theme yet (GUI_SPEC.md, Visual Style: optional); the sheet is dark in both themes, like a real sheet, so that the grid and the name stay readable on a light background

## Validation Result

- Windows 11 (2026-10-30): lot 67 on GitHub (354971e, identical to the lot); npm run check:locales: 318 keys; npm run check:ipc: 23 channels; npm test: 203 tests passed, 1 skipped (link test); npm run test:e2e: 23 tests passed; manual checks 1 to 7 passed (no plate without a printer, name along the middle of the front edge, Front and Top views, plate and name follow the size, cube on the name selected, Hebrew readable, "No printer"); the name on the plate stays brand and model (Noam)

---

# VERSION 0.1.70

Release Type:
Material Database

Status:
Completed

Date:
2026-10-30

## Added

- Phase 8 lot 68 (ADR-033, D3, D4, D6): materials and filaments loaded by the main process at start. MaterialService reads data/materials/ (Official, read only); FilamentService reads data/filaments/ (Official, read only), then filaments/ of the user data folder (Local Custom). Each file is a Repository Data Schema envelope (type material or filament), validated before use; a refused file is reported in the log of the main process (MAT_002 Invalid Material Profile, FIL_002 Invalid Filament Profile) and the other files are loaded; a filament of the user never replaces an Official filament with the same id. No material or filament is shipped yet (lot 69): the lists are empty without filaments of the user
- IPC channels material:getAll ({ materials }) and filament:getAll ({ filaments, userFilamentIds }) (API_SPEC.md, MaterialIPC and FilamentIPC Channels); allow list: 25 channels
- src/electron/ipc/MaterialIPC.ts, src/electron/ipc/FilamentIPC.ts
- Tests: tests/unit/material_database/MaterialLoading.test.ts (10 tests), tests/unit/electron/MaterialIPC.test.ts (2 tests), tests/e2e/material.spec.ts (1 test; 24 end-to-end tests)

## Changed

- src/schemas/MaterialSchema.ts (DATA_SCHEMA.md 3.7.0, Complete Material Schema and Material rules): every value of temperature, cooling, physical and recommended is a number (or a warpingRisk value) or null; min not above max when both are known; id of lowercase letters, digits and "_"; category is a family of MATERIAL_PROFILE_SPEC.md (Material Families, MATERIAL_FAMILIES); unknown fields refused (.strict()); MaterialProfileFileSchema: envelope, id of the envelope = id of the material, the four temperatures required for a shipped (Official) material
- src/schemas/FilamentSchema.ts (DATA_SCHEMA.md 3.7.0, Filament Schema and Filament rules): temperature ranges (structure of Material Thermal Properties), manufacturerSettings with exactly its five fields, recommendedProfile {}, color, density and pricePerKg null when not given, diameter 1.75 or 2.85, material = a family; unknown fields refused; FilamentProfileFileSchema: a shipped filament has its four temperatures, color null and pricePerKg null
- src/types/Material.ts, src/types/Filament.ts: null for a value not published
- src/material_database/MaterialManager.ts, src/filament_database/FilamentManager.ts, src/services/MaterialService.ts, src/services/FilamentService.ts: loadProfiles; ids of the filaments of the user
- src/material_database/MaterialImporter.ts, src/filament_database/FilamentImporter.ts: validation with the schemas (Import Material and Import Filament, Phase 15)
- src/cost_engine/MaterialEstimator.ts: material cost null when the price per kg is null (never 0); src/optimization_engine/MaterialOptimizer.ts: a temperature limit not published is not checked
- src/storage/PrinterProfileStorage.ts: reads the material and filament profile files too (comment only, same rules)
- src/electron/main.ts, src/electron/ipc/IpcChannels.ts
- API_SPEC.md (MaterialIPC and FilamentIPC Channels, Allowed IPC Channels), ERROR_CODES_SPEC.md (MAT_002, FIL_002), SECURITY_SPEC.md (Material and Filament Profile Files), FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md, PHASES_IMPLEMENTATION_PLAN.md (progress), PASSATION.md

## Removed

- src/material_database/MaterialValidator.ts and src/filament_database/FilamentValidator.ts, replaced by MaterialSchema and FilamentSchema (ADR-033 D11, table validated by Noam on 2026-10-28)

## Validation Result

- Windows 11 (2026-10-30): lot 68 on GitHub (55d7006, identical to the lot; MaterialValidator.ts and FilamentValidator.ts deleted in cee91f8 and aaec40a); npm run check:locales: 318 keys; npm run check:ipc: 25 channels; typecheck and lint without error; npm test: 215 tests passed, 1 skipped (link test); npm run test:e2e: 24 tests passed; manual check passed (FIL_002 for a damaged file of the user, application started normally) (Noam)

---

# VERSION 0.1.71

Release Type:
Material Database

Status:
Completed

Date:
2026-10-30

## Added

- Phase 8 lot 69 (ADR-033, D1, D2, D8): the first shipped profiles, written from the technical data sheets of the manufacturers (read on 2026-10-30), never from a profile file of a slicer
- data/filaments/: 11 product lines in 1.75 mm, color and pricePerKg null: Bambu Lab PLA Basic, PLA Matte, PETG HF, ABS, TPU 95A HF; Prusament PLA, PETG, ASA; Polymaker PolyLite PLA, PolyLite PETG; eSUN PLA+ (family PLA); data/filaments/SOURCES.md (sheet, version and date of each filament, values left null and why)
- data/materials/: the 5 families PLA, PETG, ABS, ASA, TPU; ranges = smallest minimum and largest maximum of their filaments; density of the filaments when they are all the same, otherwise null; cooling, shrinkage, warpingRisk and recommended null; data/materials/SOURCES.md (filaments of each family)
- tests/unit/material_database/MaterialProfiles.test.ts: each file passes its schema, file name = id, source Official, listed in SOURCES.md; ranges and density of each family checked against its filaments; all loaded, none refused

## Changed

- tests/e2e/material.spec.ts: the 5 materials and the 11 filaments of data/ served, with the filament of the user
- DIRECTORY_PURPOSES.md (data/materials/, data/filaments/), FILE_STRUCTURE.md, PHASES_IMPLEMENTATION_PLAN.md (progress), PASSATION.md

## Removed

- src/types/DefaultMaterial.ts: values without a source, never used (ADR-033 D11)

## Known Limitations

- Elegoo PLA (first list, D8) is not shipped: no technical data sheet found, and its official product page gives no bed temperature, which is required for a shipped filament (ADR-033, D8: a product line without a readable official sheet is not shipped)
- Polymaker PolyLite PETG is being discontinued by Polymaker in favor of Polymaker PETG (Polymaker wiki); it stays in the list while its sheet is published
- No index.json in data/materials/ and data/filaments/ yet: it comes with the synchronization (lot 72)

## Validation Result

- Windows 11 (2026-10-30): lot 69 on GitHub (004881c, identical to the lot; DefaultMaterial.ts deleted in 8af179c); npm run check:locales: 318 keys; npm run check:ipc: 25 channels; typecheck and lint without error; npm run test:e2e: 24 tests passed; data checked against SOURCES.md and the sheets for Bambu Lab PETG HF, Prusament ASA, Bambu Lab ABS and Polymaker PolyLite PLA; Elegoo PLA left out as written in SOURCES.md (Noam). npm test: 241 tests passed on the same files on Linux (240 and 1 skipped expected on Windows); the total of Noam (215 passed, 1 skipped) is confirmed indirectly by lot 70: 249 passed and 1 skipped on Windows, which is the total of lot 69 and the 9 tests of lot 70

---

# VERSION 0.1.72

Release Type:
Material Database

Status:
Completed

Date:
2026-10-30

## Added

- Phase 8 lot 70 (ADR-033, D5, D9; GUI_SPEC.md, Material Section, Filament Section): Material and Filament sections of the Properties Panel (src/gui/sidebar/MaterialSection.tsx, FilamentSection.tsx, profileRows.tsx)
- Material section: selector of the families loaded, in the order of MATERIAL_PROFILE_SPEC.md, "No material" first; nozzle and bed ranges, fan, density; "Not published" for null; warning "Not listed by the printer manufacturer" when the selected printer lists materials and none of them is the family (aliases Flex = TPU, NYLON = PA), never a block
- Filament section: selector of the filaments of the selected family (all the filaments without a family), "No filament" first, "My filaments" then one group per brand; a filament selects its family; brand, color ("Not specified" for a shipped filament), ranges and values of the manufacturer, "Not published" for null
- Last choice kept: settings material (defaultMaterial, defaultFilament, autoloadLastMaterial; DATA_SCHEMA.md 3.7.0, USER_SETTINGS_SPEC.md, Material Settings), selected again at start when still loaded; a filament of another family than the material is ignored
- Material > Select Material and Filament > Select Filament move the focus to their selector
- src/services/MaterialSelectionService.ts (materials and filaments of the window), src/material_database/MaterialFamilies.ts (words of a printer and families)
- 16 translation keys (en, fr, he): 334 keys
- Tests: tests/unit/services/MaterialSelection.test.ts (8 tests), tests/unit/storage/SettingsStorage.test.ts (1 test), tests/e2e/material.spec.ts (1 test: filament and family, warning with the Bambu Lab A1 and ASA, menu, choice kept at the next start; 25 end-to-end tests)

## Changed

- src/schemas/UserPreferencesSchema.ts, src/types/UserPreferences.ts, src/storage/SettingsStorage.ts: material settings; a settings.json without material loads with the defaults, an invalid field of material takes its default value only
- src/state/filamentStore.ts: ids of the filaments of the user
- src/gui/sidebar/RightSidebar.tsx, src/gui/menus/MenuBar.tsx, src/gui/App.tsx
- API_SPEC.md (settings:update), GUI_SPEC.md (Material Section, Filament Section), FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md, PHASES_IMPLEMENTATION_PLAN.md (progress), PASSATION.md
- KNOWN ISSUES: KI-015 updated (MaterialPanel and FilamentPanel removed)

## Removed

- src/gui/panels/MaterialPanel.tsx and src/gui/panels/FilamentPanel.tsx: never used, hardcoded English text (KI-015); replaced by the Material and Filament sections (ADR-033 D11)

## Validation Result

- Windows 11 (2026-10-31): lot 70 on GitHub (bdf6d3c, identical to the lot; MaterialPanel.tsx and FilamentPanel.tsx deleted in dcb427f and 02dda0c); npm run check:locales: 334 keys; npm run check:ipc: 25 channels; typecheck and lint without error; npm test: 249 tests passed, 1 skipped (link test); npm run test:e2e: 25 tests passed with the corrected tests/e2e/printer.spec.ts (Noam)
- tests/e2e/printer.spec.ts ("keeps the language of a settings.json without printer"): its expected settings did not have the default material section added by lot 70; only the expected value is corrected (no change of the application). The corrected file is part of lot 71 (0.1.73)

---

# VERSION 0.1.73

Release Type:
Material Database

Status:
Completed

Date:
2026-10-31

## Added

- Phase 8 lot 71 (ADR-033, D10; GUI_SPEC.md, Filament Manager): filaments entered by the user, as the printers of the user (lot 61)
- IPC channels filament:add, filament:update and filament:remove (API_SPEC.md, FilamentIPC Channels); allow list: 28 channels
- Filament Manager (src/gui/dialogs/FilamentManagerDialog.tsx, filamentForm.ts), opened by Filament > Manage Filaments and by the "Manage…" button of the Filament section: list of the filaments of the user, New filament, Copy a filament (any loaded filament, Official included, named "Name (copy)"), form (brand, name, material among the loaded families, color, diameter 1.75 or 2.85, price per kg, density, temperature ranges, values of the manufacturer), Save, Delete with a confirmation
- Values left empty are null ("Not published"), never 0; an empty color is null; a minimum above its maximum and a fan speed over 100 % are refused in the form, and again by FilamentSchema in the main process
- Filament Manager and Printer Manager (after the checks of Noam, 2026-10-31): an invalid value is shown under its field as soon as it is typed (a required field left empty, when the field is left or at Save), and Save is disabled while an error is shown; "Manage…" and the menu open the dialog on the selected filament or printer when it is one of the user, in edition; the top of the form shows "Edit: name" or "New filament" / "New printer" (2 translation keys)
- src/filament_database/FilamentManager.ts: addUserFilament, updateUserFilament, removeUserFilament; one file per filament in filaments/ of the user data folder (Repository Data Schema envelope, type filament, source Local Custom); id user_ + random UUID without dashes
- ERROR_CODES_SPEC.md: FIL_003 Filament Not Editable, FIL_004 Filament Already Exists (same brand, name and color), FIL_005 Filament Not Saved
- Filament section: price per kg ("Not specified" when it is null) and "Manage…" button
- 36 translation keys (en, fr, he): 370 keys
- Tests: tests/unit/material_database/UserFilaments.test.ts (10 tests), tests/unit/gui/dialogs/filamentForm.test.ts (4 tests), tests/unit/electron/MaterialIPC.test.ts (3 tests), tests/unit/services/MaterialSelection.test.ts (3 tests), tests/e2e/material.spec.ts (1 test: copy of Prusament PETG with color and price, error shown at once and Save disabled, file written, "My filaments", choice kept at the next start, opened by "Manage…" in edition and changed with the same file and id, deletion; 26 end-to-end tests); tests/e2e/printer.spec.ts: the printer of the user opened by "Manage…" in edition, error shown at once, changed with the same file and id

## Changed

- src/electron/ipc/FilamentIPC.ts, src/electron/ipc/IpcChannels.ts, src/services/FilamentService.ts
- src/services/MaterialSelectionService.ts: addFilament, updateFilament, removeFilament; the selected filament follows its update (and its family), and is cleared with the saved choice when it is removed
- src/gui/sidebar/FilamentSection.tsx, src/gui/sidebar/profileRows.tsx, src/gui/menus/MenuBar.tsx, src/gui/App.tsx
- src/gui/dialogs/PrinterManagerDialog.tsx: errors shown as soon as a value is typed, Save disabled while an error is shown, opened on the selected printer of the user, "Edit: name" or "New printer" at the top of the form
- tests/e2e/printer.spec.ts: expected settings with the default material section (see 0.1.72)
- API_SPEC.md (FilamentIPC Channels, Allowed IPC Channels), ERROR_CODES_SPEC.md (Filament Errors), SECURITY_SPEC.md (Material and Filament Profile Files), GUI_SPEC.md (Filament Menu, Filament Section, Filament Manager), FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md, PHASES_IMPLEMENTATION_PLAN.md (progress), PASSATION.md

## Known Limitations

- The price per kg has no currency yet: DATA_SCHEMA.md gives it the currency of the user preferences, which do not have one before the Cost Engine (Phase 12)
- Import Filament and Export Filament stay disabled (Phase 15)
- Changes of filaments are not part of Undo / Redo (UNDO_REDO_SPEC.md)

## Validation Result

- Windows 11 (2026-10-31): lot 71 on GitHub (6d6c612, identical to the lot); npm run check:locales: 370 keys; npm run check:ipc: 28 channels; typecheck and lint without error; npm test: 269 tests passed, 1 skipped (link test); npm run test:e2e: 26 tests passed; manual checks of the Filament Manager and of the Printer Manager OK (Noam)

---

# VERSION 0.1.74

Release Type:
Material Database

Status:
Completed

Date:
2026-10-31

## Added

- Phase 8 lot 72 (ADR-033, D7): the materials and the filaments are updated from the SlicyWeb profile repository noam76tr/slicyweb-profiles, with the rules of the printers (ADR-032): folders materials/ and filaments/, each with its own index.json (types material-index and filament-index, DATA_SCHEMA.md 3.8.0), tag vX.Y.Z, SHA-256, 1 MB per file and 20 MB in all, all or nothing, the most recent list wins; the index of the printers does not change
- src/repositories/ProfileRepositorySync.ts: download of one list of profiles (folder, index type, profile schema), without Electron (KI-024, option B); PrinterRepositorySync, MaterialRepositorySync and FilamentRepositorySync use it
- data/materials/index.json and data/filaments/index.json (tag v1.1.0), written by npm run profiles:index -- v1.1.0 materials (or filaments)
- Caches cache/materials/ and cache/filaments/ of the user data folder, each with its own last check (sync.json) and its own 24 hours
- printer:refresh: the response also gives materials and filaments ({ status, profiles }); success false when one list failed (API_SPEC.md)
- Printer > Refresh Profiles and the check at start (printer.autoCheckProfiles) check the three lists; one message for the three lists; updated materials and filaments are read again at once, and a material or filament no longer listed is no longer selected
- Tests: tests/unit/repositories/MaterialRepositorySync.test.ts (5 tests), tests/unit/material_database/MaterialProfiles.test.ts (1 test: index.json of each folder), tests/unit/electron/PrinterIPC.test.ts (1 test), tests/unit/services/PrinterSelection.test.ts (1 test), tests/unit/services/MaterialSelection.test.ts (2 tests)

## Changed

- src/schemas/ProfileRepositorySchema.ts: MaterialIndexSchema and FilamentIndexSchema (same format, other type)
- src/repositories/PrinterRepositorySync.ts, MaterialRepositorySync.ts, FilamentRepositorySync.ts
- src/services/ProfileSyncService.ts (list to download given by the caller), src/storage/PrinterProfileCache.ts (schema of the index of the list), src/electron/main.ts (one synchronization per list), src/electron/ipc/PrinterIPC.ts
- src/services/PrinterSelectionService.ts (combined status), src/services/MaterialSelectionService.ts (reload)
- scripts/build/generate-profile-index.mjs: list printers, materials or filaments
- DATA_SCHEMA.md 3.8.0 (Profile Repository Index Schema, Cache Schema), API_SPEC.md (printer:refresh), SECURITY_SPEC.md (Material and Filament Profile Download), GUI_SPEC.md (Printer Section, profiles), FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md, PHASES_IMPLEMENTATION_PLAN.md (progress), PASSATION.md

## Removed

- src/material_database/MaterialCache.ts and src/filament_database/FilamentCache.ts (in-memory caches never used by the application; ADR-033 D11): the caches are kept by PrinterProfileCache

## Known Limitations

- Until materials/ and filaments/ are published in slicyweb-profiles with the release v1.1.0, the check answers "No published version" for these lists and the copies of the application are used
- The profiles line of the Printer section gives only the tag of the printer profiles

## Validation Result

- Windows 11 (2026-11-01): lot 72 on GitHub (8610b71, identical to the lot; MaterialCache.ts and FilamentCache.ts deleted in 5393e46 and bd88bcd, and in the local folder); npm run check:locales: 370 keys; npm run check:ipc: 28 channels; typecheck and lint without error; npm test: 279 tests passed, 1 skipped (link test); npm run test:e2e: 26 tests passed; materials/ and filaments/ published in noam76tr/slicyweb-profiles and release v1.1.0 created on main (a88a142), the 95 SHA-256 of the repository checked; manual checks 1 to 3 passed; after the publication, cache\materials\profiles and cache\filaments\profiles hold the downloaded files (Noam)
- The message "Profiles updated (v1.1.0)" was not seen after Refresh Profiles: the check at start had already downloaded v1.1.0, so Refresh Profiles found nothing new (expected; the check at start shows its message only once)
- A first tag "V1.1.0" (uppercase) was replaced by "v1.1.0": the files are read at the tag written in index.json, so the publication steps now say to write the tag exactly so (0.1.75)

---

# VERSION 0.1.75

Release Type:
Material Database

Status:
Completed

Date:
2026-11-01

## Added

- Technical Phase 8 - Material Database closed (PHASES_IMPLEMENTATION_PLAN.md: progress and validation result, from the checks and manual controls of Noam for lots 68 to 72)

## Changed

- PHASES_IMPLEMENTATION_PLAN.md: Phase 8 Completed
- PASSATION.md: Phase 8 Completed; next: navigation cube, then Phase 9 - Model Analysis; publication steps: the release tag is written exactly as in index.json (lowercase "v"), newer than every tag of noam76tr/slicyweb-profiles
- scripts/build/generate-profile-index.mjs: the same rule in its header, and a reminder printed after index.json is written
- DIRECTORY_PURPOSES.md: MaterialCache.ts and FilamentCache.ts noted as deleted (lot 72)

## Known Limitations

- No file removed in this lot: the deletions of the ADR-033 D11 table were made in lots 68 to 72; MaterialImporter.ts and FilamentImporter.ts are kept for Import Material and Import Filament (Phase 15)

## Validation Result

- Windows 11 (2026-11-01): lot 73 on GitHub (a31698f, identical to the lot); npm run check:locales: 370 keys; npm run check:ipc: 28 channels; typecheck and lint without error; npm test: 279 tests passed, 1 skipped (link test); npm run test:e2e: passed (number of tests not given); npm run profiles:index -- v1.1.0 materials run again: index.json identical to the one on GitHub (same SHA-256) (Noam)

---

# VERSION 0.1.76

Release Type:
3D Viewport

Status:
Completed

Date:
2026-11-01

## Added

- Navigation cube (decision of Noam, 2026-10-30, after the closure of Phase 8; visible choices validated by Noam on 2026-11-01): area of 120 px in the bottom corner of the 3D viewport on the end side (bottom right; bottom left in Hebrew, like the rest of the interface; the cube itself is never mirrored); the cube turns with the camera; six faces with their translated names, the Front face on the side -Y (tab of the build plate); a click on a face gives the same view as the View menu (same framing, projection kept, change at once); the face under the mouse is highlighted; axes X (red), Y (green), Z (blue) from the front-left-bottom corner of the cube, with their letter (GUI_SPEC.md, Navigation Cube, Axis Display)
- src/renderer/NavigationCube.ts: layout of the cube from the orientation of the camera (transform of each face, faces turned towards the viewer, axes on the screen, face looked at)
- src/gui/viewport/NavigationCube.tsx: the cube drawn with HTML (one button per face) and SVG (axes); data-camera-face gives the face the camera looks straight at (end-to-end tests)
- 6 translation keys viewCube.top, viewCube.bottom, viewCube.front, viewCube.back, viewCube.left, viewCube.right (376 keys)
- Tests: tests/unit/renderer/NavigationCube.test.ts (12 tests); tests/e2e/viewport.spec.ts (2 tests: a click on Top changes the view and the cube turns, Home and Front; position bottom right, bottom left in Hebrew)

## Changed

- src/gui/viewport/Viewport.tsx: mounts the navigation cube (next to the image of the 3D view, so that its buttons stay reachable) and turns it at each frame; a click on a face asks for the view (viewport store, requestView)
- src/gui/App.tsx: translated names of the faces
- src/renderer/helpers/WorkspaceHelpers.ts: no axes at the center of the plate any more (they are on the navigation cube); src/constants/ViewportConstants.ts: AXES_LENGTH_RATIO removed, constants of the navigation cube and colors of the axes added
- GUI_SPEC.md: section Navigation Cube; Axis Display (axes on the navigation cube)
- PASSATION.md: rule of work "no git command on the computer of Noam" (§1); lot 74; decision 78
- PHASES_IMPLEMENTATION_PLAN.md: navigation cube delivered (lot 74); next: Phase 9
- FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md: NavigationCube.ts, NavigationCube.tsx, viewport.spec.ts

## Known Limitations

- Only the six faces can be clicked (no edge, no corner); the view changes at once (no animation)
- The cube shows the rotation of the camera only (drawn without perspective, whatever the projection)

## Validation Result

- Windows 11 (2026-11-01): lot 74 on GitHub (f40f35b, identical to the lot); npm run check:locales: 376 keys; npm run check:ipc: 28 channels; typecheck and lint without error; npm test: 291 tests passed, 1 skipped (link test); npm run test:e2e: 28 tests passed; manual controls 1 to 10 passed (Noam)

---

# VERSION 0.1.77

Release Type:
Architecture Decision

Status:
Completed

Date:
2026-11-01

## Added

- ADR-034 (DECISIONS.md) and ADM-030 (ARCHITECTURE_DECISION_MATRIX.md 2.6.0): definitions and methods of the model analysis (decisions D1 to D10 of Noam, 2026-11-01, analysis of lot 75): geometry only in Phase 9, classification in Phase 10; analysis of the object as placed on the build plate (scale and rotation, not position); overhangs from the vertical with a threshold of 45 degrees; bridges = flat regions facing down with at least two supports; stability with the tip test and the height ratio on the convex hull of the contact points (correction of Noam: an object on legs is stable), contactArea = real area of the faces lying on the plate; thin walls with rays towards the inside (three-mesh-bvh 0.9.17, installed in lot 79), 0.8 mm, independent of the printer; non-blocking warning for a mesh not closed; automatic start in a Web Worker; Analysis section; target 1M triangles < 5 s
- DATA_SCHEMA.md 3.9.0: Complete Analysis Schema: dimensions {width, depth, height}, stability.centerOfGravity {x, y, z}, classification null = not yet classified; Analysis Rules (frame, units, ranges, definition of each value, Known Duplication of dimensions and geometry, mesh not closed, strict validation, compatibility); units Angle and Percentage; Object Classification Schema: no recommendation while the classification is null (REC_002)
- tests/unit/schemas/AnalysisSchema.test.ts (9 tests)

## Changed

- src/schemas/AnalysisSchema.ts: every part strict (no field outside DATA_SCHEMA.md); dimensions and centerOfGravity with their three values; finite values, not negative except the center of gravity; whole numbers for vertices, triangles, bridge count and risk; maxAngle at most 90; percentage and riskScore at most 100; classification nullable (RecommendationSchema unchanged)
- src/types/Analysis.ts: classification is Classification or null; meaning of Dimensions and CenterOfGravity
- src/recommendation_engine/RecommendationEngine.ts, RecommendationBuilder.ts: REC_002 when the classification of the analysis is null; the builder receives the classification
- src/services/AnalysisService.ts, src/gui/panels/AnalysisPanel.tsx (both unused, rewritten or deleted later, ADR-034 D9): classification null handled
- PHASES_IMPLEMENTATION_PLAN.md: Phase 9 In Progress, its decisions and the order of the lots 75 to 81; Object Classification, Category Detection and Confidence Score moved to Phase 10; lot "overhangs in red" after the closure of Phase 9 (D8 option B)
- GUI_SPEC.md: Tools Menu (Analyze Models, Recompute Analysis, automatic start), Analysis Section (Phase 9 content, cm³ and cm²), Status Bar (Analyzing…), Error Handling UI (ANA_001, ANA_002), Future GUI Features (Overhang Display)
- ERROR_CODES_SPEC.md 2.3.0: ANA_001 (no analysis) and ANA_002 (warning, non-blocking: mesh not closed); ANA_003 and ANA_004 not used in Phase 9
- PERFORMANCE_SPEC.md 1.1.0: Analysis Performance (Web Worker, 1M triangles < 5 s, at most 200 000 points for the thin walls)
- TEST_PLAN.md: Analysis Engine Unit Tests (built models: cube of 20 mm with a thickness of 20 mm, tower, sphere, stool on four legs with a low risk, bridges, cantilever, thin plate, mesh not closed, empty mesh), Scene To Analysis, Large Mesh Tests
- API_SPEC.md: Analysis Result follows DATA_SCHEMA.md 3.9.0, classification null until Phase 10
- FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md: tests/unit/schemas/AnalysisSchema.test.ts
- PASSATION.md: lot 76, decisions 79 to 81, Phase 9 in "Travail restant"

## Known Limitations

- No analysis is computed yet (lots 77 to 80); three-mesh-bvh is not installed yet (lot 79)
- Bridges, and the volume and the thickness of a mesh that is not closed, are approximations (ADR-034)

## Validation Result

- Windows 11 (2026-11-01): lot 76 on GitHub (ea4862f, identical to the lot); npm run check:locales: 376 keys; npm run check:ipc: 28 channels; typecheck and lint without error; npm test: 300 tests passed, 1 skipped (link test); npm run test:e2e: 28 tests passed (Noam)

---

# VERSION 0.1.78

Release Type:
Model Analysis

Status:
Completed

Date:
2026-11-01

## Added

- Base computation of the model analysis (Phase 9, lot 77; ADR-034 D2, D4, D6, D7; DATA_SCHEMA.md 3.9.0, Analysis Rules), on the object as placed on the build plate (scale and rotation applied, position ignored): distinct vertices (welded), dimensions, geometry (volume enclosed by the mesh, surface area), mesh (vertices, triangles), center of gravity relative to the center of the object (center of the surface when the volume is 0), stability (contactArea = area of the triangles lying on the plate; height ratio and tip risk on the convex hull of the contact points, risk 100 when the center of gravity is outside the hull or without contact area), open edges (mesh not closed = warning ANA_002, non-blocking); empty or unreadable mesh = ANA_001
- src/model_analysis/AnalysisError.ts: AnalysisError (ANA_001) and AnalysisCancelledError (computation no longer needed)
- src/model_analysis/workers/modelAnalysis.worker.ts: Web Worker of the analysis (no Electron, KI-024)
- src/model_analysis/AnalysisRunner.ts: runs one analysis in a worker (copy of the triangle data transferred, worker terminated at the end, AbortSignal to drop a computation); used by AnalysisService in lot 80
- tests/unit/model_analysis/ModelAnalyzer.test.ts (23 tests): cube of 20 mm, cube scaled and turned, center of gravity turned with the object, cube turned 45 degrees (contact on an edge), tower (risk 80), sphere (risk 100), stool on four legs (ratio 1.125, risk 3), center of gravity outside the hull (risk 100), contact hull, cube without one face (ANA_002), flat mesh, empty and unreadable meshes (ANA_001), repeatable, worker messages and cancel

## Changed

- src/model_analysis/MeshAnalyzer.ts, MeshValidator.ts, GeometryAnalyzer.ts, StabilityAnalyzer.ts, ModelAnalyzer.ts: templates of Phase 0 rewritten with the real computations, under the same names (ADR-034 D9); nothing used them; PrintabilityAnalyzer.ts unchanged until lot 78
- PHASES_IMPLEMENTATION_PLAN.md: progress of Phase 9 (lot 77)
- FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md: the files of src/model_analysis/ and the new test
- PASSATION.md: lot 77

## Known Limitations

- Nothing starts the analysis yet and nothing is shown: automatic start, Analysis section and ANA_* messages come with lot 80; overhangs and bridges with lot 78, thin walls with lot 79
- Two corners are the same vertex only when their stored coordinates are equal (no tolerance): a mesh with tiny gaps is reported as not closed (ANA_002)

## Validation Result

- Windows 11 (2026-11-01): lot 77 on GitHub (75861e2, identical to the lot); npm run check:locales: 376 keys; npm run check:ipc: 28 channels; typecheck and lint without error; npm test: 323 tests passed, 1 skipped (link test); npm run test:e2e: 28 tests passed (Noam)

---

# VERSION 0.1.79

Release Type:
Model Analysis

Status:
Completed

Date:
2026-11-01

## Added

- Overhangs and bridges of the model analysis (Phase 9, lot 78; ADR-034 D3; DATA_SCHEMA.md 3.9.0, Analysis Rules), on the object as placed on the build plate: angle of each triangle facing down measured from the vertical (0 = vertical wall, 90 = flat ceiling), triangles lying on the plate excluded; overhangs.maxAngle = largest angle, percentage = area beyond 45 degrees divided by the surface area, detected = a triangle beyond 45 degrees; flat regions = triangles beyond 80 degrees joined by their edges; support = border edge where the next triangle goes down, supports joined by a vertex count as one; bridge = flat region with at least two separate supports; longestBridge = largest span, span = shortest distance between two supports of the bridge
- tests/unit/model_analysis/ModelAnalyzer.test.ts: 8 tests (31 in all): cube of 20 mm (no overhang, no bridge), cube turned 45 degrees around X (angle 45, percentage 0, not detected), two pillars and a slab (1 bridge, span 20 mm, angle 90), cantilever (0 bridges, overhang detected, angle 90), table on four legs (1 bridge, shortest gap), bridge turned on the plate, bridge upside down (no bridge), sphere (overhangs, no bridge)

## Changed

- src/model_analysis/PrintabilityAnalyzer.ts: template of Phase 0 rewritten (ADR-034 D9): downAngles, analyzeOverhangs, analyzeBridges, pure functions; the class PrintabilityAnalyzer and getPrintabilityScore removed (no field in DATA_SCHEMA.md; nothing used them); thin walls come with lot 79
- src/model_analysis/ModelAnalyzer.ts: the result of the analysis (and of its Web Worker) contains overhangs and bridges
- PHASES_IMPLEMENTATION_PLAN.md: progress of Phase 9 (lot 78)
- FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md: PrintabilityAnalyzer.ts and ModelAnalyzer.test.ts
- PASSATION.md: lot 78
- 0.1.78 Completed with the results of Noam

## Known Limitations

- Nothing starts the analysis yet and nothing is shown (lot 80); thin walls with lot 79
- Bridges are an approximation (ADR-034): a curved or slanted bridge can be counted wrongly; a ceiling carried all around by one wall (one support) is an overhang only

## Validation Result

- Windows 11 (2026-11-02): lot 78 on GitHub (751bfab, identical to the lot); npm run check:locales: 376 keys; npm run check:ipc: 28 channels; typecheck and lint without error; npm test: 331 tests passed, 1 skipped (link test); npm run test:e2e: 28 tests passed (Noam)

---

# VERSION 0.1.80

Release Type:
Model Analysis

Status:
Completed

Date:
2026-11-02

## Added

- Thin walls of the model analysis (Phase 9, lot 79; ADR-034 D5; DATA_SCHEMA.md 3.9.0, Analysis Rules), on the object as placed on the build plate: at most 200 000 points of the surface, spread in proportion to the area, the same points at each computation, each inside its triangle and never on an edge; from each point a ray goes towards the inside (against the normal of its triangle) and ignores its own triangle; thickness = distance to the next face met (both sides of the faces); thinWalls.minimumThickness = smallest thickness in mm, 0 when no ray meets a face (flat mesh); detected = below 0.8 mm, independent of the printer
- Dependency three-mesh-bvh 0.9.17 (MIT, needs three >= 0.159), installed by Noam: BVH of the triangles for the rays, in the Web Worker of the analysis (no Electron, KI-024)
- tests/unit/model_analysis/ModelAnalyzer.test.ts: 9 tests (40 in all): full cube of 20 mm (20 mm), plate 0.5 mm thick (detected, 0.5 mm), the same plate turned on three axes, limit 0.8 mm (not thin) and 0.79 mm (thin), hollow box (walls of 1 mm and 0.6 mm), thinnest part of the object, sphere (about 20 mm), at most 200 000 points and the same result twice, mesh not closed and flat mesh

## Changed

- src/model_analysis/PrintabilityAnalyzer.ts: analyzeThinWalls (thin walls) added to overhangs and bridges
- src/model_analysis/ModelAnalyzer.ts: the result of the analysis (and of its Web Worker) contains thinWalls
- package.json, package-lock.json: three-mesh-bvh 0.9.17 (installed and sent to GitHub by Noam, 134fec1)
- TECH_STACK.md: three-mesh-bvh installed
- PHASES_IMPLEMENTATION_PLAN.md: progress of Phase 9 (lot 79)
- FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md: PrintabilityAnalyzer.ts and ModelAnalyzer.test.ts
- PASSATION.md: lot 79
- 0.1.79 Completed with the results of Noam
- KNOWN ISSUES: KI-027 (deepmerge) and KI-028 (minimatch) added: npm audit reports them in development tools only (shadcn, eslint, typescript-eslint), not in the application delivered (npm audit of Noam, 2026-11-02: 17 reports, 2 low, 14 moderate, 1 high = KI-026)

## Known Limitations

- Nothing starts the analysis yet and nothing is shown (lot 80)
- The thickness is measured at points of the surface: a thin part whose area is too small to receive a point can be missed; on a mesh not closed, the thickness is approximate (ANA_002)

## Validation Result

- Windows 11 (2026-11-02): npm run check:locales: 376 keys; npm run check:ipc: 28 channels; typecheck and lint without error; npm test: 340 tests passed, 1 skipped (link test); npm run test:e2e: 28 tests passed (Noam)

---

# VERSION 0.1.81

Release Type:
Model Analysis

Status:
Completed

Date:
2026-11-02

## Added

- Interface of the model analysis (Phase 9, lot 80; ADR-034 D6, D7, D8; GUI_SPEC.md: Tools Menu, Analysis Section, Status Bar, Error Handling UI)
- Automatic analysis (ADR-034 D7): an object without analysis (after its import), or whose analysis became outdated (rotation or scale), is analyzed once the gesture is over or the value confirmed, never during a gesture (drag, gizmo); one object at a time, in the Web Worker of the analysis; a computation no longer needed (object removed, or turned or scaled again) is dropped
- src/services/AnalysisService.ts rewritten (ADR-034 D9): starts the analysis, builds the Complete Analysis Schema (analysisId kept, status generated, classification null), validates it with AnalysisSchema and stores it in analysisStore; serialize, deserialize, isPrintable, getConfidenceLevel and getConfidenceScore removed (nothing uses them; ConfidenceScorer stays for Phase 10)
- src/state/analysisTaskStore.ts: objects being analyzed, warnings ANA_002, messages of the analysis (not project data, not saved)
- src/gui/sidebar/AnalysisSection.tsx: Analysis section of the Properties Panel: status (Up to date, Outdated, Analyzing…, No analysis), dimensions (mm), volume (cm³), surface area (cm²), mesh (triangles, vertices), overhangs, bridges, thin walls (minimum thickness, "Thin walls detected" under 0.8 mm), stability (contact area in cm², height ratio, tip risk out of 100 with its level); warning of a mesh not closed (ANA_002); several selected objects: "Select a single object"; numbers in the format of the language
- src/gui/analysis/AnalysisMessages.tsx: messages ANA_001 (error) and ANA_002 (warning) over the viewport, under the messages of the import, until closed; the clicks in the viewport go through them (lot 55)
- Tools > Analyze Models (objects without an analysis up to date, including those whose analysis failed) and Tools > Recompute Analysis (selected objects, even when up to date) enabled; disabled while the scene has no object (Recompute Analysis: no selected object)
- Toolbar, Analyze: same action as Tools > Analyze Models, disabled while the scene has no object
- Status bar, Analysis: "Analyzing…" while an analysis is computed, otherwise the status of the analysis of the selected object
- 31 translation keys (407 in all), in English, French and Hebrew
- tests/unit/services/AnalysisService.test.ts: 13 tests (import, one object at a time, rotation with analysisId kept, move without new computation, gesture, computation dropped after a new rotation or a removal, ANA_001 and retry by Analyze Models, result refused by AnalysisSchema, object without geometry, ANA_002 shown once, Recompute Analysis, stop); tests/unit/services/TransformService.test.ts: 1 test (gesture state)
- tests/e2e/analysis.spec.ts: 4 tests (analysis shown after the import with the status bar, new analysis after a change of scale, mesh not closed with ANA_002, Tools menu, Analyze button and several selected objects)

## Changed

- src/services/TransformService.ts: isGestureActive() and onGestureEnd() (the analysis waits for the end of a gesture)
- src/gui/sidebar/RightSidebar.tsx: the Analysis section shows AnalysisSection
- src/gui/statusbar/StatusBar.tsx: Analysis Status
- src/gui/menus/MenuBar.tsx: Analyze Models, Recompute Analysis
- src/gui/toolbars/Toolbar.tsx: Analyze
- src/gui/App.tsx: starts the automatic analysis (AnalysisService.start)
- src/gui/import/ImportDropZone.tsx, src/gui/import/ImportStatus.tsx: one place over the viewport for the messages of the import and of the analysis
- GUI_SPEC.md: Toolbar Buttons (Analyze); Error Handling UI (ANA_002 shown once per object over the viewport, always in the Analysis section; failed analysis computed again after a new rotation or scale, or by the Tools menu)
- DOMAINS_DEPENDENCY_MATRIX.md: AnalysisService in the Service Domain
- PHASES_IMPLEMENTATION_PLAN.md: progress of Phase 9 (lot 80)
- FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md: AnalysisService.ts, analysisTaskStore.ts, AnalysisSection.tsx, AnalysisMessages.tsx, the tests; AnalysisPanel.tsx removed
- PASSATION.md: lot 80
- 0.1.80 Completed with the results of Noam
- KNOWN ISSUES: KI-015 (AnalysisPanel removed) and KI-011 (AnalysisPanel and AnalysisService no longer concerned) updated

## Removed

- src/gui/panels/AnalysisPanel.tsx (never used, English text in the code; replaced by the Analysis section; ADR-034 D9)

## Known Limitations

- The faces in overhang are not shown in red in the 3D view: separate lot after the closure of Phase 9 (decision 81)
- The analyses are not saved in a project yet (Phase 13, Project Persistence)

## Validation Result

- Windows 11 (2026-11-02): lot 80 on GitHub (5fd7494, identical to the lot; AnalysisPanel.tsx deleted on GitHub in ae893a6 and in the local folder); npm run check:locales: 407 keys; npm run check:ipc: 28 channels; typecheck and lint without error; npm test: 354 tests passed, 1 skipped (link test); npm run test:e2e: 32 tests passed; manual controls 1 to 7 passed (Noam)
- Remarks of Noam: the other sections kept the point as decimal separator (for example Price per kg 24.99): fixed in 0.1.82; getConfidenceLevel and getConfidenceScore were removed although they were not in the table of ADR-034 D9: accepted, with the rule restated (any removal of code beyond what Noam validated is asked first)

---

# VERSION 0.1.82

Release Type:
Model Analysis

Status:
Completed

Date:
2026-11-02

## Added

- Technical Phase 9 - Model Analysis closed (PHASES_IMPLEMENTATION_PLAN.md: progress and validation result, from the checks and manual controls of Noam for lots 76 to 80)
- Number format of the language in every section (remark of Noam on lot 80; GUI_SPEC.md, Localization Support, Number Format): comma as decimal separator in French, point in English and Hebrew, two decimals at most, in the Printer, Material, Filament, Transform and Analysis sections, the status bar, the plate size and the fields of the Printer Manager and the Filament Manager; a value only read uses the digit grouping of the language (as the Analysis section did), a value in a field has none
- src/i18n/NumberFormatter.ts: formatNumber (value read), formatFieldNumber (value in a field), decimalSeparator
- tests/unit/i18n/NumberFormatter.test.ts: 3 tests; tests/unit/gui/dialogs/printerForm.test.ts: 1 test (numbers of a printer in the three languages); tests/unit/gui/dialogs/filamentForm.test.ts: French and Hebrew checked in an existing test
- tests/e2e/app.spec.ts: 1 test (numbers in French in the Printer, Filament, Transform and Analysis sections, value typed with a comma, point again in English)

## Changed

- src/gui/sidebar/profileRows.tsx (formatNumber), PrinterSection.tsx (format), FilamentSection.tsx, TransformSection.tsx (format), AnalysisSection.tsx, RightSidebar.tsx, src/gui/statusbar/StatusBar.tsx, src/gui/App.tsx (plate size), src/gui/dialogs/printerForm.ts and filamentForm.ts (text; printerToForm and filamentToForm take the language, English by default), PrinterManagerDialog.tsx, FilamentManagerDialog.tsx (diameters of the list): numbers through NumberFormatter; no function and no file removed
- AnalysisSection.tsx: its own Intl.NumberFormat replaced by NumberFormatter (same format; -0 shown as 0)
- GUI_SPEC.md: Localization Support, Number Format; Printer Manager, Filament Manager, Transform Section and Analysis Section refer to it
- PHASES_IMPLEMENTATION_PLAN.md: Phase 9 Completed
- FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md: NumberFormatter.ts and its tests
- PASSATION.md: Phase 9 Completed; decision 82 (number format); decision rule, removal of code: asked first even after a validated list (Noam, 2026-11-02)
- 0.1.81 Completed with the results of Noam

## Known Limitations

- No file removed in this lot: the deletions of the ADR-034 D9 table were made in lots 77 to 80 (AnalysisPanel.tsx in lot 80); every file of src/model_analysis/ is used
- A field of the Printer Manager or of the Filament Manager already open keeps the separator of the language in which it was opened; both separators are accepted
- The faces in overhang are not shown in red in the 3D view yet: separate lot after this closure (decision 81)

## Validation Result

- Windows 11 (2026-11-03): lot 81 on GitHub (8c6d016, identical to the lot); npm run check:locales: 407 keys; npm run check:ipc: 28 channels; typecheck and lint without error; npm test: 358 tests passed, 1 skipped (link test); npm run test:e2e: 33 tests passed; manual controls 1 to 6 passed (Noam); Phase 9 closed
- Request of Noam: RightSidebar.tsx and StatusBar.tsx formatted with Prettier, format only: done in 0.1.83

---

# VERSION 0.1.83

Release Type:
Model Analysis

Status:
Completed

Date:
2026-11-03

## Added

- Overhang Display (decision of Noam 81, ADR-034 D8 option B; GUI_SPEC.md, Overhang Display): the triangles beyond 45 degrees of all the objects of the scene, selected or not (choice of Noam, Q1 B), drawn in red in the 3D viewport, the same triangles as overhangs.percentage of the analysis (angle from the vertical, triangles on the build plate excluded); shown only while the analysis of the object is up to date (nothing during a rotation or a scale, until the object is analyzed again); off at each start, not saved
- Button Overhangs over the 3D viewport, next to Move, Rotate and Scale (its own toolbar "Show Overhangs"), pressed while the display is on, disabled while the scene has no object; View > Show Overhangs (check item), the same switch
- src/model_analysis/PrintabilityAnalyzer.ts: overhangTriangles (index of each triangle beyond 45 degrees, same rule as analyzeOverhangs); ModelAnalysisResult.overhangTriangles (computed in the Web Worker of the analysis; not part of the analysis, never stored in a project)
- src/state/analysisTaskStore.ts: overhangTriangles by objectId (setOverhangTriangles; forgotten with the object)
- src/state/viewportStore.ts: showOverhangs, setShowOverhangs
- src/renderer/ObjectRenderer.ts: syncOverhangs (red mesh child of the object, drawn over its faces, never picked)
- src/constants/ViewportConstants.ts: OVERHANG_COLOR (#E5484D, the red of the axis X)
- 2 translation keys (409): view.showOverhangs, view.overhangs (Hebrew wording of Noam: « הצג אזורים תלויים », « אזורים תלויים »)
- Tests: tests/unit/model_analysis/ModelAnalyzer.test.ts 4 tests, tests/unit/services/AnalysisService.test.ts 1 test, tests/unit/renderer/ObjectRenderer.test.ts 3 tests; tests/e2e/analysis.spec.ts 1 test

## Changed

- src/services/AnalysisService.ts: keeps the triangles beyond 45 degrees of each analysis stored (analysisTaskStore)
- src/gui/viewport/Viewport.tsx: draws the red triangles of all the objects whose analysis is up to date (reads the analysis stores, computes nothing)
- src/gui/toolbars/TransformModeBar.tsx: button Overhangs; src/gui/menus/MenuBar.tsx: View > Show Overhangs
- src/gui/sidebar/RightSidebar.tsx, src/gui/statusbar/StatusBar.tsx: Prettier format only (request of Noam), no change of code
- GUI_SPEC.md: View Menu, Toolbar Buttons, Overhang Display (3D Viewport); removed from Future GUI Features
- PHASES_IMPLEMENTATION_PLAN.md: lot of the Overhang Display done
- PASSATION.md: lot 82, decision 83
- 0.1.82 Completed with the results of Noam

## Known Limitations

- An object whose analysis failed (ANA_001) has no red triangles
- A long label of a menu goes on two lines (View > Show Overhangs, like Tools > Recompute Analysis): width of the menus unchanged

## Validation Result

- Windows 11 (2026-11-04): corrected lot 82 on GitHub (f38651e, identical to the lot); npm run check:locales: 409 keys; npm run check:ipc: 28 channels; typecheck and lint without error; npm test: 366 tests passed, 1 skipped (link test); npm run test:e2e: 34 tests passed; manual controls 1 to 8 passed, with the choice Q1 B: the red stays after Escape (Noam)
- Request of Noam: the Hebrew label analysis.overhangs of the Analysis section, as the button and the menu: done in 0.1.84

---

# VERSION 0.1.84

Release Type:
Model Analysis

Status:
Completed

Date:
2026-11-04

## Changed

- public/locales/he.json: analysis.overhangs « אזורים תלויים » instead of « תליות », the same words as the button Overhangs and View > Show Overhangs (request of Noam, 2026-11-04)
- PASSATION.md: lot 82 on main and validated, lot 83 (analysis of Phase 10 - Classification and Recommendation Engine, decisions in lot83-phase10-analyse/PHASE10-ANALYSE.md, outside the repository)
- 0.1.83 Completed with the results of Noam

## Known Limitations

- No code changed for Phase 10 in this lot: the decisions of the analysis are waiting for the answers of Noam

## Validation Result

- Windows 11 (2026-11-05): lot 83 on GitHub (2359221, identical to the lot); npm run check:locales: 409 keys; « אזורים תלויים » shown in the Analysis section (Noam)
- Answers of Noam to the decisions D1 to D13 of Phase 10 (2026-11-05): all A, except D5 A corrected (one name for the tree supports in every preset), D6 A corrected (print speed at most 100 mm/s when the printer does not publish maxPrintSpeed, with VALUE_LIMITED; a prudent travel speed when maxTravelSpeed is not published; test Ultimaker S5 + Fast Prototype) and D12 B (details folded): written in 0.1.85

---

# VERSION 0.1.85

Release Type:
Architecture Decision

Status:
Completed

Date:
2026-11-05

## Added

- ADR-035 (DECISIONS.md) and ADM-031 (ARCHITECTURE_DECISION_MATRIX.md 2.7.0): classification and recommendation rules of Phase 10 (decisions D1 to D13 of Noam, 2026-11-05, analysis of lot 83): scope; automatic classification from 10 measured features, 5 categories, confidence at most 75, file name not used; object type chosen by the user (classification.source); 11 presets in data/presets/ read by the main process (preset:getAll); one name tree for the tree supports (correction of Noam); limits of the printer, the material and the filament (KI-008), 100 mm/s print and 150 mm/s travel when the printer does not publish its speed (correction of Noam; 150 mm/s proposed, to be confirmed); temperatures {nozzle, bed}; fan of the filament or of the family; supports above 60 degrees or 50 mm of bridge; brim; 13 warning codes; confidence 100 minus reductions (KI-010); automatic recommendation (Object Reference Rule 11); Recommendation section with "Details" folded (D12 B); table of deletions (D13)
- DATA_SCHEMA.md 3.10.0: Object Classification Schema: source (automatic or user; read as automatic when absent) and Classification Rules (features, confidence, user choice kept after a new analysis); Repository Data Schema type preset; Print Preset Schema: Preset Settings (no fan value, strict); Support Schema {enabled, type} and Support Type values none, standard, tree (organic removed); Recommended Profile Schema: temperature {nozzle, bed}; Recommendation Rules (filamentId null when no filament, warnings with source recommendation); Object Reference Rule 11 (change of printer, material, filament or object type); recommendation warnings (message never shown, one per code); Known Duplication of the Recommended Settings Schema; Filament recommendedProfile not used by Phase 10
- OBJECT_CLASSIFICATION_SPEC.md 1.2.0: Automatic Classification (Geometric Features with their thresholds and definitions, Category Rules, never chosen automatically), User Choice
- PRINT_PRESETS_SPEC.md 1.3.0: Shipped Presets, Preset Values (11 presets, speeds in mm/s), engine defaults; Flexible not selected automatically in Phase 10
- RECOMMENDATION_RULES.md 1.1.0: Rules Of Version 1.1.0 (inputs and order, Limits, Temperature And Cooling, Retraction, Supports And Adhesion, Recommendation Warnings, Confidence); overhang severity aligned on SUPPORT_GENERATION_SPEC.md

## Changed

- SUPPORT_GENERATION_SPEC.md 1.1.0: Organic and Tree are one stored value, tree
- GUI_SPEC.md: Tools Menu and Toolbar Buttons (Generate Recommendations, Generate), Print Preset Section (display of the preset of the selected object), Recommendation Section (object type, preset, warnings, confidence; the rest under "Details"), Status Bar (Active Preset)
- ERROR_CODES_SPEC.md 2.4.0: REC_001 (failure, in the section), REC_002 (information: no printer or no material, no classification, no Balanced preset, no fan value), REC_003 not used in Phase 10
- SLICER_EXPORT_SPEC.md 1.1.0: nozzle and bed temperatures resolved (temperature.nozzle, temperature.bed); vase mode added to the Required Data Model Extensions; support type table without organic
- PHASES_IMPLEMENTATION_PLAN.md: Phase 10 In Progress, its decisions and the order of the lots 83 to 89
- TEST_PLAN.md: Recommendation Engine Unit Tests (classification, presets, recommendation with the test Ultimaker S5 + Fast Prototype, interface)
- PASSATION.md: lot 84, Phase 10 In Progress, versions of the documents, decision 84
- 0.1.84 Completed with the results of Noam
- KNOWN ISSUES: KI-008, KI-010, KI-011, KI-012 and KI-015 updated (rules written, resolved by lots 85 to 88); KI-029 added (vase mode)

## Known Limitations

- Documentation only: no code changed. The code follows DATA_SCHEMA.md 3.9.0 until the lot that implements each change: classification.source in lot 85; Preset Settings without fanSpeed and support types without organic in lot 86; temperature, filamentId null and the Warning Schema of the recommendation in lot 87
- The thresholds of the classification are a first setting, checked before the closure of Phase 10

## Validation Result

- Windows 11 (2026-11-05): lot 84 on GitHub (25efb78, identical to the lot); documentation only, nothing to run (Noam)
- Answers of Noam: Q1 C (travel at most 150 mm/s when maxTravelSpeed is null, without warning; VALUE_LIMITED kept for the print speed), Q2 A (tree only, organic removed): written in 0.1.86
- Remark of Noam for the classification: open_top must check that the bottom is surrounded by walls; an L bracket is neither a container nor a vase: written in 0.1.86

---

# VERSION 0.1.86

Release Type:
Classification Engine

Status:
Completed

Date:
2026-11-05

## Added

- Automatic classification of each object, computed with its analysis in the Web Worker of the analysis (ADR-035 D2; OBJECT_CLASSIFICATION_SPEC.md 1.2.1; DATA_SCHEMA.md 3.10.0, Classification Rules): the 10 geometric features, the 5 category rules (vase 75, container 70, miniature 70, figurine 65, mechanical_part 65, otherwise unknown 0), subcategory "", detectedTags [], classificationVersion 1.2.1, source automatic
- src/classification_engine/FeatureDetector.ts: small, large, tall, flat (dimensions); planar, curved (planar regions within 1 degree, at least 1 % of the surface); holes (genus of the welded mesh, closed mesh only); hollow (volume / volume of the convex hull, three ConvexHull); open_top (vertical ray at the center, face turned up below 50 % of the height, and four horizontal rays +X, -X, +Y, -Y from just above the bottom that each meet a face, remark of Noam); thin_walls (analysis)
- src/constants/AnalysisConstants.ts: CLASSIFICATION_SOURCES, GEOMETRIC_FEATURES, FEATURE_THRESHOLDS, CATEGORY_RULES, USER_CLASSIFICATION_CONFIDENCE
- src/types/Classification.ts: ClassificationSource, GeometricFeature, field source
- Tests: tests/unit/classification_engine/Classification.test.ts (25 tests: models of TEST_PLAN.md, L bracket neither container nor vase, open box with three walls, vase upside down, rules, confidence, validator, user choice, classification without source), tests/unit/classification_engine/testModels.ts (models built in the tests); tests/unit/services/AnalysisService.test.ts 1 test (category chosen by the user kept after a rotation)

## Changed

- src/classification_engine/CategoryDetector.ts, ConfidenceScorer.ts, ClassificationEngine.ts rewritten under the same names (ADR-035 D13): rules of OBJECT_CLASSIFICATION_SPEC.md 1.2.1 instead of keywords that nothing produced; ClassificationEngine.classifyModel (Web Worker) and keepUserChoice (a category chosen by the user stays after a new analysis, with confidence 100 and the features just measured); ConfidenceScorer.calculate: confidence of the rule, 100 for the user
- src/classification_engine/ClassificationValidator.ts: called for every classification (KI-011); checks the source and the names, order and uniqueness of the geometric features
- src/schemas/AnalysisSchema.ts: classification.source (automatic or user), read as automatic when absent (DATA_SCHEMA.md 3.10.0)
- src/model_analysis/ModelAnalyzer.ts: PlacedMesh, ModelClassifier; ModelAnalysisResult.classification; analyzeModel and runAnalysisRequest take the classifier given by the worker (the Analysis Domain does not import the Classification Domain)
- src/model_analysis/workers/modelAnalysis.worker.ts: gives ClassificationEngine.classifyModel to the analysis
- src/services/AnalysisService.ts: stores the classification of the result; keeps a category chosen by the user
- OBJECT_CLASSIFICATION_SPEC.md 1.2.1: open_top requires walls around the bottom (remark of Noam, 2026-11-05: an L bracket is neither a container nor a vase)
- RECOMMENDATION_RULES.md 1.1.1, Limits: travel at most 150 mm/s when maxTravelSpeed is null, without warning (answer C of Noam); VALUE_LIMITED kept for the print speed (100 mm/s when maxPrintSpeed is null) and the other limits; tree only, organic removed (answer A of Noam, removed from the code in lot 86)
- DECISIONS.md (ADR-035 D5, D6 and Consequences): answers C and A of Noam
- TEST_PLAN.md: classification tests (L bracket, open box with three walls, vase upside down); Ultimaker S5 test: travel 150 mm/s without warning
- DOMAINS_DEPENDENCY_MATRIX.md: Analysis Worker (the worker joins the Analysis and Classification Domains); AnalysisService and the classification
- DIRECTORY_PURPOSES.md, FILE_STRUCTURE.md: FeatureDetector.ts; copies of src/optimization_engine/ removed
- PASSATION.md: lot 85, decision 85, decision 7 changed
- 0.1.85 Completed with the results of Noam
- KNOWN ISSUES: KI-011 updated (validator called; the confidence level shown in lot 88)

## Removed

- src/optimization_engine/CategoryDetector.ts, ClassificationEngine.ts, ClassificationValidator.ts, ConfidenceScorer.ts: copies never used (ADR-035 D13, decision of Noam of 2026-11-05 changing the decision of 2026-10-13)
- ConfidenceScorer.isReliable (never called; ADR-035 D13) and the keyword search of CategoryDetector

## Known Limitations

- The classification is computed and stored but not shown yet: the object type appears in the Recommendation section in lot 88; the choice of the user is kept by the analysis, but chosen in the interface only from lot 88
- The automatic classification is computed on the object as placed: an object turned upside down can change category (a vase upside down is not a vase); a category chosen by the user does not depend on the orientation
- Convex hull (hollow): about 1.3 s more for a sphere of 250 000 triangles, 7 s for 1 million (worst case: every vertex on the hull); the analysis target (1 million triangles in less than 5 s, PERFORMANCE_SPEC.md) is checked at the closure of Phase 10 on the models of Noam
- The thresholds of the classification are a first setting, checked before the closure of Phase 10

## Validation Result

- Windows 11 (2026-11-06): lot 85 on GitHub (0fb4fd6, identical to the lot); 409 keys, 28 channels, typecheck and lint without error, 392 tests passed and 1 skipped, 34 end-to-end tests passed; the four copies of src/optimization_engine/ deleted (Noam)
- Answer of Noam: Q1 A (never a warning for the travel, also when a published maxTravelSpeed lowers it): written in 0.1.88
- Remark of Noam on the performance: 7 s for 1 million triangles is above the target of 5 s; the convex hull is already computed on the welded vertices (unique), so the optimization stays for lot 89

---

# VERSION 0.1.87

Release Type:
Print Presets

Status:
Completed

Date:
2026-11-06

## Added

- data/presets/: the 11 shipped presets (ADR-035 D4 and D5; PRINT_PRESETS_SPEC.md 1.3.1, Shipped Presets and Preset Values): ultra_quality, high_quality, balanced, draft, fast_prototype, functional, structural, engineering, flexible, miniature, vase; one file per category (Repository Data Schema envelope, type preset, source Official, id = category, version 1.0.0, validated false); confidenceScore 100, supportEnabled false, adhesion skirt; no Custom preset (Phase 15)
- src/preset_engine/PresetLoader.ts: loading of the presets by the main process (PrinterProfileStorage, PresetProfileFileSchema, source Official); a damaged or invalid file and a duplicate id are refused with SCH_001 in the log, the other presets stay available
- src/electron/ipc/PresetIPC.ts and the channel preset:getAll (IpcChannels.ts: 29 channels; main.ts loads data/presets/ at start); no synchronization with the profile repository in Phase 10
- src/schemas/PrintPresetSchema.ts: PresetSettingsSchema and PresetSchema strict (whole numbers of walls and layers, infill 0 to 100, positive layer height and speed), PresetProfileFileSchema (DATA_SCHEMA.md 3.10.0, Print Preset Schema, Preset Settings, Repository Data Schema type preset)
- Tests: tests/unit/preset_engine/PresetLoading.test.ts (18 tests: the 11 presets and their values, fanSpeed and organic refused, refused file, other source, duplicate id, preset:getAll); tests/e2e/preset.spec.ts (preset:getAll in the built application)

## Changed

- src/types/PrintPreset.ts, src/constants/PresetConstants.ts: support types without organic (tree is the only name of the tree supports, answer A of Noam, 2026-11-05); field fanSpeed removed from the preset settings (ADR-035 D5, D13); PRESET_DEFAULTS.supportType tree
- API_SPEC.md: PresetIPC Channels (preset:getAll) and the allow list
- PRINT_PRESETS_SPEC.md 1.3.1: id of the envelope = category, version 1.0.0, refused file reported with SCH_001
- ERROR_CODES_SPEC.md 2.4.1: SCH_001 also for a refused preset file (no preset code exists)
- DOMAINS_DEPENDENCY_MATRIX.md: the Presets Domain may depend on the Storage Domain (PresetLoader reads the files as the profiles)
- DIRECTORY_PURPOSES.md, FILE_STRUCTURE.md, ARCHITECTURE.md, API_START_HERE.md: src/preset_engine/ (PresetLoader.ts), PresetIPC.ts, data/presets/, PresetService.ts removed, tests
- TEST_PLAN.md: preset:getAll also tested end to end
- PASSATION.md: lots 86 and 87, grouped delivery of lots (rule of Noam, 2026-11-06), decision 86
- 0.1.86 Completed with the results of Noam

## Removed

- src/preset_engine/PresetManager.ts, PresetRepository.ts, PresetSelector.ts, PresetValidator.ts and src/services/PresetService.ts: never used, replaced by the loading of the presets and by DecisionEngine.selectPreset (ADR-035 D13, validated by Noam on 2026-11-05)
- Support type organic (types, constants, schemas) and field fanSpeed of the preset settings (ADR-035 D5, D13)

## Known Limitations

- The presets are loaded and served, but not read by the window yet: the Print Preset section and the status bar show the preset of the selected object from lot 88

## Validation Result

- Windows 11 (2026-11-06): lots 86 and 87 on GitHub (91de6de, identical to the lots); 409 keys, 29 channels, typecheck and lint without error, 448 tests passed and 1 skipped, 35 end-to-end tests passed; the five files of the list deleted, src/preset_engine/ keeps PresetLoader.ts only (Noam)

---

# VERSION 0.1.88

Release Type:
Recommendation Engine

Status:
Completed

Date:
2026-11-06

## Added

- Recommendation engine of Phase 10 (ADR-035 D5 to D10; RECOMMENDATION_RULES.md 1.1.2, Rules Of Version 1.1.0), in the order of Inputs And Order: preset of the classification; profile from the preset and the engine defaults (40, 80, 120 mm/s at most the print speed, travel 250 mm/s, minimum layer time 5 s); limits (print speed at most maxPrintSpeed or 100 mm/s when it is null, TPU 30 mm/s, travel at most maxTravelSpeed or 150 mm/s when it is null, layer height at most 75 % of the nozzle and 0.08 to 0.28 mm, temperatures at most the printer); temperatures {nozzle, bed} (published value, otherwise the middle of the range of the filament or the material rounded to 5 °C); fan (published, otherwise PLA 90, PETG 50, ABS 15, ASA 15, TPU 40); retraction (published, otherwise direct drive 0.8 mm 35 mm/s, bowden 5 mm 40 mm/s, unknown: direct drive and EXTRUDER_UNKNOWN; TPU distance divided by two); supports above 60 degrees or a bridge above 50 mm with the type of the preset, never with Vase (VASE_SUPPORTS_IGNORED); brim for a risk of at least 41, ABS, ASA or a tall object; the 13 warnings, one per code with its highest severity, most severe first; confidence 100 minus the reductions (KI-010)
- src/constants/RecommendationConstants.ts: the numbers of these rules, the codes and English reference messages of the warnings
- src/types/Recommendation.ts, src/schemas/RecommendationSchema.ts: temperature {nozzle, bed} (whole numbers, required), filamentId null when no filament is selected, supports without organic; src/types/Warning.ts and WarningSchema: source and recommendedAction (DATA_SCHEMA.md 3.10.0, Warning Schema)
- RecommendationEngine.generateRecommendation(input): analysis, meshClosed, printer, material, filament (or null), printer and filament of the user, presets; REC_002 without printer, material, analysis, classification, Balanced preset, fan value or temperature range; REC_001 when RecommendationSchema refuses the result
- Tests: tests/unit/recommendation_engine/RecommendationEngine.test.ts (38 tests, with the printers, materials, filaments and presets of data/: Ultimaker S5 + Fast Prototype at most 100 mm/s with VALUE_LIMITED and travel 150 mm/s, test required by Noam; travel never VALUE_LIMITED; temperatures of Bambu PLA Basic, Prusament PLA, PolyLite PLA; TEMPERATURE_UNSUPPORTED of Prusament ASA on Bambu A1; retraction; supports; brim; warnings; confidence; REC_002; schema)

## Changed

- src/recommendation_engine/DecisionEngine.ts: generate() takes the values of the rules; new rules temperature, cooling, retraction, requiresSupports, supports, adhesion, confidence; the supports follow RECOMMENDATION_RULES.md (above 60 degrees or a bridge above 50 mm, type of the preset) instead of organic forced for any overhang (private adjustSupports replaced)
- src/recommendation_engine/ValidationEngine.ts: applyLimits() (limits, VALUE_LIMITED, TEMPERATURE_UNSUPPORTED); validate() kept
- src/recommendation_engine/WarningEngine.ts: warnings of RECOMMENDATION_RULES.md 1.1.2 with their thresholds and severities (instead of the thresholds without source: angle above 60 high, risk above 75, bridge above 20 mm), finalize() (one per code, order of display)
- src/recommendation_engine/RecommendationEngine.ts, RecommendationBuilder.ts, src/services/RecommendationService.ts: inputs of the rules (printer, material, filament)
- RECOMMENDATION_RULES.md 1.1.2, Limits: the travel speed never gives VALUE_LIMITED, also when a published maxTravelSpeed lowers it (answer A of Noam, 2026-11-06)
- DECISIONS.md (ADR-035 D6): answer A of Noam
- TEST_PLAN.md: travel lowered by a published maxTravelSpeed without warning; limit under 10 % without warning
- PHASES_IMPLEMENTATION_PLAN.md: progress of lots 86 and 87
- DIRECTORY_PURPOSES.md, FILE_STRUCTURE.md: recommendation engine, RecommendationConstants.ts, tests
- KNOWN ISSUES: KI-008 and KI-010 resolved (removed); KI-012 updated (organic no longer forced, removed from the code)

## Removed

- DecisionEngine.shouldRecommend, calculateScore, getRecommendationLevel; WarningEngine.hasWarnings, getWarningCount (never called; ADR-035 D13)

## Known Limitations

- The engine is not called by the window yet: the automatic start (Object Reference Rule 11), the store and the Recommendation section come in lot 88
- KI-029 (vase mode) and the values per target slicer (KI-012) stay for Phase 14

## Validation Result

- Windows 11 (2026-11-06): validated with lot 86 (same delivery, same results; Noam)
- Remark of Noam (not urgent): 24 printers, among them all the Bambu Lab printers, always get EXTRUDER_UNKNOWN; their extruder type is to be checked again on the sheets of the manufacturers (only when the sheet says it clearly), then a new version of the profiles in slicyweb-profiles (PASSATION.md, remaining work)

---

# VERSION 0.1.89

Release Type:
Recommendation Interface

Status:
Completed

Date:
2026-11-06

## Added

- Automatic recommendation of each object (ADR-035 D11; DATA_SCHEMA.md 3.10.0, Object Reference Rules, rule 11): generated in the window, without Web Worker, as soon as the analysis of the object is up to date and a printer and a material are selected (the filament is optional); a change of the selected printer, material or filament makes the recommendations of all the objects outdated, then they are generated again at once; without a printer or a material they stay outdated
- src/services/RecommendationService.ts: loadPresets (preset:getAll, PresetSchema, preset store), start (automatic generation, rule 11), generate (Tools > Generate Recommendations and the Generate button: the selected objects, all the objects when none is selected, even when up to date), chooseObjectType (category chosen by the user or "Automatic", rule 11); REC_001 and REC_002 kept for the Recommendation section, an object is not tried again until its analysis or the selection changes, or Generate Recommendations is chosen
- src/state/recommendationTaskStore.ts: error of the last generation of each object (REC_001, REC_002), never saved
- src/gui/sidebar/RecommendationSection.tsx: Recommendation section (GUI_SPEC.md, Recommendation Section; ADR-035 D3, D12 option B): status; Object type ("Automatic (<category>)" then the 15 categories) with the classification confidence of the automatic classification; Preset; Warnings (translated text of each code, most severe first, critical in red); Recommendation confidence (score out of 100 and Excellent, High, Moderate, Low or Very Low); under "Details", folded by default: layer height, walls, top and bottom layers, infill, supports, adhesion, nozzle and bed temperatures, fan, five speeds, retraction; "Select a printer and a material" (REC_002); several objects: "Select a single object"
- src/classification_engine/ClassificationEngine.ts: chooseCategory (source user, confidence 100, measured features kept) and automaticOf (automatic classification computed again from the measured features, for "Automatic")
- src/constants/RecommendationConstants.ts: RECOMMENDATION_CONFIDENCE_LEVELS (RECOMMENDATION_RULES.md, Confidence)
- 61 translation keys in English, French and Hebrew (470 keys): texts of the section, the 13 warnings (warning.<CODE>), the levels of the recommendation confidence, the infill patterns, the support and adhesion types
- Tests: tests/unit/services/RecommendationService.test.ts (18 tests: automatic generation, filament optional, mesh not closed, rule 9, rule 11, printer and filament of the user, object type and Automatic, REC_001, REC_002, Generate, presets); tests/e2e/recommendation.spec.ts (2 tests: section, Details, object type, Print Preset section, status bar, Tools menu, Generate button, several objects)

## Changed

- src/gui/sidebar/RightSidebar.tsx: Recommendation section; Print Preset section: the preset of the recommendation of the selected object, "—" otherwise (display only, ADR-035 D12)
- src/gui/statusbar/StatusBar.tsx: Active Preset, same rule
- src/gui/menus/MenuBar.tsx (Tools > Generate Recommendations) and src/gui/toolbars/Toolbar.tsx (Generate): enabled when the scene has objects and a printer and a material are selected
- src/gui/App.tsx: reads the presets at start and starts the automatic recommendation
- GUI_SPEC.md (Recommendation Section): lot 88 details
- TEST_PLAN.md: tests of lot 88
- PHASES_IMPLEMENTATION_PLAN.md: progress of lot 88
- DIRECTORY_PURPOSES.md, FILE_STRUCTURE.md: RecommendationSection.tsx, recommendationTaskStore.ts, src/gui/panels/ removed
- PASSATION.md: lot 88; remaining work: extruder type of the 24 printers (remark of Noam)
- 0.1.87 and 0.1.88 Completed with the results of Noam
- KNOWN ISSUES: KI-011 resolved (removed); KI-015 updated (only src/renderer/Renderer.ts remains)

## Removed

- src/gui/panels/RecommendationPanel.tsx and PresetPanel.tsx: never used, text in English in the code, replaced by the Recommendation and Print Preset sections (ADR-035 D13, validated by Noam on 2026-11-05; KI-015)

## Known Limitations

- The recommendations and the object types are not saved in a project before Phase 13
- The choice of a preset by the user, the Custom preset and the change of the recommended values come in Phase 15
- The thresholds of the classification and the duration of the convex hull are checked at the closure of Phase 10 (lot 90), on the models of Noam

## Validation Result

- Windows 11 (2026-11-07): lot 88 on GitHub (79ad6a5, identical to the lot); manual checks 1 to 10 passed; the two panels deleted (Noam)
- Answers of Noam: presetStore.selectedPreset kept (Phase 15); key preset.noSelection removed in 0.1.90
- Remark of Noam: in Hebrew, a value with its unit is shown "mm/s 200"; to show it as in English and French in the whole interface, from one common place: 0.1.90

---

# VERSION 0.1.90

Release Type:
Localization (Hebrew)

Status:
Completed

Date:
2026-11-07

## Added

- src/i18n/NumberFormatter.ts: formatQuantity, formatQuantities, formatQuantityRange and isolateValue (GUI_SPEC.md, Localization Support, Values with a unit): a value is shown with its unit as in English and French ("200 mm/s", "210 °C", "15 %", "8 cm³", "45°"); in Hebrew, it is wrapped in a left-to-right isolate (U+2066 … U+2069), so that it is no longer shown "mm/s 200", "% 15" or "230 – 190 °C"; English and French are not changed
- Tests: tests/unit/i18n/NumberFormatter.test.ts (3 tests); tests/e2e/units.spec.ts (1 test in Hebrew: text isolated and number drawn left of its unit, in the Printer, Filament, Analysis and Recommendation sections and the plate size)

## Changed

- Every value with a unit goes through NumberFormatter: src/gui/sidebar/profileRows.tsx (useValue, useRange: Material and Filament sections; a range with one bound not published shows each bound with its unit), PrinterSection.tsx (build volume, nozzles, limits), AnalysisSection.tsx (dimensions, volume, surface area, overhangs, bridges, minimum thickness, contact area), RecommendationSection.tsx (layer height, infill, temperatures, fan, speeds, retraction; the isolate of lot 88 moved to isolateValue), src/gui/App.tsx (plate size)
- Translations: the unit is given with the value (analysis.overhangsValue, analysis.bridgesValue, analysis.minimumThickness, recommendation.infillValue: {angle}, {percent}, {length}, {thickness}, {density} with their unit; viewport.plate: {size}); Hebrew uses the same unit symbols as English and French (mm instead of מ"מ in the dimensions, the bridges, the minimum thickness and the plate size); overhangs in Hebrew: "12 %" with a space, as in English and French
- GUI_SPEC.md (Localization Support, Values with a unit), TEST_PLAN.md, PHASES_IMPLEMENTATION_PLAN.md (lot 89; closure of Phase 10 in lot 90), DIRECTORY_PURPOSES.md
- tests/e2e/printer.spec.ts: plate size with {size}
- PASSATION.md: lot 89, decision 88
- 0.1.89 Completed with the results of Noam

## Removed

- Key preset.noSelection (no longer used since 0.1.89; Noam, 2026-11-07): 469 keys
- src/gui/sidebar/PrinterSection.tsx: private function format (no longer called; asked to Noam)

## Known Limitations

- The labels of the fields ("Position (מ״מ)", "Temperature (°C)") are not values and are not changed

## Validation Result

- Windows 11 (2026-11-07): npm run check:locales 469 keys, npm run check:ipc 29 channels, npm run typecheck and npm run lint with no errors, npm test 469 tests passed and 1 skipped, npm run test:e2e 38 tests passed; manual checks 1 to 7 passed in Hebrew, French and English (Noam)
- The private function format of PrinterSection.tsx removed: agreed by Noam (2026-11-07)

---

# VERSION 0.1.91

Release Type:
Phase 10 Closure

Status:
Completed

Date:
2026-11-07

## Changed

- src/classification_engine/FeatureDetector.ts: hollow decided without the exact convex hull of all the vertices when possible (isHollow, hullVolumeBounds): the hull of the extreme vertices in 128 directions gives a lower bound of the hull volume; every vertex lies at most delta outside the face planes of this small hull, so the hull lies inside the small hull scaled by 1 + delta / (smallest distance from its center to its faces), and inside the bounding box (upper bound); when the ratio volume / hull is on the same side of 0.35 for both bounds, the answer is certain; otherwise the exact hull of all the vertices decides (convexHullVolume, unchanged). Same features and categories as before (definition of OBJECT_CLASSIFICATION_SPEC.md 1.2.1 unchanged)
- Duration (Linux, sphere of 998 000 triangles, every vertex on the hull): hollow 0.5 to 0.9 s instead of 6.5 s; analysis with the classification about 4.0 to 4.8 s instead of 11 s (PERFORMANCE_SPEC.md: less than 5 s)
- PERFORMANCE_SPEC.md 1.2.0: Analysis Performance, measured durations and the method of the convex hull
- PHASES_IMPLEMENTATION_PLAN.md: Phase 10 Completed (2026-11-07), progress, validation result and open issues
- TEST_PLAN.md: tests of lot 90
- PASSATION.md: lot 90, Phase 10 Completed, decision 89; tabs of the Properties panel: questions to Noam
- 0.1.90 Completed with the results of Noam

## Added

- Tests: tests/unit/classification_engine/Classification.test.ts (18 tests): the bounds frame the exact hull volume and isHollow gives the same answer as the exact ratio on 8 models (sphere, sphere turned, open vase, open box, closed box, plate with holes, L bracket, cube turned 45 degrees); a ratio close to the limit is decided by the exact hull; flat mesh: no bounds, never hollow

## Known Limitations

- The thresholds of the classification are unchanged: they are checked on the models of Noam (manual checks of lot 90); a change of a threshold is a visible choice and comes in its own lot, with a new version of OBJECT_CLASSIFICATION_SPEC.md
- A model whose ratio volume / hull lies close to 0.35 (about 0.335 to 0.366) still uses the exact hull: same duration as before for such a model
- presetStore.selectedPreset is kept unused until Phase 15 (answer of Noam, 2026-11-07)

## Validation Result

- Windows 11 (2026-11-08): lots 89 and 90 on GitHub (8348a9f, identical to the lots); npm run check:locales 469 keys, npm run check:ipc 29 channels, npm run typecheck and npm run lint with no errors, npm test 487 tests passed and 1 skipped, npm run test:e2e 38 tests passed (Noam)
- Answers of Noam on the tabs of the Properties panel: Q1 to Q6 option A, in a separate lot after the closure of Phase 10
- Model of Noam (HMG7.4_Seckit_SK-GO_Custom_Base.stl, 16 794 triangles): orange messages and thin walls correct; "Mesh not closed" misleading: no edge with one triangle, but 94 edges shared by 4 triangles and 6 degenerate triangles: fixed in 0.1.92
- Manual checks of Noam (2026-11-08): model Seckit "Automatic (Unknown)" (holes not computed, ANA_005, answer Q3 A); closed sphere of 998 000 triangles (80 mm) "Automatic (Figurine)", the view stays fluid, but the analysis takes 8.76 s: above the target of 5 s (PERFORMANCE_SPEC.md); Phase 10 back to In Progress, the analysis made faster in 0.1.93

---

# VERSION 0.1.92

Release Type:
Model Analysis (mesh defects)

Status:
Completed

Date:
2026-11-08

## Changed

- Mesh not closed (ANA_002, remark of Noam on 0.1.91): only an edge shared by an odd number of triangles (1: a hole; 3: the surface is open somewhere too, agreed by Noam) opens the mesh; before, every edge not shared by exactly two triangles did. src/model_analysis/MeshValidator.ts: countOpenEdges counts the odd edges; countEdgeDefects (new) gives the open and the non-manifold edges (4, 6… triangles); src/model_analysis/ModelAnalyzer.ts: meshManifold in the result (not stored)
- A closed mesh whose parts touch along an edge: information ANA_005 "Non-manifold mesh: some parts touch along an edge", in grey in the Analysis section only (Q2 A), never over the viewport; no reduction of the recommendation confidence (Q1 A, RECOMMENDATION_RULES.md 1.1.3); the feature holes is not computed (Q3 A, OBJECT_CLASSIFICATION_SPEC.md 1.2.2); src/state/analysisTaskStore.ts (nonManifoldObjectIds, setNonManifold), src/services/AnalysisService.ts, src/gui/sidebar/AnalysisSection.tsx
- src/constants/AnalysisConstants.ts: CLASSIFICATION_VERSION "1.2.2" (it was still "1.2.0" although OBJECT_CLASSIFICATION_SPEC.md was 1.2.1)
- ERROR_CODES_SPEC.md 2.5.0 (ANA_002 precised, ANA_005), DATA_SCHEMA.md 3.10.1 (Analysis Rules, Mesh not closed; no field changed), OBJECT_CLASSIFICATION_SPEC.md 1.2.2, RECOMMENDATION_RULES.md 1.1.3, GUI_SPEC.md (Analysis Section), TEST_PLAN.md
- PASSATION.md: lots 89 and 90 on main, lot 91, decision 90

## Added

- Key analysis.meshNonManifold in English, French and Hebrew (470 keys)
- Tests: tests/unit/model_analysis/ModelAnalyzer.test.ts (2 tests: two cubes touching along an edge, closed, not manifold, volume 2000 mm³; an edge with three triangles is open, a cube is closed and manifold), tests/unit/classification_engine/Classification.test.ts (1 test: four cubes touching along edges, holes not computed, classificationVersion 1.2.2); tests/e2e/analysis.spec.ts (1 test: ANA_005 in the section, volume 2 cm³, no message over the viewport)

## Known Limitations

- Degenerate triangles (two corners on the same vertex after the welding) are ignored, as before; they give no message

## Validation Result

- Windows 11 (2026-11-08): lot 91 on GitHub (34e76bf, identical to the lot); npm run check:locales 470 keys, npm run check:ipc 29 channels, npm run typecheck and npm run lint with no errors, npm test 490 tests passed and 1 skipped, npm run test:e2e 39 tests passed; manual checks 1 to 3 passed: model Seckit without the orange message, grey line ANA_005, thin walls still detected; open cube of 20 mm: "Mesh not closed"; Hebrew text (Noam)

---

# VERSION 0.1.93

Release Type:
Performance (Phase 10 closure)

Status:
Completed

Date:
2026-11-08

## Changed

- Analysis and classification of an object faster, with the same results (remark of Noam: sphere of 998 000 triangles analyzed in 8.76 s, target 5 s): every value of the analysis and every feature compared with 0.1.92 on 9 models (sphere, open vase, open box, plate with holes, four cubes touching along edges, open cube, L bracket, random triangles with flat ones, sphere of 998 000 triangles): identical
- src/model_analysis/MeshValidator.ts: buildEdgeTable (new): the edges of the welded mesh found once, in linear time (slots grouped by their smaller vertex), shared by countEdgeDefects, the bridges, the planar share and the genus (they were found three times, by sorting or with a Map); triangleUses (new)
- src/model_analysis/PrintabilityAnalyzer.ts: buildPlacedBVH (new): the BVH of the placed object built once, shared by the thin walls and open_top (it was built twice); analyzeBridges reads the owner of each edge from the edge table instead of a Map
- src/model_analysis/ModelAnalyzer.ts: PlacedMesh carries the edge table and the BVH to the classification (edges, placedBVH; optional)
- src/classification_engine/FeatureDetector.ts: isHollow first compares the volume with the bounding box (the hull lies inside it: above 35 % of the box, never hollow, no hull computed), then bounds with 32 directions, then 128, then the exact hull; planarShare, genus and isOpenTop use the edge table and the BVH of the analysis when given
- Duration (Linux, application built, sphere of 998 000 triangles, "Analyzing…" in the status bar): 1.8 to 2.3 s instead of 3.4 to 4.4 s
- PERFORMANCE_SPEC.md 1.3.0, TEST_PLAN.md, PHASES_IMPLEMENTATION_PLAN.md (Phase 10 back to In Progress until the new check of Noam), PASSATION.md
- 0.1.91 and 0.1.92 Completed with the results of Noam

## Removed

- Private function edgeKey of src/model_analysis/MeshValidator.ts and of src/classification_engine/FeatureDetector.ts: no longer called (replaced by the edge table); agreed by Noam (2026-11-08)

## Added

- Tests: tests/unit/model_analysis/ModelAnalyzer.test.ts (2 tests: edge table compared with the pairs of vertices on random triangles, with a vertex in many triangles; a sphere: every edge shared by two triangles); tests/unit/classification_engine/Classification.test.ts (2 tests: the same features with or without the edges and the BVH of the analysis; a volume above 35 % of the bounding box is never hollow)

## Known Limitations

- The thin walls (200 000 rays, PERFORMANCE_SPEC.md) and the BVH now take most of the time (about 1.5 s of the 2 s on Linux)
- An object whose volume is at most 35 % of its bounding box and whose ratio volume / hull lies close to 0.35 still uses the exact hull

## Validation Result

- Windows 11 (2026-11-08): lot 92 on GitHub (cd9b42c, identical to the lot); npm run check:locales 470 keys, npm run check:ipc 29 channels, npm run typecheck and npm run lint with no errors, npm test 494 tests passed and 1 skipped, npm run test:e2e 39 tests passed (Noam)
- Manual checks of Noam (2026-11-08): closed sphere of 998 000 triangles (80 mm) analyzed in about 4 s (target 5 s), "Automatic (Figurine)", the view stays fluid; model Seckit: 80.93 × 59.38 × 38.52 mm, 33.37 cm³, 179.28 cm², thin walls detected, grey line ANA_005, "Automatic (Unknown)"
- Removal of edgeKey agreed by Noam (answer A)
- Phase 10 (Classification and Recommendation Engine) Completed on 2026-11-08

---

# VERSION 0.1.94

Release Type:
Graphical User Interface (Properties tabs)

Status:
Completed

Date:
2026-11-08

## Changed

- Properties Panel in three tabs (idea of Noam, 2026-11-07; answers Q1 to Q6 A, PASSATION.md decision 90; GUI_SPEC.md, Properties Tabs): Printer (Printer, Material, Filament), Object (Object, Transform, Analysis), Settings (Print Preset, Recommendations); the Project line stays above the tabs (one line); text only (shadcn Tabs); no shortcut of its own, the arrow keys move along the tabs when a tab has the focus
- The tab changes only when the user chooses it: never by itself (import, selection, analysis, recommendation, warning). Printer > Select Printer, Material > Select Material and Filament > Select Filament open the Printer tab, then move the focus to their selector (answer A of Noam, 2026-11-08: a menu chosen by the user may open its tab)
- Red dot on the Settings tab when the single selected object has a critical warning in its recommendation (Q4 A); it stays when Settings is open; the name of the tab then says "critical warning" to a screen reader (properties.criticalWarning)
- Each tab keeps its own scroll position; in Hebrew, the order of the tabs is reversed (Printer on the right)
- The last tab chosen is saved in settings.json and opened again at start (Q3 A): DATA_SCHEMA.md 3.11.0, User Preferences Schema, gui.propertiesTab ("printer", "object" or "settings"); a settings.json without gui, or with an unknown tab, opens the Printer tab (USER_SETTINGS_SPEC.md 2.1.0, GUI Settings, Backward Compatibility); saved through settings:update (no new IPC channel)
- src/schemas/UserPreferencesSchema.ts (PROPERTIES_TABS, PropertiesTabSchema, GuiPreferencesSchema, gui), src/types/UserPreferences.ts (PropertiesTab, GuiPreferences), src/storage/SettingsStorage.ts (readGui), src/gui/sidebar/RightSidebar.tsx, src/gui/menus/MenuBar.tsx (focusTab), src/gui/App.tsx (PropertiesTabService.load at start)
- GUI_SPEC.md (Properties Panel, Properties Tabs, Printer Menu), DATA_SCHEMA.md 3.11.0, USER_SETTINGS_SPEC.md 2.1.0, TEST_PLAN.md, FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md, PHASES_IMPLEMENTATION_PLAN.md (Phase 10 Completed), PASSATION.md
- tests/unit/storage/SettingsStorage.test.ts and tests/e2e/printer.spec.ts: the default preferences now hold gui; the e2e tests open the tab of the section they use (openTab in tests/e2e/fixtures.ts)
- 0.1.93 Completed with the results of Noam; Phase 10 Completed (2026-11-08)

## Added

- src/gui/components/ui/tabs.tsx: shadcn component tabs (style base-nova, Base UI, logical sides for right to left)
- src/state/propertiesPanelStore.ts: open tab; a tab chosen by the user is never replaced by the saved tab read at start
- src/services/PropertiesTabService.ts: reads (settings:get) and saves (settings:update) the last tab
- Keys properties.tabs, properties.tab.printer, properties.tab.object, properties.tab.settings, properties.criticalWarning in English, French and Hebrew (475 keys)
- Tests: tests/unit/services/PropertiesTab.test.ts (5 tests), tests/unit/storage/SettingsStorage.test.ts (2 tests: last tab saved and read again, unknown tab), tests/e2e/tabs.spec.ts (3 tests: first start, never by itself, last tab after a restart, Select Printer; red dot and screen reader; scroll kept, Hebrew order)

## Known Limitations

- The other GUI Settings of USER_SETTINGS_SPEC.md (rememberLayout, showTooltips, showStatusBar) are still not stored: only gui.propertiesTab is
- The tabs component was written from the shadcn registry source (bases/base/ui/tabs.tsx and style-nova.css), the shadcn site being out of reach from the machine of Claude; npx shadcn add tabs should give the same component (not checked)

## Validation Result

- Windows 11 (2026-11-09): lot 93 on GitHub (7861c4c, identical to the lot, 33 files); npm run check:locales 475 keys, npm run check:ipc 29 channels, npm run typecheck and npm run lint with no errors, npm test 501 tests passed and 1 skipped, npm run test:e2e 42 tests passed (Noam)
- Manual checks 1 to 8 of LOT93.md passed (Noam, 2026-11-09)

---

# VERSION 0.1.95

Release Type:
Graphical User Interface (Printer tab at start)

Status:
Completed

Date:
2026-11-09

## Changed

- Properties Panel: the Printer tab is open at every start (answer Q3 of the tabs changed from A to B by Noam, 2026-11-09, PASSATION.md decision 95: the scene is empty at start, Object and Settings would have nothing to show); GUI_SPEC.md, Properties Tabs
- The open tab is no longer saved in settings.json: DATA_SCHEMA.md 3.12.0, gui removed from the User Preferences Schema; USER_SETTINGS_SPEC.md 2.2.0 (GUI Settings, Backward Compatibility); settings:update refuses gui (API_SPEC.md, SettingsIPC Channels, version unchanged)
- A settings.json written by lot 93 (3.11.0), with gui.propertiesTab, loads without error: gui is ignored, every other setting is kept, and gui is no longer in the file after the next write (src/storage/SettingsStorage.ts)
- src/schemas/UserPreferencesSchema.ts and src/types/UserPreferences.ts (PROPERTIES_TABS, PropertiesTabSchema and PropertiesTab kept for the tabs), src/services/PropertiesTabService.ts (choose only, nothing saved), src/state/propertiesPanelStore.ts (tab, chooseTab), src/gui/App.tsx (no tab read at start), src/gui/sidebar/RightSidebar.tsx, src/gui/menus/MenuBar.tsx
- TEST_PLAN.md, FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md, PASSATION.md

## Removed

- src/schemas/UserPreferencesSchema.ts: GuiPreferencesSchema and gui (preferences and default preferences); src/types/UserPreferences.ts: GuiPreferences and gui; src/storage/SettingsStorage.ts: readGui
- src/services/PropertiesTabService.ts: load() and the save through settings:update; src/state/propertiesPanelStore.ts: restoreTab and chosen (only used to read the saved tab)

## Tests

- tests/unit/storage/SettingsStorage.test.ts: settings.json of lot 93 with gui read without losing any setting, gui no longer written, other entries of the file kept; damaged gui ignored (replace the 2 tests of the saved tab)
- tests/unit/services/PropertiesTab.test.ts: Printer at start; tab chosen opened and never saved (2 tests instead of 5)
- tests/e2e/tabs.spec.ts: Printer again after a restart; new test: a settings.json of lot 93 (last tab Object) opens Printer and keeps the language, the printer, the material and the filament, at two starts (43 e2e)
- tests/e2e/printer.spec.ts: the default preferences no longer hold gui

## Validation Result

- Windows 11 (2026-11-09): lot 95 on GitHub (95d3045, identical to the lot, 21 files); npm run check:locales 475 keys, npm run check:ipc 29 channels, npm run typecheck and npm run lint with no errors, npm test 498 tests passed and 1 skipped, npm run test:e2e 43 tests passed (Noam)
- Manual checks 1 to 4 of LOT95.md passed (Noam, 2026-11-09): settings.json of lot 93 read without error, Printer tab at every start, printer, material and filament kept, Select Printer from the Object tab

---

# VERSION 0.1.96

Release Type:
Architecture Decision

Status:
Completed

Date:
2026-11-09

## Added

- ADR-036 (DECISIONS.md) and ADM-032 (ARCHITECTURE_DECISION_MATRIX.md 2.8.0): orientation optimization of Phase 11 (decisions D1 to D8 of Noam, 2026-11-09, all A; analysis of lot 94): orientation only, time, material and preset optimization in Phase 15; the object laid on one of its flat sides (6 axes, faces of the convex hull of at least 1 %, 50 at most); Orientation Score 100 - S - T - H; Reliability Rules (risk 100, build volume, risk above 60); applied only with 5 points more; Tools > Optimize Orientation and Optimize on the selected objects, in a Web Worker, one history action, message of the result, never automatic; nothing stored; no automatic suggestion; Optimization no longer depends on Recommendation; three optimizers removed; test models of Noam (open vase standing, figurine, tower of 20 x 20 x 100 mm)
- AI_ENGINE_SPEC.md 1.1.0: Rules Of Version 1.1.0 (Phase 11): Orientation Candidates, Orientation Score (weights and examples; finish quality, volume of the supports, time and material not measured), Reliability Rules, Optimization Notifications (none automatic); Layer 6: the components of Phase 11
- DATA_SCHEMA.md 3.13.0: Optimization Result Rules (never stored; orientationScore; supportReduction: fall of the area beyond 45 degrees in % of the area before; timeReduction and materialReduction 0 before Phase 12; OptimizationSchema strict); no field added or removed, WYPROJ format unchanged

## Changed

- RECOMMENDATION_RULES.md 1.1.4, Optimization Rules: "Reliability Not Reduced" written as the Reliability Rules of the orientation search; the recommendation does not depend on the optimization
- GUI_SPEC.md: Tools Menu (Optimize Orientation), Toolbar Buttons (Optimize), Status Bar ("Optimizing…"), AI Assistant Displays (no Optimization Suggestions in Phase 11), Error Handling UI (message of the result, one line per object)
- UNDO_REDO_SPEC.md 2.3.0: Orientation Optimization (one action OPTIMIZATION for all the objects turned; no action when nothing is turned); Support Optimization not in Phase 11
- ERROR_CODES_SPEC.md 2.6.0: OPT_002 (one object: mesh, transform or build volume that cannot be used, or failure; its orientation does not change); OPT_001 not used in Phase 11
- DOMAINS_DEPENDENCY_MATRIX.md 2.1.0: the Optimization Domain no longer depends on the Recommendation Domain (cycle removed, ADR-036 D7)
- PERFORMANCE_SPEC.md 1.4.0: Optimization Performance (1 million triangles in less than 5 s; method; durations measured in lot 97)
- TEST_PLAN.md: Optimization Tests (models of lot 97 with the tower, the open vases and the figurine asked by Noam; interface of lot 98; closure)
- PHASES_IMPLEMENTATION_PLAN.md: Phase 11 In Progress, its decisions and the order of the lots 94 to 99; Phase 15: time, material and preset optimization
- ROADMAP.md 2.2.0: Phase 9 (technical Phase 11) limited to the orientation; time, material and preset optimization in Phase 13 (technical Phase 15)
- PASSATION.md: lots 96 and 97, Phase 11 In Progress, versions of the documents
- 0.1.95 Completed with the results of Noam
- KNOWN ISSUES: KI-030 added (HTTP Optimization API of API_SPEC.md)

## Known Limitations

- Documentation only for this version; the computation comes with 0.1.97 (lot 97), the interface with lot 98
- The weights of the Orientation Score are a first setting, checked on the models of Noam before the closure of Phase 11

## Validation Result

- Windows 11 (2026-11-10): lots 96 and 97 on GitHub (fdf635f, identical to the lots, 25 files); npm run check:locales 475 keys, npm run check:ipc 29 channels, npm run typecheck and npm run lint with no errors, npm test 523 tests passed and 1 skipped, npm run test:e2e 43 tests passed (Noam)
- Results of the tower, the open vases and the figurine accepted (Noam, 2026-11-10)

---

# VERSION 0.1.97

Release Type:
Optimization Engine

Status:
Completed

Date:
2026-11-09

## Added

- Orientation search of one object (ADR-036 D2, D3; AI_ENGINE_SPEC.md 1.1.0, Rules Of Version 1.1.0): candidates (current orientation, 5 other axes, faces of the convex hull of at least 1 %, 50 at most, 1 degree), smallest turn bringing each direction down (top: half turn around X), each orientation measured with the functions of the analysis (overhangs, stability, dimensions), Orientation Score 100 - S - T - H, Reliability Rules, applied only with 5 points more, equal scores: smallest turn then order; Optimization Result (DATA_SCHEMA.md 3.13.0)
- src/optimization_engine/OptimizationError.ts (OPT_002, OptimizationCancelledError), src/optimization_engine/OptimizationRunner.ts (one search in a Web Worker, copy transferred, AbortSignal), src/optimization_engine/workers/orientationSearch.worker.ts
- src/constants/OptimizationConstants.ts: candidates, convex hull of the candidates (128 directions, exact hull up to 20 000 vertices, otherwise 512 directions), weights of the score, Reliability Rules
- Tests: tests/unit/optimization_engine/OrientationOptimizer.test.ts (25 tests): cube, tower of 20 x 20 x 100 mm standing (lies on its left side, 66 to 98), lying, in a small build volume; cone tip down; plate standing; L bracket; box with 3 points more (kept); T; open vases standing stay standing; open vase lying stood up; figurine (stays standing, 42); sphere; deterministic; orientation applied then analyzed: same measures; candidates (axes, slanted face of the hull); score; Reliability Rules; OptimizationSchema strict; OPT_002; Web Worker

## Changed

- src/optimization_engine/OptimizationEngine.ts and OrientationOptimizer.ts rewritten under the same names (ADR-036 D8): real search of the orientation instead of a score of the current orientation without a measure; isOptimal removed
- src/schemas/RecommendationSchema.ts: OptimizationSchema strict (ADR-036 D8)
- PERFORMANCE_SPEC.md 1.4.0 and TEST_PLAN.md: durations and results of this lot
- DIRECTORY_PURPOSES.md, FILE_STRUCTURE.md: src/optimization_engine/ and OptimizationConstants.ts

## Removed

- src/optimization_engine/SupportOptimizer.ts, SpeedOptimizer.ts, MaterialOptimizer.ts: numbers without a measure, never called (ADR-036 D8, decision of Noam, 2026-11-09)

## Known Limitations

- The search is not started from the interface yet: Tools > Optimize Orientation and Optimize stay disabled until lot 98
- Durations measured in the unit tests on Linux (sphere of 998 000 triangles: 1.4 to 1.5 s); the measure in the application and on the PC of Noam comes with lots 98 and 99
- The keys optimization.title, .run, .material and .time are removed in lot 98, with the texts of the message (475 keys unchanged in this lot)

## Validation Result

- Windows 11 (2026-11-10): lots 96 and 97 on GitHub (fdf635f, identical to the lots, 25 files); npm run check:locales 475 keys, npm run check:ipc 29 channels, npm run typecheck and npm run lint with no errors, npm test 523 tests passed and 1 skipped, npm run test:e2e 43 tests passed (Noam)
- SupportOptimizer.ts, SpeedOptimizer.ts and MaterialOptimizer.ts removed on GitHub and in the local folder; results of the tower, the open vases and the figurine accepted (Noam, 2026-11-10)

---

# VERSION 0.1.98

Release Type:
Graphical User Interface (Orientation Optimization)

Status:
Completed

Date:
2026-11-10

## Added

- Tools > Optimize Orientation and the toolbar button Optimize enabled (ADR-036 D4; GUI_SPEC.md, Tools Menu, Toolbar Buttons): the best orientation of the selected objects (all the objects when none is selected) is searched and applied at once; enabled as soon as the scene has an object (no printer needed; with a printer, its build volume is used), disabled while a search runs; never started by itself (ADR-036 D6)
- src/services/OptimizationService.ts: one search at a time, the objects one at a time in the order of the scene, in the Web Worker of lot 97; a search dropped when its object is removed, turned or scaled meanwhile (no line); each result checked with OptimizationSchema; at the end, after any gesture, the orientations applied together by TransformService (rotation turn · R around the position, X and Y unchanged, the object placed back on the plate); the analysis and the recommendation become outdated and are computed again (Object Reference Rules 8 and 9); nothing stored (ADR-036 D5)
- One history action OPTIMIZATION for all the objects turned (UNDO_REDO_SPEC.md 2.3.0, Orientation Optimization): Ctrl+Z gives back the orientations, Ctrl+Y applies them again; no action when nothing is turned
- src/state/optimizationTaskStore.ts (search running, messages; never saved) and src/gui/optimization/OptimizationMessages.tsx: one message over the viewport, under those of the import and of the analysis, until closed, one line per object searched in the order of the scene (GUI_SPEC.md, Error Handling UI): orientation optimized with the score before and after, then only what changed (overhangs less or more, supports no longer needed, tip risk before and after); "already the best" with its score; OPT_002
- Status bar: "Optimizing…" in the place of the Analysis Status while a search runs
- 8 keys in the three languages (optimization.optimizing, .applied, .overhangsLess, .overhangsMore, .supportsRemoved, .tipRiskChange, .kept, .error.OPT_002): 479 keys

## Changed

- src/state/historyStore.ts: action type OPTIMIZATION; src/services/TransformService.ts: option actionType of applyMany (the type of the action instead of MOVE, ROTATE or SCALE)
- src/gui/menus/MenuBar.tsx, src/gui/toolbars/Toolbar.tsx, src/gui/statusbar/StatusBar.tsx, src/gui/import/ImportDropZone.tsx
- TEST_PLAN.md (interface of lot 98), FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md, PASSATION.md
- 0.1.96 and 0.1.97 Completed with the results of Noam

## Removed

- Keys optimization.title, optimization.run, optimization.material and optimization.time in the three languages (never used; ADR-036 D8)

## Tests

- tests/unit/services/OptimizationService.test.ts (14 tests): tower laid on its left side (one action OPTIMIZATION, X and Y kept, on the plate, message 66 to 98, risk 80 to 0); Undo and Redo; cube kept (no action); three objects (one action, lines in the order of the scene); only the objects asked; build volume of the printer; OPT_002 for one object, the others applied; object without geometry; object turned or removed during its search; object turned after its search; never applied during a gesture; one search at a time; message closed
- tests/e2e/optimization.spec.ts (2 tests): tower laid down by the button Optimize (message, analysis 100 x 20 x 20 computed again, recommendation computed again without LOW_STABILITY, Undo and Redo); Tools > Optimize Orientation on a cube: "already the best", no history action (45 e2e)

## Known Limitations

- The duration in the application for 1 million triangles and the models of Noam are checked at the closure of Phase 11 (lot 99)


## Validation Result

- Windows 11 (2026-11-12): lot 98 on GitHub (0114140, identical to the lot, 19 files); npm run check:locales 479 keys, npm run check:ipc 29 channels, npm run typecheck and npm run lint with no errors, npm test 537 tests passed and 1 skipped, npm run test:e2e 45 tests passed (Noam)
- Manual checks 1 to 10 of lot 98 passed (Noam, 2026-11-12): buttons disabled without an object; tower laid on its left side (66 to 98, tip risk 80 to 0), one step of Undo and Redo; cube kept (90); cone tip down turned on its base (8 to 98, overhangs 100 % less, supports no longer needed); L bracket laid on its side (92 to 97); open vase kept standing (74); several objects in one message and one action; Hebrew; message closed, click through to the viewport

---

# VERSION 0.1.99

Release Type:
Phase 11 Closure

Status:
Completed

Date:
2026-11-12

## Changed

- PHASES_IMPLEMENTATION_PLAN.md: Phase 11 Completed (2026-11-12), progress, validation result (Printability Improves, Reliability Maintained, duration) and open issues; confirmed by the manual checks of Noam on his models and his PC (lot 99), back to In Progress if one fails
- PERFORMANCE_SPEC.md 1.4.1: Optimization Performance measured in the application built (Linux, lot 99): "Optimizing…" shown 2.4 to 2.9 s for a tower of 1 016 576 triangles (laid down, 66 to 98) and 2.4 s for a sphere of 998 000 triangles (kept); 3.0 to 3.9 s from the click to the message; the search alone 1.0 to 1.9 s in Node.js
- PASSATION.md: lot 98 validated (decision 98), lot 99, Phase 11 Completed
- 0.1.98 Completed with the results of Noam

## Known Limitations

- No change of code: the weights of the Orientation Score (AI_ENGINE_SPEC.md 1.1.0) are unchanged; they are checked on the models of Noam (manual checks of lot 99); a change of a weight is a visible choice and comes in its own lot, with a new version of AI_ENGINE_SPEC.md
- The duration on the PC of Noam is measured with the manual checks of lot 99 (target less than 5 s for 1 million triangles); measured only on Linux in this lot

## Validation Result

- Windows 11 (2026-11-12): lot 99 on GitHub (b991d1b, identical to the lot, 4 files); npm run check:locales 479 keys, npm run check:ipc 29 channels, npm run typecheck and npm run lint with no errors, npm test 537 tests passed and 1 skipped, npm run test:e2e 45 tests passed (Noam)
- Manual checks of lot 99 passed (Noam, 2026-11-12): tower of 1 016 576 triangles optimized in less than 5 s on the PC of Noam, laid down (66 to 98), view smooth; sphere of 998 000 triangles kept (score 1); model Seckit kept (score 50), also when it is partly outside the build plate (the orientation search does not read the position, ADR-036 D1); Phase 11 Completed

---

# VERSION 0.1.100

Release Type:
Graphical User Interface (Delete and Duplicate)

Status:
Completed

Date:
2026-11-12

## Added

- Edit > Delete (Del) and Edit > Duplicate (Ctrl+D) enabled, on the selected objects, disabled while no object is selected (request of Noam, outside the phases, before Phase 12; GUI_SPEC.md, Edit Menu, Keyboard Shortcuts)
- Delete: the objects leave the scene with their analysis and their recommendation (DATA_SCHEMA.md, Object Reference Rule 6), and with their geometry; one object at once, several after a confirmation "Delete 3 objects?" (GUI_SPEC.md, Delete Confirmation; Delete focused, Escape or Cancel deletes nothing)
- Duplicate: one copy of each object with a new objectId and the same file name ("cube (1)", "cube (2)" in the Object Panel), without analysis, recommendation or object type chosen (Object Reference Rule 7); the objects copied as a block to the right (+X) of the group, 5 mm from it, same Y; the copies selected and analyzed by themselves
- Undo and Redo of Delete and Duplicate (UNDO_REDO_SPEC.md 2.4.0): one action DELETE or DUPLICATE for all the objects; undo of Delete puts the objects back at their place, selected, with their analysis as it was (category chosen by the user, triangles beyond 45 degrees, ANA_002, ANA_005; no new analysis), the recommendation generated again at once (rule 11); undo of Duplicate takes the copies out
- src/services/ObjectEditService.ts, src/scene/ObjectSnapshots.ts, src/gui/dialogs/DeleteObjectsDialog.tsx, src/gui/hooks/useEditShortcuts.ts
- 2 keys in the three languages (edit.deleteConfirmTitle, edit.deleteConfirmUndo): 481 keys

## Changed

- src/state/historyStore.ts: types DELETE and DUPLICATE, ObjectSnapshot, TransformHistoryEntry and SceneHistoryEntry; src/state/objectStore.ts: removeObjects, insertObjects; src/services/TransformService.ts: undo() and redo() of DELETE and DUPLICATE (ObjectSnapshots)
- src/object_manager/ObjectDuplicator.ts: the copy keeps the file name of the original (the suffix "_copy" is no longer added; no text of a language in the project) and gets its own geometry and mesh statistics objects
- src/gui/menus/MenuBar.tsx, src/gui/App.tsx
- UNDO_REDO_SPEC.md 2.4.0 (Implementation Status, Delete Actions, Duplicate Actions, History Entry Schema, Geometry Storage Rules), GUI_SPEC.md (Edit Menu, Delete Confirmation, Keyboard Shortcuts: Ctrl+D), TEST_PLAN.md, FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md, PASSATION.md
- 0.1.99 Completed with the results of Noam

## Tests

- tests/unit/services/ObjectEdit.test.ts (11 tests): Delete (analysis, recommendation, geometry and red triangles removed, one action, selection); undo at the same place with the analysis kept, redo; a move undone after the undo of a deletion; nothing during a gesture; Duplicate (new objectId, same file name, no analysis, own geometry, X + size + 5 mm, selected); group as a block; undo and redo of a copy; copy kept when the original is deleted; redo stack cleared; ObjectDuplicator
- tests/e2e/edit.spec.ts (4 tests): Delete key, Ctrl+Z puts the object back analyzed, Ctrl+Y; confirmation for two objects; Edit > Duplicate and Ctrl+D, undo and redo; the confirmation in French (49 e2e)

## Known Limitations

- A copy can be placed outside the build plate; a visible warning when an object goes outside the plate and an Arrange button come in their own lot (request of Noam)
- The geometry of deleted objects stays in memory while their action is in the history (at most 50 actions)

## Validation Result

- Windows 11 (2026-11-13): lot 100 on GitHub (f18e6ad, identical to the lot, 22 files); npm run check:locales 481 keys, npm run check:ipc 29 channels, npm run typecheck and npm run lint with no errors, npm test 548 tests passed and 1 skipped, npm run test:e2e 49 tests passed (Noam)
- Answers of Noam to the questions of lot 100: Q1 to Q5 A (the options of the lot); manual checks 1 to 9 of lot 100 passed (Noam, 2026-11-13)

---

# VERSION 0.1.102

Release Type:
Graphical User Interface (Free Move)

Status:
Completed

Date:
2026-11-14

## Added

- Arrows of the Move gizmo drawn by SlicyWeb (src/renderer/MoveGizmo.ts; request of Noam, outside the phases; answers Q1 to Q6 A; GUI_SPEC.md, Move Gizmo), as in Bambu Studio and OrcaSlicer: one arrow toward +X (red) and one toward +Y (green), from the center of the object or of the group; the tip 12 pixels after the edge of the box of the objects as seen from the camera, never on the object, 18 pixels long at every zoom; only the tip can be grabbed (6 pixels around it), a drag of the tip moves along that axis only, one action of the history; an arrow almost along the direction of the camera is hidden; the arrow under the pointer in yellow
- Cursor over the 3D viewport (GUI_SPEC.md, Viewport Controls): the move cursor over an object, in every gizmo mode; a hand over the tip of a Move arrow; the normal cursor elsewhere and over a handle of Rotate or Scale; on a model of about a million triangles, updated once the pointer rests (80 ms)

## Changed

- A drag anywhere on an object moves it freely on the plate, also where the line of a Move arrow passes over it: the grab zones of the Move gizmo of Three.js (cones up to about 50 pixels wide, over the object) are gone (GUI_SPEC.md, Viewport Controls)
- src/renderer/TransformGizmo.ts: the Move mode uses MoveGizmo; the TransformControls of Three.js are kept for Rotate and Scale only, attached in these modes; getHover(), update(), describeMoveHandles(); attach() also receives the box of the selected objects
- src/renderer/ObjectInteraction.ts: cursor; src/gui/viewport/Viewport.tsx: box of the selected objects kept while their rotation and scale do not change (a move does not read the vertices again), arrows placed at each frame, data-move-handles for the end-to-end tests; src/constants/ViewportConstants.ts: sizes and colors of the arrows, cursor delays
- GUI_SPEC.md (Viewport Controls, Move Gizmo), TEST_PLAN.md, FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md, PASSATION.md
- 0.1.100 Completed with the results of Noam

## Fixed

- Menus (src/gui/menus/MenuBar.tsx): an item that opens a window (Edit > Delete with several objects, Manage Printers, Manage Filaments) no longer gives the focus back to the menu title when the menu closes; on a slow PC this came at the end of the closing animation of the menu, after the window had focused its Delete button, and Enter then opened the menu again instead of deleting (tests/e2e/edit.spec.ts "asks before deleting several objects" failed twice on the PC of Noam; reproduced with the processor slowed down 8 times: 0 of 6 passed before, 6 of 6 after). The behavior validated in lot 100 is unchanged

## Removed

- Move mode: the arrows of the TransformControls of Three.js (two per axis) and the plane handle (blue square, free move); the move of a group by the TransformControls (its part in TransformGizmo.groupTransforms); approved by Noam (Q1 A and Q4 A). The number 0.1.101 is kept for the lot of the warning outside the plate and Arrange (questions asked, lot 101)

## Tests

- tests/unit/renderer/MoveGizmo.test.ts (8 tests): tips beside the box seen from above (gap, length, radius), from oblique cameras at every zoom (never inside the outline of the box, 18 pixels long), arrow along the camera hidden, group; grab of the tip with its margin, never the line nor the object; position along the axis under the pointer, ray along the axis
- tests/e2e/move.spec.ts (3 tests): a drag on the line of the arrow X, over the cube, moves it in X and Y (move cursor); a drag of the tip X moves along X only, Ctrl+Z puts it back (hand over the tip); arrows only in the Move mode, move cursor also in the Rotate mode, normal cursor in the empty space (52 e2e)

## Known Limitations

- The tip is placed from the box of the objects (axes of the plate), not from their exact shape: on a turned object, the tip can be a little away from its edge
- Rotate and Scale keep the gizmos of Three.js (Q6 A): their rings and handles can still cover a small object; to see again if they hinder (done in 0.1.103)

## Validation Result

- Windows 11 (2026-11-15): lot 102 version 2 on GitHub (1de4447, identical to the lot, 14 files); npm run check:locales 481 keys, npm run check:ipc 29 channels, npm run typecheck and npm run lint with no errors, npm test 556 tests passed and 1 skipped, npm run test:e2e 52 tests passed (Noam)
- Manual checks 1 to 8 of lot 102 passed (Noam, 2026-11-15)

---

# VERSION 0.1.103

Release Type:
Graphical User Interface (Rotate Rings, Scale Handles)

Status:
Completed

Date:
2026-11-15

## Added

- Rings of the Rotate gizmo drawn by SlicyWeb (src/renderer/RotateGizmo.ts; request of Noam, outside the phases; answers Q1 to Q3 A; GUI_SPEC.md, Rotate Gizmo), as in Bambu Studio and OrcaSlicer: three full rings X, Y, Z of the plate around the object (or the group): radius = farthest corner of its box + 12 pixels, at least 60 pixels on the screen, 3 pixels wide at every zoom; a ring is grabbed on its line (6 pixels around it) only outside the selected objects: where it passes over them, a press goes to the object (free move); drag: free rotation around the axis, by 15 degrees with Shift, the object placed back on the plate on release, one action of the history; the ring under the pointer in yellow
- Handles of the Scale gizmo drawn by SlicyWeb (src/renderer/ScaleGizmo.ts; answers Q4 A and Q5 B; GUI_SPEC.md, Scale Gizmo): one handle per axis of the object, a small cube placed 12 pixels after the edge of the box of the object seen from the camera, never on it, 12 pixels at every zoom; only the handle can be grabbed; a drag scales by the ratio of the distances along the handle, one axis or uniform (lock closed, group); handle along the camera hidden; the handle under the pointer in yellow
- Hand cursor over a Rotate ring (outside the object) and over a Scale handle

## Changed

- src/renderer/TransformGizmo.ts: Move, Rotate and Scale use MoveGizmo, RotateGizmo and ScaleGizmo; its constructor also receives the search of the object under the pointer (ObjectRenderer.pick) for the rings; describeRotateRings(), describeScaleHandles()
- src/renderer/MoveGizmo.ts: the placement of a tip beside the box (placeTip, boxCorners) and the distance to a segment are shared with the Scale handles (same results; MoveGizmo tests unchanged)
- src/renderer/ObjectInteraction.ts: hand cursor over a ring or a handle; src/gui/viewport/Viewport.tsx: data-rotate-rings and data-scale-handles for the end-to-end tests; src/constants/ViewportConstants.ts: sizes of the rings and the handles, blue of the axis Z
- GUI_SPEC.md (Viewport Controls, Rotate Gizmo, Scale Gizmo), TECH_STACK.md (three/examples: Line2 instead of TransformControls), TEST_PLAN.md, FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md, PASSATION.md
- 0.1.102 Completed with the results of Noam

## Fixed

- Scale gizmo: the blue handle (Z) pointed down, and X left or Y back, on an object turned by 180 degrees around X or Y (rotation typed, optimization, 3MF). The gizmo of Three.js is always in the axes of the object in the Scale mode, and the side of the handles (right, front, top, decision of Noam, Phase 6) was chosen once, in these axes. The side is now chosen on the plate (scaleHandleSides, Q4 A): each handle keeps the color of its axis of the object and goes to the right, the front or the top of the closest axis of the plate. Not turned, nothing changes

## Removed

- The gizmo of Three.js (TransformControls) for Rotate and Scale: its rings (half circles, grab zone about 30 pixels wide over the object), its Scale handles (two cones from the center and the center box, over the object), the center handle of Scale (uniform scale: the lock), the proxy object, the step of 15 degrees given to it with Shift, keepScaleHandles; approved by Noam (Q1 A, Q4, Q5 B). The number 0.1.101 is still kept for lot 101

## Tests

- tests/unit/renderer/RotateGizmo.test.ts (6 tests): radius of the rings (farthest corner + gap, minimum on the screen); rings closed, outside the box; grab of the line with its margin; angle around the axis; steps of 15 degrees
- tests/unit/renderer/ScaleGizmo.test.ts (12 tests): sides not turned and after 180 degrees; the handle Z above the center of the object, X on the right, Y in front, not turned, after X = 180, Y = 180, Z = 90, Z = 180; the green handle on top after X = 90; handles beside the box at every zoom; handle along the camera hidden; grab of the handle only; factor of a drag
- tests/e2e/rotate-scale.spec.ts (5 tests): the ring over a cube of 80 mm lets the cube be moved, the ring Z outside turns it around Z only, one action; rings and handles only in their mode; Z on top, X right, Y front, also after X = 180; the cube taken outside the handles, a handle with the lock open changes one axis, Ctrl+Z; after X = 90 the green handle on top changes Scale Y (57 e2e)

## Known Limitations

- The rings are placed from the box of the objects (axes of the plate): on a turned object they can be a little larger than needed
- Where a ring passes over another object (not selected), the ring is grabbed, as the tips of the Move arrows

## Validation Result

- Windows 11 (2026-11-15): lot 103 on GitHub (94754c8, identical to the lot, 17 files); npm run check:locales 481 keys, npm run check:ipc 29 channels, npm run typecheck and npm run lint with no errors, npm test 574 tests passed and 1 skipped, npm run test:e2e 57 tests passed (Noam)
- Manual checks 1 to 10 of lot 103 passed (Noam, 2026-11-15)

---

# VERSION 0.1.101

Release Type:
Graphical User Interface (Plate Check, Arrange)

Status:
Completed

Date:
2026-11-16

## Added

- Plate Check (request of Noam, outside the phases, before Phase 12; decision 103: answers Q1 to Q10 A; GUI_SPEC.md, Plate Check): as soon as an object goes out of the build volume of the selected printer (box seen from above out of the plate, or higher than the build height), it is drawn in orange in the 3D viewport (bright when selected, darker otherwise; also during a gesture), its row of the Object Panel shows the warning icon, and one message over the viewport says "cube is outside the build volume" or "3 objects are outside the build volume" (SCN_001, warning, no Close button, goes away by itself; message and icon at the end of a gesture). No printer: no warning. Nothing saved
- Arrange (Edit > Arrange, key A, button Arrange next to Optimize; GUI_SPEC.md, Edit Menu): all the objects placed on the plate without contact, in rows (the deepest first, left to right, then toward the back), 5 mm apart, the block centered; orientation never changed; the objects that do not fit in a row to the right of the plate, outside it; without a printer, the block centered on the origin; one action ARRANGE (UNDO_REDO_SPEC.md 2.5.0); the selection kept
- src/scene/ObjectBounds.ts, src/scene/PlateLayout.ts, src/state/plateCheckStore.ts, src/services/PlateCheckService.ts, src/services/ArrangeService.ts, src/gui/plate/PlateMessage.tsx
- 3 keys in the three languages (edit.arrange, plate.outsideOne, plate.outsideMany): 484 keys
- ERROR_CODES_SPEC.md 2.7.0: Scene Errors, SCN_001

## Changed

- Duplicate (remark of Noam on lot 100, Q10 A): the copy goes to a free place inside the build plate, to the right of the group when that place is free, otherwise the free place nearest to the group; the other objects never move; no free place or no printer: to the right of the group, 5 mm from it, as in 0.1.100, with the warning when it goes out of the plate (src/services/ObjectEditService.ts)
- src/state/historyStore.ts: type ARRANGE; src/services/TransformService.ts: option actionType "ARRANGE"; src/renderer/ObjectRenderer.ts: orange materials; src/constants/ViewportConstants.ts: OUTSIDE_SELECTED_OBJECT_COLOR, OUTSIDE_OBJECT_COLOR; src/gui/viewport/Viewport.tsx: objects out in orange, data-outside-objects for the end-to-end tests
- src/gui/sidebar/LeftSidebar.tsx, src/gui/import/ImportDropZone.tsx, src/gui/toolbars/Toolbar.tsx, src/gui/menus/MenuBar.tsx, src/gui/hooks/useEditShortcuts.ts, src/gui/App.tsx
- GUI_SPEC.md (Edit Menu: Arrange, place of the copy; Toolbar Buttons; Plate Check; Keyboard Shortcuts: A; Error Handling UI), UNDO_REDO_SPEC.md 2.5.0 (Arrange Actions, Action Types), TEST_PLAN.md, FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md, PASSATION.md (decision 103; rule: LOTn.md and LOTn-QUESTIONS.md in docs/lots/)
- docs/lots/LOT101.md and docs/lots/LOT101-QUESTIONS.md (rule of Noam, 2026-11-16: the notes of each lot on GitHub with the lot)
- 0.1.103 Completed with the results of Noam

## Tests

- tests/unit/scene/PlateLayout.test.ts (12 tests): inside against an edge, outside in X, in Y, too high; rows without contact, block centered, deepest first; new row toward the back; objects too wide or too high and the rest when the plate is full to the right of the plate; block centered on the origin without a printer; place of a copy to the right, nearest free place against the right edge, past a neighbour, none on a full plate
- tests/unit/services/Arrange.test.ts (10 tests): plate check after a move and a change of printer, none without a printer, too high, reported at the end of a gesture; Arrange (all objects, X and Y only, selection kept, one action ARRANGE, undo and redo), nothing when nothing moves or during a gesture, without a printer; Duplicate to the right, inside the plate near the right edge, to the right with the warning on a full plate, group as a block
- tests/unit/renderer/ObjectRenderer.test.ts (1 test): orange bright and darker, accent color back once inside
- tests/e2e/plate.spec.ts (2 tests): message, icon and orange count when the cube leaves the plate, none without a printer, inside against the right edge; key A and the button Arrange; Ctrl+Z; Ctrl+D against the right edge puts the copy inside the plate; message for two objects (59 e2e)
- tests/e2e/app.spec.ts: 9 buttons in the toolbar (Arrange added)

## Known Limitations

- An object is taken as its box seen from above: a turned object whose box only goes beyond the plate is shown out (Q1 A); Arrange does not nest objects in one another (Q7 A)
- The box of an object around its position is computed both by the viewport (Move gizmo, lot 102) and by ObjectBounds (this lot): same computation, kept apart so as not to remove code from Viewport.tsx without the approval of Noam (done in 0.1.104)
- No warning for objects that overlap each other (not asked; Arrange separates them)
- On a narrow window, the messages over the viewport can pass under the buttons Move, Rotate, Scale and Overhangs (already the case for the messages of the import; remark of lot 98, a lot of its own if Noam wants it; done in 0.1.104)

## Validation Result

- Windows 11 (2026-11-16): lot 101 on GitHub (0773338, identical to the lot, 36 files); npm run check:locales 484 keys, npm run check:ipc 29 channels, npm run typecheck and npm run lint with no errors, npm test 597 tests passed and 1 skipped, npm run test:e2e 59 tests passed (Noam)
- Manual checks 1 to 9 of lot 101 passed (Noam, 2026-11-16)

---

# VERSION 0.1.104

Release Type:
Graphical User Interface (Messages Over The Viewport), Maintenance

Status:
Completed

Date:
2026-11-17

## Changed

- Messages over the viewport (remark of Noam on lot 98; decision 108: Q1 A; GUI_SPEC.md, Messages Over The Viewport): the buttons Move, Rotate, Scale and Overhangs and the messages (import, plate, analysis, optimization) are in one row at the top of the viewport, the buttons on the start side, the messages on the end side; when the viewport is too narrow for both (window of 1280 pixels in French or in Hebrew, side panel widened), the messages go just under the buttons, on the end side: they never pass under a button. Wide viewport: nothing changes. Same order, same width (320 pixels, less in a narrower viewport)
- src/gui/import/ImportDropZone.tsx: top row with the buttons (property toolbar) and the messages (data-viewport-messages); src/gui/toolbars/TransformModeBar.tsx: placed by this row (no longer absolute); src/gui/App.tsx: gives TransformModeBar to ImportDropZone
- src/gui/viewport/Viewport.tsx: the box of each selected object (place of the arrows, rings and handles) comes from src/scene/ObjectBounds.ts, as for the Plate Check and Arrange; one box kept per object for both; nothing visible changes
- GUI_SPEC.md (Toolbar Buttons, Error Handling UI: Messages Over The Viewport), TEST_PLAN.md, PASSATION.md (decisions 107 and 108)
- docs/lots/LOT104.md and docs/lots/LOT104-QUESTIONS.md
- 0.1.101 Completed with the results of Noam

## Removed

- src/gui/viewport/Viewport.tsx: its own copy of the box of an object around its position (RelativeBounds, the table relativeBounds, the computation in selectionBounds, forgetBounds, replaced by keepBoundsOf of ObjectBounds); approved by Noam (2026-11-16)

## Tests

- tests/e2e/plate.spec.ts (1 test): window of 1280 pixels, in French then in Hebrew: the warning outside the plate and the message of a new import do not touch the buttons Move, Rotate, Scale and Overhangs (60 e2e)
- tests/e2e/transform.spec.ts: the rectangle drawn from the top corner starts in the middle of the message of the import, wherever it is (under the buttons in a narrow window); it still checks that a message does not stop the clicks under it (lot 55)

## Validation Result

- Windows 11 (2026-11-17): lot 104 on GitHub (7ec3f1f, identical to the lot, 13 files); npm run check:locales 484 keys, npm run check:ipc 29 channels, npm run typecheck and npm run lint with no errors, npm test 597 tests passed and 1 skipped, npm run test:e2e 60 tests passed (Noam)
- Manual checks 1 to 7 of lot 104 passed (Noam, 2026-11-17)

---

# VERSION 0.1.105

Release Type:
Graphical User Interface (Context Menu)

Status:
Completed

Date:
2026-11-17

## Added

- Context menu of the right click (request of Noam, 2026-11-17; decision 110: Q1 to Q11 A; GUI_SPEC.md, Object Context Menu):
  - the right button released after less than 5 pixels opens the menu, whatever the time held; a drag of the right button turns the view as before and opens no menu, also when it starts on an object (Q1 A)
  - on an object (3D viewport or row of the Object Panel): Properties (opens the Object tab), Move G, Rotate R, Scale S, Duplicate Ctrl+D, Delete Del, Optimize Orientation, Center On Bed, Reset Rotation And Scale, Recompute Analysis (Q2 A); they act on the selection; an object not selected becomes the only selected object first, an object already selected keeps the whole selection (Q5 A)
  - Reset Rotation And Scale: one item, rotation 0 and scale 100 % for each selected object, one action of the history (Q3 A)
  - in the empty space (viewport, Object Panel under its rows, Q7 A): Import… (STL and 3MF), Select All Ctrl+A, Arrange A, Reset View Home (Q4 A); the selection is kept (Q6 A)
  - an item that cannot act now is disabled (Q8 A); the Menu key or Shift+F10 opens the menu of the selection at its center on the screen, or under the row of the Object Panel that has the focus (Q9 A); in Hebrew the menu is mirrored and opens to the left of the pointer (Q11 A)
- src/gui/menus/ContextMenu.tsx (menu, openContextMenu); src/renderer/ObjectInteraction.ts (right button: click or drag, onContextMenu); src/constants/ViewportConstants.ts (CONTEXT_MENU_THRESHOLD_PX = 5); src/services/TransformService.ts (resetGroupRotationAndScale)
- 5 keys in en, fr and he: contextMenu.properties, contextMenu.import, contextMenu.resetRotationScale, contextMenu.objectTitle, contextMenu.sceneTitle (489 keys)

## Changed

- src/gui/viewport/Viewport.tsx: gives the right click to the context menu (prop onContextMenu), opens it with the Menu key or Shift+F10; its keys (G, R, S, Escape, Home) are not read inside an open menu or window: Escape closes the context menu without clearing the selection
- src/gui/sidebar/LeftSidebar.tsx: right click on a row (menu of the selection) and under the rows (menu of the scene); Menu key or Shift+F10 on a row
- src/gui/App.tsx: mounts the context menu
- GUI_SPEC.md (Object Context Menu replaced by the menu of this lot; Rename, Hide, Show, Lock, Unlock kept for a later lot, Q10 A; Viewport Controls, Keyboard Shortcuts), TEST_PLAN.md, FILE_STRUCTURE.md and DIRECTORY_PURPOSES.md (src/gui/menus/ContextMenu.tsx), PASSATION.md (decisions 109 and 110)
- docs/lots/LOT105.md and docs/lots/LOT105-QUESTIONS.md
- 0.1.104 Completed with the results of Noam

## Tests

- tests/unit/renderer/ObjectInteraction.test.ts (7 tests): right click on an object not selected, on a selected object, in the empty space; under 5 pixels a click, from 5 pixels a rotation, a drag that comes back to its start opens no menu; the left button unchanged
- tests/unit/services/GroupTransform.test.ts (1 test): Reset Rotation And Scale of a group, one action, one undo
- tests/e2e/context-menu.spec.ts (7 tests): menu of an object and Duplicate; right drag on the object turns the view without menu; menu of the scene, Escape keeps the selection, Select All; Properties and Reset Rotation And Scale with one Ctrl+Z; Object Panel (Delete, Shift+F10 under the row, focus back); Shift+F10 in the viewport, in a high window (menu under the center) and in the lowest window (menu above it, once its opening animation has ended); Hebrew (67 e2e)

## Known Issues

- Rename, Hide / Show and Lock / Unlock of GUI_SPEC.md are not in the menu: Rename needs a name field that DATA_SCHEMA.md does not have (only fileName); Hide and Lock have their fields (visible, locked) but no described behavior. A lot of its own, with its questions (Noam, 2026-11-17). Resolved in 0.1.106

## Validation Result

- Windows 11 (2026-11-18): lot 105 v2 on GitHub (55e6aeb, identical to the lot: the 21 files of version 1 on 55183dd, the 4 files of version 2); npm run check:locales 489 keys, npm run check:ipc 29 channels, npm run typecheck and npm run lint with no errors, npm test 605 tests passed and 1 skipped, npm run test:e2e 67 tests passed (Noam)
- Manual checks 1 to 10 of lot 105 passed (Noam, 2026-11-18); check 2: the group is centered as a block, without overlap, as Noam wants (not like Cura)

---

# VERSION 0.1.106

Release Type:
Graphical User Interface (Object Panel, Context Menu), Data Schema (Object Schema: name)

Status:
Completed

Date:
2026-11-18

## Added

- Rename, Hide, Lock (request of Noam, 2026-11-18; decision 112: Q1 to Q18 A; GUI_SPEC.md, Object Panel, Object Context Menu, Keyboard Shortcuts):
  - name given by the user: new field name of the Object Schema (DATA_SCHEMA.md 3.14.0), null = the file name shown; fileName never changes; the WYPROJ format stays 3.0.0 (field added); the name of the object in the slicer file will be this name (SLICER_EXPORT_SPEC.md 1.2.0, Phase 14) (Q1 A)
  - rename in the row of the Object Panel: double-click, F2 or Rename of the context menu; Enter or a click elsewhere applies, Escape cancels; the double-click keeps the selection; a collapsed Object Panel opens (Q2 A); trimmed, 100 characters, empty = the file name, a name already used accepted (Q3 A); "Support (1)", "Support (2)" for every name shown twice (Q4 A, IMPORT_EXPORT_SPEC.md 3.1.0); the copy keeps the name (Q5 A); one object at a time (Q6 A)
  - hide: the object is set aside: not drawn, not clicked, not in a rectangle nor in Ctrl+A, no warning of the Plate Check, not moved nor counted by Arrange, analysis and recommendation still computed (Q7 A); not exported (Q8 A, SLICER_EXPORT_SPEC.md 1.2.0); the eye of a row (that row only), Hide of the context menu, the key H, Show All in the scene menu and in the View menu with Alt+H (Q9 A); a hidden object leaves the selection (Q10 A); its row in gray, still selectable from the panel, the Transform section read only (Q11 A)
  - lock: no change of position, rotation or scale (drag, gizmo, Transform section read only with "Object locked", Center On Bed and Reset disabled); Optimize Orientation leaves it ("cube: locked, orientation not changed"); Arrange leaves it in place and arranges the others around it (Q12 A); Delete, Duplicate (copy not locked), Rename and Hide allowed (Q13 A); selectable as usual, without gizmo (Q14 A); a group with one locked object does not move (Q15 A); padlock of a row and Lock of the context menu, no key (Q16 A)
  - one action of the history each: RENAME, VISIBILITY, LOCK (Q17 A, UNDO_REDO_SPEC.md 2.6.0); the line of the context menu says Hide or Show, Lock or Unlock for the selection (Q18 A)
- src/services/ObjectStateService.ts; src/gui/sidebar/renameStore.ts; src/gui/hooks/useObjectStateShortcuts.ts (F2, H, Alt+H)
- 12 keys in en, fr and he: contextMenu.rename, contextMenu.hide, contextMenu.show, contextMenu.lock, contextMenu.unlock, view.showAll, objects.nameField, transform.locked, transform.lockedInSelection, transform.hidden, transform.hiddenInSelection, optimization.locked (501 keys)
- Second part (checks of Noam, 2026-11-19: 501 keys, 29 channels, 622 + 1, 71 e2e, manual checks 1 to 13 OK, two requests; decision 113: Q19 to Q26 A):
  - H on a hidden object selected (gray row of the Object Panel) shows it again: already so, now covered by a test (Q19 A)
  - no object on another after Optimize Orientation: an object turned that touches another object shown, or is less than 10 mm from it, moves to the free place of the plate nearest to it, as Arrange and Duplicate; with no free place, to the right of the plate with the warning of the Plate Check; the other objects never move, locked ones above all; hidden objects not counted; one action OPTIMIZATION (one Ctrl+Z gives back orientation and place); line "Moved to a free place." in the message (Q20 to Q24 A; GUI_SPEC.md, Tools Menu, Optimization messages; UNDO_REDO_SPEC.md 2.6.0, Orientation Optimization)
  - 10 mm between two objects for Arrange, Duplicate and Optimize (OBJECT_GAP_MM, 5 mm before; Q25 A); no space from the edge of the plate (Q26 A); a setting "Space between objects" later, with the Preferences window (request of Noam)
  - src/scene/PlateLayout.ts (OBJECT_GAP_MM 10, separateLayout), src/services/OptimizationService.ts (separateTurned), src/state/optimizationTaskStore.ts (moved), src/gui/optimization/OptimizationMessages.tsx (line moved)
  - 1 key in en, fr and he: optimization.moved (502 keys)
  - PASSATION.md: decision 113
- Third part (checks of Noam, 2026-11-20: 502 keys, 29 channels, 630 + 1, 72 e2e, manual checks OK, five requests; decision 114: Q27 to Q35 A):
  - a hidden object stays selected: H hides and shows it again as many times as wanted; a hidden object selected, or a group with one, does not move; Rename, Unhide, Lock, Delete and Duplicate work on it; Optimize Orientation does not turn it, line "cube: hidden, orientation not changed"; undo and redo select the objects of the action, hidden ones too (Q27 to Q29 A; replaces Q10 A)
  - a left click in the empty part of the Object Panel selects nothing, as in the Windows Explorer; Ctrl+click and Shift+click there keep the selection (Q30 A)
  - import: a new object that would touch another goes to the free place nearest to the center, as Arrange, 10 mm away; a 3MF keeps its layout as a block; the objects already there never move; hidden objects not counted; with no free place, to the right of the plate with the warning (Q31 to Q33 A; IMPORT_EXPORT_SPEC.md 3.1.0, Scene Integration)
  - texts: Unhide All / Unhide (EN), Tout réafficher / Réafficher (FR), בטל הסתרת הכל / בטל הסתרה (HE) instead of Show All / Show; the keys keep their names (Q34 A)
  - src/state/objectStore.ts (a hidden object stays selected), src/services/TransformService.ts (a hidden object refused like a locked one; undo selects the objects of the action), src/renderer/ObjectInteraction.ts (a group with a hidden object does not move), src/services/OptimizationService.ts and src/state/optimizationTaskStore.ts (line hidden), src/gui/optimization/OptimizationMessages.tsx, src/gui/sidebar/LeftSidebar.tsx (click in the empty part), src/scene/SceneIntegration.ts (free place at import)
  - 1 key in en, fr and he: optimization.hidden (503 keys)
  - PASSATION.md: §1 rule of the manual checks (where to click, what to type, what to see, what a failure looks like; Noam, 2026-11-20); decision 114

## Changed

- src/types/Object3D.ts (name), src/object_manager/ObjectFactory.ts (name null), src/object_manager/ObjectDuplicator.ts (name kept, not locked, shown)
- src/state/objectStore.ts (updateObjectStates; Ctrl+A without the hidden objects; a hidden object leaves the selection), src/state/historyStore.ts (RENAME, VISIBILITY, LOCK), src/state/optimizationTaskStore.ts (line locked)
- src/services/TransformService.ts (an object locked refuses every transform, also in a group and for a gesture; undo and redo of RENAME, VISIBILITY, LOCK), src/services/ArrangeService.ts and src/scene/PlateLayout.ts (hidden objects left out; locked objects are obstacles), src/services/PlateCheckService.ts (hidden objects never out), src/services/OptimizationService.ts (locked: not searched, not turned; without selection: the objects shown)
- src/renderer/ObjectInteraction.ts (a drag on a locked object moves nothing; normal cursor over it), src/gui/viewport/Viewport.tsx (no gizmo while an object of the selection is locked or hidden)
- src/gui/sidebar/LeftSidebar.tsx (name field, eye and padlock active, row of a hidden object in gray), src/gui/sidebar/objectNames.ts (name given, numbers for every name shown twice), src/gui/sidebar/TransformSection.tsx (read only while locked or hidden), src/gui/menus/ContextMenu.tsx (Rename, Hide or Show, Lock or Unlock, Show All), src/gui/menus/MenuBar.tsx (View > Show All), src/gui/optimization/OptimizationMessages.tsx (line locked), src/gui/MainLayout.tsx and src/gui/App.tsx (shortcuts, a rename opens the Object Panel)
- DATA_SCHEMA.md 3.14.0 (Object Schema: name, Object Fields; rules 7 and 10), IMPORT_EXPORT_SPEC.md 3.1.0 (Object Naming, Duplicate Names), SLICER_EXPORT_SPEC.md 1.2.0 (hidden objects not exported, name of an object), UNDO_REDO_SPEC.md 2.6.0, GUI_SPEC.md (Object Panel, Object Context Menu: the "later" block replaced, View Menu, Arrange, Plate Check, Transform Section, Keyboard Shortcuts: Objects), TEST_PLAN.md, FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md
- PASSATION.md: §1 rule of the subjects (all the questions of a subject at once, then one delivery and one series of manual checks; Noam, 2026-11-18), decisions 111 (lot 105 validated and this rule) and 112 (answers to lot 106)
- docs/lots/LOT106.md and docs/lots/LOT106-QUESTIONS.md
- 0.1.105 Completed with the results of Noam

## Tests

- tests/unit/services/ObjectState.test.ts (15 tests): names, rules of the name, the copy; hide (selection, Ctrl+A, Plate Check, Arrange, H); lock (transforms refused, Delete allowed, Arrange around a locked object, same layout without obstacle); history RENAME, VISIBILITY, LOCK; lines of the menu; nothing during a gesture
- tests/unit/services/OptimizationService.test.ts (2 tests): a locked object is not searched; an object locked during its search is not turned
- tests/e2e/object-state.spec.ts (4 tests): rename (double-click, F2, Escape, Ctrl+Z, context menu, empty name, numbers); hide (eye, Ctrl+A, H, Alt+H in English, French and Hebrew, no menu open); lock (no handles, fields read only, a drag moves nothing) (71 e2e)
- tests/e2e/context-menu.spec.ts: the new items in the order of the menus
- Second part (decision 113): tests/unit/scene/PlateLayout.test.ts (6 tests, separateLayout and the gap of 10 mm; values of lot 101 for 10 mm); tests/unit/services/OptimizationService.test.ts (2 tests: case of Noam, 3 objects with one locked; a hidden object not counted); tests/unit/services/Arrange.test.ts (values for 10 mm); tests/e2e/optimization.spec.ts (1 test: the tower laid down onto a locked cube moves, the cube stays); tests/e2e/object-state.spec.ts (H on the gray row shows it again); tests/e2e/edit.spec.ts (copy at 30 mm and 60 mm) (630 + 1 tests, 72 e2e)
- Third part (decision 114): tests/unit/scene/SceneIntegration.test.ts (7 tests, new); tests/unit/services/ObjectState.test.ts (1 test, and a hidden object stays selected); tests/unit/services/OptimizationService.test.ts (1 test, line hidden); tests/unit/services/TransformService.test.ts (empty plate before the import of its cube); tests/e2e/object-state.spec.ts (H four times on a hidden object selected; 1 test, click in the empty part of the panel); tests/e2e/import.spec.ts (1 test, 4 cubes imported together); tests/e2e/transform.spec.ts (the group moved by the Transform section: the three cubes are now imported side by side, values of the group adapted) (639 + 1 tests, 74 e2e)

## Validation Result

- Windows 11 (2026-11-20): lot 106 version 3 on GitHub (c00a2ce, identical to the lot: 54 files); npm run check:locales 503 keys, npm run check:ipc 29 channels, npm run typecheck and npm run lint with no errors, npm test 639 tests passed and 1 skipped, npm run test:e2e 74 tests passed (Noam)
- Manual checks of version 3 passed (Noam, 2026-11-20)

---

# VERSION 0.1.108

Release Type:
Feature (Phase 12, Cost Estimation), Data Schema (User Preferences Schema: cost; rules of the Cost Estimation Schema and the Print Estimation Schema), Graphical User Interface (Costs section, Estimation section, Plate in the status bar)

Status:
Completed

Date:
2026-11-20

## Added

- Phase 12, Cost Estimation, in one delivery (ADR-037; analysis of lot 107, LOT107-QUESTIONS.md; decision 116: Q1 to Q16 A, slicer of the comparison OrcaSlicer):
  - estimation without slicing for each object whose recommendation is up to date: print time, layer count, filament length and weight, cost of the filament, cost of the electricity, total (Q1 A, Q2 A, Q3 A; DATA_SCHEMA.md 3.15.0, Cost Estimation Rules and Print Estimation Rules); width of a line = nozzle x 1.1; areas of the faces turned up, turned down and of the side computed in the Web Worker of the analysis (not stored); shell at most the volume of the object; infill = the rest x infill density; time of the lines at the speeds of the recommendation x 1.5, at least the minimum layer time for each layer; supports, brim, skirt and raft not counted (Q5 A)
  - without a filament: time, layers and electricity only (Q6 A); total = the known costs, with what is not counted; "—" when both costs are missing (Q10 A); amounts rounded to the decimals of the currency (0 for the yen)
  - cost settings: block cost of the User Preferences Schema (DATA_SCHEMA.md 3.15.0; USER_SETTINGS_SPEC.md 2.3.0, Cost Settings): currency (EUR, USD, ILS, GBP, CHF, CAD, AUD, JPY; the one of the language at the first start; prices not converted), price of a kWh, average power of each printer, price per kg of the shipped filaments (Q7 to Q10 A); the price of a filament of the user stays its field pricePerKg
  - section Costs in the Printer tab, under Filament (Q11 A; GUI_SPEC.md, Cost Section); section Estimation in the Settings tab, under Recommendations (Q12 A; GUI_SPEC.md, Estimation Section); Plate in the status bar, sum of the visible objects, never shortened (Q13 A); the price per kg of the Filament section with the currency
  - computed by itself, again when a cost setting changes; nothing stored in a project (Q14 A); no warning for a long print (Q15 A); the WYPROJ format stays 3.0.0; 29 IPC channels
  - accuracy target: at most 15 % on the weight and 30 % on the time against OrcaSlicer with the same settings, on 3 models of Noam (Q4 A; manual checks of lot 108)
- src/constants/CostConstants.ts; src/services/CostSettingsService.ts, src/services/CostEstimationService.ts; src/state/costSettingsStore.ts, src/state/estimationStore.ts; src/gui/sidebar/CostSection.tsx, src/gui/sidebar/EstimationSection.tsx, src/gui/sidebar/estimationFormat.ts
- 37 keys in en, fr and he: cost.* (19), estimation.* (16), statusBar.plate, statusBar.withoutEstimation (540 keys)
- KNOWN ISSUES: KI-031 added (HTTP Cost API of API_SPEC.md)

## Changed

- src/cost_engine/MaterialEstimator.ts, TimeEstimator.ts, EnergyEstimator.ts and CostCalculator.ts rewritten under the same names (Q16 A); src/types/CostEstimation.ts rewritten (values null when not known)
- src/model_analysis/GeometryAnalyzer.ts (analyzeFaceAreas), src/model_analysis/ModelAnalyzer.ts (faceAreas in the result of the Worker), src/state/analysisTaskStore.ts (faceAreas), src/services/AnalysisService.ts, src/state/historyStore.ts and src/scene/ObjectSnapshots.ts (areas kept with Delete and its undo)
- src/types/UserPreferences.ts, src/schemas/UserPreferencesSchema.ts and src/storage/SettingsStorage.ts (block cost; an invalid value left out alone; reset)
- src/i18n/NumberFormatter.ts (formatMoney, currencySymbol, formatDuration; amounts in Hebrew as in English, kept left to right)
- src/gui/App.tsx, src/gui/sidebar/RightSidebar.tsx, src/gui/sidebar/FilamentSection.tsx, src/gui/statusbar/StatusBar.tsx
- DECISIONS.md (ADR-037), ARCHITECTURE_DECISION_MATRIX.md 2.9.0 (ADM-033), DATA_SCHEMA.md 3.15.0, USER_SETTINGS_SPEC.md 2.3.0, GUI_SPEC.md (Properties Tabs, Filament Section, Cost Section, Estimation Section, Status Bar), PRINTER_PROFILE_SPEC.md, MATERIAL_PROFILE_SPEC.md and FILAMENT_SETTINGS_SPEC.md (notes: power and cost are not fields of a profile), TEST_PLAN.md, PHASES_IMPLEMENTATION_PLAN.md (Phase 12 In Progress), FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md
- PASSATION.md: decision 116
- docs/lots/LOT108.md

## Removed

- CostCalculator.getMaterialCostRatio, CostCalculator.getElectricityCostRatio, CostCalculator.calculateTotalCost and the old content of the four files of src/cost_engine/ (never called; Q16 A)

## Tests

- tests/unit/cost_engine/CostEngine.test.ts (18 tests): volumes of a cube computed by hand, small object full, filament, cost rounded to the currency, layers, time, minimum layer time, electricity, one object, total with one cost missing, without a filament, not counted, sum, same result, areas of the faces
- tests/unit/services/CostEstimation.test.ts (10 tests): estimation as soon as the recommendation is up to date, prices and power, filament of the user, without a filament, outdated recommendation, object without volume, visible objects of the plate, values typed in the Costs section, currency outside Electron
- tests/unit/storage/SettingsStorage.test.ts (2 tests): currency of the language without cost; cost kept, each invalid value left out alone
- tests/e2e/estimation.spec.ts (2 tests): the cube estimated by itself, costs given and counted, value refused, Plate in the status bar, settings kept after a new start; amounts in French, English and Hebrew (669 + 1 tests, 76 e2e)
- tests/e2e/app.spec.ts (price per kg with its currency) and tests/e2e/printer.spec.ts (settings.json with cost; the size of the plate in the viewport told apart from Plate of the status bar): adapted, none removed

## Validation Result

- Linux (2026-11-20): npm run check:locales 540 keys, npm run check:ipc 29 channels, npm run typecheck and npm run lint with no errors, npm test 670 tests passed (669 + 1 skipped on Windows), npm run test:e2e 76 tests passed, npm run build
- Windows 11 (2026-11-24): lot 108 on GitHub (0b8be53, identical to the lot: 51 files) (Noam)
- Manual checks (Noam, 2026-11-24): H passed; I: units before their number in some places in Hebrew, corrected by lot 109 for the whole interface; J: one try only, a cube of 20 mm on a BIQU B1 against Cura (SlicyWeb 14 min, 1.50 m, 4.5 g; Cura 24 min, 1.36 m, 4 g): weight +12.5 %, time -42 % (minimum layer time 10 s in Cura against 5 s); Q4 changed to C (lot 109)

---

# VERSION 0.1.109

Release Type:
Graphical User Interface (values with a unit in Hebrew), Closure of Phase 12 (Cost Estimation)

Status:
Completed

Date:
2026-11-24

## Added

- Hebrew: every number is drawn before its unit or its currency, at its left, as in French (request of Noam on check I of lot 108, 2026-11-24; GUI_SPEC.md, Localization Support, Number Format; Estimation Section):
  - amounts: "0.12 €", "25.00 ₪" instead of "€0.12" (formatMoney); English and French unchanged
  - values written inside a text become parameters formatted by NumberFormatter: "Thin walls detected (under {limit})" (in Hebrew "0.8 מ״מ" was drawn unit first), "beyond {limit}" (45°), the errors IMP_002 and MF_004 ({limit}, {partLimit}, {totalLimit}: 1 GB, 500 MB), the error of a power refused ({limit}: 10,000 W)
  - 2 keys in en, fr and he: unit.megabyte (MB, Mo, MB), unit.gigabyte (GB, Go, GB) (542 keys)
- KNOWN ISSUES: KI-032 added (accuracy of the print time not measured)

## Changed

- ADR-037, Q4 changed to C (Noam, 2026-11-24): the estimation stays indicative ("≈"), without a target in numbers; the speed factor stays 1.5; one try only (cube of 20 mm on a BIQU B1 against Cura: weight +12.5 %, time -42 %, with a minimum layer time of 10 s in Cura against 5 s)
- src/i18n/NumberFormatter.ts (formatMoney in Hebrew), src/gui/sidebar/AnalysisSection.tsx, src/gui/import/ImportStatus.tsx, src/gui/sidebar/CostSection.tsx
- en.json, fr.json, he.json: analysis.thinWallsDetected, analysis.overhangsValue, import.error.IMP_002, import.error.MF_004, cost.error.power with a parameter (same texts in English and French)
- DECISIONS.md (ADR-037, Q4 C), GUI_SPEC.md (Number Format, Estimation Section), PHASES_IMPLEMENTATION_PLAN.md (Phase 12 Completed), TEST_PLAN.md, FILE_STRUCTURE.md
- PASSATION.md: decision 117
- 0.1.108 Completed with the results of Noam
- docs/lots/LOT109.md

## Tests

- tests/unit/i18n/NumberFormatter.test.ts (1 test): amounts in Hebrew, number then symbol
- tests/e2e/estimation.spec.ts: the message of a power refused read with its value (10,000 W)
- tests/e2e/hebrew-units.spec.ts (1 test, new): in Hebrew, every screen (three tabs, Analysis with overhangs and thin walls, Recommendations with Details, Estimation of one and three objects, error of a power refused, status bar, size of the plate, messages over the viewport, menus, Printer Manager, Filament Manager): each number followed by a unit is measured, drawn at the left of its unit; a currency or a unit before its number is refused (670 + 1 tests, 77 e2e)

## Validation Result

- Linux (2026-11-24): see LOT109.md
- Windows 11 (2026-11-24): lot 109 on GitHub (5ac819b, identical to the lot: 18 files); npm run check:locales 542 keys, npm run check:ipc 29 channels, npm run typecheck and npm run lint with no errors, npm test 670 passed + 1 skipped, npm run test:e2e 77 tests passed (Noam)
- Manual check in Hebrew (Noam, 2026-11-24): lines 1 to 15 passed; Phase 12 closed

---

# VERSION 0.1.111

Release Type:
Project Persistence (Phase 13)

Status:
Completed

Date:
2026-11-25

## Added

- Phase 13, Project Persistence, in one delivery (ADR-038; analysis of lot 110, LOT110-QUESTIONS.md; decision 119: Q1 to Q22 A):
  - File menu (Q8 A): New Project Ctrl+N, Open Project Ctrl+O, Recent Projects, Save Ctrl+S, Save As Ctrl+Shift+S, Import STL, Import 3MF, Close Project, Exit; a .wyproj dropped on the viewport is opened (alone; with STL or 3MF files, only the project is refused; Q15 A)
  - project file (DATA_SCHEMA.md 3.16.0, Project File; Q2 to Q6 A): one JSON file, format 3.0.0; the triangles of each object in meshData (base64 of 32-bit numbers); its analysis and its recommendation; full copies of the printer, the material and the filament; the scene keeps the objects only; written through a temporary file renamed at the end
  - opening (Q3, Q7 A): analyses and recommendations shown at once; only the overhang triangles and the areas of the faces computed again; a profile changed is taken from the list (recommendations made again), a profile missing is used for this project only, in a group "This project" of the selector, with a message
  - name and state (Q9, Q11, Q12 A): name = the file name, "Untitled" before the first save; title "• name — SlicyWeb" while modified; "modified" on the Project line; Project Status in the status bar ("Saving…", "Project saved", "Modified", "Saved at 14:32", "Opened", "Not saved"); Undo back to the state saved removes the mark
  - "Save the changes?" (Q13 A): Save (focused), Don't Save, Cancel (Escape) before New, Open, a recent project, a project dropped, Close, Exit and the close button of the window; mirrored in Hebrew
  - recent projects (Q17 A): the 10 last, Clear List; files.recentProjects of settings.json; a project not found (PROJ_001) leaves the list
  - automatic save (Q18 A): every 5 minutes while modified, a copy in the recovery folder of the user data folder (Windows: %APPDATA%\SlicyWeb\recovery), removed at a save, at Don't Save and at a normal close; project.autoSave and project.autoSaveInterval in the preferences
  - recovery (Q19 A): at start, "SlicyWeb did not close normally": Recover or Ignore; a damaged copy set aside in recovery/quarantine; a normal start opens an empty scene
  - errors (Q16 A): PROJ_001 to PROJ_003 translated; new PROJ_004 Project Save Failed and PROJ_005 Project Too Large (500 MB) (ERROR_CODES_SPEC.md 2.8.0); a file refused changes nothing
  - security (Q20 A): dialogs, reading and writing in the main process only; 10 project channels (project:open, openRecent, openPath, save, saveAs, recent, clearRecent, autosave, recovery, discardRecovery) replace project:create, delete, load and save (35 channels); the window knows a file by a token, never sends a path to write; getPathForFile in the preload bridge for a file dropped
- 3MF (Q21 A, KI-020): the attribute name of an object becomes its name at the import ("Support", "Base" instead of "plate (1)", "plate (2)"); the other metadata of a 3MF are not kept; author is never written
- src/constants/ObjectConstants.ts, src/constants/ProjectConstants.ts; src/project/MeshDataCodec.ts, src/project/ProjectError.ts; src/storage/RecentProjectsStorage.ts; src/state/projectStore.ts; src/gui/dialogs/UnsavedChangesDialog.tsx, src/gui/dialogs/RecoveryDialog.tsx; src/gui/project/ProjectMessages.tsx, src/gui/project/projectFormat.ts; src/gui/hooks/useProjectShortcuts.ts
- 35 keys in en, fr and he: project.recent, clearRecent, modified, thisProject, opening, dropAlone, project.dialog.* (3), project.unsaved.* (3), project.recovery.* (5), project.status.* (6), project.error.* (6), project.message.* (6) (575 keys)
- KNOWN ISSUES: KI-033 added (HTTP Project API of API_SPEC.md)

## Changed

- src/project/ProjectManager.ts, src/electron/ipc/ProjectIPC.ts, src/recovery/AutoSaveService.ts, src/recovery/RecoveryManager.ts, src/recovery/RecoveryValidator.ts and src/services/ProjectService.ts rewritten under the same names (Q22 A); src/project/WYPROJImporter.ts (size limit, triangles), ProjectValidator.ts, ProjectSerializer.ts, ProjectDeserializer.ts, WYPROJExporter.ts
- src/schemas/ProjectSchema.ts (objects checked in full, meshData, isBase64), src/schemas/UserPreferencesSchema.ts, src/types/Project.ts, src/types/Scene.ts, src/types/UserPreferences.ts, src/storage/SettingsStorage.ts (project and files), src/storage/StorageManager.ts and src/services/StorageService.ts (without ProjectStorage)
- src/electron/main.ts (ProjectIPC with the recovery folder and the recent projects; the copy removed when the window is closed), src/electron/preload.ts, src/electron/ipc/IpcChannels.ts, scripts/build/check-ipc-channels.mjs (this.handle)
- src/state/printerStore.ts, materialStore.ts, filamentStore.ts (profile of the project); src/services/PrinterSelectionService.ts, MaterialSelectionService.ts; src/gui/sidebar/PrinterSection.tsx, MaterialSection.tsx, FilamentSection.tsx ("This project")
- src/services/AnalysisService.ts (overhang triangles and areas of the faces only, after an opening), src/services/ImportService.ts, src/services/ObjectStateService.ts, src/scene/SceneFactory.ts, src/scene/SceneIntegration.ts, src/importer/ThreeMFParser.ts
- src/gui/App.tsx, src/gui/menus/MenuBar.tsx, src/gui/sidebar/RightSidebar.tsx, src/gui/statusbar/StatusBar.tsx, src/gui/import/ImportDropZone.tsx
- DECISIONS.md (ADR-038), ARCHITECTURE.md 2.0.1 (Storage Layer without ProjectStorage), ARCHITECTURE_DECISION_MATRIX.md 2.10.0 (ADM-034), DATA_SCHEMA.md 3.16.0, IMPORT_EXPORT_SPEC.md 3.2.0, USER_SETTINGS_SPEC.md 2.4.0 (restoreLastSession removed, 10 recent projects), ERROR_CODES_SPEC.md 2.8.0, API_SPEC.md 2.2.0 (ProjectIPC Channels, 35 channels), GUI_SPEC.md 2.1.0, UNDO_REDO_SPEC.md 2.7.0, SECURITY_SPEC.md 2.1.0, PERFORMANCE_SPEC.md 1.5.0, TEST_PLAN.md 2.1.0, DOMAINS_DEPENDENCY_MATRIX.md 2.2.0, FILE_STRUCTURE.md 2.1.0, DIRECTORY_PURPOSES.md 2.2.0, PHASES_IMPLEMENTATION_PLAN.md 2.2.0 (Phase 13 In Progress)
- PASSATION.md: decision 119
- docs/lots/LOT111.md

## Removed

- src/recovery/SessionRestorer.ts (Q19 and Q22 A: nothing is opened again by itself)
- src/storage/ProjectStorage.ts (a project kept in memory, never used; Q22 A), with StorageManager.saveProject, loadProject, clearProjects and StorageService.saveProject, loadProject, clearProjects (answer of Noam, 2026-11-25)
- ProjectManager: updateScene, updateAnalysis, removeObject, duplicateObject, updateObjectTransform, setObjectAnalysis, markAnalysisOutdated, updateRecommendations, updateSettings (never called; Q22 A)
- Menu lines Open WYPROJ and Export WYPROJ, keys project.openWyproj and project.exportWyproj (Q8 A)
- scene.printer, scene.material, scene.filament, scene.preset (DATA_SCHEMA.md 3.16.0; Q4 A)

## Fixed

- KI-020 resolved (3MF object names and metadata not kept)

## Tests

- tests/unit/project/ProjectFile.test.ts (16 tests), tests/unit/project/projectTestData.ts: meshData, save and open value by value, identity, no author, only the results of the scene, PROJ_001 to PROJ_005, an object of 500 000 triangles, the same text at each export
- tests/unit/recovery/Recovery.test.ts (6 tests), tests/unit/storage/RecentProjects.test.ts (4 tests), tests/unit/electron/ProjectIPC.test.ts (13 tests); the tests of ProjectFile, ProjectIPC and Recovery read and write real files: 30 s delay each (version 2 of the lot: 5.6 s on the PC of Noam for one test, over the 5 s of Vitest), tests/unit/services/ProjectService.test.ts (17 tests), tests/unit/scene/ThreeMFNames.test.ts (3 tests), tests/unit/services/AnalysisService.test.ts (2 tests: after an opening)
- tests/e2e/project.spec.ts (6 tests, new): Save As, New, Open, recent projects; "Save the changes?"; the close button of the window; a damaged file; automatic save, process killed, recovery, copy removed; Hebrew (731 + 1 tests, 83 e2e)
- tests/unit/storage/SettingsStorage.test.ts, tests/e2e/app.spec.ts, printer.spec.ts, tabs.spec.ts, estimation.spec.ts, fixtures.ts (closeApp: a project modified stops a normal close): adapted, none removed

## Validation Result

- Linux (2026-11-25): see LOT111.md
- Windows 11 (2026-11-26): lot 111 version 2 on GitHub (bee73c8, the 93 files identical to the lot; SessionRestorer.ts and ProjectStorage.ts still on main, removed again by lot 112); npm run check:locales 575 keys, npm run check:ipc 35 channels, npm run typecheck and npm run lint with no errors, npm test 731 passed + 1 skipped, npm run test:e2e 83 tests passed (Noam). Version 1: one test over the 5 s of Vitest (5.6 s), 30 s given in version 2
- Manual checks (Noam, 2026-11-26): A to G (recovery after a forced close with the Task Manager of Windows) and M (Hebrew) passed; H to L not made (covered by the automatic tests)

---

# VERSION 0.1.112

Release Type:
Closure of Phase 13 (Project Persistence)

Status:
Completed

Date:
2026-11-26

## Changed

- PHASES_IMPLEMENTATION_PLAN.md 2.3.0: Phase 13 Completed (2026-11-26, after the checks of Noam on lot 111)
- PASSATION.md: decision 120 (lot 111 validated, Phase 13 closed; rule of the manual checks: only what the automatic tests cannot check, at most 5 or 6 by delivery, the most important first)
- 0.1.111 Completed with the results of Noam
- docs/lots/LOT112.md

## Removed

- src/recovery/SessionRestorer.ts and src/storage/ProjectStorage.ts, removed by lot 111 (Q22 A) but still on main bee73c8

## Validation Result

- Linux (2026-11-26): see LOT112.md
- Windows 11 (2026-11-26): lot 112 on GitHub (5d47a26, the 4 files identical to the lot); npm test 730 passed + 1 skipped, 1 test over the 5 s of Vitest (Classification.test.ts, "repeatable: the same mesh gives the same classification twice"), not a failed check: delay of 30 s for all the unit tests in lot 113 (Noam). SessionRestorer.ts and ProjectStorage.ts still on main 5d47a26

---

# VERSION 0.1.113

Release Type:
Test Configuration (delays of the unit tests)

Status:
Completed

Date:
2026-11-26

## Changed

- vitest.config.mts: testTimeout and hookTimeout 30 s for all the unit tests (Vitest: 5 s and 10 s by default); request of Noam, 2026-11-26: his PC is slower, a test of the classification went over 5 s after the tests of the project files in lot 111; what the tests check does not change
- TECH_STACK.md 2.1.1 (Vitest, Delays); PHASES_IMPLEMENTATION_PLAN.md (after Phase 13: the Preferences window, then Phase 14)
- PASSATION.md: decision 121 (Preferences window next, then Phase 14)
- 0.1.112 Completed with the results of Noam
- docs/lots/LOT113.md

## Validation Result

- Linux (2026-11-26): see LOT113.md
- Windows 11 (2026-11-26): lot 113 on GitHub (6cd6440, the 6 files identical to the lot; SessionRestorer.ts and ProjectStorage.ts removed from main at last); npm test 731 passed + 1 skipped (Noam)

---

# VERSION 0.1.114

Release Type:
Feature (Preferences window, outside the phases)

Status:
Completed

Date:
2026-11-26

## Added

- Preferences window (ADR-039; answers of Noam to lot 114, Q1 to Q12 A, decision 123): Edit > Preferences and Ctrl+, ; pages General, Plate, Costs, Project; opens on the last page seen; each value kept at once; one button Close
- Setting "Space between objects" (layout.objectGap, 0 to 50 mm, 10 by default; DATA_SCHEMA.md 3.17.0): used by Arrange, Duplicate, the move to a free place after Optimize and the import; the objects already placed do not move
- General page: language, "Choose the last printer again at start", "Choose the last material and filament again at start", "Check for profile updates automatically"; Project page: automatic save and its interval in whole minutes (1 to 60)
- src/gui/dialogs/PreferencesDialog.tsx, src/gui/dialogs/preferences/CostPage.tsx, src/gui/dialogs/preferences/SettingField.tsx, src/gui/hooks/usePreferencesShortcut.ts, src/services/PreferencesService.ts, src/state/preferencesStore.ts, src/constants/LayoutConstants.ts
- PrinterSelectionService.setAutoloadLastPrinter, MaterialSelectionService.setAutoloadLastMaterial
- 15 translation keys preferences.* (590 keys)

## Changed

- The Costs section leaves the Printer tab for the Costs page of the window (Q7 A); the check box of the profiles leaves the Printer section for the General page (Q8 A)
- ArrangeService, ObjectEditService, OptimizationService, SceneIntegration: the space of the preferences instead of 10 mm fixed; OBJECT_GAP_MM stays the default value (PlateLayout)
- UserPreferences, UserPreferencesSchema, SettingsStorage: block layout (a settings.json without it: 10 mm); settings:update accepts layout (no new channel, 35)
- MenuBar: Edit > Preferences opens the window, shortcut Ctrl+, shown; App: the window, the shortcut, the settings read at start
- DECISIONS.md (ADR-039), ARCHITECTURE_DECISION_MATRIX.md 2.11.0 (ADM-035), DATA_SCHEMA.md 3.17.0, USER_SETTINGS_SPEC.md 2.5.0 (Layout Settings), IMPORT_EXPORT_SPEC.md 3.3.0, GUI_SPEC.md (Preferences Window, Edit Menu, Keyboard Shortcuts, Cost Section, Printer Section, Arrange, Duplicate, Optimize), API_SPEC.md (settings:update), TEST_PLAN.md, FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md, PHASES_IMPLEMENTATION_PLAN.md
- PASSATION.md: decisions 122 (lot 113 validated), 123 (answers to lot 114) and 124 (lot 114 v2)
- Lot 114 v2 (request of Noam, 2026-11-28, check 3): the unit of each field of the window right after its label, one space between them, at the left of the label in Hebrew ("מרווח בין עצמים mm"), isolated left to right; GUI_SPEC.md (Preferences Window); e2e preferences.spec.ts and hebrew-units.spec.ts measure it (no new test)
- 0.1.113 Completed with the results of Noam
- docs/lots/LOT114.md, docs/lots/LOT114-QUESTIONS.md

## Removed

- src/gui/sidebar/CostSection.tsx (moved to the window as CostPage.tsx; Q12 A)
- DUPLICATE_GAP_MM (ObjectEditService; Q12 A)

## Tests

- tests/unit/services/Preferences.test.ts (9 tests, new); tests/unit/storage/SettingsStorage.test.ts (2 tests), tests/unit/services/Arrange.test.ts (2 tests), tests/unit/scene/SceneIntegration.test.ts (1 test), tests/unit/services/OptimizationService.test.ts (1 test): 746 + 1 tests
- tests/e2e/preferences.spec.ts (3 tests, new); estimation.spec.ts, hebrew-units.spec.ts, printer.spec.ts, fixtures.ts adapted, none removed (86 e2e)

## Validation Result

- Linux (2026-11-26): see LOT114.md
- Windows 11 (2026-11-28): lot 114 v2 on GitHub (f6dde0e, the 50 files identical to the lot; src/gui/sidebar/CostSection.tsx removed); 590 keys, 35 channels, typecheck and lint without error, npm test 746 passed + 1 skipped, 86 e2e, manual checks 1 to 4 passed (Noam)

---

# VERSION 0.1.116

Release Type:
Documentation (Phase 14, Target Slicer Export)

Status:
Completed

Date:
2026-11-29

## Added

- DECISIONS.md: ADR-040 (Target Slicer Export; answers of Noam to lot 115, Q1 to Q36 all A, decision 126)
- Slicer Export Domain: DOMAIN_BOUNDARIES.md 2.1.0, DOMAINS_DEPENDENCY_MATRIX.md 2.3.0, FILE_OWNERSHIP_MATRIX.md 2.1.0
- ERROR_CODES_SPEC.md 2.9.0: Export Errors EXP_001 to EXP_016 (EXP_002, EXP_011, EXP_012 reserved)
- Test files for OrcaSlicer 2.5.2 and Cura 5.13.0 (lot folder, not in the repository): two cubes with their own settings, profiles that inherit from the slicer's printer and filament (LOT116.md)

## Changed

- SLICER_EXPORT_SPEC.md 2.0.0: versions of the slicers, what the slicer receives, files of each family, placement, mapping Verified (source) from the source code of the slicers (support types corrected), settings of each object and of the plate, plate rules, profile names, validation, Export window, project data, codes, security, architecture, order of the lots
- DATA_SCHEMA.md 3.18.0: targetSlicer of the Project Schema (Target Slicer Values), vaseMode of the Recommended Profile Schema, block export (lastSlicer) of the User Preferences Schema; WYPROJ 3.0.0 unchanged
- RECOMMENDATION_RULES.md 1.2.0: skirt of one loop, brim width of the slicer, Vase Mode
- PROJECT_SPEC.md 2.2.0 (4.7): the printer of the slicer named by its name, one output mode, PrusaSlicer 3MF only, Cura 3MF and profile
- PHASES_IMPLEMENTATION_PLAN.md 2.4.0: Phase 14 In Progress, decisions and lots 115 to 120
- ARCHITECTURE_DECISION_MATRIX.md 2.12.0 (ADM-036)
- KNOWN ISSUES: KI-012 and KI-029 documented (removed with the code of lot 117), KI-019 moved to Phase 15, KI-023 also covers the slicer profile names and the mark "Application", KI-032 measured with Cura
- PASSATION.md: decisions 126 and 127
- 0.1.114 Completed (lot 115); docs/lots/LOT116.md

## Tests

- No code changed: tests unchanged (746 + 1, 86 e2e)

## Validation Result

- Linux (2026-11-29): see LOT116.md
- Windows 11 (2026-11-29): lot 116 on GitHub (1bdeddc, the 14 files identical to the lot); the manual checks of the test files were not done, by choice of Noam (decision 128): check 3 (one 3MF only) not done, the route of checks 1 and 2 is kept (the 3MF plus the profiles to import); the mapping entries stay Verified (source) until the checks of lot 117

---

# VERSION 0.1.117

Release Type:
Feature (Phase 14, Target Slicer Export: OrcaSlicer and Bambu Studio)

Status:
Completed

Date:
2026-11-29

## Added

- Export to OrcaSlicer 2.5 and Bambu Studio 2 (ADR-040; decisions 126 and 128 of Noam; SLICER_EXPORT_SPEC.md 2.1.0): File > Export To Slicer… (Ctrl+E) and the button Export of the toolbar open the Export window; the plate is checked (EXP_003, EXP_004, EXP_013, EXP_014 block), the exported objects, the profiles of the slicer and the warnings are shown; Export… opens the Save dialog of Windows and writes <name>.3mf (the settings of each object, the place on the plate, the mark "Application") and <name> - filament.json and <name> - process.json (profiles "<name> - SlicyWeb" that inherit from the printer and the filament of the slicer); the report lists the files, "Show in folder" and the steps in the slicer
- src/slicer_export/ (SlicerExportManager.ts, ExportValidator.ts, SettingsMapper.ts, BambuFamilyExporter.ts, ExportReportBuilder.ts, ExportError.ts), without Electron (KI-024 B); src/schemas/SlicerMappingSchema.ts, src/types/SlicerExport.ts, src/constants/SlicerExportConstants.ts
- src/electron/ipc/ExportIPC.ts: channels export:slicer and export:showInFolder (37 channels); the window never sends a path
- src/services/SlicerExportService.ts, src/state/exportStore.ts, src/gui/dialogs/ExportDialog.tsx
- data/templates/bambu_family/mapping.json (DATA_SCHEMA.md 3.19.0, Slicer Mapping Schema): names of the settings, of their values and of the slicer profiles; 58 printers named in OrcaSlicer, 19 in Bambu Studio; data/templates/SOURCES.md (where each name was read, the printers without names and why)
- targetSlicer of the project (written in the file, a new project starts with export.lastSlicer), vaseMode of the recommended profile (true for the Vase preset; an older project reads it from its preset), export.lastSlicer of the settings (DATA_SCHEMA.md 3.18.0)
- 52 translation keys export.* and toolbar.export (642 keys)

## Changed

- ProjectSchema, ProjectSerializer, ProjectDeserializer (withDefaults), WYPROJImporter, ProjectManager, ProjectIPC, ProjectService: targetSlicer; WYPROJ format 3.0.0 unchanged (the field is optional)
- Recommendation, RecommendationSchema, DecisionEngine, PresetConstants (VASE_PRESET_CATEGORY): vaseMode
- UserPreferences, UserPreferencesSchema, SettingsStorage: block export (lastSlicer)
- MenuBar, Toolbar, useProjectShortcuts, App, main.ts (ExportIPC), IpcChannels
- DATA_SCHEMA.md 3.19.0 (Slicer Mapping Schema), SLICER_EXPORT_SPEC.md 2.1.0 (route of decision 128, values written, steps in the slicer, Open Project, how a profile name is chosen, textured_cool_plate_temp the only setting of OrcaSlicer only, EXP_010 not given, plate rules of the skirt and of the common values, manual checks), ERROR_CODES_SPEC.md 2.10.0 (EXP_004, EXP_010, EXP_015, EXP_016 also for the filament), GUI_SPEC.md 2.2.0 (File Menu, Toolbar Buttons, Export Window, Keyboard Shortcuts), API_SPEC.md 2.3.0 (ExportIPC Channels), USER_SETTINGS_SPEC.md 2.6.0 (Export Settings), IMPORT_EXPORT_SPEC.md 3.4.0, TEST_PLAN.md 2.2.0, FILE_STRUCTURE.md 2.2.0, DIRECTORY_PURPOSES.md 2.3.0, DOMAINS_DEPENDENCY_MATRIX.md 2.4.0, SECURITY_SPEC.md 2.2.0 (Slicer Export Security), PHASES_IMPLEMENTATION_PLAN.md 2.5.0
- PASSATION.md: decision 128; rule of the manual checks (critical ones only, at most 3 per lot)
- KNOWN ISSUES: KI-012 (support types per target slicer) and KI-029 (vase mode) resolved, removed
- 0.1.116 Completed with the results of Noam; docs/lots/LOT117.md

## Removed

- data/templates/readme (empty placeholder; lot 115 Q32 A)

## Tests

- tests/unit/slicer_export/SlicerExport.test.ts (37 tests, new), tests/unit/slicer_export/exportTestData.ts (new), tests/unit/electron/ExportIPC.test.ts (8 tests, new), tests/unit/project/ProjectFile.test.ts (3 tests), tests/unit/storage/SettingsStorage.test.ts (1 test); CostEngine.test.ts, Preferences.test.ts, SettingsStorage.test.ts adapted: 795 + 1 tests
- tests/e2e/export.spec.ts (3 tests, new); app.spec.ts (10 toolbar buttons) and printer.spec.ts (export in the settings) adapted, none removed (89 e2e)

## Validation Result

- Linux (2026-11-29): see LOT117.md
- Windows 11 (2026-11-29): lot 117 on GitHub (0943f85, the 65 files identical to the lot, data/templates/readme deleted); no result of the 3 manual checks given, Noam asked for lot 118 (decision 129): the mapping entries of the Bambu Family stay Verified (source)

---

# VERSION 0.1.118

Release Type:
Feature (Phase 14, Target Slicer Export: Cura)

Status:
Completed

Date:
2026-11-29

## Added

- Export to Cura 5.13 (ADR-040; decisions 129 and 130; SLICER_EXPORT_SPEC.md 2.2.0, Cura Family): Cura in the Export window; <name>.3mf with the settings of each object in the namespace of Cura (walls, top and bottom layers, infill, supports on or off, print speed, speeds of the walls and of the infill) and "<name> - SlicyWeb.curaprofile" (a custom profile of Cura with the settings of the whole plate: layer height, support type, adhesion, skirt, vase mode, travel, temperatures, fan, minimum layer time, retraction); the objects placed on the plate of SlicyWeb, as for the other slicers; EXP_017 when Cura shifts them by more than 2 mm, its plate having another size (8 printers; decision 130: no size of Cura kept); the steps of Cura in the report
- src/slicer_export/CuraSettingsMapper.ts, src/slicer_export/CuraFamilyExporter.ts; CuraMappingSchema in src/schemas/SlicerMappingSchema.ts
- data/templates/cura_family/mapping.json (DATA_SCHEMA.md 3.20.0, Cura Mapping File): 25 printers of SlicyWeb with their printer, quality definition and quality type in Cura, and whether the objects are shifted (yes or no); data/templates/SOURCES.md: Cura section (source, how a printer was chosen, the printers without a printer in Cura)
- 10 translation keys (export.filesInfoCura, export.step.cura*, export.issue.plateLayer, plateAdhesion, plateSupport, plateShift): 652 keys

## Changed

- SlicerExportManager: the mapping file of each family, Cura dispatched to its mapper and exporter; ExportReportBuilder takes the versions; ExportValidator: the print speed checked for Cura (EXP_004); EXPORTED_SLICERS with cura; SettingsMapper and BambuFamilyExporter export their helpers (no change of behavior)
- ExportDialog: the line on the files and the steps of Cura; the print speed named by EXP_004
- SLICER_EXPORT_SPEC.md 2.2.0, DATA_SCHEMA.md 3.20.0 (Cura Mapping File), ERROR_CODES_SPEC.md 2.11.0 (EXP_004, EXP_015, EXP_016, new warning EXP_017), GUI_SPEC.md 2.3.0 (Export Window), IMPORT_EXPORT_SPEC.md 3.5.0, TEST_PLAN.md 2.3.0, FILE_STRUCTURE.md 2.3.0, DIRECTORY_PURPOSES.md 2.4.0, PHASES_IMPLEMENTATION_PLAN.md 2.6.0
- PASSATION.md: decisions 129 and 130
- 0.1.117 Completed; docs/lots/LOT118.md

## Tests

- tests/unit/slicer_export/CuraExport.test.ts (22 tests, new); exportTestData.ts (curaMapping); SlicerExport.test.ts: EXP_001 with PrusaSlicer instead of Cura: 817 + 1 tests
- tests/e2e/export.spec.ts: export to Cura (1 test): 90 e2e

## Validation Result

- Linux (2026-11-29): see LOT118.md
- Windows 11 (2026-12-01): lot 118 v2 on GitHub (6e3b33f, the 32 files identical to the lot); 652 keys, 37 channels, typecheck and lint without error, 817 + 1 skipped tests, 90 e2e (Noam); the results of the 2 manual checks in Cura not given, Noam asked for lot 119 (decision 131): the mapping entries of Cura stay Verified (source)

---

# VERSION 0.1.119

Release Type:
Feature (Phase 14, Target Slicer Export: PrusaSlicer)

Status:
Completed

Date:
2026-12-01

## Added

- Export to PrusaSlicer 2.9 (ADR-040; decision 131; SLICER_EXPORT_SPEC.md 2.3.0, Prusa Family): PrusaSlicer in the Export window; <name>.3mf only, with the settings of each object in Metadata/Slic3r_PE_model.config (layer height, perimeters, top and bottom layers, infill, supports and their style, brim, speeds of the walls and of the infill), imported with File > Import (Ctrl+I) so that PrusaSlicer keeps the profiles of the user and centers the objects on its plate; no profile written (PrusaSlicer fills every missing setting of an imported profile with its factory values); the settings of the whole plate (temperatures, fan, minimum layer time, retraction, travel, skirt, vase mode) listed in the report with their values, to set by hand (EXP_007, EXP_015, EXP_009)
- src/slicer_export/PrusaSettingsMapper.ts, src/slicer_export/PrusaFamilyExporter.ts; PrusaMappingSchema in src/schemas/SlicerMappingSchema.ts; ManualSetting and manualSettings of the Export Report (src/types/SlicerExport.ts)
- data/templates/prusa_family/mapping.json (DATA_SCHEMA.md 3.21.0, Prusa Mapping File); data/templates/SOURCES.md: PrusaSlicer section
- 11 translation keys (export.filesInfoPrusa, export.manual, export.manualValue, export.retractionDistance, export.retractionSpeed, export.yes, export.no, export.step.prusaChoose, prusaManual, prusaImport, export.issue.manualSettings): 663 keys

## Changed

- SlicerExportManager: the Prusa mapping file, PrusaSlicer dispatched to its mapper and exporter; ExportReportBuilder: manualSettings; EXPORTED_SLICERS with prusaslicer; SlicerExportService: manualSettings in the report validated
- ExportDialog: the line on the files, the steps of PrusaSlicer and the list of values to set by hand
- SLICER_EXPORT_SPEC.md 2.3.0, DATA_SCHEMA.md 3.21.0 (Prusa Mapping File), API_SPEC.md 2.4.0 (manualSettings), ERROR_CODES_SPEC.md 2.12.0 (EXP_007), GUI_SPEC.md 2.4.0 (Export Window), IMPORT_EXPORT_SPEC.md 3.6.0, TEST_PLAN.md 2.4.0, FILE_STRUCTURE.md 2.4.0, DIRECTORY_PURPOSES.md 2.5.0, PHASES_IMPLEMENTATION_PLAN.md 2.7.0
- PASSATION.md: decision 131
- 0.1.118 Completed; docs/lots/LOT119.md

## Tests

- tests/unit/slicer_export/PrusaExport.test.ts (13 tests, new); exportTestData.ts (prusaMapping); SlicerExport.test.ts: EXP_001 with an unknown slicer instead of PrusaSlicer: 830 + 1 tests
- tests/e2e/export.spec.ts: export to PrusaSlicer (1 test): 91 e2e

## Validation Result

- Linux (2026-12-01): see LOT119.md
- Windows 11 (2026-12-01): lot 119 on GitHub (7dad4bc, the 31 files identical to the lot); 663 keys, 37 channels, typecheck and lint without error, 830 + 1 skipped tests, 91 e2e (Noam); answer A on PrusaSlicer, the settings of the whole plate to set by hand (decision 132); the manual checks are those of the closure (lot 120, decision 133)

---

# VERSION 0.1.120

Release Type:
Closure (Phase 14, Target Slicer Export)

Status:
Completed

Date:
2026-12-01

## Changed

- PASSATION.md §1: no manual check during a phase; at most 5 important checks at the closure (decision 133, replaces the rule of 2026-11-29); decisions 132 and 133
- SLICER_EXPORT_SPEC.md 2.3.1, TEST_PLAN.md 2.4.1, PHASES_IMPLEMENTATION_PLAN.md 2.7.1: the 5 closure checks of Phase 14 (Cura profile, Cura 3MF, Cura duration and weight for KI-032, OrcaSlicer, PrusaSlicer optional) replace those of lots 117 to 119
- 0.1.119 Completed; docs/lots/LOT120.md

## Validation Result

- No code changed: the results of lot 119 stay (663 keys, 37 channels, 830 + 1 tests, 91 e2e); Phase 14 becomes Completed with the results of the 5 checks of Noam
- Windows 11 (2026-12-01): lot 120 on GitHub (a10e14c, the 6 files identical to the lot); check 1 passed (profile imported in Cura), checks 2 to 5 not done; Noam closes Phase 14 with these results (decision 134)

---

# VERSION 0.1.121

Release Type:
Fix and Closure (Phase 14, Target Slicer Export)

Status:
Completed

Date:
2026-12-01

## Fixed

- The name proposed for the export (and so the names of the profiles, "<name> - SlicyWeb") no longer keeps the extension of the file of the object: "tour-20x20x100.stl" proposes "tour-20x20x100.3mf" (exportFileName of src/electron/ipc/ExportIPC.ts removes .stl and .3mf; remark of Noam on check 1 of lot 120)

## Changed

- Phase 14 Completed (decision 134): PHASES_IMPLEMENTATION_PLAN.md 2.8.0 (validation result, open issues), SLICER_EXPORT_SPEC.md 2.3.2 (results of the closure, the name without extension), API_SPEC.md 2.4.1 (name), TEST_PLAN.md 2.4.2
- KNOWN ISSUES: KI-032 stays open (check 3 not done), moved to Phase 15
- PASSATION.md: decision 134
- 0.1.120 Completed; docs/lots/LOT121.md

## Tests

- tests/unit/electron/ExportIPC.test.ts (1 test): 831 + 1 tests
- tests/e2e/export.spec.ts: the name proposed by the Save dialog checked in the OrcaSlicer test (no new test): 91 e2e

## Validation Result

- Linux (2026-12-01): see LOT121.md
- Windows 11 (2026-12-01): lot 121 on GitHub (4dac97f); 663 keys, 37 channels, typecheck and lint without error, 831 + 1 skipped tests, 91 e2e (Noam); Phase 14 closed

---

# VERSION 0.1.122

Release Type:
Analysis (Phase 15, Advanced Features)

Status:
Completed

Date:
2026-12-01

## Added

- docs/lots/LOT122.md and docs/lots/LOT122-QUESTIONS.md: what the documentation asks for Phase 15, inventory of the code, 28 questions on the preset of an object, its values (Custom) and the optimization of time and material

## Validation Result

- No code changed; answers of Noam on 2026-12-01: all A (Q1 to Q28), with one addition to Q9: a temperature typed outside the range of the filament (or of the material) is kept with a medium warning (decision 135)

---

# VERSION 0.1.123

Release Type:
Feature (Phase 15, Advanced Features: print settings and optimization of time and material)

Status:
Completed

Date:
2026-12-01

## Added

- Preset of each object (ADR-041; decision 135, Q4 to Q6 A): the Print Preset section is a list, "Automatic (<preset>)" then the 11 presets; the submenu Preset of the context menu for the objects selected; warning VASE_MODE_MANUAL for Vase on an object that is not a vase
- Values of the user (Q7 to Q11 A): every value of "Details" that the export writes can be changed (number fields and lists), marked with ↺, "Back to the recommendation"; preset Custom (from <preset>); limits of the printer and the material ("Lowered to … (limit)"), simple bounds; a nozzle or bed temperature outside the range of the filament kept with NOZZLE_OUT_OF_RANGE or BED_OUT_OF_RANGE (medium, addition of Noam to Q9); "Settings changed by you"; another material removes the temperatures, the fan and the retraction, with a message
- printSettings of the object (DATA_SCHEMA.md 3.22.0): saved in the project (WYPROJ 3.0.0, optional in the file), copied by Duplicate; action PRINT_SETTINGS of Undo / Redo; the project becomes modified
- Optimize Time And Material (Q16 to Q26 A; AI_ENGINE_SPEC.md 1.2.0): Tools menu, button Optimize… of the Estimation section, context menu; a window with the current settings and the proposals (other presets, layer + 0.04 mm, one wall less, infill − 5 points) with time, weight, cost and their gains, surface and strength; reliability rules; at least 5 %, 8 at most; note for Cura and PrusaSlicer; Apply with its message
- src/types/PrintSettings.ts, src/schemas/PrintSettingsSchema.ts, src/recommendation_engine/UserValues.ts, src/optimization_engine/PrintSettingsOptimizer.ts, src/services/PrintSettingsService.ts, src/state/printSettingsMessageStore.ts, src/gui/sidebar/PresetSection.tsx, SettingsDetails.tsx, ValueField.tsx, src/gui/dialogs/PrintOptimizationDialog.tsx, src/gui/optimization/PrintSettingsMessages.tsx
- 52 translation keys: 715 keys; no new channel (37)

## Changed

- RecommendationEngine and DecisionEngine: the preset chosen, the values of the user, the custom preset; RecommendationService: generated again when printSettings changes, the values of the material removed; CostEstimationService: estimateWith; historyStore: PRINT_SETTINGS; ObjectFactory, ObjectDuplicator, project files (schema, serializer, deserializer, manager, service): printSettings
- Tooltip of the toolbar button Optimize: "Optimize Orientation"
- RecommendationSection: Details with fields; RightSidebar: PresetSection; MenuBar, ContextMenu, EstimationSection, App, ImportDropZone
- DECISIONS.md (ADR-041), ARCHITECTURE_DECISION_MATRIX.md 2.13.0 (ADM-037), DATA_SCHEMA.md 3.22.0, PRINT_PRESETS_SPEC.md 1.4.0, RECOMMENDATION_RULES.md 1.3.0, AI_ENGINE_SPEC.md 1.2.0, GUI_SPEC.md 2.5.0, UNDO_REDO_SPEC.md 2.8.0, IMPORT_EXPORT_SPEC.md 3.7.0, DOMAINS_DEPENDENCY_MATRIX.md 2.5.0, TEST_PLAN.md 2.5.0, PHASES_IMPLEMENTATION_PLAN.md 2.9.0, ROADMAP.md 2.3.0, DIRECTORY_PURPOSES.md 2.6.0, FILE_STRUCTURE.md 2.5.0
- PASSATION.md: decision 135, Phase 15 in progress
- 0.1.121 Completed; docs/lots/LOT123.md

## Removed

- presetStore: selectedPreset, setSelectedPreset, clearSelectedPreset and addPreset (never called; Q27 A); the list of the presets stays

## Tests

- tests/unit/recommendation_engine/PrintSettings.test.ts (17 tests), tests/unit/services/PrintSettings.test.ts (9 tests), tests/unit/project/ProjectFile.test.ts (3 tests): 29 tests more
- tests/e2e/print-settings.spec.ts (3 tests, new); recommendation.spec.ts (the values of Details are fields), context-menu.spec.ts (the two new lines), units.spec.ts (the nozzle field at the left of its unit), hebrew-units.spec.ts (the Time And Material Window and its message): 94 e2e

## Validation Result

- Linux (2026-12-01): see LOT123.md
- Windows 11 (2026-12-02): lot 123 on GitHub (66b5024, the 65 files identical to the lot); 715 keys, 37 channels, typecheck and lint without error, 860 + 1 skipped tests, 94 e2e (Noam); lot 123 validated (decision 136)

---

# VERSION 0.1.124

Release Type:
Closure (Phase 15, subject 1: print settings and optimization of time and material)

Status:
Completed

Date:
2026-12-02

## Changed

- TEST_PLAN.md 2.5.1, PHASES_IMPLEMENTATION_PLAN.md 2.9.1: the 5 closure checks of the subject (a preset and values exported to Cura; a project saved and opened again; Cura before and after an optimization on a model of Noam, KI-032; the Time And Material Window with undo)
- PASSATION.md: decision 136
- 0.1.123 Completed; docs/lots/LOT124.md

## Validation Result

- No code changed: the results of lot 123 stay (715 keys, 37 channels, 860 + 1 tests, 94 e2e); the subject becomes Completed with the results of the 5 checks of Noam

---

# VERSION 0.1.126

Release Type:
Feature (Phase 15, Advanced Features: preset library)

Status:
Completed

Date:
2026-12-02

## Added

- Presets of the user (ADR-042; decision 138, Q1 to Q24 A): "Save as preset…" under Details (name asked, "Custom 1" proposed, 1 to 50 characters, unique, 100 presets at most); the object keeps a link to its preset (printSettings.userPresetId); the group "My presets" under the 11 shipped presets in the list and in the Preset submenu; a preset applied is one action PRINT_SETTINGS; "Update “<name>”" with a confirmation that says how many objects use it; the temperatures, the fan and the retraction of a preset used only with a material of the same family, otherwise the rest with a message
- Manage Presets (Tools menu, button "Manage…"): the presets of the user, their values read only, Rename, Delete (a preset used: confirmation, its objects keep its settings)
- One file per preset in presets/ of the user data folder (User Preset Schema, DATA_SCHEMA.md 3.23.0), read and written by the main process (UserPresetManager); channels preset:add, preset:update, preset:remove (40); preset:getAll also returns the presets of the user; errors PRE_001 to PRE_005
- Project: a copy of each preset of the user its objects use (userPresets, optional, WYPROJ 3.0.0); at opening the same preset here, otherwise the copy for this project ("This project") with a message
- The name of the preset of the user in the Preset line, the status bar and the export report
- src/types/UserPreset.ts, src/schemas/UserPresetSchema.ts, src/preset_engine/UserPresetManager.ts, src/recommendation_engine/UserPresets.ts, src/services/PresetLibraryService.ts, src/gui/sidebar/userPresets.ts, src/gui/dialogs/SavePresetDialog.tsx, PresetManagerDialog.tsx
- 40 translation keys: 755 keys; 3 channels: 40
- KNOWN ISSUES: KI-034 added (HTTP Print Preset API of API_SPEC.md)

## Changed

- RecommendationEngine: the name of the preset of the user for the custom preset; RecommendationService: the settings of the preset and of the object put together, generated again when a preset changes; PrintSettingsService: chooseUserPreset, describePreset; presetStore: userPresets, projectPresets; PresetIPC, IpcChannels, main; project files (schema, serializer, manager, ProjectIPC, ProjectService): userPresets; ExportReportBuilder, SlicerExportService, ExportDialog: preset of each object; PresetSection, SettingsDetails, RecommendationSection, StatusBar, ContextMenu, MenuBar, App, PrintSettingsMessages
- DECISIONS.md (ADR-042), ARCHITECTURE_DECISION_MATRIX.md 2.14.0 (ADM-038), DATA_SCHEMA.md 3.23.0, PRINT_PRESETS_SPEC.md 1.5.0, API_SPEC.md 2.5.0, ERROR_CODES_SPEC.md 2.13.0, SECURITY_SPEC.md 2.3.0, GUI_SPEC.md 2.6.0 ("Preset Library" leaves the Future list), UNDO_REDO_SPEC.md 2.8.1, IMPORT_EXPORT_SPEC.md 3.8.0, SLICER_EXPORT_SPEC.md 2.3.3, DOMAINS_DEPENDENCY_MATRIX.md 2.6.0, TEST_PLAN.md 2.6.0, PHASES_IMPLEMENTATION_PLAN.md 2.10.0, ROADMAP.md 2.3.1, DIRECTORY_PURPOSES.md 2.7.0, FILE_STRUCTURE.md 2.6.0
- PASSATION.md: decisions 137 and 138, lots 125 and 126
- The closure checks of lot 124 are done with those of lot 127 (5 at most in all); docs/lots/LOT126.md

## Removed

- Nothing (Q23 A)

## Tests

- tests/unit/preset_engine/UserPresets.test.ts (9 tests), tests/unit/services/PresetLibrary.test.ts (13 tests), tests/unit/project/ProjectFile.test.ts (3 tests), tests/unit/slicer_export/SlicerExport.test.ts (1 test): 26 tests more; PresetLoading.test.ts: the presets of the user in preset:getAll
- tests/e2e/preset-library.spec.ts (2 tests, new); hebrew-units.spec.ts (a preset with a Hebrew name, the window Manage Presets): 96 e2e

## Validation Result

- Linux (2026-12-02): see LOT126.md
- Windows 11 (2026-12-02): 755 keys, 40 channels, typecheck and lint without error, 886 + 1 skipped tests, 96 e2e (Noam); lot 126 validated and sent to GitHub (decision 139)

---

# VERSION 0.1.127

Release Type:
Closure (Phase 15, subjects 1 and 2: print settings and optimization of time and material; preset library)

Status:
Completed

Date:
2026-12-02

## Changed

- TEST_PLAN.md 2.6.1, PHASES_IMPLEMENTATION_PLAN.md 2.10.1: 5 closure checks in all for the two subjects, those of lot 124 included (a preset of the user saved, applied, updated and exported to Cura; the application started again and a project opened without the preset; the same plate in OrcaSlicer; Cura before and after an optimization, KI-032)
- PASSATION.md: decision 139
- 0.1.126 Completed; docs/lots/LOT127.md

## Validation Result

- No code changed: the results of lot 126 stay (755 keys, 40 channels, 886 + 1 tests, 96 e2e)
- Windows 11 (2026-12-02): lot 127 on GitHub (ffb4fed, the files identical to the lot); 755 keys, 40 channels, no error, 886 + 1 skipped tests, 96 e2e (Noam); the 5 checks replaced by 2 in lot 128 (decision 140)

---

# VERSION 0.1.128

Release Type:
Closure (Phase 15, subjects 1 and 2: 2 checks instead of 5)

Status:
Completed

Date:
2026-12-02

## Changed

- PASSATION.md §1: at most 2 manual checks at the closure of a subject (rule of Noam of 2026-12-02, replaces the limit of 5); decision 140
- TEST_PLAN.md 2.6.2, PHASES_IMPLEMENTATION_PLAN.md 2.10.2: the 5 closure checks of lot 127 reduced to 2 (a preset of the user in Cura; Cura before and after an optimization, KI-032)
- 0.1.127 Completed; docs/lots/LOT128.md

## Validation Result

- No code changed: the results of lot 126 stay (755 keys, 40 channels, 886 + 1 tests, 96 e2e); subjects 1 and 2 become Completed with the results of the 2 checks of Noam
- Windows 11 (2026-12-03): lot 128 on GitHub (5ad058c, the files identical to the lot); 755 keys, 40 channels, typecheck and lint without error, 886 + 1 skipped tests, 96 e2e (Noam); the 2 checks done in a short version (decision 141)

---

# VERSION 0.1.129

Release Type:
Closure (Phase 15, subjects 1 and 2)

Status:
Completed

Date:
2026-12-03

## Changed

- PASSATION.md §1: each closure check has at most 2 short steps, 2 checks at most (rule of Noam of 2026-12-03); decision 141
- Subjects 1 (print settings and optimization of time and material, ADR-041) and 2 (Preset Library, ADR-042) of Phase 15: Completed; TEST_PLAN.md 2.6.3 (results), PHASES_IMPLEMENTATION_PLAN.md 2.10.3
- KNOWN ISSUES: KI-032 stays open (the numbers of duration of check 2 of lot 128 not given)
- 0.1.124 and 0.1.128 Completed; docs/lots/LOT129.md

## Validation Result

- No code changed: the results of lot 126 stay (755 keys, 40 channels, 886 + 1 tests, 96 e2e)
- Windows 11 (2026-12-03): lots 129 and 130 on GitHub (cf47c4d); lot 130 asked the 22 questions of the import and export of profiles (LOT130-QUESTIONS.md), all A (decision 142)

---

# VERSION 0.1.131

Release Type:
Feature (Phase 15, Advanced Features: import and export of profiles)

Status:
Completed

Date:
2026-12-03

## Added

- Import and export of profiles (ADR-043; decision 142, answers to lot 130, Q1 to Q22 A): the printers, the filaments and the presets of the user in one file of SlicyWeb (.wyprofiles: a header and the Repository Data Schema envelopes, 300 profiles and 5 MB at most; Profile File Schema, DATA_SCHEMA.md 3.24.0); never a profile of SlicyWeb; the price and the color of the filaments go with them
- File > Export Profiles…: the Export Profiles Window (three groups, a check box each, all checked, Check all, Uncheck all), then the Save dialog of Windows ("SlicyWeb Profiles" proposed)
- File > Import Profiles… and a .wyprofiles dropped on the view: the Import Profiles Window shows each profile New, Already here (same or different) or Refused with its reason; Keep both (a new id and "(2)") or Replace; "(2)", "(3)" for a name taken; then the profiles added, replaced, skipped or not written. Printer > Import Profile / Export Profile and Filament > Import Filament / Export Filament open the same windows
- 100 printers and 100 filaments of the user at most, as the presets (decision 142): PRN_007 and FIL_005 with the reason LIMIT, a message in the Printer Manager and the Filament Manager; the profiles of a file past the limit are refused
- Channels profile:export, profile:read, profile:import (43), main process only, a token for the file read; errors PRF_001 to PRF_005
- src/constants/ProfileFileConstants.ts, src/types/ProfileFile.ts, src/schemas/ProfileFileSchema.ts, src/storage/ProfileFile.ts, src/electron/ipc/ProfileFileIPC.ts, src/services/ProfileFileService.ts, src/state/profileFileStore.ts, src/gui/dialogs/ProfileExportDialog.tsx, ProfileImportDialog.tsx
- 41 translation keys added, 2 removed: 794 keys; 3 channels: 43

## Changed

- PrinterManager, FilamentManager, UserPresetManager: importUserPrinter, importUserFilament, importPreset (a profile of a file, its id kept; the limit of 100); PrinterService, FilamentService; PrinterIPC, FilamentIPC: "(LIMIT)"; PrinterManagerDialog, FilamentManagerDialog: the message of the limit; PrinterSelectionService.reload; MenuBar, App, ImportDropZone; IpcChannels, main
- DECISIONS.md (ADR-043; ADR-032: the profiles of a slicer stay postponed; ADR-033 D11), ARCHITECTURE_DECISION_MATRIX.md 2.15.0 (ADM-039), DATA_SCHEMA.md 3.24.0, IMPORT_EXPORT_SPEC.md 3.9.0, API_SPEC.md 2.6.0, ERROR_CODES_SPEC.md 2.14.0, SECURITY_SPEC.md 2.4.0, GUI_SPEC.md 2.7.0, DOMAINS_DEPENDENCY_MATRIX.md 2.7.0, TEST_PLAN.md 2.7.0, PHASES_IMPLEMENTATION_PLAN.md 2.11.0, ROADMAP.md 2.3.2, DIRECTORY_PURPOSES.md 2.8.0, FILE_STRUCTURE.md 2.7.0
- PASSATION.md: decision 142, lots 130 and 131; docs/lots/LOT131.md
- KNOWN ISSUES: KI-023 and KI-034 stay open

## Removed

- Material menu: Import Material and Export Material, with their 2 keys (Q19 A)
- src/printer_database/PrinterImporter.ts, src/material_database/MaterialImporter.ts and the test of MaterialImporter (Q20 A)

## Tests

- tests/unit/storage/ProfileFile.test.ts (8 tests), tests/unit/electron/ProfileFileIPC.test.ts (7 tests), PrinterIPC.test.ts and MaterialIPC.test.ts (the 101st printer and filament, 2 tests); MaterialLoading.test.ts (the test of MaterialImporter removed): 16 tests more
- tests/e2e/profile-files.spec.ts (1 test, new); hebrew-units.spec.ts (the windows Export Profiles and Import Profiles): 97 e2e

## Validation Result

- Linux (2026-12-03): see LOT131.md
- Windows 11 (2026-12-03): 794 keys, 43 channels, typecheck and lint without error, 902 + 1 skipped tests, 97 e2e (Noam); lot 131 on GitHub (6a6f3be); PrinterImporter.ts and MaterialImporter.ts deleted (decision 143)

---

# VERSION 0.1.132

Release Type:
Closure (Phase 15, subject 3: import and export of profiles)

Status:
Completed

Date:
2026-12-03

## Changed

- TEST_PLAN.md 2.7.1, PHASES_IMPLEMENTATION_PLAN.md 2.11.1: 2 closure checks of 2 short steps (the profiles exported with the Save dialog of Windows, then the file dropped on the view; a filament changed, then the file imported with Replace)
- PASSATION.md: decision 143, lot 132
- 0.1.131 Completed; docs/lots/LOT132.md

## Validation Result

- No code changed: the results of lot 131 stay (794 keys, 43 channels, 902 + 1 tests, 97 e2e); subject 3 becomes Completed with the results of the 2 checks of Noam
- Windows 11 (2026-12-03): lot 132 on GitHub (9c53a82, the files identical to the lots 125 to 132; PrinterImporter.ts and MaterialImporter.ts deleted); checks 1 and 2 passed (decision 144)

---

# VERSION 0.1.133

Release Type:
Closure (Phase 15, subject 3)

Status:
Completed

Date:
2026-12-03

## Changed

- Subject 3 of Phase 15 (import and export of profiles, ADR-043): Completed; TEST_PLAN.md 2.7.2 (results), PHASES_IMPLEMENTATION_PLAN.md 2.11.2
- PASSATION.md: decision 144, lot 133
- 0.1.132 Completed; docs/lots/LOT133.md

## Validation Result

- No code changed: the results of lot 131 stay (794 keys, 43 channels, 902 + 1 tests, 97 e2e)

---

# VERSION 0.1.135

Release Type:
Feature (Phase 15, Advanced Features: plates of a 3MF file)

Status:
Completed

Date:
2026-12-03

## Added

- Plates of a 3MF file of Bambu Studio or OrcaSlicer (ADR-044; decision 145, answers to lot 134, Q1 to Q19 A; KI-019): the number, the name and the objects of each plate are read in Metadata/model_settings.config; an object on no plate goes with the first plate; one plate with objects: as before (IMPORT_EXPORT_SPEC.md 3.10.0)
- Window Of The Plates: "This file has N plates", a check box per plate, all checked, the name of the plate, the number and the names of its objects; Check all, Uncheck all, Import, Cancel. Each plate chosen keeps its layout and goes to the free place nearest to the center; Cancel imports nothing from the file, the next files go on. File > Import, the Import button and a file dropped
- Warning MF_005 (3MF Plates Not Read): all the objects imported together, the line of the import in the warning color until closed
- src/importer/ThreeMFPlates.ts, src/gui/dialogs/PlateChoiceDialog.tsx, tests/helpers/plates3mf.ts
- 8 translation keys: 802 keys; no channel added: 43

## Changed

- ThreeMFParser (Metadata/model_settings.config read; plates and platesUnread in the result), ImportManager (chooser of the plates, ImportOutcome with the warning), SceneIntegration (selectImportedObject), ImportService (window of the plates, Cancel, warning kept), importStore, ImportStatus, App
- DECISIONS.md (ADR-044; note in ADR-030), ARCHITECTURE_DECISION_MATRIX.md 2.16.0 (ADM-040), IMPORT_EXPORT_SPEC.md 3.10.0, ERROR_CODES_SPEC.md 2.15.0, GUI_SPEC.md 2.8.0, DOMAINS_DEPENDENCY_MATRIX.md 2.8.0, TEST_PLAN.md 2.8.0, PHASES_IMPLEMENTATION_PLAN.md 2.12.0, ROADMAP.md 2.3.3, DIRECTORY_PURPOSES.md 2.9.0, FILE_STRUCTURE.md 2.8.0; DATA_SCHEMA.md and API_SPEC.md unchanged (Q19 A)
- PASSATION.md: decision 145, lots 134 and 135; docs/lots/LOT135.md
- KNOWN ISSUES: KI-019 resolved (removed)

## Tests

- tests/unit/importer/ThreeMFPlates.test.ts (5 tests, new): 908 tests
- tests/e2e/import-plates.spec.ts (3 tests, new); hebrew-units.spec.ts (the window of the plates): 100 e2e

## Validation Result

- Linux (2026-12-03): see LOT135.md
- Windows 11 (2026-12-03): 802 keys, 43 channels, typecheck and lint without error, 907 + 1 skipped tests, 100 e2e (Noam); lot 135 on GitHub (f29401c; decision 146)

---

# VERSION 0.1.136

Release Type:
Closure (Phase 15, subject 4: plates of a 3MF file)

Status:
Completed

Date:
2026-12-03

## Changed

- TEST_PLAN.md 2.8.1, PHASES_IMPLEMENTATION_PLAN.md 2.12.1: 2 closure checks of 2 short steps (one plate chosen with the Open dialog of Windows; both plates with a file dropped from the Explorer)
- A test file with 2 plates for Noam ("Essai 2 plateaux.3mf", given with the lot, not in the repository; made with tests/helpers/plates3mf.ts)
- PASSATION.md: decision 146, lot 136
- 0.1.135 Completed; docs/lots/LOT136.md

## Validation Result

- No code changed: the results of lot 135 stay (802 keys, 43 channels, 907 + 1 tests, 100 e2e); subject 4 becomes Completed with the results of the 2 checks of Noam

---

# VERSION 0.1.137

Release Type:
Closure (Phase 15, subject 4)

Status:
Completed

Date:
2026-12-04

## Changed

- Subject 4 of Phase 15 (plates of a 3MF file, ADR-044): Completed; TEST_PLAN.md 2.8.2 (results), PHASES_IMPLEMENTATION_PLAN.md 2.12.2
- PASSATION.md: decision 147, lot 137
- 0.1.136 Completed; docs/lots/LOT137.md

## Validation Result

- No code changed: the results of lot 135 stay (802 keys, 43 channels, 907 + 1 tests, 100 e2e)

---

# VERSION 0.1.139

Release Type:
Feature (Phase 15, Advanced Features: sunk objects)

Status:
Completed

Date:
2026-12-04

## Added

- Sunk objects (ADR-045; decision 148, answers to lot 138, Q1 to Q20 A; KI-021): Position Z of one object editable, down only; a value above "on the plate" puts it on the plate; at least 0.1 mm stays above the plate, without message; greyed out for several objects; one action of the history (DATA_SCHEMA.md 3.25.0, Transform Rules)
- Under the Position row: "Sunk by N mm"; in the 3D viewport, the part under the plate is not drawn and a yellow line shows the cut (GUI_SPEC.md 2.9.0)
- Analysis, classification, recommendation and estimation on the printed part (the object cut at Z = 0, the cut closed by its face on the plate); a cut that cannot be closed: the whole object, with ANA_002
- Export (4 slicers): the object cut at Z = 0 and its cut closed; one line per sunk object in the report "<object>: cut N mm from its bottom"; new blocking code EXP_018 when the cut cannot be closed (SLICER_EXPORT_SPEC.md 2.4.0, ERROR_CODES_SPEC.md 2.16.0)
- src/scene/MeshCut.ts
- 4 translation keys: 806 keys; no channel added: 43

## Changed

- TransformService (setPositionZ, sinkDepth, heightLimits, withHeightInLimits; a sunk object stays sunk while its rotation and scale do not change), TransformValidator (a change of Z makes the analysis outdated), AnalysisService (depth sent to the analysis), ModelAnalyzer and MeshAnalyzer (the printed part analyzed), ProjectService (height brought inside the limits at the opening), PlateLayout (height above the plate), ObjectRenderer and RendererManager (clipping at Z = 0, line of the cut), ViewportConstants, TransformSection, SlicerExportManager (cutSunkObjects, EXP_018), ExportReportBuilder, SlicerExport types, SlicerExportService, ExportDialog
- DECISIONS.md (ADR-045; note in ADR-031), ARCHITECTURE_DECISION_MATRIX.md 2.17.0 (ADM-041), DATA_SCHEMA.md 3.25.0 (WYPROJ 3.0.0 unchanged), GUI_SPEC.md 2.9.0, SLICER_EXPORT_SPEC.md 2.4.0, ERROR_CODES_SPEC.md 2.16.0, UNDO_REDO_SPEC.md 2.8.2, API_SPEC.md 2.7.0 (cutDepth of the report), DOMAINS_DEPENDENCY_MATRIX.md 2.9.0, TEST_PLAN.md 2.9.0, PHASES_IMPLEMENTATION_PLAN.md 2.13.0, ROADMAP.md 2.3.4, DIRECTORY_PURPOSES.md 2.10.0, FILE_STRUCTURE.md 2.9.0
- PASSATION.md: decision 148, lots 138 and 139; docs/lots/LOT139.md
- KNOWN ISSUES: KI-021 resolved (removed); KI-032 moves to Phase 16 at the closure of Phase 15 (lot 140, Q20 A)

## Tests

- tests/unit/scene/MeshCut.test.ts (5 tests, new), tests/unit/slicer_export/SinkExport.test.ts (5 tests, new); TransformService.test.ts (+6), ModelAnalyzer.test.ts (+2), ObjectRenderer.test.ts (+1): 927 tests
- tests/e2e/sink.spec.ts (3 tests, new); hebrew-units.spec.ts (the line "Sunk by 6 mm" in Hebrew): 103 e2e

## Validation Result

- Linux (2026-12-04): see LOT139.md
- Windows 11 (2026-12-04): 806 keys, 43 channels, typecheck and lint without error, 926 + 1 skipped tests, 103 e2e (Noam); lot 139 on GitHub (a3f1c1c; decision 149)

---

# VERSION 0.1.140

Release Type:
Closure (Phase 15, subject 5: sunk objects; last subject of Phase 15)

Status:
Completed

Date:
2026-12-04

## Changed

- TEST_PLAN.md 2.9.1, PHASES_IMPLEMENTATION_PLAN.md 2.13.1: 2 closure checks of 2 short steps, with Cura and OrcaSlicer only (decision 148): a cube sunk by 6 mm, exported to Cura, then to OrcaSlicer; only the part above the plate arrives (14 mm high)
- A test file for Noam ("Cube 20 mm.stl", given with the lot, not in the repository)
- PASSATION.md: decision 149, lot 140
- 0.1.139 Completed; docs/lots/LOT140.md

## Validation Result

- No code changed: the results of lot 139 stay (806 keys, 43 channels, 926 + 1 tests, 103 e2e); subject 5 and Phase 15 become Completed, and KI-032 moves to Phase 16, with the results of the 2 checks of Noam (Q20 A)
- Results (Noam, 2026-12-07, decision 150): check 1 (Cura) passed; check 2 (OrcaSlicer) failed for a reason outside the cut: OrcaSlicer 2.5.2 shows "The 3MF file was generated by BambuStudio, loading geometry data only." (KI-035); the cut is right (the cube is 14 mm high in the file); Noam closes the subject anyway

---

# VERSION 0.1.141

Release Type:
Closure (Phase 15, Advanced Features)

Status:
Completed

Date:
2026-12-07

## Changed

- Subject 5 of Phase 15 (sunk objects, ADR-045): Completed; Phase 15: Completed (subjects 1 to 5, lots 122 to 141); TEST_PLAN.md 2.9.2 (results), PHASES_IMPLEMENTATION_PLAN.md 2.14.0, ROADMAP.md 2.3.5
- KNOWN ISSUES: KI-032 moves to Phase 16 (Q20 A of lot 138); KI-035 added (OrcaSlicer loads the 3MF exported for it as geometry only, check 2 of lot 140), to resolve in lot 142
- PASSATION.md: decision 150, lot 141
- 0.1.140 Completed; docs/lots/LOT141.md

## Validation Result

- No code changed: the results of lot 139 stay (806 keys, 43 channels, 926 + 1 tests, 103 e2e)

---

# VERSION 0.1.142

Release Type:
Fix (slicer export: OrcaSlicer)

Status:
Completed

Date:
2026-12-07

## Fixed

- The 3MF exported for OrcaSlicer carries the metadata "OrcaSlicer" with the version of OrcaSlicer of the mapping file ("2.5.2"), as OrcaSlicer writes in its own files since 2.3.2. Without it, OrcaSlicer 2.5.2 loaded the file as a file of Bambu Studio, geometry only (check 2 of lot 140; KI-035 resolved, removed). Bambu Studio unchanged

## Changed

- src/slicer_export/BambuFamilyExporter.ts (orcaSlicerVersion, the metadata "OrcaSlicer")
- SLICER_EXPORT_SPEC.md 2.4.1 (Export Files, Bambu Family), DIRECTORY_PURPOSES.md 2.10.1
- PASSATION.md: lot 142; docs/lots/LOT142.md

## Tests

- SlicerExport.test.ts (the mark in the 3MF of OrcaSlicer, none for Bambu Studio, +1 test): 928 tests
- export.spec.ts (the mark in the 3MF exported to OrcaSlicer): 103 e2e

## Validation Result

- Linux (2026-12-07): see LOT142.md
- Noam (2026-12-07, decision 151): 806 keys, 43 channels, typecheck and lint 0 errors, 927 + 1 skipped, 103 e2e; manual check in OrcaSlicer 2.5.2 x64 passed (no more "generated by BambuStudio" message)

---

# VERSION 0.1.143

Release Type:
Closure (KI-035, Phase 15)

Status:
Completed

Date:
2026-12-07

## Changed

- KI-035 confirmed resolved by the check of Noam in OrcaSlicer 2.5.2 x64 (lot 142); TEST_PLAN.md 2.9.3 (result), PHASES_IMPLEMENTATION_PLAN.md 2.14.1 (open issues of Phase 15)
- PASSATION.md: decision 151 (with a question kept for the start of Phase 16: the mapping files of the slicers in slicyweb-profiles), lot 143
- 0.1.142 Completed; docs/lots/LOT143.md

## Validation Result

- No code changed: the results of lot 142 stay (806 keys, 43 channels, 927 + 1 tests, 103 e2e)

---

# VERSION 0.1.145

Release Type:
Documentation (Phase 16, Production Release)

Status:
Completed

Date:
2026-12-07

## Added

- DECISIONS.md: ADR-046 (Production Release, version 1.0 for Windows; answers of Noam to lot 144, Q1 to Q34 all A except Q9 B: two public keys, decision 152)
- ARCHITECTURE_DECISION_MATRIX.md 2.18.0 (ADM-042)

## Changed

- PHASES_IMPLEMENTATION_PLAN.md 2.15.0: Phase 16 In Progress, decisions, the 6 subjects, objectives and validation
- ROADMAP.md 2.4.0 (Phase 14, Production Release): the 6 subjects, Release Candidate 1.0.0-rc.1, Stable 1.0.0
- KNOWN ISSUES: KI-015, KI-023, KI-025, KI-026, KI-027, KI-028 and KI-032 planned in the subjects of Phase 16 (KI-027 and KI-028 no longer block 1.0, Q6 A); KI-036 added (two new alerts of npm audit of 2026-12-07, fixed in subject 1)
- PASSATION.md: decision 152, lots 144 and 145
- docs/lots/LOT145.md (lot 144, questions only: docs/lots/LOT144.md and LOT144-QUESTIONS.md, no entry)

## Tests

- No code changed: tests unchanged (927 + 1 skipped, 103 e2e)

## Validation Result

- Linux (2026-12-07): see LOT145.md
- Noam (2026-12-08, lot 145 v2, main b939367): 806 keys, 43 channels, typecheck and lint 0 errors, 927 + 1 skipped, 103 e2e

---

# VERSION 0.1.146

Release Type:
Dependencies (Phase 16, subject 1)

Status:
Completed

Date:
2026-12-08

## Changed

- zod 3.25.76 -> 4.6.7 (~4.6.7 in package.json, installed by Noam; ADR-046 Q4 A): every schema of the application moves to Zod 4, behavior unchanged; npm audit no longer reports zod (GHSA-mrhx-c7xc-m3w5, KI-026 resolved, removed)
- Code adapted to the calls that Zod 4 removed or changed: z.record() with the type of its keys (IPC envelopes of ExportIPC, FilamentIPC, ImportIPC, MaterialIPC, PresetIPC, PrinterIPC, ProfileFileIPC, ProjectIPC, SettingsIPC, StorageIPC; ProfileRepositorySchema; ProfileFileService, ProjectService, SlicerExportService); generic filaments of a slicer by family with z.partialRecord (SlicerMappingSchema: a family missing has none, as before); default of printer:refreshProfiles given whole ({ force: false }, PrinterIPC); z.ZodType with two type parameters (ProfileRepositorySchema, ProfileRepositorySync); path of an issue as PropertyKey (ProfileFile)
- Texts of the Zod messages (logs, reasons of refused files, technical detail of a refused profile in Import Profiles, in English): new wording of Zod 4; codes and translated texts unchanged
- DECISIONS.md: ADR-025 amended (Zod major version 4); ARCHITECTURE_DECISION_MATRIX.md 2.18.1 (ADM-022); TECH_STACK.md 2.1.2 (Zod); PHASES_IMPLEMENTATION_PLAN.md 2.15.1 (lot 146)
- PASSATION.md: decision 153, lot 146; docs/lots/LOT146.md
- 0.1.145 Completed

## Tests

- No test changed: 928 tests (927 + 1 skipped on Windows), 103 e2e, all passed with Zod 4

## Validation Result

- Linux (2026-12-08): see LOT146.md
- Noam (2026-12-08, main 2d1af6c, zod 4.6.7 installed): 806 keys, 43 channels, typecheck and lint 0 errors, 927 + 1 skipped, 103 e2e; npm audit: 14 vulnerabilities (13 moderate, 1 critical), none for zod; the new English wording of the Zod messages is kept (decision 154)

---

# VERSION 0.1.147

Release Type:
Dependencies (Phase 16, subject 1)

Status:
Completed

Date:
2026-12-08

## Changed

- fast-xml-parser 5.11.2 -> 5.12.1 (^5.12.1, reading of the 3MF files; ADR-046 Q5 A): fixes GHSA-474x-hrwr-fgx4 and GHSA-7cfw-w2rf-f3jc; code unchanged
- npm audit fix without --force (ADR-046 Q6 A): development tools updated inside their ranges (eslint 10.16.0, typescript-eslint 8.75.0, shadcn 4.24.1, cross-spawn 7.1.2, minimatch 11.0.12); npm audit: 0 vulnerabilities
- Electron 44.9.3 -> 45.6.1 (^45.6.1; Node.js 24.23, Chromium 156, support until 2027-04-27; ADR-046 Q7 A): breaking changes of Electron 45 checked, none touches SlicyWeb; code unchanged
- KNOWN ISSUES: KI-027 (deepmerge), KI-028 (minimatch) and KI-036 (fast-xml-parser, cross-spawn) resolved, removed
- DECISIONS.md: ADR-025 amended (Electron 45); ARCHITECTURE_DECISION_MATRIX.md 2.18.2 (ADM-022); TECH_STACK.md 2.1.3 (Electron); PHASES_IMPLEMENTATION_PLAN.md 2.15.2 (lot 147)
- PASSATION.md: decision 154, lot 147; docs/lots/LOT147.md
- 0.1.146 Completed

## Tests

- No test changed: 928 tests (927 + 1 skipped on Windows), 103 e2e, all passed with Electron 45.6.1 and fast-xml-parser 5.12.1

## Validation Result

- Linux (2026-12-08): see LOT147.md
- Noam (2026-12-09, main e69348b, identical to the lot): Electron installed by npm in version 45.6.2 (^45.6.2 in package.json; the documentation of the lot said 45.6.1), 806 keys, 43 channels, typecheck and lint 0 errors, 927 + 1 skipped, 103 e2e, npm audit: found 0 vulnerabilities (decision 155); subject 1 of Phase 16 closed without manual check

---

# VERSION 0.1.148

Release Type:
Feature (Phase 16, subject 2: downloaded data)

Status:
Completed

Date:
2026-12-09

## Added

- Signature of the profile repository (ADR-046 Q8 A, Q9 A since decision 156: one key, Q10 A; KI-025): src/repositories/ProfileSignature.ts checks index.json.sig (Ed25519, Web Crypto, no Electron) against the key of src/constants/ProfileSigningKey.ts; every list (printers, materials, filaments, mapping files) reads index.json.sig on main before its index; missing, not valid, or no key in the application: SYNC_004, the list in use is kept
- npm run profiles:keygen (scripts/build/profiles-keygen.mjs): one Ed25519 pair, the private key encrypted with a password of 12 characters at least (scrypt, AES-256-GCM) in <user folder>/slicyweb-keys/slicyweb-profiles.key, the public key written in ProfileSigningKey.ts; npm run profiles:sign (scripts/build/profiles-sign.mjs): signs data/printers/, data/materials/, data/filaments/ and data/templates/index.json, only with the key of the application; both commands prepare <user folder>/slicyweb-publish/slicyweb-profiles (the .sig files and the lists that differ from main) and name the release to create; scripts/build/profile-signing.mjs (shared)
- Mapping files of the slicers downloaded (ADR-046 Q11 A, question of Noam, decision 151): src/repositories/TemplateRepositorySync.ts (folder templates/ of slicyweb-profiles, type template-index), cache cache/templates/ (PrinterProfileCache with the folders of the files), checked by Printer > Refresh Profiles and at the start (PrinterIPC, PrinterSelectionService: templates); data/templates/index.json (tag v1.2.0); npm run profiles:index -- vX.Y.Z templates
- "format": 1 in the three mapping files (MAPPING_FORMAT, SlicerMappingSchema); MappingEnvelopeSchema, DownloadedMappingSchema
- docs/03-development/DEVELOPER_MANUAL.md 1.0.0 (new): Profile Signing Key (one key, backup copy of the key file in the cloud or the password manager, password kept apart, lost key)
- tests/helpers/profileSigning.ts; tests ProfileSignature.test.ts, TemplateRepositorySync.test.ts

## Changed

- ProfileRepositorySync: index.json.sig checked, check of a file given by its list (accepts), folder templates/
- ProfileRepositorySchema: TemplateIndexSchema, IndexSignatureSchema, "template-index"
- SlicerExportManager: the folders of the mapping files given at each export, the downloaded file first, data/templates/ otherwise (ExportIPC, main.ts)
- package.json: scripts profiles:keygen and profiles:sign (package.json in the zip; no dependency changed)
- DATA_SCHEMA.md 3.26.0 (Profile Repository Index Signature Schema, Profile Signing Key File, template-index, format of the Slicer Mapping Schema, cache/templates/), SECURITY_SPEC.md 2.5.0 (Profile Repository Signature, Mapping File Download), SLICER_EXPORT_SPEC.md 2.5.0 (Downloaded Mapping Files), API_SPEC.md 2.8.0 (printer:refresh: templates), ERROR_CODES_SPEC.md 2.17.0 (SYNC_004), DECISIONS.md (ADR-046 amended twice: lot 148, then decision 156, one key), ARCHITECTURE_DECISION_MATRIX.md 2.18.3 (ADM-042), PHASES_IMPLEMENTATION_PLAN.md 2.15.3, TECH_STACK.md 2.1.4 (Electron 45.6.2), TEST_PLAN.md 2.10.0, FILE_STRUCTURE.md 2.10.0, DIRECTORY_PURPOSES.md 2.10.2
- KNOWN ISSUES: KI-025 resolved (signature of index.json), removed
- PASSATION.md: decisions 155 and 156, lot 148, Downloaded Data; docs/lots/LOT148.md
- Decision 156 (Noam, 2026-12-09, before applying lot 148 v1): Q9 B → A, one signing key, no backup key and no USB key; lot 148 delivered again as v2
- 0.1.147 Completed

## Tests

- 15 new tests (943 here, 942 + 1 skipped on Windows); the tests of the download sign their fake repository with keys made for the tests; e2e unchanged (103)

## Validation Result

- Linux (2026-12-09): see LOT148.md
- Noam (2026-12-10, main d80f3eb: the files of lot 148 v2, his public key in src/constants/ProfileSigningKey.ts and the four index.json.sig): 806 keys, 43 channels, typecheck and lint 0 errors, 942 + 1 skipped, 103 e2e; the key made and its copy kept outside the project; slicyweb-profiles: the signatures and templates/ published, release v1.2.0 (decision 157). Closure check passed: after Printer > Refresh Profiles, cache/templates/ of the user data folder holds index.json (tag v1.2.0) and the 3 mapping files, with the SHA-256 of the published index, so the signatures were accepted. The line under the printer selector stays at the tag of the printers (v1.0.1): expected, the text of the check of LOT148.md ("Profiles updated (v1.2.0)") was wrong, the message names the tag of the printers. Checked by Claude too: the four signatures of main of slicyweb-profiles are valid with the key of main of SlicyWeb; subject 2 of Phase 16 closed

---

# VERSION 0.1.149

Release Type:
Documentation (Phase 16, closure of subject 2)

Status:
Completed

Date:
2026-12-10

## Changed

- 0.1.148 Completed with the results of Noam (decision 157); subject 2 of Phase 16 (downloaded data) Completed
- PHASES_IMPLEMENTATION_PLAN.md 2.15.4 (subject 2 Completed, lot 149), TEST_PLAN.md 2.10.1 (result of the closure check, text of the message corrected)
- PASSATION.md: decision 157, lot 149, phase 16; docs/lots/LOT149.md

## Tests

- No code changed: the results of lot 148 v2 stay (806 keys, 43 channels, 942 + 1, 103 e2e)

## Validation Result

- Nothing to run: documents only

---

# VERSION 0.1.151

Release Type:
Feature (Phase 16, subject 3: accuracy of the time, KI-032)

Status:
Completed

Date:
2026-12-10

## Changed

- Estimation measured against Cura (ADR-046 Q14 and Q15 A; answers of Noam to lot 150, Q1 to Q7 all A, decision 158): 3 models exported by SlicyWeb to Cura 5.13.0 (BIQU B1, PLA, Balanced) and sliced by Noam: 24 min 4 g, 76 min 18 g, 349 min 83 g
- src/constants/CostConstants.ts: LINE_WIDTH_FACTOR 1.1 -> 1.0 (the line width of Cura), SPEED_FACTOR 1.5 -> 1.88 (least squares of the relative gaps); no new term (Q4 A: the two numbers reach the target)
- Gaps against Cura: time -41 %, -27 %, -7 % -> -23 %, -4 %, +18 % (mean 25 % -> 15 %); weight +12 %, +4 %, +8 % -> +7 %, 0 %, +1 % (mean 8 % -> 3 %); target of ±20 % reached; the display "≈" stays
- tests/unit/repositories/ProfileSignature.test.ts: the key of the application compared as a string (TypeScript refused the comparison with "" once the key of Noam was written: TS2367 on main d80f3eb)
- DECISIONS.md (ADR-037 and ADR-046 amended), DATA_SCHEMA.md 3.26.1 (Print Estimation Rules), ARCHITECTURE_DECISION_MATRIX.md 2.18.4 (ADM-033), PHASES_IMPLEMENTATION_PLAN.md 2.15.5, TEST_PLAN.md 2.10.2, FILE_STRUCTURE.md 2.10.1, DIRECTORY_PURPOSES.md 2.10.3
- KNOWN ISSUES: KI-032 resolved, removed
- PASSATION.md: decision 158, lots 150 and 151; docs/lots/LOT151.md

## Added

- tests/fixtures/ki032/: the 3 STL models of the measure and the numbers of Cura (cura-5.13.0.json)
- tests/unit/cost_engine/CuraMeasure.test.ts: the mean gap against Cura stays within ±20 % on the time and on the weight (Q6 A)

## Tests

- 4 new tests (947 here, 946 + 1 skipped on Windows); CostEngine.test.ts computed again by hand with the new numbers; e2e unchanged (103)

## Validation Result

- Linux (2026-12-10): see LOT151.md
- No manual check (Q7 A): subject 3 closes with the results of Noam
- Noam (2026-12-10, main 314157d, identical to the lot): 806 keys, 43 channels, typecheck and lint 0 errors, 946 + 1 skipped, 103 e2e (decision 159); subject 3 of Phase 16 closed without manual check (Q7 A)

---

# VERSION 0.1.152

Release Type:
Documentation (Phase 16, closure of subject 3)

Status:
Completed

Date:
2026-12-10

## Changed

- 0.1.151 Completed with the results of Noam (decision 159); subject 3 of Phase 16 (accuracy of the time, KI-032) Completed
- PHASES_IMPLEMENTATION_PLAN.md 2.15.6 (subject 3 Completed, lot 152)
- PASSATION.md: decision 159, lot 152, phase 16; docs/lots/LOT152.md

## Tests

- No code changed: the results of lot 151 stay (806 keys, 43 channels, 946 + 1, 103 e2e)

## Validation Result

- Nothing to run: documents only

---

# VERSION 0.1.154

Release Type:
Feature (Phase 16, subject 4: installation and updates)

Status:
Completed

Date:
2026-12-10

## Added

- electron-builder 26.18 (^26.18.0, development dependency) and npm run dist: vite build, then the Windows installer release/SlicyWeb-Setup-<version>.exe (NSIS assistant, x64, for the current user without administrator rights, choice of the folder, Start menu and Desktop shortcuts, in the language of Windows: French, Hebrew, otherwise English; uninstall keeps the data of the user); electron-builder.json; release/ ignored by git (ADR-046 Q17 to Q25 A, decision 152; Q7 A, decision 160)
- assets/icons/icon.png: icon of SlicyWeb drawn by Claude, 512 x 512 (print layers forming an "S" on a plate)
- .wyproj associated with SlicyWeb: a double-click opens SlicyWeb with the project; one SlicyWeb at a time: a double-click while SlicyWeb is open opens the project in the window open, after "Save the changes?" (Q1 A). src/electron/LaunchFile.ts; app.requestSingleInstanceLock and the receive channel app:openFile in src/electron/main.ts; ProjectService opens the file of the start after the recovery question
- Search for a new version: src/repositories/AppUpdateCheck.ts (latest.json of noam76tr/slicyweb-releases on raw.githubusercontent.com since v5, without Electron), src/schemas/AppUpdateSchema.ts, src/constants/UpdateConstants.ts, src/electron/ipc/AppIPC.ts (app:launchFile, update:check, update:download; 46 channels), src/services/UpdateService.ts, src/state/updateStore.ts, src/gui/update/UpdateBar.tsx; at start at most once in 24 hours when the setting is on, and Help > Check For Updates; Download opens the page of the version in the browser, nothing is installed (Q2 to Q6, Q8 A)
- Setting updates.autoCheck (DATA_SCHEMA.md 3.27.0), check box "Check for new versions of SlicyWeb automatically" in Preferences > General, on by default (Q3 A)
- 12 keys in the three languages (818 keys): help.checkUpdates, preferences.autoCheckUpdates, update.available, update.upToDate, update.notPublished, update.limited, update.serverError (v5), update.unreachable, update.refused, update.checking, update.download, update.close
- v5 (closure checks of Noam, decision 163): the command of the .wyproj files with the program in quotes, "<folder>\SlicyWeb.exe" "%1" (electron-builder 26.18 writes it without quotes: a double-click failed with a space in the folder, "This app can't run on this PC"); assets/installer/installer.nsh (nsis.include), scripts/build/check-installer.mjs (npm run check:installer, run at the end of npm run dist)
- v5 (Q5 B, decision 163): the search reads latest.json of slicyweb-releases on raw.githubusercontent.com instead of the GitHub API (60 requests per hour per address, reached by Noam); a missing file: "No version of SlicyWeb published"; a limit of the server (429, or 403 with 0 left): "GitHub limits the number of searches. Try again in N min."; another HTTP status: "The server of the versions answered with an error (HTTP N). Try again later."; only no answer says to check the Internet connection; none counted for the 24 hours

## Changed

- package.json: version 1.0.0-rc.1 (Q25 A), author (the publisher shown by Windows); script dist; the version of package.json written into the main process at the build (vite.config.mts)
- DECISIONS.md (ADR-046 amended: decision 160 and lot 154), ARCHITECTURE_DECISION_MATRIX.md 2.19.0 (ADM-042), DATA_SCHEMA.md 3.27.0 (Application Update Schema, updates), API_SPEC.md 2.9.0 (AppIPC Channels), SECURITY_SPEC.md 2.6.0 (Application Update Check, Project File Given By Windows), GUI_SPEC.md 2.10.0 (Update Bar, Help Menu, Preferences Window), USER_SETTINGS_SPEC.md 2.7.0 (Update Settings), TECH_STACK.md 2.2.0 (electron-builder), DEVELOPER_MANUAL.md 1.1.0 (Windows Installer), TEST_PLAN.md 2.11.0, PHASES_IMPLEMENTATION_PLAN.md 2.15.7, FILE_STRUCTURE.md 2.11.0, DIRECTORY_PURPOSES.md 2.11.0
- KNOWN ISSUES: KI-037 (installer not signed) and KI-038 (npm audit alerts of the build tools of electron-builder) added
- PASSATION.md: decisions 160 to 163, lots 153 and 154; docs/lots/LOT154.md

## Tests

- 36 new unit tests (983 here; 982 + 1 skipped on Windows): AppUpdateCheck.test.ts, AppIPC.test.ts, UpdateService.test.ts, SettingsStorage.test.ts (updates), Installer.test.ts (v5)
- 7 new end-to-end tests (110): updates.spec.ts (an error and a limit of the server, v5; a real second start, without Playwright, gives its .wyproj to the SlicyWeb open, once, and quits at once; v4); printer.spec.ts expects the block updates in settings.json
- End-to-end tests (v4, decision 162): killApp() in tests/e2e/fixtures.ts kills the main process of SlicyWeb by its id, read inside Electron, and waits for its end; on Windows, Playwright starts Electron through cmd.exe, and app.process().kill() killed only cmd.exe (project.spec.ts, recovery after a forced close)

## Validation Result

- Linux (2026-12-10): see LOT154.md
- Noam (2026-12-10, v1 on Windows): 816 keys, 46 channels, 0 errors, 972 + 1; e2e 107 of 108: the recovery after a forced close failed (decision 161); v2 (lock asked again for 20 s) failed too; the diagnostic of 2026-12-11 found the cause in the test (decision 162), corrected in v4
- Noam (2026-12-11, v4): 816 keys, 46 channels, 0 errors, 972 + 1, 109 e2e; check 1: installation OK, the double-click on a .wyproj failed (command without quotes); check 2: 403 of the limit of the GitHub API shown as a failure; corrected in v5
- Noam (2026-12-12, v5, decision 164): 818 keys, 46 channels, 0 errors, 982 + 1, 110 e2e; npm audit as expected (12 alerts of the build tools, KI-038; --omit=dev: 0); npm run dist: "Installer check passed"
- Closure (decision 164): check 1 passed (installed again over v4; a double-click on a .wyproj opens SlicyWeb with the project; the icon on the file and in the taskbar); check 2 passed (Help > Check For Updates: "No version of SlicyWeb published."); subject 4 of Phase 16 Completed


---

# VERSION 0.1.155

Release Type:
Documentation (Phase 16, closure of subject 4)

Status:
Completed

Date:
2026-12-12

## Changed

- 0.1.154 Completed with the results and the 2 checks of Noam (decision 164); subject 4 of Phase 16 (installation and updates) Completed
- PHASES_IMPLEMENTATION_PLAN.md 2.15.8 (subject 4 Completed, lot 155); TEST_PLAN.md 2.11.1 (results of the 2 closure checks)
- PASSATION.md: decision 164, lot 155, phase 16; docs/lots/LOT155.md

## Tests

- No code changed: the results of lot 154 v5 stay (818 keys, 46 channels, 982 + 1, 110 e2e)

## Validation Result

- Nothing to run: documents only
---

# VERSION 0.1.157

Release Type:
Feature (Phase 16, subject 5: Help menu and user licence)

Status:
Completed

Date:
2026-12-12

## Added

- User licence of the program (decision 165 Q1 to Q3 A): assets/installer/license_en_US.txt, license_fr_FR.txt, license_he_IL.txt (12 articles: what it covers, free use personal or professional, no copy to redistribute, no modification, no decompilation, no sale, open-source components, profiles and results indicative, no affiliation, Internet connection, no warranty, limitation of liability, termination, language: the English text prevails, contact: the page of slicyweb-releases; no e-mail address); written by Claude, read by Noam, a review by a lawyer advised. LICENSE.md (source code) unchanged
- Licence page of the installer in its language, with the check box "I accept the terms of the License Agreement" (Next disabled until it is checked): directories.buildResources assets/installer, MUI_LICENSEPAGE_CHECKBOX in assets/installer/installer.nsh; npm run check:installer also checks the three texts and the check box (Q1, Q2 A)
- Help > Documentation (F1, shown in the menu) and Help > Release Notes: a window with the table of contents on the start side (on the right in Hebrew) and one section shown, links between sections (Q4 to Q8 A); src/gui/help/HelpDocumentDialog.tsx, HelpMarkdownView.tsx, src/gui/hooks/useHelpShortcut.ts, src/utils/HelpMarkdown.ts (small Markdown, no HTML)
- public/help/en, fr, he: manual.md (9 sections: install with "Windows protected your PC", printer and filament, import, analysis and recommendations, export to the 4 slicers, projects and recovery, profiles and preferences, keyboard shortcuts, frequently asked questions) and release-notes.md (SlicyWeb 1.0.0: what it does, known limits), written by Claude (Q7, Q9, Q10 A)
- Help > About: version, copyright, the releases page (always shown, opened in the browser), the versions of Electron, Chromium and Node.js with Copy Information, the user licence, the open-source components and their full texts, LICENSES.chromium.html of the installation folder (Q13, Q14 A); src/gui/help/AboutDialog.tsx
- The open-source components made at each npm run build: scripts/build/third-party-licenses.mjs (production dependencies, the packages they need, Electron; known licences only, a text for each; an unknown licence stops the build) and a plugin of vite.config.mts writing dist/renderer/licenses/third-party.json (Q13 A)
- At the first start of a newer version: "SlicyWeb X is installed." in the Update Bar, with What's New (the release notes) and ×; nothing opens by itself; last-version.json in the user data folder (Q11 A)
- src/services/HelpService.ts, src/state/helpStore.ts, src/constants/HelpConstants.ts; src/electron/ipc/AppIPC.ts: app:info and app:open (48 channels)
- 21 keys in the three languages (839 keys): update.installed, update.whatsNew, help.contents, help.loading, help.loadFailed, about.title, about.description, about.version, about.copyright, about.releases, about.openFailed, about.copyInfo, about.copied, about.copyFailed, about.license, about.components, about.componentsIntro, about.componentsFailed, about.chromium, about.chromiumFailed, about.back

## Changed

- Help menu: Documentation, Release Notes and About enabled (src/gui/menus/MenuBar.tsx); src/gui/App.tsx (F1, the windows, the versions read at start beside the search for a new version); src/gui/update/UpdateBar.tsx and src/state/updateStore.ts (message installed)
- electron-builder.json: buildResources assets/installer (the icon keeps assets/icons/icon.png)
- DECISIONS.md (ADR-046 amended: decision 165 and lot 157), ARCHITECTURE_DECISION_MATRIX.md 2.20.0 (ADM-042), DATA_SCHEMA.md 3.28.0 (Help Files: Help File, Open-Source Components File, Last Version File), API_SPEC.md 2.10.0 (app:info, app:open, 48 channels), SECURITY_SPEC.md 2.7.0 (Help Menu), GUI_SPEC.md 2.11.0 (Help Menu, Help Windows, Update Bar, F1), DEVELOPER_MANUAL.md 1.2.0 (Licence Page, Open-Source Components, release notes of a version), TEST_PLAN.md 2.12.0 (tests and 2 closure checks), PHASES_IMPLEMENTATION_PLAN.md 2.15.9, FILE_STRUCTURE.md 2.12.0, DIRECTORY_PURPOSES.md 2.12.0
- PASSATION.md: decision 165, lots 156 and 157; docs/lots/LOT157.md (the French licence first, for the review of Noam)

## Tests

- 35 new unit tests (1018 here; 1017 + 1 skipped on Windows): HelpMarkdown.test.ts, HelpFiles.test.ts, ThirdPartyLicenses.test.ts, HelpService.test.ts, AppIPC.test.ts (app:info, app:open), Installer.test.ts (licence page)
- 5 new end-to-end tests (115): help.spec.ts

## Validation Result

- Linux (2026-12-12): see LOT157.md
- Noam (2026-12-12, decision 166): 839 keys, 48 channels, 0 errors, 1017 + 1, 115 e2e; npm run dist: "Installer check passed"
- Closure (decision 166): check 1 passed (Windows of Noam in English: the licence page is in English, as Q7 A of lot 153 says; Next stays greyed until the box is checked); check 2 passed (Help > About: the link opens github.com/noam76tr/slicyweb-releases in the browser, a page that does not exist before 1.0); subject 5 of Phase 16 Completed. The detailed review of the licence by Noam comes later: a change goes in a small lot of its own, before the release of 1.0 (kept open in subject 6)


---

# VERSION 0.1.158

Release Type:
Documentation (Phase 16, closure of subject 5)

Status:
Completed

Date:
2026-12-12

## Changed

- 0.1.157 Completed with the results and the 2 checks of Noam (decision 166); subject 5 of Phase 16 (Help menu and user licence) Completed
- PHASES_IMPLEMENTATION_PLAN.md 2.15.10 (subject 5 Completed, lot 158; two points of Noam kept for subject 6: the review of the licence, the tab Issues of slicyweb-releases); TEST_PLAN.md 2.12.1 (results of the 2 closure checks)
- PASSATION.md: decision 166, lot 158, phase 16; docs/lots/LOT158.md

## Tests

- No code changed: the results of lot 157 stay (839 keys, 48 channels, 1017 + 1, 115 e2e)

## Validation Result

- Nothing to run: documents only
---

# VERSION 0.1.160

Release Type:
Feature (Phase 16, subject 6: cleaning, performance and release of 1.0)

Status:
Completed

Date:
2026-12-12

## Added

- Performance tests (decision 167 Q1 to Q3 A): npm run test:perf, playwright.perf.config.mts, tests/perf/ (performance.spec.ts, perfSupport.ts, PerfReporter.ts, sphereStl.ts): each start < 3 s, STL of 50 MB (1M triangles) imported < 2 s, analyzed < 5 s, memory < 2 GB, optimization < 5 s, automatic save < 1 s, recovery < 3 s; STL of 500 MB noted only; a table at the end; not part of npm run test:e2e
- Network test (Q4 A): tests/e2e/network.spec.ts and tests/e2e/support/network-hook.cjs: only raw.githubusercontent.com is contacted during a start, Refresh Profiles and Check For Updates; nothing goes out to the Internet during the test
- .gitignore: test-results-perf/

## Changed

- src/electron/main.ts: the spell checker of the session has no language and the window has spellcheck false: at the first window, Chromium downloaded the dictionaries of its spell checker from a Google server (redirector.gvt1.com), found by the network test; nothing leaves the PC except for GitHub (SECURITY_SPEC.md 2.8.0, Network Access)
- Electron 45.7.0 (^45.7.0 in package.json; Node.js 24.23, Chromium 156), checked again before 1.0 (ADR-046)
- package.json: version 1.0.0-rc.2; script test:perf; lint of playwright.perf.config.mts; tsconfig.json includes it
- tests/e2e/fixtures.ts: MAIN and LINUX_ARGS exported (network test)
- electron-builder.json: the exclusion of data/**/README.me removed (no such file left)
- README.md rewritten for a user, in English (Q7 A): what SlicyWeb does, Windows 10 and 11, download, "Windows protected your PC", issues, licence, not affiliated, one line for the developers
- Documents: DECISIONS.md (ADR-046, 2 amendments of subject 6), ARCHITECTURE_DECISION_MATRIX.md 2.21.0, PERFORMANCE_SPEC.md 1.6.0 (Performance Tests), SECURITY_SPEC.md 2.8.0 (Network Access), TEST_PLAN.md 2.13.0 (network and performance tests, 2 closure checks), DEVELOPER_MANUAL.md 1.3.0 (Before A Version, Create slicyweb-releases, SHA-256), TECH_STACK.md 2.2.1 (Electron 45.7.0), ARCHITECTURE.md 2.0.2, API_START_HERE.md 2.0.1, FILE_STRUCTURE.md 2.13.0, DIRECTORY_PURPOSES.md 2.13.0, PHASES_IMPLEMENTATION_PLAN.md 2.15.11; PASSATION.md: decision 167, lots 159 and 160; docs/lots/LOT160.md

## Removed

- src/renderer/Renderer.ts (KI-015 resolved) and 30 files never used (Q6 A): src/app/Main.ts, Startup.ts; src/config/ApplicationConfig.ts, EnvironmentConfig.ts, FeatureFlags.ts; src/constants/MaterialConstants.ts, PrinterConstants.ts; src/events/EventBus.ts, EventTypes.ts; src/notifications/NotificationFactory.ts, NotificationManager.ts, NotificationService.ts, NotificationValidator.ts; src/object_manager/ObjectManager.ts, ObjectRepository.ts, ObjectValidator.ts; src/repositories/GitHubRepository.ts, PresetRepositorySync.ts; src/scene/SceneFactory.ts, SceneManager.ts, SceneSerializer.ts, SceneValidator.ts; src/state/sceneStore.ts; src/types/Notification.ts, Optimization.ts, Scene.ts; src/utils/FileUtils.ts, JsonUtils.ts, MathUtils.ts, ValidationUtils.ts (2 007 lines; none was in the built application). src/renderer/SelectionRenderer.ts, the 31st file of the list of Q6, was forgotten in lot 160: deleted in lot 161
- The 24 empty placeholder files (README.me, readme.me, readme) and the 19 folders left empty (Q5 A): .github/, assets/images/, assets/logos/, assets/themes/, cache/, data/cache/, logs/, plugins/, releases/, scripts/migration/, scripts/release/, scripts/setup/, tests/integration/; and the placeholders of assets/icons/, data/filaments/, data/materials/, data/presets/, data/printers/
- Known Issue KI-015

## Tests

- 1 new end-to-end test (116): network.spec.ts; 4 performance tests apart (npm run test:perf, 11 measures)
- Unit tests unchanged (1018 here; 1017 + 1 skipped on Windows)

## Validation Result

- Linux (2026-12-12): see LOT160.md
- Noam (2026-12-14, decision 168): 839 keys, 48 channels, 0 errors, 1017 + 1, 116 e2e; npm audit 12 (11 moderate, 1 high, development only, KI-038), npm audit --omit=dev 0; Electron 45.7.0; npm run dist: "Installer check passed"
- npm run test:perf on the PC of Noam (decision 168), every target met: starts 1.65, 0.84 and 0.81 s; import of 50 MB 0.90 s; analysis 2.42 s; memory 754 MB; optimization 2.07 s; automatic save 0.62 s; recovery 0.86 s; import of 500 MB 6.59 s, memory 2 674 MB (noted only)
- Closure (decision 168): check 1 passed (rc.2 installed over rc.1, the bar "SlicyWeb 1.0.0-rc.2 is installed", About shows 1.0.0-rc.2); check 2 passed (uninstalled: shortcuts gone, .wyproj no longer opens SlicyWeb); subject 6 of Phase 16 Completed

---

# VERSION 0.1.161

Release Type:
Maintenance (Phase 16, closure of subject 6)

Status:
Completed

Date:
2026-12-14

## Changed

- 0.1.160 Completed with the results, npm run test:perf and the 2 checks of Noam (decision 168); subject 6 of Phase 16 (cleaning, performance, release of 1.0) Completed; Phase 16 stays In Progress until the release of 1.0.0
- The count of the files never used (decision 167 Q6 A) corrected: the list of Q6 had 31 files besides Renderer.ts (2 071 lines), not 30; lot 160 deleted 30 of them; the documents of lot 160 that named src/renderer/SelectionRenderer.ts as deleted are corrected (CHANGELOG 0.1.160, DECISIONS.md, ARCHITECTURE_DECISION_MATRIX.md 2.21.1, ARCHITECTURE.md 2.0.3, PASSATION.md, docs/lots/LOT159-QUESTIONS.md)
- PERFORMANCE_SPEC.md 1.6.1 (measures of the PC of Noam); TEST_PLAN.md 2.13.1 (results of the 2 closure checks); PHASES_IMPLEMENTATION_PLAN.md 2.15.12 (subject 6 Completed, lot 161)
- PASSATION.md: decision 168, lot 161, phase 16; docs/lots/LOT161.md

## Removed

- src/renderer/SelectionRenderer.ts (64 lines, imported nowhere; in the list of Q6 approved by Noam, forgotten in lot 160)

## Tests

- No test changed: 839 keys, 48 channels, 1017 + 1, 116 e2e expected

## Validation Result

- Linux (2026-12-14): see LOT161.md
- Noam (2026-12-14, decision 169): SelectionRenderer.ts deleted on his PC and on GitHub; typecheck and lint 0 errors, 1017 + 1

---

# VERSION 0.1.162

Release Type:
Release (Phase 16: SlicyWeb 1.0.0)

Status:
Completed

Date:
2026-12-15

## Changed

- package.json: version 1.0.0 (decision 167 Q9 A, decision 169)
- public/help/en, fr and he/release-notes.md: the month of the release under the title of 1.0.0 (December 2026)
- KI-023 stays open but no longer blocks 1.0: Noam publishes 1.0 without the review of a lawyer (decision 169); the user licence is kept as it is, a change comes in a later version
- Documents: DECISIONS.md (ADR-046, amendment of decision 169), PHASES_IMPLEMENTATION_PLAN.md 2.15.13, TEST_PLAN.md 2.14.0 (2 checks of the release), DEVELOPER_MANUAL.md 1.3.1 (package-lock.json, files of slicyweb-releases); PASSATION.md: decision 169, lot 162; docs/lots/LOT162.md
- Outside the repository (lot folder): the files of noam76tr/slicyweb-releases (README.md, licence/ with the 3 texts, .github/ISSUE_TEMPLATE/bug_report.md), the English notes of the release v1.0.0, latest.json

## Tests

- HelpFiles.test.ts: the version of package.json (without its pre-release part) is the newest section of the release notes, in the three languages (1019 here; 1018 + 1 skipped on Windows)

## Validation Result

- Linux (2026-12-15): see LOT162.md
- Noam (2026-12-15, decision 170): 839 keys, 48 channels, 0 errors, 1018 + 1, 116 e2e; npm run dist: "Installer check passed", release\SlicyWeb-Setup-1.0.0.exe; package-lock.json 1.0.0
- Publication (decision 170): noam76tr/slicyweb-releases created (public; Issues enabled; Wiki, Projects and Discussions disabled) with README.md, licence/ and the template Bug report; release v1.0.0 published (Latest, not a pre-release) with the installer and its SHA-256; latest.json written last
- Closure of Phase 16 (decision 170): check 1 passed (installer downloaded from the release, installed, About shows 1.0.0); check 2 passed (Check For Updates: "SlicyWeb 1.0.0 is the latest version."); Phase 16 Completed: SlicyWeb 1.0.0 is published

---

# VERSION 0.1.163

Release Type:
Documentation (closure of Phase 16)

Status:
Completed

Date:
2026-12-15

## Changed

- 0.1.162 Completed with the results, the publication and the 2 checks of Noam (decision 170); Phase 16 (Production Validation and Release) Completed; SlicyWeb 1.0.0 published in noam76tr/slicyweb-releases
- PHASES_IMPLEMENTATION_PLAN.md 2.16.0 (Phase 16 Completed, the last phase of the plan); ROADMAP.md 2.4.1 (Phase 14, Production Release, Completed); TEST_PLAN.md 2.14.1 (results of the 2 checks); DECISIONS.md (ADR-046, closure)
- PASSATION.md: decision 170, lot 163, phase 16; docs/lots/LOT163.md

## Tests

- No code changed: the results of lot 162 stay (839 keys, 48 channels, 1018 + 1, 116 e2e)

## Validation Result

- Nothing to run: documents only
---

# VERSION 0.1.165

Release Type:
Data (Phase 17, subject 1: extruder type of 24 printers)

Status:
Completed

Date:
2026-12-16

## Changed

- data/printers: extruder.type direct_drive for 12 printers, each from a page of its manufacturer that names it (decision 171 Q3 and Q4 A): Bambu Lab P1S, Creality K2 and K2 Pro, Elegoo Neptune 4 and Neptune 4 Max, Raise3D Pro3 and Pro3 Plus, Snapmaker J1 and U1, Sovol SV06 ACE, SV08 MAX and Zero; 12 stay unknown, checked again (Bambu Lab A1, A1 mini, H2C, P1P and X1 Carbon, BIQU B1 and Hurakan, Elegoo Centauri Carbon, Flashforge AD5X, Creator 5, Creator 5 Pro and Guider 3 Ultra); data/printers/SOURCES.md quotes each page; data/printers/index.json tag v1.3.0 (newer than every tag of slicyweb-profiles), published by Noam with npm run profiles:sign
- Documents: DECISIONS.md (ADR-047), PHASES_IMPLEMENTATION_PLAN.md 2.17.0 (Phase 17), ROADMAP.md 2.5.0, TEST_PLAN.md 2.15.0 (closure check of subject 1), DEVELOPER_MANUAL.md 1.3.2 (npm audit: KI-038 waits for electron-builder 27); KNOWN ISSUES: KI-037 and KI-038 (decision 171); PASSATION.md: decision 171, lots 164 and 165, phase 17; docs/lots/LOT165.md

## Tests

- ProfileSync.test.ts and printer.spec.ts: the tag of the profiles of the application is v1.3.0; printer.spec.ts accepts "Profiles updated" with any tag (the first list updated is named: until v1.3.0 is published, the printers of the repository are older than those of the application and the materials are named)

## Validation Result

- Linux (2026-12-16): see LOT165.md
---

# VERSION 0.1.166

Release Type:
Fix (Phase 17: search for updates)

Status:
Completed

Date:
2026-12-16

## Fixed

- AppIPC.ts: only the last search for updates started keeps the page that Download opens; an older search that ends later (the search at start, after a search of the Help menu) is ignored (decision 172). Before, the late search set the page to nothing and Download opened nothing: updates.spec.ts "shows a new version, opens its page, hides the bar" failed now and then at Noam, since latest.json 1.0.0 exists in slicyweb-releases
- Documents: SECURITY_SPEC.md 2.8.1 (Application Update Check), TEST_PLAN.md 2.15.1; PASSATION.md: decision 172, lot 166; docs/lots/LOT166.md

## Tests

- AppIPC.test.ts: a first search answers after a second one: the page of the second one is opened (fails with the AppIPC.ts of lot 165)
- End-to-end: every test starts with a settings.json without the search at start (tests/e2e/fixtures.ts, E2E_PREFERENCES, updates.autoCheck false): no test asks the real GitHub at start; the tests that write their own settings.json add it; updates.spec.ts checks the box from unchecked; network.spec.ts turns the search at start on again (the hook and the proxy keep it off the network)

## Validation Result

- Linux (2026-12-16): see LOT166.md
---

# VERSION 0.1.167

Release Type:
Release (Phase 17: SlicyWeb 1.0.1, new key of the signature of the profiles)

Status:
Completed

Date:
2026-12-16

## Changed

- package.json: version 1.0.1; release notes 1.0.1 in English, French and Hebrew (new key of the profiles, extruder type of 12 printers, the search for updates of lot 166)
- New key of the signature of the profiles (decision 173, ADR-047 amendment): the password of the key of lot 148 was lost; Noam makes a new key (npm run profiles:keygen -- --replace), which writes src/constants/ProfileSigningKey.ts; SlicyWeb 1.0.1 knows only the new public key; every index.json of slicyweb-profiles is signed again, the printers published at v1.3.0, the other lists keep their tags; SlicyWeb 1.0.0 refuses the profiles signed with the new key and keeps its profiles (SYNC_004)
- scripts/build/profiles-keygen.mjs: the backup copy of the key file apart from the password, then "check the password: npm run profiles:sign"
- help.spec.ts: the first section of the release notes is the version of package.json; the section 1.0.0 is checked by choosing it
- Documents: DECISIONS.md (ADR-047 amendment), PHASES_IMPLEMENTATION_PLAN.md 2.17.1, ROADMAP.md 2.5.1, DEVELOPER_MANUAL.md 1.4.0 (password in a password manager, backup copy elsewhere, signature tried at once, order of publication after a lost key), SECURITY_SPEC.md 2.8.2, TEST_PLAN.md 2.15.2 (closure checks of Phase 17); PASSATION.md: decision 173, lot 167; docs/lots/LOT167.md

## Validation Result

- Linux (2026-12-16): see LOT167.md
---

# VERSION 0.1.168

Release Type:
Documentation (closure of Phase 17)

Status:
Completed

Date:
2026-12-17

## Changed

- Phase 17 Completed (decision 174): SlicyWeb 1.0.1 published in slicyweb-releases (release v1.0.1, latest.json 1.0.1), the profiles signed with the new key published in slicyweb-profiles (printers v1.3.0); both closure checks passed on the PC of Noam (the update bar of 1.0.0 announces 1.0.1; in 1.0.1, "Profiles updated (v1.3.0)" and no EXTRUDER_UNKNOWN for the Sovol SV06 ACE)
- data/filaments/index.json.sig: the signature made with the new key, as published in slicyweb-profiles (not sent to the code repository in lot 167)
- Documents: PHASES_IMPLEMENTATION_PLAN.md 2.18.0, ROADMAP.md 2.5.2, TEST_PLAN.md 2.15.3 (results of the checks); PASSATION.md: decision 174, lot 168; docs/lots/LOT168.md

## Validation Result

- Nothing to run: documents and one signature file
---

# VERSION 0.1.171

Release Type:
Feature (Phase 18, Online Version, subject 1: foundations)

Status:
Completed (2026-12-20, decision 178: lot 171 v2 validated by Noam; subject 1 of Phase 18 Completed, no manual check)

Date:
2026-12-19

## Added

- The site of the online version (ADR-048, decisions 175 and 176): npm run build:web builds dist/web/ (static files, relative paths, any static host), npm run dev:web and npm run preview:web serve it; the window of SlicyWeb is the same as in Windows
- src/web/: start of the site (main.ts): browser check (a computer, Chrome and Edge 137, Firefox 129, Safari 17: secure context, WebGL 2, IndexedDB, Web Locks, structuredClone, Web Workers, Ed25519), one SlicyWeb per browser (SingleTab.ts, Use here), pages before the window in the language of the browser (StartupPage.ts: computer, browser not supported with the link to the Windows version, other tab, failure), data and handlers (WebMain.ts), window.slicyWeb of the site (WebBridge.ts, same allow list), answers proper to the site (WebAppIPC.ts: no search for a new version; WebProjectIPC.ts: no recent project and no recovery until subject 2)
- src/web/platform/: node:fs, node:path, node:crypto and electron of the build of the site: a file system in memory, /app read-only (data/ from app-data.json), /userData kept in IndexedDB (settings, printers, filaments and presets of the user, caches of the profiles); the storage asked once to be kept (storage.persist)
- scripts/build/web-app-data.mjs: app-data.json, the files of data/ that the installer ships, in one file (the site has about 30 files)
- 10 keys web.* in public/locales/ (en, fr, he): 849 keys
- Refresh Profiles in the site: the profiles of slicyweb-profiles read by the page, signatures checked by the browser (Ed25519), kept in the browser
- Icon of SlicyWeb in the tab of the browser (assets/icons/icon.png)
- Version 2 (lot 171 v2, decision 177): src/utils/ZodConfig.ts, Zod without generated code in the page (z.config({ jitless: true })), imported first by the window and the site: the Content Security Policy no longer reports a refused eval()

## Changed

- src/electron/SharedHandlers.ts: the handlers shared by Windows and the site (import, printers, materials, filaments, presets, settings, storage), moved from src/electron/main.ts without change; main.ts keeps the projects, the export, the profile files and the application
- vite.config.mts: the mode "web" (entry src/web/main.ts, aliases of the platform layer, a build stopped by any other module of Node.js or Electron, app-data.json, Content Security Policy of the site: connect-src adds https://raw.githubusercontent.com/noam76tr/slicyweb-profiles/); the Windows build does not change
- PrinterProfileStorage.ts, PrinterProfileCache.ts: no Buffer (TextEncoder, Uint8Array), the same results
- scripts/build/check-ipc-channels.mjs: also reads the handlers of src/web/
- package.json: scripts dev:web, build:web, preview:web, test:e2e:web; lint includes playwright.web.config.mts
- Version 2 (decision 177): Refresh Profiles read every profile file of the 4 lists (106 requests, about 30 s in the browser of Noam) before comparing the index with the application and the cache; ProfileRepositorySync now asks the caller after the signed index (filesNeeded): ProfileSyncService reads the files only when the tag is newer than the application and the index differs from the cache, otherwise only index.json and index.json.sig (8 requests for the 4 lists); the files are read 6 at a time (Windows and the site), in the order of the index, all or nothing as before; a check of the tag of the application needs no cache (not counted as a lost cache at the next start). Documents: SECURITY_SPEC.md 2.9.1, TEST_PLAN.md 2.16.1, FILE_STRUCTURE.md 2.14.1, DIRECTORY_PURPOSES.md 2.14.1; docs/lots/LOT171-v2.md
- Documents: DECISIONS.md (ADR-048), ARCHITECTURE_DECISION_MATRIX.md 2.22.0 (ADM-043), PHASES_IMPLEMENTATION_PLAN.md 2.19.0 (Phase 18), ROADMAP.md 2.6.0, SECURITY_SPEC.md 2.9.0 (Online Version Security), API_SPEC.md 2.11.0 (Online Version Bridge), TECH_STACK.md 2.3.0 (Online Version Build), TEST_PLAN.md 2.16.0 (Online Version Tests), FILE_STRUCTURE.md 2.14.0, DIRECTORY_PURPOSES.md 2.14.0, DEVELOPER_MANUAL.md 1.5.0 (Online Version; electron-builder 27 checked at the start of each phase); PASSATION.md: decisions 175 and 176, lots 169 to 171, KI-038 rule in section 1; docs/lots/LOT171.md

## Tests

- tests/unit/web/: PlatformLayer.test.ts (10), WebMain.test.ts (7), WebStartup.test.ts (8)
- tests/e2e-web/site.spec.ts (6), npm run test:e2e:web, playwright.web.config.mts: Chromium
- Version 2: PrinterRepositorySync.test.ts (3: files not needed, 6 at a time in order, no file after a failure), ProfileSync.test.ts (2: files only for a new index, tag of the application without cache); site.spec.ts: no refusal of the Content Security Policy, 16 requests at most when up to date, waits of 90 s and 150 s for a slow PC

## Validation Result

- Linux (2026-12-19): see LOT171.md
- Noam (2026-12-20, decision 178): lot 171 v2: 849 keys, 48 channels, 0 errors, 1049 + 1 skipped, 116 e2e, 6 e2e of the site; subject 1 has no manual check
---

# VERSION 0.1.172

Release Type:
Feature (Phase 18, Online Version, subject 2: files)

Status:
Completed (2026-12-20, decisions 179 and 180: lot 172 v2 validated by Noam, 1068 + 1 skipped; both checks passed; subject 2 of Phase 18 Completed)

Date:
2026-12-20

## Added

- src/web/WebFiles.ts (decision 175 Q12 to Q17, Q23 A; decision 178): the files of the computer in the site. Chrome and Edge: the Open and Save windows of the browser (File System Access), Save writes the same file again (permission asked once); Firefox and Safari: the file dialog of the browser to open, a download with the same name to save. Export: 1 to 3 downloads in every browser. Profile files like the projects. Files dropped on the window read by the page. A file written that cannot be sent: PROJ_004, EXP_006 or PRF_005
- Recent projects in Chrome and Edge only: the file of each one kept by the browser (IndexedDB, store "handles", database version 2), permission asked again when it is opened; no Recent Projects in Firefox and Safari
- The copy of the automatic save kept in the browser (/userData/recovery) and offered at the next start (Q17 A); "Use here" in another tab writes it first, then the first tab reloads without question
- src/utils/Base64.ts: base64 of meshData without Node.js Buffer, the same text (a project saved on the site opens in Windows, and the reverse); src/utils/Platform.ts (isWeb, canReopenFiles)
- src/web/platform/node-os.ts; node:fs promises and the files of /files/ in the platform layer
- Key export.downloaded (en, fr, he): 850 keys

## Changed

- src/web/WebMain.ts registers ProjectIPC, ExportIPC and ProfileFileIPC of Windows with the windows of WebFiles (registerWebHandlers); every channel of the allow list has its handler in the site
- src/web/WebBridge.ts: the files read before a channel and sent after it; getPathForFile gives the path of a file dropped
- The window in the site: no Recent Projects in Firefox and Safari, no path on a recent project, no Ctrl+N (Q23 A), no File > Exit (decided alone: a page cannot close its tab); the export report says the files were downloaded, without folder and "Show in folder" (Q14 A); closing a modified tab: only the question of the browser (Q16 A)
- MeshDataCodec.ts uses Base64.ts; ProfileFileIPC.ts measures the file with TextEncoder (no Buffer); the results do not change in Windows
- vite.config.mts (mode "web"): aliases of fs, path and os without "node:"; Zod and ZodConfig.ts in one file of the site, run first (a check made while the site loads tried eval() again, refused by the Content Security Policy)
- Documents: DECISIONS.md (ADR-048 amendment), ARCHITECTURE_DECISION_MATRIX.md 2.23.0 (ADM-043), PHASES_IMPLEMENTATION_PLAN.md 2.20.0, API_SPEC.md 2.12.0 (Online Version Bridge), SECURITY_SPEC.md 2.10.0, GUI_SPEC.md 2.12.0 (File Menu), IMPORT_EXPORT_SPEC.md 3.11.0, TEST_PLAN.md 2.17.0 (2 checks of the subject), FILE_STRUCTURE.md 2.15.0, DIRECTORY_PURPOSES.md 2.15.0

## Removed

- src/web/WebProjectIPC.ts (the answers of subject 1 to project:recent and project:recovery), replaced by ProjectIPC, as announced in lot 171

## Tests

- tests/unit/web/WebFiles.test.ts (13); WebMain.test.ts (+3: project saved and opened, copy of the automatic save kept, export and profile file); PlatformLayer.test.ts (+3: promises, files of /files/, Base64 against Buffer)
- tests/e2e-web/files.spec.ts (4): without and with File System Access, export downloaded, copy of the automatic save and question of the browser
- Version 2 (lot 172 v2, decision 179): WebMain.test.ts put the data of the test data at `${process.cwd()}/data`, refused by the file system of the page under Windows ("C:\..." is not a path starting with "/"); now at the path the test data compute with node:path of the page (/C:/.../data under Windows). Only the test changes

## Validation Result

- Linux (2026-12-20): 850 keys, 48 channels, typecheck and lint 0 errors, 1069 unit tests (1068 + 1 skipped at Noam), 116 e2e, 10 e2e of the site
- Noam (2026-12-20, decision 179, main e6d4e59): 850 keys, 48 channels, 0 errors, 116 e2e, 10 e2e of the site; npm test 10 failures in WebMain.test.ts under Windows (1058 + 1 skipped), corrected by version 2; check 1 (Edge, then Windows) passed; check 2 done in Chrome (no Firefox on the PC) passed
---

# VERSION 0.1.173

Release Type:
Documentation (Phase 18, closure of subject 2)

Status:
Completed

Date:
2026-12-20

## Changed

- 0.1.171 and 0.1.172 Completed with the results of Noam (decisions 178 to 180); subjects 1 and 2 of Phase 18 Completed
- PHASES_IMPLEMENTATION_PLAN.md 2.20.1 (subject 2 Completed, lots 172 v2 and 173)
- No code

## Validation Result

- Noam (2026-12-20, main bb9e967): lot 172 v2, npm test 1068 + 1 skipped, 0 failures; checks 1 and 2 passed (decision 179)
---

# VERSION 0.1.174

Release Type:
Feature (Phase 18, Online Version, subject 3: what is proper to the site)

Status:
Completed (2026-12-20, decision 182: licence version 2 read by Noam, unchanged; results and the check passed; subject 3 of Phase 18 Completed)

Date:
2026-12-20

## Added

- User licence of the site (decision 175 Q28 A; decision 181): at the first visit, and again when the text version grows, the licence in the language of the browser before the window of SlicyWeb, with I accept and I refuse; I refuse shows that SlicyWeb cannot be used without it, with Read the licence again (src/web/LicenseGate.ts, pages "license" and "licenseRefused" of StartupPage.ts); the answer in /userData/web-license.json
- src/utils/LicenseText.ts: the licence of the three languages for Help > About and the site, LICENSE_TEXT_VERSION = 2
- src/web/ReloadNotice.ts (Q20 A): a part of the site that cannot be loaded (a new version online) shows "A new version of SlicyWeb is online. Reload the page." with Reload
- src/gui/dialogs/DownloadNoticeDialog.tsx (Q11 A): in Firefox and Safari, after the first save of a visit, "In this browser, Save downloads the project to your Downloads folder." with Don't show again (localStorage key slicyweb.downloadNotice)
- Manual: sections "SlicyWeb online" and "Privacy" in English, French and Hebrew (Q8 A; the host is named at subject 4, decision 176); 11 sections
- 15 keys (about.versionOnline, about.browser, project.downloadNotice.*, web.license.*, web.licenseRefused.*, web.reload.*): 865 keys

## Changed

- assets/installer/license_*.txt: text version 2, one licence for Windows and the site, articles 1, 2, 3, 4, 7 and 10 amended (Q27 A); the installer of Windows shows the new text
- Help > About in the site (Q29 A): "version X (online)", the browser and its version (src/utils/Platform.ts, browserVersion), the link "Download SlicyWeb for Windows", no Electron, Chromium and Node.js, no line LICENSES.chromium.html; Copy Information names the browser
- The open-source components of the site have no Electron (scripts/build/third-party-licenses.mjs, collectThirdPartyLicenses with the tools shipped; vite.config.mts)
- No search for a new version in the site (Q20 A): no Help > Check For Updates (MenuBar.tsx), no automatic search in Preferences
- Documents: DECISIONS.md (ADR-048 amendment), ARCHITECTURE_DECISION_MATRIX.md 2.23.1, PHASES_IMPLEMENTATION_PLAN.md 2.21.0, API_SPEC.md 2.12.1, DATA_SCHEMA.md 3.29.0 (Online Version Files, 11 sections), SECURITY_SPEC.md 2.11.0, GUI_SPEC.md 2.13.0 (Licence Page Of The Site, About, Help menu, notice), TEST_PLAN.md 2.18.0 (1 check of the subject), FILE_STRUCTURE.md 2.16.0, DIRECTORY_PURPOSES.md 2.16.0

## Tests

- tests/unit/web/WebSite.test.ts (5): licence of the site, browser of About, part of the site missing; HelpFiles.test.ts (11 sections, +1 licence version); HelpService.test.ts (+1 Copy Information of the site); ThirdPartyLicenses.test.ts (+1 list of the site without Electron)
- tests/e2e-web/site.spec.ts (+3): the licence at the first visit only, About and no search for new versions, Reload the page; files.spec.ts: the notice of the first save; tests/e2e-web/siteFixtures.ts accepts the licence for every test of the site; tests/e2e/help.spec.ts: the manual has 11 sections. A test of files.spec.ts compared the size of the project saved twice while the analysis could end between the two saves: now "at least as big"

## Validation Result

- Linux (2026-12-20): 865 keys, 48 channels, typecheck and lint 0 errors, 1077 unit tests, 116 e2e, 13 e2e of the site
- Noam (2026-12-20, decision 182, main 35eb1dd): 865 keys, 48 channels, 0 errors, 1076 + 1 skipped, 116 e2e, 13 e2e of the site; licence version 2 read, no change; check 1 (Edge: licence page, I accept, About "version 1.0.1 (online)", the browser, the link to the Windows version) passed
---

# VERSION 0.1.176

Release Type:
Documentation (Phase 18, closure of subject 3)

Status:
Completed

Date:
2026-12-20

## Changed

- 0.1.174 Completed with the results of Noam (decision 182); subject 3 of Phase 18 Completed
- Answers of Noam to the questions of subject 4 (lot 175, docs/lots/LOT175-QUESTIONS.md, Q34 to Q41): all A except Q35 B, the free address of Cloudflare Pages for now (decision 183)
- PHASES_IMPLEMENTATION_PLAN.md 2.21.1, TEST_PLAN.md 2.18.1 (result of the check of subject 3)
- No code

## Validation Result

- Noam (2026-12-20, main 35eb1dd): lot 174, see 0.1.174
---

# VERSION 0.1.177

Release Type:
Feature and release (Phase 18, Online Version, subject 4: publication; SlicyWeb 1.1.0)

Status:
Completed (2026-12-21, decision 184: lot 177 with v2 and v3 validated by Noam, SlicyWeb 1.1.0 published, both checks passed; subject 4 of Phase 18 Completed)

Date:
2026-12-20

## Added

- dist/web/_headers for Cloudflare Pages (decision 183 Q36 A; scripts/build/web-headers.mjs): the Content Security Policy of the page with frame-ancestors 'none', X-Frame-Options DENY, X-Content-Type-Options nosniff, Referrer-Policy no-referrer, Permissions-Policy without camera, microphone and position
- SITE_URL (src/constants/HelpConstants.ts): https://slicyweb.pages.dev/ (Q34 A, Q35 B); app:open target "site"; Help > About of the Windows version shows "SlicyWeb online: https://slicyweb.pages.dev/" (Q39 A); key about.online (866 keys)
- Smoke set in Firefox and WebKit (Q38 A): tests/e2e-web/smoke.spec.ts (@smoke), projects firefox and webkit of playwright.web.config.mts, npm run test:e2e:web:smoke; npm run test:e2e:web runs the Chromium project only
- v3 (results of Noam: Firefox headless showed no page, Firefox headed asked "Allow localhost:4173 to store data in persistent storage?" and Block failed the test; WebKit: "Missing: Ed25519 (Web Crypto)"): the site asked to keep its data before the licence and waited for the answer; now asked after "I accept", never awaited (src/web/WebMain.ts askPersistentStorage, src/web/main.ts; DATA_SCHEMA.md 3.29.1); Firefox of the tests answers Block at once; WebKit of Playwright for Windows (no Ed25519, not Safari) runs only the test tagged @webkit. The CSP message of WebKit about a stylesheet comes from Playwright itself (a style element "body {}" added before each screenshot in WebKit), not from the site
- v2 (results of Noam: the 4 smoke tests showed "This browser cannot run SlicyWeb" in Firefox and WebKit, without saying why): the pages "This browser cannot run SlicyWeb" and "SlicyWeb needs a computer" show the line "Missing: ..." (key web.missing, 867 keys; GUI_SPEC.md); the smoke tests fail at once with that line and write the console of the page in the report; Firefox of the tests gets webgl.force-enabled
- SlicyWeb 1.1.0: package.json, the section 1.1.0 of the release notes in English, French and Hebrew; files of slicyweb-releases (README.md with the site, licence/ in text version 2, latest.json 1.1.0) given by LOT177.md

## Changed

- Manual: the address of the site in "SlicyWeb online"; "Privacy" names Cloudflare (Cloudflare Pages) and its privacy policy (Q37 A); the licence stays at text version 2
- Documents: DECISIONS.md (ADR-048 amendment), ARCHITECTURE_DECISION_MATRIX.md 2.23.2, PHASES_IMPLEMENTATION_PLAN.md 2.22.0, API_SPEC.md 2.13.0 (app:open "site"), SECURITY_SPEC.md 2.12.0 (headers of the host), GUI_SPEC.md 2.14.0 (About), TEST_PLAN.md 2.19.0 (2 checks of subject 4), TECH_STACK.md 2.4.0, DEVELOPER_MANUAL.md 1.6.0 (Create The Site On Cloudflare Pages, Publish The Site With A Version), FILE_STRUCTURE.md 2.17.0, DIRECTORY_PURPOSES.md 2.17.0

## Tests

- tests/unit/build/WebHeaders.test.ts (2); AppIPC.test.ts (+1 app:open "site"); WebMain.test.ts (app:open "site" in the site; v3: +2 storage question)
- tests/e2e-web/smoke.spec.ts (2, @smoke); site.spec.ts (+1 _headers; v2: "Il manque : WebGL 2" on the page without WebGL 2); tests/e2e/help.spec.ts: About opens the site

## Validation Result

- Noam (2026-12-20, Windows 11): 866 keys, 48 channels, 0 errors, npm test, test:e2e and test:e2e:web passed; test:e2e:web:smoke 4 failed of 4 (page "This browser cannot run SlicyWeb" in Firefox and WebKit)
- Noam v3 (2026-12-21, Windows 11, main 685a642): all tests passed, npm run test:e2e:web:smoke 3 passed; "Installer check passed" (SlicyWeb-Setup-1.1.0.exe); site published on Cloudflare Pages at https://slicyweb.pages.dev; release v1.1.0 and latest.json 1.1.0 in slicyweb-releases; check 1 (site in Edge) and check 2 (1.0.1 to 1.1.0) passed
- Noam v2 (2026-12-21, Windows 11): 867 keys, 0 errors, npm test and test:e2e:web passed; test:e2e:web:smoke 4 failed (Firefox headless: no page, "WebGL context was lost"; Firefox headed passed with Allow, failed with Block; WebKit: Missing: Ed25519 (Web Crypto))
- Linux v3 (2026-12-21): 867 keys, typecheck and lint 0 errors, 1082 unit tests, 19 e2e of the site in Chromium; the @webkit test tried in Chromium with Ed25519 taken away (page of the supported browsers, passed)
- Linux v2 (2026-12-20): 867 keys, 48 channels, typecheck and lint 0 errors, 1080 unit tests, 16 e2e of the site in Chromium; the failure path of the smoke tests tried with WebGL 2 taken away ("SlicyWeb did not start in chromium: page "browser", Missing: WebGL 2")
- Linux (2026-12-20): 866 keys, 48 channels, typecheck and lint 0 errors, 1080 unit tests, 116 e2e, 16 e2e of the site in Chromium (Firefox and WebKit not run here: their browsers of Playwright cannot be downloaded in this environment)
---

# VERSION 0.1.178

Release Type:
Documentation (closure of subject 4 and of Phase 18)

Status:
Completed

Date:
2026-12-21

## Changed

- 0.1.177 Completed with the results of Noam (decision 184); subject 4 and Phase 18, Online Version, Completed: SlicyWeb 1.1.0 published for Windows and online at https://slicyweb.pages.dev/
- DEVELOPER_MANUAL.md 1.6.1: on Cloudflare, Create application shows first "Upload your static files", which creates a Worker; the Pages project is reached by the link at the bottom of the page (found by Noam)
- PHASES_IMPLEMENTATION_PLAN.md 2.23.0, ROADMAP.md 2.6.1, TEST_PLAN.md 2.19.1 (results of the 2 checks); electron-builder 27 checked again (KI-038): not stable (latest 26.18.0, next 27.0.0-alpha.18)
- No code

## Validation Result

- Noam (2026-12-21, main 685a642): lot 177, see 0.1.177
---

# VERSION 0.1.179

Release Type:
Feature (Phase 19, subject 1: one line File > Import…)

Status:
Completed (results of Noam on 2026-12-22, decision 187)

Date:
2026-12-21

## Changed

- File menu (Phase 19 subject 1; Noam, 2026-12-21; decision 186: Ctrl+I, A): Import STL and Import 3MF replaced by one line Import… (Ctrl+I), which opens the file dialog with the STL and 3MF files together, as the Import button of the toolbar (IMPORT_ACCEPT.all); src/gui/menus/MenuBar.tsx
- Ctrl+I (src/gui/hooks/useProjectShortcuts.ts): opens the same dialog, as Ctrl+O, in Windows and in the site (the page takes the key: Page Info of Firefox is not opened); the menu of the scene keeps Import… without a shortcut shown
- Keys: project.importStl and project.import3mf removed, project.import added (Import… / Importer… / ייבוא…), 866 keys
- Manual (English, French, Hebrew): Import models and Keyboard Shortcuts (Ctrl+I)
- Smoke set of the site also in Microsoft Edge (project edge of playwright.web.config.mts, channel msedge, the Edge of the computer; npm run test:e2e:web:smoke)
- Documents: GUI_SPEC.md 2.15.0 (File Menu, Keyboard Shortcuts), TEST_PLAN.md 2.20.0, PHASES_IMPLEMENTATION_PLAN.md 2.24.0 (Phase 19 In Progress), FILE_STRUCTURE.md 2.17.1, DIRECTORY_PURPOSES.md 2.17.1, DEVELOPER_MANUAL.md 1.6.2 and TECH_STACK.md 2.4.1 (smoke set in Edge); PASSATION.md section 1: the rule of Noam on lots without action (decision 185)
- electron-builder 27 checked again at the start of Phase 19 (KI-038): not stable (latest 26.18.0, next 27.0.0-alpha.18)
- Not removed: IMPORT_ACCEPT.stl and IMPORT_ACCEPT.threeMf are no longer used; their removal is asked first (lot 180, Q28)

## Tests

- tests/e2e/import.spec.ts (+1): Ctrl+I, then File > Import…: the dialog accepts .stl,.3mf, several files; STL and 3MF imported together
- tests/e2e-web/smoke.spec.ts (+1, @smoke): Ctrl+I in the site opens the dialog of SlicyWeb, the key is taken by the page (defaultPrevented), no other tab; run in Chromium (test:e2e:web), Firefox and Edge (test:e2e:web:smoke)

## Validation Result

- Linux (2026-12-21): 866 keys, 48 channels, typecheck and lint 0 errors, 1082 unit tests, 117 e2e passed, 20 e2e of the site in Chromium (Firefox and Edge not run here: not installed in this environment)
- Noam (Windows, 2026-12-22, decision 187): 866 keys, 48 channels, 0 errors; 1081 passed and 1 skipped, 117 e2e, 20 e2e of the site, 7 smoke (Firefox, WebKit, Edge). Some tests failed at the first run of the whole series and passed when run again one by one (not known which)
---

# VERSION 0.1.180

Release Type:
Analysis (Phase 19: questions of the whole phase)

Status:
Completed (answers of Noam on 2026-12-22: decision 187, all A, with the islands on Q6)

Date:
2026-12-21

## Added

- docs/lots/LOT180-QUESTIONS.md: analysis of Phase 19 without code (supports only where needed, orientation and visible surfaces, expert settings, zero setting in the slicer, interface, subjects) with the sources read in OrcaSlicer 2.5.2, Bambu Studio master, PrusaSlicer 2.9.2 and Cura 5.13.0; 28 questions, option A recommended
- No code

---

# VERSION 0.1.181

Release Type:
Feature (Phase 19, subject 2: zero setting in the slicer)

Status:
Completed (results and 2 checks of Noam on 2026-12-22, decision 188; subject 2 closed)

Date:
2026-12-22

## Changed

- Export to OrcaSlicer and Bambu Studio (ADR-049, decision 187 Q21 A): no process profile any more ("<name> - process.json" removed); one file to import, the filament profile; the report names the process of the printer in the slicer to choose (or another process of this printer); the travel speed and the skirt are those of that process; the vase mode of a plate of vases is written in a plate of Metadata/model_settings.config (spiral_mode, as the slicer writes its projects); src/slicer_export/SettingsMapper.ts, BambuFamilyExporter.ts
- Export to Cura (Q22 A): one stable profile per printer, filament and layer height ("SlicyWeb BIQU B1 PLA 0.20", file "<profile>.curaprofile"), imported once; the fingerprint of its values is in the report and the window keeps the profiles exported in settings.json (export.curaProfiles, 50 at most): the report says new (import it), unchanged (nothing to import when it is in Cura) or changed (remove it in Cura, then import it again); src/slicer_export/CuraSettingsMapper.ts, CuraFamilyExporter.ts, ExportReportBuilder.ts, src/services/SlicerExportService.ts, src/state/exportStore.ts
- Export to PrusaSlicer (Q23 A): no values to copy by hand; the settings of the whole plate are those of the printer and filament profiles of PrusaSlicer, named in the report (the printer and the filament of SlicyWeb); only the vase mode stays to switch on for a plate of vases; src/slicer_export/PrusaSettingsMapper.ts
- Export Report (API_SPEC.md 2.14.0): profileFingerprint, printer and material added; processProfile is the process to choose; the steps of the window follow (src/gui/dialogs/ExportDialog.tsx)
- Preferences (DATA_SCHEMA.md 3.30.0, USER_SETTINGS_SPEC.md 2.8.0): export.curaProfiles, each entry read on its own (src/schemas/UserPreferencesSchema.ts, src/types/UserPreferences.ts, src/storage/SettingsStorage.ts); lastSlicer and curaProfiles saved together
- Keys: export.step.importConfig, selectProcess, curaProfileUnchanged, curaProfileChanged added; export.step.importConfigs, export.issue.manualSettings and export.issue.plateSkirt removed; export.filesInfo, filesInfoCura, filesInfoPrusa, export.step.selectProfiles, curaImportProfile, prusaChoose, prusaManual changed; 867 keys
- Manual (English, French, Hebrew): "What is written" of the export
- Removed (Q28 A): IMPORT_ACCEPT.stl and IMPORT_ACCEPT.threeMf (src/gui/import/openImportDialog.ts)
- Documents: ADR-049 (DECISIONS.md, the whole Phase 19, Q1 A), ADM-044 (ARCHITECTURE_DECISION_MATRIX.md 2.24.0), ROADMAP.md 2.7.0, PHASES_IMPLEMENTATION_PLAN.md 2.25.0, SLICER_EXPORT_SPEC.md 2.6.0, DATA_SCHEMA.md 3.30.0, API_SPEC.md 2.14.0, USER_SETTINGS_SPEC.md 2.8.0, GUI_SPEC.md 2.16.0, ERROR_CODES_SPEC.md 2.18.0, TEST_PLAN.md 2.21.0, FILE_STRUCTURE.md 2.18.0, DIRECTORY_PURPOSES.md 2.18.0; PASSATION.md (decision 187 with the islands)
- The mapping files do not change (format 1): no new version of slicyweb-profiles

## Tests

- tests/unit/slicer_export/SlicerExport.test.ts: 2 files, no process profile, skirt and travel left to the slicer, the plate of vases (+1)
- tests/unit/slicer_export/CuraExport.test.ts: the name and the file of the stable profile, the fingerprint (+1)
- tests/unit/slicer_export/PrusaExport.test.ts: no value to copy, the vase mode only, no EXP_009, the printer and the filament of the report (+1)
- tests/unit/storage/SettingsStorage.test.ts: export.curaProfiles (+1); tests/unit/services/SlicerExportProfile.test.ts (new, 2 tests)
- tests/e2e/export.spec.ts: the 3 reports, Cura exported twice (unchanged); tests/e2e-web/files.spec.ts: 2 files downloaded

## Validation Result

- Linux (2026-12-22): see docs/lots/LOT181.md
- Noam (Windows, 2026-12-22, decision 188): 867 keys, 48 channels, 0 errors; 1086 passed and 1 skipped, 117 e2e, 20 e2e of the site, 7 smoke. Check 1 (OrcaSlicer): passed, one .json file, sliced without changing anything, the settings of SlicyWeb under the object. Check 2 (Cura): passed, profile "SlicyWeb BIQU B1 … 0.20" accepted, sliced; second export: profile unchanged

---

# VERSION 0.1.182

Release Type:
Feature (Phase 19, subject 3: targeted supports; with the closure of subject 2)

Status:
Completed (results and 2 checks of Noam on 2026-12-22, decision 189; subject 3 closed)

Date:
2026-12-22

## Added

- Zones of support (ADR-049, decision 187 Q6 A with the islands; SUPPORT_GENERATION_SPEC.md 1.2.0): computed with the analysis, in its Web Worker; the triangles facing down beyond 60 degrees and the islands (points that start in the air), joined by their edges; zones under 4 mm2 and bridges under 10 mm left out, never an island; a zone is on the part when a ray down from it meets the object; src/model_analysis/SupportZoneAnalyzer.ts (new), PrintabilityAnalyzer.ts, ModelAnalyzer.ts; the zones of a sunk object given back on its triangles
- Support Display (Q24 to Q26 A; GUI_SPEC.md 2.17.0): button Supports over the viewport and View > Show Supports; green = will be supported, red = overhang without support, a legend of two lines; a click on a zone adds or removes it (one action SUPPORT_ZONES, UNDO_REDO_SPEC.md 2.9.0); src/gui/toolbars/TransformModeBar.tsx, src/gui/menus/MenuBar.tsx, src/gui/viewport/Viewport.tsx, src/renderer/ObjectRenderer.ts, ObjectInteraction.ts, src/state/viewportStore.ts, src/constants/ViewportConstants.ts
- Line Supports of the Recommendation section: "Yes (type), zones: count, area", the message when the corrections no longer apply (Q25 A), "Back to the zones of SlicyWeb"; src/gui/sidebar/SupportZonesRow.tsx (new), RecommendationSection.tsx
- Corrections of the user (Q24, Q25 A): src/services/SupportZoneService.ts (new), Object.supportEdits (DATA_SCHEMA.md 3.31.0), kept by Duplicate, ignored after a rotation, a scale or a sink
- Export (Q7, Q8, Q10 A; SLICER_EXPORT_SPEC.md 2.7.0, API_SPEC.md 2.15.0): OrcaSlicer and Bambu Studio: paint_supports="4" on the triangles of the zones kept, tree(manual) or normal(manual), support_on_build_plate_only when no zone is on the part; PrusaSlicer: slic3rpe:custom_supports="4", support_material_auto 0, support_material_buildplate_only; Cura: support_angle 60 for the object and one blocker (anti_overhang_mesh) per zone left without support; src/slicer_export/SettingsMapper.ts, PrusaSettingsMapper.ts, CuraSettingsMapper.ts, BambuFamilyExporter.ts, PrusaFamilyExporter.ts, CuraFamilyExporter.ts, SlicerExportManager.ts, ExportReportBuilder.ts, src/services/SlicerExportService.ts, src/electron/ipc/ExportIPC.ts, src/types/SlicerExport.ts

## Changed

- Project format WYPROJ 3.1.0 (Q4 A, IMPORT_EXPORT_SPEC.md 3.12.0): written as 3.1.0, 3.0.0 and 3.1.0 opened; src/constants/ApplicationConstants.ts, src/project/ProjectValidator.ts, ProjectSerializer.ts, ProjectManager.ts, src/schemas/ProjectSchema.ts, src/services/ProjectService.ts
- Analysis.supportZones (count, area, islands; DATA_SCHEMA.md 3.31.0): src/types/Analysis.ts, src/schemas/AnalysisSchema.ts, src/services/AnalysisService.ts, src/state/analysisTaskStore.ts, src/scene/ObjectSnapshots.ts, src/state/historyStore.ts
- Recommendation (RECOMMENDATION_RULES.md 1.4.0): supports enabled when at least one zone is chosen; src/recommendation_engine/DecisionEngine.ts
- Keys: view.supports, view.showSupports, view.supportsLegend, view.supportsLegendSupported, view.supportsLegendUnsupported, supports.summary, supports.stale, supports.hint, supports.reset (+9, 876 keys)
- Manual (English, French, Hebrew): section Supports
- Documents: ADR-049 amendment (DECISIONS.md), ADM-045 (ARCHITECTURE_DECISION_MATRIX.md 2.25.0), SUPPORT_GENERATION_SPEC.md 1.2.0, RECOMMENDATION_RULES.md 1.4.0, SLICER_EXPORT_SPEC.md 2.7.0, DATA_SCHEMA.md 3.31.0, API_SPEC.md 2.15.0, IMPORT_EXPORT_SPEC.md 3.12.0, GUI_SPEC.md 2.17.0, UNDO_REDO_SPEC.md 2.9.0, TEST_PLAN.md 2.22.0, PHASES_IMPLEMENTATION_PLAN.md 2.26.0, FILE_STRUCTURE.md 2.19.0, DIRECTORY_PURPOSES.md 2.19.0; PASSATION.md (decision 188)
- Closure of subject 2 (decision 185): 0.1.181 Completed, results of Noam in TEST_PLAN.md and the plan
- The mapping files do not change (format 1): no new version of slicyweb-profiles

## Tests

- tests/unit/model_analysis/SupportZones.test.ts (new, 10 tests, with a small island), tests/unit/services/SupportZoneService.test.ts (new, 9), tests/unit/slicer_export/SupportExport.test.ts (new, 13)
- tests/unit/electron/ExportIPC.test.ts (+1), tests/unit/recommendation_engine/RecommendationEngine.test.ts (+1), tests/unit/project/ProjectFile.test.ts (+3, WYPROJ 3.1.0), tests/unit/services/ProjectService.test.ts (3.1.0)
- tests/e2e/supports.spec.ts (new, 2 tests)

## Validation Result

- Linux (2026-12-22): see docs/lots/LOT182.md
- Windows (Noam, 2026-12-22, decision 189): 876 keys, 48 channels, 0 error, npm test, test:e2e, test:e2e:web and the smoke set passed; check 1 (OrcaSlicer) and check 2 (Cura) passed

---

# VERSION 0.1.183

Release Type:
Feature (Phase 19, subject 4: expert settings; the export window asked by Noam; with the closure of subject 3)

Status:
Completed (2026-12-25, lot 183 v3 with lot 182 on main 37bb516: all the tests passed, both closure checks passed, decision 192)

Date:
2026-12-22

## Added

- Expert settings computed at the export for each object (ADR-049, decision 187 Q14 to Q20 A; SLICER_EXPORT_SPEC.md 2.8.0, Expert Settings): src/slicer_export/ExpertSettings.ts (new): seam in a corner or at the back, scarf joint, variable layer height, ironing of the highest top, 2 walls more in the thin or narrow height ranges (or the whole object), outer wall of a small part at half speed, precise outer wall
- Written for each slicer: src/slicer_export/SettingsMapper.ts (OrcaSlicer, Bambu Studio), PrusaSettingsMapper.ts, CuraSettingsMapper.ts (z_seam_type, scarf_joint_seam_length, ironing, wall_line_count, adaptive layers of the plate in a stable profile "… adaptive"); BambuFamilyExporter.ts and PrusaFamilyExporter.ts write the layer heights and height ranges files of the 3MF
- Report: the expert settings of each object (expert, API_SPEC.md 2.16.0): src/types/SlicerExport.ts, src/constants/SlicerExportConstants.ts (EXPERT_CODES), src/slicer_export/ExportReportBuilder.ts, src/services/SlicerExportService.ts
- Lot 183 v2 (check 1 of Noam failed, decision 190): never variable layers with organic supports, refused by OrcaSlicer, Bambu Studio and PrusaSlicer: OrcaSlicer and Bambu Studio get support_style = tree_hybrid for an object with variable layers and tree supports; PrusaSlicer keeps its organic supports and writes no variable layers for that object (src/slicer_export/ExpertSettings.ts, SettingsMapper.ts, PrusaSettingsMapper.ts, ExportReportBuilder.ts); the test model essai-reglages.stl closed
- Lot 183 v3 (check 2 of Noam failed, decision 191): no code changed; the 3MF of Noam carries the 13 settings of the part, and UltiMaker Cura 5.13.0 run on that file applies them and shows them in Per Model Settings; check 2 written again; the request of Noam for subject 5 (a transparent plate seen from below) written in the plan
- Export window (request of Noam, decision 189; GUI_SPEC.md 2.18.0): before the steps, the note "Your settings are not changed" with what SlicyWeb adds in that slicer and the menu where to save the settings, checked in the code of OrcaSlicer, Bambu Studio, PrusaSlicer and Cura (SLICER_EXPORT_SPEC.md 2.8.0, Import Safety); the steps in a box with an icon, the title "In <slicer>" and numbered badges; src/gui/dialogs/ExportDialog.tsx

## Changed

- Keys: export.safety.title, export.safety.filamentProfile, export.safety.curaProfile, export.safety.noProfile, export.safety.backup, export.safety.menu.bambu, export.safety.menu.prusa, export.safety.menu.cura, export.objectExpert, export.expert.seamCorner, export.expert.seamBack, export.expert.scarf, export.expert.variableLayers, export.expert.ironing, export.expert.strongerWalls, export.expert.smallPart, export.expert.preciseWall (+17, 893 keys); export.otherSettings no longer names the seam
- Manual (English, French, Hebrew): section Export, the expert settings and the note on the settings of the user
- Documents: ADR-049 amendment (DECISIONS.md), ADM-046 (ARCHITECTURE_DECISION_MATRIX.md 2.26.0), SLICER_EXPORT_SPEC.md 2.8.0, API_SPEC.md 2.16.0, GUI_SPEC.md 2.18.0, TEST_PLAN.md 2.23.0, PHASES_IMPLEMENTATION_PLAN.md 2.27.0, FILE_STRUCTURE.md and DIRECTORY_PURPOSES.md 2.20.0, PASSATION.md (decision 189)
- Closure of subject 3 (decision 185): 0.1.182 Completed, results of Noam in TEST_PLAN.md and the plan
- No change of the project format, the schemas or the channels (48); the mapping files do not change (format 1): no new version of slicyweb-profiles

## Tests

- tests/unit/slicer_export/ExpertExport.test.ts (new, 35 tests; v2: +7, no variable layers with organic supports)
- tests/e2e/export.spec.ts (the note on the settings and the box of the steps for OrcaSlicer, Cura and PrusaSlicer; the expert settings of the cube)

## Validation Result

- Linux (2026-12-22): see docs/lots/LOT183.md
- Noam (2026-12-25, decision 192): all the tests passed; check 1 (OrcaSlicer: the line Layers, variable layers on the rounded edge of the cap, ironing, sliced without error) and check 2 (Cura: Per Model Settings with the settings of the part) passed

---

# VERSION 0.1.184

Release Type:
Feature (Phase 19, subject 5: orientation; the plate seen from below asked by Noam; with the closure of subject 4)

Status:
Completed (2026-12-25, lot 184 on main 848d6b0: all the tests passed, both closure checks passed, decision 193)

Date:
2026-12-25

## Added

- Surface score Q of the orientation (ADR-049, decision 187 Q11 and Q12 A; AI_ENGINE_SPEC.md 1.3.0, Surface Score): marks of the supports, stair steps, missing flat faces on the plate and at the top; Orientation Score = 100 - S - T - H - Q (src/optimization_engine/OrientationOptimizer.ts, src/constants/OptimizationConstants.ts)
- Round holes of a mechanical part (Q13 A; Round Holes): found on the mesh for the directions of the candidates, 5 points when they are not vertical; the category of the analysis goes to the search (OptimizationEngine.ts, OptimizationRunner.ts, src/services/OptimizationService.ts)
- Plate seen from below (request of Noam, decision 191; GUI_SPEC.md 2.19.0, Plate Seen From Below): transparent sheet, lighter grid, name hidden, in Windows and in the site (src/renderer/helpers/WorkspaceHelpers.ts, src/gui/viewport/Viewport.tsx, src/constants/ViewportConstants.ts)

## Changed

- The parts are cut 0.01 mm under the plate (src/renderer/ObjectRenderer.ts): a face lying on the plate is drawn whole from below
- The scores of the orientation change (the cube stays 90; the tower standing 62 instead of 66), not the orientations chosen by the 13 tests of Phase 11
- Manual (English, French, Hebrew): Optimize (the surfaces, the round holes of a mechanical part) and Place the objects (the plate seen from below)
- Documents: ADR-049 amendment, AI_ENGINE_SPEC.md 1.3.0, GUI_SPEC.md 2.19.0, PERFORMANCE_SPEC.md 1.7.0, TEST_PLAN.md 2.24.0, PHASES_IMPLEMENTATION_PLAN.md 2.28.0, FILE_STRUCTURE.md and DIRECTORY_PURPOSES.md
- Closure of subject 4 (decision 185): 0.1.183 Completed, results of Noam in TEST_PLAN.md and the plan
- A line of 0.1.183 (v3) ended with an empty line written by mistake: removed
- No key added (893), no change of the project format, the schemas or the channels (48)

## Tests

- tests/unit/optimization_engine/OrientationOptimizer.test.ts (+5: surface score, round holes; new scores of the Phase 11 tests), tests/unit/renderer/WorkspaceHelpers.test.ts (new, 3 tests), tests/unit/classification_engine/testModels.ts (drilledBlock), OptimizationService.test.ts, ObjectRenderer.test.ts
- tests/e2e/viewport.spec.ts (+1, the plate seen from below), tests/e2e-web/site.spec.ts (+1), tests/e2e/optimization.spec.ts (the tower 62)

## Validation Result

- Linux (2026-12-25): see docs/lots/LOT184.md
- Noam (2026-12-25, decision 193): all the tests passed (1166 + 1 skipped, 120 end-to-end, 21 of the site, 7 smoke); check 1 (SlicyWeb in Windows and in the site: laid flat, 99/100, the plate transparent from below) and check 2 (OrcaSlicer: holes vertical, no support) passed

---

# VERSION 0.1.185

Release Type:
Release (SlicyWeb 1.2.0 for Windows and the site, end of Phase 19; with the closure of subject 5)

Status:
Completed (2026-12-27, lots 185 and 186 on main be4dcf7, SlicyWeb 1.2.0 published, decision 196)

Date:
2026-12-25

## Changed

- package.json: version 1.2.0 (package-lock.json written by npm install --package-lock-only on the PC of Noam)
- Release notes of 1.2.0 (English, French, Hebrew; public/help/<language>/release-notes.md): nothing left to set in the slicer, the note on the settings of the user, targeted supports, expert settings, the orientation and its surfaces, the plate seen from below, File > Import…, WYPROJ 3.1.0 not opened by 1.1.0
- Closure of subject 5 (decision 185): 0.1.184 Completed, results of Noam in TEST_PLAN.md 2.25.0 and PHASES_IMPLEMENTATION_PLAN.md 2.29.0
- Outside the code repository: latest.json 1.2.0 and the notes of the release v1.2.0 (slicyweb-releases); the README of slicyweb-releases does not change
- KI-038 checked again: electron-builder 27 not stable (latest 26.18.0, next 27.0.0-alpha.18); npm audit --omit=dev: 0
- No key, channel, schema or project format change

## Validation Result

- Linux (2026-12-25): see docs/lots/LOT185.md
- Noam (2026-12-27, decision 196): all the tests passed (893 keys, 48 channels, 1166 + 1 skipped, 120 end-to-end after one failure of viewport.spec.ts in the full series, fixed at lot 187, 21 of the site, 7 smoke); published (code repository in 1.2.0 with index.json.sig, slicyweb-profiles v1.4.0, release v1.2.0, latest.json 1.2.0, the site in 1.2.0), checked on GitHub by his reviewer; check 1 (Edge, the site: 1.2.0) and check 2 (1.1.0 announces 1.2.0, installed, What's New at the first start, About 1.2.0, profiles v1.4.0) passed

---

# VERSION 0.1.186

Release Type:
Data (printer profiles v1.4.0, shipped in SlicyWeb 1.2.0; with lot 185)

Status:
Completed (2026-12-27, profiles v1.4.0 signed and published, shipped in SlicyWeb 1.2.0, decision 196)

Date:
2026-12-26

## Changed

- 17 printer profiles from the review of Noam (2026-12-26), every page read again: Flashforge Adventurer 5M and 5M Pro maxPrintSpeed 600; Elegoo Neptune 4, 4 Pro, 4 Max, 4 Plus materials PLA, TPU, PETG, ABS, ASA, Nylon; Sovol Zero materials; Sovol SV08 maxBedTemp 100 (decision of Noam, Sovol manual); BIQU B1 maxNozzleTemp 260, maxBedTemp 100 (BIQU manual), extruder bowden (decision of Noam, his own printer, the only value not from a page of the manufacturer); BIQU Hurakan maxTravelSpeed 180 (firmware limit; the suggested 60 mm/s is not a maximum, maxPrintSpeed stays null, extruder stays unknown); Snapmaker J1 maxPrintSpeed 350; Raise3D Pro3 and Pro3 Plus maxTravelSpeed 150 (product page; the PDF V4.7 says 350); UltiMaker S5, S6, S7, S8 materials (the named list of each product page)
- data/printers/SOURCES.md: the speed rule written again (decision 195: printing speed and travel speed are two values; a maximum of the tool head gives both; a suggested speed and a maximum stay separate; Prusa CORE One+ and L+ checked again, no speed published), the exception of Noam for his own printer, the 17 sources
- data/printers/index.json: tag v1.4.0 (index.json.sig written by npm run profiles:sign on the PC of Noam)
- Tests: the tag v1.4.0 (ProfileSync.test.ts, printer.spec.ts); the unknown extruder of the export tests is now the BIQU Hurakan (CuraExport.test.ts, SlicerExport.test.ts)
- Release notes of 1.2.0: the printer profiles v1.4.0 (three languages)
- No key, channel, schema or project format change

## Validation Result

- Linux (2026-12-26): see docs/lots/LOT186.md
- Noam (2026-12-27, decision 196): the 4 index.json of slicyweb-profiles have a valid signature with the key of the code; data/printers of the code repository identical to slicyweb-profiles; the profiles v1.4.0 shown by SlicyWeb 1.2.0

---

# VERSION 0.1.187

Release Type:
Closure (Phase 19 Completed; one end-to-end test; printer profiles v1.4.1)

Status:
Completed (2026-12-27, results of Noam, profiles v1.4.1 signed and published, decision 198; Phase 19 closed)

Date:
2026-12-27

## Changed

- Phase 19, Targeted Supports And Expert Settings, Completed (decision 196): SlicyWeb 1.2.0 published for Windows and the site with the printer profiles v1.4.0; PHASES_IMPLEMENTATION_PLAN.md 2.30.0, ROADMAP.md 2.7.1, TEST_PLAN.md 2.25.1
- 0.1.185 and 0.1.186 Completed
- tests/e2e/viewport.spec.ts: "seen from below" named the menu View with exact: true (not Reset View of the menu still open) and waits until the View menu is closed before it opens it again; it failed once in the full series of Noam (strict mode violation)
- Printer profiles v1.4.1 (decision 197): BIQU Hurakan maxPrintSpeed 150 (decision of Noam; suggested 60, firmware limit 180); SOURCES.md: the rule of the firmware maximum; index.json tag v1.4.1 (index.json.sig by npm run profiles:sign); the tag v1.4.1 in ProfileSync.test.ts and printer.spec.ts
- No code, key, channel, schema or project format change

## Validation Result

- Linux (2026-12-27): see docs/lots/LOT187.md
- Noam (2026-12-27, decision 198): lot 187 on main 0e9e91e (identical); 893 keys, 48 channels, 0 error, 1166 + 1 skipped, 120 end-to-end; profiles v1.4.1 signed (valid signature) and published (release v1.4.1 of slicyweb-profiles), both repositories checked by his reviewer; release notes of v1.3.0, v1.4.0 and v1.4.1 added in slicyweb-profiles by Noam

---

# VERSION 0.1.188

Release Type:
Analysis (Phase 20: questions of the whole phase)

Status:
Completed (2026-12-28, on main 147f274, answers of Noam: decision 199)

Date:
2026-12-27

## Added

- docs/lots/LOT188-QUESTIONS.md: analysis of Phase 20, Multi-Material And Multi-Color, without code (what OrcaSlicer 2.5.2, Bambu Studio master, PrusaSlicer 2.9.2 and Cura 5.13.0 read: filament of an object and of a part, painted colors, filament of the supports, prime tower, purge, order of the filaments; number of filaments of the printers of data/printers from the pages of the manufacturers; strict Printer Schema and the versions 1.0 to 1.2; new printers proposed for the profiles v1.5.0 with their pages); 38 questions, option A recommended
- KI-038 checked again at the start of the phase (2026-12-27): electron-builder 27 not stable (next 27.0.0-alpha.18, latest 26.18.0)
- 0.1.187 Completed (decision 198)
- No code

## Validation Result

- Noam (2026-12-28, decision 199): lot 188 on main 147f274 (the 4 files identical, checked by his reviewer); all A, Q1 to Q38, with a precision on Q4 (a folder of its own in slicyweb-profiles, never a line of the index of the printers, and a test that proves SlicyWeb 1.2.0 accepts the update v1.5.0)

---

# VERSION 0.1.189

Release Type:
Feature and data (Phase 20 subject 1: number of filaments of the printers; printer profiles v1.5.0)

Status:
Completed (Noam, 2026-12-28, decision 201: 900 keys, 48 channels, typecheck and lint 0, 1229 passed + 1 skipped under Windows; the profiles v1.5.0 signed, published and received by SlicyWeb 1.2.0)

Date:
2026-12-28

## Added

- ADR-050 (Multi-Material And Multi-Color, Phase 20), ADM-047; PHASES_IMPLEMENTATION_PLAN.md 2.31.0 (Phase 20), ROADMAP.md 2.8.0
- data/filament-systems/: the number of filaments of 44 printers (one file per printer, index.json tag v1.5.0, SOURCES.md), Filament System Schema (DATA_SCHEMA.md 3.32.0): name of the system, most filaments with the accessories at their maximum, accessory or not, number without the accessory (H2C 7, Hi 1, Kobra X 4); several toolheads: the number of toolheads (Q10 A)
- src/schemas/FilamentSystemSchema.ts, src/types/FilamentSystem.ts, src/repositories/FilamentSystemRepositorySync.ts (folder filament-systems/), src/services/FilamentSystemService.ts (SCH_001), src/services/FilamentCapacity.ts
- The Printer section shows the line Filaments ("Up to 16 filaments with AMS (accessory)", "One filament at a time"…): 7 keys (900 in all)
- 8 printer profiles (v1.5.0): Bambu Lab H2D, H2S, P2S, Creality Ender-3 V4, Anycubic Kobra 4, Elegoo Centauri Carbon 2, Elegoo OrangeStorm Giga, Prusa XL+ 5-Toolhead (Q9 A); not added: Creality K3 and Ender-3 V3 Mega (their pages do not give the values)
- tests/unit/repositories/OldVersionUpdate.test.ts (the profiles v1.5.0 with filament-systems/ accepted by the four lists of SlicyWeb 1.2.0, never reading filament-systems/; also passed on the exact code of 1.2.0 and 1.0.1), tests/unit/filament_systems/FilamentSystems.test.ts
- KNOWN ISSUES: KI-039 (round bed of the delta printers, FLSUN, Q14 A)

## Changed

- printer:getAll gives filamentSystems; printer:refresh checks the list filament-systems/ (API_SPEC.md 2.17.0); no channel added (48)
- data/printers/index.json: tag v1.5.0, 87 printers (index.json.sig written by npm run profiles:sign on the PC of Noam); data/printers/SOURCES.md
- npm run profiles:sign signs five index.json (data/filament-systems/ added); npm run profiles:index -- vX.Y.Z filament-systems
- SECURITY_SPEC.md 2.13.0, GUI_SPEC.md 2.20.0, ERROR_CODES_SPEC.md 2.19.0, PRINTER_PROFILE_SPEC.md 2.1.0, TEST_PLAN.md 2.26.0, DEVELOPER_MANUAL.md 1.7.0, FILE_STRUCTURE.md 2.22.0, DIRECTORY_PURPOSES.md
- Tests: 87 printers and the tag v1.5.0 (PrinterProfiles.test.ts, PrinterRepositorySync.test.ts, ProfileSync.test.ts, printer.spec.ts); the line Filaments in printer.spec.ts; the site (site.spec.ts, files.spec.ts, siteFixtures.ts): the 404 of filament-systems/ before the publication of v1.5.0 is not an error, 20 requests at most for the 5 lists
- No change of the Printer Schema, of the project format (WYPROJ 3.1.0) or of the version of SlicyWeb (1.2.0)

## Validation Result

- Linux (2026-12-28): see docs/lots/LOT189.md
- Windows (Noam, 2026-12-28): npm test 1229 passed + 1 skipped (1230 in all; LOT189.md wrote 1230 + 1); test:e2e and test:e2e:web run with lot 190

---

# VERSION 0.1.190

Release Type:
Feature and data (Phase 20 subject 2: a filament per object and per part, exported to the four slicers; closure of subject 1; profiles v1.5.1: mapping of the slicers)

Status:
Completed (tests of Noam, profiles v1.5.1 published, both checks passed; decision 202, 2026-12-30)

Date:
2026-12-28

## Added

- Filaments of the project (Q16 to Q18 A): 1 to 64 slots (slot 1 = the material and the filament of the project), up to the filaments of the printer; a section Filaments of the project in the Printer tab; the Filament section of the Object tab and right click > Filament, for the selected objects and each part of a 3MF; one history action FILAMENT (UNDO_REDO_SPEC.md 2.10.0); the color of each slot in the 3D view and the Object Panel (Q18, Q19 A)
- WYPROJ 3.2.0 (DATA_SCHEMA.md 3.33.0): filamentSlots of the project, filamentSlot and parts of an object; reads 3.0.0, 3.1.0 and 3.2.0; SlicyWeb 1.2.0 refuses a file 3.2.0 (PROJ_003)
- The parts of an object of a 3MF of Bambu Studio, OrcaSlicer and PrusaSlicer, with their extruders (Q20, Q21 A; IMPORT_EXPORT_SPEC.md 3.13.0): MF_006 (modifier parts left out), MF_007 (extruders beyond the slots of the printer)
- The export (Q27, Q35 to Q37 A; SLICER_EXPORT_SPEC.md 2.9.0): the extruder of each object and part for OrcaSlicer, Bambu Studio and PrusaSlicer; one filament profile per slot with its color for OrcaSlicer and Bambu Studio; cura:extruder_nr for Cura on a printer with as many heads as slots, EXP_019 otherwise; EXP_020 for a slot without a material; the slots in the report and the steps of the export window; the same on the site
- src/constants/FilamentSlotConstants.ts, src/types/FilamentSlot.ts, src/state/filamentSlotStore.ts, src/services/FilamentSlotService.ts, src/importer/ThreeMFParts.ts, src/gui/sidebar/ProjectFilamentsSection.tsx, src/gui/sidebar/ObjectFilamentSection.tsx; 43 keys (943 in all); the manual, section Several filaments, in three languages
- Tests: FilamentSlotExport.test.ts, ThreeMFParts.test.ts, FilamentSlotService.test.ts, tests/helpers/parts3mf.ts, filaments.spec.ts, a test of the site in files.spec.ts; context-menu.spec.ts (the item Filament) and estimation.spec.ts (the heading Filament found exactly); WYPROJ 3.2.0 in ProjectFile.test.ts and ProjectService.test.ts
- docs/lots/LOT190-QUESTIONS.md: the 13 questions of subject 5, infill adapted to the part (decision 200, option A recommended)

## Changed

- data/templates/bambu_family/mapping.json 1.1.0: the slicer names of the printers of the profiles v1.5.0, read in the code of each slicer (OrcaSlicer 2.5.2: H2C, H2D, H2S, P2S, Ender-3 V4, Centauri Carbon 2, OrangeStorm Giga; Bambu Studio: H2C, H2D, H2S, P2S); data/templates/index.json tag v1.5.1, SOURCES.md (index.json.sig written by npm run profiles:sign on the PC of Noam)
- ADR-050 amended (subject 2, subject 5 infill, subject 6 the release), PHASES_IMPLEMENTATION_PLAN.md 2.32.0, ROADMAP.md 2.9.0, API_SPEC.md 2.18.0, ERROR_CODES_SPEC.md 2.20.0, GUI_SPEC.md 2.21.0, TEST_PLAN.md 2.27.0 (lot 189: 1229 passed + 1 skipped under Windows), FILE_STRUCTURE.md 2.23.0, DIRECTORY_PURPOSES.md 2.22.0
- No change of the version of SlicyWeb (1.2.0); the recommendations and the estimations stay those of slot 1 until subject 4

## Validation Result

- Linux (2026-12-28): see docs/lots/LOT190.md
- Windows (Noam, 2026-12-30): 943 keys, 48 channels, 0 error; npm test 1254 passed + 1 skipped; 123 end-to-end; 22 of the site; profiles v1.5.1 published (release v1.5.1); check 1 OrcaSlicer and check 2 Cura passed

---

# VERSION 0.1.191

Release Type:
Feature and data (Phase 20 subject 3: the painted colors of a 3MF; closure of subject 2; export steps of the slots; profiles v1.5.2: 3D Effect plate of Bambu Studio)

Status:
In Progress (waiting for the tests of Noam, the publication of the profiles v1.5.2 and the check of the closure)

Date:
2026-12-30

## Added

- Painted colors of a 3MF (Q19 A, Q22 A to Q25 A; IMPORT_EXPORT_SPEC.md 3.14.0): paint_color of OrcaSlicer and Bambu Studio and slic3rpe:mmu_segmentation of PrusaSlicer kept as they are; the colors of the 3MF standard (basematerials, colorgroup) when the file has no paint or settings of a slicer; the filaments the file names (color, material) become the new slots; a mirrored object keeps the main color of a split triangle
- Object.paint (DATA_SCHEMA.md 3.34.0, Object Paint Schema), still WYPROJ 3.2.0 (not yet published); kept by Duplicate; a slot removed gives its painted triangles to slot 1
- The 3D view draws each painted triangle in the color of the slot of its main color, when the object is not selected (GUI_SPEC.md 2.22.0)
- The export (Q24 A, Q36 A; SLICER_EXPORT_SPEC.md 2.10.0, Painted Colors): paint_color for OrcaSlicer and Bambu Studio, slic3rpe:mmu_segmentation for PrusaSlicer (15 states), a sunk object keeps the paint of its whole triangles and the main color of the pieces; Cura: EXP_021 (ERROR_CODES_SPEC.md 2.21.0); the request checked in the main process (API_SPEC.md 2.19.0)
- src/scene/PaintCodec.ts, src/importer/ThreeMFColors.ts; 3 keys (946 in all); the manual, section Painted colors of a 3MF, in three languages
- Tests: PaintCodec.test.ts, ThreeMFPaint.test.ts, tests/helpers/paint3mf.ts, paint.spec.ts; the paint in ProjectFile.test.ts and FilamentSlotService.test.ts

## Changed

- The export window for OrcaSlicer and Bambu Studio with several filament files (decision 202): the project opened first, then for each line of the Filament list, line 1 included, the exact profile ("choose exactly"), then the sign of a wrong choice (the message "Plate 1: … is not suggested …" of the slicer); export.step.slotProfile changed in three languages
- data/templates/bambu_family/mapping.json 1.2.0: the bed temperature of the 3D Effect plate of Bambu Studio (effect_plate_temp, effect_plate_temp_initial_layer), checked in PrintConfig.cpp of each slicer (OrcaSlicer: its 6 plates already written); data/templates/index.json tag v1.5.2, SOURCES.md
- DEVELOPER_MANUAL.md 1.8.0: a release deleted, its tag deleted too (Releases > Tags)
- ADR-050 amended (subject 2 Completed, subject 3, answers of subject 5), PHASES_IMPLEMENTATION_PLAN.md 2.33.0, ROADMAP.md 2.10.0, TEST_PLAN.md 2.28.0 (lot 190 result), FILE_STRUCTURE.md 2.24.0, DIRECTORY_PURPOSES.md 2.23.0, PASSATION.md
- No change of the version of SlicyWeb (1.2.0); no channel added (48)

## Validation Result

- Linux (2026-12-30): see docs/lots/LOT191.md

---

# VERSION 0.1.192

Release Type:
Fix (Phase 20 subject 3: the export step on the colors of the slicer; profiles:sign lists the folders written)

Status:
In Progress (waiting for the tests of Noam and the result of the check of subject 3)

Date:
2026-12-31

## Changed

- The export window for OrcaSlicer and Bambu Studio with several filament files (decision 203): right after Open Project, "Important: … the colors of the object are right only after you choose the SlicyWeb profile of each line"; 1 key (947 in all); the manual in three languages
- No color of a slot in the 3MF: checked in Plater.cpp of OrcaSlicer 2.5.2 and Bambu Studio (only Metadata/project_settings.config carries colors, read as a whole project config); SLICER_EXPORT_SPEC.md 2.10.1, GUI_SPEC.md 2.22.1
- scripts/build/profile-signing.mjs: each folder written is listed with its number of files; DEVELOPER_MANUAL.md 1.8.1
- ADR-050 amended, PHASES_IMPLEMENTATION_PLAN.md 2.33.1, TEST_PLAN.md 2.28.1, PASSATION.md

## Validation Result

- Linux (2026-12-31): see docs/lots/LOT192.md

---

# VERSION 0.2.0

Release Type:

GUI Foundation

Status: Planned

Date: TBD


---


## Planned Features

Main Window

Menu Bar

Toolbar

Left Sidebar

Object List

Viewport Container

Property Panels

Status Bar

Theme Support

Dark Theme

Light Theme

Panel Resizing


---


## Validation Requirements


Application Starts

Layout Stable

Responsive Panels

Persistent Layout

---



# VERSION 0.3.0

Release Type: 3D Viewport

Status: Planned

Date: TBD

---

## Planned Features



3D Renderer

Grid Visualization

Axis Visualization

Camera Controls

View Presets

Selection Support

Viewport Navigation

---


## Camera Features

Zoom

Pan

Rotate

Focus

Reset Camera

---



## Validation Requirements

Smooth Rendering

Stable Navigation

Large Scene Support



---



# VERSION 0.4.0

Release Type: Model Import

Status: Planned

Date: TBD

---
## Planned Features

STL Import

3MF Import

File Validation

Scene Integration

Object Registration


---


## Validation Requirements


Multiple Imports

Large Files Supported

Corruption Detection

Import Error Handling


---

# VERSION 0.5.0

Release Type: Transformation System

Status: Planned

Date: TBD


---


## Planned Features

Move Tool

Rotate Tool

Scale Tool

Duplicate Tool

Delete Tool

Center Tool

Reset Tool

Undo System

Redo System

History Stack

Transaction System


---



## Validation Requirements

Accurate Transformations

No Geometry Corruption

Multi Object Support


---


# VERSION 0.6.0

Release Type: Printer Management

Status: Planned

Date: TBD


---


## Planned Features

Printer Database

Printer Selection

Printer Profiles

Build Plate Generation

Printer Validation


---



## Future Integrations

GitHub Printer Profiles

Official Manufacturer Profiles

Community Profiles


---


## Validation Requirements

Dynamic Build Plate

Printer Consistency

Profile Validation


---


# VERSION 0.7.0

Release Type: Material Management

Status: Planned

Date: TBD


---



## Planned Features


Material Database

Material Profiles

Material Selection

Material Validation

Material Presets

Filament Profiles

Manufacturer Filaments

Filament Validation


---



## Initial Supported Materials


PLA

PLA+

PETG

ABS

ASA

TPU

PCTG

PC

Nylon

Nylon CF

PP

---


## Validation Requirements


Material Consistency

Temperature Validation

Profile Integrity


---


# VERSION 0.8.0

Release Type: Model Analysis

Status: Planned

Date: TBD


---


## Planned Features

Geometry Analysis

Mesh Analysis

Dimensions

Volume

Surface Area

Overhang Detection

Bridge Detection

Thin Wall Detection

Stability Analysis

Object Classification

Category Detection

Confidence Score

---



## Validation Requirements


Repeatable Results

Deterministic Analysis

Large Model Support

---


# VERSION 0.9.0

Release Type:
Recommendation Engine
Classification Integration
Filament Analysis
Print Preset Selection
Confidence Scoring

Status: Planned

Date: TBD

---

## Planned Features

Automatic Recommendations

Quality Suggestions

Speed Suggestions

Support Suggestions

Cooling Suggestions

Retraction Suggestions

Warning Generation

Print Preset Selection

Support Strategy

Confidence Score


---


## Recommendation Inputs

Printer

Material

Filament

Model Analysis

Object Classification


---



## Validation Requirements


Printer Safe

Material Safe

Geometry Safe

---



# VERSION 1.0.0

Release Type: Stable Release

Status: Planned

Date: TBD

---


## Planned Features

- Optimization Engine
- Orientation Search
- Support Reduction
- Cost Estimation
- Project Save
- Project Load
- Settings Persistence
- Error Reporting
- Performance Improvements
- WYPROJ Project Format
- Auto Save
- Recovery Mode
- Material Optimization
- Schema Validation Layer
- Repository Synchronization
- Notification System
- IPC Layer
- Recovery System
- Target Slicer Export (OrcaSlicer, Bambu Studio, PrusaSlicer, Cura)

---


## Validation Requirements

Stable Platform
No Critical Errors
Documentation Complete
Testing Complete

---


# PLANNED FUTURE VERSIONS

---

# VERSION 1.1.0

Status: Future

---


## Candidate Features


Plugin System

Plugin Marketplace

G-Code Engine


---



# VERSION 1.2.0

Status: Future


---


## Candidate Features

Multi Material Support

AMS Support

Color Assignment

Material Mapping


---


# VERSION 1.3.0


Status: Future


---


## Candidate Features

Cloud Synchronization

Remote Project Storage

Profile Synchronization


---


# VERSION 1.4.0

Status: Future


---



## Candidate Features


Remote Printer Monitoring

Camera Integration

Live Status Reporting


---


# VERSION 1.5.0

Status: Future

---


## Candidate Features


Machine Learning Optimization

Automatic Profile Learning

Print Success Prediction

Failure Detection Models

Vision Classification

Filament Tracking

Community Learning
---



# BREAKING CHANGES SECTION


Any breaking changes must be recorded here.


Template:


```text

Version:

Affected Module:

Reason:

Migration Required:

Migration Instructions:

```



---



# DEPRECATION SECTION



Any deprecated functionality must be recorded here.


Template:



```text

Feature:

Deprecated In:

Removal Version:

Replacement:

```



---



# HOTFIX SECTION



Used only for urgent production fixes.



Template:



```text

Version:

Issue:

Impact:

Fix:

```



---



# MIGRATION HISTORY


Used when data structures change.


Template:



```text

Version:

Schema:

Changes:

Migration Tool:

Required:

```



---



# KNOWN ISSUES


Known inconsistencies that are not resolved yet.

An entry is removed when the version that resolves it is released; that version records the fix.


Template:



```text

Identifier:

Since:

Affected Module:

Issue:

Resolve Before:

Planned Resolution:

```


---


Identifier: KI-007

Since: 0.1.19

Affected Module: docs/02-architecture/API_SPEC.md

Issue: The response of Generate Recommendation differs from the Recommendation Schema (DATA_SCHEMA.md): it uses printPreset instead of preset and omits printerId, materialId, filamentId, classification and createdAt. API_SPEC.md is still 2.1.0, while the change of this response to one recommendation per object is non-additive (VERSIONING_POLICY.md: 3.0.0).

Resolve Before: Implementation of the Recommendation API

Planned Resolution: Documentation lot, with the API_SPEC.md 3.0.0 decision


---


Identifier: KI-023

Since: 0.1.59

Affected Module: data/printers/, data/materials/, data/filaments/, noam76tr/slicyweb-profiles (ADR-032, ADR-033)

Issue: The printer profiles, materials and filaments of SlicyWeb are written from the pages and technical data sheets of the manufacturers and no profile file of a slicer is copied (the slicer profiles are under AGPL-3.0 or LGPL-3.0, or without licence). No legal review has confirmed this approach (copyright of the pages, database right in Europe, licence of the data of the profile repository, all rights reserved).

Resolve Before: The reading of the profiles of a slicer (ADR-043), or a legal review asked by the owner (no longer before 1.0, decision 169)

Planned Resolution: Legal review of the printer profiles, materials and filaments, of the SOURCES.md files and of the licences.

Also covered (0.1.116, ADR-040, answers of Noam to lot 115, Q5 A and Q8 A): the names of the slicer profiles kept as references in data/templates/ (names only, never a value, sources in data/templates/SOURCES.md); and the mark "Application" of the 3MF files exported for OrcaSlicer and Bambu Studio ("OrcaSlicer-<version>" or "BambuStudio-<version>"), written for compatibility only, because without it these slicers ignore the settings of each object; SlicyWeb is named in the metadata Designer and in the export report (request of Noam, 2026-11-28).

Since 0.1.145 (ADR-046, Q12 and Q13 A): in subject 6 of Phase 16, Claude writes a one-page summary for a lawyer (what is published, where it comes from, under which licence; no legal advice); Noam decides, and the public version 1.0 waits for his decision. The reading of the profiles of a slicer (ADR-043) comes after the legal review, after 1.0.

Since 0.1.162 (decision 169, 2026-12-15): Noam publishes 1.0 without the review of a lawyer; the summary for a lawyer of lot 160 stays in the folder of the lot; the issue stays open.


---


Identifier: KI-030

Since: 0.1.96

Affected Module: docs/02-architecture/API_SPEC.md (Optimization API)

Issue: API_SPEC.md describes an HTTP Optimization API (/api/optimization/orientation, /supports, /time, /material). No HTTP API exists in the application (as KI-007); Phase 11 optimizes the orientation in a Web Worker started by the interface (ADR-036 D4), and the time and the material are optimized only in Phase 15 (ADR-036 D1).

Resolve Before: Implementation of an HTTP API

Planned Resolution: Documentation lot: align the Optimization API of API_SPEC.md on ADR-036 (orientation only, result of DATA_SCHEMA.md 3.13.0), with the decision on the API_SPEC.md version (KI-007).

---

Identifier: KI-031

Since: 0.1.108

Affected Module: docs/02-architecture/API_SPEC.md (Cost API)

Issue: API_SPEC.md describes an HTTP Cost API (POST /api/cost/estimate, response materialCost, energyCost, totalCost, printTime). No HTTP API exists in the application (as KI-007 and KI-030); Phase 12 estimates in the interface (ADR-037), and the name energyCost contradicts electricityCost of the Cost Estimation Schema of DATA_SCHEMA.md (priority 0, which wins).

Resolve Before: Implementation of an HTTP API

Planned Resolution: Documentation lot: align the Cost API of API_SPEC.md on DATA_SCHEMA.md 3.15.0 (electricityCost, values null when not known), with the decision on the API_SPEC.md version (KI-007).

---

Identifier: KI-033

Since: 0.1.111

Affected Module: API_SPEC.md (Project API)

Issue: API_SPEC.md describes an HTTP Project API (POST /api/project/save, /load, /new, /autosave, /recovery). No HTTP API exists in the application (as KI-007, KI-030 and KI-031); Phase 13 saves and opens the projects through the project channels of the IPC Layer (API_SPEC.md, ProjectIPC Channels; ADR-038).

Resolve Before: Implementation of an HTTP API

Planned Resolution: Documentation lot: align the Project API of API_SPEC.md on the project channels (open, save, recovery; DATA_SCHEMA.md 3.16.0, Project File), with the decision on the API_SPEC.md version (KI-007).

---

Identifier: KI-034

Since: 0.1.126

Affected Module: API_SPEC.md (Print Preset API)

Issue: API_SPEC.md describes an HTTP Print Preset API (GET /api/presets, GET /api/presets/{id}, POST to select a preset). No HTTP API exists in the application (as KI-007, KI-030, KI-031 and KI-033); the presets, those of the user included (Phase 15, ADR-042), are read and changed through the PresetIPC Channels of the IPC Layer (API_SPEC.md 2.5.0).

Resolve Before: Implementation of an HTTP API

Planned Resolution: Documentation lot: align the Print Preset API of API_SPEC.md on the preset channels (preset:getAll, preset:add, preset:update, preset:remove; DATA_SCHEMA.md 3.23.0, User Preset Schema), with the decision on the API_SPEC.md version (KI-007).

---

Identifier: KI-037

Since: 0.1.154

Affected Module: electron-builder.json (Windows installer)

Issue: The installer of SlicyWeb is not signed with a code signing certificate (ADR-046 Q19 A). Windows SmartScreen may show "Windows protected your PC" at the first start of the installer; the user clicks "More info", then "Run anyway" (DEVELOPER_MANUAL.md, Windows Installer; the manual of the users, subject 5).

Resolve Before: A version distributed widely, after 1.0; a new research in June 2027 (decision 171 Q11 A)

Planned Resolution: Buy a code signing certificate and sign the installer in npm run dist (electron-builder win.signtoolOptions), then remove the explanation from the manual.

Since 0.1.165 (decision 171, ADR-047): not now. Research of 2026-12-15: Azure Artifact Signing accepts individuals in the USA and Canada only; an OV certificate for an individual costs about 130 to 300 dollars a year and shows the legal name of the developer; no certificate removes the SmartScreen message at once (the reputation grows with the downloads). Idea for a future phase: the Microsoft Store (MSIX, free, signed by Microsoft, no SmartScreen warning).

---

Identifier: KI-038

Since: 0.1.154

Affected Module: package.json (devDependencies: electron-builder)

Issue: After npm install --save-dev electron-builder@^26.18.0, npm audit reports 12 vulnerabilities (11 moderate, 1 high) in the build tools of electron-builder 26.18.1 (app-builder-lib, @electron/asar, @electron/universal, dmg-builder, electron-builder-squirrel-windows, electron-winstaller, glob, minimatch, rimraf, tar, temp). They run only on the PC of the developer during npm run dist and are never packed in the installer: npm audit --omit=dev reports 0 vulnerabilities. npm audit fix without --force changes nothing; npm audit fix --force would install electron-builder 24.13.3 (an old major version) and must not be used.

Resolve Before: electron-builder 27 stable (decision 171 Q9 B); checked again in each lot that touches the dependencies

Planned Resolution: Update electron-builder when a version with fixed dependencies is published (npm install --save-dev electron-builder@latest), then npm audit again. Not by overrides of major versions under electron-builder 26 (decision 171 Q9 B: a risk of silent breakage for a small benefit; npm audit --omit=dev gives 0). On 2026-12-15: latest 26.18.0, v26 26.18.1, next 27.0.0-alpha.17 (tar 8, @electron/asar 4, minimatch 11).

---

Identifier: KI-039

Since: 0.1.189

Affected Module: src/schemas/PrinterSchema.ts (Printer Schema, buildVolume), the build plate of the viewport, the check "out of the plate"

Issue: The Printer Schema has a rectangular build plate only (x, y, z). The delta printers have a round bed (FLSUN S1 Pro, T1 Max, V400 Max): with x = y = diameter, a part in a corner would be accepted by SlicyWeb but out of the real bed. They are not in the printer profiles (decision 199, Q14 A).

Resolve Before: A future phase that adds the delta printers

Planned Resolution: A new optional field of the shape of the bed (round, diameter), a round plate drawn in the viewport and a check "out of the plate" for a circle; a new Printer Schema version read by a new version of SlicyWeb only (the old versions refuse an unknown field: the profiles of round beds in a folder of their own, as filament-systems/).

---



# RELEASE CHECKLIST TEMPLATE


Before every release:

[ ] Documentation Updated

[ ] Changelog Updated

[ ] Version Updated

[ ] Tests Passed

[ ] Schema Validated

[ ] Compatibility Verified

[ ] No Critical Bugs

[ ] Release Notes Written

[ ] Impact Analysis Completed

[ ] Documentation Dependencies Reviewed

[ ] Governance Validation Completed


---


# CONTRIBUTION RULE


Every modification affecting:


- Architecture

- Data Schema

- Public APIs

- Project Structure


must include a CHANGELOG update.


---

# GOVERNANCE CHANGE RULE

Changes affecting:

- Architecture
- Domain Ownership
- Dependencies
- Documentation Structure
- Governance Documents

must be recorded in the changelog.

---

# GOLDEN RULE


If a change is important enough to be remembered,

it is important enough to be written in this file.


---


# End Of Document
