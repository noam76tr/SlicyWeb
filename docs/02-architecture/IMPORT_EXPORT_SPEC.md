# SlicyWeb SMART SLICER
# IMPORT EXPORT SPECIFICATION

Version: 3.14.0

Status: Approved

Priority: Medium

---

# Purpose

This document defines the import and export system used by SlicyWeb.

The objective is to standardize:

- Supported file formats
- Import workflows
- Export workflows
- Validation rules
- File integrity checks
- Future format extensions

This document serves as the source of truth for all file exchange operations.

---

# Objectives

The Import Export system must:

- Support industry-standard formats
- Validate imported files
- Prevent invalid data
- Preserve geometry integrity
- Remain extensible
- Support future formats

---

# Import Workflow

```text
User Selects File

↓

File Validation

↓

Format Detection

↓

Parser Selection

↓

Geometry Extraction

↓

Mesh Validation

↓

Scene Integration

↓

Analysis Pipeline
```

---

# Export Workflow

```text
Scene

↓

Validation

↓

Format Serializer

↓

File Generation

↓

Export
```

---

# Supported Import Formats

Version 1:

```text
STL

3MF
```

---

# Planned Future Formats

```text
OBJ

STEP

AMF

PLY

GLTF

GLB
```

---

# STL Import

Purpose:

```text
Industry Standard Mesh Format
```

---

# Supported Types

```text
ASCII STL

Binary STL
```

---

# Extracted Data

```text
Vertices

Triangles

Bounding Box

Mesh Statistics
```

---

# Unsupported STL Data

```text
Materials

Colors

Textures

Metadata
```

---

# Validation Rules

Required:

```text
Valid Header

Valid Triangle Count

Finite Coordinates
```

---

# 3MF Import

Purpose:

```text
Modern Additive Manufacturing Format
```

---

# Extracted Data

```text
Geometry

Units

Object Names
```

3.2.0 (lot 111, PASSATION.md decision 119 of Noam, Q21 A: KI-020 closed): the name of the object of each build item (attribute name, when it is given) becomes the name of the object (DATA_SCHEMA.md, Object Schema: name), as a name given by the user: spaces at the start and the end taken off, 100 characters at most, null when empty or equal to the file name. The other metadata of the 3MF file (author, date, application) are not kept.

---

# Future Support

```text
Materials

Colors

Build Information
```

---

# Validation Rules

Required:

```text
Valid Package Structure

Valid XML

Valid Geometry
```

---

# Format Detection

Detection Order:

```text
File Extension

↓

File Signature

↓

Content Validation
```

---

# File Validation

Before import:

Verify:

```text
File Exists

File Accessible

Non Empty File

Supported Format
```

---

# Geometry Validation

Before loading:

Verify:

```text
Valid Vertices

Valid Triangles

Non Corrupted Mesh

Finite Coordinates
```

---

# Mesh Statistics

Generated During Import

```json
{
  "vertices": 0,
  "triangles": 0,
  "size": 0
}
```

---

# Import Result

```json
{
  "success": true,
  "fileType": "",
  "objectsImported": 1,
  "warnings": []
}
```

---

# Scene Integration

After successful import:

```text
Create Scene Object

↓

Generate Transform

↓

Generate Bounding Box

↓

Register Object

↓

Run Analysis
```

Place of a new object (3.1.0, lot 106, PASSATION.md decision 114 of Noam, Q31 to Q33 A): a new object is placed at the center of the build plate when that place is free. When it would touch an object already on the plate, or be less than the space between the objects from it, it goes to the free place of the plate nearest to the center, found as for Arrange (GUI_SPEC.md, Edit Menu, Arrange). The space is the setting "Space between objects" of the Preferences window (3.3.0, lot 114, ADR-039, Q6 A; layout.objectGap of DATA_SCHEMA.md 3.17.0, 10 mm by default). The objects of one 3MF keep their layout and move together as a block. The objects already on the plate never move; hidden objects are not counted, locked ones are. With no free place, the object goes to the right of the plate and gets the warning of the Plate Check. Without a printer, every place is free. The files of one import are placed one after the other, each one around those before it.

