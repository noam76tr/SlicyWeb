# SlicyWeb Release Notes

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
