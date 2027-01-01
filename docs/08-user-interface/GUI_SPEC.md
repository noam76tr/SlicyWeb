# SlicyWeb Smart Slicer

# GUI SPECIFICATION

Version: 2.22.1

Status: Approved

Priority: Critical

---



# Purpose



This document defines the complete graphical user interface of the SlicyWeb Smart Slicer.



This specification serves as the reference for:



- Visual Design

- Layout

- Navigation

- User Experience

- Components

- Interaction Rules



The GUI should provide a familiar experience for users coming from:



- OrcaSlicer

- Bambu Studio

- PrusaSlicer

- Cura



while introducing a modern AI-assisted workflow.



---



# GUI Principles



The interface must be:



- Modern

- Fast

- Predictable

- Consistent

- Responsive

- Beginner Friendly

- Advanced User Friendly



---



# Design Priorities



Priority Order:



1. Clarity

2. Efficiency

3. Visibility

4. Accessibility

5. Aesthetics



---



# Visual Style



Theme:



Dark Theme default



Light Theme optional



System Theme optional



---



# Color Philosophy



Dark Theme:



```text

Background: #1E1E1E

Viewport: #252526

Panels: #2D2D30

Borders: #404040

Text: #FFFFFF

Accent: #4FA3FF

Warning: #FFB020

Error: #FF5A5A

Success: #27AE60

```



---



# Font



Primary Font:



```text

Inter

```



Hebrew Characters:

```text
Noto Sans Hebrew
```

Inter has no Hebrew glyphs. Noto Sans Hebrew follows Inter in the font stack, so Hebrew text keeps a consistent rendering while Latin text stays in Inter.

Fallback:



```text

Segoe UI

Roboto

Sans-serif

```



---



# Minimum Font Sizes



```text

Title       16px

Section     14px

Label       12px

Data        12px

Tooltip     11px

```



---



# Main Window



Layout:



```text

+--------------------------------------------------------+

| Menu Bar                                               |

+--------------------------------------------------------+

| Toolbar                                                 |

+--------------------------------------------------------+

| Update Bar (only while it has a message)                |

+--------------------------------------------------------+

| Object List |         3D Viewport      | Properties    |

|             |                          | Panel         |

|             |                          |               |

+--------------------------------------------------------+

| Notifications / Status Bar                              |

+--------------------------------------------------------+

```



---



# Window Areas



The application consists of:



```text

Menu Bar

Toolbar

Object Panel

Viewport

Properties Panel

Status Bar

```



---



# Menu Bar



Position:



Top



Always Visible



---



# File Menu



Functions:

```text

New Project

Open Project

Recent Projects

Save Project

Save As

Import…

Export To Slicer…

Import Profiles…

Export Profiles…

Close Project

Exit

```

Phase 13 (lot 111; DECISIONS.md, ADR-038; decision 119 of Noam, Q8 to Q19 A):

- New Project (Ctrl+N) and Close Project do the same thing: empty scene, Undo / Redo history emptied, "Untitled", not modified. The printer, the material and the filament chosen stay chosen (Q14 A). Close Project is disabled while the project is empty and was never saved.
- Open Project (Ctrl+O) opens the Open dialog of Windows, filtered on .wyproj. The project opened replaces the scene, without Undo (UNDO_REDO_SPEC.md, Project Operations). "Opening the project…" is shown above the viewport while the file is read. A file refused changes nothing in the scene (Q16 A); its message (PROJ_001 to PROJ_005, ERROR_CODES_SPEC.md 2.8.0) is shown above the viewport, as the messages of the import.
- Recent Projects ▸: the 10 last projects opened or saved, the most recent first, with their name (the full path when the pointer rests on it), then "Clear List". Disabled while the list is empty. A project not found gives PROJ_001 and leaves the list (Q17 A).
- Save Project (Ctrl+S) writes the file of the project; for a project never saved, it opens Save As. Save As (Ctrl+Shift+S) opens the Save dialog of Windows: folder proposed = the last folder used, otherwise Documents; name proposed = the name of the project, otherwise the name of the first object, otherwise "Untitled"; .wyproj is added when missing; Windows asks before replacing a file. Saving is possible during an analysis (Q10 A).
- Open WYPROJ and Export WYPROJ are removed (Q8 A): WYPROJ is the only project format.
- Exit (and the close button of the window) asks "Save the changes?" first when the project is modified.
- Before New, Open, a recent project, a .wyproj dropped, Close and Exit, the Unsaved Changes Dialog is shown when the project is modified.
- Export To Slicer… (Ctrl+E; Phase 14, lot 117, ADR-040; decision 126 of Noam, Q23 A), in its own group after Import…, opens the Export Window. Disabled while no object is visible, or no printer or no material is selected; Ctrl+E then does nothing.
- Import Profiles… and Export Profiles… (Phase 15, lot 131, ADR-043; decision 142 of Noam, Q7 and Q9 A), in their own group after Export To Slicer…: Import Profiles… opens the Open dialog of Windows, filtered on .wyprofiles, then the Import Profiles Window; Export Profiles… opens the Export Profiles Window. Always enabled.

- Import… (Ctrl+I; 2.15.0, lot 179, Phase 19 subject 1; Noam, 2026-12-21) replaces Import STL and Import 3MF: one line, in its own group after Save As, which opens the same file dialog as the Import button of the Toolbar, with the STL and 3MF files together (several files at once). Ctrl+I is read like Ctrl+O (in a text field too, not while a window or a menu is open), in Windows and in the site. The Menu Of The Scene keeps "Import…" without a shortcut shown.

Modified (Q11 A): the project is modified by every change written in the file: import, delete, duplicate, move, rotate, scale, rename, hide, lock, arrange, optimize, a change of printer, material or filament, a type of object chosen. The selection, the camera, the tab, the overhang display, the costs and the language do not count. Undo or Redo back to the state saved removes the mark (the place of the history at the save is kept). An empty project never saved is never modified.

Online version (2.12.0, lot 172, Phase 18 subject 2; DECISIONS.md, ADR-048; decision 175 Q12 to Q17, Q23 A): the same File menu, with these differences in the site:

- Open Project and Import Profiles… open the Open window of the browser. Save As and Export Profiles… open the Save window of Chrome and Edge; in Firefox and Safari there is no window: the file is downloaded, with the name proposed. Save Project writes the same file again in Chrome and Edge (the browser asks once for permission); in Firefox and Safari it downloads the file again, with the same name.
- Recent Projects ▸ only in Chrome and Edge (not shown in Firefox and Safari), with the name only (no path); the browser asks for permission again when a recent project is opened.
- New Project has no shortcut shown and Ctrl+N is not read (Ctrl+N opens a new window of the browser; Q23 A). Exit is not shown (a page cannot close its tab).
- Closing the tab, or leaving the page, while the project is modified: only the question of the browser ("Leave site?"), never the Unsaved Changes Dialog (Q16 A). The recovery copy stays in the browser and the Recovery Dialog is shown at the next start (Q17 A).
- Export To Slicer…: the 1 to 3 files are downloaded; the report says "The files were downloaded by the browser." instead of the folder and "Show in folder" (Q14 A).
- Firefox and Safari (2.13.0, lot 174; decision 175 Q11 A): after the first save of a visit (Save or Save As), a window "Save in this browser": "In this browser, Save downloads the project to your Downloads folder.", a box "Don't show again" and OK (has the focus; Escape is OK). Not shown again in the visit; never again once the box is checked (DATA_SCHEMA.md, Online Version Files). Chrome and Edge: never.

Window title (Q12 A): "name — SlicyWeb", with "• " before the name while the project is modified ("• cube — SlicyWeb"). The name of the project is the name of its file without .wyproj; before the first save, "Untitled" (translated, never written in a file; Q9 A).

## Unsaved Changes Dialog

Phase 13 (Q13 A). Title "Save the changes to “name”?", text "Your changes will be lost if you don't save them.", three buttons: Save (has the focus), Don't Save, Cancel. Escape is Cancel. Save on a project never saved opens Save As first; Save As cancelled: nothing happens. In Hebrew the buttons are mirrored (Save is at the left end).

## Recovery Dialog

Phase 13 (Q18 and Q19 A). Every 5 minutes (project.autoSave, project.autoSaveInterval; USER_SETTINGS_SPEC.md 2.4.0), and only while the project is modified, a recovery copy is written in the recovery folder of the user data folder, never in the file of the project; nothing is shown. The copy is removed at a save, at "Don't Save" and when SlicyWeb closes normally.

At start, when a copy is still there (crash, power cut, forced close): "SlicyWeb did not close normally" — "Recover “name” (saved on date at time)?", with Recover and Ignore. Recover opens the project, marked modified, attached to its file when it had one (Ctrl+S writes in it). Ignore removes the copy. A damaged copy is moved to recovery/quarantine (SECURITY_SPEC.md) with the message "The recovery copy was damaged: it was set aside and not opened." A normal start opens an empty scene: the last project is not opened again by itself.



---



# Edit Menu



Functions:



```text

Undo



Redo



Duplicate



Delete



Arrange



Select All



Deselect All



Preferences

```

Undo and Redo (Phase 6) undo and redo the last change of transform; they are disabled while their history is empty (UNDO_REDO_SPEC.md).

Duplicate (Ctrl+D) and Delete (Del) (lot 100, request of Noam) act on the selected objects; they are disabled while no object is selected, and do nothing during a gesture (drag, gizmo). Undo and Redo also undo and redo them (UNDO_REDO_SPEC.md 2.4.0).

- Delete: the objects leave the scene with their analysis and their recommendation (DATA_SCHEMA.md, Object Reference Rule 6). One object is deleted at once; several objects after the Delete Confirmation. Undo puts them back at their place, selected, with their analysis as it was.
- Duplicate: one copy of each object, with a new objectId, without analysis, recommendation or object type chosen (Object Reference Rule 7); the copy is analyzed by itself, like an imported object. The objects are copied as a block (same layout between them). The copies become the selection.
- Place of the copy (lot 101, request of Noam on lot 100, Q10 A): a free place inside the build plate, found as for Arrange: to the right (+X) of the group, at the space between the objects from it (10 mm by default; 5 mm before lot 106; decision 113 of Noam, Q25 A; the setting "Space between objects" of the Preferences window since lot 114), at the same Y, when that place is inside the plate and that space away from every other object; otherwise the free place of the plate nearest to the group (the right side first on a tie). The other objects never move. When no place is free, the copy is still made, to the right of the group, at that space from it, and gets the warning of the Plate Check. Without a printer (no plate), the copy goes to the right of the group, at that space from it. A copy keeps the file name of its original: the Object Panel shows "cube (1)", "cube (2)" (IMPORT_EXPORT_SPEC.md, Duplicate Names).

Arrange (lot 101, decision 103 of Noam, Q5 to Q9 A; shortcut A; also the button Arrange of the toolbar) places all the objects of the scene on the build plate, without contact. It is disabled while the scene has no object and does nothing during a gesture.

- All the objects, always; the selection is not used and does not change (Q6 A).
- Rows: the deepest object first; each row is filled from left to right, then the next row toward the back (+Y); the space between the objects between two objects (setting "Space between objects" of the Preferences window, 10 mm by default, lot 114; 5 mm before lot 106; decision 113 of Noam, Q25 A; no space kept from the edge of the plate, Q26 A); the whole block centered on the plate. Each object is taken as its box seen from above; its orientation never changes: only Position X and Y move (Q7 A).
- The objects that do not fit (wider, deeper or higher than the build volume, or no room left) are put in a row to the right of the plate, outside it, and keep the warning of the Plate Check (Q8 A).
- Without a printer (no plate), Arrange still works: rows, the block centered on the origin, no limit of size (Q9 A).
- Hidden and locked objects (lot 106, decision 112, Q7 A and Q12 A): a hidden object does not move and is not counted, the others are arranged as if it were not there; a locked object does not move, and the others are arranged around it, the space between the objects away at least: when the rows touch it, each object (the deepest first) goes to the free place of the plate nearest to its place in the rows; one with no free place goes to the row to the right of the plate.
- One action of the history (UNDO_REDO_SPEC.md 2.5.0, Arrange Actions); nothing is recorded when no object moves. A move does not make the analysis outdated (ADR-026).

Preferences (Ctrl+, ; lot 114, Q2 A) opens the Preferences window (Preferences Window).

## Delete Confirmation

Before deleting several objects (lot 100): a window "Delete 3 objects?", with the line "Ctrl+Z puts them back." and the buttons Cancel and Delete. Delete has the focus when the window opens (Delete then Enter deletes). Escape or Cancel deletes nothing. The objects deleted are those selected when the window opened.



---



# View Menu



Functions:



```text

Perspective



Orthographic



Top



Bottom



Front



Back



Left



Right



Isometric



Reset View



Unhide All



Show Overhangs

Show Supports

```

Show Supports (2.17.0, lot 182) is a check item: it turns the Support Display on and off, like the button Supports over the 3D viewport; disabled while the scene has no object.

Show Overhangs (lot 82) is a check item: it turns the Overhang Display on and off, like the button Overhangs over the 3D viewport; disabled while the scene has no object.

Unhide All (lot 106, shortcut Alt+H; name of decision 114, Q34 A: EN "Unhide All", FR "Tout réafficher", HE "בטל הסתרת הכל") shows every hidden object (Object Panel, Hide), one action of the history; disabled while no object is hidden.



---



# Printer Menu



Functions:



```text

Select Printer



Manage Printers



Refresh Profiles



Import Profile



Export Profile

```

Select Printer (Phase 7) moves the focus to the Printer Selector of the Properties Panel, when the menu closes; since lot 93, it first opens the Printer tab when another tab is open (Properties Tabs: a command of the user, answer A of Noam, 2026-11-08). Select Material and Select Filament do the same. Manage Printers (Phase 7) opens the Printer Manager. Import Profile and Export Profile (Phase 15 lot 131, ADR-043, Q9 A) do the same as File > Import Profiles… and File > Export Profiles…: a file of SlicyWeb, never the profiles of a slicer (ADR-032, KI-023).