---

# Object Naming

Default:

```text
Source File Name
```

Name given by the user (3.1.0, lot 106, PASSATION.md decision 112 of Noam): an object renamed in the Object Panel shows its name (DATA_SCHEMA.md 3.14.0, Object Schema: name) instead of the file name; the file name is kept (fileName). An empty name gives the file name back. The name is written in the project, never translated.

3MF (3.2.0, lot 111, Q21 A): the name of an object in the 3MF file is its name at import ("Support", "Base" instead of "plate (1)", "plate (2)").

---

# Duplicate Names

Example:

```text
cube.stl

cube.stl

↓

cube (1)

cube (2)
```

The rule applies to every name shown, given or not (lot 106, Q4 A): two objects named "Support" are shown "Support (1)" and "Support (2)", in their order in the scene. The extension is taken off a file name only. The numbers are shown, never written in the project.

---

# Units

Internal Standard:

```text
Millimeters
```

---

# Unit Conversion

Supported:

```text
mm

cm

m

inches
```

3MF files also use micron and foot (3MF Core Specification); they are converted too (3MF Reading). STL files have no unit: their values are millimeters.

---

# Export Formats

Version 1:

```text
WYPROJ
3MF for a target slicer (Phase 14, lot 117: OrcaSlicer and Bambu Studio)
```

---

# Planned Export Formats

```text
STL

3MF
```

---

# Target Slicer Export

Purpose:

Export the model and its generated print settings to the target slicer selected by the user.

The target slicer generates the G-Code.

| Target Slicer | Export Format |
|---------------|---------------|
| OrcaSlicer | 3MF with the settings of each object, plus a filament profile and a process profile to import (lot 117) |
| Bambu Studio | 3MF with the settings of each object, plus a filament profile and a process profile to import (lot 117) |
| PrusaSlicer | 3MF with the settings of each object, imported (not a project); the settings of the whole plate listed in the report, to set by hand (lot 119) |
| Cura | 3MF with the settings of each object, plus a profile of Cura (.curaprofile) to import (lot 118) |

Rules:

- Only validated settings are exported
- A setting the target slicer does not support produces a warning, never a guessed value
- The user's slicer installation and existing profiles are never modified

Reference: PROJECT_SPEC.md, section 4.7, and SLICER_EXPORT_SPEC.md (detailed rules)

3.4.0 (lot 117, ADR-040; PASSATION.md decisions 126 and 128 of Noam): File > Export To Slicer… (Ctrl+E) exports the visible objects of the plate, at their place, with their name and the settings of their recommendation, for OrcaSlicer 2.5 and Bambu Studio 2 (SLICER_EXPORT_SPEC.md 2.1.0, Bambu Family). Three files are written in the folder chosen in the Save dialog: <name>.3mf, <name> - filament.json, <name> - process.json. The 3MF is opened with File > Open Project of the slicer after the two profiles are imported (File > Import > Import Configs). The export is checked before any file is written (Validation Rules; EXP_001 to EXP_016, ERROR_CODES_SPEC.md 2.10.0). Cura (lot 118) and PrusaSlicer (lot 119) follow.

3.5.0 (lot 118, PASSATION.md decisions 129 and 130): Cura 5.13 (SLICER_EXPORT_SPEC.md 2.2.0, Cura Family). Two files: <name>.3mf, with the settings of each object for Cura, and "<name> - SlicyWeb.curaprofile", the settings of the whole plate. The profile is imported with Preferences > Configure Cura… > Profiles > Import, then the 3MF is opened with File > Open File(s)….

3.6.0 (lot 119, PASSATION.md decision 131): PrusaSlicer 2.9 (SLICER_EXPORT_SPEC.md 2.3.0, Prusa Family). One file: <name>.3mf, with the settings of each object in Metadata/Slic3r_PE_model.config, imported with File > Import > Import STL/3MF/STEP/OBJ/AMF… (Ctrl+I); PrusaSlicer centers the objects on its plate and keeps the profiles chosen by the user. No profile is written: PrusaSlicer would fill every missing setting with its factory values. The settings of the whole plate are listed in the report, to set by hand.

