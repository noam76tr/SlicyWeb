# DATA SCHEMA

Version: 3.34.0

Status: Approved

Priority: Mandatory

---


# Purpose

This document defines every data structure used by the project.

All modules must follow these schemas.

No module may introduce incompatible structures without updating this document.

This document is considered the single source of truth for data modeling.

---

# Schema Governance

All schema modifications must comply with:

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
Protect Data Consistency

Prevent Breaking Changes

Maintain Compatibility

Control Schema Evolution

Protect Domain Boundaries

Standardize Validation
```

---

# Global Rules


## Units

Distances: mm

Temperatures: °C

Speed: mm/s

Acceleration: mm/s²

Weight: g

Length: mm

Volume: mm³

Area: mm²

Angle: degrees

Percentage: 0 to 100

Time: seconds

Cost: local currency

---

# Schema Ownership Rules

Every schema belongs to a domain.


Ownership must follow:

FILE_OWNERSHIP_MATRIX.md

DOMAIN_BOUNDARIES.md


Cross-domain schema modifications require impact analysis.

Ownership must be verified before modifying shared schemas.

---

# Runtime Validation Rules

All runtime validation must use:

```text
Zod Schemas
```

Located in:

```text
src/schemas/
```

Every schema documented in this file must have a corresponding runtime validation schema.

Runtime validation is mandatory for:

```text
User Input
Imported Files
Printer Profiles
Material Profiles
Filament Profiles
Print Presets
Repository Data
RepositorySync Results
Remote Source Data
IPC Requests
IPC Responses
API Requests
API Responses
Project Files
Cache Entries
Error Objects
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

---

# Error Schema

The Error Schema defines the standard structure used by APIs, services, IPC, logging, and user notifications.

```json
{
  "code": "",
  "severity": "",
  "message": "",
  "module": "",
  "timestamp": ""
}
```

Required fields:

```text
code
severity
message
module
timestamp
```

Allowed severity values:

```text
Info
Warning
Error
Critical
```

Error codes must be defined in:

```text
docs/03-development/ERROR_CODES_SPEC.md
```

Error objects must not contain:

```text
Raw Stack Traces
Internal File Paths
Authentication Tokens
Credentials
Sensitive Information
Raw Remote Responses
```

---

# IPC Payload Schema

IPC requests and responses must use validated payloads.

Request structure:

```json
{
  "channel": "",
  "requestId": "",
  "payload": {}
}
```

Response structure:

```json
{
  "channel": "",
  "requestId": "",
  "success": true,
  "data": {},
  "errors": []
}
```

Required fields:

```text
channel
requestId
payload
success
data
errors
```

IPC payloads must be validated before processing.

Invalid IPC payloads must be rejected safely.

---

# Repository Data Schema

Repository data must include source and version metadata.

```json
{
  "id": "",
  "type": "",
  "version": "",
  "source": "",
  "data": {},
  "validated": false
}
```

Required fields:

```text
id
type
version
source
data
validated
```

Types (3.7.0, ADR-032, ADR-033): "printer" (data is a Printer Schema), "material" (data is a Complete Material Schema) and "filament" (data is a Filament Schema). Type "preset" (3.10.0, ADR-035 D4): data is a Print Preset Schema; the presets are shipped in data/presets/ (source Official) and are not synchronized in Phase 10. Type "preset" with source "Local Custom" (3.23.0, ADR-042): data is a User Preset Schema, in the folder presets/ of the user data folder. The files are written with validated false; the loader sets validated only after the schema validation.

Repository data must not be consumed when:

```text
validated is false
The source is unknown
The version is unsupported
The data is incomplete
The data fails schema validation
```

---

# RepositorySync Result Schema

RepositorySync results must distinguish successful synchronization from failure.

```json
{
  "success": true,
  "source": "",
  "repository": "",
  "version": "",
  "data": {},
  "errors": [],
  "synchronizedAt": ""
}
```

Required fields:

```text
success
source
repository
version
data
errors
synchronizedAt
```

RepositorySync results must be validated before they are returned to a Repository.

Invalid synchronization results must not be stored in the cache.

---

# Cache Entry Schema

Cached data must include validation and expiration metadata.

```json
{
  "key": "",
  "dataType": "",
  "data": {},
  "version": "",
  "source": "",
  "validated": true,
  "createdAt": "",
  "expiresAt": ""
}
```

Required fields:

```text
key
dataType
data
version
source
validated
createdAt
expiresAt
```

Cache entries must be rejected when:

```text
The entry is corrupted
The entry is expired
The entry fails validation
The schema version is unsupported
The source is unknown
```

---

# Remote Source Metadata Schema

Remote data must retain information about its origin.

```json
{
  "sourceType": "",
  "sourceName": "",
  "sourceUrl": "",
  "retrievedAt": "",
  "version": "",
  "integrityValidated": false
}
```

Required fields:

```text
sourceType
sourceName
sourceUrl
retrievedAt
version
integrityValidated
```

Allowed source types:

```text
GitHub Repository
Official Manufacturer Source
Verified Community Repository
REST API
Cloud Source
```

Remote source metadata must be validated before remote data is consumed or cached.

---

# Entity Relationship Overview

Printer
↓
Material
↓
Filament
↓
Model
↓
Analysis
↓
Classification
↓
Recommendation
↓
Recommended Profile
↓
Print Preset
↓
Warnings


---


# Printer Schema


```json

{

 "id": "",

 "brand": "",

 "model": "",

 "series": "",

 "manufacturer": "",

 "firmware": "",

 "releaseDate": "",

 "supported": true

}

```


---


# Build Volume Schema


```json

{

 "buildVolume": {

   "x": 256,

   "y": 256,

   "z": 256

 }

}

```


---


# Nozzle Schema


```json

{

 "defaultNozzle": 0.4,

 "supportedNozzles": [

   0.2,

   0.4,

   0.6,

   0.8

 ]

}

```


---


# Extruder Schema


```json

{

 "extruder": {

   "type": "direct_drive",

   "count": 1

 }

}

```


Possible Values


```text

direct_drive

bowden

unknown

```


---


# Motion System Schema



```json

{

 "motion": {

   "maxPrintSpeed": 500,

   "maxTravelSpeed": 500,

   "maxAcceleration": 20000,

   "maxJerk": 20

 }

}

```


Unknown values (3.5.0, ADR-032): each value of motion is a number, or null when the manufacturer does not publish it. null means unknown, never 0; code that uses these values (recommendation, limits, export) handles null explicitly.


---



# Thermal Schema


```json

{

 "thermal": {

   "maxNozzleTemp": 300,

   "maxBedTemp": 110,

   "maxChamberTemp": 60

 }

}

```


Unknown values (3.5.0, ADR-032): each value of thermal is a number, or null when the manufacturer does not publish it (maxChamberTemp is null when no chamber temperature is published). null means unknown, never 0.


---


# Cooling Schema


```json

{

 "cooling": {

   "partFan": true,

   "auxFan": false,

   "chamberFan": false

 }

}

```


---


# Complete Printer Schema


```json

{

 "id": "",

 "brand": "",

 "model": "",

 "series": "",

 "buildVolume": {},

 "defaultNozzle": 0.4,

 "supportedNozzles": [],

 "motion": {},

 "thermal": {},

 "cooling": {},

 "extruder": {},

 "supportedMaterials": [],

 "supportedFilaments": []

}

```


---


# Material Schema



```json

{

 "id": "",

 "name": "",

 "category": "",

 "brand": "",

 "description": ""

}

```


---


# Material Thermal Properties


```json

{

 "temperature": {

   "minNozzle": 190,

   "maxNozzle": 220,

   "minBed": 50,

   "maxBed": 60

 }

}

```


---


# Material Cooling



```json

{

 "cooling": {

   "fanMin": 80,

   "fanMax": 100

 }

}

```



---



# Material Physical Properties



```json

{

 "physical": {

   "density": 1.24,

   "shrinkage": 0.2,

   "warpingRisk": "low"

 }

}

```



---



# Material Print Settings



```json

{

 "recommended": {

   "printSpeed": 80,

   "travelSpeed": 200,

   "retractionDistance": 0.8,

   "retractionSpeed": 35

 }

}

```



---



# Complete Material Schema



```json

{

 "id": "",

 "name": "",

 "category": "",

 "brand": "",

 "description": "",

 "temperature": {},

 "cooling": {},

 "physical": {},

 "recommended": {}

}

```

Material rules (3.7.0, ADR-033):

```text
id, name, category, temperature, cooling, physical and recommended are required; no other field is accepted
brand and description are optional (Material Schema); a shipped material is a family and has no brand
id: lowercase letters, digits and "_" (as "pla")
category is the name of the family (as "PLA"): a name of the Material Families of MATERIAL_PROFILE_SPEC.md
temperature: minNozzle and maxNozzle, minBed and maxBed are numbers in degrees Celsius (min not above max), or null when not published; the four values are required (not null) for a shipped material
Each value of cooling (fanMin, fanMax, percent from 0 to 100), physical (density in g/cm3, shrinkage in percent, warpingRisk low, medium or high) and recommended (speeds in mm/s, retractionDistance in mm) is a number (or a warpingRisk value), or null when it is not published
null means not published, never 0; code that uses these values (recommendation, export, KI-008) handles null explicitly
```

Shipped materials (3.7.0, ADR-033 D2): the ranges of temperature of a shipped material are those of its shipped filaments (Filament Schema, temperature): the smallest minimum and the largest maximum. A single value (fanMin, fanMax, density, shrinkage, warpingRisk, recommended) is the value published by every shipped filament of the family that publishes it, or null when they differ or none publishes it.

---

# Filament Schema

```json
{
  "id": "",
  "brand": "",
  "name": "",
  "material": "",
  "color": "",
  "diameter": 1.75,
  "density": 1.24,
  "pricePerKg": 0,

  "temperature": {
    "minNozzle": 190,
    "maxNozzle": 230,
    "minBed": 35,
    "maxBed": 45
  },

  "manufacturerSettings": {
    "retractionDistance": 0,
    "retractionSpeed": 0,
    "fanSpeed": 0,
    "nozzleTemperature": 0,
    "bedTemperature": 0
  },

  "recommendedProfile": {}
}
```

Filament rules (3.7.0, ADR-033):

```text
All the fields above are required; no other field is accepted
id: lowercase letters, digits and "_" (as "bambu_pla_basic")
brand and name: the brand and the product line, as written by the manufacturer (as "Bambu Lab", "PLA Basic")
material is the family of the filament: the category of a material (as "PLA")
color is a name chosen by the user, or null; a shipped filament is a product line, its color is null
diameter in mm (1.75 or 2.85)
density (g/cm3) and pricePerKg are numbers, or null when not published; pricePerKg of a shipped filament is null (it depends on the country and the seller), the user gives it for their own filaments; its currency is the one of the user preferences (cost.currency, 3.15.0); a price of a shipped filament given by the user is kept in the preferences (cost.filamentPrices), never in the filament (3.15.0, ADR-037)
temperature has the structure of Material Thermal Properties: the ranges published by the manufacturer, in degrees Celsius; each value is a number, or null when not published; the four values are required (not null) for a shipped filament
manufacturerSettings has exactly these five fields: retractionDistance (mm), retractionSpeed (mm/s), fanSpeed (percent), nozzleTemperature and bedTemperature (degrees Celsius); each is a single value published by the manufacturer, or null (a range only is kept in temperature, never turned into a single value)
recommendedProfile stays {}: the recommendation of Phase 10 does not use it (ADR-035; the values of the filament come from temperature and manufacturerSettings)
null means not published, never 0
```

---

# Project File Schema

Native Project Format:

WYPROJ

Project Extension:

.wyproj

Storage Format:

JSON

```json
{
  "format": "WYPROJ",
  "version": "3.0.0",
  "project": {},
  "metadata": {}
}
```

WYPROJ Version Rule:

The WYPROJ format version is 3.0.0 (format and project.version).

Since 3.31.0 (lot 182, Phase 19 subject 3, ADR-049, decision 187 Q4 A): SlicyWeb writes WYPROJ 3.1.0 and opens 3.0.0 and 3.1.0. 3.1.0 only adds fields (Object.supportEdits, Analysis.supportZones): a 3.0.0 file opens as it is, without conversion, and is written as 3.1.0 at its next save. A SlicyWeb older than lot 182 refuses a 3.1.0 file with PROJ_003 ("created by a newer version of SlicyWeb"); a version above 3.1.0 is refused the same way. The error message gives the version of the file and 3.1.0.

