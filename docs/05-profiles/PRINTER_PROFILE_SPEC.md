# SlicyWeb Smart Slicer

# PRINTER PROFILE SPECIFICATION

Version: 2.1.0

Status: Approved

Priority: High

---



# Purpose



This document defines the complete structure of printer profiles used by the SlicyWeb Smart Slicer.



All printer profiles must comply with this specification.



# Alignment With DATA_SCHEMA.md (2.0.0)



DATA_SCHEMA.md (priority 0) is the source of truth for the fields of a printer (Printer Schema, flat structure). This specification follows it (ADR-032):

- A printer profile has the fields of the Complete Printer Schema of DATA_SCHEMA.md: id, brand, model, series, manufacturer, firmware, releaseDate, supported, buildVolume, defaultNozzle, supportedNozzles, motion, thermal, cooling, extruder, supportedMaterials, supportedFilaments.
- Names of DATA_SCHEMA.md: cooling.partFan, auxFan, chamberFan; extruder.type direct_drive, bowden or unknown; extruder.count.
- A value of motion or thermal not published by the manufacturer is null (unknown), never 0.
- A profile file is a Repository Data Schema envelope (id, type "printer", version of the profile, source, data, validated); data is the printer.
- The sections of this document without a field in DATA_SCHEMA.md (nested structure of Profile Structure, bedShape, bedSurface, origin, kinematics, filamentDiameter, heatedChamber, sensors, features, limits, power, multiMaterial, remote, source, profileVersion, verified) are future: they are not part of a profile until DATA_SCHEMA.md defines them. Until then, the build plate is rectangular, with its origin at the center (ADR-028).
- Power (Phase 12, ADR-037): the average power of a printer used by the cost estimation is not a field of the profile. The user gives it for each printer in the Costs section; it is kept in the preferences (block cost of the User Preferences Schema, DATA_SCHEMA.md 3.15.0; USER_SETTINGS_SPEC.md 2.3.0, Cost Settings). The block power of Power Specifications stays future.
- Sources: the profiles of SlicyWeb are written from the pages of the manufacturers, never copied from a profile file of a slicer (ADR-032). Source types used: Official (the SlicyWeb repository noam76tr/slicyweb-profiles, and its offline fallback copy in data/printers/) and Local Custom (printers entered by the user). Community sources are not used.
- Loading (ADR-032, D4): the main process loads the files of data/printers/ (source Official; replaced by the cache of the profile repository when it is valid, see below) and of the printers/ folder of the user data folder (source Local Custom); a file whose source is not the one of its folder, or whose id is already loaded, is refused (PRN_002). A printer of the user never replaces an Official printer.
- Printers entered by the user (Phase 7 lot 61): the Printer Manager (GUI_SPEC.md) adds, changes and removes them through printer:add, printer:update and printer:remove. The main process writes one file per printer in the printers/ folder of the user data folder: a Repository Data Schema envelope with source Local Custom, version 1.0.0, validated false; the id of a new printer is chosen by the main process (user_ + random UUID) and never changes. Official printers are never changed; a printer of the user may be a copy of an Official printer. A value not entered is null (unknown).
- Profile repository (Phase 7 lot 62, ADR-032 D5): noam76tr/slicyweb-profiles holds the Official profile files and index.json (DATA_SCHEMA.md, Profile Repository Index Schema), which names the published tag and the SHA-256 of each file. The main process reads index.json on the main branch, then the files at the tag (SECURITY_SPEC.md, Printer Profile Download), and keeps them in cache/printers/ of the user data folder. A valid cache replaces data/printers/ as the Official list (a profile removed from the repository is no longer listed) when its tag (vX.Y.Z) is the same as, or more recent than, the tag of data/printers/index.json; otherwise data/printers/ is used, so that the list shipped with a new version of the application is never replaced by an older cache. Printers of the user are never changed.
- Publishing an update of the profiles: change the files of data/printers/ (and SOURCES.md); run npm run profiles:index -- vX.Y.Z with a tag more recent than the current one (the script refuses an older tag), which validates each file and writes data/printers/index.json with this tag; send the profile files and SOURCES.md, then index.json, to the main branch of noam76tr/slicyweb-profiles; create a release with the tag vX.Y.Z on that repository, from main. Until the tag exists, the applications keep their current profiles and Refresh Profiles says that no version is published yet. The same index.json is sent to the code repository with the next version of the application.



The objective is to provide:



- Consistency

- Validation

- Compatibility

- Reliable Recommendations

- Accurate Limit Detection



This specification is mandatory.