A native G-Code engine is not part of the current scope (DECISIONS.md, ADR-006 and ADR-024).

---

# Project Export

Purpose:

Save complete workspace.

---

# Project Components

ProjectManager
ProjectSerializer
ProjectDeserializer
ProjectValidator
WYPROJImporter
WYPROJExporter

---

# WYPROJ Project Lifecycle

Application State
↓
ProjectValidator
↓
ProjectSerializer
↓
WYPROJExporter
↓
.wyproj File

.wyproj File
↓
WYPROJImporter
↓
ProjectDeserializer
↓
ProjectValidator
↓
Application State

Phase 13 (3.2.0, lot 111, ADR-038; PASSATION.md decision 119 of Noam, Q1 to Q22 A):

```text
Window (ProjectService)                Main process (ProjectIPC)
  objects, triangles, analyses,  ──►    ProjectManager.createProject
  recommendations, printer,             (the only creator; validated in
  material, filament                    full) → WYPROJExporter → file
                                        written through a temporary file
                                        of the same folder, renamed at
                                        the end

  scene replaced, history        ◄──    WYPROJImporter (extension, size,
  cleared, profiles chosen              version, JSON, ProjectSchema,
  (Q3 A)                                triangles) → project without
                                        meshData + triangles as numbers
```

- The Windows dialogs, the reading and the writing of the files are done by the main process only. The window never sends a path to write: a project opened or saved is known by a token (SECURITY_SPEC.md, Project Security). Paths read: a number of the list of recent projects, and a .wyproj dropped on the viewport.
- The name of the project is the name of its file, without .wyproj (Q9 A); "Untitled" before the first save (never written).
- A file refused changes nothing in the window (Q16 A).
- Online version (3.11.0, lot 172; ADR-048): the same handlers write and read the same .wyproj (format unchanged, Q12 A): the file chosen in a window of the browser is read into the page, the file written is sent to the file chosen (Chrome, Edge) or downloaded (API_SPEC.md, Online Version Bridge). meshData is written with the same base64 as Node.js (src/utils/Base64.ts): a project saved on the site opens in Windows, and the reverse. The export to the slicers writes the same 1 to 3 files, downloaded. The profile files (.wyprofiles) are handled like the projects (Q15 A).

---

# Includes

```text
Scene

Objects (name, file name, visible, locked)

Transforms

Triangles of each object (meshData, 3.2.0)

Printer (full copy)

Material (full copy)

Filament (full copy)

Preset (always null: chosen for each object, in its recommendation)

Settings (always {})

Analysis

Recommendations
```

Not saved (Q6 A): the selection, the camera, the open tab, the overhangs shown, the history of Undo and Redo, the estimations, the costs (preferences of the user).

Metadata:

```text
"metadata": {
  "application": "SlicyWeb Smart Slicer"
}
```

author is optional (see Metadata Handling): never written by SlicyWeb (3.2.0, Q21 A: SlicyWeb does not know the name of the user, and a file sent to someone must not hold it without the user knowing); a file that has it (text) is accepted.

Project identity, version and dates are stored in the project itself (projectId, projectName, version, createdAt, updatedAt).

A WYPROJ project may contain one or more imported objects.

Supported Sources:

```text
- STL
- 3MF
```

Mixed format projects are supported.

---

# Project Format

Official Extension:

```text
.wyproj
```

---

# Project Schema

The WYPROJ file follows the Project File Schema and the Project Schema of DATA_SCHEMA.md.