Since 3.33.0 (lot 190, Phase 20 subject 2, ADR-050, decision 199 Q16 A): SlicyWeb writes WYPROJ 3.2.0 and opens 3.0.0, 3.1.0 and 3.2.0. 3.2.0 only adds fields (Project.filamentSlots, Object.filamentSlot, Object.parts; Object.paint since 3.34.0, lot 191, in the same 3.2.0 not yet published): a 3.0.0 or 3.1.0 file opens as it is, with one slot (the material and the filament of the project), and is written as 3.2.0 at its next save. SlicyWeb 1.2.0 and older refuse a 3.2.0 file with PROJ_003; a version above 3.2.0 is refused the same way. The error message gives the version of the file and 3.2.0.

A file with another version, or without a version, is refused at load (ERROR_CODES_SPEC.md, PROJ_003 Project Version Mismatch). The error message gives the version of the file and the supported version.

No migration exists from WYPROJ 2.0.0: no 2.0.0 file was distributed.

Phase 13 (3.16.0, lot 111, ADR-038; PASSATION.md decision 119 of Noam, Q1 to Q22 A):

```text
container  exactly format, version, project and metadata; any other
           field refuses the file (PROJ_002)
metadata   { "application": "SlicyWeb Smart Slicer" }; author is
           optional, never written by SlicyWeb (Q21 A), accepted when a
           file has it (text)
version    stays 3.0.0 (Q5 A): no WYPROJ file was ever written before
           phase 13, so meshData (Object Schema) and the scene without
           its selections (Scene Schema) break no file
future     a file of an older version is opened through a conversion,
           written with the version that changes the format; a file of
           a newer version is refused with PROJ_003 ("created by a newer
           version of SlicyWeb")
size       a file larger than 500 MB is refused before it is read
           (PROJ_005)
```

---

# Project Schema


Represents an entire workspace.


```json

{
  "projectId": "",
  "projectName": "",
  "projectFormat": "WYPROJ",
  "createdAt": "",
  "updatedAt": "",
  "version": "",
  "scene": {},
  "settings": {},
  "analysis": {},
  "recommendations": {},
  "preset": null,
  "printer": null,
  "material": null,
  "filament": null,
  "targetSlicer": null,
  "userPresets": []
}

```

Presets Of The User In A Project (3.23.0, lot 126, ADR-042; PASSATION.md decision 138 of Noam, answers to lot 125, Q17 A):

```text
userPresets   a copy of each preset of the user (User Preset Schema) used
              by an object of the scene (printSettings.userPresetId), as
              the project keeps a copy of the printer, the material and
              the filament. Optional: written only when an object uses a
              preset of the user; a project without it is read as
              without copies. 100 copies at most; each id once (PROJ_002
              otherwise). A copy of a preset no object uses is not
              written. The WYPROJ format stays 3.0.0.
Opening       for each copy: the same id and the same settings (name
              apart) in the presets of the user here: the preset of the
              user is used; other settings: the copy, for this project
              only, with a message; missing here: the copy, in the group
              "This project" of the lists, with a message. Opening never
              writes a preset of the user.
```

Target Slicer (3.18.0, lot 116, ADR-040; PASSATION.md decision 126 of Noam, answers to lot 115, Q27 A; PROJECT_SPEC.md 4.7, SLICER_EXPORT_SPEC.md 2.0.0, Project Data):

```text
targetSlicer   the target slicer chosen for this project (Target Slicer
               Values), or null while none was chosen; optional in the
               file: a project written before 3.18.0 (without the field)
               is read with null; the WYPROJ format stays 3.0.0
```

A new project starts with the last target slicer chosen (User Preferences Schema, export.lastSlicer), or null. A change of targetSlicer is a change of the project (it is written in the file, the project becomes modified). The output mode is not stored (one mode, Export For Slicer). The export report is not stored (Q25 A). An export never changes any other field of the project.

Target Slicer Values (3.18.0):

```text
orcaslicer     OrcaSlicer
bambustudio    Bambu Studio
prusaslicer    PrusaSlicer
cura           Cura
```

Any other value refuses the file (PROJ_002). The names of the slicers are not translated (they are product names).

Filaments Of The Project (3.33.0, lot 190, Phase 20 subject 2, ADR-050; decision 199 of Noam, Q16 A, Q18 A; Filament Slot Schema):

```text
filamentSlots  the slots of the filaments of the project, slot 1 first;
               1 to 64 slots. Optional in the file: a project without it
               (WYPROJ 3.0.0 or 3.1.0) is read with one slot, the
               material and the filament of the project, color #B4B8C0
slot 1         its material and filament equal those of the project (the
               Material and Filament sections); PROJ_002 otherwise
rule           the filamentSlot of each object and of each part is at
               most the number of slots (PROJ_002 otherwise)
not language-dependent: the names of the colors of SlicyWeb are
               translated by the window, never written
```

Filament Slot Schema (3.33.0):

```text
color      "#RRGGBB", upper case (the color shown in the viewport and
           given to the slicer)
colorName  the name given by the user (trimmed, 40 characters at most),
           or null: the name of the color of SlicyWeb
material   a full copy of a material (Complete Material Schema), or null
           (not chosen: the export stops, EXP_020)
filament   a full copy of a filament of the family of the material, or
           null
strict: any other field refuses the project (PROJ_002)
```

Colors of SlicyWeb (Q18 A), slot 1 to 8, then again from slot 1: #B4B8C0 gray (the color of the objects), #2E7DD7 blue, #F2C94C yellow, #27AE60 green, #9B51E0 purple, #F2F2F2 white, #333333 black, #EB5757 red.

Analysis And Recommendations Indexing (ADR-026):

analysis and recommendations are indexed by objectId.

```json

{
  "analysis": {
    "<objectId>": {}
  },
  "recommendations": {
    "<objectId>": {}
  }
}

```

Each analysis entry follows the Complete Analysis Schema.

Each recommendation entry follows the Recommendation Schema.

Integrity constraints are defined in Object Reference Rules.

Selection Fields:

printer, material, filament and preset are null while no selection has been made.

A new project starts with these four fields set to null.

null means "not yet selected". It never means "unknown" or "invalid".

Source Of Truth (3.16.0, lot 111, ADR-038, Q3 and Q4 A; ends the Known Duplication of 3.15.0 and PASSATION.md decision 4):

```text
printer    a full copy of the selected printer (Complete Printer Schema),
           or null
material   a full copy of the selected material (Complete Material
           Schema), or null
filament   a full copy of the selected filament (Filament Schema), or
           null; when material is not null, filament.material equals
           material.category
preset     always null: the preset is chosen for each object, in its
           recommendation (Phase 10) and, since 3.22.0, in the
           printSettings of the object (Print Settings Rules)
settings   always {} (no setting of its own yet); any field is refused
scene      its objects only (Scene Schema)
```

At opening (Q3 A): a profile of the same id in the lists of the user, identical to the copy, is selected; a profile of the same id that changed is selected and the recommendations become outdated (rule 11), with a message; an id missing from the lists selects the copy of the project, for this project only (group "This project" of the selector, GUI_SPEC.md), with a message. Opening a project never changes the choices kept in the User Preferences Schema.

Validation (3.16.0): the Project Schema is strict; an unknown field, a duplicate objectId, a filament of another family than the material, or a reference that breaks Object Reference Rules 3 to 5 refuses the file (PROJ_002).

Not saved (Q6 A): the selection of the objects, the camera, the open tab, the display of the overhangs, the history of Undo and Redo, the estimations and the costs.



---



# Scene Schema



```json

{

 "scene": {

   "objects": []

 }

}

```

3.16.0 (lot 111, ADR-038, Q4 A): the scene holds its objects only. scene.printer, scene.material, scene.filament and scene.preset are removed: the selections are those of the Project Schema (Source Of Truth). No WYPROJ file was ever written with them; a file that has them is refused (unknown field, PROJ_002).



---



# Object Schema



```json

{

 "objectId": "",

 "fileName": "",

 "name": null,

 "fileType": "",

 "visible": true,

 "locked": false

}

```

Object Fields (3.14.0, lot 106, PASSATION.md decision 112 of Noam: Q1 to Q18 A):

```text
fileName  name of the source file; never changes (Object Naming,
          IMPORT_EXPORT_SPEC.md)
name      name given by the user, or null when none was given: the name
          shown is then made from fileName (Duplicate Names). Text of
          1 to 100 characters, spaces at the start and the end taken off;
          never equal to fileName (the same text gives null). Any
          language. Two objects may have the same name.
          A project written before 3.14.0 has no name: read as null.
          The WYPROJ format stays 3.0.0: the field is added (ADR-026,
          schema changes are additive).
visible   false: the object is hidden. It is set aside: not drawn, not
          selected by Select All or a rectangle, not checked against the
          build volume, not moved by Arrange, not exported
          (SLICER_EXPORT_SPEC.md); its analysis and its recommendation
          are still computed.
locked    true: the position, the rotation and the scale of the object
          cannot change (no gizmo, Transform section read only, Arrange
          and Optimize Orientation leave it as it is). It can still be
          deleted, duplicated, renamed and hidden.
printSettings
          (3.22.0, ADR-041) the preset chosen by the user (or null,
          Automatic) and the values changed by the user (Print Settings
          Rules, Object In A Project File); since 3.23.0, the preset of
          the user the object uses (userPresetId)
```

Object In A Project File (3.16.0, lot 111, ADR-038, Q2 A):

```json

{

 "objectId": "",

 "fileName": "",

 "name": null,

 "fileType": "stl",

 "visible": true,

 "locked": false,

 "printSettings": { "preset": null, "values": {} },

 "transform": {},

 "geometry": {},

 "mesh": { "vertices": 0, "triangles": 0 },

 "meshData": ""

}

```

```text
transform  Transform Schema
geometry   Model Geometry Schema
mesh       Mesh Statistics Schema; triangles from 1 to 20 000 000
fileType   "stl" or "3mf"
meshData   the triangles of the object: 9 numbers per triangle (the
           3 vertices x, y, z), in millimeters, in the coordinate system
           of the object (relative to its local origin, Transform Rules),
           as 32-bit floating point numbers, little-endian, written in
           base64 (RFC 4648, padded). Its length is the one of
           mesh.triangles x 36 bytes. Every value must be a finite
           number. The normals are not written: they are computed again
           at opening.
```

Every field is required, except printSettings (3.22.0): a project written before 3.22.0 has none and is read with { "preset": null, "values": {} }. Any other field refuses the file (PROJ_002). Size: about 48 MB for an object of 1 000 000 triangles.

Print Settings Of An Object (3.22.0, lot 123, ADR-041; PASSATION.md decision 135 of Noam, answers to lot 122, Q4 to Q15 A and the addition to Q9):

```json

{

 "printSettings": {

   "preset": null,

   "values": {

     "quality": { "layerHeight": 0.24, "wallCount": 2, "topLayers": 4, "bottomLayers": 3 },

     "infillDensity": 10,

     "infillPattern": "gyroid",

     "supports": { "enabled": true, "type": "tree" },

     "adhesion": "brim",

     "temperature": { "nozzle": 215, "bed": 60 },

     "cooling": { "fanSpeed": 100, "minimumLayerTime": 10 },

     "speed": { "outerWall": 60, "innerWall": 120, "infill": 200, "travel": 250 },

     "retraction": { "distance": 0.8, "speed": 35 }

   }

 }

}

```

Print Settings Rules:

```text
preset   the preset chosen by the user: one of the 11 shipped categories
         (Print Preset Categories, never custom), or null for Automatic
         (the preset of the type of the object, PRINT_PRESETS_SPEC.md)
values   only the values changed by the user, with the names of the
         Recommended Profile Schema; every field is optional; an empty
         group is not written. Bounds (RECOMMENDATION_RULES.md 1.3.0,
         Values Of The User):
           quality.layerHeight        0.08 to 0.28 mm
           quality.wallCount          whole number, 1 to 10
           quality.topLayers          whole number, 0 to 20
           quality.bottomLayers       whole number, 0 to 20
           infillDensity              0 to 100 %
           infillPattern              gyroid, lightning, cubic
           supports.enabled           true or false
           supports.type              standard, tree
           adhesion                   none, skirt, brim (never raft)
           temperature.nozzle         at least 150 °C
           temperature.bed            at least 0 °C
           cooling.fanSpeed           0 to 100 %
           cooling.minimumLayerTime   0 to 60 s
           speed.outerWall, innerWall, infill, travel   at least 1 mm/s
           retraction.distance        0 to 10 mm
           retraction.speed           10 to 100 mm/s
         whole numbers: wallCount, topLayers, bottomLayers,
         infillDensity, temperature.nozzle, temperature.bed, fanSpeed
         The limits of the printer and of the material are applied by the
         Recommendation Engine, not stored: the value typed stays in the
         file, the value used is in the recommendation.
Default  { "preset": null, "values": {} } for an object imported
Changes  choosing a preset (or Automatic) removes the values; another
         material or filament removes the values of temperature, cooling
         and retraction (no action of Undo / Redo, a message); each other
         change is one action PRINT_SETTINGS (UNDO_REDO_SPEC.md 2.8.0)
         and makes the project modified
Recommendation
         a change of printSettings makes the recommendation of the object
         outdated, then it is generated again (rule 11); with values, the
         preset of the recommendation is Custom (category custom, the
         settings of the preset it starts from) and its profile holds the
         final values
Validation
         PrintSettingsSchema (Zod) is strict: an unknown field, custom as
         preset, or a value out of its bounds refuses the file (PROJ_002)
userPresetId
         (3.23.0, lot 126, ADR-042; decision 138, Q10 A) optional: the id
         of the preset of the user the object uses (a link, not a copy).
         preset is then the shipped preset of that preset (never null:
         PROJ_002 otherwise) and values the values changed on the object
         over it. The recommendation uses, in this order: the values of
         the object, then those of the preset of the user (its
         temperatures, fan and retraction only with a material of its
         family, Q5 A), then the shipped preset; the preset of the
         recommendation is then custom, named by the preset of the user
         (Q19 A), even without a value changed. Choosing a preset or
         Automatic removes the link; a proposal of the optimization
         applied removes it (Q20 A); Duplicate keeps it (rule 7). A
         preset of the user not found (deleted, another computer without
         the copy of the project) leaves the settings of the object as
         they are: preset and values
```

The WYPROJ format stays 3.0.0: the field is added (ADR-026, schema changes are additive).



---



# Transform Schema



```json

{

 "transform": {

   "position": {

     "x": 0,

     "y": 0,

     "z": 0

   },



   "rotation": {

     "x": 0,

     "y": 0,

     "z": 0

   },



   "scale": {

     "x": 1,

     "y": 1,

     "z": 1

   }

 }

}

```

Coordinate System (DECISIONS.md, ADR-028):

```text
Units: mm
Axes: X to the right, Y to the back, Z up
Origin: center of the build plate, Z = 0 on the plate surface
```

position is expressed in this coordinate system. It does not depend on the printer: the origin of the printer (PRINTER_PROFILE_SPEC.md, Build Plate Origin: Center, Front Left, Custom) is applied only when exporting to the target slicer.

Transform Rules (DECISIONS.md, ADR-031):

```text
Local origin of an object (3.4.0):
  center of the object defined at import: center of the bounding box in X, Y
  and Z of the geometry as imported
  the geometry of the object is stored relative to this point

scale:
  factors along the axes of the object (local axes), applied first

rotation:
  unit: degrees
  sign: right-hand rule; a positive angle turns counterclockwise when seen
        from the positive end of the axis (seen from above, +90 around Z
        turns the X axis onto the Y axis)
  order: around the axes of the build plate (fixed axes), first X, then Y,
         then Z: R = Rz(z) · Ry(y) · Rx(x) (column vectors; Euler order "ZYX"
         of Three.js)
  pivot: the local origin of the object (its center): the object turns
         around its center

position:
  place of the local origin (center) of the object on the build plate
  (coordinate system above); a rotation does not change position X and Y;
  position Z is the height of the center (half the height of an object
  that is not turned)

Point on the plate = position + R · (S · point of the object), S = diag(scale)

Placement on the plate:
  after each change of rotation or scale, the object is placed back on the
  plate: position.z is changed so that the lowest point of the object is at
  Z = 0 (as in Bambu Studio, OrcaSlicer and PrusaSlicer); a change of
  position X or Y alone keeps position.z

Sunk object (3.25.0, lot 139, ADR-045; PASSATION.md decision 148 of Noam,
answers to lot 138, Q1, Q3 to Q7, Q15 A):
  position.z of one object may be lower than "on the plate": the object is
  sunk under the plate by depth = -(lowest Z of the object), and the part
  under the plate is not printed; an object never floats above the plate
  limits: on the plate >= position.z >= on the plate - (height - 0.1 mm):
         at least 0.1 mm of the object stays above the plate; a value out
         of the limits is brought to the nearest limit, without message
  kept by: a move along X or Y, Arrange, the free place, Duplicate
  reset by: a change of rotation or scale, the optimization of the
            orientation (the object is placed back on the plate)
  project: the format does not change (WYPROJ 3.0.0, position.z already
           stored); at the opening, a height out of the limits is brought
           inside them
  printed part: the object cut at Z = 0, the cut closed by a face on the
                plate; analysis, classification, recommendation and
                estimation use it; the Plate Check counts its height, with
                the footprint of the whole object; the export writes it
                (SLICER_EXPORT_SPEC.md, Sunk Objects)
```

supportEdits (3.31.0, lot 182, Phase 19 subject 3, ADR-049; decision 187 of Noam, Q24 and Q25 A; SUPPORT_GENERATION_SPEC.md 1.2.0, Support Zones): the corrections of the user to the zones of support of the object, optional, written only when the user changed a zone.

```text
supportEdits {
  added     keys of the zones left out by SlicyWeb that the user wants
            supported; integers from 0 to 3 x 20 000 000 (the key of a
            zone is its smallest triangle index), 10 000 at most
  removed   keys of the zones chosen by SlicyWeb that the user does not
            want supported; same limits
  basis {   the placement of the object when the corrections were made
    rotation  { x, y, z } in degrees (as transform.rotation)
    scale     { x, y, z } (as transform.scale)
    z         position.z (as transform.position.z: a sunk object)
  }
}
rule: the corrections apply only while rotation, scale and position.z of
      the object are those of basis; otherwise the zones of SlicyWeb apply
      and the window says the corrections no longer apply (Q25 A). They
      are not removed, so that Undo gives them back; "Back to the zones of
      SlicyWeb" removes the field
kept by: a move along X or Y, Arrange, Duplicate (a copy)
strict: any other field refuses the project (PROJ_002)
not language-dependent
```

The WYPROJ format becomes 3.1.0 (WYPROJ Version Rule, 3.31.0): the field is added.

filamentSlot (3.33.0, lot 190, Phase 20 subject 2, ADR-050; decision 199 of Noam, Q17 A): the slot of the filament of the object, from 1; optional, written only when it is not 1. A slot above the number of slots is refused (PROJ_002); in the window, a slot that no longer exists is read as slot 1.

parts (3.33.0, lot 190; Q20 A): the parts of an object of a 3MF file (Object Part Schema), optional, 2 to 1000, one after the other from the first triangle of the mesh; the last part ends at the last triangle (PROJ_002 otherwise). An object with parts takes the slot of each part.

```text
Object Part Schema {
  name           the name of the part in the 3MF file (trimmed, 100
                 characters at most), or null
  triangleStart  first triangle of the part in the mesh of the object
  triangleCount  its triangles, 1 or more
  filamentSlot   the slot of its filament, from 1
}
kept by: Duplicate (a copy), the history (action FILAMENT)
strict: any other field refuses the project (PROJ_002)
```

paint (3.34.0, lot 191, Phase 20 subject 3, ADR-050; decision 199 of Noam, Q22 A to Q24 A): the painted triangles of an object of a 3MF file (Object Paint Schema), optional, written only when a triangle is painted. The text of each triangle is kept as OrcaSlicer, Bambu Studio and PrusaSlicer write it (paint_color, slic3rpe:mmu_segmentation; TriangleSelector.cpp): hexadecimal digits read from the last one, a state n being the slot n. It stays in WYPROJ 3.2.0 (not yet published, decision taken alone in lot 191).

```text
Object Paint Schema {
  triangles  the painted triangles of the mesh (index from 0), 1 or
             more, ascending, each below the number of triangles of the
             mesh
  codes      the text of each painted triangle, same length: digits
             0-9 A-F, 1 to 4096 characters (MAX_PAINT_CODE_LENGTH)
}
written: the states above the last slot are the slot 1 (usedSlot);
         nothing when no triangle is left painted
kept by: Duplicate (the same text), the slot removed (its states take
         slot 1, the later slots one less; outside the history)
not changed by: Move, Rotate, Scale (the triangles stay the same)
strict: any other field, a length that differs, a triangle out of the
        mesh or not in order, a text not valid refuse the project
        (PROJ_002)
```

Conversion at export (3MF build item, transform attribute, row vectors of the 3MF Core Specification: point of the plate = point of the object · M):

```text
m00 m01 m02 m10 m11 m12 m20 m21 m22 m30 m31 m32

3 x 3 part: (R · S) transposed: row r of M is column r of (R · S)
m30 m31 m32: position + offset of the printer origin (PRINTER_PROFILE_SPEC.md,
             Build Plate Origin), applied only at export
mesh: vertices of the object in its own coordinate system (relative to the
      local origin), in millimeters
```



---



# Model Geometry Schema



```json

{

 "geometry": {

   "width": 0,

   "depth": 0,

   "height": 0,

   "volume": 0,

   "surfaceArea": 0

 }

}

```



---



# Mesh Statistics Schema



```json

{

 "mesh": {

   "vertices": 0,

   "triangles": 0

 }

}

```



---



# Stability Analysis Schema



```json

{

 "stability": {

   "contactArea": 0,

   "heightRatio": 0,

   "centerOfGravity": {

     "x": 0,

     "y": 0,

     "z": 0

   },

   "riskScore": 0

 }

}

```



---



# Overhang Analysis Schema



```json

{

 "overhangs": {

   "detected": true,

   "maxAngle": 60,

   "percentage": 25

 }

}

```



---



# Bridge Analysis Schema



```json

{

 "bridges": {

   "detected": true,

   "count": 10,

   "longestBridge": 25

 }

}

```



---



# Thin Wall Schema



```json

{

 "thinWalls": {

   "detected": true,

   "minimumThickness": 0.8

 }

}

```



---


# Complete Analysis Schema


```json

{

 "analysisId": "",

 "objectId": "",

 "status": "generated",

 "dimensions": {

   "width": 0,

   "depth": 0,

   "height": 0

 },

 "geometry": {},

 "mesh": {},

 "stability": {},

 "overhangs": {},

 "bridges": {},

 "thinWalls": {},

 "classification": null

}

```

Analysis Status Values:

```text
generated = Computed for the current geometry, rotation and scale of the object

outdated = The object was rotated or scaled after computation; must be recomputed
```

Analysis Rules (3.9.0, DECISIONS.md, ADR-034):

```text
Frame:
  the object as placed on the build plate: scale and rotation of the
  Transform Schema applied (Point on the plate = R · (S · point of the
  object)), position ignored; axes of the build plate (ADR-028); the lowest
  point of the object at Z = 0 (Placement on the plate)
  a change of position alone does not change the analysis (Object Reference
  Rules, rule 8)

Units:
  lengths mm, areas mm², volumes mm³, angles degrees, percentages 0 to 100

Numbers:
  every number is finite; every number is >= 0, except centerOfGravity x, y
  and z; mesh.vertices, mesh.triangles, bridges.count and riskScore are
  whole numbers;
  maxAngle is at most 90; percentage and riskScore are at most 100

Solid:
  the material is full and homogeneous (no infill at this stage)
```

Fields:

```text
dimensions.width, depth, height:
  size of the object on the build plate along X, Y and Z, in mm (bounding box
  of the placed object)

geometry.width, depth, height:
  the same values as dimensions (Known Duplication below)
geometry.volume:
  volume enclosed by the mesh after scale, in mm³
geometry.surfaceArea:
  sum of the areas of the triangles after scale, in mm²

mesh.triangles:
  number of triangles
mesh.vertices:
  number of distinct vertices (a position shared by several triangles is
  counted once)

stability.contactArea:
  area of the triangles lying on the build plate (facing down, the three
  vertices at Z <= 0.01 mm), in mm²; used for adhesion
stability.centerOfGravity {x, y, z}:
  center of gravity of the solid, relative to the center of the object
  (transform.position), along the axes of the build plate, in mm; it does not
  change when the object is moved
  when the enclosed volume is 0 (flat or open mesh), the center of the
  surface (area weighted) is used
stability.heightRatio:
  dimensions.height divided by the square root of the area of the contact
  hull; 0 when the area of the contact hull is 0
stability.riskScore:
  tip risk, 0 to 100: (heightRatio - 1) x 20, rounded to the nearest whole
  number and limited to 0 and 100; 100 when
  the center of gravity, seen from above, is outside the contact hull, or
  when the area of the contact hull is 0 (no contact, a point or a line)
  levels: AI_ENGINE_SPEC.md (0-20 very low, 21-40 low, 41-60 moderate,
  61-80 high, 81-100 critical)
contact hull (not stored):
  convex hull, seen from above, of the contact points: the vertices at
  Z <= 0.01 mm; an object on legs is stable when its center of gravity is
  inside the hull of its legs, even when its contactArea is small

overhangs (each triangle facing down, triangles lying on the build plate
excluded):
  angle of a triangle: measured from the vertical, 0 = vertical wall,
  90 = flat ceiling (SUPPORT_GENERATION_SPEC.md, Overhang Angle Thresholds)
  maxAngle: the largest angle, 0 when no triangle faces down
  percentage: area of the triangles beyond 45 degrees divided by
    geometry.surfaceArea, x 100
  detected: at least one triangle beyond 45 degrees

bridges:
  flat region: triangles facing down beyond 80 degrees, not lying on the
    build plate, joined by their edges
  support of a region: a part of its border where the next triangle goes
    down (a wall that carries it); a part where it goes up is a free edge
  bridge: a flat region with at least two separate supports; a region with
    one support is an overhang only
  count: number of bridges
  longestBridge: the largest span, in mm; the span of a bridge is the
    shortest distance between two of its supports; 0 when there is no bridge
  detected: count > 0

thinWalls:
  thickness at a point of the surface: distance from this point, towards the
    inside of the object, to the next face met
  minimumThickness: the smallest thickness measured (at most 200 000 points,
    spread over the surface in proportion to the area, the same points at
    each computation), in mm; 0 when no thickness can be measured (open or
    flat mesh)
  detected: minimumThickness below 0.8 mm (two lines of a 0.4 mm nozzle);
    false when no thickness can be measured; it does not depend on the
    selected printer (the comparison with the nozzle is a recommendation,
    RECOMMENDATION_RULES.md, Phase 10)

classification:
  null = not yet classified; otherwise the Object Classification Schema
  (3.10.0, ADR-035): computed with the analysis, in the same Web Worker
```

Known Duplication:

The width, depth and height of the object exist both in dimensions and in geometry. They always have the same values. This duplication is known and is kept: both fields come from the Complete Analysis Schema.

Mesh not closed: when an edge is shared by an odd number of triangles (1 or 3…), the analysis is still computed and stored; volume, center of gravity and thickness are then approximate, and the message ANA_002 (warning, non-blocking) is shown (ERROR_CODES_SPEC.md). An edge shared by 4, 6… triangles (parts touching along an edge) does not open the mesh: the volume stays reliable, and the information ANA_005 is shown in the Analysis section (3.10.1, lot 91, Noam 2026-11-08). An empty or unreadable mesh gives ANA_001 and no analysis.

Validation: AnalysisSchema (Zod) refuses any field that is not in this schema, in the analysis and in each of its parts.

Compatibility: a WYPROJ 3.0.0 file whose analysis has a classification object stays valid. No version of the application before 3.9.0 computed an analysis.

supportZones (3.31.0, lot 182, Phase 19 subject 3, ADR-049; SUPPORT_GENERATION_SPEC.md 1.2.0, Support Zones), optional:

```text
supportZones {
  count     number of zones chosen by SlicyWeb (integer >= 0)
  area      their area, in mm2 (>= 0)
  islands   among them, the zones that start in the air (integer >= 0)
}
```

The summary of the zones chosen by SlicyWeb, without the corrections of the user (Object.supportEdits); the triangles of each zone are computed again with the analysis and never stored. An analysis without supportZones (a project written before lot 182) is valid: the recommendation then uses the rule of RECOMMENDATION_RULES.md before 1.4.0. Strict: any other field refuses the analysis. Written in WYPROJ 3.1.0.

---

# Object Classification Schema

```json
{
  "classification": {
    "category": "",
    "subcategory": "",
    "confidenceScore": 0,
    "detectedFeatures": [],
    "detectedTags": [],
    "classificationVersion": "",
    "source": "automatic"
  }
}
```

category: stored value (Classification Categories).

classificationVersion: version of OBJECT_CLASSIFICATION_SPEC.md applied by the classification.

Classification Rules (3.10.0, DECISIONS.md, ADR-035 D2 and D3):

```text
source:
  automatic = category and confidenceScore computed from the geometry
              (OBJECT_CLASSIFICATION_SPEC.md 1.2.0, Category Rules)
  user      = category chosen by the user for this object
  a classification without source (WYPROJ 3.0.0 file written before 3.10.0)
  is read as automatic

confidenceScore:
  automatic: the confidence of the rule that matched, at most 75;
             0 for unknown
  user: 100

detectedFeatures:
  the measured geometric features, whatever the source, with the names of
  OBJECT_CLASSIFICATION_SPEC.md 1.2.0 (Geometric Features): small, large,
  tall, flat, planar, curved, holes, hollow, open_top, thin_walls; each name
  at most once, in this order

subcategory: "" (no list of subcategories is defined)
detectedTags: [] (no list of tags is defined)

A category chosen by the user is kept when the analysis of the object is
computed again (rotation, scale): only detectedFeatures is computed again.
It is not part of Undo / Redo (UNDO_REDO_SPEC.md). A duplicated object has
no analysis and no classification (Object Reference Rules, rule 7).
```

Compatibility: source is an added field; a WYPROJ 3.0.0 file stays valid, with or without it. No new version of the WYPROJ format.

The confidence level is not stored. It is computed from confidenceScore (OBJECT_CLASSIFICATION_SPEC.md, Confidence Levels).

Not yet classified (3.9.0, ADR-034): the classification of an analysis is null until the object is classified (from 3.10.0, the classification is computed with the analysis, ADR-035). recommendation.classification is the classification of the analysis used: a recommendation is not generated while the classification of the analysis is null (ERROR_CODES_SPEC.md, REC_002 Insufficient Data).


---

# Classification Categories

Supported values (OBJECT_CLASSIFICATION_SPEC.md, Supported Categories):

| Category | Stored Value |
|----------|--------------|
| Figurine | figurine |
| Miniature | miniature |
| Mechanical Part | mechanical_part |
| Gear | gear |
| Bracket | bracket |
| Container | container |
| Vase | vase |
| Enclosure | enclosure |
| Tool | tool |
| Articulated Model | articulated_model |
| Prototype | prototype |
| Structural Part | structural_part |
| Decorative Object | decorative_object |
| Functional Part | functional_part |
| Unknown | unknown |

The category field contains the stored value.

---

# Recommended Settings Schema


```json

{

 "recommendedSettings": {

   "layerHeight": 0.2,

   "wallCount": 3,

   "topLayers": 5,

   "bottomLayers": 5,

   "infillDensity": 15,

   "infillPattern": "gyroid",

   "supportType": "tree",

   "adhesionType": "brim"

 }

}

```

Known Duplication (3.10.0): the Recommended Settings Schema repeats values of the Recommended Profile Schema (quality, infill, supports, adhesion) in a flat form. No module uses it: the recommendation, the WYPROJ files and the export use the Recommended Profile Schema only. This duplication is known; the Recommended Settings Schema is kept until a decision removes it.

---


# Print Preset Schema

```json
{
  "preset": {
    "name": "",
    "category": "",
    "description": "",
    "settings": {},
    "confidenceScore": 0
  }
}
```

confidenceScore: 0 to 100 (PRINT_PRESETS_SPEC.md, Preset Structure).

Preset Settings (3.10.0, ADR-035 D4 and D5):

```json
{
  "settings": {
    "layerHeight": 0.2,
    "wallCount": 3,
    "topLayers": 5,
    "bottomLayers": 4,
    "infillDensity": 15,
    "infillPattern": "gyroid",
    "supportEnabled": false,
    "supportType": "tree",
    "adhesionType": "skirt",
    "printSpeed": 150
  }
}
```

```text
layerHeight in mm; wallCount, topLayers, bottomLayers whole numbers;
infillDensity percentage 0 to 100; printSpeed in mm/s
infillPattern: gyroid, lightning or cubic for the shipped presets
supportType: a Support Type value; it is used only when the geometry
  requires supports (RECOMMENDATION_RULES.md 1.1.0); supportEnabled is false
  for every shipped preset
adhesionType: none, skirt, brim or raft
no fan value: the fan comes from the filament or the material
  (RECOMMENDATION_RULES.md 1.1.0, Temperature And Cooling)
no other field is accepted (PresetSchema, strict)
values of the shipped presets: PRINT_PRESETS_SPEC.md 1.3.0, Preset Values;
their confidenceScore is 100
```

---

# User Preset Schema

A preset of the user (3.23.0, lot 126, Preset Library, ADR-042; PASSATION.md decision 138 of Noam, answers to lot 125, Q3 to Q7 and Q15 A; PRINT_PRESETS_SPEC.md 1.5.0, Preset Library):

```json
{
  "id": "user_0123456789abcdef0123456789abcdef",
  "name": "Mon PLA rapide",
  "basePreset": "draft",
  "family": "PLA",
  "values": {
    "quality": { "wallCount": 4 },
    "infillDensity": 20,
    "temperature": { "nozzle": 215 }
  }
}
```

```text
id          "user_" + 32 hexadecimal digits, chosen by the main process
            (a profile id: a-z, 0-9 and _)
name        1 to 50 characters, any language, spaces at the start and the
            end taken off; two presets of the user never have the same
            name, case ignored; a name equal to a shipped preset is
            allowed; never translated
basePreset  the shipped preset it starts from: one of the 11 categories,
            never custom; for an object on Automatic, the automatic
            preset of that object when it was saved (Q4 A)
family      the family of the material when it was saved (Material
            Families); the values of temperature, cooling.fanSpeed and
            retraction are used only with a material of this family
values      the values changed, same fields and bounds as values of
            Print Settings Rules; {} when none
no description, no other field (UserPresetSchema, strict)
```

Storage (Q15 A): one file per preset in the folder presets/ of the user data folder, a Repository Data Schema envelope of type "preset", source "Local Custom", whose id is the id of the preset, written with validated false. Read and written by the main process only (API_SPEC.md 2.5.0, PresetIPC Channels). A file refused (not valid, the same id or name twice, more than 100) is ignored and reported (PRE_002). 100 presets of the user at most (Q7 A).

---

# Print Preset Categories

Supported values (PRINT_PRESETS_SPEC.md, Preset Categories):

| Category | Stored Value |
|----------|--------------|
| Ultra Quality | ultra_quality |
| High Quality | high_quality |
| Balanced | balanced |
| Draft | draft |
| Fast Prototype | fast_prototype |
| Structural | structural |
| Functional | functional |
| Engineering | engineering |
| Flexible | flexible |
| Miniature | miniature |
| Vase | vase |
| Custom | custom |

The category field contains the stored value.

---

# Category Value Format

Classification categories and print preset categories are stored as lowercase snake_case values (for example structural_part, ultra_quality).

The same values are used in the source code, in WYPROJ files and in API payloads.

They are data values. NAMING_CONVENTIONS.md, Enum Values (PascalCase) applies to the members of TypeScript enums, not to stored values.

A display name is converted to its stored value by writing it in lowercase and replacing spaces with underscores.

---

# Speed Schema


```json

{

 "speed": {

   "print": 80,

   "outerWall": 40,

   "innerWall": 80,

   "infill": 120,

   "travel": 250

 }

}

```



---



# Cooling Settings Schema



```json

{

 "cooling": {

   "fanSpeed": 100,

   "minimumLayerTime": 5

 }

}

```


---



# Retraction Schema



```json

{

 "retraction": {

   "distance": 0.8,

   "speed": 35

 }

}

```

---

# Support Schema

```json
{
  "supports": {
    "enabled": false,
    "type": "tree"
  }
}
```

Support Type values (3.10.0, ADR-035 D5 and D8):

```text
none      = no support
standard  = standard (grid or normal) supports
tree      = tree supports; the only name of the tree supports, also called
            organic supports (SUPPORT_GENERATION_SPEC.md 1.1.0); the
            translation per target slicer is done by the export
            (SLICER_EXPORT_SPEC.md, Enumerations)
```