---



# Material Menu



Functions:



```text

Select Material

Manage Materials

```

Import Material and Export Material are removed (Phase 15 lot 131, ADR-043, Q19 A): no material of the user exists, so there is nothing to export.


---

# Filament Menu

Functions:

```text
Select Filament

Manage Filaments

Import Filament

Export Filament
```

Select Filament (Phase 8 lot 70) moves the focus to the Filament Selector of the Properties Panel. Manage Filaments (Phase 8 lot 71) opens the Filament Manager. Import Filament and Export Filament (Phase 15 lot 131, ADR-043, Q9 A) do the same as File > Import Profiles… and File > Export Profiles….

---

# Tools Menu


Functions:


```text

Analyze Models

Recompute Analysis

Generate Recommendations

Optimize Orientation

Optimize Time And Material…

Manage Presets…

```

Phase 9 (ADR-034 D7; lot 80): Analyze Models analyzes all the objects without an analysis up to date (no analysis, or outdated); Recompute Analysis analyzes the selected objects again, even when their analysis is up to date. Both are disabled while the scene has no object (Recompute Analysis: while no object is selected). The analysis also starts by itself after the import of each object, and when its analysis becomes outdated (rotation or scale), once the gesture is over or the value confirmed, never while dragging. Generate Recommendations and Optimize Orientation stay disabled (Phases 10 and 11).

Phase 10 (ADR-035 D11): the recommendation is generated by itself for each object whose analysis is up to date, once a printer and a material are selected, and again after a change of the printer, the material, the filament or the object type (DATA_SCHEMA.md, Object Reference Rules, rule 11). Generate Recommendations generates again the recommendations of the selected objects (all the objects when none is selected); it is disabled while the scene has no object, or while no printer or no material is selected. Optimize Orientation stays disabled (Phase 11).

Phase 11 (ADR-036 D4; lot 98): Optimize Orientation searches the best orientation of the selected objects (all the objects when none is selected) and applies it at once (AI_ENGINE_SPEC.md 1.1.0, Rules Of Version 1.1.0). It is enabled as soon as the scene has an object; no printer is needed (with a printer, an orientation that does not fit in its build volume is never chosen). It is disabled while a search runs. The objects are searched one at a time in a Web Worker; a search is dropped when its object is removed or turned meanwhile. The orientations found are applied together as one history action (Ctrl+Z gives back the orientations of before; UNDO_REDO_SPEC.md, Orientation Optimization); position X and Y do not change and each object is placed back on the plate. An object turned takes another place: when it touches another object shown, or is less than the space between the objects from it (setting of the Preferences window, 10 mm by default; lot 114), it is moved to the free place of the plate nearest to it, found as for Arrange and Duplicate; with no free place, to the right of the plate, with the warning of the Plate Check (lot 106, decision 113 of Noam, Q20 to Q23 A, request of Noam: no object on another). The other objects never move, locked ones above all; hidden objects are not counted; the move is in the same history action. Then, as after any rotation, the analysis and the recommendation of each object turned become outdated and are computed again. The search never starts by itself (ADR-036 D6).

Phase 15 (2.5.0, ADR-041, Q20 and Q21 A; lot 123): Optimize Time And Material… opens the Time And Material Window for the selected object. It is enabled only when exactly one object is selected and its analysis and recommendation are up to date; otherwise disabled.

Phase 15 (2.6.0, ADR-042, Q13 A; lot 126): Manage Presets…, in its own group, opens the Preset Manager. Always enabled.



---

# Language Menu

Functions:

English
French
Hebrew

Managed By:
```text
- LanguageManager
- LocalizationService
- TranslationLoader
```

---

# Help Menu



Functions:


```text

Documentation

Release Notes

Check For Updates

About

```

Check For Updates (2.10.0, lot 154, ADR-046; decision 160 of Noam, Q2 A): searches now for a new version of SlicyWeb, whatever the setting of the Preferences window, and shows the result in the Update Bar.

Online version (2.13.0, lot 174, Phase 18 subject 3; DECISIONS.md, ADR-048; decision 175 Q20 A): Check For Updates is not shown, nor the box "Check for new versions of SlicyWeb automatically" of Preferences; Release Notes stays. When a part of the site cannot be loaded (a new version was put online while the page was open), a band at the top of the page: "A new version of SlicyWeb is online. Reload the page." with the button Reload, shown once.

Documentation (F1, shown in the menu), Release Notes and About (2.11.0, lot 157, ADR-046 subject 5; decision 165 of Noam, Q4 to Q14 A) open their window (Help Windows). F1 works in a text field too and when the focus is on a title of the menu bar; not while a window or a menu is open, as Ctrl+,.

## Help Windows

Windows of SlicyWeb, like Preferences (Q4 A): Escape, × or Close closes them; one at a time. Readable without Internet.

Documentation and Release Notes:

```text
+------------------------------------------------------------+
| Documentation                                          [×] |
| SlicyWeb Manual                                            |
|                                                            |
| Install SlicyWeb        | Install SlicyWeb                 |
| Choose the printer ...  | Download SlicyWeb-Setup ...      |
| Import models           | 1. Click More info.              |
| ...                     | ...                              |
| Frequently asked ...    |                                  |
|                                                   [Close]  |
+------------------------------------------------------------+
```

- The table of contents is on the start side: on the left, on the right in Hebrew (Q5 A). One line per section; the section chosen is shown alone, with its title; the window opens on the first section. No search.
- The text is the help file of the language shown (DATA_SCHEMA.md 3.28.0, Help File): it follows a change of language. A link of the text opens its section. A file that cannot be read: "The help file could not be read. Reinstall SlicyWeb."
- Documentation: the manual, 11 sections (Q7 A): Install SlicyWeb (with "Windows protected your PC", new versions, uninstall), Choose the printer and the filament, Import models (and several plates, place the objects), Read the analysis and the recommendations, Export to the slicer (Cura, OrcaSlicer, PrusaSlicer, Bambu Studio), Save and reopen a project (and recovery after a crash), Profiles and preferences, Keyboard shortcuts, SlicyWeb online and Privacy (2.13.0, lot 174, decision 175 Q8 A; the host is named at subject 4), Frequently asked questions. The same manual in Windows and the site.
- Release Notes: one section per version, the newest first (Q10 A): for 1.0, "What SlicyWeb 1.0 does" and "Known limits".
- A key or a word in bold is isolated (bdi): "Ctrl+," keeps its order in a Hebrew sentence.

About:

```text
About SlicyWeb                                              [×]
Prepares your 3D prints: analysis of the models, recommended settings and export to your slicer.
SlicyWeb version 1.0.0
Copyright © 2026 SlicyWeb SMART SLICER Project. All rights reserved.
Downloads and new versions: https://github.com/noam76tr/slicyweb-releases/releases
Electron 45.6.2   Chromium 156...   Node.js 24...   [Copy Information]
[Licence] [Open-Source Components]
(the part chosen: the licence, or the list of the components, or the text of one component)
                                                           [Close]
```

- The link of the releases page is always shown and opens it in the browser (Q3, Q14 A); a failure: "The page could not be opened in the browser."
- Under it, in the Windows version (2.14.0, lot 177, decision 183 Q39 A): "SlicyWeb online: https://slicyweb.pages.dev/", opened in the browser the same way.
- Copy Information copies the versions of SlicyWeb, Electron, Chromium, Node.js and the platform, one per line; "Information copied." (Q14 A).
- Licence: the full user licence in the language shown, the text of the installer (Q1, Q2 A).
- Open-Source Components (Q13 A): "SlicyWeb uses these open-source components. Click a line to read its licence."; first line "Electron and Chromium: their full licences (LICENSES.chromium.html)", which opens this file of the installation folder ("LICENSES.chromium.html was not found in the installation folder." when it is missing); then one line per package, name, version and licence; a click shows its full text, with Back. Outside the built application (npm run dev), the list cannot be read and says so.
- The versions are read at start (app:info, API_SPEC.md 2.10.0).
- Online version (2.13.0, lot 174; decision 175 Q29 A): "SlicyWeb version 1.1.0 (online)"; instead of the releases line, the link "Download SlicyWeb for Windows" (the releases page); instead of Electron, Chromium and Node.js, "Browser Edge 140.0.3485.54" (the browser and its version, read in the page); Copy Information copies "SlicyWeb X (online)", the browser and "web". Open-Source Components has no line for Electron and Chromium, and Electron is not in the list.

## Licence Page Of The Site

Online version only (2.13.0, lot 174; decision 175 Q28 A). At the first visit, and again when the licence changes (a new text version), before the window of SlicyWeb, a page in the language of the browser (English, French or Hebrew):

```text
User licence of SlicyWeb
Read the licence. To use SlicyWeb, you must accept it.
+------------------------------------------------------+
| SLICYWEB END-USER LICENCE                            |
| Text version: 2 (December 2026)                      |
| ... (the full text, scrolled)                        |
+------------------------------------------------------+
[I accept]  [I refuse]
```

- I accept: the window of SlicyWeb opens; the licence is not asked again in this browser.
- I refuse: "SlicyWeb cannot be used without the licence" / "You refused the user licence. To use SlicyWeb, read it again and accept it, or close this page." with "Read the licence again", which shows the licence page again.

Pages "This browser cannot run SlicyWeb" and "SlicyWeb needs a computer" (2.14.0, lot 177 v2): under the link to the Windows version, a small line "Missing:" / "Il manque :" / "חסר:" (key web.missing) followed by what the browser check found missing, with its technical names in English, left to right (for example "Missing: WebGL 2, Ed25519 (Web Crypto)"). The same list is written in the console.

## Update Bar

A small bar at the top of the window, under the Toolbar (2.10.0, lot 154; Q2 and Q4 A). Hidden while it has no message.

```text
A new version (at start or by the Help menu)   "SlicyWeb 1.0.1 is available."  [Download]  [×]
Help > Check For Updates, while it searches    "Searching for a new version…"
No newer version                               "SlicyWeb 1.0.0-rc.1 is the latest version."  [×]
slicyweb-releases has no latest.json           "No version of SlicyWeb published."  [×]
A limit of the server (lot 154 v5)             "GitHub limits the number of searches. Try again in 38 min."  [×]
An error of the server (lot 154 v5)            "The server of the versions answered with an error (HTTP 503). Try again later."  [×]
No answer                                      "The search for a new version failed. Check the Internet connection."  [×]
Answer refused                                 "The answer of the search for a new version was refused."  [×]
First start of a newer version (lot 157)       "SlicyWeb 1.0.1 is installed."  [What's New]  [×]
```

- At start, only a new version is shown; the other results stay silent.
- Download opens the page of the version in the browser; SlicyWeb installs nothing.
- × hides the bar until the next search (at the next start after 24 hours, or Help > Check For Updates). No "Ignore this version" (Q4 A).
- "SlicyWeb X is installed." (2.11.0, lot 157, decision 165 Q11 A): at the first start of a version newer than the last one started (DATA_SCHEMA.md 3.28.0, Last Version File); not at a first installation. What's New opens the Release Notes and hides the bar; nothing opens by itself. A new version found by the search at start replaces it.



---



# Toolbar

Position:

Below Menu



---



# Toolbar Buttons



```text

Import



Save



Undo



Redo



Reset



Analyze



Optimize



Arrange



Generate



Export

```

Undo and Redo (Phase 6) undo and redo the last change of transform, disabled while their history is empty (UNDO_REDO_SPEC.md). Analyze (Phase 9, lot 80) does the same as Tools > Analyze Models, disabled while the scene has no object. Move, Rotate and Scale are not in the toolbar: they are shown over the 3D viewport only, at the top on the start side (decision of Noam, Phase 6). They choose the mode of the gizmo of the selected object (Move by default, shortcuts G, R, S); the active button is highlighted. They are active only when an object is selected, and grayed out otherwise. Next to them, in its own group, the button Overhangs (lot 82) turns the Overhang Display on and off (pressed while it is on), like View > Show Overhangs; it is grayed out while the scene has no object. The messages over the viewport never pass under these buttons (Error Handling UI, Messages Over The Viewport; lot 104).

Generate (Phase 10, ADR-035 D11) does the same as Tools > Generate Recommendations, with the same rule to be enabled.

Optimize (Phase 11, ADR-036 D4) does the same as Tools > Optimize Orientation, with the same rule to be enabled. Its tooltip is "Optimize Orientation" (2.5.0, ADR-041, Q20 A); no toolbar button is added for the time and the material.

Arrange (lot 101, Q5 A), next to Optimize, does the same as Edit > Arrange (shortcut A), disabled while the scene has no object.

Export (Phase 14, lot 117, Q23 A), after Generate, does the same as File > Export To Slicer…, with the same rule to be enabled.



---



# Object Panel



Position:



Left Side



Resizable



Collapsible



---



# Contents



List of all imported models.



Each item contains:



```text

Icon



Object Name



Visibility Toggle



Lock Toggle



Selection State

```

Rename, Hide, Lock (lot 106, request of Noam; PASSATION.md decision 112: Q1 to Q18 A):

