# SlicyWeb Smart Slicer

# TEST PLAN

Version: 2.28.1

Status: Approved

Priority: High

---



# Purpose



This document defines the testing strategy for the SlicyWeb Smart Slicer project.



The objectives are:



- Detect bugs early

- Prevent regressions

- Ensure reliability

- Validate AI recommendations

- Validate calculations

- Validate GUI behavior

- Maintain stability across releases



Testing is mandatory.



No feature is considered complete until it is tested.



---



# Testing Philosophy



The project follows:



```text

Develop



↓



Test



↓



Validate



↓



Release

```



Testing is continuous.



Testing is not optional.



---



# Testing Levels



The project uses:



```text

Unit Testing



Integration Testing



System Testing



End-To-End Testing



Performance Testing



Regression Testing



Security Testing



User Acceptance Testing

```



---



# Test Environment



Supported Platforms



```text

Windows 10



Windows 11



Linux



macOS

```



---



# Display Testing



Resolutions



```text

1280x720



1920x1080



2560x1440



3840x2160

```



---



# Phase Testing Strategy



Every roadmap phase requires:



```text

Unit Tests



Integration Tests



Regression Tests

```



before completion.



---

# Domain Testing Requirements

Every implemented domain must include appropriate tests.

Required domains:

```text
GUI
Electron IPC
Services
Repositories
RepositorySync
Remote Sources
Storage
Cache
Project Management
Internationalization
Import
Scene Management
Analysis
Classification
Recommendation
Optimization
Cost Estimation
Slicer Export
Notifications
Recovery
```

Each domain must define:

```text
Unit Tests
Integration Tests
Failure Tests
Validation Tests
Regression Tests
```

A domain must not be considered complete until its required tests pass.

---

# UNIT TESTS



Purpose:



Test individual components.



---



# GUI Unit Tests



Modules



```text

Buttons



Menus



Panels



Dialogs



Layout Components

```



---



# Validation



Verify:



```text

Component Renders



Events Trigger



Props Update



State Updates

```



---



# Renderer Unit Tests



Test:



```text

Camera Manager



Grid Renderer



Selection Renderer



Axis Renderer

```



---



# Import Module Unit Tests



Test:



```text

STL Parsing



3MF Parsing



File Validation



Import Errors

```



---



# Printer Database Unit Tests



Test:



```text

Printer Loading



Printer Validation



Printer Search



Printer Caching

```



---



# Material Database Unit Tests



Test:



```text

Material Loading



Material Validation



Material Search



Material Caching

```


---

# Filament Database Unit Tests

Test:

```text
Filament Loading

Filament Validation

Filament Search

Filament Caching
```

---

# Analysis Engine Unit Tests



Test:



```text

Bounding Box Calculation

Volume Calculation

Surface Calculation

Overhang Detection

Bridge Detection

Thin Wall Detection

Stability Scoring

Object Classification

Confidence Scoring

```

Phase 9 (ADR-034; DATA_SCHEMA.md, Analysis Rules): Object Classification and Confidence Scoring move to Phase 10. The analysis is tested on models built in the tests (no model file), each value with a tolerance:

```text
Cube 20 mm: dimensions 20 x 20 x 20, volume 8000 mm³, area 2400 mm²,
  8 vertices, 12 triangles, contact area 400 mm², center of gravity 0, 0, 0,
  height ratio 1, risk 0, no overhang, no bridge, minimum thickness 20 mm
  (the ray meets neither its own face nor a neighbouring face at its start)
Cube 20 mm rotated and scaled (200 % in X, then +90 degrees around Z):
  dimensions 20 x 40 x 20, volume 16000 mm³
Cube rotated 45 degrees around X: overhang angle 45, percentage 0 (only
  beyond 45 degrees counts); not detected
Tower 20 x 20 x 100 mm: height ratio 5, risk 80 (High)
Sphere: no contact area, risk 100 (Critical)
Stool on four legs: contact area = the four legs only, center of gravity
  inside the hull of the legs, low risk: at most 40 (correction of Noam, D4;
  seat 40 x 40 x 5 mm on four legs of 4 x 4 x 40 mm at its corners: height
  45 mm, hull 40 x 40 mm, height ratio 1.125, risk 3)
Object whose center of gravity is outside its contact hull: risk 100
Two pillars and a slab: 1 bridge, longest span = distance between the pillars
Cantilever (slab with one support): 0 bridges, overhang detected, angle 90
Plate 0.5 mm thick: thin walls detected, minimum thickness 0.5 mm
Mesh not closed (cube without one face): analysis computed, warning ANA_002
Empty mesh: ANA_001, no analysis
Repeatable: the same object analyzed twice gives the same analysis
AnalysisSchema: classification null accepted, a classification object
  accepted (WYPROJ 3.0.0), unknown field refused, values out of range refused
```



---



# Recommendation Engine Unit Tests



Test:



```text

Layer Height Selection

Wall Selection

Infill Selection

Support Generation Rules

Cooling Rules

Retraction Rules

Print Preset Selection

Confidence Calculation

Warning Generation

```

Phase 10 (ADR-035; OBJECT_CLASSIFICATION_SPEC.md 1.2.0, RECOMMENDATION_RULES.md 1.1.0, PRINT_PRESETS_SPEC.md 1.3.0). Models built in the tests (no model file); printers, materials and filaments of data/ (shipped profiles):

```text
Classification (lot 85):
  cube 20 mm: planar; no hole; unknown (confidence 0)
  tower 20 x 20 x 100 mm: tall
  sphere: curved, not hollow; figurine (65)
  small sphere (diameter 20 mm): small and curved; miniature (70)
  open vase (tall cylinder, open top, thin wall, with a bottom): vase (75)
  open box (low, open top): container (70)
  plate with holes: planar and holes; mechanical_part (65)
  closed box (hollow, with a lid): not open_top; not container
  L bracket (thin, hollow, base low and facing up; also mirrored and turned
    on the plate): not open_top; neither container nor vase (Noam,
    2026-11-05)
  open box with three walls only: not open_top; with its four walls:
    open_top
  open vase upside down: not open_top, not vase
  mesh not closed: holes not computed
  repeatable: the same mesh gives the same classification twice
  category chosen by the user: source user, confidence 100, kept after a
    new analysis (rotation, scale), detectedFeatures computed again
  ClassificationValidator called; AnalysisSchema accepts a classification
    without source (read as automatic)

Presets (lot 86):
  the 11 shipped presets are valid (PresetSchema, strict) and have the
    values of Preset Values; a field fanSpeed or a support type organic is
    refused; a file refused does not stop the other presets
  preset:getAll returns the 11 presets (unit test and end-to-end test)

Recommendation (lot 87):
  Ultimaker S5 (maxPrintSpeed and maxTravelSpeed null) + Fast Prototype:
    print speed at most 100 mm/s with VALUE_LIMITED, travel at most
    150 mm/s without warning of its own (test required by Noam; answer C,
    2026-11-05)
  travel lowered by a published maxTravelSpeed: no VALUE_LIMITED (answer A
    of Noam, 2026-11-06); a limit lowering the print speed by less than
    10 %: no VALUE_LIMITED
  printer with maxPrintSpeed published (as 500) + Balanced: print 150 mm/s,
    no VALUE_LIMITED
  printer with maxPrintSpeed 100 + Balanced: 100 mm/s and VALUE_LIMITED
  TPU: print speed at most 30 mm/s, retraction distance divided by two
  layer height: nozzle 0.2 mm gives at most 0.15 mm; always 0.08 to 0.28 mm
  temperatures: Bambu PLA Basic 210 / 40 °C; Prusament PLA nozzle 210
    (published); Polymaker PolyLite PLA bed 40 (middle 42.5); without a
    filament, the middle of the range of the material; capped by the
    printer (TEMPERATURE_UNSUPPORTED when the minimum is above it)
  fan: published by the filament, otherwise PLA 90, PETG 50, ABS 15, ASA 15,
    TPU 40
  retraction: direct drive 0.8 mm 35 mm/s, bowden 5 mm 40 mm/s, unknown
    (Bambu Lab) direct drive values with EXTRUDER_UNKNOWN
  supports: maxAngle 60 no support, 61 supports (type of the preset); bridge
    51 mm supports; Vase preset: no support, VASE_SUPPORTS_IGNORED
  adhesion: brim for risk 41, for ABS and ASA, for a tall object; never raft
  warnings: each code of Recommendation Warnings, one per code, most severe
    first; a critical warning does not stop the recommendation
  confidence: Official printer + material + filament, user category: 100;
    no filament -15; mesh not closed -20; printer and filament of the user
    -10 each; automatic unknown -20
  no printer or no material: REC_002, no recommendation
  RecommendationSchema: temperature required, filamentId null accepted,
    supports {enabled, type}

Interface (lot 88, end-to-end):
  recommendation shown after the import once a printer and a material are
    selected; outdated then generated again after a change of printer;
    object type chosen by the user; "Details" folded by default; Tools >
    Generate Recommendations
  done in lot 88 (tests/e2e/recommendation.spec.ts): before the printer and
    the material, "Select a printer and a material" and Generate disabled;
    a cube of 20 mm: Automatic (Unknown), Balanced, 65/100 (Moderate),
    CLASSIFICATION_UNCERTAIN; Print Preset section and status bar; Details
    folded, then layer height, supports, adhesion; Prototype chosen: Fast
    Prototype, 85/100 (High); Automatic again; Tools > Generate
    Recommendations and Generate; two objects: "Select a single object" and
    "—"

Values with a unit in Hebrew (lot 89):
  unit (NumberFormatter.test.ts): formatQuantity "200 mm/s", "15 %",
    "45°"; several values and a range; in Hebrew only, the value wrapped in
    a left-to-right isolate
  end to end (tests/e2e/units.spec.ts), in Hebrew: build volume, maximum
    print speed, nozzle range of the filament, volume, print speed and
    nozzle temperature of the recommendation, plate size: each value
    isolated, and its number drawn left of its unit (a range: minimum on
    the left)

Performance (lot 92):
  unit (ModelAnalyzer.test.ts): edge table compared with the pairs of
    vertices on random triangles (a vertex in many triangles: sorted
    group); a sphere: every edge shared by two triangles
  unit (Classification.test.ts): the same features with or without the
    edges and the BVH of the analysis; a volume above 35 % of the bounding
    box is never hollow
  comparison (not in the suite): every value of the analysis and every
    feature identical to lot 91 on 9 models, sphere of 998 000 triangles
    included
  manual (Noam): the sphere of 998 000 triangles analyzed in less than 5 s
    (done 2026-11-08: about 4 s)

Properties tabs (lot 93; lot 95, Q3 B):
  unit (SettingsStorage.test.ts): a settings.json of lot 93 with gui
    loads without error and keeps every setting, gui ignored and no
    longer written at the next write, other entries of the file kept; a
    damaged gui is ignored
  unit (PropertiesTab.test.ts): Printer at start; a tab chosen is opened,
    never saved (no IPC call)
  end to end (tests/e2e/tabs.spec.ts): first start: Project line, three
    tabs, Printer open; an import keeps the tab; arrow keys and Enter;
    Printer again after a restart; a settings.json of lot 93 (last tab
    Object): at two starts, Printer open, language, printer, material
    and filament kept, no gui in settings:get; Printer > Select Printer opens Printer
    and focuses the selector; a cube of 260 mm on the MK4S
    (OBJECT_TOO_LARGE): red dot on Settings with the Printer tab open,
    name "Settings, critical warning", dot kept in Settings, gone after
    Escape; scroll of the Printer tab kept; in Hebrew, Printer on the right
  the other end-to-end tests open the tab of the section they use
    (openTab, tests/e2e/fixtures.ts)
  manual (Noam): the same in French and Hebrew on the PC of Noam

Delete and Duplicate (lot 100; UNDO_REDO_SPEC.md 2.4.0):
  unit (ObjectEdit.test.ts): objects deleted with their analysis,
    recommendation, geometry and red triangles, one action DELETE, left
    out of the selection; undo puts them back at their place, selected,
    same geometry, analysis kept (analysisId, category chosen), red
    triangles and ANA_002 kept; redo deletes again; a move made before a
    deletion is undone after it; nothing during a gesture; a copy: new
    objectId, same file name, no analysis, own geometry, right of the
    original (size + 10 mm, lot 106), same Y and Z, selected, one action DUPLICATE;
    a group copied as a block; undo takes the copies out, redo puts them
    back with their analysis; the copy kept when the original is deleted;
    a new action clears the redo stack; ObjectDuplicator keeps the file
    name (rule 7)
  end to end (tests/e2e/edit.spec.ts): Delete key on one object, Ctrl+Z
    puts it back analyzed, Ctrl+Y deletes again; two objects: the
    confirmation (Delete focused), Escape deletes nothing, Edit > Delete
    then Enter, one Ctrl+Z puts both back; Edit > Duplicate and Delete
    disabled without selection; Edit > Duplicate: "cube (1)", "cube (2)",
    copy selected at X 25, analyzed; Ctrl+D; undo and redo; the
    confirmation in French
  manual (Noam): the same in French and Hebrew on the PC of Noam

Free move and Move arrows (lot 102; GUI_SPEC.md, Move Gizmo):
  unit (MoveGizmo.test.ts): tips 12 px after the edge of the box seen from
    above, 18 px long; from oblique cameras at every zoom, the tips never
    inside the outline of the box, 18 px long; the arrow along the camera
    hidden; the arrows of a group from its center; the tip grabbed with
    6 px around it, never the line nor the object; position along the
    axis under the pointer
  end to end (tests/e2e/move.spec.ts): a drag on the line of the arrow X,
    over the cube, moves it in X and Y (move cursor); a drag of the tip X
    moves along X only, Ctrl+Z puts it back (hand over the tip); arrows
    only in the Move mode, move cursor in the Rotate mode, normal cursor
    in the empty space
  manual (Noam): a cube of 10 mm seen from far: the tips stay easy to
    grab and the cube can be taken anywhere; a large object; a group; the
    views Top and Front (arrow Y hidden)

Rotate rings and Scale handles (lot 103; GUI_SPEC.md, Rotate Gizmo,
Scale Gizmo):
  unit (RotateGizmo.test.ts): radius of the rings = farthest corner of the
    box + 12 px, at least 60 px on the screen; three closed rings, every
    point outside the box; the line grabbed with its margin, not the
    inside of the ring; angle of the pointer around the axis, ray
    parallel to the plane; steps of 15 degrees with Shift
  unit (ScaleGizmo.test.ts): sides right, front, top on an object not
    turned and after half a turn around X or Y; the handle Z above the
    center of the object, X on the right (+X), Y in front (-Y), not
    turned, after X = 180, Y = 180, Z = 90 and Z = 180; the handle Y
    (green) on top after X = 90; handles beside the box, 12 px at every
    zoom; handle along the camera hidden; grab of the handle only, never
    the center; factor of a drag
  end to end (tests/e2e/rotate-scale.spec.ts): a cube of 80 mm: where the
    ring X passes over it, a drag moves it (move cursor), a drag of the
    ring Z outside it turns it around Z only, one action; rings only in
    the Rotate mode, handles only in the Scale mode; Scale: Z on top, X
    on the right, Y in front, not turned and after X = 180; the cube
    grabbed outside the handles, the handle Z with the lock open changes
    Scale Z only, Ctrl+Z; after X = 90, the green handle on top changes
    Scale Y only
  manual (Noam): a cube of 20 mm in the Rotate mode, taken anywhere
    outside the lines; turned X = 180, the blue handle on top; turned
    X = 90, the green handle on top changes Scale Y; in the Scale mode,
    the cube taken anywhere outside the handles

Plate Check, Arrange and place of a copy (lot 101; GUI_SPEC.md, Plate
Check, Edit Menu; UNDO_REDO_SPEC.md 2.5.0):
  unit (PlateLayout.test.ts): inside against an edge; outside in X, in Y,
    higher than the build height; Arrange: rows without contact, 10 mm
    apart (lot 106), deepest first, block centered, new row toward the back,
    objects too wide or too high and the rest of a full plate in a row to
    the right of the plate, block centered on the origin without a
    printer; free place of a copy: to the right when free, the nearest
    one against the right edge, past a neighbour, none on a full plate
  unit (Arrange.test.ts): Plate Check after a move and a change of
    printer, none without a printer, too high, message only at the end of
    a gesture; Arrange: all the objects, X and Y only, selection kept,
    one action ARRANGE, undo and redo, nothing when nothing moves or
    during a gesture, without a printer; Duplicate inside the plate, to
    the right with the warning when no place is free, group as a block
  unit (ObjectRenderer.test.ts): orange bright when selected, darker
    otherwise, usual colors once inside
  end to end (tests/e2e/plate.spec.ts): no warning without a printer;
    cube out of the plate: orange, message, icon of the Object Panel;
    inside against the right edge; key A and button Arrange, Ctrl+Z;
    Ctrl+D against the right edge puts the copy inside the plate; message
    for two objects
  end to end (tests/e2e/plate.spec.ts, lot 104): window of 1280 pixels,
    in French then in Hebrew: the warning outside the plate and the
    message of a new import do not touch the buttons Move, Rotate, Scale
    and Overhangs
  manual (Noam): the color while dragging toward the edge, the message at
    the release; Arrange on his models; Ctrl+D on an object against the
    right edge of the plate: the copy stays inside the plate (request of
    Noam, 2026-11-16)
  manual (Noam, lot 104): window of 1280 pixels, in French and in Hebrew,
    an object out of the plate: the message does not touch the button
    Overhangs; same with a side panel widened

Context menu (lot 105; GUI_SPEC.md, Object Context Menu, Keyboard
Shortcuts):
  unit (ObjectInteraction.test.ts): right click on an object not
    selected: selected alone, its menu; on a selected object: selection
    kept; in the empty space: menu of the scene, selection kept; released
    under 5 pixels: a click; from 5 pixels: rotation, no menu; a drag that
    comes back to its start: no menu; the left button unchanged
  unit (GroupTransform.test.ts): Reset Rotation And Scale of a group, one
    action, one undo
  end to end (tests/e2e/context-menu.spec.ts): menu of an object (order
    of the items), Duplicate; right drag that starts on the object turns
    the view, no menu; menu of the scene, Escape keeps the selection,
    Select All; Properties opens the Object tab; Reset Rotation And Scale
    and one Ctrl+Z; Object Panel: Shift+F10 under the row, focus back on
    Escape, right click and Delete; Shift+F10 in the viewport at the
    center of the selection, under it in a high window, above it in the
    lowest window (after the opening animation); Hebrew: the menu to the left of the pointer
  manual (Noam): each item of both menus on his models, with one and
    several objects; Menu key; a right click then a drag: always a
    rotation of the view without menu, also when the drag starts on an
    object (request of Noam, 2026-11-17)

Rename, Hide, Lock (lot 106; GUI_SPEC.md, Object Panel, Object Context
Menu, Keyboard Shortcuts; UNDO_REDO_SPEC.md 2.6.0):
  unit (ObjectState.test.ts): name given or file name, "(1)", "(2)" for
    every name shown twice, extension kept for a name given; empty name
    or the file name: null; 100 characters at most; Rename with one
    object only; the copy keeps the name, is not locked and is shown;
    hidden: out of the selection, out of Ctrl+A, selectable again, no
    warning of the Plate Check, not moved nor counted by Arrange; H:
    Hide or Show for the selection; locked: no transform for the object
    nor for a group with it, no gesture, Delete allowed; Arrange around
    a locked object (10 mm away, inside the plate, no contact); without
    obstacle, the same layout as lot 101; RENAME, VISIBILITY, LOCK: one
    action each, undo and redo, selection after undo; nothing recorded
    without a change; Show All one action; Lock or Unlock for the
    selection; nothing during a gesture
  unit (OptimizationService.test.ts): a locked object is not searched,
    line "locked"; an object locked during its search is not turned;
    case of Noam (decision 113): a tower laid down onto a locked cube,
    3 objects: the tower moved to a free place, 10 mm from all, the
    others not moved, line "moved", one undo gives back orientation and
    place; a hidden object is not counted
  unit (PlateLayout.test.ts, separateLayout, decision 113): gap 10 mm;
    an object with room does not move; an object on another, or too
    near, goes to the nearest free place, the other stays; two objects
    turned onto each other: one moves; no free place: right of the
    plate; without a printer
  unit (decision 114 of Noam, Q27 to Q33 A): a hidden object stays
    selected, H as many times as wanted (ObjectState.test.ts); a hidden
    object, or a group with one, does not move; undo and redo select
    the objects of the action, hidden ones too; Optimize does not search
    a hidden object selected, line "hidden" (OptimizationService.test.ts);
    import at a free place (SceneIntegration.test.ts): center when free,
    4 cubes 10 mm apart inside the plate, objects already there never
    move, a 3MF keeps its layout, hidden objects not counted, no free
    place: right of the plate, without a printer
  end to end (decision 114): object-state.spec.ts, a hidden object stays
    selected and H hides and shows it four times; a click in the empty
    part of the Object Panel selects nothing, Ctrl+click keeps the
    selection; import.spec.ts, 4 cubes imported together on the empty
    plate, 10 mm apart at least
  end to end (tests/e2e/optimization.spec.ts, decision 113): the tower
    laid down onto a locked cube moves, the message says "Moved to a
    free place", the cube keeps its place
  end to end (tests/e2e/object-state.spec.ts): rename by double-click
    and Enter (selection kept), F2 and Escape, Ctrl+Z, Rename of the
    context menu and an empty name; two objects named the same: "(1)",
    "(2)"; eye, H on the gray row selected shows it again (decision
    113), Ctrl+A without the hidden object, H, then Alt+H in
    English, French and Hebrew: all shown, no menu open; padlock: no
    handles, fields read only, a drag moves nothing, unlocked: it moves
  end to end (tests/e2e/context-menu.spec.ts): the new items in their
    order (Rename, Hide, Lock; Show All)
  manual (Noam): Alt+H in the three languages opens no menu (Help); a
    hidden object then Arrange: it does not move and is not counted; a
    locked object then Arrange: the others are arranged around it,
    without touching it (requests of Noam, 2026-11-18)

Mesh defects (lot 91):
  unit (ModelAnalyzer.test.ts): two cubes touching along an edge: closed,
    not manifold, volume exact; an edge with three triangles: open; a cube:
    closed and manifold
  unit (Classification.test.ts): four cubes touching along edges: holes not
    computed, classificationVersion 1.2.2
  end to end (analysis.spec.ts): two cubes touching along an edge: ANA_005
    in the Analysis section, volume 2 cm³, no message over the viewport

Closure of Phase 10 (lot 90):
  unit (Classification.test.ts): on 8 models (sphere, sphere turned, open
    vase, open box, closed box, plate with holes, L bracket, cube turned 45
    degrees), the two bounds frame the exact convex hull volume and
    isHollow gives the same answer as the exact ratio; a ratio close to the
    limit is decided by the exact hull; a flat mesh has no bounds and is
    never hollow
  manual (models of Noam): category and features of each model, duration
    of "Analyzing…" for the largest model (PERFORMANCE_SPEC.md: 1M
    triangles in less than 5 s)

Recommendation service (lot 88, unit, RecommendationService.test.ts):
  generated by itself once the analysis is up to date and a printer and a
    material are selected, the filament optional; started after the change
    is over (mesh not closed read: -20); only the objects analyzed and
    classified; generated again after a new analysis (rule 9), not while it
    is outdated; rule 11: a change of the filament generates again all the
    recommendations, without a printer or a material they stay outdated;
    printer and filament of the user; object type chosen (confidence 100,
    Fast Prototype for Prototype) and Automatic again; REC_002 and REC_001
    kept, not tried again before a change or Generate; error of a removed
    object forgotten; Generate on the given objects only; presets read
    through preset:getAll, a refused response keeps the store
```