```json
{
  "format": "WYPROJ",
  "version": "3.0.0",
  "project": {
    "projectId": "",
    "projectName": "",
    "projectFormat": "WYPROJ",
    "createdAt": "",
    "updatedAt": "",
    "version": "3.0.0",
    "scene": { "objects": [] },
    "settings": {},
    "analysis": {
      "<objectId>": {}
    },
    "recommendations": {
      "<objectId>": {}
    },
    "preset": null,
    "printer": null,
    "material": null,
    "filament": null
  },
  "metadata": {
    "application": "SlicyWeb Smart Slicer"
  }
}
```

Each object of scene.objects holds its triangles (meshData, DATA_SCHEMA.md 3.16.0, Object Schema). A file of 1 000 000 triangles is about 48 MB. A file larger than 500 MB is refused before it is read (PROJ_005).

analysis and recommendations are indexed by objectId (ADR-026, Object Reference Rules in DATA_SCHEMA.md).

In case of conflict, DATA_SCHEMA.md prevails.

---

# Save Operations

Supported:

```text
Save

Save As

Auto Save
```

3.2.0 (lot 111, Q10, Q17 and Q18 A):

- Save (Ctrl+S) writes the file of the project; a project never saved opens Save As. Save As (Ctrl+Shift+S) opens the Windows dialog: the folder of the last project opened or saved, otherwise Documents; the name proposed is the name of the project, otherwise the name of the first object; Windows asks before replacing a file. ".wyproj" is added when it is missing.
- The file is written through a temporary file in the same folder, renamed at the end: an interruption never leaves a file half written. A writing that fails gives PROJ_004; the existing file is not changed.
- projectId and createdAt are kept at each save (Save As included); updatedAt is the time of the save.
- A project opened or saved goes to the top of File > Recent Projects (10 at most, USER_SETTINGS_SPEC.md File Settings).
- Auto Save: every 5 minutes (project.autoSaveInterval), only when the project is modified, a copy is written in the recovery folder of the user data folder (Windows: %APPDATA%\SlicyWeb\recovery), never in the file of the user: autosave.wyproj (a project file) and autosave.json (its description). The copy is removed at a save, at "Don't Save" and at a normal close.

3.7.0 (Phase 15, lot 123, ADR-041, Q12 and Q15 A): each object of the project keeps its print settings (printSettings: the preset chosen or Automatic, and the values changed by the user; DATA_SCHEMA.md 3.22.0). A project written before has none: its objects open with Automatic and no value. The format stays WYPROJ 3.0.0. The export to the slicer writes the values of the recommendation, which already holds the choices of the user (SLICER_EXPORT_SPEC.md: no change).

3.8.0 (Phase 15, lot 126, ADR-042, Q17 A): an object that uses a preset of the user keeps its id (printSettings.userPresetId), and the project keeps a copy of each preset of the user its objects use (userPresets; DATA_SCHEMA.md 3.23.0), as it keeps the printer, the material and the filament. The field is written only when an object uses a preset of the user. At opening: the same id and the same settings here, the preset of the user; other settings, the copy, for this project only, with a message ("Your preset <name> has changed since the project was saved: the copy of the project is used for this project."); missing here (another computer, a preset deleted), the copy, in the group "This project", with a message ("Your preset <name> is not on this computer: the copy of the project is used."). Opening never writes a preset of the user. The format stays WYPROJ 3.0.0. The files of presets to import or export belong to the next subject of Phase 15.

3.12.0 (Phase 19 subject 3, lot 182, ADR-049, decision 187 Q4 A): the project is written in WYPROJ 3.1.0 (format and project.version "3.1.0"); WYPROJ 3.0.0 and 3.1.0 are opened (DATA_SCHEMA.md 3.31.0, WYPROJ Version Rule). 3.1.0 adds two optional fields: the corrections of the zones of support of an object (supportEdits) and the summary of its zones in its analysis (supportZones). A 3.0.0 project opens without conversion; SlicyWeb 1.1.0 refuses a 3.1.0 project with PROJ_003.

---

# Recovery System

Purpose:

```text
Recovery Protection
Project Persistence
Session Recovery
```