- Object Name: the name given by the user (DATA_SCHEMA.md 3.14.0, Object Schema: name), otherwise the file name; two objects with the same name are numbered, "Support (1)", "Support (2)" (IMPORT_EXPORT_SPEC.md, Duplicate Names). The same name is shown everywhere: Object tab, Status Bar, messages over the viewport.
- Rename (Q2 A): the name becomes a field in the row, its whole text selected; opened by a double-click on the row, by F2 (one object selected, in the viewport or the panel) or by Rename of the Object Context Menu; Enter or a click elsewhere applies it, Escape cancels; the double-click keeps the object selected. Spaces at the start and the end are taken off; 100 characters at most; an empty name gives the file name back; a name already used is accepted (Q3 A). One object at a time: Rename is disabled while several objects are selected (Q6 A). A collapsed Object Panel opens for the rename.
- Visibility Toggle (Q9 A): the eye hides or shows the object of its row only, without changing the selection; tooltip Hide or Unhide (decision 114, Q34 A: EN "Unhide", FR "Réafficher", HE "בטל הסתרה"; the line of the Object Context Menu says the same). A hidden object (Q7 A, Q11 A; decision 114, Q27 A to Q29 A): its row in gray, the eye crossed out; it is not drawn in the viewport, cannot be clicked there nor taken by the selection rectangle or Select All, has no warning of the Plate Check, does not move with Arrange (the others are arranged as if it were not there), is not exported (SLICER_EXPORT_SPEC.md 1.2.0); its analysis and its recommendation are still computed. A selected object stays selected when it is hidden (decision 114, Q27 A, replacing Q10 A): its row stays highlighted, and the key H hides and shows it again as many times as wanted. A click on its row selects it all the same. Selected and hidden: the Object tab shows it; Rename, Unhide, Lock, Delete and Duplicate work (the copy is shown); nothing is drawn, no gizmo; Move, Rotate, Scale, Center On Bed and the Reset actions do nothing, the Transform section is read only ("Object hidden"); a group with a hidden object does not move ("The selection contains a hidden object") (Q28 A); Optimize Orientation does not turn it (line "cube: hidden, orientation not changed") (Q29 A).
- Lock Toggle (Q16 A): the padlock locks or unlocks the object of its row only, without changing the selection; tooltip Lock or Unlock. A locked object (Q12 A to Q15 A) keeps its position, its rotation and its scale: a drag on it moves nothing (normal cursor), no gizmo, the Transform section is read only with the line "Object locked" ("The selection contains a locked object" for a group), Center On Bed and the Reset actions are disabled; Optimize Orientation leaves it as it is (line "cube: locked, orientation not changed"); Arrange leaves it in place and arranges the others around it, without touching it. It can be selected as usual, deleted, duplicated (the copy is not locked), renamed and hidden. Nothing shows the lock in the viewport.
- Each change is one action of the history (Q17 A; UNDO_REDO_SPEC.md 2.6.0). The copy of an object keeps its name, is not locked and is shown.
- Empty part of the panel (decision 114 of Noam, Q30 A): a left click under the rows selects nothing, as in the Windows Explorer; with Ctrl or Shift, the selection stays; a right click keeps the selection and opens the menu of the scene (lot 105).



---



# Object Context Menu

The menu of the right click (lot 105, request of Noam; PASSATION.md decision 110: Q1 to Q11 A), as in the slicers.

Opening:

- right button released after a travel of less than 5 pixels since the press, whatever the time held: the menu opens at the pointer; from 5 pixels, the drag turns the view (Viewport Controls) and no menu opens, also when the drag starts on an object;
- Menu key or Shift+F10: menu of the selection at the center of the selection on the screen (menu of the scene at the center of the viewport when nothing is selected), or under the row of the Object Panel that has the focus; the focus comes back to that row when the menu closes;
- Escape or a click outside closes the menu without action; arrows, Enter and Escape work in the menu.

Menu of an object (right click on an object in the 3D viewport, or on a row of the Object Panel):

```text
Properties
Rename                     F2
─────────────────────────────
Move                        G
Rotate                      R
Scale                       S
─────────────────────────────
Duplicate              Ctrl+D
Delete                    Del
─────────────────────────────
Hide                        H
Lock
─────────────────────────────
Optimize Orientation
Optimize Time And Material…
Preset                      ›
Filament                    ›
Center On Bed
Reset Rotation And Scale
─────────────────────────────
Recompute Analysis
```

- the items act on the selection: an object that is not selected becomes the only selected object first; an object already selected keeps the whole selection (several objects);
- Properties opens the Object tab of the Properties Panel (Properties Tabs);
- Move, Rotate, Scale choose the mode of the gizmo, like the buttons over the viewport and the keys G, R, S;
- Duplicate and Delete are those of the Edit Menu (confirmation for several objects);
- Optimize Orientation is that of the Tools Menu; Center On Bed is that of the Transform Actions (center of the group for several objects); Reset Rotation And Scale gives each selected object the rotation 0 and the scale 100 %, one action of the history (one Ctrl+Z gives both back);
- Recompute Analysis is that of the Tools Menu;
- Optimize Time And Material… (2.5.0, ADR-041) is that of the Tools Menu (one object selected);
- Preset (2.5.0, ADR-041, Q6 A) opens a submenu: Automatic, then the 11 shipped presets; the choice applies to every selected object, one action of the history; ✓ marks the preset common to the selection (Print Preset Section); since 2.6.0 (ADR-042, Q9 A), after a separator, the presets of the user ("My presets", then the copies of "This project"), by name;
- Filament (2.21.0, lot 190, ADR-050, Q17 A) opens a submenu: one line per slot of the filaments of the project ("2 · PETG · Blue", with the dot of its color); the choice gives the slot to every selected object and to all their parts, one action FILAMENT of the history; ✓ marks the slot common to the selection;
- Rename (lot 106, Q18 A) opens the name field of the selected object in the Object Panel; disabled while several objects are selected;
- Hide and Lock (lot 106, Q18 A): the line says what it does for the selection: Hide when at least one object selected is shown (it hides them all), otherwise Show; Lock when at least one is not locked (it locks them all), otherwise Unlock;
- Center On Bed and Reset Rotation And Scale are disabled while an object of the selection is locked or hidden (lot 106).

Menu of the scene (right click in the empty space of the viewport, or in the Object Panel under its rows):

```text
Import…
─────────────────────────────
Select All             Ctrl+A
Arrange                     A
─────────────────────────────
Unhide All              Alt+H
Reset View               Home
```

Unhide All (lot 106, decision 114) shows every hidden object (View Menu); disabled while no object is hidden.

- Import… opens the same file dialog as the Import button of the Toolbar (STL and 3MF);
- the selection is kept (a right click in the empty space does not clear it).

An item that cannot act now is shown disabled, at its place (no object: Select All, Arrange; a search of orientation in progress: Optimize Orientation). The shortcuts are shown only, in Latin letters in the three languages, as in the Menu Bar. In Hebrew, the menu is mirrored like the Menu Bar: the text on the right, the shortcut on the left, and it opens to the left of the pointer. The menu opens above the pointer when there is no room under it.

Rename, Hide and Lock, noted "later" by lot 105, came with lot 106 (Object Panel, Rename, Hide, Lock).

---



# Multi Selection



Supported.



Examples:



```text

CTRL + Click



SHIFT + Click

```

Phase 6 (decisions of Noam):

- CTRL + Click (CMD + Click on macOS) on an object, in the 3D viewport or in the Object Panel, adds it to the selection or removes it; CTRL + A selects all the objects; a click in the empty space clears the selection; a click (without CTRL) on an object selects this object only.
- Selection rectangle, as in the Windows File Explorer: pressing the left button in the empty space of the 3D viewport and dragging draws a rectangle; on release, the objects touched by the rectangle are selected (an object is touched when the outline of its box, seen from the camera, overlaps the rectangle); with CTRL, they are added to the selection instead of replacing it. A rectangle that touches nothing clears the selection (without CTRL). The rectangle starts after the same threshold of 4 pixels, so a click in the empty space still clears the selection; a press on an object moves it (no rectangle).
- In the Object Panel, SHIFT + Click selects the range from the last object clicked to this one; CTRL + SHIFT + Click adds the range (as in the Windows File Explorer). In the 3D viewport, SHIFT + Click has no special meaning.
- Several objects selected form a group: the selected objects are shown in the accent color, the gizmo is placed at the center of the group (center of the bounding box of the objects), and dragging one of them moves the whole group.
- The group moves, turns (around its center) and scales (always uniformly, around its center); after a rotation or a scale, each object is placed back on the plate. A change of the group is one action of the undo history.
- The Object section shows the number of objects selected; the Transform section acts on the group (Transform Section).



---



# 3D Viewport



Position:



Center



Largest interface area.



---



# Viewport Purpose



Display:



- Build Plate

- Objects

- Axes

- Grid

- Selection Indicators



---



# Build Plate



Must visually represent selected printer.



Dynamic sizing.

No printer selected: no build plate is shown. The grid covers a default workspace of 400 x 400 mm, centered on the origin.

Coordinate system (ADR-028): millimeters, X to the right, Y to the back, Z up; origin at the center of the build plate, Z = 0 on the plate surface.

Appearance (lot 67, request of Noam, 2026-10-30): the build plate is drawn as a magnetic print sheet, in both themes: dark sheet with a light grain, rounded corners and a thin rim. A tab centered on the front edge (Y negative) shows the front of the printer; there is no other front mark (no arrow, no "Front" text). The coordinate grid stays visible on the sheet and stops at its rounded corners. The name of the printer (brand and model, as in the Status Bar) is written in text only, with low contrast, inside the sheet along the front edge; no logo of a manufacturer (trademarks). The sheet, the tab and the name follow the size of the build plate, are under the objects, can never be selected and never stop a click on an object; they disappear when no printer is selected.



---



# Plate Display



Show:



```text

Build Width



Build Depth



Origin Point



Boundary Limits

```

Phase 7: Build Width and Build Depth of the selected printer are shown at the bottom of the 3D viewport, on the start side: "Plate: X × Y mm". The build plate and the status bar follow the printer chosen; nothing is shown when no printer is selected.

---

# Plate Seen From Below

Version 2.19.0 (lot 184, Phase 19 subject 5; request of Noam, decision 191): as in OrcaSlicer and Cura, the plate becomes transparent when the camera looks at the parts from below, so that the face underneath the parts is seen. In Windows and in the site.

```text
From below: a perspective camera under the plane Z = 0; an orthographic
  camera looking up (View > Bottom, the face Bottom of the navigation
  cube, or the view turned by hand)

Sheet of the plate: opacity 0.2 (1 from above), not written in the depth
Grid: opacity 0.35 (1 from above)
Rim and build volume limits: unchanged
Name of the printer: hidden (it would be read backwards)

The parts are cut at the plate 0.01 mm under Z = 0 (Sunk Objects, lot
  139): a face lying on the plate is drawn whole from below

Read by the end-to-end tests: data-plate-below="true" on the 3D viewport
No text: nothing to translate
```

---



# Axis Display



Visible at all times.



Colors:



```text

X = Red



Y = Green



Z = Blue

```

Lot 74 (decision of Noam, 2026-10-30): the axes are drawn on the navigation cube (Navigation Cube), from its front-left-bottom corner, each with its letter; there are no axes at the center of the build plate.



---



# Coordinate Grid



Always visible.



Adaptive spacing.



---



# Viewport Controls



Mouse:



```text

Middle Mouse = Pan



Wheel = Zoom



Right Mouse = Rotate Camera

```

Left mouse (objects):

- a click on an object selects it; a click in the empty space clears the selection;
- pressing on an object and dragging moves it on the build plate (X, Y), as in Bambu Studio and OrcaSlicer, anywhere on the object and in every gizmo mode, also where the line of a Move arrow passes over it (lot 102);
- the move starts only after 4 pixels: a selection click never moves the object;
- a drag that starts in the empty space draws a selection rectangle (Multi Selection);
- a press on a handle of the gizmo is left to the gizmo.

Right mouse (lot 105): a drag turns the camera, as before, also when it starts on an object; released after less than 5 pixels, it is a right click and opens the Object Context Menu.

Cursor (lot 102, lot 103): over an object, the move cursor (four arrows), in every gizmo mode; over the tip of a Move arrow, a ring of Rotate (outside the object) or a handle of Scale, a hand; elsewhere, the normal cursor. On a model of about a million triangles, the cursor is updated once the pointer rests (80 ms), so that the view stays fluid.



---



# Camera Views



Buttons:



```text

Top



Bottom



Left



Right



Front



Back



Isometric

```



---



# Navigation Cube



Lot 74 (decision of Noam, 2026-10-30; visible choices validated by Noam on 2026-11-01):

- position: a square area of 120 px in the bottom corner of the 3D viewport on the end side: bottom right, bottom left in Hebrew (like the rest of the interface); the cube itself is never mirrored (X stays on the right, as in the 3D view);
- the cube turns with the camera (it shows the rotation of the camera only, without perspective, whatever the projection);
- six faces with their translated names: Top, Bottom, Front, Back, Left, Right (fr: Dessus, Dessous, Avant, Arrière, Gauche, Droite; he: עליון, תחתון, חזית, אחור, שמאל, ימין); the Front face is on the side -Y, the side of the tab of the build plate; each face reads upright from its own view;
- a click on a face gives the same view as the View menu (Camera Views: same framing, projection kept); the view changes at once (no animation); only the faces can be clicked (no edge, no corner);
- the face under the mouse is highlighted;
- axes X (red), Y (green), Z (blue) from the front-left-bottom corner of the cube, with their letter (Axis Display); an axis seen end-on is not drawn.



---



# Overhang Display

Decision of Noam (2026-11-01, ADR-034 D8 option B), lot 82; choices of Noam (2026-11-03): all the objects (Q1 B), hidden while the analysis is outdated, button and View menu, not saved, red of the axis X (Q2 to Q5 A).