---



# Cost Engine Unit Tests



Test:

```text

Time Estimation

Material Estimation

Weight Estimation

Cost Calculation

```

Phase 12 (lot 108, ADR-037; DATA_SCHEMA.md 3.15.0, Cost Estimation Rules):

```text
Cost engine (unit, tests/unit/cost_engine/CostEngine.test.ts):
  volumes of a cube of 20 mm computed by hand (walls, top, bottom,
    infill); a small object is full (shell at most its volume); length
    and weight of the filament, none without a filament, no weight
    without a density; filament cost rounded to the currency (0 decimals
    for the yen), null without a price
  layers: 20 mm in layers of 0.2 mm give 100; time of the lines at their
    speeds x the speed factor (1.88 since lot 151; 1.5 before); minimum
    layer time for each layer
  electricity: power x time x price, null without power or price
  one object: time, filament, costs, total; the known cost alone in the
    total, null when both are missing; time without a filament; supports,
    brim and raft named, never a skirt; sum of several objects (times and
    values added, highest layer count); same result for the same object
  areas of the faces (analysis): faces up, down and side of a cube; same
    areas with the corners in the other order; a face at 30 degrees from
    the horizontal counted with the top

Estimation service (unit, tests/unit/services/CostEstimation.test.ts):
  estimated as soon as the recommendation is up to date; price given for
    a shipped filament and power of the printer used; price of a filament
    of the user from the filament; time without a filament; nothing while
    the recommendation is outdated; nothing for an object without volume;
    the plate counts the visible objects only
  values typed in the Costs section: a price, a power, an empty field, a
    comma; a negative price, a power of 0 and words refused; the currency
    kept outside Electron, prices not converted

Settings (unit, tests/unit/storage/SettingsStorage.test.ts): the block
  cost by default (currency of the language) for a settings.json without
  it; kept, each invalid value left out alone

End to end (tests/e2e/estimation.spec.ts): a cube estimated by itself in
  the Estimation section (time, layers, filament, "—" for the costs), then
  the costs given in the Costs section (electricity price, power, price
  per kg) counted in the total and in Plate of the status bar; a value
  refused shows its error; amounts in the format of French, English and
  Hebrew

Manual (Noam, lot 108): the estimation against a slicer with the same
  settings (Q4 C, lot 109: one try, no target in numbers; accuracy of the
  time not measured, KI-032, Phase 14)

Measure against Cura (lot 151, KI-032; ADR-046 subject 3, decision 158):
  unit (tests/unit/cost_engine/CuraMeasure.test.ts): the 3 models of
    tests/fixtures/ki032/ (cube of 20 mm, full cylinder of 40 x 40 mm,
    tube of 80 mm, walls of 5 mm, 100 mm high), with the settings written
    for Cura by the export (BIQU B1, nozzle 0.4, PLA 1.24, Balanced),
    against the numbers of Cura 5.13.0 (cura-5.13.0.json, sliced by
    Noam: 24 min 4 g, 76 min 18 g, 349 min 83 g): mean gap at most 20 %
    on the time and on the weight; the gaps of lot 151 (time -23 %,
    -4 %, +18 %; weight +7 %, 0 %, +1 %)
  no manual check at the closure (Q7 A): the numbers of Noam are the
    measure

Values with a unit in Hebrew (lot 109):
  unit (NumberFormatter.test.ts): formatMoney in Hebrew, number then
    symbol ("1.01 €", "25.00 ₪", "1,234 ¥"), isolated left to right
  end to end (tests/e2e/hebrew-units.spec.ts): in Hebrew, the three tabs
    and their sections (Analysis of an object with overhangs and thin
    walls, Recommendations with Details, Estimation of one and of three
    objects), the error of a power refused, the status bar, the size of
    the plate, the messages over the viewport, the menus, the Printer
    Manager and the Filament Manager: every number followed by a unit is
    measured, drawn at the left of its unit; a currency or a unit written
    before its number is refused
```

Project Persistence, Phase 13 (lot 111, ADR-038; DATA_SCHEMA.md 3.16.0, Project File; decision 119 of Noam, Q1 to Q22 A):

```text
Project file (unit, tests/unit/project/ProjectFile.test.ts):
  meshData: the same numbers back; a text of another length, not base64,
    a value not finite, a count that is not 9 numbers per triangle
    refused
  save then open: each object value by value, its triangles, analysis,
    recommendation and profiles; projectId and createdAt kept at each
    save, updatedAt changed; application in metadata, never author;
    no temporary file left; only the results of the objects of the scene
  errors: PROJ_001 file missing; PROJ_002 not a .wyproj, not JSON, an
    unknown field, a damaged triangle, a reference to an object missing,
    a content not valid; PROJ_003 newer or older format, with the
    versions; PROJ_004 a writing that fails leaves the file as it was;
    PROJ_005 a file larger than the limit is not read
  a large object (500 000 triangles) saved and opened; the name of the
    project is the name of its file; the same text at each export

Recovery (unit, tests/unit/recovery/Recovery.test.ts): nothing without a
  copy; the copy written, offered with its name and time, its project
  given, then removed; a project never saved (no name, no path); removed
  at once at a normal close; a damaged copy, a copy without description
  or with a description not valid set aside in quarantine, never offered

Recent projects (unit, tests/unit/storage/RecentProjects.test.ts): the
  10 last, the most recent first; a project opened again moves to the
  top; remove, clear; paths compared without case on Windows; the other
  settings kept; only the valid paths of a damaged list read

Project channels (unit, tests/unit/electron/ProjectIPC.test.ts): the 10
  channels; Save As adds .wyproj, Save writes through the token; a
  dialog cancelled writes nothing; a token not known and a path sent by
  the window refused; a project read without meshData, triangles as
  numbers, a new token; a .wyproj dropped opened, another file or a
  relative path refused; a recent project not found gives PROJ_001 and
  leaves the list; the copy offered, restored with the file of the
  project, removed at a save; an invalid payload refused without
  throwing; a file name without the characters Windows refuses

Project service (unit, tests/unit/services/ProjectService.test.ts):
  profiles: the same, the one of the list when it changed (recommendations
    outdated, message), the copy in This project when it is missing
    (message), compared whatever the order of their fields
  the scene replaced, collected again to the same content
  modified: a project recovered is modified, an empty project never saved
    is not, Undo back to the place saved removes the mark, a change
    outside the history stays until the save
  questions: New asks first, Cancel changes nothing, Don't Save empties
    the scene and keeps the printer, removes the copy; Save then does
    what waited; Save on a project never saved opens Save As, cancelled
    nothing else happens; a save that fails keeps the scene (PROJ_004);
    PROJ_003 older or newer has its own message
  drop: a project alone opened; with other files refused, the others
    imported

3MF names (unit, tests/unit/scene/ThreeMFNames.test.ts; KI-020): the
  attribute name of each object read, null without it; given to the
  object imported, trimmed, 100 characters at most; XML entities decoded,
  control characters removed

Analysis (unit, tests/unit/services/AnalysisService.test.ts): after an
  opening, only the overhang triangles and the areas of the faces are
  computed; the analysis saved is not changed

End to end (tests/e2e/project.spec.ts): Save As, New, Open: the object
  back with its name and position, title "• name — SlicyWeb" while
  modified, status bar, recent projects with the full path on hover;
  "Save the changes?": Save has the focus, Cancel and Escape keep the
  scene, Don't Save empties it; the close button of the window asks; a
  damaged file (PROJ_002) changes nothing; automatic save every 5 s
  (settings of the test), process killed, Recover at the next start,
  the copy removed after Exit and Don't Save, nothing offered at the
  next start; Hebrew: texts, buttons mirrored

Manual (Noam, lot 111, LOT111.md): forced close with the Task Manager
  of Windows and recovery; the recovery folder emptied at a normal
  close; a large model saved and opened on the PC of Noam
```