enabled: true when the geometry requires supports (RECOMMENDATION_RULES.md 1.1.0, Supports And Adhesion). type: the supportType of the preset; none when enabled is false and the preset has no support type.

Compatibility (3.10.0, ADR-035 D8): the fields required, density and overhangThreshold were never written by the application and never accepted by the validation of the recommendations (RecommendationSchema validated enabled and type); the value organic was never produced in a file (no recommendation was ever generated before Phase 10). The schema follows the code; no new version of the WYPROJ format.

---

# Recommended Profile Schema

```json

{
  "recommendedProfile": {
    "preset": {},
    "quality": {},
    "speed": {},
    "cooling": {},
    "retraction": {},
    "supports": {},
    "adhesion": {},
    "temperature": {},
    "infillDensity": 0,
    "infillPattern": "",
    "vaseMode": false,
    "confidenceScore": 0
  }
}
```

Vase Mode (3.18.0, lot 116, ADR-040; PASSATION.md decision 126 of Noam, Q18 A; resolves KI-029): vaseMode is a boolean, true when the preset of the recommendation is Vase (RECOMMENDATION_RULES.md 1.2.0, Vase Mode), false otherwise. It means a continuous spiral wall (one wall, no top layer, no infill), exported to the vase mode of the target slicer (SLICER_EXPORT_SPEC.md 2.0.0). A recommendation stored without vaseMode (written before 3.18.0) is read with the value given by its preset (true for Vase), so that an older project stays valid.

Temperature Settings (3.10.0, ADR-035 D7):

```json
{
  "temperature": {
    "nozzle": 210,
    "bed": 40
  }
}
```

nozzle and bed: degrees Celsius, whole numbers, chosen by the recommendation (RECOMMENDATION_RULES.md 1.1.0, Temperature And Cooling). Both are required. They replace the missing values Nozzle temperature and Bed temperature of SLICER_EXPORT_SPEC.md (Required Data Model Extensions).

adhesion: none, skirt, brim or raft.

Infill Settings:

infillDensity (percentage, 0 to 100) and infillPattern belong to the recommended profile, at the same level as quality.

They are not part of quality.

Export Values:

The target slicer export uses the values of the recommended profile (SLICER_EXPORT_SPEC.md, Settings Mapping).

The preset is the starting point of the recommendation (PRINT_PRESETS_SPEC.md, Golden Rule). The values of preset.settings are never exported.

When a value exists in the recommended profile and in preset.settings (for example infillDensity), the value of the recommended profile is exported.

---

# Recommendation Schema

```json
{
  "recommendation": {
    "recommendationId": "",
    "objectId": "",
    "printerId": "",
    "materialId": "",
    "filamentId": "",
    "analysisId": "",
    "classification": {},
    "recommendedProfile": {},
    "preset": {},
    "warnings": [],
    "confidenceScore": 0,
    "createdAt": "",
    "status": "generated"
  }
}

```

Recommendation Status Values:

```text
generated = Generated from the current analysis of the object

outdated = The analysis of the object is outdated or was recomputed, or the printer, the material, the filament or the category chosen for the object changed (Object Reference Rules, rules 9 and 11); must be regenerated
```

Recommendation Rules (3.10.0, ADR-035 D9 and D11):

```text
printerId, materialId: required; no recommendation is generated without a
  selected printer and a selected material (REC_002)
filamentId: the selected filament, or null when no filament is selected
  (the confidence is reduced, RECOMMENDATION_RULES.md 1.1.0)
classification: the classification of the analysis used (never null)
warnings: Warning Schema; source "recommendation"
confidenceScore: RECOMMENDATION_RULES.md 1.1.0, Confidence; equal to
  recommendedProfile.confidenceScore
```



---



# Object Reference Rules

Reference: ADR-026

```text
1. Every analysis references exactly one object through objectId.

2. Every recommendation references exactly one object through objectId.

3. In the Project Schema, the key of each entry in analysis and recommendations equals the objectId of that entry.

4. Every objectId must exist in scene.objects.

5. recommendation.analysisId must reference the analysis of the same object.

6. Object Removal: when an object is removed from the scene, its analysis and its recommendation are removed.

7. Object Duplication: the copy receives a new objectId. The analysis and the recommendation of the original object are not copied. The copy has no analysis and no recommendation until it is analyzed. The copy keeps the name of the original (3.14.0), is not locked and is visible. The copy keeps the printSettings of the original, as a separate copy (3.22.0, ADR-041, Q13 A), with the link to the preset of the user (3.23.0, ADR-042, Q18 A).

8. Object Transformation: when the rotation or the scale of an object changes (Transform Schema), the status of its analysis and of its recommendation becomes outdated. A change of position X or Y alone does not change the status; a change of position Z (sunk object, 3.25.0, lot 139) makes them outdated.

9. When the analysis of an object becomes outdated or is recomputed, the recommendation of the same object becomes outdated. A recomputed analysis keeps the analysisId of the object, so that rule 5 remains satisfied.

10. An outdated analysis or recommendation must be recomputed before any export. Export is blocked for an object whose recommendation is missing or outdated (SLICER_EXPORT_SPEC.md, error EXP_003). A hidden object (visible false, 3.14.0) is not exported and does not block the export.

11. Selection Change (3.10.0, ADR-035 D11): when the selected printer, material or filament changes, the recommendations of all the objects become outdated; when the category chosen for an object changes (classification.source), the recommendation of this object becomes outdated. They are generated again at once when an analysis up to date, a printer and a material exist; otherwise they stay outdated. The analyses do not change.

12. Project Opening (3.16.0, lot 111, ADR-038, Q7 A): the analyses and the recommendations of a project file are shown as saved, with their status. An analysis up to date is not computed again: only what the file does not hold (triangles beyond 45 degrees, areas of the faces, mesh not closed) is computed, without changing it. An outdated analysis is computed again (rule 9). A recommendation is generated again only when it is outdated, or when the printer, the material or the filament differs from the copy of the project (rule 11). The printSettings of the objects are applied as saved (3.22.0); they do not generate a recommendation up to date again.
```



---



# Warning Schema



```json

{
  "warning": {
    "code": "",
    "severity": "",
    "message": "",
    "source": "",
    "recommendedAction": ""
  }
}

```

Recommendation warnings (3.10.0, ADR-035 D9): code is a code of RECOMMENDATION_RULES.md 1.1.0 (Recommendation Warnings); message is an English reference text, never shown (the interface shows the translation of the code); source is "recommendation"; recommendedAction is "" (no list of actions is defined). A code appears at most once in a recommendation.

---


# Warning Severity


```text

info

low

medium

high

critical

```


---


# Notification Schema


```json
{
  "notification": {
    "id": "",
    "timestamp": "",
    "type": "",
    "severity": "",
    "message": "",
    "source": "",
    "read": false
  }
}
```

---


# Optimization Result Schema

```json

{

 "optimization": {

   "orientationScore": 90,

   "supportReduction": 35,

   "timeReduction": 12,

   "materialReduction": 8

 }

}

```

Optimization Result Rules (3.13.0, ADR-036 D5; AI_ENGINE_SPEC.md 1.1.0, Rules Of Version 1.1.0):

```text
Storage:
  never stored: not in the Project Schema, not in a recommendation, not in
  a WYPROJ file; the result of the optimization is the new rotation of the
  object (Transform Schema); the Optimization Result lives in memory for
  the message of the result only
  one result for each object optimized

orientationScore:
  Orientation Score of the orientation kept (the one applied, or the
  current one when it stays the best), whole number 0 to 100
  (AI_ENGINE_SPEC.md 1.1.0, Orientation Score)

supportReduction:
  fall of the area of the surface beyond 45 degrees (overhangs.percentage)
  between the orientation before and the orientation kept, in % of the
  area before, rounded to the nearest whole number:
    (before - after) / before x 100
  0 when there was no area beyond 45 degrees before, or when the
  orientation is kept; below 0 when the area grows (the stability gained
  more points); at most 100
  the supports are measured as an area, not a volume (no volume is
  defined, ADR-036 D3)

timeReduction, materialReduction:
  orientation: 0 (the orientation does not change the time nor the
  material measured, ADR-036 D1)
  time and material (3.22.0, lot 123, ADR-041, Q25 A): the gain of the
  proposal applied, in % of the current settings, rounded to the nearest
  whole number: (before - after) / before x 100, from the estimation
  (printTime and the volume of plastic); below 0 when it grows. Kept in
  memory for the message "Draft applied: −47 % time, −31 % material"
  only; the result of the optimization is the printSettings of the
  object (Object Schema)

Validation:
  OptimizationSchema (Zod) refuses any other field (strict)
```

Compatibility: no field is added or removed; no change of the WYPROJ format (3.0.0).

---


# Cost Estimation Schema



```json

{

 "cost": {

   "filamentLength": 0,

   "filamentWeight": 0,

   "materialCost": 0,

   "electricityCost": 0,

   "totalCost": 0

 }

}

```


---


# Print Estimation Schema



```json

{

 "estimation": {

   "printTime": 0,

   "layerCount": 0

 }

}

```

Cost Estimation Rules and Print Estimation Rules (3.15.0, ADR-037, Phase 12; answers of Noam to lot 107, Q1 to Q16 A):

```text
Place:
  never stored: not in the Project Schema, not in a recommendation, not
  in a WYPROJ file; computed again from the analysis and the
  recommendation of the object, for each object whose recommendation is
  up to date (status generated); kept in memory only

Without slicing (an estimation, shown with "≈"):
  w (width of a line) = diameter of the nozzle of the printer x 1.0
  (3.26.1, lot 151, KI-032: measured against Cura; 1.1 before)
  areas of the faces of the placed object (Web Worker of the analysis,
  not part of the Analysis Schema): up = faces turned up, down = faces
  turned down (less than 45 degrees from the horizontal), side = the
  others
  walls = side x wallCount x w (the outer wall is one of them)
  top = up x topLayers x layerHeight; bottom = down x bottomLayers x
  layerHeight
  shell = walls + top + bottom, at most geometry.volume (the three parts
  reduced together)
  infill = (geometry.volume - shell) x infillDensity / 100
  volume of plastic = shell + infill
  not counted: supports, brim, skirt, raft
  no estimation when geometry.volume is 0 (mesh not closed)

filamentLength: mm; volume of plastic / (pi x (diameter / 2)^2) of the
  filament of the recommendation; null without a filament
filamentWeight: g; volume of plastic (cm3) x density of the filament;
  null without a filament or without a density

printTime: seconds, whole number:
  length of the lines of a part = its volume / (w x layerHeight)
  outer wall / speed.outerWall + inner walls / speed.innerWall
  + (top + bottom + infill) / speed.infill, times 1.88 (speed factor;
  3.26.1, lot 151, measured against Cura; 1.5 before)
  at least layerCount x cooling.minimumLayerTime
layerCount: height of the placed object / layerHeight, rounded up (at
  least 1)

Costs, in the currency of the preferences (cost.currency), rounded to
its decimals (0 for JPY, 2 for the others):
  materialCost = filamentWeight / 1000 x price per kg; null without a
    weight or a price (price: pricePerKg of a filament of the user, or
    cost.filamentPrices of the preferences for a shipped filament)
  electricityCost = average power of the printer (W) / 1000 x printTime
    (h) x cost.electricityPrice; null without a power or a price
  totalCost = the known costs added; null when both are missing
null means not known, never 0

Several objects (the selection, or the visible objects of the plate):
  printTime and each value added; layerCount = the highest; a value
  missing for one object is missing for the sum
```

Compatibility: no field is added to a project; no change of the WYPROJ format (3.0.0).


---


# Profile File Schema

A file of profiles of the user, to keep, move or give (3.24.0, lot 131, Import And Export Of Profiles, ADR-043; PASSATION.md decision 142 of Noam, answers to lot 130, Q3 to Q5, Q13, Q14 and Q17 A; IMPORT_EXPORT_SPEC.md 3.9.0, Profile Files):

```json
{
  "format": "SlicyWeb Profiles",
  "formatVersion": "1.0.0",
  "applicationVersion": "1.0.0",
  "createdAt": "2026-12-03T10:00:00.000Z",
  "profiles": [
    {
      "id": "user_0123456789abcdef0123456789abcdef",
      "type": "preset",
      "version": "1.0.0",
      "source": "Local Custom",
      "data": { "id": "user_0123456789abcdef0123456789abcdef", "...": "..." },
      "validated": false
    }
  ]
}
```