- When it is on, the triangles beyond 45 degrees of every object of the scene, selected or not, are drawn in red (#E5484D, the red of the axis X) over its faces, in the 3D viewport.
- They are the triangles counted by the analysis in overhangs.percentage (DATA_SCHEMA.md, Analysis Rules: angle from the vertical, triangles on the build plate excluded), computed in the Web Worker of the analysis; the viewport computes nothing.
- They are shown only while the analysis of the object is up to date: nothing during a rotation or a scale, until the object is analyzed again; nothing for an object whose analysis failed (ANA_001).
- The selection does not change the display (a selected object keeps its accent color under the red faces); a hidden object shows nothing; the red faces never stop a click on the object.
- Turned on and off with the button Overhangs over the viewport and View > Show Overhangs; off at each start, not saved (no setting, nothing in a project).

Sunk objects (2.9.0, lot 139, ADR-045, Q9 A): the part of an object under the build plate is not drawn (the objects and their red faces are cut at Z = 0), and a yellow line (#FFD23F) shows the cut, on the plate, around the object. The line follows the object; a hidden object shows no line.



---



# Support Display

Version 2.17.0 (lot 182, Phase 19 subject 3, ADR-049; decision 187 of Noam, Q24 to Q26 A; SUPPORT_GENERATION_SPEC.md 1.2.0, Support Zones).

- Button "Supports" (life buoy icon) next to Overhangs over the viewport, and View > Show Supports. Only one of the two displays is on at a time: turning one on turns the other off. Off at each start, not saved.
- Green (#30A46C): the triangles of the zones that will be supported (the zones of SlicyWeb with the corrections of the user). Red (#E5484D): the overhangs beyond 45 degrees and the zones left without support, minus the green; with the supports of the object off (preset without support, a vase, Supports set to No), every zone is red.
- Legend, under the buttons, while the display is on (Q26 A), named "Support colors" for a screen reader: "Will be supported" (green dot), "Overhang without support" (red dot).
- A click on the object (no drag, no Ctrl) while the display is on selects it and adds or removes the support of the zone under the pointer (Q24 A): a zone left out becomes green, a zone chosen becomes red. Only zones beyond 60 degrees and islands react; one action of the history (UNDO_REDO_SPEC.md, Support Zone Actions). Refused during a gesture.
- Shown only while the analysis of the object is up to date, as the Overhang Display.

Recommendation section (2.17.0): the line "Supports", after Preset, visible without opening Details: "No", or "Yes (<type>), zones: <count>, <area>". Under it, while the display is on: "Click a zone on the object to add or remove its support." When the user changed a zone: the button "Back to the zones of SlicyWeb". After a rotation, a scale or a sink of an object with corrections (Q25 A): "Your changes to the support zones no longer apply: the object was turned, scaled or sunk." with the same button.



---



# Plate Check

Request of Noam (2026-11-12), lot 101, decision 103 (Q1 to Q4 A): a visible warning as soon as an object goes out of the build volume, not only before an export.

- Rule (Q1 A): an object is out when its box seen from above goes out of the rectangle of the build plate (X or Y; origin at the center of the plate, ADR-028), or when it is higher than the build height (Z) of the selected printer. The rounded corners of the sheet are not counted; an object that touches an edge without going beyond it is inside.
- Display (Q2 A): the object is drawn in orange (#FFB020, the warning color; the red stays for the overhangs) in the 3D viewport; its row of the Object Panel shows the warning icon in orange instead of its cube icon, with the text of the warning (tooltip, screen readers); one message over the viewport, with the messages of the import: "cube is outside the build volume", or "3 objects are outside the build volume" (SCN_001, warning, blocks nothing). The message has no Close button: it goes away by itself when every object is back inside (moved, Arrange, undo, object deleted, other printer).
- Selected object (Q3 A): bright orange; not selected: darker orange. The orange comes before the accent color of the selection.
- When (Q4 A): the color changes during a gesture (drag of the object, of an arrow of the Move gizmo, of a ring of the Rotate gizmo, of a handle of the Scale gizmo); the message and the icon follow at the end of the gesture, so that the text does not blink.
- Checked again after every change of the objects (import, transform, Arrange, Delete, Duplicate, undo, redo) and of the selected printer. No printer selected: no plate, no warning.
- Nothing is saved: the check is computed again every time (no field in DATA_SCHEMA.md). The scene checks before an export (SLICER_EXPORT_SPEC.md) are still done at export.
- A hidden object is never out (lot 106, Q7 A): no orange, no icon, not in the message.



---



# Selection Visualization



Selected objects show:



```text

Selection Outline



Transform Gizmo



Bounding Box

```



---



# Object Gizmos



Move Gizmo



Rotate Gizmo



Scale Gizmo



---



# Move Gizmo



Axes:



```text

X



Y



Z

```

The gizmo moves the object along X and Y only: the object keeps its height (it stands on the build plate, or stays sunk under it: 2.9.0, lot 139, Transform Section).

Arrows (lot 102, decisions of Noam Q1 to Q4 A), as in Bambu Studio and OrcaSlicer:
- one arrow per axis, toward +X (red) and +Y (green), from the center of the object (of the group when several objects are selected), at its mid-height;
- the tip of each arrow is placed 12 pixels after the edge of the box of the object as seen from the camera: never on the object; the tip is 18 pixels long, the same size at every zoom; the arrows are long on a large object and short on a small one;
- only the tip can be grabbed (with 6 pixels around it): a drag of the tip moves the object along that axis only, in both directions, as one action of the history; a press on the line goes to the object (free move, Viewport Controls);
- an arrow almost along the direction of the camera (front, back, left or right view) is hidden, its tip would be over the object;
- the arrow under the pointer is drawn in yellow;
- no Z arrow and no plane handle: a drag on the object moves it freely on the plate.



---



# Rotate Gizmo



Axes:



```text

X



Y



Z

```



Rotation may be:



```text

Free



Incremental

```

Free by default; with Shift held, by steps of 15 degrees.
The gizmo shows three rings, one per axis of the build plate.

Rings (lot 103, decisions of Noam Q1 to Q3 A), drawn by SlicyWeb, as in Bambu Studio and OrcaSlicer:
- full rings, X (red), Y (green), Z (blue), around the center of the object (of the group when several objects are selected);
- the rings are around the object: their radius is the distance from the center to the farthest corner of the box of the object, plus 12 pixels, and at least 60 pixels on the screen; they never touch the object in 3D; they are large on a large object and small on a small one; the line is 3 pixels wide at every zoom;
- a ring is grabbed on its line, with 6 pixels around it, only outside the selected objects: where a ring passes in front of the object on the screen, the line is drawn but a press goes to the object (free move, Viewport Controls); every ring always has a part outside the object;
- the ring under the pointer is drawn in yellow; the rings are drawn over the objects;
- a ring seen almost edge on turns the object as the pointer moves along the ring on the screen. As in Bambu Studio and OrcaSlicer, during the gesture the object turns freely around its center (it may go under the plate for a moment); on release it is placed back on the plate: only Position Z changes, the rotation and Position X, Y (center of the object) are kept. Rotations typed in the Transform section are placed on the plate at once.



---



# Scale Gizmo



Modes:



```text

Uniform



Non Uniform

```

One handle per axis of the object, on one side only: X on the right, Y in front, Z on top (decision of Noam, Phase 6).

Handles (lot 103, decisions of Noam Q4 A and Q5 B), drawn by SlicyWeb, like the Move arrows:
- each handle keeps the color of its axis of the object: red changes Scale X, green Scale Y, blue Scale Z (the fields of the Transform section);
- the side is chosen on the build plate: the handle of an axis of the object goes to the right, the front or the top of the axis of the plate closest to it, also when the object is turned (after X = 180 degrees, the blue handle is on top again; after X = 90 degrees, the axis Z of the object lies down: the green handle is on top and the blue one in front);
- the handle (a small cube, 12 pixels at every zoom) is placed 12 pixels after the edge of the box of the object as seen from the camera, never on the object; only the handle can be grabbed (with 6 pixels around it): a press on the line, or anywhere on the object, goes to the object (free move);
- a drag of a handle scales by the ratio of the distances from the center along the handle; one action of the history;
- a handle almost along the direction of the camera is hidden; the handle under the pointer is drawn in yellow;
- no center handle: the uniform scale is made with the lock closed (it was a handle of the Three.js gizmo, removed with it, Q5 B).

The lock of the Scale row (Transform Section) applies to the gizmo too: closed, every handle scales uniformly; open, an axis handle scales along that axis of the object only. After a change the object is placed back on the plate.

Several objects selected: the gizmo is in the axes of the build plate, at the center of the group, and always scales the group uniformly (Multi Selection).



---



# Properties Panel



Position:



Right Side



Resizable



Collapsible



---



# Properties Sections

Since lot 93, the sections are in three tabs (Properties Tabs); Project stays above the tabs.

```text

Project

Printer

Material

Filament

Print Preset

Object

Transform

Analysis

Recommendations

```

---

# Properties Tabs

Lot 93 (idea of Noam, 2026-11-07; PASSATION.md decision 90, answers Q1 to Q6 A):

```text
Project            above the tabs, always visible (one line)
Printer tab        Printer, Material, Filament (Costs from Phase 12 to lot 114: Preferences Window)
Object tab         Object, Transform, Analysis
Settings tab       Print Preset, Recommendations, Estimation (Phase 12)
```

- Tabs: text only, on one line at the top of the panel (shadcn Tabs, Base UI); in right-to-left, the order is reversed (Printer on the right).
- Keyboard: no shortcut of its own; the arrow keys move along the tabs when a tab has the focus, Enter or Space opens it (standard behavior of tabs).
- Open tab at start: always Printer (lot 95, answer Q3 changed from A to B by Noam, 2026-11-09: the scene is empty at start, Object and Settings would have nothing to show). The open tab is not saved (DATA_SCHEMA.md 3.12.0; USER_SETTINGS_SPEC.md, GUI Settings); the tab saved by lot 93 in settings.json is ignored.
- The tab never changes by itself: an import, a selection, an analysis, a recommendation or a warning keep the open tab. Only a command of the user opens a tab: a click on it, or Printer > Select Printer, Material > Select Material and Filament > Select Filament, which open the Printer tab, then move the focus to their selector (answer A of Noam, 2026-11-08).
- Red dot on the Settings tab when the single selected object has a critical warning in its recommendation (Recommendation Section); it stays when Settings is open; the name of the tab then says "critical warning" to a screen reader (translated text). No dot when no object or several objects are selected.
- Each tab keeps its own scroll position when another tab is opened.

---

# Project Section

Displays:

```text
Project Name
Modified
```

Phase 13 (lot 111, Q12 A): the Project line, above the tabs, shows the name of the project ("Untitled" for a project never saved), then "modified" in small text while it is modified. The version, the creation date, the format and the application are not shown.

---

# Printer Section



Displays:



```text

Brand



Model



Build Volume



Nozzle



Filaments



Printer Limits

```

Details (Phase 7; DATA_SCHEMA.md 3.5.0, Printer Schema):

- Filaments (2.20.0, lot 189, Phase 20 subject 1, ADR-050; decision 199 of Noam, Q6 A, Q10 A, Q11 A; DATA_SCHEMA.md 3.32.0, Filament System Schema): how many filaments the printer can use in one print, after the nozzles. "Up to 16 filaments with AMS (accessory)" when the accessory is bought separately or in a Combo, "Up to 4 filaments with IFS" when it is part of the printer, followed by " · 7 without AMS" when the manufacturer gives a number without the accessory (Bambu Lab H2C); "Up to 2 filaments (2 toolheads)" for a printer with several toolheads (also a printer of the user with more than one extruder); "CANVAS: number of filaments not published"; "One filament at a time" otherwise. Translated texts (printer.filaments.*); the number comes first in Hebrew as everywhere.

- Build Volume: X × Y × Z in mm; Nozzle: the default nozzle, then the list of the nozzles of the printer.
- Printer Limits: max print speed, max travel speed, max acceleration, max jerk, max nozzle temperature, max bed temperature, max chamber temperature. A value not published by the manufacturer (null) is shown as "Not published", never as 0.
- No printer selected: "No printer selected" under the selector.
- Profiles (Phase 7 lot 62): a discreet line under the selector gives the Official profiles in use: "Profiles v1.0.0 (SlicyWeb repository)" when they come from the profile repository, "Profiles v1.0.0 of the application" (or "Profiles of the application" without a tag) for the copy shipped with the application.
- Printer > Refresh Profiles checks the repository at once and shows the result after this line (role status): "Checking the profiles…", then "Profiles up to date.", "Profiles updated (v1.0.1).", "Repository unreachable, current profiles kept." (network error, no answer, HTTP error other than 404), "No published version of the profiles yet, current profiles kept." (the repository answers that index.json or the tag does not exist) or "Profiles of the repository refused (invalid file), current profiles kept." The check at start (at most once a day) shows a message only when the profiles were updated. Updated profiles replace the list at once, without restart; a selected printer no longer listed is no longer selected.
- Materials and filaments (Phase 8 lot 72; ADR-033, D7): Refresh Profiles and the check at start also check the lists of materials and of filaments, with one message for the three lists: a refused or unreachable list gives its message first, then "Profiles updated (tag)" with the tag of the first list updated (printers, then materials, then filaments), then "Profiles up to date.", then "No published version…" when no list is published. Updated materials and filaments replace the lists of the Material section at once; a material or filament no longer listed is no longer selected. The profiles line still gives the printer profiles.
- Under the profiles line, a check box "Check for profile updates automatically" (printer.autoCheckProfiles, checked by default; USER_SETTINGS_SPEC.md). Unchecked, the check at start is not made; Printer > Refresh Profiles still works. Since lot 114 (Q8 A), this check box is in the General page of the Preferences window, no longer in the Printer section.



---



# Printer Selector



Structure:



```text

Brand



 └─ Models

```



Example:



```text

Bambu Lab



 ├─ X1C

 ├─ P1S

 └─ A1



Prusa



 ├─ MK4

 └─ XL

```

Phase 7: a list of the window (select), with "No printer" first, then one group per brand; brands and models in alphabetical order. The printers are those loaded by the main process (printer:getAll; ADR-032).

The printer chosen is saved as the last printer (User Preferences, printer.defaultPrinter). At the next start, it is chosen again when autoloadLastPrinter is true and the printer is still loaded; otherwise no printer is selected. "No printer" clears the choice.

A project opened whose printer is not in the list (Phase 13, Q3 A): the copy of the project is used for this project only, in a group "This project" right after "No printer", never added to the printers of the user; message "The printer X is not in your list: the one of the project is used." A printer of the list that changed since the save: the printer of the list is chosen and the recommendations are made again; message "The printer X has changed since the project was saved: recommendations made again." Opening a project never changes the last choice kept in the settings. The Material and Filament selectors follow the same rule.

The printers entered by the user come right after "No printer", in a group "My printers" ("Brand Model", alphabetical order); the brand groups list only the Official printers. A "Manage…" button under the selector opens the Printer Manager.



---



# Printer Manager

Phase 7. A dialog opened by Printer > Manage Printers and by the "Manage…" button of the Printer Section. It adds, changes and removes the printers entered by the user (Local Custom, PRINTER_PROFILE_SPEC.md).

Structure:

```text
Start side: My printers (list), New printer, Copy a printer…
End side: form of the printer chosen, Save, Delete
```

- Copy a printer: any loaded printer, Official included; the copy is a new printer of the user, named "Model (copy)". Official printers are never listed in My printers, so they are never changed.
- Form (DATA_SCHEMA.md, Printer Schema): Brand, Model, Build Volume X, Y, Z, Default Nozzle and Nozzles are required (the default nozzle is one of the nozzles); Series, Manufacturer, Firmware, Release Date are free text; Printer Limits left empty are null, shown as "Not published"; part, auxiliary and chamber fans; extruder type (direct drive, bowden, unknown) and number of extruders; materials separated by commas. supported is always true; supportedFilaments stays empty until the filaments exist (Phase 8).
- Numbers accept a comma as decimal separator and are shown in the format of the language (Localization Support, Number Format). Nozzles are separated by semicolons or spaces.
- Opened while the selected printer is a printer of the user, the dialog opens on that printer, in edition (lot 71). The top of the form says what Save does: "Edit: Brand Model" for a printer of the user, "New printer" for a new printer or a copy.
- Errors are shown under their field: an invalid value as soon as it is typed, a required field left empty when the field is left or at Save; Save is disabled while an error is shown (lot 71). Errors of the main process (PRN_005, PRN_006, PRN_007) are shown under the form. 100 printers of the user at most (lot 131, decision 142): a 101st is refused with "You have the most printers possible: delete one to add another."
- Delete asks for a confirmation ("Delete Brand Model?"). When the printer deleted is the selected printer, no printer is selected and the saved choice is cleared. A change of the selected printer updates the Printer Section and the build plate at once.
- Changes of printers are not part of Undo / Redo (UNDO_REDO_SPEC.md: transforms only in Phase 6).



---



# Material Section



Displays:



```text

Material Name

Nozzle Temperature

Bed Temperature

Cooling

Speed Profile

```

Phase 8 (ADR-033 D5, D9; lot 70): a selector of the families loaded (MATERIAL_PROFILE_SPEC.md, Material Families, in the order of the list), with "No material" first, then the nozzle and bed temperature ranges, the fan, the density; a value not published shows "Not published". Choosing a family clears the filament when it belongs to another family. When the selected printer lists materials and the family is not in its list (after the aliases of MATERIAL_PROFILE_SPEC.md), a warning "Not listed by the printer manufacturer" is shown; the choice is never blocked. Material > Select Material opens this selector. The last choice is kept in the settings (USER_SETTINGS_SPEC.md, Material Settings).



---

# Filament Section

Displays:

```text
Filament Name

Brand

Color

Thermal Overrides

Cooling Overrides

Retraction Profile
```

Phase 8 (ADR-033 D9; lot 70): a selector of the filaments of the selected family (all the filaments when no material is selected), with "No filament" first, grouped by brand ("My filaments" first for the filaments of the user); choosing a filament also chooses its family. Then the brand, the color and the price per kg ("Not specified" when they are null, as for a shipped filament, a product line; lot 71), the temperature ranges of the manufacturer and its single values (manufacturerSettings, "Values of the manufacturer"); a value not published shows "Not published". Filament > Select Filament opens this selector; Filament > Manage Filaments and a "Manage…" button under the selector open the Filament Manager (lot 71). The last choice is kept in the settings. Phase 12 (ADR-037, Q10 A): the price per kg is the one given in the Costs section for a shipped filament, shown with the currency of the preferences ("25,00 €", Estimation Section, number format).

# Filaments Of The Project

Phase 20, subject 2 (2.21.0, lot 190, ADR-050; decision 199 of Noam, Q6 A, Q7 A, Q16 A to Q18 A; DATA_SCHEMA.md 3.33.0). Section "Filaments of the project" of the Printer tab, after the Filament Section:

```text
1  [color] [name of the color]          PLA · Brand Name — chosen above
2  [color] [name of the color] Remove   [material ▾] [filament ▾]
[Add a filament]
```

- slot 1 is the material and the filament of the Material and Filament Sections; only its color and the name of its color are chosen here;
- the color: the color field of the system; the name: free text, 40 characters at most; empty, the name of the color of SlicyWeb (Gray, Blue, Yellow, Green, Purple, White, Black, Red, translated) or the color itself;
- slots 2 and more: a material and a filament of its family ("No filament" allowed); a material not in the lists stays shown;
- Add a filament: a new slot with the material and the filament of slot 1 and the next color of SlicyWeb; greyed, with the reason under it, without a printer ("Choose a printer first."), for a printer of one filament ("This printer prints one filament at a time.") and when the slots reach the number of filaments of the printer (Printer Section, line Filaments: "This printer accepts N filaments at most.");
- Remove (slot 2 and more): its objects and parts take slot 1, the slots after it move down by one; outside the history, as the material;
- more slots than the printer accepts (another printer chosen): a line in the color of the warnings says the objects of the slots beyond are exported with the last slot accepted; nothing is removed.

The slots are part of the project (a change makes the project modified).

# Filament Of The Object

Phase 20, subject 2 (2.21.0, lot 190, ADR-050; Q17 A, Q20 A). Section "Filament" of the Object tab, before the Transform Section, for the objects selected:

- "Filament of the object": the list of the slots ("1 · PLA · Gray", with the dot of the color of the slot chosen); "Several filaments" when the objects or the parts of the selection have different slots; a choice gives the slot to every selected object and to all their parts, one action FILAMENT of the history;
- one slot only: a line says the filaments are added in the Printer tab, section Filaments of the project;
- one object of a 3MF file with parts: the list "Parts", one row per part (dot of its color, name of the part or "Part N", list of the slots); a choice is one action FILAMENT.

Object Panel: with two slots or more, the row of an object shows the dot of the color of its slot; the parts of an object are listed under its row (dot of the color of their slot, name), a click selects the object. Viewport: each object, and each part, in the color of its slot; selected, out of the build volume, red overhangs and green supports keep their colors.

Painted colors (2.22.0, lot 191, Phase 20 subject 3, ADR-050; decision 199 of Noam, Q19 A, Q24 A, Q25 A; IMPORT_EXPORT_SPEC.md 3.14.0): with two slots or more, the painted triangles of an object of a 3MF file are drawn in the color of the slot of their main color, over the color of the object, when the object is not selected and not out of the build volume; red overhangs and green supports are drawn over them. Nothing to paint in SlicyWeb (Q25 A).

---

# Cost Section

Phase 12 (ADR-037; answers of Noam to lot 107, Q7 to Q11 A; USER_SETTINGS_SPEC.md 2.3.0, Cost Settings). Section "Costs" of the Printer tab, under Filament, from Phase 12 to lot 114. Since lot 114 (ADR-039, Q7 A), the same fields, with the same rules, are the Costs page of the Preferences window (Preferences Window); the Printer tab no longer has a Costs section.

```text
Currency                       list: Euro (EUR), US dollar (USD), Israeli shekel (ILS),
                               Pound sterling (GBP), Swiss franc (CHF), Canadian dollar (CAD),
                               Australian dollar (AUD), Japanese yen (JPY)
                               then the line "Changing the currency does not convert the prices already typed."
Electricity price      €/kWh   field (symbol of the currency)
Average power of the printer W field, for the selected printer ("Select a printer to give its power." without one)
Price per kg of the filament €/kg field, for the selected filament ("Select a filament to give its price." without one)
```

- An empty field is "Not given" (placeholder): no value.
- A value is kept when the field is left (Tab, a click elsewhere) or with Enter; Escape gives the saved value back. A comma is accepted as decimal separator; the value is shown with the decimal separator of the language.
- A value refused (a price below 0 or above 1 000 000, a power of 0 or above 10 000 W, words) shows its error under the field, in red, and is not kept.
- The price of a filament of the user is its field pricePerKg (the same as in the Filament Manager); the price of a shipped filament is kept in the preferences.
- Each change computes the estimations again (Estimation Section).

---

# Preferences Window

Lot 114 (ADR-039; PASSATION.md decision 123 of Noam, Q1 to Q12 A; USER_SETTINGS_SPEC.md 2.5.0). A window of the application, opened by Edit > Preferences and Ctrl+, .

```text
Start side: the pages        General, Plate, Costs, Project
End side: the page chosen    its title, then its settings
Bottom: Close (and the cross at the top)
```

- The window opens on the last page seen during the session; General at start (Q1 A). In right-to-left (Hebrew), the pages are on the right.
- General: Language (the same list as the Language menu, which stays); "Choose the last printer again at start" (printer.autoloadLastPrinter) and "Choose the last material and filament again at start" (material.autoloadLastMaterial), checked by default (Q10 A); "Check for profile updates automatically" (printer.autoCheckProfiles; moved from the Printer section, Q8 A); "Check for new versions of SlicyWeb automatically" (updates.autoCheck, checked by default; 2.10.0, lot 154, decision 160 Q3 A).
- Plate: "Space between objects", in mm, 0 to 50, decimals allowed, 10 by default (layout.objectGap, Q4 and Q5 A), with the line "Used by Arrange, Duplicate, Optimize and the import. The objects already placed do not move." (Q6 A). The field cannot be empty.
- Costs: the fields of the Cost Section, with the same rules (Q7 A): currency, electricity price, power of the selected printer, price per kg of the selected filament.
- Project: "Automatic save of the project" (project.autoSave) and "Interval of the automatic save", in whole minutes, 1 to 60, 5 by default (stored in seconds), greyed while the automatic save is off, with a line saying that the copy is kept in the folder of SlicyWeb, never in the file of the user, and offered again after a forced close (Q8 and Q9 A).
- Each value is kept at once (Q3 A): a check box when it is clicked, a field when it is left (Tab, a click elsewhere) or with Enter; Escape in a field gives the saved value back and does not close the window. A value refused shows its error under the field, in red, and is not kept ("A number from 0 to 50.", "A whole number from 1 to 60."). A comma is accepted as decimal separator; the values are shown in the format of the language, the number before its unit in every language.
- The unit of a field is written right after its label, separated by one space, in the direction of reading: at the right of the label in English and French ("Space between objects mm"), at its left in Hebrew ("מרווח בין עצמים mm"), on every page (Plate, Costs, Project). The unit is isolated left to right ("€/kWh" stays whole) and never moves to the other side of the label; the field is under the label (request of Noam, 2026-11-28, lot 114 v2).
- One button, Close; Escape (outside a field) and the cross close the window too. No button "Default values" (Q11 A). The preferences are not part of Undo / Redo (UNDO_REDO_SPEC.md).
- Theme and units are not shown: there is one theme (dark) and one unit (millimeters).

---

# Export Window

Phase 14, lot 117 (ADR-040; PASSATION.md decision 126 of Noam, Q19 and Q22 to Q27 A; SLICER_EXPORT_SPEC.md 2.2.0); Cura in lot 118 (2.3.0); PrusaSlicer in lot 119 (2.4.0). A window of the application, opened by File > Export To Slicer… (Ctrl+E) and the button Export of the toolbar.

```text
Top        Slicer: the slicers exported by this version (OrcaSlicer, Bambu
           Studio in lot 117, Cura in lot 118, PrusaSlicer in lot 119), one choice; under it "Files made for
           <slicer> <versions>."
Middle     what blocks the export (red), the critical warnings of the
           recommendations (red), the exported objects, the profiles of
           the slicer, the warnings (orange), one line on the files
Bottom     Cancel, Export…
```

- At the opening, the slicer chosen is the slicer of the project (targetSlicer), otherwise the last one chosen (export.lastSlicer), otherwise OrcaSlicer. Choosing another slicer keeps it in the project (the project becomes modified) and in the settings.
- While an analysis or a recommendation of a visible object is in progress: "Waiting for the analyses and the recommendations…" (Q19 A); Cancel closes the window. Then the window checks the plate ("Checking the plate…"), again 150 ms after each change of the objects, the recommendations, the printer, the material or the filament.
- What blocks (Validation Rules, EXP_003, EXP_004, EXP_013, EXP_014): one line each, naming the object; Export… is disabled while one is shown. The critical warnings of the recommendations do not block (Q22 A): "<object>: <warning>".
- Exported objects: a table, one line per visible object: name, layer height, walls, infill, supports, adhesion ("Vase mode" for a vase). "Details" opens a second table: top and bottom layers, speeds (outer wall · inner wall · infill · travel), nozzle and bed temperatures, fan, retraction (distance · speed). Under the table: "Hidden objects, not exported: <count>" when there are some.
- Profiles: "Printer in <slicer>: <name>. Filament: <name>." (Cura: the printer only, Cura has no filament profile to name.) The warnings of the export (EXP_007, EXP_008, EXP_009, EXP_015, EXP_016) follow, one line each.
- The line on the files: "Export… writes a 3MF file and, next to it, the filament and process profiles of the slicer." (Cura: "… a profile of Cura with the settings of the whole plate." PrusaSlicer: "Export… writes a 3MF file with the objects and their own settings. The settings of the whole plate are listed in the report, to set by hand in PrusaSlicer.")
- Export… opens the Save dialog of Windows (title "Export To Slicer", filter "3MF file"): name and folder as SLICER_EXPORT_SPEC.md, Export Window; Windows asks before replacing a file. Cancelled: the window stays as it was.
- Report, in the same window (Q24 A): "Export done for <slicer>: <count> objects.", the files written and their folder, the button "Show in folder" (the folder window of Windows, the 3MF selected), the hidden objects not exported, the warnings, then "In <slicer>": the steps of SLICER_EXPORT_SPEC.md 2.2.0 (OrcaSlicer and Bambu Studio: add the printer, Import Configs, select the profiles, Open Project; Cura: add the printer and make it active, Preferences > Configure Cura… > Profiles > Import, choose the profile and the material, File > Open File(s)…; PrusaSlicer: choose the printer, the filament and the print settings, set the values listed, File > Import > Import STL/3MF/STEP/OBJ/AMF… (Ctrl+I)), and the line "Every other setting (first layer, bridges, accelerations, seam…) stays the value of the <slicer> profile." PrusaSlicer (lot 119): then "Values to set by hand in PrusaSlicer", one line each "<setting>: <value>" (nozzle temperature, bed temperature, fan, minimum layer time, retraction length, retraction speed, travel, with their unit; skirt and vase mode, Yes or No); the value is drawn as in English in every language, the number before its unit (Localization Support, Number Format). Buttons: "Back to the settings" and Close.
- Since 2.6.0 (ADR-042, Q19 A; lot 126), after "Show in folder": "Preset of each object", one line each "<object>: <preset>" (the name of the preset of the user, otherwise the translated name of the preset).
- Since 2.16.0 (Phase 19 subject 2, ADR-049, decision 187 Q21 to Q23 A; lot 181; SLICER_EXPORT_SPEC.md 2.6.0): the line on the files says "a 3MF file with the objects and their own settings and, next to it, a filament profile of the slicer (the only file to import)" (OrcaSlicer, Bambu Studio), "the profile of Cura for this printer, this filament and this layer height: it is imported once, then only when its values change" (Cura), "The settings of the whole plate are those of the printer and filament profiles of PrusaSlicer: nothing to copy." (PrusaSlicer). Steps of the report: OrcaSlicer and Bambu Studio: add the printer, File > Import > Import Configs… with the filament file, select the printer, the filament "<name> - SlicyWeb" and the process named (or another process of this printer), Open Project. Cura: the step of the stable profile follows its state: new (import it; once for this printer, filament and layer height), unchanged since the last export (nothing to import when it is already in Cura, otherwise import it), changed (Profiles: remove it, then import it); then choose it and the material, Open File(s). PrusaSlicer: choose the printer "<brand> <model>", a filament "<filament>" (or one of the same type) and print settings of this printer; when every object is a vase, "Values to set by hand" holds one line, vase mode Yes; then Import. The warnings "settings of the whole plate set by hand" (PrusaSlicer) and "skirt for the whole plate" are removed.
- Since 2.9.0 (ADR-045, Q17 A; lot 139), under the line of a sunk object: "<object>: cut <depth> mm from its bottom". A sunk object whose cut cannot be closed stops the export (EXP_018, in red with the other errors).
- Since 2.18.0 (Phase 19 subject 4, ADR-049, decision 187 Q14 to Q19 A; lot 183; SLICER_EXPORT_SPEC.md 2.8.0, Expert Settings), under the line of the preset of an object with expert settings, in grey: "Expert settings: seam in a corner, ironing of the top…" (the settings the slicer received, in the order of the report).
- Since 2.18.0 (request of Noam, decision 189; lot 183; SLICER_EXPORT_SPEC.md 2.8.0, Import Safety), before the steps, a green box with a shield icon: title "Your settings are not changed"; what SlicyWeb adds in that slicer (OrcaSlicer, Bambu Studio: "SlicyWeb adds to <slicer> a filament profile in its own name, "<name>", based on a filament of <slicer> without changing it…", with what a question to replace a config with the same name means; Cura: a profile in its name, Cura never replaces an existing profile, "#2"; PrusaSlicer or no profile: "SlicyWeb adds no profile to <slicer>…"); then "To be safe, before the import, save your settings: <menu>" with the exact menu of that slicer (File > Export > Export Preset Bundle…; Preferences > Configure Cura… > Profiles, then Export; File > Export > Export Config Bundle…). In the direction of the language (Hebrew: right to left, the menu isolated).
- Since 2.18.0 (request of Noam; lot 183), the steps are in a box with a border of the accent color: a list icon and the title "In <slicer>" in a larger font, each step with its number in a round badge (numbers drawn by the style, not part of the text of the step), the line on the other settings under the steps. The line on the other settings no longer names the seam (SlicyWeb sets it for the objects of a known category).
- Since 2.22.0 (decision 202; lot 191; SLICER_EXPORT_SPEC.md 2.10.0, Filament Slots), OrcaSlicer and Bambu Studio with several filament files: add the printer, Import Configs with the files together, select the printer and the process, Open Project; then (2.22.1, lot 192, decision 203) "Important: when the project opens, the slicer gives the filament lines its own colors. The colors of the object are right only after you choose the SlicyWeb profile of each line.", then "Once the project is open, the Filament list (on the left) has <count> lines. For each line, line 1 included, open the list and choose exactly the profile given below (not a factory profile).", one step per slot "Filament <n> (<color>): choose exactly “<profile>”.", and the sign of a wrong choice: "If the slicer shows “Plate 1: … is not suggested for use printing filament … please set this filament's bed temperature to a number that is not zero”, a line still has a factory profile: the name in brackets is that profile. Choose the SlicyWeb profile of that line." Bambu Studio: the sync of the AMS last. Cura with painted objects: the warning EXP_021.
- A file that cannot be written (EXP_006) or a damaged mapping file (EXP_005): the message in red, nothing written.
- Escape and the cross close the window, except while the files are written. The export is not part of Undo / Redo.

---

# Filament Manager

Phase 8 (ADR-033 D10; lot 71). A dialog opened by Filament > Manage Filaments and by the "Manage…" button of the Filament Section. It adds, changes and removes the filaments entered by the user (Local Custom, FILAMENT_SETTINGS_SPEC.md), as the Printer Manager does for the printers.

Structure:

```text
Start side: My filaments (list), New filament, Copy a filament…
End side: form of the filament chosen, Save, Delete
```

- Copy a filament: any loaded filament, Official included; the copy is a new filament of the user, named "Name (copy)". Official filaments are never listed in My filaments, so they are never changed.
- Form (DATA_SCHEMA.md, Filament Schema): Brand, Name, Material (one of the families loaded, the selected family for a new filament) and Diameter (1.75 or 2.85 mm) are required; Color and Price per kg are entered by the user (empty: "Not specified", null); Density, the temperature ranges of the manufacturer (nozzle and bed, minimum and maximum) and the values of the manufacturer (nozzle and bed temperature, fan, retraction distance and speed) left empty are null, shown as "Not published". A minimum is never above its maximum; the fan is 0 to 100 %.
- Numbers accept a comma as decimal separator and are shown in the format of the language (Localization Support, Number Format).
- In the lists, a filament is named "Brand Name (Color)".
- Opened while the selected filament is a filament of the user, the dialog opens on that filament, in edition. The top of the form says what Save does: "Edit: Brand Name (Color)" for a filament of the user, "New filament" for a new filament or a copy.
- Errors are shown under their field: an invalid value as soon as it is typed, a required field left empty when the field is left or at Save; Save is disabled while an error is shown. Errors of the main process (FIL_001, FIL_003, FIL_004, FIL_005) are shown under the form. Two filaments with the same brand, name and color are refused. 100 filaments of the user at most (lot 131, decision 142): a 101st is refused with "You have the most filaments possible: delete one to add another."
- Delete asks for a confirmation ("Delete Brand Name?"). When the filament deleted is the selected filament, no filament is selected and the saved choice is cleared; the material stays selected. A change of the selected filament updates the Filament Section at once, and its family when the family changed.
- Changes of filaments are not part of Undo / Redo (UNDO_REDO_SPEC.md: transforms only in Phase 6).

---

# Preset Manager

Phase 15 (2.6.0, ADR-042, Q13, Q14 and Q22 A; lot 126). A dialog "Manage Presets", same style as the Filament Manager, opened by Tools > Manage Presets… and by the "Manage…" button under the list of the Print Preset Section (PRINT_PRESETS_SPEC.md 1.5.0, Preset Library).

Structure:

```text
Start side: My presets (list, by name), "Presets: <count> of 100"
End side: the preset chosen, read only: Starts from (shipped preset),
  Material (family it was made for), Values changed (each with its unit,
  "Speeds: Outer wall", "Retraction: Length"…; "No value changed: the
  values of <preset>" when none); Rename, Delete
```

- The presets of SlicyWeb are never listed: they cannot be changed. A preset is made with "Save as preset…" under Details (Recommendation Section).
- Rename: a field with the name; Enter saves, Escape cancels; the name is checked as at the save (1 to 50 characters, not the name of another preset of the user). The objects that use the preset show the new name.
- Delete asks for a confirmation: "Delete <name>?", with "Objects that use it: <count>. They keep its settings." when objects use it. Those objects become "Custom (from <shipped preset>)" with the values of the preset deleted.
- Errors of the main process (PRE_001, PRE_004, PRE_005) are shown under the preset.
- Names of the user are shown as typed, never translated (a name mixing Hebrew and Latin letters keeps its order). In Hebrew each number stays at the left of its unit.
- Changes of the library are not part of Undo / Redo (UNDO_REDO_SPEC.md 2.8.1).

---

# Export Profiles Window

Phase 15 (2.7.0, ADR-043, Q6 and Q7 A; lot 131). A dialog "Export Profiles", opened by File > Export Profiles…, Printer > Export Profile and Filament > Export Filament (IMPORT_EXPORT_SPEC.md 3.9.0, Profile Files).

Structure:

```text
Title, "Check the profiles to put in the file."
Check all, Uncheck all, "<count> checked"
Printers, Filaments, Presets: the profiles of the user, a check box each
"The price and the color of the filaments go in the file." (when a
  filament is listed)
Close, Export…
```

- Only the profiles of the user are listed (printers as "Brand Model", filaments as "Brand Name Color", presets by name); the profiles of SlicyWeb never are. A group without profile is not shown; with no profile at all: "You have no printer, filament or preset of your own yet."
- Everything is checked at each opening. Export… is disabled while nothing is checked.
- Export… opens the Save dialog of Windows: folder proposed = the folder of the last profile file of the session, otherwise Documents; name proposed "SlicyWeb Profiles" (translated); .wyprofiles is added when missing. Cancelled: the window stays as it was.
- Written: "<count> profiles written in <file name>." under the list; the window stays open. A file not written: its message (PRF_003, PRF_005).

---

# Import Profiles Window

Phase 15 (2.7.0, ADR-043, Q9 to Q15 A; lot 131). A dialog "Import Profiles", shown after the Open dialog of File > Import Profiles…, Printer > Import Profile and Filament > Import Filament, or after a .wyprofiles file dropped on the viewport.

Structure:

```text
Title, the name of the file
Printers, Filaments, Presets (and Unknown for a profile of an unknown
  kind): each profile with a check box, its name and its status;
  a different profile has a list "Keep both" / "Replace"
Close, Import
```

- Status: "New", "Already here (same)", "Already here (different)", or, in red, "Refused: not valid" (with the first error of the schema under it), "Refused: profile of SlicyWeb", "Refused: twice in the file", "Refused: you have the most possible" (the limit of 100 of its kind).
- The new and the different profiles are checked; the others cannot be checked. A different profile proposes "Keep both" (a copy with a new id and "(2)" after its name); "Replace" writes the content of the file over the profile of the user. Import is disabled while nothing is checked.
- After Import: "Added: <n>. Replaced: <n>. Skipped: <n>." and, in red, each profile not written ("<name> could not be written.", or "<name> was not added: you have the most possible."). The lists of printers, filaments and presets are read again; the objects that use a profile replaced follow it, and the project becomes modified (Q15 A).
- A file refused whole shows its message in the window (PRF_001: "The file could not be read.", PRF_002, PRF_003); nothing is written.
- An import is not undoable (UNDO_REDO_SPEC.md: changes of the profiles of the user are out of the history).
- Names are shown as typed, never translated. In Hebrew the window is mirrored and each number stays at the left of its unit.

---

# Window Of The Plates

Phase 15 (2.8.0, ADR-044, Q8 to Q12 A; lot 135). A dialog shown during the import of a 3MF file of Bambu Studio or OrcaSlicer with two plates or more that have objects (IMPORT_EXPORT_SPEC.md 3.10.0, Plates Of Bambu Studio And OrcaSlicer), by File > Import, the Import button or a file dropped on the viewport.

Structure:

```text
"This file has <count> plates"
"<file name>: choose the plates to import. Each plate keeps the layout
  of its objects."
Check all, Uncheck all
Each plate: a check box, "Plate <n>" and its name, "<count> object(s)",
  the names of its objects in small text
Cancel, Import
```

- Every plate is checked at the opening. Import is disabled while nothing is checked.
- A plate without a name in the slicer shows "Plate <n>" only. An object without a name shows the name of the file. The plate names are shown only here; the names of the objects do not change.
- Import: the plates checked are placed one after the other, each one as a block at the free place nearest to the center; a plate that does not fit goes beside the build plate with the Plate message (SCN_001). The first object of the first plate is selected.
- Cancel, Escape and the close button: nothing is imported from this file; the next files of the import go on. While the window is open, the line of the import waits.
- One window per file. Names are shown as typed, never translated. In Hebrew the window is mirrored and each number stays at the left of its unit.
- Plates that cannot be read: no window; the line of the import shows the warning MF_005 in the warning color, with a Close button, until closed (Error Handling UI).

---

# Print Preset Section

Displays:

```text
Draft

Balanced

Quality

Custom

Active Preset
```

Phase 10 (ADR-035 D12): the section shows the preset of the recommendation of the selected object (translated name of its category, preset.<category>), "—" when no object or several objects are selected, or when the object has no recommendation. It is a display only: the choice of a preset by the user and the Custom preset come in Phase 15 (Preset Library).

Phase 15 (2.5.0, ADR-041, Q4 to Q6 A; lot 123): for one selected object with an analysis, the section is a list: "Automatic (<preset>)" first (the preset of the type of the object; "Automatic" alone before the classification), then the 11 shipped presets (PRINT_PRESETS_SPEC.md 1.4.0, Manual Choice). The choice is kept by the object (DATA_SCHEMA.md 3.22.0, printSettings) and the recommendation is generated again at once. When the user changed values, "Custom (from <preset>)" is written under the list. Several objects: "—" (the context menu chooses for all of them).

Phase 15 (2.6.0, ADR-042, Q9, Q10, Q13 and Q17 A; lot 126): under the 11 shipped presets, the group "My presets" lists the presets of the user by name (never translated), and the group "This project" the copies of the project opened that are not the presets here (missing, or with other settings). An object that uses a preset of the user shows its name in the list; a value changed over it writes "Custom (from <name>)" under the list. A "Manage…" button under the list opens the Preset Manager (also when no object is selected).

---

# Transform Section



Displays:



```text

Position X

Position Y

Position Z



Rotation X

Rotation Y

Rotation Z



Scale X

Scale Y

Scale Z

```

Details (Phase 6, decisions of Noam; DATA_SCHEMA.md, Transform Rules):

```text
Position X, Y   mm, editable: place of the center of the object
                (DATA_SCHEMA.md 3.4.0, Transform Rules)
Position Z      mm: height of the center of the object, computed so that
                the object stands on the build plate; since 2.9.0 (lot
                139, ADR-045, Q3 to Q5 A) editable for one object, down
                only: a lower value sinks the object under the plate, a
                higher one puts it back on the plate, at least 0.1 mm
                stays above the plate (no message); read only for a
                locked or hidden object
Rotation X Y Z  degrees, around the axes of the build plate
Scale X Y Z     %, 100 % = imported size; a lock keeps the proportions
                (on by default)
Size X Y Z      mm, along the axes of the object, editable and linked to
                the scale: changing one updates the other
```

A value is applied with Enter or when the field loses the focus; Escape restores it; Ctrl+Z undoes the typing not applied yet, and otherwise undoes in the application (UNDO_REDO_SPEC.md, Keyboard Shortcuts); a comma is accepted as decimal separator, and the values are shown with the decimal separator of the language (Localization Support, Number Format); a value that is not a number, or a scale of 0.1 % or less, is refused. Every change of transform (fields, Transform Actions, gizmos) goes through one service (TransformService), where undo and redo are recorded.

The rows and the Transform Actions shown follow the mode of the gizmo (decision of Noam, Phase 6):

```text
Move     Position, Scale; Reset Position, Center On Bed, Reset Scale
Rotate   Rotation; Reset Rotation
Scale    Scale, Size; Reset Scale
```

Several objects selected (group, decision of Noam, Phase 6): the fields act like the gizmo on the group.

```text
Position X, Y   center of the group; a value moves the whole group
Position Z      height of the center of the group, not editable (greyed
                out: one object at a time, lot 139, Q5 A)
Rotation X Y Z  0: a value turns the group around its center, around this
                axis of the build plate, then the field goes back to 0
Scale X Y Z     100 %: a value scales the group uniformly around its
                center, then the field goes back to 100 %; the lock is
                closed and cannot be opened
Size X Y Z      size of the group (bounding box); a value scales the group
                uniformly
Reset Position, Center On Bed   center of the group at the center of the
                                build plate
Reset Rotation, Reset Scale     rotation 0 or scale 100 % for each object
```

Sunk object (2.9.0, lot 139, ADR-045, Q10 A): under the Position row, a small line "Sunk by <depth> mm" (number then unit in the three languages), nothing when the object stands on the plate; nothing in the Object Panel. Sinking is one action of the history (Q8 A); a change of rotation or scale puts the object back on the plate (Q6 A).

Locked or hidden (lot 106, Q11 A, Q12 A, Q15 A): while an object of the selection is locked or hidden, the fields are read only (their values stay readable), the lock of the scale and the Transform Actions are disabled, and a line over the fields says why: "Object locked", "The selection contains a locked object", "Object hidden" or "The selection contains a hidden object".



---



# Transform Actions



Buttons:



```text

Reset Position



Reset Rotation



Reset Scale



Center On Bed

```

```text
Reset Position   position X and Y back to the center of the build plate
                 (origin of the object at X = 0, Y = 0)
Reset Rotation   rotation 0, 0, 0
Reset Scale      scale 100 %
Center On Bed    the center of the bounding box of the object (as seen
                 from above, after rotation and scale) moved to the center
                 of the build plate
```

After each action, the object stands on the build plate.



---



# Analysis Section



Displays:



```text

Dimensions



Volume



Surface Area



Mesh Statistics



Overhangs



Bridges



Thin Walls



Stability

```

Phase 9 (ADR-034 D8, option A; lot 80). Values from the analysis of the object (DATA_SCHEMA.md, Complete Analysis Schema, Analysis Rules):

```text
Status: Up to date, Outdated, Analyzing…, or No analysis
Dimensions: W x D x H mm (dimensions)
Volume: cm³ (geometry.volume / 1000)
Surface Area: cm² (geometry.surfaceArea / 100)
Mesh Statistics: triangles, vertices
Overhangs: maximum angle (degrees) and % of the surface beyond 45 degrees, or "None"
Bridges: count and longest span (mm), or "None"
Thin Walls: minimum thickness (mm), "Thin walls detected" below 0.8 mm
Stability: contact area (cm²), height ratio, tip risk out of 100 with its level
           (Very low, Low, Moderate, High, Critical; AI_ENGINE_SPEC.md)
```

- One selected object: its analysis. Several selected objects: "Select a single object". No selected object: the section shows nothing else.
- An outdated analysis keeps its values, with the status Outdated, until it is computed again.
- A mesh not closed shows the warning of ANA_002 in the section (volume and wall thickness are approximate).
- A closed mesh whose parts touch along an edge (an edge shared by 4, 6… triangles) shows the information of ANA_005 in the section, in grey: "Non-manifold mesh: some parts touch along an edge" (lot 91, Noam 2026-11-08: Q2 A, never over the viewport; the volume stays reliable).
- Numbers follow the language (Localization Support, Number Format); the volume and the areas are shown in cm³ and cm² (the units of the slicers), the stored values stay in mm³ and mm² (DATA_SCHEMA.md).
- Texts in the three languages. The classification is not shown before Phase 10.
- src/gui/panels/AnalysisPanel.tsx (unused, text in English in the code, KI-015) is deleted (ADR-034 D9).



---



# Recommendation Section



Displays:



```text

Recommended Quality

Supports

Infill

Cooling

Retraction

Speed

Warnings

Confidence Score

Recommended Preset

```

Phase 10 (ADR-035 D3 and D12, option B). One selected object:

```text
Status: Up to date, Outdated, or No recommendation (as the Analysis section)

Visible:
  Object type: list "Automatic (<category>)" then the 15 categories
               (OBJECT_CLASSIFICATION_SPEC.md 1.2.0, User Choice), with the
               confidence level of the automatic classification
               (Very High, High, Medium, Low, Unknown)
  Preset: translated name of the category of the preset
  Warnings: translated text of each code (warning.<CODE>), the most severe
            first, with the color of their severity (critical in red)
  Confidence: score out of 100 and its level
              (Excellent, High, Moderate, Low, Very Low)

Under "Details" (folded by default):
  Quality: layer height (mm), walls, top / bottom layers
  Infill: % and pattern
  Supports: No, or Yes (type)
  Adhesion: skirt, brim or raft
  Temperatures: nozzle and bed (°C)
  Cooling: fan (%)
  Speeds: print, outer wall, inner wall, infill, travel (mm/s)
  Retraction: distance (mm) and speed (mm/s)
```

- Values are read-only: changing them means the Custom preset (Phase 15).

Values Of The User (2.5.0, ADR-041, Q7 to Q11 A; lot 123): under "Details", each value that the export writes becomes a field (number with its unit) or a list: layer height, walls, top layers, bottom layers, infill (%), infill pattern, supports (Yes / No) and their type, adhesion (none, skirt, brim; a raft of the recommendation is shown but cannot be chosen), nozzle and bed temperatures, fan, minimum layer time, speeds (outer wall, inner walls, infill, travel; the print speed stays shown only) and retraction (distance, speed).

```text
Enter or a click elsewhere keeps a number; Escape gives the value shown
  back; a text that is not a number: "Type a number", nothing changes
A value changed: a dot before its label and a ↺ button that gives the
  recommended value back; "Lowered to <value> (limit)" under the field
  when a limit of the printer or the material lowered it
"Back to the recommendation" under the details removes every value of the
  object
The preset line shows "Custom (from <preset>)" and the line "Settings
  changed by you" is shown under it; the confidence does not change
Since 2.6.0 (ADR-042, lot 126): with a preset of the user, the preset
  line shows its name, "Custom (from <name>)" when values are changed
  over it; a value of the preset of the user is not marked as changed
"Save as preset…" (Q8 A), next to "Back to the recommendation", enabled
  when the recommendation is up to date: a small window "Save as preset"
  asks the name, "Custom 1", "Custom 2"… proposed and selected; Enter
  saves, Escape cancels; an error under the name (empty, more than 50
  characters, a name already used); with 100 presets of the user, a
  warning and Save disabled. The object then uses the new preset
"Update “<name>”" (Q12 A), for an object that uses a preset of the user
  with values changed over it: the preset takes the settings of the
  object; when other objects use it, "<count> objects use this preset.
  Update it?" with Cancel and Update first. Not in Undo / Redo
A preset of the user made for another family of material: its
  temperatures, fan and retraction are not applied, and a message over
  the viewport says "Temperatures, fan and retraction not applied:
  preset made for <family>" (Q5 A)
Warnings NOZZLE_OUT_OF_RANGE and BED_OUT_OF_RANGE show the range:
  "Nozzle outside the range of the filament: 190 – 230 °C" ("of the
  material" when the range is the one of the material)
Another material or filament: a message over the viewport says that the
  temperatures, the fan and the retraction of the objects named are set
  again
Each change is one action of Undo / Redo (PRINT_SETTINGS) and makes the
  project modified; the fields are disabled while the recommendation is
  outdated
In Hebrew, each field stays at the left of its unit
```
- Several selected objects: "Select a single object". No selected object: the section shows nothing else.
- No printer or no material selected: "Select a printer and a material" (REC_002); no message over the viewport.
- An object without an analysis up to date: "No recommendation" (the analysis comes first); an outdated recommendation keeps its values, with the status Outdated, until it is generated again.
- The object type can be chosen even when no recommendation can be generated yet; the choice is kept with the object (not saved in a project before Phase 13).
- The two confidence scales have distinct labels: "Classification confidence" (object type) and "Recommendation confidence".
- Numbers follow the language (Localization Support, Number Format). Texts in the three languages.
- src/gui/panels/RecommendationPanel.tsx and PresetPanel.tsx (unused, text in English in the code, KI-015) are deleted when the sections are done (ADR-035 D13).

Lot 88 details: the list Object type appears once the object has been analyzed (its classification exists), also without a printer or a material; before, the section shows only its status. "Classification confidence" is the level of the automatic classification, also when the user chose a category (the category chosen has the confidence 100). Colors of the warnings: critical in red, high and medium in orange (warning color), low in the color of the text, info in gray. The infill pattern, the support type and the adhesion are translated. REC_001 (in red) and REC_002 are shown in the section only. The Print Preset section and the status bar show "—" when no preset can be shown.

---

# Estimation Section

Phase 12 (ADR-037; answers of Noam to lot 107, Q6, Q10, Q12 and Q13 A; DATA_SCHEMA.md 3.15.0, Cost Estimation Rules). Section "Estimation" of the Settings tab, under Recommendations, for the selected objects:

```text
Print time          ≈ 2 h 35 min
Layers              512
Filament            ≈ 12.40 m · ≈ 37 g
Filament cost       ≈ €0.93
Electricity         ≈ €0.08
Total               ≈ €1.01
then the lines "… not counted" and the objects without an estimation
```

- Computed by itself as soon as the recommendation of the object is up to date, and again when a value of the Costs section changes; no menu, no button. While the recommendation is outdated or missing: "The estimation comes after the recommendation."; an object without volume (mesh not closed): "No estimation: the volume of the object cannot be measured (mesh not closed)."
- Several selected objects: their sum (print times and values added, the highest layer count), with "Objects without an estimation: n" when some have none.
- A value not known is "—": without a filament, the length, the weight and the filament cost, with "Select a filament for the weight and the cost."; without a price or a power, the cost concerned. The total counts the known costs and then says "Electricity not counted" or "Filament not counted"; "—" when both are missing.
- "Supports not counted" when the recommendation enables the supports; "Brim not counted" or "Raft not counted" for that adhesion (a skirt is not named).
- Format: "≈" before each estimated value; hours and minutes ("< 1 min" under a minute); meters with 2 decimals; whole grams (one decimal under 10 g); amounts with the decimals of the currency (0 for the yen) and its symbol, in the format of the language ("1,01 €" in French, "€1.01" in English); in Hebrew, the number first then the symbol, with the digits of English, kept left to right as every value with a unit: "1.01 €", "25.00 ₪" (lot 109; Localization Support, Number Format).
- Optimize… (2.5.0, ADR-041, Q20 A): a button under the values, the same as Tools > Optimize Time And Material…, with the same rule to be enabled.

---

# Time And Material Window

Phase 15 (2.5.0, ADR-041, Q16 to Q26 A; AI_ENGINE_SPEC.md 1.2.0, Rules Of Version 1.2.0). A window "Optimize Time And Material" for the selected object, opened by Tools > Optimize Time And Material…, the button Optimize… of the Estimation section, or the context menu.

```text
Text: "<name>: settings that print faster or use less material, with
  their estimated figures. Choose one and click Apply."
Table: one row per proposal, the current settings first (for comparison,
  not selectable):
  Settings          name of the proposal (a preset, "Thicker layer
                    (+0.04 mm)", "One wall less", "Less infill (− 5
                    points)")
  Print time        ≈ time, and its gain under it (−47 %)
  Weight            ≈ weight, and its gain
  Total             ≈ total cost, and its gain ("—" when a price is
                    missing, as in the Estimation section)
  Surface and strength
                    "Surface: the same / finer / less fine",
                    "Strength: the same / higher / lower"
  With Cura or PrusaSlicer as target slicer of the project, when other
  visible objects have another layer height, a line under the proposal:
  "In Cura, the layer height is the same for the whole plate."
No proposal: "No proposal saves at least 5 %."
Note: "Estimated without slicing: the gains in % are more reliable than
  the times."
Buttons: Close; Apply (enabled once a row is chosen)
```

- Apply writes the proposal in the print settings of the object (one action PRINT_SETTINGS), closes the window, and the recommendation and the estimation are computed again; a message over the viewport says "<name>: Draft applied: −47 % time, −31 % material." until closed.
- Never opened by itself. In Hebrew the window is mirrored; each number stays at the left of its unit.

---

# Notification Area



Position:



Bottom



---



# Notification Types



```text

Information



Success



Warning



Error

```



---



# Status Bar



Displays:



```text

Selected Printer

Selected Material

Selected Object

Object Count

Analysis Status

Selected Filament

Active Preset

Plate Estimation

Current Language

Project Status
```

Analysis Status (Phase 9, ADR-034 D7; lot 80): "Analyzing…" while an analysis is computed.

Phase 11 (ADR-036 D4): "Optimizing…" in the same place while an orientation search runs.

Active Preset (Phase 10, ADR-035 D12): the preset of the recommendation of the selected object, "—" otherwise (same rule as the Print Preset section). Since 2.6.0 (ADR-042, Q19 A): the name of the preset of the user, or "Custom (from <name>)".

Plate Estimation (Phase 12, ADR-037, Q12 A): "Plate: ≈ 5 h 10 min · ≈ 74 g · ≈ €2.02", the sum of the estimations of the visible objects (a hidden object is not counted, as at export); the weight and the total only when known; "(n without an estimation)" when a visible object has none yet; "—" when no object has one. This field is never shortened: the other fields are shortened first in a narrow window.

Project Status (Phase 13, Q10 and Q12 A): "Saving…" while the file is written, "Project saved" for a few seconds, then "Modified", "Saved at 14:32", "Opened" or "Not saved".



---



# Search System

Printer Search

Material Search

Object Search

Filament Search

Preset Search

---



# Drag And Drop



Supported

Files can be dropped directly inside viewport.

Accepted:


```text

STL

3MF

WYPROJ

WYPROFILES
```

Phase 13 (Q15 A): a .wyproj dropped is opened as with Open Project (after the Unsaved Changes Dialog), and keeps its path: Ctrl+S writes in it. Dropped with STL or 3MF files, only the project is refused, with the message "Drop a project alone: the project was not opened."; the STL and 3MF files are imported.

Phase 15 (lot 131, ADR-043, Q9 A): a .wyprofiles dropped opens the Import Profiles Window; the STL, 3MF and WYPROJ files dropped with it are handled as above. Only the first .wyprofiles is read.

Phase 15 (lot 135, ADR-044, Q12 A): a 3MF file of Bambu Studio or OrcaSlicer with two plates or more that have objects, dropped, opens the Window Of The Plates, as with File > Import.



---



# Keyboard Shortcuts



---



## Project



```text

CTRL + N     New Project



CTRL + O     Open Project



CTRL + S     Save Project

CTRL + SHIFT + S     Save As

CTRL + E     Export To Slicer (lot 117)

CTRL + I     Import… (lot 179)

```

Phase 13 (lot 111): these shortcuts also work while a text field has the focus; they are ignored while a dialog or a menu is open.



---



## Edit



```text

CTRL + Z     Undo



CTRL + Y     Redo



CTRL + SHIFT + Z  Redo (UNDO_REDO_SPEC.md)



DELETE       Delete Object

CTRL + D     Duplicate (lot 100)

A            Arrange (lot 101)

CTRL + ,     Preferences (lot 114)

```

Delete and Ctrl+D act on the selected objects, not in a text field (the keys keep their usual meaning there), nor in an open window or menu (lot 100). The letter D is read from the key typed, or from the key position when the layout has no Latin letters (Hebrew). A arranges all the objects (Edit Menu, Arrange), with the same rules; Ctrl+A still selects all the objects. Ctrl+, (Cmd+, on a Mac) opens the Preferences window (lot 114, Q2 A): it works in a text field too, the comma key is read from its position when the layout gives another character (Hebrew), and nothing is done while a window or a menu is open.



---



## Selection



```text

CTRL + A     Select All (not in a text field)



CTRL + Click Add or remove an object (Multi Selection)



SHIFT + Click  Select a range in the Object Panel (Multi Selection)



ESC          Deselect

```



---



## View



```text

F            Focus Selection



HOME         Reset Camera

```



---



## Transform



```text

G            Move



R            Rotate



S            Scale

```

G, R and S choose the mode of the gizmo, when an object is selected. They are read by their position on the keyboard, so they work the same with an English, French or Hebrew layout. The shortcuts of the viewport (G, R, S, ESC, HOME) are not active while a text field has the focus: in a field, ESC restores the value and keeps the selection.



---



## Context Menu



```text

SHIFT + F10  Context Menu (lot 105)

MENU         Context Menu (key of the menu, lot 105)

```

Menu of the selection at its center on the screen, or under the row of the Object Panel that has the focus (Object Context Menu). The keys of the viewport (G, R, S, ESC, HOME) are not read inside an open menu or window: ESC closes the menu and keeps the selection.

---

## Objects

```text

F2           Rename the selected object (lot 106; one object selected)

H            Hide the selected objects (Unhide when they are all hidden:
             a gray row selected in the Object Panel, decision 113);
             a hidden object stays selected, so H can be pressed again
             and again (decision 114)

ALT + H      Unhide All (View Menu)

```

Help (2.11.0, lot 157, decision 165 Q8 A):

```text
F1           Documentation (Help Menu); also in a text field, not while a
             window or a menu is open
```

Lot 106 (PASSATION.md decision 112, Q2 A, Q9 A, Q16 A): not in a text field, nor in an open window or menu. H is read from the key typed, or from the key position when the layout has no Latin letters (Hebrew). Alt+H is taken by the application: no menu of the Menu Bar opens with Alt and a letter, so Alt+H never opens the Help Menu, in English, French and Hebrew (request of Noam, checked by an end-to-end test); the default window menu of Electron (File, Edit, View, Window, in English) has no Help menu and no letter H. Lock and Unlock have no key (Q16 A).



---



# AI Assistant Panel



Future Feature



Position:



Right Side



Optional



---



# AI Assistant Displays



```text

Warnings

Recommendations

Optimization Suggestions

Printability Advice

Confidence Score

Recommended Filament

Recommended Preset
```

Optimization Suggestions: not shown in Phase 11 (ADR-036 D6): no information "Optimization available"; the orientation is optimized only at the request of the user (Tools Menu).



---



# Responsive Behavior



Panels may:



```text

Collapse



Resize



Hide

```



Layout should remain functional at:



```text

1280x720



1920x1080



2560x1440



3840x2160

```



---



# Error Handling UI



Display clear messages:



Examples:



```text

Invalid STL



Corrupted File



Unsupported Format



Profile Load Failure



Analysis Failure

```



No technical stack traces visible to user.

Analysis messages (Phase 9, ADR-034 D6; lot 80): ANA_001 (no analysis: empty or unreadable mesh, or failure of the computation) is an error; ANA_002 ("Mesh not closed: volume and wall thickness are approximate") is a warning that does not block: the analysis is shown. Both are translated and shown like the messages of the import.

Lot 80 details: the messages of the analysis are shown under those of the import and stay until closed. ANA_002 is shown over the viewport once per object (not at each new computation); the Analysis section shows it as long as the last analysis of the object found a mesh not closed. After ANA_001, the object is not analyzed again by itself until its rotation or scale changes; Tools > Analyze Models and Recompute Analysis try again.

Import warning (lot 135, ADR-044): a 3MF file whose plates cannot be read is imported with the warning MF_005 ("<file> imported. The plates of this file could not be read: all the objects are imported together."), in the warning color, with a Close button, until closed.

Plate message (lot 101; Plate Check): SCN_001 ("cube is outside the build volume", "3 objects are outside the build volume") is a warning that blocks nothing, shown under the messages of the import and over those of the analysis, in the warning color, without a Close button: it goes away by itself when every object is back inside the build volume.



Optimization messages (Phase 11, ADR-036 D4; lot 98): after a search, one message over the viewport, under the messages of the import and of the analysis, until closed, with one line for each object searched (its name, in the order of the scene):

```text
Orientation applied: "Orientation optimized", the score before and after
  (Orientation Score, out of 100), then only what changed:
  overhangs: the change of the area beyond 45 degrees, in % of the area
    before (Optimization Result Rules, supportReduction)
  "Supports no longer needed", when the recommendation would no longer
    enable them
  tip risk: the risk before and after, when it changes
  "Moved to a free place.", when the object turned touched another
    object, or was too near it (lot 106, decision 113, Q24 A)
Hidden and selected (lot 106, decision 114, Q29 A): "cube: hidden,
  orientation not changed"; not searched
Orientation kept: "The current orientation is already the best", with its
  score
OPT_002: "The orientation search failed"; the orientation of this object
  does not change, the others are applied
```

Texts in the three languages. A search dropped (object removed or turned meanwhile) gives no line.

The import messages shown over the 3D viewport (progress, confirmation, error) never stop the clicks in the viewport under them: only their Cancel and Close buttons receive the pointer (decision of Noam, lot 55).

Messages Over The Viewport (lot 104, remark of Noam on lot 98, Q1 A): the buttons over the viewport (Move, Rotate, Scale, Overhangs, Supports since 2.17.0, with the legend of the Support Display under Overhangs and Supports) and the messages (import, plate, analysis, optimization, in this order) share the top row of the 3D viewport: the buttons on the start side, the messages on the end side, 320 pixels wide (less in a narrower viewport). When the viewport is too narrow for both (window of 1280 pixels, its minimum width, in French or in Hebrew; side panel widened), the messages go just under the buttons, still on the end side. They never pass under a button; the buttons never move.

Print settings messages (2.5.0, ADR-041, Q11 and Q25 A): "Temperatures, fan and retraction set again for the new material: <names>." after another material or filament, and "<name>: <proposal> applied: −47 % time, −31 % material." after Apply in the Time And Material Window; each with a Close button, under the other messages, three at most.



---



# Accessibility



Support:



```text

Keyboard Navigation

High Contrast Theme

Scalable Fonts

Color Safe Warnings

RTL Language Support

```



---

# Localization Support

Supported Languages:

English
French
Hebrew

Translation Source:

```text
public/locales/
```

Files:
```text
- en.json
- fr.json
- he.json
```

Managed By:

```text
LanguageManager
LocalizationService
TranslationLoader
NumberFormatter
```

Number Format (Phase 9 lot 81, request of Noam, 2026-11-02):

- Every number shown in the interface follows the format of the language, in every section (Printer, Material, Filament, Transform, Analysis, status bar, plate size, Printer Manager, Filament Manager): comma as decimal separator in French, point in English and Hebrew; two decimals at most.
- A value only read uses the digit grouping of the language ("20,000" in English and Hebrew, "20 000" in French), as the Analysis section did first.
- A value in a field has no digit grouping, so that it can be typed and read again; a comma or a point is accepted as decimal separator in every language.
- The language never changes the stored values: projects, settings and profiles keep JSON numbers (language-neutral).

Values with a unit (lot 89, remark of Noam on lot 88, 2026-11-07):

- A value with its unit is shown as in English and French in every language: the number, then the unit ("200 mm/s", "210 °C", "15 %", "8 cm³"; "45°" for an angle). The symbols of the units are the same in the three languages (mm, mm/s, °C, %, cm³, cm²).
- In Hebrew, the value (with a range "190 – 230 °C" or several values "256 × 256 × 256 mm") is wrapped in a left-to-right isolate (U+2066 … U+2069), so that it is not shown "mm/s 200" or "230 – 190". English and French are not changed.
- One place does it for the whole interface: NumberFormatter (formatQuantity, formatQuantities, formatQuantityRange, isolateValue). The labels of the fields ("Position (mm)") are not values and are not changed.
- In Hebrew, the number is always drawn before its unit or its currency, at its left, as in French (request of Noam, 2026-11-24, lot 109): "25.00 €", "14 min", "4.5 g", "200 mm/s", "120 W". Amounts too (formatMoney: "1.01 €", not "€1.01"). A value written inside a sentence of a translation ("under 0.8 mm", "beyond 45°", "larger than 1 GB", "at most 10,000 W") is a parameter of the text, formatted by NumberFormatter, never typed in the translation. The units of a size of file are translated (MB and GB, Mo and Go in French). An end-to-end test in Hebrew measures, on every screen, that each number is drawn at the left of its unit.

---

# Future GUI Features



Reserved:



```text

Slicing Preview

G-Code Viewer

Remote Printers

Camera Monitoring

Multi Material Visualization

Cloud Projects

Filament Manager

Profile Repository Browser

```

Overhang Display: done in lot 82 (see Overhang Display, under 3D Viewport).



---



# GUI Golden Rules



1. The viewport is the primary focus.



2. Important information must remain visible.



3. User actions should require the minimum number of clicks.



4. Every action should provide visual feedback.



5. Changes must never surprise the user.



6. Advanced options should be available without overwhelming beginners.



7. AI recommendations should assist, not replace, user decisions.



---



# End Of Document