Preferences Window (lot 114, ADR-039; DATA_SCHEMA.md 3.17.0, User Preferences Schema: layout; decision 123 of Noam, Q1 to Q12 A):

```text
Settings file (unit, tests/unit/storage/SettingsStorage.test.ts): a
  settings.json without layout gives 10 mm; a space chosen (2.5, 0) kept;
  an invalid space (-1, 50.5, a text, null) gives 10 mm, the other
  settings kept; a space above 50 mm refused at the write

Preferences service (unit, tests/unit/services/Preferences.test.ts):
  space typed: 0 to 50 mm, decimals, comma, never empty; interval typed:
  whole minutes 1 to 60, given in seconds; settings:update accepts layout
  and refuses an unknown field or a space out of range; the settings
  read; each change saved as a whole block, the other fields of printer
  and material kept; the automatic save started again; a refused save
  reads the settings again; outside Electron, kept in memory

Space between objects (unit, tests/unit/services/Arrange.test.ts,
  tests/unit/scene/SceneIntegration.test.ts,
  tests/unit/services/OptimizationService.test.ts): Arrange at 4 mm and
  0 mm; Duplicate at 25.5 mm, with and without a printer; the objects
  placed do not move when the space changes; the import at 30 mm; the
  object turned by Optimize 20 mm from the locked one

End to end (tests/e2e/preferences.spec.ts): Edit > Preferences shows
  Ctrl+, and opens the window; four pages in order; Ctrl+, opens it on
  the last page seen; Escape and Close close it; no Costs section in the
  Printer tab; Hebrew: pages on the right; space refused (60, -1, empty,
  letters) with its error, Escape gives 10 back without closing; 25,5
  kept and shown 25.5; Ctrl+D puts the copy 25.5 mm from the cube; kept
  after a restart; last printer and last material at start, automatic
  save and its interval (0, 61, 1.5 refused; 2 kept as 120 s; greyed
  when off); the language of the General page; the last printer not
  chosen again at the next start. tests/e2e/estimation.spec.ts and
  tests/e2e/hebrew-units.spec.ts use the Costs page;
  tests/e2e/printer.spec.ts the check of the profiles in the General
  page.

Manual (Noam, lot 114, LOT114.md): look of the window in French and in
  Hebrew; the automatic save at the interval chosen, under Windows
```

Slicer Export, Phase 14 (lot 117, ADR-040; SLICER_EXPORT_SPEC.md 2.1.0; DATA_SCHEMA.md 3.19.0, Slicer Mapping Schema; decisions 126 and 128 of Noam):

```text
Mapping and plate rules (unit, tests/unit/slicer_export/SlicerExport.test.ts):
  the mapping file is valid, names only printers of data/printers/,
  refuses an unknown field and a name with a quote; numbers (4 decimals,
  no -0), percentages, XML text escaped; file and profile names; the
  settings of each object by their slicer names; the bed temperature of
  every plate type (textured_cool in OrcaSlicer only); supports
  tree(auto) / normal(auto), brim outer_only; EXP_007 (print speed,
  raft), EXP_008 (pattern without name), EXP_009 (extruder unknown, no
  retraction), EXP_016 (printer without profile: objects only; ABS on
  the A1 mini in Bambu Studio: no filament profile); EXP_015 (skirt for
  the whole plate, vase mode only when every object is a vase, common
  values of the first object)

Validation Rules (same file): a cube in the middle accepted; EXP_001
  (Cura in lot 117, PrusaSlicer in lot 118, an unknown slicer from lot
  119); EXP_003 (no recommendation, another material,
  outdated); EXP_004 (infill speed above the printer, layer height above
  the nozzle, with the limit); EXP_013 (a cube of 20 mm at x = 105 on the
  220 mm plate of the K1 is out, at x = 99 it is in); EXP_014 (two
  cubes overlapping, not two cubes side by side); boxes seen from above

Files (same file): the 3MF read back with fflate: its 4 parts,
  Application OrcaSlicer-2.5.2 or BambuStudio-02.00.00.00, the name
  escaped, 8 shared vertices and 12 triangles per cube, the place on the
  plate (a cube at x = -20 mm is at 97.5 mm on the 235 mm plate of the
  BIQU B1, at 90 mm on the 220 mm plate of the K1), the settings of each object
  in model_settings.config; the two profiles (inherits, version, name,
  filament_settings_id, print_settings_id); only the 3MF for a printer
  without profile; the manager: a check writes nothing, the 3 files and
  the report, a file replaced without temporary file left, nothing
  written when a rule fails, EXP_006 (missing folder), EXP_005 (damaged
  or invalid mapping file)

Channels (unit, tests/unit/electron/ExportIPC.test.ts): the name of the
  file cleaned; a check without dialog; an export to the file chosen
  (.3mf added), the folder of the project proposed, then the folder of
  the last export, Documents without project; "Show in folder" by export
  id only; a dialog cancelled writes nothing; a plate that fails opens
  no dialog; EXP_006; a payload with a path, bad triangles or an unknown
  export id refused without throwing

Project and settings (unit, tests/unit/project/ProjectFile.test.ts,
  tests/unit/storage/SettingsStorage.test.ts): targetSlicer saved and
  opened; a project of lot 116 or before (without targetSlicer and
  vaseMode) opens with null and the vase mode of its preset; an unknown
  slicer refused (PROJ_002); export.lastSlicer kept, unknown one gives
  null

End to end (tests/e2e/export.spec.ts): Ctrl+E opens the window on
  OrcaSlicer, the printer profile of the K1 named, one object, EXP_007;
  Export… writes the 3 files in the folder answered by the Save dialog
  (replaced by a test function), the 3MF read back, the process profile
  inherits the K1 profile; the report lists the files and 4 steps; Show
  in folder shows the 3MF; Back to the settings, Bambu Studio names its
  K1 profile; File > Export To Slicer… opens again on Bambu Studio; an
  object out of the plate blocks (EXP_013) with Export… disabled; the
  menu item and the button disabled without objects

Manual (replaced by the closure checks of lot 120, decision 133; lot 117, LOT117.md; at most 3, only what the tests cannot
  check): the files opened in OrcaSlicer 2.5.2 (profiles imported, Open
  Project, values of two objects, their place); a short test in Bambu
  Studio; the Save dialog of Windows (replace, Show in folder)
```

Cura, Phase 14 (lot 118; SLICER_EXPORT_SPEC.md 2.2.0, Cura Family; DATA_SCHEMA.md 3.20.0, Cura Mapping File; decisions 129 and 130):

```text
Mapping, plate rules and files (unit,
  tests/unit/slicer_export/CuraExport.test.ts): the Cura mapping file is
  valid (Cura 5.13, setting_version 27), names only printers of
  data/printers/, refuses an unknown field and a definition with a
  capital; the settings of each object by their names in Cura
  (infill_sparse_density a number, support_enable True / False,
  speed_print exported, no layer_height for one object, no EXP_007 for
  the print speed); the settings of the plate in the profile
  (temperatures of the first layer too, fan min and max, retraction,
  travel, magic_spiralize); EXP_015: the smallest layer height, the
  strongest adhesion (brim before skirt before none), tree supports
  before standard, vase mode only when every object is a vase; the skirt
  with one line, standard supports as normal; EXP_007 (raft, no
  adhesion_type), EXP_008, EXP_009 (BIQU B1: no retraction), EXP_016
  (K1: objects only, no profile, placed on the plate of SlicyWeb);
  EXP_004 for a print speed above the printer, for Cura only; the 3MF
  read back: xmlns:cura, the settings cura:* of each object before its
  mesh, the place on the plate of SlicyWeb (a cube at x = -20 mm is at
  90 mm for the 220 mm plate of the Ender-3 V2); no size of Cura in the
  mapping file, plateShifted yes for 8 printers, EXP_017 for the
  Ender-3 V2 and not for the BIQU B1; the profile read back (one container
  "creality_base_slicyweb": [general], [metadata] quality_changes,
  standard, 27, [values] = the settings of the plate); the manager: the
  check names the printer of Cura, the 2 files written, the report,
  EXP_005 for a damaged Cura mapping file

End to end (tests/e2e/export.spec.ts): a cube on the Ender-3 V2, Cura
  chosen in the window: the printer of Cura named, the line on the
  files, no EXP_007; Export… writes Vase.3mf and
  "Vase - SlicyWeb.curaprofile"; the report lists the 2 files and 4
  steps; the 3MF has the namespace of Cura, the settings of the object
  and the place 110 mm on the plate of SlicyWeb; the profile names
  creality_base and holds the
  layer height

Manual (replaced by the closure checks of lot 120, decision 133; lot 118, LOT118.md): the profile imported in Cura 5.13.0
  with the BIQU B1; the 3MF opened: place and settings of each object
```

PrusaSlicer, Phase 14 (lot 119; SLICER_EXPORT_SPEC.md 2.3.0, Prusa Family; DATA_SCHEMA.md 3.21.0, Prusa Mapping File; decision 131):

```text
Mapping, plate rules and file (unit,
  tests/unit/slicer_export/PrusaExport.test.ts): the Prusa mapping file
  is valid (PrusaSlicer 2.9, Version3mf 1), refuses an unknown field and
  another family; the settings of each object by their names in
  PrusaSlicer (layer_height, perimeters, fill_density a percentage,
  fill_pattern, speeds); support_material 1 / 0, support_material_style
  organic or grid only with supports, brim_type outer_only or no_brim;
  no profile and no profile name (no EXP_016), EXP_007 for the print
  speed and for the settings by hand; the 9 values to set by hand of
  the first object; EXP_015: skirt on when one object has it, vase mode
  off unless every object is a vase, common values of the first object;
  EXP_007 (raft), EXP_008, EXP_009 (BIQU B1: no retraction in the list);
  the 3MF read back: 4 parts and no Slic3r_PE.config, xmlns:slic3rpe,
  slic3rpe:Version3mf 1, the name escaped, the settings of each object
  in Slic3r_PE_model.config, one volume of 12 triangles per cube, the
  place on the plate of SlicyWeb (90 mm for a cube at x = -20 mm on the
  Ender-3 V2); the manager: the check without printer name, the one
  file written, the report with the values by hand, EXP_005 for a
  damaged Prusa mapping file

End to end (tests/e2e/export.spec.ts): a cube on the Ender-3 V2,
  PrusaSlicer chosen in the window: the line on the files, the warning
  on the settings by hand, no EXP_016; Export… writes Vase.3mf only; the
  report lists 1 file, 3 steps and the 9 values by hand (vase mode No);
  the 3MF has no Slic3r_PE.config, Version3mf 1, the place 110 mm, the
  perimeters of the object and its volume

Manual (replaced by the closure checks of lot 120, decision 133; lot
  119, LOT119.md): the 3MF imported in PrusaSlicer: the objects centered
  on its plate, the settings of each object; the values of the report
  typed in PrusaSlicer
```

Closure of Phase 14 (lot 120, LOT120.md; decision 133: no manual check during a phase, at most 5 at the closure, what the end-to-end tests cannot check). One plate of three models, BIQU B1, PLA:

```text
1. Cura: the profile "<name> - SlicyWeb.curaprofile" imported (and Show
   in folder opens the Explorer on the 3MF)
2. Cura: the 3MF opened, the objects at their place, Per Model Settings
   of one object
3. Cura: sliced; duration and weight against the estimation of SlicyWeb
   for the three objects (KI-032)
4. OrcaSlicer: the two profiles imported, the 3MF opened as a project,
   the settings under each object
5. PrusaSlicer (optional): the 3MF imported, the objects centered, the
   settings under each object, the profiles of the user kept
```

Results (Noam, 2026-12-01, decision 134): check 1 passed; checks 2 to 5 not done (KI-032 stays open). Remark: the name proposed kept the extension of the file of the object ("tour-20x20x100.stl - SlicyWeb"): fixed in lot 121, checked by tests/unit/electron/ExportIPC.test.ts (the extensions .stl and .3mf removed) and tests/e2e/export.spec.ts (the Save dialog proposes "cube.3mf" for an object imported from cube.stl).

Print Settings Tests, Phase 15 (lot 123; ADR-041; DATA_SCHEMA.md 3.22.0, Print Settings Rules; RECOMMENDATION_RULES.md 1.3.0, Values Of The User; decision 135):

```text
Unit (tests/unit/recommendation_engine/PrintSettings.test.ts):
  Automatic gives the preset of the type; a preset chosen is used,
  without CLASSIFICATION_UNCERTAIN; a preset not loaded gives
  EXPECTED_PRESET_UNAVAILABLE; Vase on an object that is not a vase:
  VASE_MODE_MANUAL (medium)
  a value changed: preset Custom with the settings of its base, the
  value used, the confidence unchanged; layer and speeds lowered to the
  limits of the printer, 30 mm/s for TPU; a nozzle temperature outside
  the range of the filament kept with NOZZLE_OUT_OF_RANGE (medium); a bed
  above the printer lowered; supports disabled keep OVERHANG_HIGH
  simple bounds, values written and removed, another material,
  PrintSettingsSchema strict
Unit (tests/unit/services/PrintSettings.test.ts): preset for two objects
  in one action; values, ↺, Back to the recommendation; undo and redo
  PRINT_SETTINGS; another material removes the temperatures, the fan and
  the retraction with a message; Duplicate keeps the settings
Unit (tests/unit/project/ProjectFile.test.ts): printSettings saved and
  opened; a project of lot 122 opened with Automatic; custom or a value
  out of its bounds refused (PROJ_002)
End-to-end (tests/e2e/print-settings.spec.ts, context-menu.spec.ts,
  recommendation.spec.ts, units.spec.ts, hebrew-units.spec.ts): the list
  of presets, a value changed and its warning, a text refused, undo; the
  Preset submenu for two objects; the Time And Material Window; in
  Hebrew, each number at the left of its unit, the field at the left of
  its unit
```