```text
file                one JSON file, extension .wyprofiles, UTF-8, 5 MB at
                    most; language-neutral (names as typed by the user)
format              always "SlicyWeb Profiles"
formatVersion       version of this format, "1.0.0"; a newer major version
                    refuses the whole file (PRF_002), a newer minor version
                    is read
applicationVersion  version of SlicyWeb that wrote the file (1 to 50
                    characters)
createdAt           ISO 8601 date and time of the export
profiles            0 to 300 profiles (more: PRF_003), kinds mixed; each
                    is the Repository Data Schema envelope of the user
                    data folder:
  type              "printer", "filament" or "preset"
  source            always "Local Custom"; any other source is refused
                    (a profile of SlicyWeb is never imported, Q5 A)
  id                the id of the profile (A-Z, a-z, 0-9, _ and -, 1 to
                    100 characters), equal to data.id
  data              a Printer (Printer Schema), a Filament (Filament
                    Schema) or a preset of the user (User Preset Schema),
                    checked with the strict schema of its kind
  validated         written false
no other field in the header (ProfileFileHeaderSchema, strict)
```

Reading (Q13 A): the header is checked first; then each profile on its own. A profile not valid, of another source or whose kind and id are already met in the file is refused alone, with its reason; the others are read.

Limits (decision 142, Q14 A): 100 printers, 100 filaments and 100 presets of the user at most. A new profile past the limit of its kind is not imported; the Printer Manager and the Filament Manager refuse a 101st profile (PRN_007, FIL_005 with the reason LIMIT, as PRE_005). Profiles already in the user data folder are always loaded.

---


# Repository Schema

```json

{
  "repository": {
    "name": "",
    "type": "",
    "url": "",
    "lastUpdated": "",
    "verified": true
  }
}

```


---


# Cache Schema



```json

{
  "cache": {
    "createdAt": "",
    "expiresAt": "",
    "source": "",
    "version": "",
    "checksum": ""
  }
}

```

Printer profile cache (3.6.0, ADR-032 D5): cache.json of the cache of the SlicyWeb profile repository (cache/printers/ of the user data folder) is this object. source is the repository (noam76tr/slicyweb-profiles), version is the tag of the profiles, checksum is the SHA-256 of their index.json (64 lowercase hexadecimal characters), createdAt is the date of the download and expiresAt the date of the next check (ISO 8601). An expired cache stays usable offline until the next successful check. The cache is used only when cache.json, index.json and each profile file are valid and unchanged.

Material and filament profile caches (3.8.0, ADR-033 D7): the same cache.json, in cache/materials/ and cache/filaments/ of the user data folder, each for its own list; the index.json of a cache is valid only with the type of its list (material-index or filament-index).

Mapping file cache (3.26.0, lot 148, ADR-046 Q11 A): the same cache.json, in cache/templates/ of the user data folder; the files keep their folder (cache/templates/profiles/<family>_family/mapping.json) and the index.json of the cache is valid only with the type template-index. index.json.sig is not kept in a cache: the signature is checked at the download.

---

# Profile Repository Index Schema

index.json of the SlicyWeb profile repository noam76tr/slicyweb-profiles (3.6.0, ADR-032 D5), on its main branch. It names the published tag of the printer profiles and the SHA-256 of each profile file. The application ships a copy in data/printers/index.json, written by npm run profiles:index.

Materials and filaments (3.8.0, ADR-033 D7): the folders materials/ and filaments/ of the same repository each have their own index.json, of the same format, with the type "material-index" or "filament-index"; file is a file name of that folder, and the profile files are read at the tag in that folder. The application ships copies in data/materials/index.json and data/filaments/index.json (npm run profiles:index -- vX.Y.Z materials, or filaments). Each list has its own tag and is checked on its own: a list refused does not change the others. The printer index (root of the repository) does not change.

Mapping files of the slicers (3.26.0, lot 148, ADR-046 Q11 A): the folder templates/ of the same repository has its own index.json, of the same format, with the type "template-index"; each entry is a mapping file (Slicer Mapping Schema) in a folder of its own, as in data/templates/: file is "<family>_family/mapping.json" and id is "<family>_family" (lowercase letters and digits, then "_family"). The application ships a copy in data/templates/index.json (npm run profiles:index -- vX.Y.Z templates). A mapping file is accepted when its family is the one of its id and, when its format is the format of the application, when it is valid with the Slicer Mapping Schema; a file of another format is kept in the cache and never used (Slicer Mapping Schema, format).

Signature (3.26.0, lot 148, ADR-046 Q8 to Q10, KI-025): every index.json of the repository has its index.json.sig next to it, on main (Profile Repository Index Signature Schema). An index without a valid signature is refused.

Filament systems of the printers (3.32.0, lot 189, Phase 20 subject 1, ADR-050; decision 199 of Noam, Q4 A): the folder filament-systems/ of the same repository has its own index.json, of the same format, with the type "filament-system-index"; one file per printer, "<printer id>.json", id the id of the printer (Filament System Schema). The application ships a copy in data/filament-systems/index.json (npm run profiles:index -- vX.Y.Z filament-systems). This folder is never named in the index of the printers: SlicyWeb 1.0 to 1.2 read every line of that index as a printer profile (strict Printer Schema) and would refuse the whole update (SYNC_004). They read only the folders they know, at fixed addresses, and never read filament-systems/ (tests/unit/repositories/OldVersionUpdate.test.ts).

```json
{
  "type": "printer-index",
  "version": "1.0.0",
  "tag": "v1.0.0",
  "profiles": [
    {
      "file": "",
      "id": "",
      "sha256": ""
    }
  ]
}
```

Required fields:

```text
type
version
tag
profiles
profiles[].file
profiles[].id
profiles[].sha256
```

Rules:

```text
type is "printer-index" (root), "material-index" (materials/), "filament-index" (filaments/), "template-index" (templates/) or "filament-system-index" (filament-systems/, 3.32.0), the type of the folder where it is read
version is the version of the index format
tag is the Git tag where the profile files are read: "v" and three numbers, vX.Y.Z (as v1.0.0); each number has 6 digits at most and no leading zero
profiles has 1 to 500 entries; no other field is accepted
file is a file name of the repository folder: letters, digits, "_" and "-", ending with .json; never index.json, never a folder; in templates/ only: "<id>/mapping.json", id being "<family>_family"
id is the id of the profile in this file
sha256 is the SHA-256 of the file, 64 lowercase hexadecimal characters
A file or an id is listed once
```

Version rule: tags are ordered by their three numbers (v1.0.10 is more recent than v1.0.9). The application uses the profiles of the repository only when their tag is the same as, or more recent than, the tag of its own copy (data/printers/index.json, data/materials/index.json or data/filaments/index.json): a list shipped with a new version of the application is never replaced by an older one.

The index is refused, and no profile is used, when its index.json.sig is missing or not valid (3.26.0), when one of these rules fails, when index.json and the profiles exceed 20 MB in all, when a file of the index cannot be read at the tag, or when a file differs from its sha256, fails the Repository Data Schema and the schema of its list (Printer Schema, Complete Material Schema or Filament Schema), is not of the type of the list or of source Official, or has another id (a mapping file: of another family than its id).

---

# Filament System Schema

The number of filaments a printer can use in one print (3.32.0, lot 189, Phase 20 subject 1, ADR-050; decision 199 of Noam, Q3 A to Q11 A). One file per printer in data/filament-systems/ and in filament-systems/ of the profile repository, in the Repository Data Schema envelope (type "filament-system", id = id of the printer, source Official). Never a field of the Printer Schema (Q4 A). The sources are in data/filament-systems/SOURCES.md.

```json
{
  "id": "bambu_x1c",
  "type": "filament-system",
  "version": "1.0.0",
  "source": "Official",
  "data": {
    "printerId": "bambu_x1c",
    "name": "AMS",
    "maxFilaments": 16,
    "requiresAccessory": true,
    "maxFilamentsWithoutAccessory": null
  },
  "validated": false
}
```

Rules:

```text
printerId: the id of the printer profile, the same as the id of the file (lowercase letters, digits and _)
name: the name of the system of the manufacturer (AMS, CFS, QIDI Box...), or null for a printer with
  several toolheads and no accessory (Q10 A)
maxFilaments: the most filaments of one print with the accessories of the manufacturer at their maximum,
  a whole number from 1 to 64, or null when the manufacturer does not publish it; null for a printer with
  several toolheads and no name is never written: it is its extruder.count (Q10 A)
requiresAccessory: true when the accessory is bought separately or in a Combo
maxFilamentsWithoutAccessory: the number published without the accessory (Bambu Lab H2C: 7, Q11 A), or
  null; never more than maxFilaments
No other field is accepted (strict)
A printer without a file prints one filament at a time (Q7 A); a printer of the user (Local Custom) has
  no file: its number is its extruder.count when it has more than one toolhead
A file refused at loading is reported with SCH_001 (ERROR_CODES_SPEC.md); the others are loaded
```

---

# Profile Repository Index Signature Schema

index.json.sig (3.26.0, lot 148; ADR-046, Q8 A, Q9 A since decision 156, Q10 A; KI-025): next to each index.json of the profile repository, on main (index.json.sig, materials/index.json.sig, filaments/index.json.sig, templates/index.json.sig, since 3.32.0 filament-systems/index.json.sig). Written by npm run profiles:sign on the PC of the owner of the repository, in the copies of the project (data/printers/, data/materials/, data/filaments/, data/templates/, data/filament-systems/).

```json
{
  "format": 1,
  "algorithm": "Ed25519",
  "signature": ""
}
```

Required fields: every field shown; no other field is accepted.

Rules:

```text
format is 1
algorithm is "Ed25519"
signature is the Ed25519 signature (64 bytes, in base64: 88 characters ending with "==") of the exact bytes of the index.json next to it, as it is read on main (no change of the end of lines, no other encoding)
the file is 1 KB at most
the signature is valid when the public key of the application accepts it (src/constants/ProfileSigningKey.ts: 32 bytes in base64; an empty key is not set; one key since decision 156)
```

The index is refused (SYNC_004), and the list in use is kept, when index.json.sig is missing (HTTP 404 included: never "not published"), larger than 1 KB, not valid with this schema, or not valid with the key of the application, or when the application has no key.

## Profile Signing Key File

The private key, written by npm run profiles:keygen (3.26.0, lot 148; password: answer of Noam, 2026-12-07; one key since decision 156). It stays outside the project folder and is never sent to GitHub; the application never reads it. Name: slicyweb-profiles.key, in <user folder>/slicyweb-keys; its backup copy goes into a cloud folder or a password manager (DEVELOPER_MANUAL.md, Profile Signing Key).

```json
{
  "format": 1,
  "type": "slicyweb-profiles-signing-key",
  "algorithm": "Ed25519",
  "publicKey": "",
  "kdf": { "name": "scrypt", "N": 131072, "r": 8, "p": 1, "salt": "" },
  "cipher": { "name": "aes-256-gcm", "iv": "", "tag": "" },
  "privateKey": ""
}
```

Rules:

```text
publicKey is the public key of the pair, 32 bytes in base64 (the one written in the application)
privateKey is the private key (PKCS #8, DER), encrypted with AES-256-GCM (iv: 12 bytes, tag: 16 bytes, in base64)
the key of AES-256-GCM is derived from the password (Unicode NFC) by scrypt with N, r, p and salt (16 random bytes, in base64); 32 bytes
the password has 12 characters at least; it is typed at each signature, never stored
a wrong password fails the check of AES-256-GCM: nothing is signed
```

---

# Slicer Mapping Schema

A mapping file of a family of target slicers (3.19.0, lot 117, ADR-040; SLICER_EXPORT_SPEC.md 2.2.0, Template And Mapping Data, Slicer Profile Names): data/templates/bambu_family/mapping.json for OrcaSlicer and Bambu Studio, data/templates/cura_family/mapping.json for Cura (3.20.0, lot 118), data/templates/prusa_family/mapping.json for PrusaSlicer (3.21.0, lot 119). It is shipped with the application, read only, and validated by the main process before any export (SlicerMappingSchema; EXP_005 when it is invalid). It holds names only: names of slicer settings, of slicer values and of slicer profiles, never a value of a slicer profile (PASSATION.md decision 47).