3.2.0 (lot 111, Q19 A): at start, when a copy of the automatic save is still there (crash, power cut, forced close), the window asks "SlicyWeb did not close normally. Recover “cube” (saved on 24/11 at 14:32)?": Recover opens the project, marked modified, attached to its file when it had one; Ignore removes the copy. A copy damaged (description or project not valid) is moved to recovery/quarantine/<time>/ with a message, never opened. A normal start shows an empty scene: the last project is not opened by itself.

---

# Import Warnings

Examples:

```text
Large Model Detected

High Triangle Count

Potentially Corrupted Mesh
```

---

# Import Errors

Examples:

```text
Unsupported Format

Invalid Geometry

Corrupted File

Read Failure
```

---

# Import Error Codes

Codes of ERROR_CODES_SPEC.md used by the import (src/importer/StlParser.ts, ThreeMFParser.ts, ImportManager.ts):

| Code | When |
|---|---|
| IMP_001 | Unsupported format: extension other than .stl and .3mf |
| IMP_002 | File larger than the limit of FileValidator (1 GB) |
| STL_001 | The file could not be read (read failure) |
| STL_002 | Empty file; neither binary STL (size = 84 + 50 x triangle count) nor ASCII STL ("solid" with facets) |
| STL_003 | Truncated binary data or triangle count not matching the size; malformed ASCII facet (not 3 vertices); no triangle; coordinate not finite |
| STL_004 | Reserved, not used: no STL format has a version |
| MF_001 | The file could not be read (read failure) |
| MF_002 | Empty file; not a ZIP archive; [Content_Types].xml or _rels/.rels missing; no 3D model relationship, or its part missing |
| MF_003 | Corrupted archive (part larger than its declared size, encrypted part, unknown compression method, duplicate part); invalid XML or UTF-8; DOCTYPE; no model element; invalid number, vertex index or transform; unknown unit; object or model part not found; component cycle or nesting deeper than 32; no build item; no triangle |
| MF_004 | 3MF content over the archive extraction limits (SECURITY_SPEC.md, Archive Extraction Limits) |
| MF_005 | Warning, the file is imported (3.10.0, lot 135): the plates of Bambu Studio or OrcaSlicer cannot be read; all the objects are imported together (Plates Of Bambu Studio And OrcaSlicer) |
| MF_006 | Warning, the file is imported (3.13.0, lot 190): parts that are not printed (modifiers, support blockers or enforcers, negative volumes) were left out (Parts And Filaments Of A 3MF File); MF_005 is shown first when both apply |
| MF_007 | Warning, the file is imported (3.13.0, lot 190): the file uses more filaments than the printer chosen accepts; the parts beyond take the last slot; shown after the other warning of the file |

Every import refusal has a code of ERROR_CODES_SPEC.md (KI-018 resolved in 0.1.44).

The GUI shows a translated message for each code (import.error.<code>), never the technical message.

---

# Import Progress And Placement

The import runs in the renderer; the file is parsed in a Web Worker (DECISIONS.md, ADR-029). Each file shows its progress (reading, then analyzing), then a short confirmation or its error message.

Several files can be chosen or dropped at once; they are imported one after the other.

An import waiting or in progress can be cancelled (Cancel): the reading is aborted or the parser worker is terminated at once, nothing is added to the scene, and the next file starts.

An imported object is centered on the origin and placed on the build plate (lowest point at Z = 0, ADR-028, ADR-029). Its local origin is the center of its bounding box: its position is the place of its center (ADR-031, DATA_SCHEMA.md 3.4.0). Objects may overlap.

A 3MF file gives one object per build item; its objects keep the layout of the file, the group is centered on the origin and its lowest point is at Z = 0 (ADR-030). Each object has its own transform position; the first object is selected.

Object names (Duplicate Names): the names "cube (1)", "cube (2)" are display names; the project keeps the file name of each object (DATA_SCHEMA.md, Object Schema). The objects of one 3MF file share its file name ("plate (1)", "plate (2)") when the file gives no name to its objects; the name of an object in the 3MF file becomes its name (3.2.0, lot 111, Q21 A: KI-020 closed). The other metadata of the 3MF file are not kept.