Closure checks of the subject (lot 124, 2.5.1; at most 5, decision 133; proposed in Q2 A of lot 122), on the PC of Noam, printer BIQU B1, PLA, Cura 5.13 (LOT124.md):

```text
1. Two objects: one with the preset Draft chosen, one with walls and
   infill changed (Custom); exported to Cura: the per model settings of
   each object hold its walls and its infill
2. The project saved, closed and opened again: the preset chosen and the
   values changed are kept
3. One model of Noam, Automatic: duration and weight of SlicyWeb and of
   Cura (KI-032, before the optimization)
4. Optimize Time And Material on the same model: proposals shown, the
   first applied, its message; Ctrl+Z gives the settings back, Ctrl+Y
   applies them again
5. The same model exported again to Cura after the optimization: duration
   and weight; the gains of Cura against the gains shown by SlicyWeb
   (KI-032)
```

Results: not done at lot 124; Noam does them at the closure of the Preset Library (lot 127), grouped with its checks, 5 at most in all (message of Noam of 2026-12-02).

Preset Library Tests, Phase 15 (lot 126, 2.6.0; ADR-042; DATA_SCHEMA.md 3.23.0, User Preset Schema; PRINT_PRESETS_SPEC.md 1.5.0; decision 138):

```text
Unit (tests/unit/preset_engine/UserPresets.test.ts): UserPresetManager
  adds a preset in its own file and reads it again, sorted by name,
  updates and removes it; ignores a damaged file (PRE_002); a name taken
  (PRE_001), a shipped id (PRE_003), an unknown id (PRE_004), the limit
  of 100 and a file not written (PRE_005); names of 1 to 50 characters;
  PresetIPC: preset:add, preset:update, preset:remove, a payload refused
Unit (tests/unit/services/PresetLibrary.test.ts): the values of the
  preset and of the object put together (the object wins); the material
  values skipped for another family, with a message; save links the
  object; apply is one action PRINT_SETTINGS, undo; update changes every
  object that uses it; the names Custom 1, Custom 2…; rename; delete
  keeps the settings of the objects; Duplicate keeps the link; a
  proposal of the optimization replaces the preset of the user; the
  copies of a project: same, changed, missing
Unit (tests/unit/project/ProjectFile.test.ts): a copy of each preset of
  the user used and no other; no field userPresets when none is used; a
  preset not valid or the same id twice refused (PROJ_002)
Unit (tests/unit/slicer_export/SlicerExport.test.ts): the report names
  the preset of the user of each object
End-to-end (tests/e2e/preset-library.spec.ts): save as preset, apply
  it, update it, find it again after a restart; Manage Presets: the
  values, rename, delete keeps the settings; hebrew-units.spec.ts: a preset saved with a Hebrew
  name, the window Manage Presets, each number at the left of its unit
```

Closure checks of subjects 1 and 2 (lot 127, 2.6.1; at most 5 in all, the checks of lot 124 included, message of Noam of 2026-12-02; decision 139), on the PC of Noam, printer BIQU B1, PLA, Cura 5.13 and OrcaSlicer (LOT127.md):

```text
1. Three objects: A with Draft, B with walls and infill changed and
   saved as a preset of the user, C with this preset chosen; the preset
   updated changes C too; exported to Cura: the per model settings of
   each object hold its walls and its infill (lot 124 check 1)
2. The application closed and started again: the preset is in "My
   presets"; the project saved, the preset deleted, the project opened
   again: the message of the copy, the group "This project", the values
   kept (computer without the preset; lot 124 check 2)
3. The same plate exported to OrcaSlicer: the profiles imported, the 3MF
   opened as a project, the settings under each object
4. One model of Noam, Automatic: duration and weight of SlicyWeb and of
   Cura (KI-032, before the optimization; lot 124 check 3)
5. Optimize Time And Material on the same model, the first proposal
   applied, then exported again to Cura: duration and weight; the gains
   of Cura against the gains shown by SlicyWeb (KI-032; lot 124 checks
   4 and 5)
```

Lot 128 (2.6.2; rule of Noam of 2026-12-02, at most 2 manual checks at the closure of a subject, decision 140): the 5 checks above are replaced by 2 (LOT128.md). Checks 2 and 3 are left out (the restart and the copy of the project are covered by tests/e2e/preset-library.spec.ts and tests/unit/services/PresetLibrary.test.ts; OrcaSlicer by the export tests).

```text
1. Check 1 above: a preset of the user saved, applied, updated, and
   the per model settings in Cura
2. Checks 4 and 5 above in one: one model of Noam, Cura before and after
   Optimize Time And Material; duration and weight of SlicyWeb and of
   Cura, the gains (KI-032)
```

Results (Noam, 2026-12-03, decision 141): both checks done in a short version (the preset Solide with 5 walls on 2 objects, then Cura; an optimization applied, then Cura); subjects 1 and 2 Completed. The numbers of duration were not given: KI-032 stays open. From lot 129, each closure check has at most 2 short steps, 2 checks at most (rule of Noam of 2026-12-03).


Profile File Tests, Phase 15 subject 3 (lot 131, 2.7.0; ADR-043; DATA_SCHEMA.md 3.24.0, Profile File Schema; IMPORT_EXPORT_SPEC.md 3.9.0, Profile Files; decision 142):

```text
Unit (tests/unit/storage/ProfileFile.test.ts): the file written (header,
  envelopes) is read again as written; a whole file refused: not JSON
  (PRF_001), another format or a newer major version (PRF_002), more
  than 300 profiles (PRF_003); a newer minor version read; a profile not
  valid, of SlicyWeb, twice in the file or of an unknown kind refused
  alone; status new, identical, different, of SlicyWeb; the limit of 100
  refuses the new profiles in excess; a new profile keeps its id, Keep
  both gives a new id and "(2)", a name taken "(2)" then "(3)", Replace
  keeps the id; a preset name of 50 characters stays at 50 with "(2)"
Unit (tests/unit/electron/ProfileFileIPC.test.ts): profile:export writes
  the profiles of the user chosen, never a profile of SlicyWeb,
  .wyprofiles added, no temporary file left; cancelled; nothing chosen;
  the name proposed; profile:read then profile:import on another
  computer (new, then identical), the token used once; Replace and Keep
  both; the limit reached between the reading and the import; a file
  not read, of another kind or too big (PRF_001 to PRF_003), no path in
  the error
Unit (tests/unit/electron/PrinterIPC.test.ts, MaterialIPC.test.ts): the
  101st printer and filament of the user refused (PRN_007, FIL_005 with
  "(LIMIT)")
End-to-end (tests/e2e/profile-files.spec.ts): File > Import Profiles…:
  two new, one refused (SlicyWeb), Import; Filament > Import Filament:
  the same file already here; a price changed: different, Replace;
  File > Export Profiles…: all checked, Uncheck all, Export…, the file
  written; hebrew-units.spec.ts: the windows Export Profiles and Import
  Profiles in Hebrew, each number at the left of its unit
```

Closure checks of subject 3 (lot 132, 2.7.1; at most 2 checks of 2 short steps each, rule of Noam of 2026-12-03, decisions 142 and 143), on the PC of Noam, with his own profiles (LOT132.md). What the end-to-end tests cannot check: the real Save and Open dialogs of Windows, and a file dropped from the Explorer of Windows (the path of a dropped file is given by Electron only).

```text
1. File > Export Profiles…, Export…, saved on the Desktop: the window
   says how many profiles were written; the file dropped from the
   Desktop on the view: every profile "Already here (same)"
2. The price of one of his filaments changed in Manage Filaments; File >
   Import Profiles…, the file of the Desktop: this filament "Already here
   (different)", Replace, Import: the old price is back
```

Results (Noam, 2026-12-03, decision 144): checks 1 and 2 passed; subject 3 Completed.


Plates Of A 3MF File Tests, Phase 15 subject 4 (lot 135, 2.8.0; ADR-044; IMPORT_EXPORT_SPEC.md 3.10.0, Plates Of Bambu Studio And OrcaSlicer; ERROR_CODES_SPEC.md 2.15.0, MF_005; decision 145). The 3MF files are built by the tests in the format of Bambu Studio and OrcaSlicer (tests/helpers/plates3mf.ts, Q17 A):

```text
Unit (tests/unit/importer/ThreeMFPlates.test.ts): two plates read (number,
  name, objects); an object on no plate goes with the first plate; one
  plate with objects, or no plates: no plates; a config not XML, an
  object unknown, a plate number twice or not a number, an object on two
  plates: no plates, MF_005, all the objects; each instance of an
  object found, the objects without triangles left out, an instance
  past the last build item: MF_005
End-to-end (tests/e2e/import-plates.spec.ts): the window "This file has
  2 plates" (plates, names, objects, all checked); Uncheck all disables
  Import; plate 2 alone: its object only; the same file, both plates:
  all the objects; Cancel: nothing from the file, the next file (STL)
  imported; plates not read: all the objects and the warning MF_005,
  closed by its button; hebrew-units.spec.ts: the window of the plates
  in Hebrew, each number at the left of its unit, then Cancel
```

Closure checks of subject 4 (lot 136, 2.8.1; at most 2 checks of 2 short steps each, decisions 145 and 146), on the PC of Noam, with a project of OrcaSlicer or Bambu Studio with 2 plates, or the test file "Essai 2 plateaux.3mf" given with the lot (plate 1 "Petits cubes": Cube A and Cube B; plate 2 "Grand cube": Cube C; LOT136.md). What the end-to-end tests cannot check: the real Open dialog of Windows, a file dropped from the Explorer of Windows, and a file written by the slicer itself.

```text
1. File > Import, the file: the window "This file has 2 plates"; plate 1
   unchecked, Import: only the objects of plate 2 on the build plate
2. The same file dropped from the Explorer on the view, Import (both
   plates checked): the objects of both plates added, on the build
   plate, none over another
```

Results (Noam, 2026-12-04, decision 147): checks 1 and 2 passed; subject 4 Completed.


Sunk Object Tests, Phase 15 subject 5 (lot 139, 2.9.0; ADR-045; DATA_SCHEMA.md 3.25.0, Transform Rules; SLICER_EXPORT_SPEC.md 2.4.0, Sunk Objects; ERROR_CODES_SPEC.md 2.16.0, EXP_018; decision 148, Q19 A):

```text
Unit: the cut (tests/unit/scene/MeshCut.test.ts): depth under the plate,
  a cube cut (area of the cut, volume, closed), a square tube with its
  hole, an open mesh not closed, the segments of the cut;
  TransformService.test.ts: Position Z, limits (on the plate, 0.1 mm
  above), kept by a move along X, reset by a rotation and a scale, one
  action of the history, a locked object, the limits at the opening of
  a project; ModelAnalyzer.test.ts: a cube sunk by 6 mm (height 14,
  volume 5600, contact 400, closed), a cut not closed (whole object,
  ANA_002); ObjectRenderer.test.ts: the clipping plane and the line of
  the cut; SinkExport.test.ts: the cut at the export (OrcaSlicer and
  Cura), only the part above the plate in the 3MF, the depth in the
  report, EXP_018 (nothing written)
End-to-end (tests/e2e/sink.spec.ts): Position Z typed (4: "Sunk by 6
  mm"), 50: on the plate, -100: 0.1 mm above, Undo, greyed out for two
  objects; the project saved and opened again; the export to
  OrcaSlicer: the line of the report and the 3MF read back (Z from 0 to
  14); hebrew-units.spec.ts: the line "Sunk by 6 mm" in Hebrew, the
  number at the left of its unit
```

Closure checks of subject 5 (lot 140, 2.9.1; at most 2 checks of 2 short steps each, with Cura and OrcaSlicer only, decision 148), on the PC of Noam, with a cube of 20 mm ("Cube 20 mm.stl", given with the lot; LOT140.md). What the end-to-end tests cannot check: the 3MF opened in the slicers.

```text
1. The cube imported, Position Z = 4: "Sunk by 6 mm", the bottom hidden,
   the yellow line; exported to Cura and opened in Cura: the cube is
   20 x 20 x 14 mm, on the plate
2. The same cube exported to OrcaSlicer: the report says "cut 6 mm from
   its bottom"; the 3MF opened in OrcaSlicer: the cube is 14 mm high, on
   the plate
```

Results (Noam, 2026-12-07, decision 150): check 1 passed. Check 2 failed outside the cut: OrcaSlicer 2.5.2 shows "The 3MF file was generated by BambuStudio, loading geometry data only." (KI-035, lot 142); the cube of the 3MF is 14 mm high. Subject 5 Completed.

Result of the check of lot 142 (2.9.3; Noam, 2026-12-07, decision 151): the 3MF exported to OrcaSlicer opens in OrcaSlicer 2.5.2 x64 without the message "generated by BambuStudio" (KI-035 resolved).

---

# Project Management Unit Tests

Test:

```text
Project Creation
Project Validation
Project Serialization
Project Deserialization
WYPROJ Import
WYPROJ Export
Project Version Validation
Invalid Project Rejection
```

---

# Storage Unit Tests

Test:
```text
Project Save
Project Load
Project Cache Save
Project Cache Load
Invalid Data Rejection
Corrupted Data Handling
Storage Error Handling
```

---

# Recovery Unit Tests

Test:

```text
Auto Save Creation
Auto Save Validation
Recovery File Validation
Corrupted Recovery Rejection
Safe State Restoration
```

---

# Internationalization Unit Tests

Test:

```text
Language Selection
Translation Loading
Translation Key Resolution
Missing Translation Handling
Invalid Translation File Rejection
Language Persistence
English Translation Loading
French Translation Loading
Hebrew Translation Loading
```

---

# Notification Unit Tests

Test:

```text
Notification Creation
Notification Severity
Warning Generation
Error Notification
Success Notification
Notification Validation
```

---

# INTEGRATION TESTS



Purpose:



Verify communication between modules.



---



# Import To Scene



Process



```text

Import File

↓

Create Object

↓

Add To Scene

↓

Update GUI

```

Must succeed.


---



# Scene To Analysis


Process


```text

Object Imported

↓

Analysis Triggered

↓

Analysis Stored

```

Must succeed.

