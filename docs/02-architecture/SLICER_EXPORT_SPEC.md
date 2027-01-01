# SlicyWeb Smart Slicer

# SLICER EXPORT SPECIFICATION

Version: 2.10.1

Status: Approved (Bambu Family implemented in lot 117, Cura Family in lot 118, Prusa Family in lot 119; Phase 14 closed in lot 121)

Priority: High

---

# Purpose

This document defines how SlicyWeb exports the objects of the plate and their print settings to the target slicer selected by the user.

It defines:

- Supported target slicers and versions
- Export files for each slicer family
- Settings mapping and value conversion rules
- Settings of each object and settings of the whole plate
- Validation rules before an export
- Export window and export report
- Warning and error codes
- Security rules
- Architecture and module placement

This document is the detailed reference requested by:

```text
PROJECT_SPEC.md (section 3 and section 4.7)
DECISIONS.md (ADR-024, ADR-040)
IMPORT_EXPORT_SPEC.md (Target Slicer Export)
```

Version 2.0.0 (lot 116, ADR-040) follows the answers of Noam to the questions of lot 115 (docs/lots/LOT115-QUESTIONS.md; PASSATION.md decision 126: all A, Q3 versions given, Q8 noted in KI-023, Q34 measured with Cura, Q36 order of the lots). It replaces the draft 1.2.0.

Version 2.2.0 (lot 118, PASSATION.md decision 129): the Cura Family is implemented (Cura 5.13): the files, the profile named "<name> - SlicyWeb", the place on the plate of SlicyWeb with the warning EXP_017 when Cura shifts the objects (decision 130), the print speed exported, the rules of the plate written for Cura (EXP_015).

Version 2.3.0 (lot 119, PASSATION.md decision 131): the Prusa Family is implemented (PrusaSlicer 2.9, source read in version_2.9.2): a 3MF with the settings of each object, imported (not opened as a project) so that PrusaSlicer keeps the profiles chosen by the user and centers the objects on its plate; no profile is written, because PrusaSlicer fills every setting missing from an imported profile with its factory values; the settings of the whole plate are listed in the report, to set by hand.

Version 2.4.0 (lot 139, ADR-045, PASSATION.md decision 148): an object sunk under the plate is cut at Z = 0 and its cut closed before the export (Placement Of The Objects, Sunk Objects); the report gives the depth cut; EXP_018 when the cut cannot be closed.

Version 2.4.1 (lot 142, KI-035, PASSATION.md decision 150): the 3MF for OrcaSlicer carries the metadata "OrcaSlicer" with its version, so that OrcaSlicer 2.5.2 does not load it as a file of Bambu Studio, geometry only (Export Files, Bambu Family).

Version 2.5.0 (lot 148, ADR-046 Q11 A, question of Noam, decision 151): the mapping files carry a format number and are also published in templates/ of the profile repository; an export reads the downloaded file of the format of the application first (Template And Mapping Data, Downloaded Mapping Files).

Version 2.6.0 (lot 181, Phase 19 subject 2 "zero setting in the slicer", ADR-049, PASSATION.md decision 187, Q21 to Q23 A): fewer steps in the slicer. OrcaSlicer and Bambu Studio: no process profile any more; one filament profile to import; the process of the slicer is chosen by its name; the travel speed and the skirt are those of that process; the vase mode of the whole plate goes in a plate of Metadata/model_settings.config. Cura: one stable profile per printer, filament and layer height ("SlicyWeb BIQU B1 PLA 0.20"), imported once; the window remembers the fingerprint of its values (export.curaProfiles) and the report says when it must be imported again. PrusaSlicer: no values to copy by hand; the settings of the whole plate are those of the printer and filament profiles of PrusaSlicer named in the report; only the vase mode, when every object is a vase. The mapping files do not change (format 1): the entries of the process of the Bambu Family stay, unused.

Version 2.7.0 (lot 182, Phase 19 subject 3 "targeted supports", ADR-049, PASSATION.md decision 187, Q6 to Q10 A): the zones of support computed by SlicyWeb go to the slicer (Settings Mapping, Support Zones). OrcaSlicer, Bambu Studio and PrusaSlicer: the triangles of the zones painted as enforcers in the 3MF, supports only there, on the build plate only when no zone is on the part. Cura: its own supports at the angle of SlicyWeb, with blockers on the zones left without support. The mapping files do not change (format 1): the new keys are constants of the code.

Version 2.8.0 (lot 183, Phase 19 subject 4 "expert settings", ADR-049, PASSATION.md decision 187, Q14 to Q20 A; request of Noam, decision 189): SlicyWeb computes, at the export, expert settings for each object (seam, scarf joint, variable layer height, ironing of the highest top, stronger walls, slower outer wall of a small part, precise outer wall) and writes them for each slicer (Settings Mapping, Expert Settings). The report lists them for each object. The export window says, before the steps, that the settings of the user are not changed and where to save them, checked in the code of each slicer (Export Window, Import Safety); the steps are in a box with the name of the slicer. The mapping files do not change (format 1): the new keys are constants of the code.

Version 2.10.0 (lot 191, Phase 20 subject 3, ADR-050; decision 199 of Noam, Q22 A to Q24 A, Q36 A; decision 202): the painted colors of an object of a 3MF file go to OrcaSlicer, Bambu Studio and PrusaSlicer as they were read (Painted Colors); Cura does not read them (EXP_021). For OrcaSlicer and Bambu Studio with several filament files, the steps open the project first, then give the exact profile of each line of the Filament list, line 1 included, and quote the message of the slicer for a plate without a bed temperature as the sign of a wrong choice (Filament Slots). The Bambu Studio filament profiles carry the bed temperature of the 3D Effect plate too (mapping 1.2.0, profiles v1.5.2).

---

# Scope

SlicyWeb generates print settings.

SlicyWeb does not slice models and does not generate G-Code. The target slicer generates the G-Code.

In scope (Phase 14):

- Export For Slicer (Mode 1): SlicyWeb writes the files; the user opens them in the target slicer

Out of scope:

- Export And Generate G-Code (Mode 2, command line of the slicer): not implemented (Q2 A); ADR-024 keeps it Proposed
- Native G-Code generation (GCODE_ENGINE_SPEC.md, docs/07-future)
- Creation of printer (machine) definitions in a target slicer
- Any change of the user's slicer installation or of the slicer's own profiles
- Sending files to a printer
- Export of the objects alone as STL or 3MF without settings (IMPORT_EXPORT_SPEC.md, Planned Export Formats)

---

# Supported Target Slicers

| Target Slicer | Value (DATA_SCHEMA.md 3.18.0) | Family | Version checked | Lot |
|---------------|-------------------------------|--------|-----------------|-----|
| OrcaSlicer | orcaslicer | Bambu Family | 2.5.2 (portable, on the PC of Noam) | 117 |
| Bambu Studio | bambustudio | Bambu Family | latest version on the day of the test (not installed on the PC of Noam) | 117 |
| Cura | cura | Cura Family | 5.13.0 (on the PC of Noam) | 118 |
| PrusaSlicer | prusaslicer | Prusa Family | 2.9 (source read in version_2.9.2; Noam installs it for the check of lot 119) | 119 |

Order of the lots (Q36, answer of Noam): 117 OrcaSlicer and Bambu Studio, 118 Cura (the main slicer of Noam), 119 PrusaSlicer, 120 closure.

Bambu Studio and PrusaSlicer: they cannot be downloaded in the cloud environment of Claude (checked on 2026-11-29). Noam installs them for a short test (open the test file, read 2 or 3 values) in the lot of their family.

Each mapping file declares the versions it covers (Rule V2). An export to a version outside this range gives the warning EXP_010.

---

# User Workflow

```text
User imports the objects
↓
User selects printer, material (and filament)
↓
SlicyWeb analyzes each object and generates its recommendation
↓
User opens File > Export To Slicer (Ctrl+E) or the Export button
↓
User selects the target slicer and reviews the settings
↓
SlicyWeb waits for the analyses and recommendations in progress
↓
User clicks Export…, chooses the file in the Save dialog of Windows
↓
SlicyWeb validates, maps and writes the files
↓
SlicyWeb shows the export report in the same window
```

No export starts without the confirmation of the user (button Export… and the Save dialog).

---

# What The Slicer Receives

Answer Q4 A of Noam: everything SlicyWeb computes arrives in the slicer, without typing.

```text
Objects            the visible objects of the plate, at their place, with
                   their name (hidden objects are not exported)
Object settings    the settings of each object, as settings of that object
                   in the slicer (Settings Of Each Object)
Common settings    temperatures, fan, retraction, travel, minimum layer
                   time: in a profile of the slicer that inherits from the
                   slicer's own printer and filament, named by their name
                   (Slicer Profile Names); the slicer keeps everything else
                   of its printer (G-Code, plate, accelerations)
Other settings     every setting SlicyWeb does not compute (first layer,
                   bridges, accelerations, seam…) stays the value of the
                   slicer profile; the report says it in one line (Q12 A)
```

