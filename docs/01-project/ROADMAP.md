# SlicyWeb SMART SLICER

# PROJECT ROADMAP


Version: 2.10.0

Status: Approved

Priority: Medium



---



# Purpose

This roadmap defines:


- Development phases

- Milestones

- Deliverables

- Validation criteria

- Dependencies


The roadmap is the official project progression guide.

All development must follow this roadmap.

A phase cannot begin until the previous phase is considered stable.


---

# Roadmap Governance

Roadmap evolution must comply with:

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

- Controlled Project Evolution

- Change Governance

- Dependency Governance

- Documentation Governance

- Risk Reduction

- Architectural Consistency

---

# Development Strategy


The project is developed incrementally.


Objectives:

- Reduce bugs

- Avoid large rewrites

- Simplify testing

- Improve maintainability

- Reduce token consumption

- Preserve compatibility


Every phase must produce a usable and testable result.


---

# Phase Governance Rules

Before starting a phase:

1. Verify previous phase stability

2. Verify documentation readiness

3. Verify dependencies

4. Verify ownership impact

5. Verify roadmap alignment

6. Update project documentation if required

A phase must not begin until governance requirements are satisfied.

---

# Global Progression



```text

Phase 0

Foundation

↓

Phase 1

GUI Foundation
Language System
Localization Framework
Translation Loading

↓

Phase 2

3D Rendering Engine

↓

Phase 3

Model Import System

↓

Phase 4

Object Manipulation

↓

Phase 5

Printer Management

↓

Phase 6

Material Management

↓

Phase 7

Model Analysis

↓

Phase 8

Recommendation Engine

↓

Phase 9

Optimization Engine

↓

Phase 10

Cost Estimation

↓

Phase 11

Project Persistence

↓

Phase 12

Target Slicer Export

↓

Phase 13

Advanced Features

↓

Phase 14

Production Release

```

Note:

This roadmap defines functional project milestones and project progression.

Detailed technical implementation sequencing, dependencies, and development order are defined in:

PHASES_IMPLEMENTATION_PLAN.md

---



# PHASE 0

# FOUNDATION


Status: Required

Priority: Critical


---


## Objectives


Create project foundations before writing functional code.


---


## Deliverables

Repository Structure

Folder Organization

Coding Standards

Documentation

Architecture Definition

Project Rules

Development Workflow

Versioning Rules

Data Schema

Undo System

Redo System

History Stack


---



## Validation Criteria


All documentation created.

Folder structure finalized.

Naming conventions approved.

Architecture approved.

---



## Output



Stable development foundation.



---



# PHASE 1

# GUI FOUNDATION



Status:

Mandatory



Priority:

Critical


---


## Objectives


Create entire application shell.

No STL loading.

No analysis.

No recommendations.

Only GUI.

---


## Deliverables

Main Window

Top Menu

Left Panel

Right Panel

Bottom Status Bar

Viewport Placeholder

Theme System

Window Layout

Resizable Panels

Language System

Localization Framework

Translation Loading

---

## Interface Sections

Top Toolbar

Object List

3D Viewport Area

Properties Panel

Notification Area

Status Bar


---


## Validation Criteria

Application starts successfully.

Window resizes properly.

Theme system works.

All panels functional.

Language switching functional.

Localization loading functional.

Translations displayed correctly.


---


## Output

Stable graphical interface.


---


# PHASE 2

# 3D RENDERING ENGINE


Priority:

Critical


---



## Objectives

Create slicer-like 3D viewport.


---



## Deliverables

Grid Bed

Axis Display

Camera Controls

Selection Support

Rendering System

Visibility Control



---



## Camera Features

Orbit

Pan

Zoom

Focus Object

Reset View


---



## View Modes



Perspective


Orthographic

Top

Front

Back

Left

Right

Isometric



---



## Validation Criteria



Stable rendering.

Smooth navigation.

Grid visible.

Axes visible.



---



## Output


Complete 3D viewing environment.



---



# PHASE 3

# MODEL IMPORT SYSTEM



Priority:

Critical



---



## Objectives

Import 3D models.


---



## Supported Formats

STL

3MF



---



## Deliverables

File Import

Validation

Model Loading

Object Registration

Scene Integration



---

## Validation Criteria

Imported files correctly displayed.

Multiple imports functional.

No crashes.



---



## Output

Model loading capability.



---



# PHASE 4

# OBJECT MANIPULATION



Priority:

Critical



---



## Objectives

Allow complete object control.



---



## Deliverables

Move Tool

Rotate Tool

Scale Tool

Duplicate Tool

Delete Tool