Phase 9 (ADR-034 D7): the analysis is computed in a Web Worker, validated with AnalysisSchema and stored by objectId; a rotation or a scale makes it outdated, then it is computed again once the gesture is over; an object removed during its computation gets no analysis. End-to-end tests (Playwright, lot 80): import a model, then its analysis is shown in the Analysis section; rotate it, then the analysis is computed again.

---

# Analysis To Recommendation

Process

```text

Analysis Complete

↓

Recommendation Generated

↓

Warnings Generated

```

Must succeed.

---

# Printer To Recommendation

Process

```text

Printer Selected

↓

Settings Updated

↓

Recommendations Updated

```

Must succeed.

---

# Material To Recommendation

Process

```text

Material Changed

↓

Validation Triggered

↓

Recommendations Updated

```

Must succeed.

---

# Filament To Recommendation

Process

```text
Filament Selected

↓

Validation Triggered

↓

Recommendations Updated
```

Must succeed.

---

# Database To Cache


Verify:


```text

Data Loaded

↓

Cached

↓

Reloaded Successfully

```

---

# Electron IPC Integration Tests

Verify:

```text
Renderer Request Reaches IPC
IPC Request Is Validated
IPC Handler Is Registered
IPC Handler Calls Correct Service
Service Response Returns Through IPC
Invalid IPC Payload Is Rejected
IPC Errors Are Handled Safely
```

---

# Service To Repository Integration Tests

Verify:

```text
Service Calls Correct Repository
Repository Returns Validated Data
Invalid Repository Data Is Rejected
Repository Errors Reach The Service
Business Logic Does Not Move Into The Repository
```

---

# RepositorySync Integration Tests

Verify:

```text
Repository Requests Synchronization
RepositorySync Selects The Correct Remote Source
Remote Data Is Downloaded
Remote Data Is Validated
Validated Data Returns To The Repository
Synchronization Failure Is Reported
Cache Is Used When Available
Local Data Is Preferred Before Remote Data
```

---

# Remote Source Integration Tests

Verify:

```text
Remote Source Is Reachable
Remote Source Is Unavailable
Remote Source Times Out
Remote Response Is Invalid
Remote Response Is Incomplete
Remote Response Has An Unsupported Version
Remote Data Is Rejected Safely
```

Required flow:

```text
GUI
↓
IPC
↓
Services
↓
Repositories
├── Local Storage / Cache
└── RepositorySync
    ↓
    Remote Sources
```

Direct GUI access to RepositorySync or Remote Sources must fail validation.

---

# SYSTEM TESTS

Purpose:

Test complete workflows.

---

# Workflow 1

Import STL

---

Expected


```text

Import Successful

Visible On Plate

Selectable

Transformable

```



---


# Workflow 2

Import Multiple Files

---



Expected



```text

Objects Added

No Collision Error

Object List Updated

```


---


# Workflow 3


Select Printer


---


Expected


```text

Build Plate Updated

Printer Information Updated

```

---

# Workflow 4

Select Material

---

Expected

```text
Material Data Loaded

Recommendations Updated
```

---

# Workflow 5

Select Filament

---

Expected

```text
Filament Data Loaded

Recommendations Updated

Confidence Updated
```

---


---



# Workflow 6


Run Full Analysis


---


Expected


```text

Analysis Results Generated

No Crashes

Scores Produced

```


---


# Workflow 7


Generate Recommendations


---


Expected


```text

Printer Safe

Material Safe

Geometry Safe

```


---


# END TO END TESTS



Purpose:



Validate complete user behavior.



---



# E2E Scenario 1


New Project

↓

Import STL

↓

Select Printer

↓

Select Material

↓

Select Filament

↓

Generate Recommendation

↓

Save Project



Must succeed.



---



# E2E Scenario 2


Import Multiple Models

↓

Arrange Models

↓

Analyze

↓

Optimize

↓

Save


Must succeed.



---



# E2E Scenario 3


Load Existing Project

↓

Restore Scene

↓

Restore Settings

↓

Restore Recommendations

↓

Restore Filament Selection

Must succeed.

---

# E2E Scenario 4

Create New Project

↓
Add Multiple Objects

↓
Select Printer

↓
Select Material

↓
Select Filament

↓
Select Print Preset

↓
Run Analysis

↓
Generate Recommendation

↓
Save WYPROJ Project

↓
Close Project

↓
Reload WYPROJ Project

↓
Restore Complete Project State

Must succeed.

---

# E2E Scenario 5

Create Project

↓
Save Project

↓
Modify Scene

↓
Trigger Auto Save

↓
Simulate Application Restart

↓
Start Recovery

↓
Validate Recovery File

↓
Restore Project

Must succeed without data loss.

---

# E2E Scenario 6

Open Invalid WYPROJ File

↓
Validate Project

↓
Reject Invalid Data

↓
Display Localized Error

↓
Preserve Safe Application State

Must succeed without application crash.

---

# Online Version Tests

The site of the online version (2.16.0, lot 171, ADR-048; decision 175 Q26 A, Q32 A).

Unit tests (npm test):

```text
tests/unit/web/PlatformLayer.test.ts: SHA-256, paths and file system of src/web/platform/
  against Node.js (errors with their code, /app read-only, only /userData kept, in order)
tests/unit/web/WebMain.test.ts: the handlers of Windows on the platform layer: the shipped
  printers from app-data.json, settings and printers of the user kept after a new start,
  official printers never written; answers of WebAppIPC; allow list and copies of the web
  bridge; files (2.17.0, lot 172): Save As downloads the project and Open reads it back,
  no recent project without File System Access, the copy of the automatic save kept for the
  next start, export downloads its files, a profile file downloaded then dropped and read
tests/unit/web/WebFiles.test.ts (2.17.0, lot 172): the Open and Save windows of Chrome and
  Edge and the file input of the others, cancelled windows, the same id for the same file,
  files written sent to their file or downloaded then removed, temporary files never sent,
  export always downloaded, a file not sent fails with PROJ_004, EXP_006 or PRF_005, Save
  of a project without its file, permissions refused, files dropped, recent projects kept
  only with their file (Chrome and Edge)
tests/unit/web/PlatformLayer.test.ts (2.17.0): node:fs promises of the page, the files
  written under /files/ told, Base64 of the page equal to Node.js Buffer
tests/unit/web/WebStartup.test.ts: app-data.json (files of the installer only, refused
  format or name), browser check (computer, parts missing, Ed25519), language of the pages
  before the window, one tab at a time (Use here after the data are written)
tests/unit/web/WebSite.test.ts (2.18.0, lot 174): the licence asked at the first visit, kept,
  asked again for a newer text and for a damaged file; the browser and its version read in
  the user agent (Edge, Chrome, Firefox, Safari, Opera); a part of the site that cannot be
  loaded recognized
tests/unit/build/HelpFiles.test.ts (2.18.0): the manual has 11 sections (SlicyWeb online,
  Privacy); the three licence texts have the version LICENSE_TEXT_VERSION and name the site
tests/unit/services/HelpService.test.ts (2.18.0): Copy Information of the site names the
  browser; tests/unit/build/ThirdPartyLicenses.test.ts: the list of the site has no Electron
```

End-to-end tests of the site (npm run test:e2e:web, playwright.web.config.mts,
tests/e2e-web/), in Chromium, on the built site served by vite preview:

```text
site.spec.ts: SlicyWeb opens with the shipped printers, an STL file is imported with the
  file dialog of the browser, no error in the console and no refusal of the Content Security
  Policy (2.16.1, lot 171 v2); the language chosen is kept after
  a new load; Refresh Profiles reads slicyweb-profiles (signatures checked by the browser,
  never "refused"; up to date: 16 requests at most, the index files only, at start and for
  Refresh Profiles; waits of 90 s and 150 s for a slow PC, 2.16.1), the profiles received are
  kept after a new load; a second tab shows
  "already open", Use here moves SlicyWeb to it; without WebGL 2, the page of the supported
  browsers in French; a phone gets the page asking for a computer
files.spec.ts (2.17.0, lot 172): without File System Access (as Firefox), Save As and Save
  download the project, Open reads it with the file dialog, no Recent Projects, no Exit, no
  Ctrl+N; with File System Access (the windows answered by files of the private storage of
  the site, real handles), Save As writes the file, Save writes it again, Recent Projects
  opens it after a new load, no path shown; export downloads its 3 files, the window shows
  "downloaded" and no folder; Use here in a second tab: the copy of the automatic save is
  offered there, the first tab never asks; closing a modified tab: only the question of the
  browser; the first save without File System Access shows "Save downloads the project",
  "Don't show again" kept (2.18.0, lot 174); none with File System Access
site.spec.ts (2.18.0, lot 174): the licence at the first visit (I refuse, Read the licence
  again, I accept), not after a new load; About shows "(online)", the browser, the link to
  the Windows version, no Electron in the components; no Check For Updates in Help, no
  automatic search in Preferences; "Reload the page" when a part of the site is missing
siteFixtures.ts (2.18.0): the tests accept the licence at the first visit
site.spec.ts (2.19.0, lot 177): _headers gives the policy of the page with frame-ancestors
  'none', X-Frame-Options, nosniff, no-referrer
smoke.spec.ts (2.19.0, lot 177, decision 183 Q38 A), tagged @smoke: the licence at the first
  visit then SlicyWeb; an STL imported, Save As downloaded, the notice, Open reads it back;
  only the errors of the page fail. In Chromium with npm run test:e2e:web, in Firefox and
  WebKit with npm run test:e2e:web:smoke (npx playwright install firefox webkit, once).
  Lot 177 v2: a page other than the licence fails the test at once, with its name and
  its line "Missing: ..."; a failed test writes the errors of the console in the report;
  Firefox gets WebGL forced (webgl.force-enabled); -- --headed shows the browsers.
  Lot 177 v3: Firefox answers "store data in persistent storage?" by Block at once
  (dom.storageManager.prompt.testing, .allow false). WebKit of Playwright for Windows is
  not Safari and has no Ed25519: it runs only the test tagged @webkit (SlicyWeb starts,
  or the page "This browser cannot run SlicyWeb" with only "Missing: Ed25519 (Web
  Crypto)"); Safari stays untested (Q9 A). npm run test:e2e:web:smoke: 3 tests
site.spec.ts (2.19.0, lot 177 v3): the storage question never answered, then refused:
  not asked before "I accept", asked once after, SlicyWeb starts
site.spec.ts (2.19.0, lot 177 v2): without WebGL 2, the page shows "Il manque : WebGL 2"
smoke.spec.ts (2.20.0, lot 179, Phase 19 subject 1), tagged @smoke: Ctrl+I opens the file
  dialog of SlicyWeb (.stl,.3mf), the key is taken by the page (defaultPrevented: no Page
  Info in Firefox), no other tab or window, the STL chosen is imported. The smoke set also
  runs in the Microsoft Edge of the computer (project edge, channel msedge):
  npm run test:e2e:web:smoke = Firefox 3, WebKit 1, Edge 3 = 7 tests
```

Unit tests (2.19.0, lot 177): tests/unit/build/WebHeaders.test.ts (_headers: the lines, a
policy on several lines refused); AppIPC.test.ts and WebMain.test.ts: app:open "site"
opens https://slicyweb.pages.dev/; WebMain.test.ts (lot 177 v3): the storage question
refused or failed never throws, its answer is kept, not asked again. End-to-end of Windows: help.spec.ts, About opens the site.

Once on a computer: npx playwright install chromium (the tests of Windows use Electron, the tests of the site a browser). Firefox and WebKit: a smoke set at the closure of the phase (subject 4).

Lot 171 v2 (2.16.1): PrinterRepositorySync.test.ts: only index.json and its signature when the
files are not needed; 6 files at a time, in the order of the index; no file started after a
failure. ProfileSync.test.ts: the files read only when the index differs from the cache; the tag
of the application read without any file and without a cache, and not counted as a lost cache.

Subject 1: no manual check (Q32 A).