---



# Profile Objectives



A printer profile must describe:



- Physical dimensions

- Motion capabilities

- Thermal capabilities

- Extrusion capabilities

- Cooling capabilities

- Supported materials



The profile must allow the AI Engine to generate accurate recommendations.



---



# Profile Categories



Supported Categories:



```text

Consumer FDM



Prosumer FDM



Industrial FDM



Delta FDM



CoreXY



Cartesian



Custom Machines

```



---



# Profile Structure



```json

{
  
 "metadata": {},
  
 "buildVolume": {},
  
 "motion": {},
  
 "extrusion": {},
  
 "nozzle": {},
 
 "thermal": {},
  
 "cooling": {},
  
 "sensors": {},
  
 "supportedMaterials": [],
  
 "limits": {},
  
 "features": {},
  
 "power": {},
  
 "multiMaterial": {},
  
 "remote": {},
  
 "source": {}
}

```



---



# Metadata Section



Purpose:



Identify the printer.



---



## Metadata Schema



```json

{

 "id": "",

 "brand": "",

 "model": "",

 "series": "",

 "manufacturer": "",

 "firmware": "",

 "releaseDate": "",

 "supported": true,

 "verified": true

}

```



---



# Example



```json

{

 "id": "bambu_x1c",

 "brand": "Bambu Lab",

 "model": "X1 Carbon",

 "series": "X1",

 "supported": true

}

```



---



# Build Volume Section



Purpose:



Define printable space.



---



## Schema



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



# Units



```text

millimeters (mm)

```



---



# Plate Shape



Supported:



```text

rectangular

round

custom

```



---



## Schema



```json

{

 "bedShape": "rectangular"

}

```



---



# Plate Surface



Examples:



```text

PEI Smooth



PEI Textured



Glass



Garolite



Engineering Plate



Unknown

```



---



## Schema



```json

{

 "bedSurface": "PEI Textured"

}

```



---



# Motion System



Purpose:



Defines movement capabilities.



---



## Motion Schema



```json

{

 "motion": {

   "kinematics": "",

   "maxPrintSpeed": 0,

   "maxTravelSpeed": 0,

   "maxAcceleration": 0,

   "maxJerk": 0

 }

}

```



---



# Supported Kinematics



```text

Cartesian



CoreXY



Delta



Polar



Custom

```



---



# Motion Validation



Values must be positive.



Negative values are invalid.



---



# Extrusion System



Purpose:



Defines filament delivery system.



---



## Schema



```json

{

 "extrusion": {

   "type": "",

   "extruderCount": 1,

   "filamentDiameter": 1.75

 }

}

```



---



# Extruder Types



```text

Direct Drive



Bowden



Hybrid

```



---



# Multi Extruder Support



```json

{

 "extruderCount": 2

}

```



Allowed for future versions.



---



# Supported Filament Diameter



Allowed Values:



```text

1.75 mm



2.85 mm

```



---



# Nozzle Configuration



Purpose:



Defines nozzle support.



---



## Schema



```json

{

 "nozzle": {

   "defaultSize": 0.4,

   "supportedSizes": [

     0.2,

     0.4,

     0.6,

     0.8

   ]

 }

}

```



---



# Validation



Nozzle Size must be:



```text

> 0

```



---



# Thermal System



Purpose:



Defines heating capabilities.



---



## Schema



```json

{

 "thermal": {

   "maxNozzleTemp": 300,

   "maxBedTemp": 110,

   "maxChamberTemp": 60

 }

}

```



---



# Chamber Support



```json

{

 "heatedChamber": true

}

```



---



# Supported Values



```text

true



false

```



---



# Cooling System



Purpose:



Defines available cooling.



---



## Schema



```json

{

 "cooling": {

   "partCoolingFan": true,

   "auxCoolingFan": false,

   "chamberFan": false

 }

}

```



---



# Sensor System



Purpose:



Detect printer capabilities.



---



## Schema



```json

{

 "sensors": {

   "filamentRunout": true,

   "powerLossRecovery": true,

   "autoBedLeveling": true,

   "camera": false,

   "lidar": false

 }

}

```



---



# Supported Materials



Purpose:



Declare officially supported materials.



---



## Schema



```json

{

 "supportedMaterials": [

   "PLA",

   "PETG",

   "ABS",

   "ASA"

 ]

}

```



---



# Unsupported Material Behavior



If material is not declared:



```text

Allowed



But Warning Generated

```



---



# Hardware Features



Purpose:



Advanced capabilities.



---



## Schema