---

# 3MF Reading

The 3MF import follows the 3MF Core Specification and the Production extension (DECISIONS.md, ADR-030):

| Element | Handling |
|---|---|
| Package | _rels/.rels gives the root model part (3D model relationship) |
| Units | unit of the root model: micron, millimeter (default), centimeter, inch, foot, meter; converted to millimeters |
| Build items | each item becomes one object, with its transform |
| Components | merged into the object of the build item, with their transforms |
| Production extension | a component (or item) with a path attribute references an object of another model part (3D/Objects/*.model, Bambu Studio and OrcaSlicer) |
| Object type "other" | not printed, not imported (for example modifier parts) |
| Mirror transform | triangle order reversed, normals stay outward |
| Mesh Statistics | vertices: vertices of the meshes used by the object; triangles: triangles produced |

Not read: materials, colors, textures, thumbnails, slicer settings (Metadata/), except the plates of Bambu Studio and OrcaSlicer, and since 3.13.0 the parts and the filaments of each object (below).

## Plates Of Bambu Studio And OrcaSlicer

3.10.0 (lot 135, ADR-044; PASSATION.md decision 145 of Noam, answers to lot 134, Q1 to Q19 A; KI-019 resolved). SlicyWeb keeps one build plate: the plates are read at the import only; the export does not change and nothing new is kept in the project.

```text
Part      Metadata/model_settings.config (Bambu Studio, OrcaSlicer);
          PrusaSlicer files are read as before
Read      each <plate>: plater_id (number, whole, from 1), plater_name
          (name, trimmed, 100 characters at most; empty: no name), and
          each <model_instance>: object_id (object of a build item of the
          root model) and instance_id (0: first build item of this
          object, 1: second…); nothing else
Objects   an object on no plate goes with the first plate (lowest
          number); objects without triangles are left out
Plates    only the plates with objects count; one plate or none: the
          file is imported as before (no window)
Window    two plates or more: "This file has N plates" (GUI_SPEC.md,
          Window Of The Plates); the import queue waits for the answer
Import    each plate checked keeps its layout and is placed as one
          group at the free place nearest to the center, one plate after
          the other (Scene Integration); the first object of the first
          plate is selected; the names of the objects do not change
Cancel    nothing imported from this file; the next files go on
Not read  config not valid XML or UTF-8, a plate number not valid or
          twice, an object or an instance unknown, an instance on two
          plates, more than 1000 plates: the plates are ignored, all the
          objects are imported together, warning MF_005
```

The same for File > Import, the Import button and a file dropped on the view. The import stays not undoable; the project becomes modified. Code: src/importer/ThreeMFPlates.ts (pure, in the import Web Worker), ImportManager (chooser of the plates), ImportService, PlateChoiceDialog.

## Parts And Filaments Of A 3MF File

3.13.0 (lot 190, Phase 20 subject 2, ADR-050; decision 199 of Noam, Q20 A). The parts of an object are kept: each component (Bambu Studio, OrcaSlicer) or each volume (PrusaSlicer) is a part, in the order of its triangles (DATA_SCHEMA.md 3.33.0, Object Part Schema), with the slot of its filament. Read in the code of OrcaSlicer 2.5.2 (bbs_3mf.cpp), Bambu Studio master 9d78c04 and PrusaSlicer 2.9.2 (3mf.cpp).

```text
Part      Metadata/model_settings.config (Bambu Studio, OrcaSlicer):
          <object id> with metadata extruder, <part id subtype> with
          name and extruder (the id of the component object), or
          firstid lastid (older files);
          Metadata/Slic3r_PE_model.config (PrusaSlicer): <volume firstid
          lastid> with metadata name, extruder, volume_type, modifier
Printed   subtype normal_part, volume_type ModelPart (or none); the
          others (modifier_part, support_blocker, support_enforcer,
          negative_part, ParameterModifier, SupportBlocker,
          SupportEnforcer, NegativeVolume, modifier 1) are left out with
          their triangles, warning MF_006
Extruder  from 1; 0 or missing: the extruder of the object, then 1
Slots     the project gets the slots of the largest extruder, within the
          printer (Printer tab); an extruder beyond takes the last slot,
          warning MF_007; without a printer, one slot
Parts     2 to 1000 parts with triangles: Object.parts; one part: the
          object has its slot (Object.filamentSlot); more than 1000:
          one part
Not read  config not valid: no parts and no extruders (the file is
          imported as before)
```

The import stays not undoable. Code: src/importer/ThreeMFParts.ts (pure, in the import Web Worker), ThreeMFParser, ImportManager, ImportService, SceneIntegration.

## Painted Colors Of A 3MF File

3.14.0 (lot 191, Phase 20 subject 3, ADR-050; decision 199 of Noam, Q19 A, Q22 A to Q25 A). The painted colors of each triangle are kept (DATA_SCHEMA.md 3.34.0, Object Paint Schema). Read in the code of OrcaSlicer 2.5.2 (bbs_3mf.cpp, TriangleSelector.cpp), Bambu Studio master 9d78c04 and PrusaSlicer 2.9.2 (3mf.cpp, TriangleSelector.hpp).

```text
Paint      attribute paint_color of a triangle (OrcaSlicer, Bambu
           Studio), or slic3rpe:mmu_segmentation (PrusaSlicer): the text
           kept as it is, uppercase (src/scene/PaintCodec.ts)
Text       hexadecimal digits read from the last one; each digit xxyy:
           yy the split sides (children yy + 1, written after), xx the
           state of a leaf; xx = 3: the next digit holds state - 3, 15
           in it: state 18 and more; 1 "4", 2 "8", 3 "0C"
Kept       1 to 4096 characters, a text that reads to its end, states 1
           to 32 (OrcaSlicer Extruder32); otherwise the triangle is not
           painted
Standard   when the file has no settings of a slicer and no paint: the
           colors of the 3MF Core Specification (basematerials,
           displaycolor) and of the Materials Extension (colorgroup,
           color), given to an object (pid, pindex) or to a triangle
           (pid, p1); each color is a filament, in the order of first
           use; the object (or each part) takes its most used color, the
           triangles of another color are painted with it (32 at most)
Filaments  Metadata/project_settings.config (OrcaSlicer, Bambu Studio:
           filament_colour, filament_type) or Metadata/Slic3r_PE.config
           (PrusaSlicer: extruder_colour or filament_colour,
           filament_type): the color of each new slot, and its material
           when a material of SlicyWeb has that category; slot 1 takes
           the color only when the scene was empty with one slot; the
           material of slot 1 never changes
Slots      the slots of the largest state, within the printer; a state
           beyond takes the last slot (MF_007)
Mirrored   a build item or component whose transform has a negative
           determinant: a split triangle keeps only its main color (its
           children would be mirrored), dropped when that is no color
```

The 3D view draws each painted triangle in the color of the slot of its main color (the largest share; the smallest state on a tie) when the object is not selected and not outside the plate, with two slots or more (GUI_SPEC.md). SlicyWeb does not paint (Q25 A). Code: src/scene/PaintCodec.ts (pure), src/importer/ThreeMFColors.ts, ThreeMFParser, ImportManager, ImportService, ObjectRenderer.

---

# Profile Files

3.9.0 (lot 131, ADR-043; PASSATION.md decision 142 of Noam, answers to lot 130, Q1 to Q22 A): the printers, the filaments and the presets of the user are exported in a file of SlicyWeb and imported from such a file. Format: DATA_SCHEMA.md 3.24.0, Profile File Schema (.wyprofiles).

```text
Export   File > Export Profiles… (and Printer > Export Profile,
         Filament > Export Filament): the window lists the profiles of
         the user, all checked; Export… opens the Save dialog of Windows
         (name proposed: "SlicyWeb Profiles", translated); ".wyprofiles"
         is added when missing
Import   File > Import Profiles… (and Printer > Import Profile,
         Filament > Import Filament): Open dialog of Windows; or a
         .wyprofiles file dropped on the viewport (the other files
         dropped with it are imported as models)
```

Rules:

- Only the profiles of the user (source Local Custom) are exported. A profile shipped with SlicyWeb (Official) is never exported, and is refused at import (Q5 A). The price per kg and the color of a filament are exported (Q6 A).
- Nothing is written before the Import window shows each profile: New, Already here (same), Already here (different), or Refused (not valid, profile of SlicyWeb, twice in the file, the limit reached) (Q10, Q13, Q14 A). A profile is "already here" when a profile of the user of the same kind has its id; same or different by its whole content.
- The new and the different profiles are checked. A different profile: "Keep both" (proposed; a new id and "(2)" after the name) or "Replace" (same id, the content of the file) (Q11 A). An added profile whose name is taken gets "(2)", "(3)"…: the model of a printer, the name of a filament (with its brand and color), the name of a preset (50 characters at most) (Q12 A).
- A new profile keeps the id of the file. Each profile is written as a profile entered by the user (Local Custom), through its manager: the PRN, FIL and PRE codes apply to each one; a profile not written is listed by name after the import (Q16, Q17 A).
- A whole file is refused when it cannot be read (PRF_001), has another extension, another format or a newer major version of the format (PRF_002), or is over 5 MB or 300 profiles (PRF_003) (Q13 A). ERROR_CODES_SPEC.md 2.14.0, Profile File Errors.
- 100 printers, 100 filaments and 100 presets of the user at most (decision 142, Q14 A).
- An import is not undoable (UNDO_REDO_SPEC.md: files of the user data folder are out of the history); a Replace marks the project modified when it has objects; the objects that use a profile replaced follow its new content (Q15 A).
- The main process alone opens the dialogs, reads, checks and writes the files; the window knows the file read only by a token (SECURITY_SPEC.md 2.4.0, Profile Files Chosen By The User; API_SPEC.md 2.6.0, ProfileFileIPC Channels).
- The profiles of a slicer (Cura, OrcaSlicer, Bambu Studio, PrusaSlicer) are not read: Phase 16, after the legal review (ADR-032, KI-023).

---

# Security Requirements

The import system must:

```text
Never Execute File Content

Never Execute Embedded Scripts

Never Access External Resources Automatically
```

---

# Performance Requirements

The importer should:

```text
Handle Large Models

Avoid UI Freezes

Provide Progress Updates
```

---

# Metadata Handling

When available:

Store:

```text
Object Name
```

3.2.0 (lot 111, Q21 A): only the name of each object of a 3MF file is kept (3MF Import). The author, the creation date and the application of a 3MF file are not kept: the Object Schema has no field for them. WYPROJ: metadata.application is written; metadata.author is never written.

---

# Compatibility Policy

New formats may be added.

Existing formats must remain supported.

Exception: WYPROJ files of format version 2.0.0 are not supported. They are refused at load (DATA_SCHEMA.md, Project File Schema, WYPROJ Version Rule).

---

# Future Extensions

Reserved:

```text
OBJ Import

STEP Import

AMF Import

GLTF Import

Direct CAD Import

Cloud Import Sources
```

---

# Integration Points

Used By:

```text
IMPORT_MANAGER
STL_IMPORTER
THREEMF_IMPORTER
PROJECT_MANAGER
PROFILE_FILE_IPC
WYPROJ_IMPORTER
WYPROJ_EXPORTER
SCENE_MANAGER
MODEL_ANALYSIS
OBJECT_MANAGER
```

---

# Related Documents

```text
FILE_STRUCTURE.md

ARCHITECTURE.md

DATA_SCHEMA.md

PROJECT_SPEC.md

DECISIONS.md

SLICER_EXPORT_SPEC.md

GCODE_ENGINE_SPEC.md
```

---

# Golden Rule

Imported data must be validated before entering the scene.

Reliability has priority over convenience.

---

# End Of Document