```json
{
  "family": "bambu",
  "format": 1,
  "version": "1.0.0",
  "settings": {
    "object": {
      "layerHeight": "layer_height",
      "wallCount": "wall_loops",
      "topLayers": "top_shell_layers",
      "bottomLayers": "bottom_shell_layers",
      "infillDensity": "sparse_infill_density",
      "infillPattern": "sparse_infill_pattern",
      "supportEnabled": "enable_support",
      "supportType": "support_type",
      "brim": "brim_type",
      "outerWallSpeed": "outer_wall_speed",
      "innerWallSpeed": "inner_wall_speed",
      "infillSpeed": "sparse_infill_speed"
    },
    "process": {
      "travelSpeed": "travel_speed",
      "skirtLoops": "skirt_loops",
      "vaseMode": "spiral_mode"
    },
    "filament": {
      "nozzleTemperature": ["nozzle_temperature", "nozzle_temperature_initial_layer"],
      "fanSpeed": ["fan_min_speed", "fan_max_speed"],
      "minimumLayerTime": ["slow_down_layer_time"],
      "retractionDistance": ["filament_retraction_length"],
      "retractionSpeed": ["filament_retraction_speed"]
    }
  },
  "values": {
    "infillPattern": { "gyroid": "gyroid", "lightning": "lightning", "cubic": "cubic" },
    "supportType": { "tree": "tree(auto)", "standard": "normal(auto)" },
    "brim": { "none": "no_brim", "skirt": "no_brim", "brim": "outer_only" },
    "boolean": { "true": "1", "false": "0" }
  },
  "slicers": {
    "orcaslicer": {
      "versions": ["2.5"],
      "application": "OrcaSlicer-2.5.2",
      "presetVersion": "2.5.2.0",
      "bedTemperature": ["cool_plate_temp", "cool_plate_temp_initial_layer"],
      "printers": {
        "biqu_b1": {
          "printer": "BIQU B1 (0.4 nozzle)",
          "process": "0.20mm Standard @BIQU B1 (0.4 nozzle)",
          "filaments": { "PLA": "Generic PLA @System" }
        }
      }
    },
    "bambustudio": {}
  }
}
```

Required fields: every field shown, in every object (bambustudio has the same fields as orcaslicer); no other field is accepted.

Rules:

```text
family is "bambu" (the files of the Cura and Prusa families: Cura Mapping File and Prusa Mapping File below)
format is the format of the file (3.26.0, lot 148, ADR-046 Q11 A): a whole number; this version of the application reads only the format 1, in the three families
version is the version of the file format: three numbers
settings.object: the names of the settings of each object (Settings Of Each Object)
settings.process: the names of the common settings of the process profile; since 3.30.0 (lot 181, decision 187 Q21 A) no process profile is written: the entries stay in the file (format 1 unchanged) and are not used; the vase mode of the whole plate is written in the 3MF instead (SLICER_EXPORT_SPEC.md 2.6.0)
settings.filament: the names of the common settings of the filament profile; one value of SlicyWeb is written in every name of its list
values.infillPattern: the infill patterns of SlicyWeb (Print Preset Schema) and their names in the slicer; a pattern missing is not exported (EXP_008)
values.supportType, values.brim, values.boolean: the names of these values in the slicer
a setting name: lowercase letters, digits and "_", starting with a letter, 80 characters at most
slicers: one entry per slicer of the family (orcaslicer, bambustudio: Target Slicer Values)
versions: the versions covered, as "2.5" (every 2.5.x) or "2" (every 2.x), at least one (SLICER_EXPORT_SPEC.md, Rule V2)
application: the Application mark written in the 3MF, "OrcaSlicer-" or "BambuStudio-" then the version
presetVersion: the version written in the profiles, four numbers
bedTemperature: the names of the bed temperature of every plate type of the slicer, at least one
printers: by id of a printer of SlicyWeb (Printer Schema); a printer missing has no profile name (EXP_016)
printer, process: the names of the system printer profile and of the process profile of the slicer (since 3.30.0, the process the report asks to choose), 1 to 200 characters, without control character, " < > or &
filaments: by material family (PLA, PETG, ABS, ASA, TPU: the category of the material in capitals); a family missing has no generic filament (EXP_016)
```

Where each name was read, and when: data/templates/SOURCES.md.

Downloaded mapping files (3.26.0, lot 148, ADR-046 Q11 A): the same files are published in templates/ of the profile repository (Profile Repository Index Schema) and kept in cache/templates/ (Cache Schema). For each family, an export reads the downloaded file when the cache is valid, not older than data/templates/index.json, and the file is valid with this schema (format 1 included); otherwise the file of data/templates/. A file downloaded is used from the next export. A change of the files exported (the format of a 3MF, as in lot 142) still needs a new version of the application, and a new format number when the schema changes.

## Cura Mapping File

3.20.0 (lot 118, PASSATION.md decisions 129 and 130; SLICER_EXPORT_SPEC.md 2.2.0, Cura Family): data/templates/cura_family/mapping.json, validated by CuraMappingSchema (EXP_005 when it is invalid). Same rules as above, except:

```json
{
  "family": "cura",
  "format": 1,
  "version": "1.0.0",
  "settings": {
    "object": {
      "wallCount": "wall_line_count",
      "topLayers": "top_layers",
      "bottomLayers": "bottom_layers",
      "infillDensity": "infill_sparse_density",
      "infillPattern": "infill_pattern",
      "supportEnabled": "support_enable",
      "printSpeed": "speed_print",
      "outerWallSpeed": "speed_wall_0",
      "innerWallSpeed": "speed_wall_x",
      "infillSpeed": "speed_infill"
    },
    "plate": {
      "layerHeight": "layer_height",
      "supportType": "support_structure",
      "adhesion": "adhesion_type",
      "skirtLines": "skirt_line_count",
      "vaseMode": "magic_spiralize",
      "travelSpeed": "speed_travel",
      "nozzleTemperature": ["material_print_temperature", "material_print_temperature_layer_0"],
      "bedTemperature": ["material_bed_temperature", "material_bed_temperature_layer_0"],
      "fanSpeed": ["cool_fan_speed_min", "cool_fan_speed_max"],
      "minimumLayerTime": ["cool_min_layer_time"],
      "retractionDistance": ["retraction_amount"],
      "retractionSpeed": ["retraction_speed"]
    }
  },
  "values": {
    "infillPattern": { "gyroid": "gyroid", "lightning": "lightning", "cubic": "cubic" },
    "supportType": { "tree": "tree", "standard": "normal" },
    "adhesion": { "none": "none", "skirt": "skirt", "brim": "brim" },
    "boolean": { "true": "True", "false": "False" }
  },
  "slicers": {
    "cura": {
      "versions": ["5.13"],
      "settingVersion": 27,
      "printers": {
        "biqu_b1": {
          "printer": "Biqu B1",
          "definition": "biqu_base",
          "qualityType": "standard",
          "plateShifted": false
        }
      }
    }
  }
}
```

Rules:

```text
family is "cura"
settings.object: the settings Cura accepts for one model (settable_per_mesh
  in fdmprinter.def.json of Cura 5.13.0), written in the 3MF
settings.plate: the settings of the whole plate, written in the profile
  (.curaprofile); one value of SlicyWeb is written in every name of a list
values.adhesion: the adhesion types of SlicyWeb except raft (never
  exported) and their names in Cura
slicers: one entry, cura
settingVersion: the setting_version written in the profile (27 for Cura
  5.13), a whole number from 1 to 1000
printers: by id of a printer of SlicyWeb; a printer missing has no
  definition in Cura (EXP_016)
printer: the name of the printer in Cura, shown in the report (1 to 200
  characters, without control character, " < > or &)
definition: the id of the quality definition in Cura (a setting name)
qualityType: a quality type of that definition: letters, digits, "_" and
  spaces, 80 characters at most
plateShifted: true when Cura shifts the objects by more than 2 mm, because
  its plate has another size than the build volume of SlicyWeb (EXP_017;
  SLICER_EXPORT_SPEC.md 2.2.0, Placement Of The Objects)
```

No size and no value of Cura is kept (decision 47, decision 130 of Noam): plateShifted is a yes or no, decided when the file is made.

## Prusa Mapping File

3.21.0 (lot 119, PASSATION.md decision 131; SLICER_EXPORT_SPEC.md 2.3.0, Prusa Family): data/templates/prusa_family/mapping.json, validated by PrusaMappingSchema (EXP_005 when it is invalid). Same rules as the Bambu family, except:

```json
{
  "family": "prusa",
  "format": 1,
  "version": "1.0.0",
  "settings": {
    "object": {
      "layerHeight": "layer_height",
      "wallCount": "perimeters",
      "topLayers": "top_solid_layers",
      "bottomLayers": "bottom_solid_layers",
      "infillDensity": "fill_density",
      "infillPattern": "fill_pattern",
      "supportEnabled": "support_material",
      "supportType": "support_material_style",
      "brim": "brim_type",
      "outerWallSpeed": "external_perimeter_speed",
      "innerWallSpeed": "perimeter_speed",
      "infillSpeed": "infill_speed"
    }
  },
  "values": {
    "infillPattern": { "gyroid": "gyroid", "lightning": "lightning", "cubic": "cubic" },
    "supportType": { "tree": "organic", "standard": "grid" },
    "brim": { "none": "no_brim", "skirt": "no_brim", "brim": "outer_only" },
    "boolean": { "true": "1", "false": "0" }
  },
  "slicers": {
    "prusaslicer": {
      "versions": ["2.9"],
      "version3mf": 1
    }
  }
}
```

Rules:

```text
family is "prusa"
settings.object: the settings PrusaSlicer accepts for one object
  (PrintObjectConfig and PrintRegionConfig of PrusaSlicer 2.9.2), written
  in Metadata/Slic3r_PE_model.config of the 3MF; there is no
  settings.plate: the settings of the whole plate are not written, they
  are those of the profiles of PrusaSlicer chosen (3.30.0, lot 181,
  decision 187 Q23 A; until lot 180 they were listed in the report,
  manualSettings of the Export Report, which now holds at most the vase
  mode)
values.brim: the brim of each object for the adhesion of SlicyWeb (none,
  skirt: no brim; the skirt is for the whole plate); raft is never
  exported (EXP_007)
slicers: one entry, prusaslicer
version3mf: the value of the metadata slic3rpe:Version3mf of the 3MF, a
  whole number from 1 to 2 (1 for PrusaSlicer 2.9: the transforms of the
  build items are kept)
```

No printer table: no profile of PrusaSlicer is named, the user chooses them in PrusaSlicer (EXP_016 is never given).

---

# Application Update Schema

The search for a new version of SlicyWeb (3.27.0, lot 154, ADR-046 subject 4; decision 160 of Noam, Q5, Q6, Q8 A). Read in the main process (src/schemas/AppUpdateSchema.ts, src/repositories/AppUpdateCheck.ts); SECURITY_SPEC.md, Application Update Check.

## Latest Version File

The file latest.json at the root of the branch main of the public repository noam76tr/slicyweb-releases, read at https://raw.githubusercontent.com/noam76tr/slicyweb-releases/main/latest.json (lot 154 v5, Q5 B, decision 163; until then the GitHub API releases/latest, which allows only 60 requests per hour per address). Written by the developer at each new version (DEVELOPER_MANUAL.md, Publish A Version). Other fields are allowed and ignored.

```json

{

 "format": 1,

 "version": "1.0.1",

 "url": "https://github.com/noam76tr/slicyweb-releases/releases/tag/v1.0.1"

}

```

format: 1. version: a version X.Y.Z (an optional "v" first is read), with an optional pre-release part ("-rc.1": letters, digits and dots); each number has 1 to 6 digits, without a leading zero. url: 300 characters at most, starting with https://github.com/noam76tr/slicyweb-releases/releases/, followed only by letters, digits, ".", "_", "/" and "-". 64 KB at most. A file that fails one rule is refused.

Versions are compared as in Semantic Versioning 2.0.0 (section 11): 1.0.0-rc.1 is older than 1.0.0. A version with a pre-release part is never proposed (Q6 A).

## Update Check Result

The result of a search (channel update:check, API_SPEC.md): status is one of:

- available: a newer version; version (X.Y.Z, without "v") and url (html_url) are given;
- upToDate: no newer version;
- notPublished: slicyweb-releases or its latest.json does not exist (HTTP 404; Q8 A);
- limited: a limit of the server is reached (HTTP 429, or 403 with X-RateLimit-Remaining 0 or a Retry-After); minutes (1 to 1440) is the wait: Retry-After, otherwise X-RateLimit-Reset minus now, rounded up, otherwise 60 (lot 154 v5);
- serverError: the server answered another HTTP status than 200 and 404 (and not a limit); code is the status (100 to 599); the message gives it and never speaks of the Internet connection (lot 154 v5);
- unreachable: no answer (network failure), or 15 seconds passed;
- refused: an answer over 64 KB, not JSON, or not valid with the Latest Version File;
- skipped: the search at start was not made, the last one is less than 24 hours old.

current is always the version of the application (from package.json, written at the build).

## Update Check State File

update-check.json, in the user data folder: the time of the last search, written by the main process after each search except an unreachable, limited or serverError one (lot 154 v5). A missing or invalid file, or a time in the future, means no search yet.

```json

{

 "checkedAt": "2026-12-10T10:00:00.000Z"

}

```


---


# Help Files

The texts of the Help menu (3.28.0, Phase 16 subject 5, lot 157, ADR-046; decision 165 of Noam, Q6, Q10, Q11, Q13 A). Shipped with the application, read without Internet.

## Help File

public/help/<language>/manual.md and public/help/<language>/release-notes.md, for en, fr and he; UTF-8, 256 KB at most, read by src/utils/HelpMarkdown.ts. A small part of Markdown only:

```text
# Title                the title of the file (the first one)
## Title {#id}         a section: one line of the table of contents, shown alone;
                       id: letters, digits, . _ - (section-<n> without {#id})
### Title              a heading inside a section
text lines             a paragraph (the lines that follow each other are joined)
- item, * item         a list; 1. item: a numbered list; a line indented by two
                       spaces or more continues the item
**bold**               bold
[text](#id)            a link to the section id; [text](another address): the
                       text alone, never a link
```

Nothing else: an HTML tag is shown as typed, no image, no table. The manual has the same 11 sections, with the same ids, in the three languages: install, printer, import, analysis, export, project, profiles, shortcuts, online, privacy, faq (online and privacy: 3.29.0, lot 174, decision 175 Q8 A). The release notes have one section per version, the newest first, titled "SlicyWeb X.Y.Z" with the id vX.Y.Z, the same in the three languages; the English text of a version is the text of its GitHub release.

## Open-Source Components File

licenses/third-party.json in the built window (dist/renderer/), written by npm run build (scripts/build/third-party-licenses.mjs): the production dependencies of package.json, the packages they need, and Electron.

```json
{
  "format": 1,
  "packages": [
    {
      "name": "three",
      "version": "0.186.1",
      "license": "MIT",
      "text": "The MIT License ..."
    }
  ]
}
```

name, version: those of the package.json of the package; license: its SPDX expression, only MIT, ISC, BSD-2-Clause, BSD-3-Clause, Apache-2.0, OFL-1.1, 0BSD, Unlicense (with OR and AND); text: its licence file (LICENSE, LICENCE, COPYING, with or without extension), or, for a package that declares MIT without a file, the MIT text with its author. An unknown licence or no text stops the build. Sorted by name. The file of the site (dist/web/licenses/third-party.json, npm run build:web) has no Electron, which the site does not ship (3.29.0, lot 174, Q29 A). The window refuses a file with another format or a field out of these rules.

## Last Version File

last-version.json, in the user data folder: the version of the last start, written by the main process at each start of another version.

```json
{
  "version": "1.0.0"
}
```

A version older than the one started means a first start of a newer version: the bar "SlicyWeb X is installed." (Q11 A). No file (a first installation), an invalid file or a version that cannot be read: no bar. Versions are compared as the Latest Version File.

## Online Version Files

Files of the site of the online version only (3.29.0, lot 174; DECISIONS.md, ADR-048), in /userData of the page (IndexedDB of the site, never on disk). Windows never writes them.

web-license.json: the user licence accepted (decision 175 Q28 A), written by "I accept" of the licence page (src/web/LicenseGate.ts).

```json
{
  "version": 2,
  "acceptedAt": "2026-12-20T10:00:00.000Z"
}
```

version: the text version of the licence accepted (integer, 1 or more; LICENSE_TEXT_VERSION of src/utils/LicenseText.ts); acceptedAt: ISO 8601 time, 64 characters at most. No other field. A missing or invalid file, or a version lower than the current text version, shows the licence again.

web-storage.json: the browser was asked once to keep the data of the site (lot 171, Q19 A; src/web/WebMain.ts).

```json
{
  "askedAt": "2026-12-19T10:00:00.000Z",
  "persisted": true
}
```

A file that exists, whatever its content, means the browser is not asked again. The question is asked after "I accept" of the licence and never awaited (3.29.1, lot 177 v3): SlicyWeb starts whatever the answer; the file is written once the browser answered (persisted false when refused or failed), so a question never answered is asked again at the next visit.

localStorage of the site, key slicyweb.downloadNotice: "hidden" once "Don't show again" of the notice "Save downloads the project" is checked (Firefox, Safari; Q11 A); any other value or no key: the notice is shown at the first save of a visit. Not a file: the window of SlicyWeb reads it, the handlers never do.

---


# User Preferences Schema


```json

{

 "preferences": {

   "theme": "dark",

   "language": "en",

   "units": "metric",

   "printer": {

     "defaultPrinter": null,

     "autoloadLastPrinter": true,

     "autoCheckProfiles": true

   },

   "material": {

     "defaultMaterial": null,

     "defaultFilament": null,

     "autoloadLastMaterial": true

   },

   "cost": {

     "currency": "EUR",

     "electricityPrice": null,

     "printerPower": {},

     "filamentPrices": {}

   },

   "project": {

     "autoSave": true,

     "autoSaveInterval": 300

   },

   "files": {

     "recentProjects": []

   },

   "layout": {

     "objectGap": 10

   },

   "export": {

     "lastSlicer": null,

     "curaProfiles": []

   },

   "updates": {

     "autoCheck": true

   }

 }

}

```

project (3.16.0, lot 111, ADR-038, Q18 A; USER_SETTINGS_SPEC.md Project Settings): autoSave is a boolean, true by default: a copy of the project modified is written in the recovery folder of the user data folder (never in the file of the user). autoSaveInterval is the time between two copies, in seconds, an integer from 5 to 3600, 300 by default. Each field is read on its own; an invalid one takes its default value. Not shown in the GUI yet (Preferences window, later).

layout (3.17.0, lot 114, ADR-039; PASSATION.md decision 123 of Noam, Q4 to Q6 A; USER_SETTINGS_SPEC.md Layout Settings): objectGap is the space kept between two objects placed by SlicyWeb (Arrange, Duplicate, the move to a free place after Optimize, the import), in millimeters, a number from 0 to 50 (decimals allowed), 10 by default; no space is kept from the edge of the plate. It is a setting of the user, for every project: it is not stored in the project file (WYPROJ 3.0.0 unchanged). A settings.json without layout (written before 3.17.0), or with an invalid objectGap, loads with 10. The objects already placed never move when it changes.

export (3.18.0, lot 116, ADR-040; PASSATION.md decision 126 of Noam, Q27 A): lastSlicer is the last target slicer chosen in the Export window (Target Slicer Values of the Project Schema), or null when none was chosen; a new project starts with it. A settings.json without export (written before 3.18.0), or with an invalid lastSlicer, loads with null. The last folder of an export is kept for the session only, as the folder of Save As (not stored).

curaProfiles (3.30.0, lot 181, Phase 19 subject 2, ADR-049; decision 187 of Noam, Q22 A; SLICER_EXPORT_SPEC.md 2.6.0, Cura Family): the stable profiles of Cura exported, the last one first, 50 at most, each `{ "name": text of 1 to 200 characters, "fingerprint": 8 hexadecimal digits in small letters }` (the fingerprint of the values of the profile at its last export), without two entries of the same name. The window compares the profile of an export to Cura with it (new, unchanged, changed) and writes the list after the export. A settings.json written before 3.30.0 loads with an empty list; each entry is read on its own (an invalid one, or a repeated name, is left out). settings:update replaces export as a whole: lastSlicer and curaProfiles are sent together. Not language-dependent; never in the project file (WYPROJ unchanged). A SlicyWeb older than 3.30.0 ignores the field at reading and removes it at its next write (the next export to Cura asks to import the profile as new).

updates (3.27.0, lot 154, ADR-046; decision 160 of Noam, Q3 A; USER_SETTINGS_SPEC.md Update Settings): autoCheck is a boolean, true by default: SlicyWeb searches for a new version of itself at start, at most once in 24 hours (Application Update Schema). Help > Check For Updates searches whatever its value. A settings.json without updates (written before 3.27.0), or with an invalid autoCheck, loads with true. settings:update replaces updates as a whole.

files (3.16.0, lot 111, Q17 A; USER_SETTINGS_SPEC.md File Settings): recentProjects is the list of the paths of the last projects opened or saved, the most recent first, 10 at most, without repeats (texts of 1 to 4096 characters; an invalid entry is left out). Written by the main process only: settings:update refuses files.


printer (3.5.0, ADR-032, USER_SETTINGS_SPEC.md Printer Settings): defaultPrinter is the id of the last printer selected, or null when none was selected (null = not chosen yet, as for the selections of the Project Schema); when autoloadLastPrinter is true, this printer is selected again at startup. A defaultPrinter that is no longer in the printer database is ignored (no printer selected).

material (3.7.0, ADR-033 D9, USER_SETTINGS_SPEC.md Material Settings): defaultMaterial is the id of the last material selected, or null; defaultFilament is the id of the last filament selected, or null; when autoloadLastMaterial is true, they are selected again at startup. An id that is no longer in the material or filament database is ignored (nothing selected). A settings.json without material loads with these defaults.

cost (3.15.0, ADR-037, USER_SETTINGS_SPEC.md Cost Settings; answers of Noam to lot 107, Q7 to Q10 A): currency is one of EUR, USD, ILS, GBP, CHF, CAD, AUD, JPY (ISO 4217); a settings.json without cost takes the currency of its language (EUR for fr, ILS for he, USD for en), and then only the choice of the user counts; prices typed before are not converted when it changes. electricityPrice is the price of a kWh in this currency, from 0 to 1 000 000, or null (not given). printerPower gives the average power of a printer in W (above 0, at most 10 000), by printer id; a printer without an entry has no power. filamentPrices gives the price per kg (0 to 1 000 000) of a shipped filament, by filament id (a shipped filament cannot be changed; a filament of the user keeps its price in its own pricePerKg). Each field is read on its own, and each entry of printerPower and filamentPrices on its own: an invalid one takes its default value or is left out. settings:update replaces cost as a whole.

printer.autoCheckProfiles (3.6.0, ADR-032 D5, decision of Noam): boolean, true by default. When true, the SlicyWeb profile repository is checked at start, at most once every 24 hours; when false, it is checked only with Printer > Refresh Profiles. A settings.json without this field loads with true.

gui (3.11.0, lot 93) is no longer part of the User Preferences Schema since 3.12.0 (lot 95, PASSATION.md decision 95: answer Q3 of the tabs changed from A to B): the Properties Panel opens the Printer tab at every start (GUI_SPEC.md, Properties Tabs), and the open tab is not stored. A settings.json written by lot 93, with gui (propertiesTab), loads without error: gui is ignored, every other field is kept, and gui is no longer in the file after the next write. settings:update refuses gui (unknown field). The GUI Settings of USER_SETTINGS_SPEC.md are not stored yet.


---


# Theme Values



```text

dark

light

system

```


---


# Language Values


```text

en

fr

he
```

---


# Future Extensions

```json

{
   "pluginSystem": {},
  
   "pluginMarketplace": {},
  
   "communityProfiles": {},

   "filamentTracking": {},
  
   "visionClassification": {},

   "gcode": {},

   "multimaterial": {},

   "camera": {},

   "cloud": {},

   "remotePrinter": {},

   "telemetry": {},

   "machineLearning": {}

}

```

language:
```text
- es
- de
- it
```

---

# Schema Change Rules

Before modifying a schema:

1. Identify impacted domains

2. Identify impacted services

3. Identify impacted repositories

4. Identify impacted APIs

5. Identify impacted documentation

6. Perform impact analysis

7. Update validation schemas

8. Update documentation

9. Update CHANGELOG.md

10. Validate backward compatibility

---

# Schema Compatibility Rules

Existing fields must never be removed.

New fields should be added whenever possible.

Breaking schema changes require:

- PROJECT_SPEC update

- ARCHITECTURE update

- CHANGELOG entry

- Version increase


---


# End Of Document