```json

{

 "features": {

   "inputShaping": true,

   "pressureAdvance": true,

   "wifi": true,

   "ethernet": false

 }

}

```



---



# Mechanical Limits



Purpose:



Protect recommendations.



---



## Schema



```json

{

 "limits": {

   "maxSafePrintSpeed": 250,

   "maxSafeAcceleration": 10000,

   "maxSafeFlowRate": 25

 }

}

```



---



# AI Recommendation Limits



The AI Engine must never exceed:



```text

Safe Speed



Safe Acceleration



Safe Temperature



Build Volume

```



even if hardware maximum is higher.



---



# Power Specifications



Optional



---



## Schema



```json

{

 "power": {

   "voltage": 220,

   "averageConsumption": 250

 }

}

```



---



# Energy Estimation Usage



Used by:



```text

Cost Engine

```



For electricity calculations.



---



# Build Plate Origin



Supported Modes



```text

Center



Front Left



Custom

```



---



## Schema



```json

{

 "origin": "Center"

}

```



---



# Multi Material Support



Reserved



---



## Schema



```json

{

 "multiMaterial": {

   "supported": true,

   "maxMaterials": 4

 }

}

```



---



# Remote Features



Reserved



---



## Schema



```json

{

 "remote": {

   "supported": true,

   "apiAvailable": true

 }

}

```



---



# Validation Rules



Every profile must contain:



```text

Metadata

Build Volume

Motion

Extrusion

Nozzle

Thermal

```



---



# Invalid Profile Conditions



Missing:



```text

Brand



Model



Build Volume



Nozzle



Thermal Limits

```



Profile becomes invalid.



---



# Warning Conditions



Generate warnings if:



```text

Unknown Nozzle Size



Unknown Thermal Limits



Unknown Motion Limits



Unknown Material Support

```



---



# Confidence Impact



Complete Profile



↓



Higher Confidence Score



---



Incomplete Profile



↓



Lower Confidence Score



---



# Profile Source Types



Supported Sources



```text

Official



Verified Repository



Community



Local Custom

```



---



## Schema



```json

{

 "source": {

   "type": "Official",

   "url": ""

 }

}

```



---



# Source Priority



AI uses:



```text

Official



↓



Verified Repository



↓



Community



↓



Custom

```



---



# Filament Systems

Version 2.1.0 (lot 189, Phase 20 subject 1, ADR-050; decision 199 of Noam, Q3 A to Q11 A). The number of filaments a printer can use in one print is not a field of the printer profile (Q4 A: SlicyWeb 1.0 to 1.2 read the profiles with a strict schema). It is a file of its own per printer, in data/filament-systems/ and in filament-systems/ of the profile repository (DATA_SCHEMA.md 3.32.0, Filament System Schema): the name of the system of the manufacturer (AMS, CFS, ACE, QIDI Box, CANVAS, MMU3…), the most filaments with the accessories at their maximum, whether the accessory is bought separately, and the number without the accessory when it is published.

- Source: the page of the manufacturer of the printer, or of its accessory at the same manufacturer (Q5 A); null when not published; data/filament-systems/SOURCES.md.
- A printer with several toolheads and no accessory: maxFilaments = extruder.count, name null (Q10 A). Prusa XL+ has two profiles: one toolhead (prusa_xl_plus) and five toolheads (prusa_xl_plus_5_toolhead, Q9 A).
- No file: one filament at a time (Q7 A); Prusa CORE One L+ (MMU3 as a community mod, Q8 A).
- Printers of the user (Local Custom): no file; their number is their extruder.count when it is more than one.
- A round bed (delta printers, FLSUN) is not described by the Printer Schema: KI-039 (Q14 A).

---

# Profile Versioning



Schema



```json

{

 "profileVersion": "1.0.0"

}

```



---



# Backward Compatibility



Existing fields must never be removed.



New fields should be added.



Breaking changes require:



```text

Schema Revision



Changelog Update



Migration Documentation

```



---



# Example Complete Printer



```json

{

 "metadata": {

   "brand": "Bambu Lab",

   "model": "X1 Carbon"

 },



 "buildVolume": {

   "x": 256,

   "y": 256,

   "z": 256

 },



 "nozzle": {

   "defaultSize": 0.4

 },



 "thermal": {

   "maxNozzleTemp": 300,

   "maxBedTemp": 120

 }

}

```



---



# Golden Rule



A printer profile must describe the real capabilities and limits of the machine.



The AI must adapt to the printer.



The printer must never be adapted to fit an AI recommendation.



---



# End Of Document