Center Tool

Reset Tool



---



## Translation

X

Y

Z



---



## Rotation

X

Y

Z

Step Rotation

Continuous Rotation


---



## Scaling

Uniform

Independent



---



## Validation Criteria

Transformations accurate.

No geometry corruption.

Undo ready architecture.



---



## Output


Full model positioning system.


---



# PHASE 5

# PRINTER MANAGEMENT



Priority:


High



---



## Objectives



Create printer database system.



---



## Deliverables

Local Database

Printer Manager

Profile Loader

Build Volume Visualization

Printer Selection System

Printer Profile Validation

Profile Repository Support


---


## Future Sources

Official Profiles

GitHub Repositories

Manufacturer Profiles



---



## Validation Criteria

Printer changes update scene.

Build plate updates correctly.

Printer data valid.



---



## Output



Printer-aware environment.



---



# PHASE 6

# MATERIAL MANAGEMENT



Priority:


High



---



## Objectives


Create material system.



---



## Deliverables

Material Database

Material Manager

Material Profiles

Material Selection

Validation Rules

Filament Profiles

Manufacturer Profiles

Filament Recommendation Support

---



## Initial Materials



PLA



PLA+



PETG



ABS



ASA



TPU



Nylon



PC



PP



---



## Validation Criteria



Profiles load correctly.



Materials configurable.



---



## Output



Material-aware environment.



---



# PHASE 7

# MODEL ANALYSIS ENGINE


Priority:


Critical


---


## Objectives


Analyze imported models.


---


## Geometry Analysis

Bounding Box

Dimensions

Volume

Surface Area

Mesh Statistics

Object Classification

Confidence Score

Category Detection

---



## Printability Analysis



Overhangs



Bridges



Thin Walls



Small Features



Unsupported Areas



---



## Stability Analysis



Base Area



Center Of Gravity



Height Ratio



Tip Risk



---



## Validation Criteria



Results consistent.



Analysis reproducible.



Large models supported.



---



## Output



Complete model diagnostic engine.



---



# PHASE 8

# AI RECOMMENDATION ENGINE


Priority:


Critical


---


## Objectives


Generate recommended settings.


---


## Inputs

Printer

Material

Filament

Analysis

Object Classification


---


## Outputs


Layer Height

Walls

Top Layers

Bottom Layers

Infill

Supports

Adhesion

Cooling

Retraction

Speed

Warnings

Print Preset

Support Strategy

Confidence Score



---


## Validation Criteria



Settings respect:



Printer limits



Material limits



Analysis constraints



---



## Output



Automatic profile generation.



---



# PHASE 9

# OPTIMIZATION ENGINE


Priority:


High


---


## Objectives


Improve recommendations.


---


## Deliverables

Orientation Optimization

Time Optimization

Material Optimization

Support Reduction

Support Optimization

Preset Optimization

---


## Metrics


Reliability


Quality



Time



Cost



Material Usage



---



## Validation Criteria



Optimization measurable.



Recommendations improved.

Technical Phase 11 (2.2.0, ADR-036 D1): the orientation only (Orientation Optimization, Support Reduction and Support Optimization: the object is turned before supports are added). Time Optimization, Material Optimization and Preset Optimization are measurable only with the estimation of Phase 10 (Cost Estimation; technical Phase 12): they move to Phase 13 (Advanced Features; technical Phase 15).



---



## Output



Advanced recommendation system.



---



# PHASE 10

# COST ESTIMATION



Priority:



Medium



---



## Objectives



Estimate print production cost.



---



## Deliverables



Filament Estimate



Weight Estimate



Time Estimate



Material Cost



Energy Cost



Total Cost



---



## Validation Criteria



Calculations consistent.



Values reproducible.



---



## Output



Production planning information.



---



# PHASE 11

# PROJECT PERSISTENCE



Priority:


High


---



## Objectives


Save and restore projects.


---


## Deliverables


Project Save

Project Load

Auto Save

Recovery System

User Preferences

Scene Persistence

---



## Validation Criteria

Projects perfectly restored.

No data loss.

---

## Output

Long-term usability.

---


# PHASE 12

# TARGET SLICER EXPORT


Priority:


High

---


## Objectives


Export the model and its generated print settings to the target slicer selected by the user.

The target slicer generates the G-Code.

---


## Deliverables


Target Slicer Selection

Settings Mapping (OrcaSlicer, Bambu Studio, PrusaSlicer, Cura)

Export For Slicer (3MF project, INI profile, Cura profile)

Export Validation

Export Report

Export And Generate G-Code (pending decision, DECISIONS.md ADR-024)

