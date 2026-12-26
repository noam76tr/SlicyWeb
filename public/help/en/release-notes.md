# SlicyWeb Release Notes

## SlicyWeb 1.2.0 {#v1.2.0}

Released in December 2026.

- Nothing left to set in the slicer: SlicyWeb gives OrcaSlicer, Bambu Studio, PrusaSlicer and Cura everything each part needs; in the slicer, you only slice. OrcaSlicer and Bambu Studio: one filament file to import, no process profile. Cura: one profile per printer, filament and layer height, imported once (the export says when to import it again). PrusaSlicer: no values to copy by hand.
- Your settings are not changed: the export window says what SlicyWeb adds in your slicer, where to save your own settings first, and shows the steps in a box.
- Targeted supports: SlicyWeb finds where each part needs a support (steep overhangs, and every point that starts in the air, however small). The Supports button shows them in green; a click on a zone adds or removes it. They go to the slicer as painted supports (blockers in Cura).
- Expert settings, computed for each part: seam in a corner or at the back, finer layers on gentle slopes and curves, ironing of a flat top, more walls where a part is thin or narrow, a slower outer wall for a small part.
- Optimize Orientation also looks at the surfaces: fewer support marks and stair steps, a large flat face on the plate or at the top, and vertical round holes for a mechanical part.
- Seen from below, the plate becomes transparent: you see the face underneath the parts.
- File > Import… (Ctrl+I) opens STL and 3MF files together.
- Printer profiles v1.4.0: values added for 17 printers (speeds, temperatures, materials advised by the manufacturer), among them the Elegoo Neptune 4 printers, the UltiMaker S printers, the BIQU B1 and the Snapmaker J1.
- Projects are saved in WYPROJ 3.1.0 (your supports); SlicyWeb 1.1.0 cannot open them: install 1.2.0 on every computer you use.

## SlicyWeb 1.1.0 {#v1.1.0}

Released in December 2026.

- SlicyWeb online: SlicyWeb also works in a browser on a computer, without installing it, at https://slicyweb.pages.dev/ (Chrome and Edge 137 or later; Firefox 129 or later and Safari 17 or later, with limits). The same program: your models and projects never leave your browser. See Help > Manual, SlicyWeb online and Privacy.
- One user licence for Windows and the site (text version 2).
- Help > About gives the address of SlicyWeb online.
- Refresh Profiles is faster: when the profiles are up to date, only their lists are read; files are downloaded 6 at a time.

## SlicyWeb 1.0.1 {#v1.0.1}

Released in December 2026.

- Profile updates: SlicyWeb checks the profiles with a new signature key. Install 1.0.1 to keep receiving new profiles: SlicyWeb 1.0.0 refuses them and keeps the profiles it has.
- Printers: the type of extruder is now known for 12 more printers (direct drive), from the pages of their manufacturers: Bambu Lab P1S, Creality K2 and K2 Pro, Elegoo Neptune 4 and Neptune 4 Max, Raise3D Pro3 and Pro3 Plus, Snapmaker J1 and U1, Sovol SV06 ACE, SV08 MAX and Zero. Their retraction is exported. For 12 printers, the type of extruder is still not published by the manufacturer.
- Check For Updates: when two searches end in a different order, the bar keeps the result of the last one asked.

## SlicyWeb 1.0.0 {#v1.0.0}

Released in December 2026.

### What SlicyWeb 1.0 does

SlicyWeb prepares your 3D prints before the slicer. You choose your printer, your material and your filament from checked profiles, updated over the Internet and signed. You import STL and 3MF models, several plates included, and place them on the plate. SlicyWeb analyzes each object: overhangs, bridges, thin walls, stability and mesh. It recognizes the type of object and recommends for each one a preset and complete settings. It estimates the time, the filament and the cost, and can optimize the orientation, the time and the material. You can change each setting and keep your own presets. SlicyWeb exports the plate to Cura, OrcaSlicer, PrusaSlicer and Bambu Studio, with the steps to follow in the slicer. The .wyproj projects keep all your work, with a recovery copy after a crash. The interface is in English, French and Hebrew.

### Known limits

- The installer is not signed: Windows may show "Windows protected your PC" (see Help > Documentation, "Install SlicyWeb").
- SlicyWeb 1.0 works on Windows 10 and 11 (64-bit) only.
- The estimates of time, filament and cost are indicative; the slicer gives the final values.
- For 24 printers, the type of extruder is not published by the manufacturer: the retraction is not exported, the one of the slicer is kept.
- PrusaSlicer: the settings of the whole plate are set by hand (the list is shown after the export).
- New versions do not install by themselves: SlicyWeb opens their download page.