Zero setting (2.6.0, lot 181, ADR-049): what can go with each object goes in the 3MF; what belongs to the whole plate comes, as far as possible, from the profiles of the slicer itself (OrcaSlicer, Bambu Studio: travel and skirt of its process; PrusaSlicer: every common setting), or from one stable profile imported once (Cura). The filament profile of the Bambu Family stays: it carries the temperatures, fan and retraction of SlicyWeb.

PrusaSlicer (2.3.0, lot 119): the common settings cannot arrive without typing. Every route that carries them (Import Config of an INI file, a config bundle, a 3MF with Metadata/Slic3r_PE.config) first takes the factory values of PrusaSlicer for every setting, then the settings of the file (read in PresetBundle.cpp and 3mf.cpp of PrusaSlicer 2.9.2): a partial file would replace the printer of the user (bed shape, G-Code, limits) with factory values. So only the objects and their own settings are exported, and the report lists the common settings with their values, to set by hand (Prusa Family).

PROJECT_SPEC.md 4.7 ("3MF project with embedded print, filament and printer settings") means: the printer of the slicer named by its name, never copied, plus the values computed by SlicyWeb.

A partial settings file that replaces the whole configuration of the slicer is never written: the settings it does not contain would take the factory values of the program, not those of the printer (read in the source code of OrcaSlicer 2.5.2, PresetBundle). The test file essai-orca-un-fichier.3mf of lot 116 checks this point before any decision to use it.

---

# Export Files

## Bambu Family (OrcaSlicer, Bambu Studio)

```text
<name>.3mf                        the objects and the settings of each object
<name> - filament.json            the common settings of the filament
                                  (inherits the slicer's filament)
```

Until lot 180, a third file "<name> - process.json" (travel speed, skirt, vase mode; inheriting the process profile of the printer) was written. Lot 181 (2.6.0, Q21 A) removes it: the user chooses the process of the slicer named in the report (or another process of the printer); every setting of the process that SlicyWeb computes goes with each object.

3MF structure (read in bbs_3mf.cpp of OrcaSlicer 2.5.2):

```text
[Content_Types].xml
_rels/.rels
3D/3dmodel.model                  geometry (3MF core), build items with
                                  their transform
Metadata/model_settings.config    one <object> per object: name and its
                                  own settings (<metadata key value>),
                                  one <part> per volume; when every
                                  object is a vase (2.6.0), one <plate>
```

Plate (2.6.0, lot 181): when every object is a vase, model_settings.config ends with one <plate> written as OrcaSlicer and Bambu Studio write theirs (bbs_3mf.cpp of OrcaSlicer 2.5.2 and of Bambu Studio master, _BBS_3MF_Exporter::_add_model_config_file_to_archive): metadata plater_id = 1, plater_name = "", locked = false, spiral_mode = true (read with std::boolalpha: "true", not "1"), then one <model_instance> per object (object_id = the id of the object, instance_id = 0, identify_id = the id of the object). Open Project loads the plate and applies its config to plate 1 (PartPlateList::load_from_3mf_structure, LoadStrategy::LoadConfig of Plater::load_project): the vase mode of the plate, as Plate settings of the slicer. No plate is written otherwise: the plate of the slicer is created as for any 3MF. Verified (source); the closure checks of subject 2 open a 3MF without a plate.

Metadata of 3D/3dmodel.model:

```text
Application              "OrcaSlicer-<version>" or "BambuStudio-<version>"
                         (Q8 A): without it, the slicer reads the geometry
                         only and ignores model_settings.config; it is a
                         mark of format for compatibility, noted in KI-023
                         (legal advice)
OrcaSlicer               OrcaSlicer only: its version, as "2.5.2", the
                         version of the Application mark (2.4.1, lot 142,
                         KI-035); the mark OrcaSlicer writes in its own
                         files since 2.3.2. Without it, OrcaSlicer 2.5.2
                         takes a file of a version above 2.3.2 for a file
                         of Bambu Studio and, without project_settings.config,
                         says "The 3MF file was generated by BambuStudio,
                         loading geometry data only." (Plater::load_files,
                         bbs_3mf.cpp, Model::read_from_archive). Not written
                         for Bambu Studio
BambuStudio:3mfVersion   1
Designer                 SlicyWeb (the program that wrote the file)
Title                    the name of the project
```

The filament profile is a JSON user preset (name, version, inherits, from "User", and the values of SlicyWeb). The user imports it with File > Import > Import Configs, then selects it (one file since 2.6.0; two until lot 180). The importer of OrcaSlicer 2.5.2 builds such a preset from the preset it inherits plus the values of the file (PresetBundle::import_json_presets).

Route kept by Noam (PASSATION.md decision 128, 2026-11-29; one profile since decision 187): the 3MF plus the profiles to import, as in the checks 1 and 2 of lot 116. No single-file 3MF, no project_settings.config: without it, OrcaSlicer and Bambu Studio keep their own configuration and read only the settings of each object (skip_project_config, read in Plater.cpp of OrcaSlicer 2.5.2 and of Bambu Studio master). With the mark OrcaSlicer (2.4.1), OrcaSlicer of the same version as the mark opens the file without a message; the settings of each object are read from model_settings.config whatever the message (bbs_3mf.cpp). A newer OrcaSlicer may say "generated by an old OrcaSlicer version" (Rule V2: the versions covered are those of the mapping file).

Values written (2.1.0, lot 117):

```text
Application        "OrcaSlicer-2.5.2" or "BambuStudio-02.00.00.00"; Bambu
                   Studio shows a message when the version of the file is
                   newer than its own, and converts a file older than 2.0
                   as an old file
version (profiles) "2.5.2.0" (OrcaSlicer), "2.0.0.0" (Bambu Studio)
name (profile)     "<name> - SlicyWeb"
filament profile   type "filament", inherits the generic filament,
                   filament_settings_id ["<name> - SlicyWeb"], each value
                   a list of one text (["215"])
process            not written since 2.6.0 (lot 181): the report names
                   the process of the printer in the slicer to choose
                   (Slicer Profile Names)
```

A profile is written only when the profile it inherits from is known (Slicer Profile Names); otherwise only the 3MF is written (EXP_016). The slicer imports a profile only when the printer it is made for is installed: the report asks to add the printer first.

Steps in the slicer, shown by the report:

```text
1. Add the printer named in the report, if it is not in the slicer yet
2. File > Import > Import Configs…: choose "<name> - filament.json"
3. Select the printer, the filament "<name> - SlicyWeb" and the process
   named in the report (or another process of this printer): each object
   brings its own layer height, walls, infill, supports and speeds
4. File > Open Project…: choose <name>.3mf
```

Without a generic filament of the family (EXP_016, noFilament), step 2 is left out and step 3 says: choose the printer, your filament and the process named (2.6.0).

Open Project, not Import: Bambu Studio drops the settings of each object of a 3MF imported as geometry only (Plater.cpp of Bambu Studio master); OrcaSlicer 2.5.2 keeps them in both cases. Without the profiles (printer without equivalent), the steps are: choose your printer and your filament, then Open Project.

## Cura Family (Cura)

Answer Q29 A:

```text
<name>.3mf            the objects and the settings of each object
<name>.curaprofile    the common settings (a custom profile of Cura)
```

Names of the files (2.2.0, lot 118): <name>.3mf and "<name> - SlicyWeb.curaprofile". Cura names an imported profile after its file, without the extension (name_seed of CuraContainerRegistry.importProfile): the profile is "<name> - SlicyWeb" in Cura, as the profiles of the Bambu Family (a number is added by Cura when the name is already taken: "#2").