---


## Dependencies


Phase 8 - Recommendation Engine

Phase 11 - Project Persistence

---


## Validation Criteria


Exported files open without error in each supported slicer.

Every exported setting has the expected value in the target slicer.

Unsupported settings are reported, never guessed.

---


## Output


Print-ready configuration in the user's slicer.

Reference: SLICER_EXPORT_SPEC.md

---


# PHASE 13

# ADVANCED FEATURES


Priority:


Future

---

## Possible Features


Native G-Code Generation (GCODE_ENGINE_SPEC.md)

Multi Material

Cloud Synchronization

Remote Printers

Webcam Monitoring

Print History

Community Profiles

Profile Marketplace

Machine Learning Assistance

Filament Tracking

Vision Classification

Preset Marketplace

Plugin System

Time, Material and Preset Optimization (2.2.0, ADR-036 D1: moved from Phase 9)

2.3.0 (ADR-041, technical Phase 15, lot 123): first subject in progress: the preset chosen for each object, the values of the user (Custom preset) and the optimization of time and material. The other features of this phase come later, one subject at a time.

2.3.1 (ADR-042, technical Phase 15, lot 126): second subject, the Preset Library (the presets of the user: saved, chosen, updated, renamed, deleted, kept in the project). Then the import and export of profiles, several plates (KI-019) and the object sunk into the plate (KI-021) (decision 137). The Preset Marketplace stays in the Future.

2.3.2 (ADR-043, technical Phase 15, lot 131): third subject, the import and export of profiles: the printers, the filaments and the presets of the user in a file of SlicyWeb (.wyprofiles), to keep, move or give. The profiles of a slicer are not read (KI-023, Phase 16); Community Profiles and the Profile Marketplace stay in the Future.

2.3.3 (ADR-044, technical Phase 15, lot 135): fourth subject, the plates of a 3MF file of Bambu Studio or OrcaSlicer (KI-019): the user chooses the plates to import, each plate keeps its layout. SlicyWeb keeps one build plate. Then the object sunk into the plate (KI-021).

2.3.4 (ADR-045, technical Phase 15, lot 139): fifth and last subject, the object sunk under the plate (KI-021): Position Z can go down; the part under the plate is not drawn, not analyzed, not estimated and not exported (SlicyWeb cuts it at Z = 0 for the 4 slicers). After its closure (lot 140), Phase 15 is Completed.

2.3.5 (technical Phase 15, lot 141): Phase 15 Completed (2026-12-07). Next: Phase 16, Production Release.

---



## Validation Criteria


Defined during implementation.


---


## Output


Professional ecosystem.


---


# PHASE 14

# PRODUCTION RELEASE



Priority:



Critical



---



## Objectives



Prepare release-quality software.



---



## Deliverables



Performance Optimization



Memory Optimization



Full Documentation



Full Testing



User Manual



Installation Packages



Update System



2.4.0 (ADR-046, technical Phase 16, lots 144 and 145): version 1.0 for Windows 10 and 11, in 6 subjects, in this order: dependencies and security; downloaded data signed by Noam (two public keys) and the mapping files of the slicers updated with the profiles; accuracy of the time against Cura (target ±20 %, KI-032); a Windows installer and an update check (nothing installed automatically), downloads from the Releases of noam76tr/slicyweb-releases; Help menu (manual without Internet, release notes, About, three languages); cleaning, performance measured on the PC of Noam, release. Release Candidate: 1.0.0-rc.1 (package.json); Stable: 1.0.0. The reading of the profiles of a slicer waits for the legal review (KI-023), after 1.0; the web version (KI-024) stays outside.

2.4.1 (technical Phase 16, lot 163): Phase 14, Production Release, Completed (2026-12-15): SlicyWeb 1.0.0 published in noam76tr/slicyweb-releases (decision 170).

2.5.0 (ADR-047, technical Phase 17, lot 165): after 1.0, three subjects: the extruder type of 24 printers (profiles only), KI-038 (wait for electron-builder 27), KI-037 (no signature now, research again in June 2027; the Microsoft Store as an idea for later).

2.5.1 (ADR-047, technical Phase 17, lot 167, decision 173): SlicyWeb 1.0.1, with a new key for the signature of the profiles (the password of the first key was lost); SlicyWeb 1.0.0 keeps its profiles but no longer receives new ones.

2.5.2 (technical Phase 17, lot 168, decision 174): Phase 17, After 1.0, Completed (2026-12-17): SlicyWeb 1.0.1 published, the profiles v1.3.0 signed with the new key.