Subject 2 (lot 172): two checks at the closure of the subject (Q32 A), what the tests cannot
do: the real Save window of Edge, and Firefox. The site is started with npm run build:web then
npm run preview:web (http://localhost:4173/).

```text
Check 1 (Edge, a project of the site opened by Windows):
1. In Edge, on the site, import an STL file, then File > Save As: Edge shows its Save
   window; save in Documents.
2. Double-click this .wyproj file: SlicyWeb for Windows opens it with the object.
Failure: Edge downloads the file without its window, or Windows refuses the file
(message PROJ_...).

Check 2 (Firefox, download and Open):
1. In Firefox, on the site, import an STL file, then File > Save As: the file is
   downloaded (no window); File > New Project.
2. File > Open Project, choose the file downloaded: the object comes back.
Failure: nothing is downloaded, or the object does not come back.
```

Results (Noam, 2026-12-20, decision 179): check 1 passed. Check 2 was done in Chrome (no Firefox on the computer of Noam) and passed; the download path of Firefox and Safari is covered by files.spec.ts (without File System Access), and Firefox is tried again with the smoke set of subject 4 (Q26 A).

Subject 3 (lot 174): one check at the closure of the subject (Q32 A), what the tests cannot
do: the real Edge and the text of the licence read by a person. The site is started with
npm run build:web then npm run preview:web (http://localhost:4173/).

```text
Check 1 (Edge, licence and About):
1. In Edge, open http://localhost:4173/: the licence page shows the licence (text
   version 2); click "I accept": SlicyWeb opens.
2. Help > About: "version X (online)", "Browser Edge" with its version, and the link
   "Download SlicyWeb for Windows".
Failure: SlicyWeb opens without the licence, or About shows Electron, Chromium or Node.js.
```

Result (Noam, 2026-12-20, decision 182): check 1 passed (licence version 2 shown, I accept opens SlicyWeb; About: "version 1.0.1 (online)", Browser Edge with its number, the link "Download SlicyWeb for Windows").

Subject 4 (lot 177): two checks at the closure (decision 183 Q41 A), after the publication of
SlicyWeb 1.1.0 (release, site, latest.json):

```text
Check 1 (Edge, the published site):
1. In a new InPrivate window of Edge, open https://slicyweb.pages.dev/: the licence page;
   click "I accept".
2. Import an STL file with Import: the object is on the plate; Help > About shows
   "version 1.1.0 (online)".
Failure: the page does not open, no licence page, an error, or another version.

Check 2 (Windows, 1.0.1 to 1.1.0):
1. In SlicyWeb 1.0.1, Help > Check For Updates: the bar announces 1.1.0; Download opens the
   page of v1.1.0; install it.
2. Help > About: version 1.1.0, and "SlicyWeb online: https://slicyweb.pages.dev/" opens the
   site in the browser.
Failure: no bar, another version, or no address of the site.
```

Result (Noam, 2026-12-21, decision 184): lot 177 with v2 and v3, all tests passed (npm run test:e2e:web:smoke: 3 passed); SlicyWeb 1.1.0 published (site https://slicyweb.pages.dev/, release v1.1.0, latest.json 1.1.0); check 1 (the published site in Edge) and check 2 (1.0.1 updated to 1.1.0, About opens the site) passed.


Phase 19, subject 1 (2.20.0, lot 179): tests/e2e/import.spec.ts "Ctrl+I and the File menu
Import": Ctrl+I, then File > Import… (with "Ctrl+I" shown), open the dialog with .stl,.3mf
and several files; an STL and a 3MF imported together. No manual check. Note: the title of
an e2e test is used in the path of the files it writes; a title with "…" gave a path that
Electron did not read (the import did nothing).

Result (Noam, 2026-12-22, decision 187): lot 179 applied; npm run check:locales 866 keys,
check:ipc 48 channels, typecheck and lint 0 error; npm test 1081 passed and 1 skipped,
npm run test:e2e 117 passed, npm run test:e2e:web 20 passed, npm run test:e2e:web:smoke 7
passed. At the first run of the whole series some tests failed; run again one by one, every
test passed (which ones failed is not known: to watch at the next lots).

Phase 19, subject 2 (2.21.0, lot 181, ADR-049, decision 187 Q21 to Q23 A, Q28 A):
- Unit: SlicerExport.test.ts (OrcaSlicer: 2 files, no process profile, the skirt and the
  travel left to the slicer without warning; the plate with spiral_mode "true" and one
  model_instance per object only when every object is a vase), CuraExport.test.ts (the name
  of the stable profile, its file, the characters refused by Windows; the fingerprint the
  same for other objects with the same values, another one when the adhesion changes; the
  report with profileFingerprint and material), PrusaExport.test.ts (no value to copy, the
  vase mode only for a plate of vases, no EXP_009, the printer and the filament in the
  report), SettingsStorage.test.ts (export.curaProfiles: each entry on its own, 50 at
  most), SlicerExportProfile.test.ts (new, unchanged, changed; the last profile first, 50
  at most).
- End-to-end: export.spec.ts (OrcaSlicer: 2 files, the step Import Configs of one file, the
  process named; Cura: the stable profile, then the same plate exported again gives the step
  "unchanged"; PrusaSlicer: 2 steps, the printer and the filament named, no list of
  values); e2e-web files.spec.ts (the downloads of an export to OrcaSlicer: 2 files).
- Closure of the subject (Q27 A): 2 manual checks, OrcaSlicer and Cura, in LOT181.md.

Result (Noam, 2026-12-22, decision 188): lot 181 applied; npm run check:locales 867 keys,
check:ipc 48 channels, typecheck and lint 0 error; npm test 1086 passed and 1 skipped,
npm run test:e2e 117 passed, npm run test:e2e:web 20 passed, npm run test:e2e:web:smoke 7
passed. Check 1 (OrcaSlicer, export from npm start): passed, one .json file, sliced without
changing anything, the settings of SlicyWeb under the object. Check 2 (Cura): passed, the
profile "SlicyWeb BIQU B1 … 0.20" accepted, sliced; a second export gives the profile
unchanged. Subject 2 Completed. Remark of Noam: OrcaSlicer and Cura do not place the
supports at the same places (each computes them alone): the aim of subject 3.

Phase 19, subject 3 (2.22.0, lot 182, ADR-049, decision 187 Q4, Q6 to Q10, Q24 to Q26 A):
- Unit: SupportZones.test.ts (a cube has no zone; a small island in the air, 4 faces under
  4 mm2, always kept, on the part when it hangs over the object, not on it beside the
  object; a small ledge left out, a large one kept; a bridge of 5 mm left out, of 10 mm
  kept; a floor between walls is not an island; the same keys at each computation; zones of
  a sunk object given back on its triangles; summary), SupportZoneService.test.ts (zones of
  SlicyWeb; a zone added and a zone removed; the corrections no longer apply after a
  rotation, a scale or a sink; supports off; the zone of a triangle; click, second click,
  click after a rotation; undo, redo and reset; a click outside every zone),
  SupportExport.test.ts (the zones decide the supports; the vase mode; OrcaSlicer, Bambu
  Studio and PrusaSlicer: manual type, build plate only, triangles painted; a zone on the
  part; supports set to No; without zones the automatic supports; Cura: support_angle 60,
  a blocker per zone left without support, its box, none over a zone supported; the zones
  of a sunk object), ExportIPC.test.ts (zones outside the triangles of the object refused),
  RecommendationEngine.test.ts (supports from the zones), ProjectFile.test.ts and
  ProjectService.test.ts (WYPROJ 3.1.0 written, 3.0.0 and 3.1.0 opened, 3.2.0 refused,
  supportEdits kept, refused when invalid).
- End-to-end: supports.spec.ts (a mushroom with a small island: 6 triangles in green, the
  legend, Overhangs turned off; the line Supports with 2 zones; seen from below, a click on
  the cap removes its zone, Ctrl+Z and Ctrl+Y, Back to the zones of SlicyWeb; View > Show
  Supports; the export to OrcaSlicer: 6 triangles painted, manual type, build plate only).
- Closure of the subject (Q27 A): 2 manual checks, OrcaSlicer and Cura, in LOT182.md.

Result (Noam, 2026-12-22, decision 189): lot 182 applied; npm run check:locales 876 keys,
check:ipc 48 channels, typecheck and lint 0 error; npm test, npm run test:e2e, npm run
test:e2e:web and npm run test:e2e:web:smoke passed. Check 1 (OrcaSlicer, essai-supports.stl):
passed, supports only under the cantilever and the small pillar, none under the short bridge
(printed as a bridge). Check 2 (Cura, the profile imported and active): passed, supports
under the cantilever and the small pillar (the island supported from its first layer), none
under the bridge; the same places as OrcaSlicer, another shape (expected). Subject 3
Completed.

Phase 19, subject 4 (2.23.0, lot 183, ADR-049, decision 187 Q14 to Q20 A; request of Noam
on the export window, decision 189):
- Unit: ExpertExport.test.ts (seam in a corner and precise outer wall for a mechanical part,
  at the back with a scarf joint for a figurine, a vase or a decorative object, none for an
  unknown object; ironing of a flat top, never for a figurine, none on a sphere; variable
  layers on a sphere between the thinnest layer and the layer height, rising, none on a cube;
  the thinnest layer of a nozzle; a narrow stem gives one height range, a thin wall the whole
  object; the sections of a cube; a small part, not a large one; nothing in vase mode or
  without a recommendation; what each slicer gets: Bambu Studio without scarf joint and
  precise outer wall, Cura variable layers only for a plate of objects that all have them;
  the keys of OrcaSlicer, Bambu Studio, PrusaSlicer and Cura; the layer heights and ranges
  files of the 3MF, only when needed; the adaptive layers of Cura in a profile of its own;
  the codes of the report; lot 183 v2: no object of the 3MF of OrcaSlicer, Bambu Studio or
  PrusaSlicer with variable layers and organic supports, the check itself finds the 3MF of
  v1; Tree Hybrid with variable layers in OrcaSlicer and Bambu Studio, none without
  supports; PrusaSlicer keeps the organic supports without variable layers).
- End-to-end: export.spec.ts (OrcaSlicer: the note "Your settings are not changed" with the
  filament profile and the menu Export Preset Bundle, before the box "In OrcaSlicer", the
  expert settings of the cube with the ironing; Cura: the stable profile named and "#2", the
  menu of Cura; PrusaSlicer: no profile, the menu Export Config Bundle).
- Closure of the subject: 2 manual checks, OrcaSlicer and Cura, with essai-reglages.stl, in
  LOT183.md.

Result (Noam, 2026-12-23, lot 183 v1): all the tests passed; check 1 (OrcaSlicer) failed:
"Variable layer height is not supported with Organic supports", the plate could not be
sliced (variable layers and tree supports of the default style, organic); the test model
was reported as a mesh not closed (its seam at 360 degrees). Lot 183 v2: the rule above and
a closed test model (checked with the analysis of SlicyWeb).

Result (Noam, 2026-12-23, lot 183 v2): all the tests passed; check 1 (OrcaSlicer) sliced
without error, tree supports under the cap, ironing on the top; check 2 (Cura) reported no
setting in Per Model Settings. The 3MF sent by Noam carries the 13 settings of the part;
UltiMaker Cura 5.13.0 (Linux), run on that file, applies them to the part with the profile
imported before or after the opening and shows them in Per Model Settings: no code changed
(lot 183 v3, decision 191), check 2 written again (a new project, one part).

Result (Noam, 2026-12-25, lot 183 v3 with lot 182, decision 192): all the tests passed; the
export window (the green note, the box "In OrcaSlicer", the line of the expert settings) and
the closed test model OK; check 1 (OrcaSlicer) passed: the line Layers under the part, sliced
without error, the rounded edge of the cap thinner (0.12 to 0.16 mm), the rest at 0.20 mm,
the ironing on the top (the tree supports at 0.28 to 0.31 mm, thicker layers of support of
the slicer, no trouble); check 2 (Cura, a new project then the 3MF) passed: Wall Line Count
5, Top 5, Bottom 4, Enable Ironing, Iron Only Highest Layer, Gyroid 15 %, speeds, Generate
Support, angle 60 degrees. Subject 4 Completed.

Phase 19, subject 5 (2.24.0, lot 184, ADR-049, decision 187 Q11 to Q13 A; request of Noam
on the plate seen from below, decision 191):
- Unit: OrientationOptimizer.test.ts (the 13 orientations of Phase 11 keep their choice
  with the new scores; the surface score of a cube is 0; the undersides of the bar of a T
  standing are marks of the supports, none once turned; a slope of 9.5 degrees gives stair
  steps, a slope of 45 degrees none; the two round holes of a drilled block found, never its
  outer walls nor a cube; a mechanical part gets R = 5 with its holes lying, and is laid
  flat again with its holes vertical; another category gets no R);
  OptimizationService.test.ts (the category of the analysis given to the search);
  WorkspaceHelpers.test.ts (new: from below with a perspective camera under Z = 0, an
  orthographic camera looking up; the grid lighter from below and solid again from above,
  kept when the grid is rebuilt by the zoom); ObjectRenderer.test.ts (the parts cut 0.01 mm
  under the plate).
- End-to-end: viewport.spec.ts (View > Bottom: data-plate-below, View > Top: none);
  site.spec.ts (the same in the site); optimization.spec.ts (the tower 62 then 98).
- Closure of the subject: 2 manual checks, SlicyWeb (the plate from below) and OrcaSlicer
  (the test model essai-orientation.stl optimized, its holes vertical), in LOT184.md.

Result (Noam, 2026-12-25, lot 184, decision 193): all the tests passed (893 keys, 48
channels, 1166 + 1 skipped, 120 end-to-end, 21 of the site, 7 smoke); check 1 (SlicyWeb, in
Windows then in the site in Edge) passed: the plate laid flat, 99/100 after; View > Bottom:
the plate transparent, the underside of the plate and its 5 holes seen, the face not cut;
check 2 (OrcaSlicer) passed: flat, holes vertical, sliced without supports. Subject 5
Completed.

SlicyWeb 1.2.0 (2.25.0, lot 185, end of Phase 19): the tests of lot 184 with the version
1.2.0 (help.spec.ts reads the version of package.json: the release notes and About show
1.2.0). After the publication (release v1.2.0, a new deployment of the site, latest.json
last), 2 checks of 2 short steps, what the tests cannot check:
- Check 1 (Edge, the published site): https://slicyweb.pages.dev/ in an InPrivate window,
  the licence accepted; Help > About shows "version 1.2.0 (online)"; Help > Release Notes
  starts with SlicyWeb 1.2.0.
- Check 2 (Windows, from 1.1.0 to 1.2.0): Help > Check For Updates in SlicyWeb 1.1.0
  announces 1.2.0, Download opens the page of v1.2.0; installed, Help > About shows 1.2.0,
  and Printer > Refresh Profiles ends with the profiles v1.4.0 in the printer section
  (lot 186: printer profiles v1.4.0, published in slicyweb-profiles before the installer;
  ProfileSync.test.ts and printer.spec.ts read the tag v1.4.0).

Result (Noam, 2026-12-27, lots 185 and 186, decision 196): all the tests passed (893 keys, 48
channels, 1166 + 1 skipped, 120 end-to-end, 21 of the site, 7 smoke); check 1 (Edge, the
site: 1.2.0) and check 2 (1.1.0 announces 1.2.0, installed, What's New at the first start,
About 1.2.0, the profiles v1.4.0) passed. Phase 19 Completed. viewport.spec.ts ("seen from
below") failed once in the full series (the name View also matched Reset View of the menu
still open): lot 187 names it exactly and waits until the menu is closed. Lot 187 also
brings the printer profiles v1.4.1 (BIQU Hurakan): ProfileSync.test.ts and printer.spec.ts
read the tag v1.4.1.

Phase 20, subject 1 (2.26.0, lot 189, ADR-050, decision 199 Q3 to Q15 A): number of filaments
of the printers and printer profiles v1.5.0.
- Unit: OldVersionUpdate.test.ts (precision of Noam on Q4): a fake repository holds the
  profiles v1.5.0 as they will be published (data/printers/ at the root, materials/,
  filaments/, templates/ and the new filament-systems/, each index.json signed); the four
  lists of SlicyWeb 1.2.0 (PrinterRepositorySync, MaterialRepositorySync,
  FilamentRepositorySync, TemplateRepositorySync, unchanged since 1.2.0) all succeed, every
  printer valid with the strict Printer Schema, and none of their requests reads
  filament-systems/; the index of the printers lists printer profiles only; the list of
  1.3.0 (FilamentSystemRepositorySync) reads only filament-systems/. The same test without
  its last case passed on the exact code of 1.2.0 (main be4dcf7) and of 1.0.1 (784930c) with
  the data of v1.5.0 (Linux, 2026-12-28).
- Unit: FilamentSystems.test.ts (every file of data/filament-systems/ valid, names a printer,
  in index.json with its SHA-256 and in SOURCES.md; toolheads = extruder.count; H2C 24 and
  7; no file for the CORE One L+ and the XL+; the schema refuses an unknown field, 0, more
  without the accessory, another id; FilamentSystemService and SCH_001; FilamentCapacity;
  SYNC_004 for a file of another printer); PrinterProfiles.test.ts (87 printers, SOURCES.md
  read on 2026-12-28); the tag v1.5.0 in ProfileSync.test.ts; 87 printers in
  PrinterRepositorySync.test.ts.
- End-to-end: printer.spec.ts (87 printers and the printer of the user; the line Filaments:
  "Up to 16 filaments with AMS (accessory)" for the X1 Carbon, "One filament at a time" for
  the Ender-3 V3 SE; the tag v1.5.0); site.spec.ts and files.spec.ts (the 404 of
  filament-systems/ written by the browser until the profiles v1.5.0 are published is not
  an error, siteFixtures.ts notYetPublished; 20 requests at most for 5 lists).
- No manual check during the subject (closure: 2 at most, OrcaSlicer and Cura).

Result (Noam, 2026-12-28, lot 189, decision 201): 900 keys, 48 channels, typecheck and lint
without error; npm test 1229 passed + 1 skipped under Windows (1230 in all; the skipped test
runs under Linux only; lot 189 wrote 1230 + 1 by mistake). The profiles v1.5.0 signed (five
index.json) and published (release v1.5.0); SlicyWeb 1.2.0, Refresh Profiles, receives
v1.5.0. npm run test:e2e and npm run test:e2e:web run with lot 190. Subject 1 Completed, no
check needed.

Phase 20, subject 2 (2.27.0, lot 190, ADR-050, Q16 to Q21, Q27, Q35 to Q37 A): a filament per
object and per part, exported to the four slicers.
- Unit: ProjectFile.test.ts (WYPROJ 3.2.0 with its slots, objects and parts read back; a file
  3.1.0 opens with one slot; PROJ_002 for a slot or a part that does not fit; 3.3.0 is newer,
  PROJ_003); FilamentSlotService.test.ts (add up to the filaments of the printer, remove with
  the objects back on slot 1, the slot of objects and parts, FILAMENT undone and redone);
  ThreeMFParts.test.ts (the 3MF of OrcaSlicer and of PrusaSlicer written by SlicyWeb read
  back with the extruder of each part; a modifier of PrusaSlicer left out, MF_006);
  FilamentSlotExport.test.ts (OrcaSlicer and Bambu Studio on a Bambu Lab H2D: extruder of the
  object and of each part, one filament file per slot with default_filament_colour;
  PrusaSlicer on a CORE One+: a volume per part with its extruder; Cura on an UltiMaker S5:
  extruder_nr of each object, the parts as objects of a group; Cura on a K1: EXP_019, all on
  filament 1; EXP_020; a sunk object with parts cut part by part; the values of each slot).
- End-to-end: filaments.spec.ts (the reason on a printer with one filament; two slots on an
  UltiMaker S5, right click > Filament > 2, Ctrl+Z and Ctrl+Y, the export to Cura with the
  extruder; a 3MF in parts on a Bambu Lab H2D, the rows of the parts, the export to
  OrcaSlicer with three files); files.spec.ts of the site (two filaments, the export to Cura).
- Expected under Windows: 943 keys, 48 channels, 1254 passed + 1 skipped (1255 in all), 123 end-to-end,
  22 of the site; context-menu.spec.ts (the item Filament) and estimation.spec.ts (the
  heading Filament found exactly) follow the new section and menu.
- At the closure of the subject, 2 checks: OrcaSlicer, the two filament files imported and
  the 3MF opened, each cube on its filament with its color; Cura on an UltiMaker S5, each cube
  on its extruder.

Result (Noam, 2026-12-30, lot 190, decision 202): 943 keys, 48 channels, 0 error; npm test
1254 passed + 1 skipped; 123 end-to-end; 22 of the site. Both checks passed (OrcaSlicer: slot 1
had stayed on the factory profile Bambu ABS, the message "Plate 1: … is not suggested …"
until it was changed; the export steps are made clearer in lot 191). Subject 2 Completed.

Phase 20, subject 3 (2.28.0, lot 191, ADR-050, Q19 A, Q22 A to Q25 A, Q36 A; decision 202):
the painted colors of a 3MF.
- Unit: PaintCodec.test.ts (the text of a whole triangle 1 to 32 as the slicers write it, a
  split triangle read and written back, its shares and main color, a text refused, the
  states changed); ThreeMFPaint.test.ts (paint_color of OrcaSlicer and
  slic3rpe:mmu_segmentation of PrusaSlicer written by SlicyWeb read back; PrusaSlicer, a
  state above 15 is slot 1; a text not valid not painted; the colors of the 3MF standard,
  the most used to the object; the filaments of project_settings.config and
  Slic3r_PE.config; a mirrored object; a sunk object; EXP_021; the request refused for a
  paint out of the triangles or the slots, or with one slot); ProjectFile.test.ts (the paint
  saved and opened, PROJ_002 for a triangle out of the mesh, not in order, or a text);
  FilamentSlotService.test.ts (a slot removed: its painted triangles on slot 1).
- End-to-end: paint.spec.ts (a painted 3MF on a Bambu Lab H2D: three slots with the colors
  of the file, 4 painted triangles drawn when not selected, the export to OrcaSlicer with
  paint_color, the project opened before the steps of the slots and the sign of a wrong
  choice).
- Expected under Windows: 946 keys, 48 channels, 1272 passed + 1 skipped (1273 in all), 124
  end-to-end, 22 of the site.
- At the closure of the subject, 1 check: OrcaSlicer, the painted test file exported, its
  faces in their colors, sliced without the message of the plate.
- Lot 192 (decision 203): paint.spec.ts checks the step on the colors of the slicer, right
  after Open Project. Expected under Windows: 947 keys, 48 channels, 1272 passed + 1 skipped,
  124 end-to-end, 22 of the site.
---

# PERFORMANCE TESTS



Purpose:



Ensure smooth operation.



---



# Startup Time



Target



```text

< 3 seconds

```



---



# STL Loading



Medium Model



Target



```text

< 2 seconds

```



---



# Large STL



Target



```text

< 10 seconds

```



---



# Scene FPS



Target



```text

60 FPS

```



Minimum



```text

30 FPS

```



---



# Memory Usage



Monitor



```text

Small Scene



Medium Scene



Large Scene

```

---

# RepositorySync Performance Tests

Measure:

```text
Remote Profile Search
Remote Profile Download
Repository Synchronization
Cache Refresh
Remote Failure Recovery
```

Targets:

```text
Profile Search < 500 ms
Repository Synchronization < 10 seconds
Cache Refresh < 5 seconds
```

---

# Project Persistence Performance Tests

Measure:

```text
Project Save
Project Load
Project Serialization
Project Deserialization
Recovery Load
```

Targets:

```text
Project Save < 1 second
Project Load < 3 seconds
Recovery Load < 3 seconds
```

---



# Stress Tests



Purpose:



Determine limits.



---



# High Object Count



Test



```text

10 Objects



50 Objects



100 Objects



200 Objects

```



---



# Large Mesh Tests



Test



```text

100k Triangles



500k Triangles



1M Triangles



5M Triangles

```

Analysis (Phase 9, PERFORMANCE_SPEC.md): 1M triangles analyzed in less than 5 seconds, the interface staying fluid.



---



# REGRESSION TESTS



Purpose:



Ensure new features do not break old features.



---



# Required After



```text

Bug Fix



Feature Addition



Refactor



Version Upgrade

```



---



# Regression Areas



```text

Import



Transformations

Analysis

Recommendations

Saving

Loading

Filaments

Print Presets

Auto Save

Recovery
```



---



# SECURITY TESTS



Purpose:



Validate protection against invalid data.



---



# STL Validation



Test



```text

Valid STL

Corrupted STL

Truncated STL

Malformed STL

```



---



# 3MF Validation


Test


```text

Valid 3MF

Corrupted 3MF

Missing Files

Invalid Metadata

```



---



# Printer Profile Validation



Test



```text

Missing Fields

Invalid Values

Negative Values

Corrupted JSON

```



---



# Material Profile Validation


Test


```text

Missing Temperatures



Invalid Cooling



Invalid Schema

```



---

# Filament Profile Validation

Test

```text
Missing Fields

Invalid Temperatures

Invalid Schema

Corrupted JSON
```

---

# Repository Security


Verify


```text

Invalid Response

Missing Data

Unexpected Data

Corrupted Cache

```

---

# RepositorySync Security Tests

Test:

```text
Invalid Remote Response
Missing Remote Fields
Unexpected Remote Fields
Unsupported Remote Version
Corrupted Remote Data
Untrusted Remote Source
Remote Data Integrity Failure
```

Signature and mapping files (2.10.0, lot 148, ADR-046 Q8 to Q11): unit tests with keys made for the tests (tests/helpers/profileSigning.ts), never the keys of Noam:

```text
ProfileSignature.test.ts         the key accepted; another key, a
                                 changed index.json, a damaged or
                                 extended index.json.sig refused; no key:
                                 nothing accepted; the line of
                                 ProfileSigningKey.ts written by
                                 profiles:keygen (one key, decision 156); a download reads
                                 index.json.sig before any profile; missing
                                 (HTTP 404) or not valid: SYNC_004, never
                                 notPublished, no profile read
TemplateRepositorySync.test.ts   data/templates/index.json lists the 3 files
                                 with their SHA-256 and format 1; download
                                 of templates/ at the tag; a file of another
                                 format kept, an invalid file of format 1
                                 or of another family refused; entries
                                 outside <id>/mapping.json refused; cache
                                 with folders, valid again, invalid with a
                                 file added; the next export reads the
                                 downloaded file, the file of the
                                 application for another format
PrinterRepositorySync.test.ts,   the fake repositories are signed; the
MaterialRepositorySync.test.ts   second request is index.json.sig
```

The commands profiles:keygen and profiles:sign were run by hand on Linux (key file, wrong password, too short, second keygen refused, key already set, the 4 signatures and the folder to publish checked by the application). Closure check of subject 2 (one check, LOT148.md): after Noam has published slicyweb-profiles v1.2.0 with the signatures, Printer > Refresh Profiles downloads the mapping files of v1.2.0. Result (Noam, 2026-12-10, decision 157): passed; cache/templates/ of the user data folder holds index.json (tag v1.2.0) and the 3 mapping files, with the SHA-256 of the published index. The message under the printer selector names the tag of the printers (v1.0.1), not v1.2.0: the text first written for this check was wrong, the application is right.

Installer and updates (2.11.0, lot 154, ADR-046 subject 4, decision 160): the server of latest.json is replaced by a fake fetch; nothing goes to the network:

```text
Installer.test.ts                the command of the .wyproj files with the
                                 program in quotes (lot 154 v5):
                                 electron-builder.json includes
                                 assets/installer/installer.nsh, run after
                                 the association of electron-builder; the
                                 check of the built installer refuses the
                                 command without quotes (small installer
                                 made by the test)
AppUpdateCheck.test.ts           versions read and ordered (1.0.0-rc.1 before
                                 1.0.0); latest.json of slicyweb-releases on
                                 raw.githubusercontent.com (v5), no
                                 redirect; newer: available with its page;
                                 not newer, "-rc": upToDate; other fields
                                 ignored; 404: notPublished; network error,
                                 15 s: unreachable; 403, 500, 503, 301:
                                 serverError with the status; limit (403
                                 with 0 left, 429): limited, the wait read
                                 from Retry-After or X-RateLimit-Reset (1
                                 min to 24 h, 60 min unknown) (v5); not
                                 JSON, over 64 KB, format 2, fields
                                 missing, a page outside slicyweb-releases:
                                 refused
AppIPC.test.ts                   the .wyproj of the command line (last one,
                                 existing file), given once; the search at
                                 start at most once in 24 hours, the Help
                                 menu always; a failure, a limit or an
                                 error of the server (v5) or a time in the
                                 future does not count; payloads refused;
                                 Download opens only the page found; the
                                 page of the last search started, an older
                                 one that ends later is ignored (lot 166)
UpdateService.test.ts            at start only a new version shown, nothing
                                 asked when the setting is off; the Help
                                 menu shows every result, a limit with its
                                 minutes, an error with its status (v5); ×, Download,
                                 the setting saved
SettingsStorage.test.ts          updates.autoCheck true by default, kept,
                                 an invalid value read as true
updates.spec.ts (e2e)            .wyproj on the command line opened at
                                 start; a second start (event of Electron)
                                 asks "Save the changes?" then opens it in
                                 the same window; a real second start
                                 (started without Playwright) gives its
                                 .wyproj to the SlicyWeb open, which opens
                                 it once, and quits at once (lot 154 v4);
                                 Help > Check For Updates
                                 with a fake server: new version, Download
                                 opens its page (shell replaced), × hides
                                 the bar; 404: "No version of SlicyWeb
                                 published"; an error of the server (503):
                                 its status; a limit (403, 0 left): the
                                 minutes; never "Check the Internet
                                 connection" (v5); the check box of
                                 Preferences kept after a restart
check:installer (npm run dist)   the built installer read: the .wyproj
                                 command "<folder>\SlicyWeb.exe" "%1" with
                                 quotes, the icon <folder>\SlicyWeb.exe,0
                                 (lot 154 v5; the installer of v4 fails it)
```

Closure checks of subject 4 (lot 154; at most 2 checks of 2 short steps each), on the PC of Noam, what the end-to-end tests cannot check (the installer, Windows, the real GitHub):

```text
1. Run release\SlicyWeb-Setup-1.0.0-rc.1.exe and install with the proposed choices;
   double-click a .wyproj file in the Explorer: SlicyWeb opens with this project,
   the icon of SlicyWeb is on the file, the window and the taskbar.
   Failure: the file opens in another program, or SlicyWeb opens empty.
2. In SlicyWeb: Help > Check For Updates: the bar under the toolbar says
   "No version of SlicyWeb published."
   Failure: another message, or nothing.
```

Results (Noam, 2026-12-12, lot 154 v5, decision 164): check 1 passed (installed again over v4; the double-click opens SlicyWeb with the project; the icon on the file and in the taskbar; with v4, the double-click had failed: command without quotes, corrected in v5); check 2 passed ("No version of SlicyWeb published."; with v4, the limit of the GitHub API had been shown as a failure, corrected in v5 with latest.json); subject 4 Completed (2.11.1, lot 155).

Help menu (2.12.0, lot 157, ADR-046 subject 5, decision 165): the browser and the program of LICENSES.chromium.html are replaced by test functions; nothing is opened:

```text
HelpMarkdown.test.ts             title, sections and their ids, paragraphs,
                                 headings, lists, bold, links to a section;
                                 HTML kept as text, no link to an address
HelpFiles.test.ts                the manual: the same 9 sections in English,
                                 French and Hebrew, each link to a section,
                                 no HTML; the release notes: the newest
                                 first, the same versions in the three
                                 languages, 1.0 with its two parts; the
                                 licence: byte order mark, the English text
                                 prevails, the page of slicyweb-releases,
                                 no e-mail address
ThirdPartyLicenses.test.ts       every production dependency, the fonts and
                                 Electron in the list, known licences, full
                                 texts; an unknown licence and a package
                                 without text reported; MIT without a file
AppIPC.test.ts                   app:info: the versions, no bar at a first
                                 installation, the bar at the first start of
                                 a newer version only, the same answer until
                                 the next start; app:open: the releases page,
                                 LICENSES.chromium.html (missing: an error),
                                 no other address or path
HelpService.test.ts              the bar "is installed", never over another
                                 message; What's New; a help file read or
                                 null; the list of the components checked;
                                 the licence of the language; Copy
                                 Information
Installer.test.ts                the licence files of the three languages in
                                 the folder of the installer resources, the
                                 check box (MUI_LICENSEPAGE_CHECKBOX); the
                                 check of the built installer finds the
                                 three texts and the check box
help.spec.ts (e2e)               F1 shown in the menu; F1 opens the manual:
                                 9 sections, a line of the contents, a link
                                 of the text, Escape; French; Hebrew with
                                 the contents on the right; Release Notes:
                                 1.0.0 first; About: versions, Copy
                                 Information (clipboard), the releases page,
                                 the licence, the components, a text,
                                 LICENSES.chromium.html; "is installed" at
                                 the first start of a newer version only,
                                 What's New
check:installer (npm run dist)   also the licence page: the three texts and
                                 the check box
```

The installer of lot 157 was built on Linux (NSIS of electron-builder; the uninstaller copied in place of its run by Wine, which does not start in the sandbox) and read by check:installer: the three licences (English 1033, French 1036, Hebrew 1037) and the check box are in it.

Closure checks of subject 5 (lot 157; at most 2 checks of 2 short steps each), on the PC of Noam, what the end-to-end tests cannot check (the installer, the browser of Windows):

```text
1. Run release\SlicyWeb-Setup-1.0.0-rc.1.exe (Windows in French): the page
   "Licence utilisateur" shows "LICENCE D'UTILISATION DE SLICYWEB"; "Suivant"
   is greyed until the box "J'accepte les termes de la licence" is checked.
   Failure: no licence page, an English text, or Suivant active without the box.
2. In SlicyWeb: Aide > À propos, click the link
   https://github.com/noam76tr/slicyweb-releases/releases: the browser opens
   this page (GitHub may say 404 until 1.0 is published).
   Failure: nothing opens, or an error message in the window.
```

Results (Noam, 2026-12-12, lot 157, decision 166): check 1 passed (Windows of Noam in English, so the licence page is in English, as Q7 A of lot 153 says; Next stays greyed until the box is checked); check 2 passed (the browser opens github.com/noam76tr/slicyweb-releases, a page that does not exist before 1.0); subject 5 Completed (2.12.1, lot 158).

Network test (2.13.0, lot 160, ADR-046 subject 6, decision 167 Q4 A; SECURITY_SPEC.md, Network Access), tests/e2e/network.spec.ts:

```text
Start, Printer > Refresh Profiles, Help > Check For Updates
Main process: support/network-hook.cjs, loaded before SlicyWeb (electron -r), notes the host of
each connection and closes it at once; expected: raw.githubusercontent.com, nothing else
Chromium (window and browser process): --proxy-server to a proxy of the test on 127.0.0.1,
which notes and refuses each request; expected: no request
Nothing goes out to the Internet. Before lot 160, the test failed: redirector.gvt1.com
(dictionaries of the spell checker)
```

Performance tests (2.13.0, lot 160, decision 167 Q1 to Q3 A; PERFORMANCE_SPEC.md, Performance Tests): npm run test:perf, apart from npm run test:e2e (tests/perf/, playwright.perf.config.mts), run by Noam at the closure of subject 6; the table at the end gives each target, its limit, the measure and the result:

```text
performance.spec.ts
  3 starts                               each < 3 s
  STL of 50 MB (sphere of 1M triangles)  import < 2 s, analysis < 5 s, memory < 2 GB,
                                         optimization < 5 s
  same sphere, automatic save every 5 s  writing of the copy < 1 s; forced close, Restore
                                         until the object is shown < 3 s
  STL of 500 MB (10M triangles)          import and memory noted only (10 s, 8 GB)
The STL files are written during the test and removed after it
```

Closure checks of subject 6 (lot 160; decision 152 Q33 A, decision 167 Q9 A; at most 2 checks of 2 short steps each), on the PC of Noam, what the end-to-end tests cannot check (the installer and the uninstaller of Windows):

```text
1. Run release\SlicyWeb-Setup-1.0.0-rc.2.exe over the 1.0.0-rc.1 installed, then open
   SlicyWeb: the bar "SlicyWeb 1.0.0-rc.2 is installed." (in the language of SlicyWeb)
   with What's New; Help > About shows 1.0.0-rc.2.
   Failure: an error of the installer, no bar, or another version in About.
2. Windows Settings > Apps > SlicyWeb > Uninstall: the shortcuts of the Desktop and of
   the Start menu are gone; a .wyproj file no longer opens with SlicyWeb.
   Failure: an error, a shortcut left, or SlicyWeb still in the list of the apps.
```

Results (Noam, 2026-12-14, lot 160, decision 168): check 1 passed (rc.2 installed over rc.1, the bar "SlicyWeb 1.0.0-rc.2 is installed", About shows 1.0.0-rc.2); check 2 passed (shortcuts gone, a .wyproj no longer opens with SlicyWeb); npm run test:perf: every target met (PERFORMANCE_SPEC.md 1.6.1); subject 6 Completed (2.13.1, lot 161).

Release of 1.0.0 (2.14.0, lot 162, decision 169): HelpFiles.test.ts also checks that the version of package.json, without its pre-release part, is the newest section of the release notes in the three languages.

Closure checks of Phase 16 (lot 162; at most 2 checks of 2 short steps each), on the PC of Noam, after the publication of v1.0.0 and of latest.json in slicyweb-releases:

```text
1. On the page of the release v1.0.0, download SlicyWeb-Setup-1.0.0.exe and install it;
   Help > About shows version 1.0.0.
   Failure: the download or the installer fails, or another version in About.
2. Help > Check For Updates: "SlicyWeb 1.0.0 is the latest version."
   Failure: "No version of SlicyWeb published.", a refused answer or an error.
```

Results (Noam, 2026-12-15, lot 162, decision 170): check 1 passed (installer downloaded from the release v1.0.0, installed, About shows 1.0.0); check 2 passed ("SlicyWeb 1.0.0 is the latest version.", in French in his SlicyWeb); Phase 16 Completed (2.14.1, lot 163).

Closure check of subject 1 of Phase 17 (2.15.0, lot 165, decision 171 Q8 A), on the PC of Noam, after the publication of the profiles v1.3.0 in slicyweb-profiles:

```text
1. Printer > Refresh Profiles: "Profiles updated (v1.3.0)."
2. Choose the Sovol SV06 ACE, import a model, select it; Settings tab, section
   Recommendations: no line "Extruder type unknown: direct drive retraction used."
   Failure: another tag, an error of signature, or the line EXTRUDER_UNKNOWN shown.
```
ProfileSync.test.ts and printer.spec.ts read the tag v1.3.0 of the profiles of the application.

Lot 167 (2.15.2, decision 173): the new key and SlicyWeb 1.0.1. The check above is done in SlicyWeb 1.0.1, after the publication of the profiles signed with the new key (check 2 below). Closure checks of Phase 17, on the PC of Noam, after latest.json 1.0.1:

```text
1. In SlicyWeb 1.0.0 installed: Help > Check For Updates: the bar announces 1.0.1; Download
   opens the page of the release v1.0.1.
2. Install SlicyWeb 1.0.1 from that page, start it, then Printer > Refresh Profiles:
   "Profiles updated (v1.3.0)."; the Sovol SV06 ACE with a model selected: no line
   "Extruder type unknown" in Settings > Recommendations.
   Failure: no bar, another version, "Profiles of the repository refused", or the line shown.
```
HelpFiles.test.ts: the version 1.0.1 of package.json is the newest section of the release notes, in the three languages.

Results (Noam, 2026-12-17, decision 174): check 1 passed (the bar of 1.0.0 announces 1.0.1, Download opens the page of the release v1.0.1); check 2 passed ("Profiles updated (v1.3.0)."; the Sovol SV06 ACE, a cube, type Enclosure, PLA and PLA+: no warning, 100/100). A first try had shown EXTRUDER_UNKNOWN: reproduced with a 1.0.1 installed over 1.0.0 and the cache of 1.0.0 (printers v1.0.1), the printer stays direct_drive from the start; only SlicyWeb 1.0.0 (its printers unknown, the new profiles refused) shows it, so the first try was most probably made in 1.0.0. Phase 17 Completed (2.15.3, lot 168).

End-to-end tests without the search at start (2.15.1, lot 166, decision 172): the folder of data of each test gets a settings.json with updates.autoCheck false (tests/e2e/fixtures.ts, E2E_PREFERENCES), so no test asks the real GitHub at start; a test that writes its own settings.json adds E2E_PREFERENCES; network.spec.ts turns the search at start on again, kept off the network by its hook and its proxy. Before, the search at start could end after the search of updates.spec.ts and remove the page of Download.

---

# IPC Security Tests

Test:

```text
Invalid IPC Payload
Missing IPC Fields
Invalid IPC Types
Unauthorized IPC Request
Unknown IPC Channel
IPC Handler Failure
Sensitive IPC Data Exposure
```

---

# Project Security Tests

Test:

```text
Corrupted WYPROJ
Invalid WYPROJ Version
Missing Project References
Invalid Scene Data
Broken Profile Links
Corrupted Auto Save
Corrupted Recovery File
```

---

# Internationalization Security Tests

Test:

```text
Invalid Translation File
Missing Translation Key
Unexpected Translation Data
Unsupported Language
Corrupted Language File
```

---



# AI VALIDATION TESTS



Purpose:



Ensure recommendations remain valid.



---



# Printer Limit Test



Verify



```text

Never Exceeds



Maximum Speed



Maximum Temperature



Maximum Acceleration

```



---



# Material Limit Test



Verify



```text

Nozzle Temperature



Bed Temperature



Cooling Limits

```



---



# Geometry Test



Verify



```text

Layer Height Compatibility



Thin Wall Handling



Overhang Handling

```



---



# Confidence Score Test



Verify



```text

Complete Data

High Confidence

Missing Data

Lower Confidence

```

# Classification Test

Verify

```text
Known Object

High Classification Confidence

Unknown Object

Lower Classification Confidence
```

---

---



# Optimization Tests



Purpose:



Verify optimizations improve results.



---



# Orientation Test



Verify



```text

Support Reduction



Improved Stability



Improved Quality

```

Phase 11 (ADR-036; AI_ENGINE_SPEC.md 1.1.0, Rules Of Version 1.1.0). Models built in the tests (no model file):

```text
Orientation search (lot 97, tests/unit/optimization_engine/):
  cube 20 mm: nothing turned, score 90, 6 orientations measured
  tower 20 x 20 x 100 mm standing (Noam: say which orientation and why):
    standing risk 80 (High), score 66; lying risk 0, score 98; the four
    sides give 98 with a turn of 90 degrees: the first of the order wins,
    the left side (-X), the tower lying along X
  tower lying: stays lying (standing: risk above 60)
  tower standing with a build volume of 50 x 50 x 200 mm: lying does not
    fit, stays standing
  cone tip down (sides beyond 60 degrees): risk 100 and supports; turned
    onto its base by a half turn around X; supportReduction 100
  plate standing on its edge: laid flat (84 to 100)
  L bracket: laid on its side (92 to 97: 5 points, applied)
  box 20 x 20 x 24 mm: 89 to 92 (3 points): kept
  T standing on its foot: turned, supports no longer needed
  open vases standing (diameter 30 x 100 mm and 80 x 120 mm; Noam: stay
    standing, vase mode): kept (upside down, the inner bottom becomes a
    ceiling; lying, the wall overhangs)
  open vase lying: stood up again, opening at the top
  figurine of 40 x 20 x 50 mm on a base, arms along the body, hands
    forward (Noam: show the result; finish quality not measured): stays
    standing: 42 (supports under the arms and the hands, risk 15); lying
    on a side or on its face 39 at best, on its back risk 100: nothing
    gains 5 points
  sphere: risk 100 in every orientation, nothing turned
  same object twice: same result
  the orientation applied, then analyzed: the same overhangs, risk and
    height as measured by the search
  candidates: the 6 axes first; a slanted face of the hull (wedge) is a
    candidate (turn of 135 degrees); the top brought down by a half turn
    around X
  Reliability Rules: risk 100, outside the build volume, risk above 60
    when the current risk is not
  OptimizationSchema strict; OPT_002 (empty mesh, transform or build
    volume that cannot be used); Web Worker: copy transferred, worker
    terminated, search dropped (AbortSignal)

Interface (lot 98, end-to-end): Tools > Optimize Orientation and the
  button Optimize enabled with an object; a tower turned, the message of
  the result, one history action (Ctrl+Z gives back the orientation),
  analysis and recommendation computed again; a cube: "already the best"
  (tests/e2e/optimization.spec.ts, 2 tests)
Interface (lot 98, tests/unit/services/OptimizationService.test.ts): the
  selected objects or all; one action OPTIMIZATION for all the objects
  turned, none when nothing is turned; Undo and Redo; position X and Y
  kept, the object on the plate; lines in the order of the scene; build
  volume of the printer; OPT_002 for one object, the others applied; a
  search dropped (object removed or turned during or after its search);
  never applied during a gesture; one search at a time

Closure (lot 99): the models of Noam; duration for 1 million triangles
  (PERFORMANCE_SPEC.md, Optimization Performance)
```

Material Usage Test and Print Time Optimization Test: Phase 15 (ADR-036 D1), after the estimation of Phase 12.

---

# Material Usage Test



Verify



```text

Reduced Material



No Reliability Loss

```



---



# Print Time Optimization Test

Phase 15 (2.5.0, lot 123, ADR-041; AI_ENGINE_SPEC.md 1.2.0): tests/unit/recommendation_engine/PrintSettings.test.ts, cube of 20 mm with Prusa MK4S and Prusament PLA, Automatic (Balanced): Draft first, a gain of time of 45 to 49 % and of material of 29 to 33 %; every proposal gains at least 5 % of time or material; sorted by time; never Vase, Flexible nor the current preset; a strength preset never loses walls nor infill; Custom settings propose their preset again; no estimation, no result.



Verify



```text

Reduced Time



No Safety Violation

```



---



# USER ACCEPTANCE TESTING



Purpose:



Validate real-world usability.



---



# Beginner User Tests



Verify



```text

Import Easily



Find Settings



Generate Recommendations

```



---



# Advanced User Tests



Verify



```text

Modify Settings



Override Recommendations



Export Profiles

```



---



# Professional User Tests



Verify



```text

Consistent Results



Reliable Calculations



Stable Performance

```



---



# TEST REPORT FORMAT



Every test execution must include:



```text

Test ID



Module



Result



Execution Date



Tester



Notes

```



---



# Test Result Types



```text

PASS



FAIL



BLOCKED



SKIPPED

```



---



# Release Criteria



A release may proceed only if:



```text

All Critical Tests Pass

No Critical Bugs

No Data Loss

No Security Issues

No Invalid AI Recommendations

```



---



# Critical Fail Conditions



Release must be blocked if:



```text

Project Corruption



Data Loss



Invalid Recommendations



Import Failure



Crash During Normal Operations

```



---



# Automated Testing Goals



Target Coverage



```text

Unit Tests > 80%



Critical Services > 90%



AI Engine > 90%

```



---



# Manual Testing Requirements



Required Before Release



```text

GUI Review



Import Review



Analysis Review



Recommendation Review



Performance Review

```



---



# Golden Rule



If a feature is not tested, it must be considered unstable.



No exception.



---



# End Of Document