Stable profile (2.6.0, lot 181, Q22 A): the profile is named after the printer, the filament and the layer height of the plate, not after the export: "SlicyWeb <brand> <model> <filament> <layer height>", for example "SlicyWeb BIQU B1 PLA 0.20" (the filament: its brand and name, or the material when no filament is chosen; the layer height with two decimals and a point). The file is "<profile>.curaprofile", so that Cura gives the profile that name. Language-neutral; the characters a file name of Windows refuses (< > : " / \ | ? * and control characters) become "-" or a space; 120 characters at most. The user imports it once and chooses it again for the next exports; only the 3MF changes.

Fingerprint (2.6.0): FNV-1a 32 bits (8 hexadecimal digits) of the definition, the quality type, the setting version and the values of the profile (key=value, in the order of the keys). The report gives it (profileFingerprint); the window compares it with the one of the last export of the same profile, kept in settings.json (export.curaProfiles, DATA_SCHEMA.md 3.30.0, 50 profiles at most, the last one first): new, unchanged or changed. The values change with the plate: support type, adhesion, vase mode, temperatures, travel (Settings Of Several Objects); then the report asks to remove the old profile in Cura and to import the file again (Cura would otherwise add "#2").

3MF: the settings of an object are 3MF metadata of the object, in the namespace of Cura (xmlns:cura="http://software.ultimaker.com/xml/cura/3mf/2015/10"), in a metadatagroup, name "cura:<setting>" (read in libSavitar SceneNode.cpp and ThreeMFReader.py of Cura 5.13.0). Cura reads them from any 3MF.

.curaprofile: a zip with one instance container (quality_changes): [general] version 4, name, definition (the quality definition of the machine in Cura, for example biqu_base for the BIQU B1); [metadata] type quality_changes, quality_type (a quality type of that machine, for example standard), setting_version (27 for Cura 5.13.0); [values]. Cura 5.13.0 moves the settings of the extruder to the extruder itself, and adapts the definition to the active printer when it differs (CuraContainerRegistry.importProfile); a quality type unknown to the active printer is refused by Cura.

Values written (2.2.0, lot 118):

```text
3MF                 the model element declares xmlns:cura; each object
                    holds <metadatagroup> before its mesh, one
                    <metadata name="cura:<setting>" preserve="true"
                    type="xs:string"> per setting of the object; no
                    Metadata/ folder, no Cura/ folder (not a project of
                    Cura: Cura opens it as models)
Application         "SlicyWeb" (Cura does not read it)
profile             one container in the zip, named
                    "<definition>_slicyweb"; [general] version = 4,
                    name = the stable profile (2.6.0; "<name> -
                    SlicyWeb" until lot 180), definition = the quality
                    definition of the printer in the mapping file;
                    [metadata] type = quality_changes, quality_type = a
                    quality of 0.2 mm of that printer in Cura (standard,
                    draft, elegoo_cc_layer_020 or Elegoo_layer_020),
                    setting_version = 27; [values]: the settings of the
                    whole plate
```

The profile is written only when the printer has a definition in Cura (Slicer Profile Names); otherwise only the 3MF is written (EXP_016).

Steps in Cura, shown by the report:

```text
1. Add the printer named in the report, if it is not in Cura yet
   (Settings > Printer > Add Printer…), and make it the active printer
2. The stable profile (2.6.0), by the state given by the window:
   - new: Preferences > Configure Cura… > Profiles > Import: choose
     "<profile>.curaprofile" (once for this printer, filament and layer)
   - unchanged since the last export: if it is already in Cura, nothing
     to import; otherwise, import it
   - changed: Preferences > Configure Cura… > Profiles: remove the
     profile, then Import: choose "<profile>.curaprofile"
3. In the print settings, choose the profile "<profile>", then the
   material of the filament
4. File > Open File(s)…: choose <name>.3mf
```

The window keeps the fingerprints, not Cura: a profile exported on another computer, or removed from Cura, is not known; the step "unchanged" says what to do when it is not in Cura. In the online version, the browser may add " (1)" to the name of a file downloaded twice: the profile imported then takes that name (2.6.0).

Without the profile (printer without definition), the steps are: choose your printer in Cura, then Open File(s).

## Prusa Family (PrusaSlicer)

Answer Q28 A: 3MF only in Phase 14 (no INI profile). Lot 119 (2.3.0, decision 131; read in 3mf.cpp, Plater.cpp and PresetBundle.cpp of PrusaSlicer 2.9.2):

```text
<name>.3mf
  [Content_Types].xml, _rels/.rels
  3D/3dmodel.model                 geometry of each object, the build
                                   items with their transform (Placement
                                   Of The Objects); metadata
                                   slic3rpe:Version3mf = 1 (the transform
                                   stays that of the item) and
                                   Application = SlicyWeb
  Metadata/Slic3r_PE_model.config  for each object: its name, its settings
                                   (metadata type "object"), one volume
                                   with every triangle (firstid 0, lastid
                                   the last triangle)
```

There is no Metadata/Slic3r_PE.config: PrusaSlicer would load it over its factory values. Without it the file is not a project: PrusaSlicer keeps the printer, filament and print profiles chosen by the user.

No profile is written and no profile of PrusaSlicer is named: there is no printer table in prusa_family/mapping.json and EXP_016 is never given. The print speed is not exported (EXP_007), as for the Bambu Family.

Settings of the whole plate (2.6.0, lot 181, decision 187, Q23 A; until lot 180, decision 131: listed with their values, to set by hand): they are those of the printer and filament profiles of PrusaSlicer the user chooses (made by Prusa or by the maker of the printer). The report names the printer and the filament of SlicyWeb to choose; no value to copy. Only the vase mode, a switch of the whole plate, stays to set when every object is a vase (the list of the report then holds one line: vase mode, yes). The warning export.issue.manualSettings is removed.

Steps in PrusaSlicer, written in the report:

```text
1. Choose the printer "<brand> <model>" (Configuration Wizard if needed),
   a filament "<filament>" (or one of the same type) and print settings of
   this printer: temperatures, fan, retraction, travel and skirt come from
   these profiles of PrusaSlicer
2. Only when every object is a vase: set the value listed below
3. File > Import > Import STL/3MF/STEP/OBJ/AMF… (Ctrl+I): choose <name>.3mf
```

## Template And Mapping Data

```text
data/templates/bambu_family/mapping.json
data/templates/cura_family/mapping.json
data/templates/prusa_family/mapping.json
data/templates/index.json          tag and SHA-256 of the three files
                                   (lot 148, template-index)
data/templates/SOURCES.md          where each slicer profile name was read,
                                   and when
```

Format of a mapping file: DATA_SCHEMA.md 3.21.0, Slicer Mapping Schema; field format since 3.26.0 (lot 148). Lot 117 creates bambu_family/mapping.json and SOURCES.md; lot 118 creates cura_family/mapping.json; lot 119 creates prusa_family/mapping.json; lot 148 creates index.json.

### Downloaded Mapping Files

2.5.0 (lot 148; ADR-046, Q11 A; question of Noam kept by decision 151). The three mapping files are also published in the folder templates/ of the profile repository noam76tr/slicyweb-profiles, with their index.json and its signature (DATA_SCHEMA.md 3.26.0, Profile Repository Index Schema; SECURITY_SPEC.md 2.5.0, Mapping File Download). They are updated by Printer > Refresh Profiles and by the check at the start, as the profiles, and kept in cache/templates/ of the user data folder.

```text
format     each file carries its format; this version reads the format 1
           (MAPPING_FORMAT); a downloaded file of another format is kept
           in the cache but not read
order      for each family, an export reads the downloaded file when the
           cache is valid and not older than data/templates/index.json and
           the file is valid with the schema of this version; otherwise
           the file of data/templates/ (EXP_005 only for that file)
when       a file downloaded is used from the next export; an export in
           progress keeps the file it read
limits     a downloaded file changes names only (names of settings,
           values and profiles of the slicer, versions covered, the
           Application mark); a change of the files written (as the
           metadata of lot 142) still needs a new version of SlicyWeb,
           and a new format number when the schema changes
```

How to publish a new mapping file: change it in data/templates/ of the project, npm run profiles:index -- vX.Y.Z templates, npm run profiles:sign, which prepares the folder to publish (templates/index.json, its .sig and the mapping files), then drag that folder to the root of slicyweb-profiles and create the release vX.Y.Z (DEVELOPER_MANUAL.md, Profile Signing Key).

data/templates/readme (empty placeholder) is removed when these folders are created (Q32 A, lot 117).

---

# Placement Of The Objects

Answer Q10 A: each object keeps its place. The center of the plate of SlicyWeb (origin of DATA_SCHEMA.md, Transform Schema) becomes the center of the plate of the slicer:

```text
translation = position + (buildVolume.x / 2, buildVolume.y / 2, 0)
              (the origin of the slicer at the front left corner of its plate)
matrix      = (R · S) transposed (decision 24, toThreeMfTransform)
mesh        = in the coordinate system of the object, in millimeters
```

The slicer does not arrange the objects. The plate size used is the build volume of the SlicyWeb printer, for every slicer.

Cura (2.2.0, lot 118, PASSATION.md decision 130 of Noam): Cura always counts the place of the objects of a 3MF from the front left corner of its own plate: it takes away half of its own plate size (machine_width / 2, machine_depth / 2 of the active printer; ThreeMFReader.py of Cura 5.13.0), whatever the 3MF holds, and it does not arrange the objects of a 3MF (CuraApplication._readMeshFinished). A 3MF cannot ask Cura to place the objects from the center of its plate. SlicyWeb keeps no size of Cura (decision 47): when the plate of the printer in Cura has another size, the objects are shifted in Cura by half the difference.

PrusaSlicer (2.3.0, lot 119): a 3MF that is not a project (no Slic3r_PE.config) is placed by PrusaSlicer: it centers the group of the objects on its own plate (Plater.cpp, center_instances_around_point), each object keeping its place in the group. No plate size of PrusaSlicer is needed and none is kept.

## Sunk Objects

2.4.0 (lot 139, ADR-045; PASSATION.md decision 148 of Noam, answers to lot 138, Q16 to Q18 A). An object sunk under the plate (DATA_SCHEMA.md 3.25.0, Transform Rules, Sunk object) is cut by SlicyWeb before the export, for the 4 slicers:

```text
cut         the mesh placed on the plate (rotation, scale, position) is cut
            at Z = 0; the part above is kept; the cut is closed by a face
            on the plate (src/scene/MeshCut.ts)
exported    the printed part only, standing on the plate: its mesh in its
            own coordinate system (relative to the center of its box), no
            rotation, scale 1, position = the center of its box; then the
            placement above
report      one line under the object: "<object>: cut <depth> mm from its
            bottom" (no code)
not closed  the cut cannot be closed (an open or damaged mesh): EXP_018,
            the export is stopped (an error, with the Validation Rules)
```

No setting of the slicer is needed (Cura: "Automatically drop models to the build plate" does not change the part exported). The Validation Rules 5 and 6 see the whole object, as the Plate Check (height above the plate, footprint of the whole object; Q14 A). The project and the meshes of SlicyWeb do not change.

The mapping file of Cura says, for each printer, only whether this shift is more than 2 mm (plateShifted, a yes or no, checked against the definitions of Cura 5.13.0 when the file is made). When it is yes, the warning EXP_017 says that the objects are shifted in Cura and asks to check their place (or to use Arrange in Cura). On 2026-11-29, 8 of the 25 printers are shifted: Anycubic Kobra 3 V2, BIQU Hurakan, Creality Ender-3 V2 and Ender-3 V2 Neo, ELEGOO Neptune 4, 4 Max, 4 Plus and 4 Pro.

---

# Settings Mapping

Status values:

```text
Verified (source)   the name and the values were read in the source code of
                    the slicer (2026-11-28 and 2026-11-29)
Verified (file)     a test file opened in the slicer shows the expected value
Unverified          not read; must not be implemented (Rule V1)
```

Every entry below is Verified (source). An entry becomes Verified (file) after the manual check of the lot of its family. Source read: OrcaSlicer 2.5.2 and main, Bambu Studio master (PrintConfig.cpp, bbs_3mf.cpp, PresetBundle.cpp), PrusaSlicer 2.9.2 (PrintConfig.cpp, 3mf.cpp), Cura 5.13.0 (fdmprinter.def.json, CuraContainerRegistry.py, ThreeMFReader.py) and libSavitar.

## Settings Of Each Object

| SlicyWeb | OrcaSlicer / Bambu Studio | PrusaSlicer | Cura | Conversion |
|----------|---------------------------|-------------|------|------------|
| quality.layerHeight | layer_height | layer_height | layer_height (plate only) | mm |
| quality.wallCount | wall_loops | perimeters | wall_line_count | count |
| quality.topLayers | top_shell_layers | top_solid_layers | top_layers | count |
| quality.bottomLayers | bottom_shell_layers | bottom_solid_layers | bottom_layers | count |
| infillDensity | sparse_infill_density | fill_density | infill_sparse_density | "15%" (Orca, Bambu, Prusa), 15 (Cura) |
| infillPattern | sparse_infill_pattern | fill_pattern | infill_pattern | gyroid, lightning, cubic: same name in the four slicers |
| supports.enabled | enable_support | support_material | support_enable | 1 / 0 (Orca, Bambu, Prusa), True / False (Cura) |
| supports.type | support_type | support_material_style | support_structure (plate only) | Support Types |
| adhesion = brim | brim_type | brim_type | adhesion_type (plate only) | Adhesion |
| adhesion = raft | raft_layers | raft_layers | adhesion_type (plate only) | Adhesion |
| speed.outerWall | outer_wall_speed | external_perimeter_speed | speed_wall_0 | mm/s |
| speed.innerWall | inner_wall_speed | perimeter_speed | speed_wall_x | mm/s |
| speed.infill | sparse_infill_speed | infill_speed | speed_infill | mm/s |
| speed.print | (no single equivalent: EXP_007, not exported) | (no single equivalent: EXP_007, not exported) | speed_print (exported, 2.2.0; checked against maxPrintSpeed, EXP_004) | mm/s |
| vaseMode | spiral_mode (plate) | spiral_vase (plate) | magic_spiralize (plate) | 1 / 0, True / False |

## Settings Of The Whole Plate

These values come from the printer, the material and the filament. They are the same for every object of SlicyWeb (one printer, one material, one filament). When the recommendations of two objects still differ on one of them, the values of the first object (order of the Object Panel) are written, with the warning EXP_015 naming the others (2.1.0, lot 117).

PrusaSlicer (2.3.0, lot 119): these values are not written in a file. Since 2.6.0 (lot 181, Q23 A), they are those of the profiles of PrusaSlicer chosen; the column gives the names of the settings of PrusaSlicer, not exported.

OrcaSlicer and Bambu Studio (2.6.0, lot 181, Q21 A): speed.travel and the skirt are no longer exported (the process of the slicer chosen gives them); the other rows stay in the filament profile. The vase mode is written in the plate of the 3MF (Bambu Family).

| SlicyWeb | OrcaSlicer / Bambu Studio | PrusaSlicer | Cura | Conversion |
|----------|---------------------------|-------------|------|------------|
| temperature.nozzle | nozzle_temperature, nozzle_temperature_initial_layer (filament) | temperature, first_layer_temperature | material_print_temperature, material_print_temperature_layer_0 | °C |
| temperature.bed | every plate type (Q9 A): cool_plate_temp, eng_plate_temp, hot_plate_temp, textured_plate_temp, supertack_plate_temp, textured_cool_plate_temp, and the same with _initial_layer (filament; textured_cool_plate_temp and textured_cool_plate_temp_initial_layer in OrcaSlicer only; supertack_plate_temp exists in both, corrected in 2.1.0) | bed_temperature, first_layer_bed_temperature | material_bed_temperature, material_bed_temperature_layer_0 | °C |
| cooling.fanSpeed | fan_min_speed and fan_max_speed, the same value (Q15 A) | min_fan_speed and max_fan_speed, the same value | cool_fan_speed_min and cool_fan_speed_max, the same value | % |
| cooling.minimumLayerTime | slow_down_layer_time (filament) | slowdown_below_layer_time | cool_min_layer_time | s |
| retraction.distance | filament_retraction_length (filament override) | retract_length | retraction_amount | mm (Retraction) |
| retraction.speed | filament_retraction_speed (filament override) | retract_speed | retraction_speed | mm/s (Retraction) |
| speed.travel | travel_speed (process; not exported since 2.6.0) | travel_speed (not exported) | speed_travel | mm/s |
| adhesion = skirt | skirt_loops = 1 (process; not exported since 2.6.0) | skirts = 1 (not exported) | adhesion_type = skirt, skirt_line_count = 1 | RECOMMENDATION_RULES.md 1.2.0 (Q13 A) |

## Support Types

Answer Q17 A (resolves KI-012): the supports are the automatic supports of the slicer; the slicer places them with its own angle.

| SlicyWeb | OrcaSlicer / Bambu Studio | PrusaSlicer | Cura |
|----------|---------------------------|-------------|------|
| enabled false | enable_support = 0 | support_material = 0 | support_enable = False |
| tree | support_type = tree(auto) | support_material_style = organic | support_structure = tree |
| standard | support_type = normal(auto) | support_material_style = grid | support_structure = normal |

The values normal and tree of version 1.2.0 for OrcaSlicer and Bambu Studio were wrong: the slicer only accepts normal(auto), tree(auto), normal(manual), tree(manual).

## Support Zones

Version 2.7.0 (lot 182, ADR-049, decision 187 Q7 to Q10 A; SUPPORT_GENERATION_SPEC.md 1.2.0, Support Zones). The request of the export carries, for each object whose supports are enabled, the triangles of the zones kept (chosen by SlicyWeb and the corrections of the user) and of the zones left without support (API_SPEC.md 2.15.0); a sunk object gives them on its cut mesh (Sunk Objects). Supports disabled (by the user, a vase, the type none): nothing of this section is written.

| | OrcaSlicer / Bambu Studio | PrusaSlicer | Cura |
|-|---------------------------|-------------|------|
| zones kept | attribute paint_supports="4" on each triangle (enforcer) | attribute slic3rpe:custom_supports="4" | supports of Cura, support_angle = 60 for the object |
| supports only there | support_type = tree(manual) or normal(manual) | support_material_auto = 0 | — |
| build plate only | support_on_build_plate_only = 1 when no zone is on the part, otherwise 0 | support_material_buildplate_only = 1 or 0 | — (a setting of the whole plate in Cura) |
| zones left out | not painted: no support | not painted | blockers (anti_overhang_mesh) |

- "4" is a whole triangle in the state enforcer, as the slicers write it (TriangleSelector::serialize of OrcaSlicer 2.5.2 and PrusaSlicer 2.9.2: two bits of split 0, then the state 1 on two bits, read as a hexadecimal digit from the end). normal(manual) and tree(manual) generate only the enforcers (PrintConfig.cpp of OrcaSlicer 2.5.2); support_material_auto = 0 does the same in PrusaSlicer (PrintConfig.cpp of PrusaSlicer 2.9.2). Verified (source); the closure check 1 opens such a file in OrcaSlicer.
- Without any zone kept, the supports are disabled for the object (enable_support = 0, support_material = 0, support_enable = False), even when the preset asks for them.
- Cura (Q8 A): Cura has no enforcer per triangle in a 3MF. The object keeps the automatic supports of Cura with support_angle = 60 (the angle of SlicyWeb) as its own setting; each zone left without support (a zone under 4 mm2, a short bridge, a zone removed by the user) gets one blocker: a box around the zone, 1 mm wider on each side, written as one more object of the 3MF, named "SlicyWeb support blocker", with the settings anti_overhang_mesh = True and drop_to_buildplate = False (read by ThreeMFReader of Cura 5.13). A box that meets the box of a zone kept is not written (it would remove a support needed); 500 blockers at most per export. The tree or normal choice stays a setting of the whole plate (Settings Of The Whole Plate).
- Islands are always among the zones kept (SUPPORT_GENERATION_SPEC.md 1.2.0); in Cura, their first layer floats, so Cura supports them at any angle.
- The objects and the settings of each object stay as above; the mapping files do not change (format 1): the keys of this section are constants of the code (src/slicer_export/).

## Expert Settings

Version 2.8.0 (lot 183, ADR-049, decision 187 Q14 to Q20 A). Computed at the export (src/slicer_export/ExpertSettings.ts) from each object as it is printed: rotation and scale applied, its bottom at Z = 0, the part of a sunk object above the plate only. Nothing is stored in the project (no field of DATA_SCHEMA.md, no change of the WYPROJ format). Only choices and computations of SlicyWeb (Q20 A, decision 47): never a value read in a profile of a slicer. Nothing for an object in vase mode or without a recommendation.

```text
Seam (Q14)        in a corner: mechanical_part, gear, bracket, tool,
                  structural_part, functional_part, enclosure, container;
                  at the back, with a scarf joint: figurine, miniature,
                  vase, decorative_object, articulated_model; other
                  categories: the seam of the slicer
Variable layers   (Q15) on a slope, a layer of height h makes a step of
                  h x |nz|; each band of 0.05 mm gets the thickest layer
                  whose step stays under half the layer height of the
                  object, between the thinnest layer (a quarter of the
                  nozzle, 0.08 mm at least) and the layer height of the
                  object; flat faces (within 5 degrees) and walls make no
                  step; none when every layer keeps the layer height
Ironing (Q16)     the highest top only, when its flat faces (within 5
                  degrees, 0.05 mm from the top) cover 15 % of the
                  footprint (width x depth) at least; never a figurine or
                  a miniature
Stronger walls    (Q17) sections every 0.5 mm (400 at most): thin when
                  2 x area / outline < 2 mm, narrow when the area is under
                  a quarter of the largest section above; only where the
                  walls go up (a section 1 mm below or above within 30 %
                  of its area: not the cap of a rounded object); ranges
                  1 mm wider each side, merged; 2 walls more there; over
                  90 % of the height: 2 walls more on the whole object
Small part (Q18)  footprint under 15 x 15 mm, or every section printed in
                  less than the minimum layer time of the recommendation
                  (walls at the outer wall speed, infill at the infill
                  speed, line width = nozzle): the outer wall speed
                  halved; the cooling unchanged
Precise outer     (Q19) the mechanical categories above; elephant foot and
wall              hole compensation stay those of the slicer
```

| | OrcaSlicer | Bambu Studio | PrusaSlicer | Cura (per model) |
|-|------------|--------------|-------------|------------------|
| seam in a corner | seam_position = aligned | seam_position = aligned | seam_position = aligned | z_seam_type = sharpest_corner |
| seam at the back | seam_position = back | seam_position = back | seam_position = rear | z_seam_type = back, z_seam_position = back |
| scarf joint | seam_slope_type = external | — (no such setting) | scarf_seam_placement = contours | scarf_joint_seam_length = 10 x nozzle |
| ironing | ironing_type = topmost | ironing_type = topmost | ironing = 1, ironing_type = topmost | ironing_enabled = True, ironing_only_highest_layer = True |
| variable layers | Metadata/layer_heights_profile.txt | same | Metadata/Slic3r_PE_layer_heights_profile.txt | adaptive_layer_height_enabled = True for the plate, only when every object has variable layers |
| tree supports with variable layers | support_style = tree_hybrid | support_style = tree_hybrid | no variable layers for the object | — |
| stronger walls | Metadata/layer_config_ranges.xml: layer_height, wall_loops + 2 | same | Metadata/Prusa_Slicer_layer_config_ranges.xml: layer_height, perimeters + 2 | wall_line_count + 2 on the whole object (no height range) |
| whole object | wall_loops + 2 | same | perimeters + 2 | wall_line_count + 2 |
| small part | outer_wall_speed / 2 | same | external_perimeter_speed / 2 | speed_wall_0 / 2 |
| precise outer wall | precise_outer_wall = 1 | — (no such setting) | — | — |

- Names and values read in the code of the slicers (verified, source): PrintConfig.cpp of OrcaSlicer 2.5.2, Bambu Studio and PrusaSlicer 2.9.2; fdmprinter.def.json of Cura 5.13 (z_seam_type, z_seam_position, scarf_joint_seam_length, ironing_enabled, ironing_only_highest_layer, wall_line_count, speed_wall_0 are settable per mesh; adaptive_layer_height_enabled is not).
- Layer heights file: one line per object with variable layers, "object_id=<n>|z;h;z;h…" (n: the object in the order of the 3MF, from 1; the start and the end of each run of the same height, the slicer interpolates between two points). Ranges file: `<objects><object id="n"><range min_z max_z><option opt_key="…">value</option>…`; each range carries layer_height (the slicers read it in every range: layer_height_profile_from_ranges). Both read at the import of the 3MF, without a project configuration (bbs_3mf.cpp, 3mf.cpp). Written only when an object needs them. A custom layer profile wins over the layer height of a range; the walls of the range still apply.
- Cura: the adaptive layers are a setting of the whole plate, in the stable profile; a plate whose objects all have variable layers gets a stable profile of its own, "<name> adaptive" (for example "SlicyWeb BIQU B1 PLA 0.20 adaptive"), so that the profile without them stays imported once (stable profile: version 2.6.0).
- Variable layers and organic supports (lot 183 v2, check 1 of Noam: OrcaSlicer refused to slice, "Variable layer height is not supported with Organic supports"). Print::validate refuses an object with variable layers and organic supports in the three slicers (verified, source: OrcaSlicer, Print.cpp: support_style organic, and default, which is organic for a tree; Bambu Studio, Print.cpp: tree_organic; PrusaSlicer 2.9.2, Print.cpp: support_material_style organic); height ranges with the layer height of the object are fixed layers and are accepted (check_object_layers_fixed). SlicyWeb never writes the combination: OrcaSlicer and Bambu Studio, an object with variable layers and tree supports gets support_style = tree_hybrid (a tree that is not organic, an object setting of both), the variable layers kept; PrusaSlicer, whose only tree is organic, keeps the organic supports and writes no variable layers for that object (the report leaves out variableLayers). Cura: no such rule (its tree supports accept adaptive layers).
- Report: the codes written for each object (seamCorner, seamBack, scarf, variableLayers, ironing, strongerWalls, smallPart, preciseWall), only those the slicer received (API_SPEC.md 2.16.0).

## Adhesion

| SlicyWeb | OrcaSlicer / Bambu Studio | PrusaSlicer | Cura |
|----------|---------------------------|-------------|------|
| none | brim_type = no_brim (skirt: the process of the slicer, 2.6.0) | brim_type = no_brim (object); skirt: the print settings of PrusaSlicer (2.6.0) | adhesion_type = none |
| skirt | brim_type = no_brim (skirt: the process of the slicer, 2.6.0) | brim_type = no_brim (object); skirt: the print settings of PrusaSlicer (2.6.0) | adhesion_type = skirt |
| brim | brim_type = outer_only (width of the slicer, Q14 A) | brim_type = outer_only (width of the slicer) | adhesion_type = brim |
| raft | raft_layers: not exported in Phase 14 (no raft is recommended, RECOMMENDATION_RULES.md) | idem | idem |

## Retraction

Answer Q16 A: when printer.extruder.type is unknown (24 printers on 2026-11-28, every Bambu Lab printer among them), the retraction is not exported: the slicer keeps its own value, made for the machine; the report says it (EXP_009).

## Values Never Guessed

A value of a list without an explicit translation in the mapping file is not guessed: the value of the slicer is kept, with the warning EXP_008. A setting without equivalent is not exported, with the warning EXP_007. Z-hop and ironing are not exported in Phase 14 (Q18 A).

---

# Settings Of Several Objects

Answer Q11 A: one export for the whole plate. Each object gets its own settings when the slicer accepts them for one object (Settings Of Each Object).

When a value exists for the whole plate only in the target slicer (Cura: layer height, support type, adhesion; every slicer: the skirt and the vase mode) and the objects differ:

```text
layer height    the smallest one
adhesion        the strongest one: raft, then brim, then skirt, then none
support type    tree when an object with supports uses tree, otherwise
                standard
vase mode       on only when every object is in vase mode
skirt           on when one object has a skirt (2.1.0: the objects
                without adhesion get it too, named by EXP_015)
common values   those of the first object (Settings Of The Whole Plate)
```

and the warning EXP_015 names the objects that do not get their own value.

Cura (2.2.0, lot 118): the raft is never exported (EXP_007), so the strongest adhesion is taken among the other objects; skirt_line_count = 1 is written only when the adhesion of the plate is skirt; the support type is written only when an object has supports (support_enable stays for each object). The messages say "In Cura": export.issue.plateLayer, plateAdhesion, plateSupport (and plateVase, plateCommon as for the Bambu Family).

PrusaSlicer (2.3.0, lot 119): the layer height, the supports (support_material, and support_material_style when the object has supports) and the brim are settings of each object. The skirt, the vase mode and the common values follow the same rules, in the list of values to set by hand, with the same warnings EXP_015 (plateSkirt, plateVase, plateCommon).

Lot 181 (2.6.0, decision 187): the skirt is no longer exported to OrcaSlicer, Bambu Studio and PrusaSlicer (the profiles of the slicer give it): the warning plateSkirt is removed. PrusaSlicer: the common values are no longer exported either, so plateCommon and EXP_009 are no longer given for it; plateVase stays (the vase mode is on only when every object is a vase). OrcaSlicer and Bambu Studio: plateCommon compares the values of the filament profile only (the travel is not exported).

---

# Slicer Profile Names

Answer Q5 A: to name the printer and the filament of the slicer (as "BIQU B1 (0.4 nozzle)" and "Generic PLA @System" in OrcaSlicer, or the definition biqu_base in Cura), SlicyWeb keeps a table in its mapping files:

```text
SlicyWeb printer id   -> name of the printer profile of each slicer
                         (and its process profile, its quality type in Cura)
material family       -> name of the generic filament of each slicer
```

Only the names are kept, as references; never a value of a slicer profile (PASSATION.md decision 47 unchanged). Where each name was read, and when, is written in data/templates/SOURCES.md. KI-023 (legal advice) covers these names.

Material without filament (Q7 A): the profile inherits from the generic filament of the slicer for the family of the material, with the temperatures of SlicyWeb.

Printer without equivalent (Q6 A): the export is done with the objects and their own settings; the common settings are not exported; warning EXP_016 "Choose your printer in the slicer". A printer of the user (Local Custom) is always in this case.

Material family without a generic filament for the printer in the slicer (2.1.0): the process profile is written, the filament profile is not; warning EXP_016 "Choose your filament in the slicer". Since 2.6.0 (lot 181), no profile is written then: the report names the printer and its process to choose.

Process (2.6.0, lot 181, Q21 A): the name of the process stays in the table; it is no longer inherited, it is the process the report asks to choose in OrcaSlicer and Bambu Studio (any other process of the printer works: each object brings its own settings). The family is the category of the material (PLA, PETG, ABS, ASA, TPU).

How a name is chosen (2.1.0, lot 117; read in the profiles of OrcaSlicer 2.5.2 and of Bambu Studio master on 2026-11-29):

```text
printer    the system printer profile of the slicer (instantiation true)
           for the same brand and model, nozzle 0.4 mm; a model with
           another name (as "+" models) is not taken
process    the default process of that printer when it exists and is
           made for it, otherwise its only "0.20mm Standard" process
filament   "Generic <family>" made for that printer, otherwise the
           generic filament made for every printer ("@System")
```

Lot 117: 58 printers of SlicyWeb have names in OrcaSlicer, 19 in Bambu Studio (Bambu Studio has no BIQU printer). The printers without names, and why, are listed in data/templates/SOURCES.md.

Lot 190 (2.9.0, Phase 20 subject 2, decision 13 of lot 189): the 8 printers of the profiles v1.5.0 read in the code of each slicer on 2026-12-28 (OrcaSlicer 2.5.2, Bambu Studio master 9d78c04, Cura 5.13.0). The rule for a printer with several nozzles or heads: its profile named exactly brand, model and "0.4 nozzle" (this also names the Bambu Lab H2C). OrcaSlicer: H2C, H2D, H2S, P2S, Creality Ender-3 V4, Elegoo Centauri Carbon 2, Elegoo OrangeStorm Giga (65 printers); Bambu Studio: H2C, H2D, H2S, P2S (23 printers). Not named: Anycubic Kobra 4 (no profile in OrcaSlicer or Bambu Studio), Prusa XL+ 5-Toolhead (OrcaSlicer has "Prusa XL 5T", another model), and none of the 8 in Cura (no definition). The mapping file is 1.1.0 (templates/ of the profiles v1.5.1).

Cura (2.2.0, lot 118; read in resources/definitions of Cura 5.13.0 on 2026-11-29):

```text
printer      the visible definition of Cura for the same brand and
             model (its name, as Cura lists it); the Ender-3 V2 of
             SlicyWeb is "Creality Ender-3 / Ender-3 v2"
definition   the quality definition of that printer (quality_definition,
             or the printer itself when it has its own qualities, or
             fdmprinter when it has none)
qualityType  the quality of 0.2 mm of that definition: standard first,
             then draft, then the 0.2 mm quality of the brand
plateShifted yes when the center of the plate of the printer in Cura is
             more than 2 mm from the center of the plate of SlicyWeb
             (half the difference of machine_width or machine_depth and
             the build volume of SlicyWeb); the sizes are not kept
```

25 printers of SlicyWeb have a printer in Cura. Cura has no filament profile to name: the material is chosen in Cura (step 3).

PrusaSlicer (2.3.0, lot 119): no profile of PrusaSlicer is named. The user chooses the printer, the filament and the print settings in PrusaSlicer (step 1); EXP_016 is never given.

---

# Filament Slots

Phase 20, subject 2 (2.9.0, lot 190, ADR-050; decision 199 of Noam, Q16 A to Q21 A, Q27 A, Q35 A, Q36 A). The project has 1 to 64 slots of filaments (DATA_SCHEMA.md 3.33.0); each object, and each part of an object of a 3MF file, has a slot. With one slot, every export is the one of before. With two slots or more:

```text
OrcaSlicer,    one filament profile per slot: "<name> - filament N.json",
 Bambu Studio  named "<name> - SlicyWeb N <family> <color name>", inherits
               the generic filament of the printer for its family, with
               the values of its material (temperatures within the
               printer, cooling, retraction) and default_filament_colour
               (the color of the slot, read by the slicer for the slot:
               PresetComboBoxes.cpp); no file for a slot without a
               generic filament (EXP_016). In model_settings.config: the
               metadata extruder of each object (from 1), and of each
               part; an object with parts is written with components,
               each part an object of its own (ids after the objects of
               the plate), part subtype normal_part with its extruder
               (bbs_3mf.cpp: the extruder of the only part of an object
               is not read, the one of the object is)
PrusaSlicer    the metadata extruder of the object and of each volume
               (Slic3r_PE_model.config, volume firstid lastid by the
               triangles written); the filaments are chosen in
               PrusaSlicer, on a printer with as many extruders (MMU3,
               several heads)
Cura           cura:extruder_nr of each mesh (from 0, ThreeMFReader.py),
               only when the printer has as many heads as slots (the
               UltiMaker S5 to S8 and the Factor 4 Plus: 2); an object
               with parts is a group, each part a mesh with the settings
               of the object and its extruder (the settings of a group
               are not those of its meshes). Otherwise one filament for
               the plate, EXP_019
```

Rules: the window sends only the slots the printer accepts (the objects of a slot beyond take the last one, shown in the Printer tab); a slot without a material stops the export (EXP_020); a sunk object with parts is cut part by part, each part closed on its own; a part all under the plate is left out. The report lists the slots to choose in the slicer ("Filament 2 (Blue): choose …"); Bambu Studio adds the sync of the AMS. Recommendations and estimations stay those of slot 1 (subject 4).

Order of the steps for OrcaSlicer and Bambu Studio with several filament files (2.10.0, lot 191, decision 202): add the printer, import the filament files together, choose the printer and the process, open the project, then a line saying that the colors of the object are right only after the SlicyWeb profile of each line is chosen (2.10.1, lot 192, decision 203), then for each line of the Filament list, line 1 included, the exact profile of its slot ("Filament 1 (White): choose exactly …"), and the sign of a wrong choice. No color of a slot is written in the 3MF (checked on 2026-12-31 in Plater.cpp of OrcaSlicer 2.5.2 and Bambu Studio master 9d78c04): the slicer gives the lines it adds a color of its own (get_next_color_for_filament), and the only file it reads the colors from, Metadata/project_settings.config, is loaded as a whole project config over the default values of every setting (FullPrintConfig::defaults, load_config_model), which would replace the printer, filament and process of the user (decision 187, Q21); Metadata/slice_info.config only informs the printing. The slicer adds the filaments 2 and more only when the project is opened (Plater.cpp), so a profile chosen before is lost; a line left on a profile of the slicer for another plate gives, at the slice, "Plate 1: … is not suggested for use printing filament … please set this filament's bed temperature to a number that is not zero" (Plater.cpp, a bed temperature 0 for the type of plate). The filament profiles of SlicyWeb write the bed temperature for every type of plate of the slicer (mapping bedTemperature): OrcaSlicer 2.5.2 supertack, cool, textured_cool, eng, hot, textured; Bambu Studio cool, eng, hot, textured, supertack, effect (3D Effect plate, added in mapping 1.2.0), each with its _initial_layer; checked in PrintConfig.cpp on 2026-12-30.

---

# Painted Colors

Phase 20, subject 3 (2.10.0, lot 191, ADR-050; decision 199 of Noam, Q22 A to Q24 A, Q36 A). An object painted (DATA_SCHEMA.md 3.34.0, Object Paint Schema; IMPORT_EXPORT_SPEC.md, Painted Colors Of A 3MF File) is sent with its painted triangles when the project has two slots or more; a state above the last slot is the slot 1.

```text
OrcaSlicer,    attribute paint_color="<text>" on each painted triangle
 Bambu Studio  of the mesh (of its part, from the first triangle of the
               part, for an object with parts), next to paint_supports
PrusaSlicer    attribute slic3rpe:mmu_segmentation="<text>"; states 1 to
               15 (TriangleSelector.hpp, Extruder15); a state above is
               the slot 1
Cura           not written: Cura 5.13 reads no paint of a slicer
               (ThreeMFReader.py reads only its own texture); warning
               EXP_021, the object prints with its filament
Sunk object    cut at the plate (Sunk Objects): a triangle kept whole
               keeps its text; a piece of a triangle cut gets the main
               color of its triangle, nothing when that is no color; the
               closing faces are not painted
```

The request is checked in the main process (API_SPEC.md, ExportIPC): one text per triangle, ascending, each triangle in the mesh, states 1 to the number of slots, two slots or more.

---

# Validation Rules

Before writing any file:

```text
1. The target slicer is supported (EXP_001)
2. The mapping file is valid and covers the slicer (EXP_005); EXP_010 is
   never given: SlicyWeb does not read the version of the installed
   slicer, the window shows the versions covered (Rule V2, 2.1.0)
3. Every visible object has a recommendation up to date (EXP_003): the
   Export window first waits for the analyses and recommendations in
   progress, with a Cancel button (Q19 A)
4. Every exported value is inside the limits of the printer (speeds,
   temperatures; the layer height at most the nozzle diameter) and inside
   the ranges of the Recommended Profile Schema (EXP_004); a temperature
   outside the range of the material stays a critical warning (Q22 A);
   the print speed is checked for Cura only, the only slicer it is
   exported to (2.2.0; not exported to PrusaSlicer, 2.3.0)
5. Every visible object is inside the build volume of the printer
   (EXP_013, same test as the Plate Check SCN_001; Q20 A)
6. No two visible objects touch: their boxes seen from above do not overlap
   (EXP_014, the boxes of Arrange; Q21 A)
7. The cut of every sunk object is closed (EXP_018; 2.4.0, lot 139,
   Placement Of The Objects, Sunk Objects)
```

Any failed rule stops the export before any file is written; the window says why.

A critical warning of a recommendation (as TEMPERATURE_UNSUPPORTED) does not stop the export; it is shown in red in the Export window before the confirmation (Q22 A).

Hidden objects (visible false) are not exported and not checked; the report says how many ("1 hidden object not exported"). The name of an object is the name shown in the Object Panel.

Scene checks (rules 5 and 6) are done again at every export: moving an object does not make its analysis outdated (DATA_SCHEMA.md, Object Reference Rules, rule 8).

---

# Export Window

Answers Q23 to Q26 A. The details of the window are in GUI_SPEC.md 2.3.0 (Export Window).

```text
Opening      File > Export To Slicer… (Ctrl+E) and the button Export of
             the toolbar, after Generate; disabled while no object is
             visible, or no printer or no material is selected
Window       the target slicer (the slicers exported by this version:
             OrcaSlicer and Bambu Studio in lot 117, Cura in lot 118,
             PrusaSlicer in lot 119; at the opening the
             slicer of the project, otherwise the last one chosen,
             otherwise OrcaSlicer), the exported objects
             with their main settings (the rest under "Details"), the
             warnings and what blocks, the button Export…
Save         the Save dialog of Windows; name: the name of the project,
             otherwise the name of the first object without the extension
             of its file (.stl, .3mf; 2.3.2, lot 121), otherwise "Untitled";
             folder: the last folder of an export during the session,
             otherwise the folder of the project, otherwise Documents;
             Windows asks before replacing a file
Report       in the same window: the files written (name, folder, button
             "Show in folder"), what was exported, what was not (with the
             reason), the warnings, what to do in the slicer; for
             PrusaSlicer, the profiles to choose (2.6.0; the values to
             set by hand until lot 180, 2.3.0); for Cura, the state of
             the stable profile: new, unchanged or changed (2.6.0); the preset
             of each object, by the name of the preset of the user when
             it uses one (2.3.3, lot 126, ADR-042, Q19 A); the depth
             cut from each sunk object (2.4.0, lot 139, Q17 A); the
             expert settings of each object (2.8.0, lot 183); before the
             steps, a note "Your settings are not changed" with where to
             save them (2.8.0); the steps in a box titled "In <slicer>",
             numbered (2.8.0)
```

The report is not stored (Q25 A).

## Import Safety

Version 2.8.0 (lot 183, request of Noam, decision 189). Checked in the code of each slicer: importing the files of SlicyWeb never replaces or changes a setting of the user without asking.

| Slicer | What is imported | Checked | Where to save the settings |
|--------|------------------|---------|----------------------------|
| OrcaSlicer, Bambu Studio | one filament profile in the name of SlicyWeb ("<plate> - SlicyWeb"), inheriting a filament of the slicer | PresetBundle::import_json_presets: a profile of the slicer (system) with the same name is never replaced; a profile of the user with the same name: the slicer asks ("A config exists with the same name… Do you want to overwrite it?"), which can only be a previous export of SlicyWeb; the inherited filament is not changed | File > Export > Export Preset Bundle… |
| Cura | the stable profile of SlicyWeb ("SlicyWeb <printer> <filament> <layer>") | CuraContainerRegistry.importProfile: the name comes from the file, then a unique name: an existing profile is never replaced ("#2") | Preferences > Configure Cura… > Profiles, the profile, Export |
| PrusaSlicer | no profile (the 3MF imported, File > Import) | the objects and their settings only | File > Export > Export Config Bundle… |

The window shows, before the steps, a note with a shield: "Your settings are not changed", what SlicyWeb adds in that slicer, and the advice to save the settings before the import with the exact menu (GUI_SPEC.md 2.18.0). Opening the 3MF of OrcaSlicer or Bambu Studio as a project changes only the plate open (its objects); the 3MF carries no project configuration since lot 181.

---

# Project Data

Answer Q27 A (DATA_SCHEMA.md 3.18.0):

```text
targetSlicer (project)          the slicer chosen for the project, or null
export.lastSlicer (settings)    the last slicer chosen; a new project
                                starts with it
```

The output mode and the report are not stored. An export never changes the settings of the project; choosing another slicer marks the project modified.

---

# Warning And Error Codes

Family EXP of ERROR_CODES_SPEC.md 2.10.0 (Q31 A):

| Code | Severity | Meaning |
|------|----------|---------|
| EXP_001 | Error | Unsupported target slicer |
| EXP_002 | Reserved | Replaced by EXP_016 (a printer without equivalent does not block) |
| EXP_003 | Error | Recommendation missing or not up to date |
| EXP_004 | Error | Value outside the printer or material limits |
| EXP_005 | Error | Invalid or unsupported mapping file |
| EXP_006 | Error | Export file could not be written |
| EXP_007 | Warning | Setting without equivalent in the target slicer (not exported); PrusaSlicer: the settings of the whole plate, to set by hand (2.3.0; removed in 2.6.0, lot 181: the profiles of PrusaSlicer give them) |
| EXP_008 | Warning | Value of a list without translation (slicer value kept) |
| EXP_009 | Warning | Value missing from the data of SlicyWeb (slicer value kept) |
| EXP_010 | Warning | Target slicer version not covered by the mapping file |
| EXP_011 | Reserved | Command line slicing failed (Mode 2, not implemented) |
| EXP_012 | Reserved | Slicer executable not found (Mode 2, not implemented) |
| EXP_013 | Error | Object outside the build volume |
| EXP_014 | Error | Objects touching (boxes seen from above overlap) |
| EXP_015 | Warning | Common value different between the objects |
| EXP_016 | Warning | Printer, or material family, without equivalent in the target slicer |
| EXP_017 | Warning | Objects shifted in the target slicer: its plate has another size (Cura, 2.2.0) |
| EXP_018 | Error | The cut of a sunk object under the plate could not be closed (2.4.0, lot 139) |
| EXP_019 | Warning | Cura: the plate is printed with filament 1, the printer has fewer heads than the slots of the filaments (2.9.0, lot 190) |
| EXP_020 | Error | A slot of the filaments without a material (2.9.0, lot 190) |
| EXP_021 | Warning | Cura: the painted colors are not exported, the painted objects print with their filament (2.10.0, lot 191) |

All user-facing messages use the internationalization system (src/i18n/). No message text is hardcoded.

---

# Security Rules

The export system must:

- Never modify the user's slicer installation or the slicer's own profiles
- Write only the files chosen by the user in the Save dialog
- Never overwrite an existing file without the confirmation of Windows
- Never download, install or start a slicer

Answer Q30 A:

- The export logic lives in src/slicer_export/, without any dependency on Electron (KI-024 B), and runs in the main process
- The mapping files are read and validated (Zod, SlicerMappingSchema) by the main process
- The window sends the objects (with their triangles, as for the project) and their settings; the main process opens the Save dialog and writes; the window receives only the name and the folder to show
- Two channels: export:slicer and export:showInFolder (37 channels); export:slicerGcode is not created (Mode 2)
- Every IPC payload is validated with Zod before use

Reference: SECURITY_SPEC.md

---

# Architecture

```text
GUI (Export window) → SlicerExportService (window)
↓
IPC Layer (export:slicer) → ExportIPC (main process, Save dialog)
↓
SlicerExportManager → ExportValidator → SettingsMapper (CuraSettingsMapper, PrusaSettingsMapper) → Family exporter
↓
File writing (main process)
```

Modules (created in lots 117 to 119):

```text
src/services/SlicerExportService.ts        window side: collects the
                                           objects and opens the window
src/slicer_export/
├── SlicerExportManager.ts                 orchestrates validation, mapping
│                                          and export
├── SettingsMapper.ts                      applies the mapping files and the
│                                          conversions, the plate rules
├── CuraSettingsMapper.ts                  the same for Cura (lot 118)
├── PrusaSettingsMapper.ts                 the same for PrusaSlicer, and
│                                          the vase mode to set by hand
│                                          (lot 119; lot 181)
├── ExportValidator.ts                     Validation Rules
├── ExportReportBuilder.ts                 the export report
├── ExportError.ts                         EXP_001, EXP_005, EXP_006
├── BambuFamilyExporter.ts                 OrcaSlicer and Bambu Studio
├── CuraFamilyExporter.ts                  Cura
└── PrusaFamilyExporter.ts                 PrusaSlicer
src/schemas/SlicerMappingSchema.ts         Zod schema of the mapping files
src/types/SlicerExport.ts                  target slicer, report
src/electron/ipc/ExportIPC.ts              the two channels
```

The zip files are written with fflate (already a dependency). No new npm package.

Rules:

- The GUI never writes export files
- Exporters contain no recommendation logic
- Exporters never change a value except through a documented conversion
- The mapping data is the only place where slicer setting names and slicer profile names are defined

When these modules are created, FILE_STRUCTURE.md, DIRECTORY_PURPOSES.md, API_SPEC.md (channels), GUI_SPEC.md (File menu, toolbar, Export window), USER_SETTINGS_SPEC.md (export.lastSlicer), IMPORT_EXPORT_SPEC.md and TEST_PLAN.md are updated in the same lot.

---

# Testing Requirements

Unit tests:

- Each mapping entry, conversion and translation of a list
- The plate rules (Settings Of Several Objects)
- Each validation rule
- The placement (a cube at x = -20 mm on a plate of 235 mm is at 97.5 mm in the slicer)
- PrusaSlicer: the settings of each object in Metadata/Slic3r_PE_model.config, one volume with every triangle, no Slic3r_PE.config, no value to set by hand except the vase mode of a plate of vases, the printer and the filament to choose in the report (2.6.0)
- Zero setting (2.6.0, lot 181): no process profile for the Bambu Family, the plate with spiral_mode only for a plate of vases; the stable profile of Cura (name, file, fingerprint that changes only with its values); the record of the profiles of Cura in settings.json (each entry read on its own, 50 at most); new, unchanged, changed
- The files written: structure of the zip, XML and JSON read back
- Sunk objects (2.4.0, lot 139): the cut at Z = 0 (volume, face on the plate, closed mesh, damaged mesh), the depth in the report, EXP_018

End-to-end tests:

- File > Export To Slicer, the window, a file written in a temporary folder, the report
- A sunk object exported to OrcaSlicer: the 3MF read back holds only the part above the plate; the line of the report (2.4.0, lot 139)
- Zero setting (2.6.0, lot 181): OrcaSlicer, 2 files and the step "Import Configs" of one file; Cura, the stable profile, then the same plate exported again: the step "unchanged"; PrusaSlicer, 2 steps, the printer and the filament named, no list of values

Manual checks of Phase 19 subject 2 (decision 187, Q27 A; lot 181): at the closure of the subject, 2 checks of 2 short steps, with OrcaSlicer and Cura (Bambu Studio has the same files and is not checked, Q5 A): the files imported and opened, then sliced without changing any setting.

Manual checks (Noam, 2026-12-01, decision 133; replaces the rule of 2026-11-29): no manual check during the phase; at the closure (lot 120) only, at most 5 important checks of what the end-to-end tests cannot check (opening the files in the slicers, Windows dialogs): the profile imported in Cura, the 3MF opened in Cura with the settings of each model, the duration and weight of Cura against the estimation of SlicyWeb (KI-032), the profiles and the 3MF in OrcaSlicer, the 3MF imported in PrusaSlicer (optional). They replace the checks of lots 117 to 119, not done. A mapping entry becomes Verified (file) after its check.

Duration (KI-032, Q34 answer of Noam): measured with Cura in lot 120 (3 models exported, duration and weight read in Cura, compared with the estimation of SlicyWeb). Not done at the closure (decision 134): KI-032 stays open, moved to Phase 15.

Results of the closure (Noam, 2026-12-01, decision 134): check 1 passed (the profile "<name> - SlicyWeb" imported in Cura 5.13.0, in Custom profiles, quality Standard): the file .curaprofile is Verified (file). Checks 2 to 5 not done: every mapping entry stays Verified (source).

---

# Verification Rules

## Rule V1

A mapping entry, a file structure or a slicer profile name marked Unverified is not implemented. Verified (source) entries are implemented; their lot checks them in the slicer (Verified (file)).

## Rule V2

Each mapping file declares the slicer versions it covers. An export to a version outside this range gives the warning EXP_010. SlicyWeb does not read the version of the installed slicer (it never starts a slicer): the Export window shows the versions covered, and EXP_010 is not given (2.1.0, lot 117).

## Rule V3

When a target slicer changes a setting name or a file format, only the mapping data and the affected exporter are updated.

---

# Implementation Phase

Phase 14 of PHASES_IMPLEMENTATION_PLAN.md (Target Slicer Export):

```text
Lot 115   analysis and questions (Q1 to Q36)
Lot 116   documentation (this version) and test files
Lot 117   OrcaSlicer and Bambu Studio: export, window, report, project
Lot 118   Cura
Lot 119   PrusaSlicer
Lot 120   closure: the 5 manual checks of the phase (KI-032 measured with Cura)
```

Phase 19 of PHASES_IMPLEMENTATION_PLAN.md, subject 2 "zero setting in the slicer" (ADR-049, decision 187): lot 181, version 2.6.0.

---

# Related Documents

```text
PROJECT_SPEC.md
DECISIONS.md (ADR-024, ADR-040, ADR-045, ADR-049)
IMPORT_EXPORT_SPEC.md
PRINT_SETTINGS_SPEC.md
PRINT_PRESETS_SPEC.md
RECOMMENDATION_RULES.md
PRINTER_PROFILE_SPEC.md
MATERIAL_PROFILE_SPEC.md
FILAMENT_SETTINGS_SPEC.md
DATA_SCHEMA.md
ERROR_CODES_SPEC.md
SECURITY_SPEC.md
GCODE_ENGINE_SPEC.md
```

---

# Golden Rule

An exported setting must mean exactly the same thing in the target slicer as in SlicyWeb.

When this cannot be guaranteed, the setting is not exported and the user is warned.

---

# End Of Document