2.6.0 (ADR-048, technical Phase 18, lot 171, decisions 175 and 176): an online version, a site that runs SlicyWeb in the browser of a computer (Chrome and Edge, Firefox with limits), beside the Windows version, with the same code; nothing is sent to a server. Four subjects: foundations, files, what is proper to the site, publication; then SlicyWeb 1.1.0 for Windows and the site. The host and the address are chosen at the publication.

2.6.1 (technical Phase 18, lot 178, decision 184): Phase 18, Online Version, Completed (2026-12-21): SlicyWeb 1.1.0 published for Windows and online at https://slicyweb.pages.dev/ (Cloudflare Pages, decision 183).

2.7.0 (ADR-049, technical Phase 19, lot 181, decisions 185 to 187): targeted supports, expert settings, zero setting in the slicer. From an imported STL or 3MF, the slicer receives everything for the most precise and smooth part; in the slicer only "slice" remains. Five subjects, in this order: File > Import… (lot 179), zero setting (lot 181: one file to import for OrcaSlicer and Bambu Studio, a Cura profile imported once, nothing to copy for PrusaSlicer), targeted supports (only where needed, islands always supported), expert settings (seam, variable layer height, ironing, stronger walls, small parts), orientation (quality of the surfaces). Then SlicyWeb 1.2.0 for Windows and the site.

2.7.1 (technical Phase 19, lot 187, decision 196): Phase 19, Targeted Supports And Expert Settings, Completed (2026-12-27): SlicyWeb 1.2.0 published for Windows and online at https://slicyweb.pages.dev/, with the printer profiles v1.4.0.

2.8.0 (ADR-050, technical Phase 20, lot 189, decisions 198 and 199): multi-material and multi-color. From an imported STL or 3MF, a filament for each object and each part, the painted colors of a 3MF and the multi-material settings, exported to the four slicers. Five subjects, in this order: the number of filaments of the printers and the printer profiles v1.5.0 (lot 189), a filament per object and per part, the painted colors, the multi-material settings, then SlicyWeb 1.3.0 for Windows and the site.

2.9.0 (ADR-050 amendment, technical Phase 20, lot 190, decisions 200 and 201): a sixth subject, the infill adapted to the part (from the analysis, the infill of each object and each part, exported to the four slicers), after the multi-material settings and before SlicyWeb 1.3.0. Subject 1 Completed (profiles v1.5.0 published); subject 2, a filament per object and per part (lot 190).

2.10.0 (ADR-050 amendment, technical Phase 20, lot 191, decision 202): subject 2 Completed (profiles v1.5.1 published); subject 3, the painted colors of a 3MF (lot 191), with the profiles v1.5.2; the answers to the questions of subject 5.



---



## Validation Criteria



No critical bugs.



Documentation complete.



Stable releases.



---



## Output



Version 1.0 Production Ready.



---

# Roadmap Change Rules

Before modifying the roadmap:

1. Identify impacted phases

2. Identify impacted documentation

3. Identify impacted domains

4. Verify dependencies

5. Perform impact analysis

6. Update CHANGELOG.md

7. Validate roadmap consistency

8. Validate governance requirements

---

# Release Strategy



## Alpha



Internal Development



---



## Beta



Feature Complete



---



## Release Candidate



Bug Fixes Only



---



## Stable



Public Use



---



# Version Roadmap



```text

v0.1

Foundation



v0.2

GUI



v0.3

3D Viewport



v0.4

Import System



v0.5

Transformations



v0.6

Printers



v0.7

Materials



v0.8

Analysis



v0.9

Recommendations



v1.0

Target Slicer Export

Stable Release

v1.1

Online Version

v1.2

Targeted Supports, Expert Settings, Zero Setting In The Slicer

```



---



# Success Criteria

The project is successful if:

- Users can import STL and 3MF files

- Multiple objects are supported

- Printers are configurable

- Materials are configurable

- Automatic recommendations are reliable

- Orientation suggestions improve print success

- Project remains modular and maintainable

- New features can be added without major rewrites

- Object classification is reliable

- Support recommendations are reliable

- Preset recommendations improve workflow

- Undo/Redo operations remain stable
- Generated settings are exported correctly to the selected target slicer


---

# Roadmap Governance Validation

Before approving roadmap modifications:

Verify:

- Dependencies validated

- Ownership respected

- Documentation updated

- Impact analysis completed

- Roadmap consistency maintained

- Governance requirements satisfied

Reference:

CHANGE_VERIFICATION_CHECKLIST.md

---

# Golden Rule


Every phase must leave the project in a working state.

Never start a new phase while the previous phase remains unstable.


---


# End Of Document
