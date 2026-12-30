# Slicer Profile Names

Where the names of the slicer profiles of data/templates/ were read, and when (SLICER_EXPORT_SPEC.md 2.3.0, Slicer Profile Names; lot 117, Cura in lot 118, PrusaSlicer in lot 119).

Only the names are kept, as references to the profiles installed with each slicer. No value of a slicer profile is copied (PASSATION.md decision 47). KI-023 (legal advice) covers these names and the Application mark of the 3MF files.

## Sources

| Slicer | Source | Read on |
|--------|--------|---------|
| OrcaSlicer | github.com/SoftFever/OrcaSlicer, tag v2.5.2, resources/profiles/ (vendors Anycubic, Artillery, BBL, BIQU, Creality, Elegoo, Flashforge, Prusa, Qidi, Raise3D, Snapmaker, Sovol, UltiMaker, OrcaFilamentLibrary) | 2026-11-29 |
| Bambu Studio | github.com/bambulab/BambuStudio, branch master (version 02.09.02.62), resources/profiles/ (vendors BBL, Creality, Anycubic, Elegoo, Prusa, Qidi; no profile of the other brands of SlicyWeb) | 2026-11-29 |
| PrusaSlicer | github.com/prusa3d/PrusaSlicer, tag version_2.9.2, src/libslic3r/PrintConfig.cpp and PrintConfig.hpp (the names of the settings of each object), src/libslic3r/Format/3mf.cpp (the 3MF), src/slic3r/GUI/Plater.cpp and src/libslic3r/PresetBundle.cpp (import and profiles) | 2026-12-01 |
| Cura | github.com/Ultimaker/Cura, tag 5.13.0, resources/definitions/ and resources/quality/ (the printers, their quality definition, their qualities; their plate size only to say whether the objects are shifted) | 2026-11-29 |

## How A Name Was Chosen

```text
printer    the system printer profile (instantiation true) whose name is
           the brand and the model of the SlicyWeb printer followed by
           "0.4 nozzle" (one nozzle of 0.4 mm); none when the name is
           not clear (other model name, several nozzles, several heads)
process    the default process profile of that printer
           (default_print_profile); when it does not exist in the
           slicer, the only 0.20 mm process profile made for it
filament   for each family, the system filament profile named
           "Generic <family>" or "Generic <family> @..." made for that
           printer (compatible_printers); otherwise the one made for
           every printer (Generic <family> @System in OrcaSlicer); none
           when the slicer has neither
```

Lot 190 (Phase 20 subject 2, ADR-050, decision 13 of lot 189): the 8 printers of the profiles v1.5.0 were looked for in the code of each slicer on 2026-12-28 (OrcaSlicer 2.5.2, Bambu Studio master 02.09.00.89 of 2026-12-21, Cura 5.13.0), with the same rule, except one change: a printer with several nozzles or heads is now taken when its profile has exactly the name of the brand and the model followed by "0.4 nozzle" (one name for all its nozzles in the slicer; the slicer chooses the nozzle of each filament). This change also gives a name to bambu_h2c. When the printer has no default_print_profile of its own, the one of its printer model is taken (Bambu Lab H2D: "Bambu Lab H2D" in BBL/machine).

Lot 191 (Phase 20 subject 3, ADR-050, decision 202 of Noam): the temperature of the bed is written for every type of plate of each slicer, read in the code on 2026-12-30 (PrintConfig.cpp, the options ending in plate_temp and plate_temp_initial_layer). OrcaSlicer 2.5.2: 6 plates (supertack, cool, textured_cool, eng, hot, textured), all already in bambu_family/mapping.json. Bambu Studio master 9d78c04: 6 plates (cool, eng, hot, textured, supertack, effect = 3D Effect plate); effect_plate_temp and effect_plate_temp_initial_layer were missing and are added (mapping 1.2.0, profiles v1.5.2). A plate without a temperature in the filament profile reads 0 in the slicer, and OrcaSlicer then refuses to slice with the message "Plate 1: … is not suggested for use printing filament …" (Plater.cpp). No value is copied from a slicer (decision 47): each plate gets the bed temperature of the SlicyWeb filament.

A printer without a name gives the warning EXP_016 (the objects and their own settings are exported, the common settings are not). A family without a filament name gives the same warning for the filament.

## OrcaSlicer

65 printers of SlicyWeb have a name in OrcaSlicer (58 in lot 117, 7 added in lot 190).

| SlicyWeb printer | Printer profile | Process profile | Filaments |
|------------------|-----------------|-----------------|-----------|
| anycubic_kobra2_max | Anycubic Kobra 2 Max 0.4 nozzle | 0.20mm Standard @Anycubic Kobra 2 Max 0.4 nozzle | PLA: Generic PLA @System, PETG: Generic PETG @System, ABS: Generic ABS @System, ASA: Generic ASA @System, TPU: Generic TPU @System |
| anycubic_kobra2_neo | Anycubic Kobra 2 Neo 0.4 nozzle | 0.20mm Standard @Anycubic Kobra 2 Neo 0.4 nozzle | PLA: Generic PLA @System, PETG: Generic PETG @System, ABS: Generic ABS @System, ASA: Generic ASA @System, TPU: Generic TPU @System |
| anycubic_kobra2_plus | Anycubic Kobra 2 Plus 0.4 nozzle | 0.20mm Standard @Anycubic Kobra 2 Plus 0.4 nozzle | PLA: Generic PLA @System, PETG: Generic PETG @System, ABS: Generic ABS @System, ASA: Generic ASA @System, TPU: Generic TPU @System |
| anycubic_kobra2_pro | Anycubic Kobra 2 Pro 0.4 nozzle | 0.16mm Optimal @Anycubic Kobra 2 Pro 0.4 nozzle | PLA: Generic PLA @System, PETG: Generic PETG @System, ABS: Generic ABS @System, ASA: Generic ASA @System, TPU: Generic TPU @System |
| anycubic_kobra3 | Anycubic Kobra 3 0.4 nozzle | 0.16mm Optimal @Anycubic Kobra 3 0.4 nozzle | PLA: Generic PLA @Anycubic, PETG: Generic PETG @Anycubic, ABS: Generic ABS @Anycubic Kobra 3 0.4 nozzle, ASA: Generic ASA @Anycubic, TPU: Generic TPU @Anycubic Kobra 3 0.4 nozzle |
| anycubic_kobra3_max | Anycubic Kobra 3 Max 0.4 nozzle | 0.20mm Standard @Anycubic Kobra 3 Max 0.4 nozzle | PLA: Generic PLA @Anycubic, PETG: Generic PETG @Anycubic, ABS: Generic ABS @Anycubic, ASA: Generic ASA @Anycubic, TPU: Generic TPU @Anycubic |
| anycubic_kobra3_v2 | Anycubic Kobra 3 V2 0.4 nozzle | 0.20mm Standard @Anycubic Kobra 3 V2 0.4 nozzle | PLA: Generic PLA @System, PETG: Generic PETG @System, ABS: Generic ABS @System, ASA: Generic ASA @System, TPU: Generic TPU @System |
| anycubic_kobra_s1 | Anycubic Kobra S1 0.4 nozzle | 0.20mm Standard @Anycubic Kobra S1 0.4 nozzle | PLA: Generic PLA @System, PETG: Generic PETG @System, ABS: Generic ABS @System, ASA: Generic ASA @System, TPU: Generic TPU @System |
| anycubic_kobra_s1_max | Anycubic Kobra S1 Max 0.4 nozzle | 0.20mm Standard @Anycubic Kobra S1 Max 0.4 nozzle | PLA: Generic PLA @System, PETG: Generic PETG @Anycubic Kobra S1 Max 0.4 nozzle, ABS: Generic ABS @System, ASA: Generic ASA @System, TPU: Generic TPU @System |
| anycubic_kobra_x | Anycubic Kobra X 0.4 nozzle | 0.20mm Standard @Anycubic Kobra X | PLA: Generic PLA @System, PETG: Generic PETG @Anycubic Kobra X 0.4 nozzle, ABS: Generic ABS @System, ASA: Generic ASA @System, TPU: Generic TPU @System |
| artillery_sidewinder_x4_plus | Artillery Sidewinder X4 Plus 0.4 nozzle | 0.20mm Standard @Artillery X4Plus 0.4 nozzle | PLA: Generic PLA @System, PETG: Generic PETG @System, ABS: Generic ABS @System, ASA: Generic ASA @System, TPU: Generic TPU @System |
| artillery_sidewinder_x4_pro | Artillery Sidewinder X4 Pro 0.4 nozzle | 0.20mm Standard @Artillery X4Pro 0.4 nozzle | PLA: Generic PLA @System, PETG: Generic PETG @System, ABS: Generic ABS @System, ASA: Generic ASA @System, TPU: Generic TPU @System |
| bambu_a1 | Bambu Lab A1 0.4 nozzle | 0.20mm Standard @BBL A1 | PLA: Generic PLA @BBL A1, PETG: Generic PETG @BBL A1, ABS: Generic ABS @BBL A1, ASA: Generic ASA @BBL A1, TPU: Generic TPU @BBL A1 |
| bambu_a1_mini | Bambu Lab A1 mini 0.4 nozzle | 0.20mm Standard @BBL A1M | PLA: Generic PLA @BBL A1M, PETG: Generic PETG @BBL A1M, ABS: Generic ABS @System, ASA: Generic ASA @System, TPU: Generic TPU @BBL A1M |
| bambu_h2c | Bambu Lab H2C 0.4 nozzle | 0.20mm Standard @BBL H2C | PLA: Generic PLA @BBL H2C 0.4 nozzle, PETG: Generic PETG @BBL H2C 0.4 nozzle, ABS: Generic ABS @BBL H2C 0.4 nozzle, ASA: Generic ASA @BBL H2C 0.4 nozzle, TPU: Generic TPU @BBL H2C 0.4 nozzle |
| bambu_h2d | Bambu Lab H2D 0.4 nozzle | 0.20mm Standard @BBL H2D | PLA: Generic PLA @BBL H2D, PETG: Generic PETG @BBL H2D, ABS: Generic ABS @BBL H2D, ASA: Generic ASA @BBL H2D, TPU: Generic TPU @BBL H2D |
| bambu_h2s | Bambu Lab H2S 0.4 nozzle | 0.20mm Standard @BBL H2S | PLA: Generic PLA @BBL H2S, PETG: Generic PETG @BBL H2S, ABS: Generic ABS @BBL H2S 0.4 nozzle, ASA: Generic ASA @BBL H2S 0.4 nozzle, TPU: Generic TPU @BBL H2S |
| bambu_p1p | Bambu Lab P1P 0.4 nozzle | 0.20mm Standard @BBL P1P | PLA: Generic PLA @BBL P1P, PETG: Generic PETG @BBL P1P, ABS: Generic ABS @BBL P1P, ASA: Generic ASA @BBL P1P, TPU: Generic TPU @BBL P1P |
| bambu_p1s | Bambu Lab P1S 0.4 nozzle | 0.20mm Standard @BBL X1C | PLA: Generic PLA, PETG: Generic PETG, ABS: Generic ABS, ASA: Generic ASA, TPU: Generic TPU |
| bambu_p2s | Bambu Lab P2S 0.4 nozzle | 0.20mm Standard @BBL P2S | PLA: Generic PLA @BBL P2S, PETG: Generic PETG @BBL P2S, ABS: Generic ABS @BBL P2S, ASA: Generic ASA @BBL P2S, TPU: Generic TPU @BBL P2S |
| bambu_x1c | Bambu Lab X1 Carbon 0.4 nozzle | 0.20mm Standard @BBL X1C | PLA: Generic PLA, PETG: Generic PETG, ABS: Generic ABS, ASA: Generic ASA, TPU: Generic TPU |
| biqu_b1 | BIQU B1 (0.4 nozzle) | 0.20mm Standard @BIQU B1 (0.4 nozzle) | PLA: Generic PLA @System, PETG: Generic PETG @System, ABS: Generic ABS @System, ASA: Generic ASA @System, TPU: Generic TPU @System |
| biqu_bx | BIQU BX (0.4 nozzle) | 0.20mm Standard @BIQU BX (0.4 nozzle) | PLA: Generic PLA @System, PETG: Generic PETG @System, ABS: Generic ABS @System, ASA: Generic ASA @System, TPU: Generic TPU @System |
| biqu_hurakan | BIQU Hurakan (0.4 nozzle) | 0.20mm Standard @BIQU Hurakan (0.4 nozzle) | PLA: Generic PLA @System, PETG: Generic PETG @System, ABS: Generic ABS @System, ASA: Generic ASA @System, TPU: Generic TPU @System |
| creality_ender3_neo | Creality Ender-3 Neo 0.4 nozzle | 0.20mm Standard @Creality Ender-3 Neo 0.4 nozzle | PLA: Generic PLA @Ender-3 Neo-all, PETG: Generic PETG @Ender-3 Neo-all, ABS: Generic ABS @Ender-3 Neo-all, ASA: Generic ASA @System, TPU: Generic TPU @System |
| creality_ender3_pro | Creality Ender-3 Pro 0.4 nozzle | 0.20mm Standard @Creality Ender3 Pro 0.4 | PLA: Generic PLA @Creality, PETG: Generic PETG @Creality, ABS: Generic ABS @Creality, ASA: Generic ASA @Creality, TPU: Generic TPU @System |
| creality_ender3_s1 | Creality Ender-3 S1 0.4 nozzle | 0.20mm Standard @Creality Ender3S1 | PLA: Generic PLA @Creality, PETG: Generic PETG @Creality, ABS: Generic ABS @Creality, ASA: Generic ASA @Creality, TPU: Generic TPU @Creality |
| creality_ender3_s1_pro | Creality Ender-3 S1 Pro 0.4 nozzle | 0.20mm Standard @Creality Ender3S1Pro | PLA: Generic PLA @Creality, PETG: Generic PETG @Creality, ABS: Generic ABS @Creality, ASA: Generic ASA @Creality, TPU: Generic TPU @Creality |
| creality_ender3_v2 | Creality Ender-3 V2 0.4 nozzle | 0.20mm Standard @Creality Ender3V2 | PLA: Generic PLA @Creality, PETG: Generic PETG @Creality, ABS: Generic ABS @Ender-3 V2-all, ASA: Generic ASA @Creality, TPU: Generic TPU @System |
| creality_ender3_v2_neo | Creality Ender-3 V2 Neo 0.4 nozzle | 0.20mm Standard @Creality Ender3V2Neo | PLA: Generic PLA @Creality, PETG: Generic PETG @Creality, ABS: Generic ABS @Creality, ASA: Generic ASA @Creality, TPU: Generic TPU @System |
| creality_ender3_v3 | Creality Ender-3 V3 0.4 nozzle | 0.20mm Standard @Creality Ender-3 V3 | PLA: Generic PLA @Ender-3 V3-all, PETG: Generic PETG @Ender-3 V3-all, ABS: Generic ABS @Creality Ender-3V3-all, ASA: Generic ASA @Creality Ender-3V3-all, TPU: Generic TPU @Ender-3 V3-all |
| creality_ender3_v3_ke | Creality Ender-3 V3 KE 0.4 nozzle | 0.20mm Standard @Creality Ender3V3KE | PLA: Generic PLA @Creality Ender-3V3-all, PETG: Generic PETG @Creality Ender-3V3-all, ABS: Generic ABS @Creality Ender-3V3-all, ASA: Generic ASA @Creality Ender-3V3-all, TPU: Generic TPU @Creality Ender-3V3-all |
| creality_ender3_v3_plus | Creality Ender-3 V3 Plus 0.4 nozzle | 0.20mm Standard @Creality Ender-3 V3 Plus | PLA: Generic PLA @Ender-3 V3 Plus-all, PETG: Generic PETG @Ender-3 V3 Plus-all, ABS: Generic ABS @Ender-3 V3 Plus-all, ASA: Generic ASA @Ender-3 V3 Plus-all, TPU: Generic TPU @Ender-3 V3 Plus-all |
| creality_ender3_v3_se | Creality Ender-3 V3 SE 0.4 nozzle | 0.20mm Standard @Creality Ender3V3SE 0.4 | PLA: Generic PLA @Creality Ender-3V3-all, PETG: Generic PETG @Ender-3 V3 SE-all, ABS: Generic ABS @Creality Ender-3V3-all, ASA: Generic ASA @Creality Ender-3V3-all, TPU: Generic TPU @Ender-3 V3 SE-all |
| creality_ender3_v4 | Creality Ender-3 V4 0.4 nozzle | 0.20mm Standard @Creality Ender-3 V4 0.4 nozzle | PLA: Generic PLA @Ender-3 V4-all, PETG: Generic PETG @Ender-3 V4-all, ABS: Generic ABS @Ender-3 V4-all, ASA: Generic ASA @System, TPU: Generic TPU @Ender-3 V4-all |
| creality_ender5_max | Creality Ender-5 Max 0.4 nozzle | 0.2mm Standard @Creality Ender-5 Max 0.4 nozzle | PLA: Generic PLA @Creality Ender-5Max-all, PETG: Generic PETG @Creality Ender-5Max-all, ABS: Generic ABS @Creality Ender-5Max-all, ASA: Generic ASA @Creality Ender-5Max-all, TPU: Generic TPU @Creality Ender-5Max-all |
| creality_hi | Creality Hi 0.4 nozzle | 0.20mm Standard @Creality Hi | PLA: Generic PLA @Creality Hi-all, PETG: Generic PETG @Hi-all, ABS: Generic ABS @Hi-all, ASA: Generic ASA @Creality Hi-all, TPU: Generic TPU @Creality Hi-all |
| creality_k1 | Creality K1 (0.4 nozzle) | 0.20mm Standard @Creality K1 (0.4 nozzle) | PLA: Generic PLA @Creality, PETG: Generic PETG @Creality, ABS: Generic ABS @Creality, ASA: Generic ASA @Creality, TPU: Generic TPU @Creality |
| creality_k1_max | Creality K1 Max (0.4 nozzle) | 0.20mm Standard @Creality K1Max (0.4 nozzle) | PLA: Generic PLA @Creality, PETG: Generic PETG @Creality, ABS: Generic ABS @Creality, ASA: Generic ASA @Creality, TPU: Generic TPU @Creality |
| creality_k1_se | Creality K1 SE 0.4 nozzle | 0.20mm Standard @Creality K1 SE | PLA: Generic PLA @K1 SE-all, PETG: Generic PETG @K1 SE-all, ABS: Generic ABS @K1 SE-all, ASA: Generic ASA @K1 SE-all, TPU: Generic TPU @K1 SE-all |
| creality_k1c | Creality K1C 0.4 nozzle | 0.20mm Standard @Creality K1C | PLA: Generic PLA @K1C-all, PETG: Generic PETG @K1C-all, ABS: Generic ABS @K1C-all, ASA: Generic ASA @K1C-all, TPU: Generic TPU @K1C-all |
| creality_k2 | Creality K2 0.4 nozzle | 0.20mm Standard @Creality K2 0.4 nozzle | PLA: Generic PLA @K2-all, PETG: Generic PETG @K2-all, ABS: Generic ABS @K2-all, ASA: Generic ASA @K2-all, TPU: Generic TPU @K2-all |
| creality_k2_plus | Creality K2 Plus 0.4 nozzle | 0.16mm Optimal @Creality K2 Plus 0.4 nozzle | PLA: Generic PLA @K2 Plus-all, PETG: Generic PETG @K2 Plus-all, ABS: Generic ABS @K2 Plus-all, ASA: Generic ASA @K2 Plus-all, TPU: Generic TPU @K2 Plus-all |
| creality_k2_pro | Creality K2 Pro 0.4 nozzle | 0.20mm Standard @Creality K2 Pro 0.4 nozzle | PLA: Generic PLA @K2 Pro-all, PETG: Generic PETG @K2 Pro-all, ABS: Generic ABS @K2 Pro-all, ASA: Generic ASA @K2 Pro-all, TPU: Generic TPU @K2 Pro-all |
| creality_k2_se | Creality K2 SE 0.4 nozzle | 0.20mm Standard @Creality K2 SE 0.4 nozzle | PLA: Generic PLA @K2 SE-all, PETG: Generic PETG @K2 SE-all, ABS: Generic ABS @K2 SE-all, ASA: Generic ASA @K2 SE-all, TPU: Generic TPU @K2 SE-all |
| creality_sparkx_i7 | Creality SPARKX i7 0.4 nozzle | 0.20mm Standard @Creality SPARKX i7 0.4 nozzle | PLA: Generic PLA @SPARKX i7-all, PETG: Generic PETG @SPARKX i7-all, ABS: Generic ABS @System, ASA: Generic ASA @System, TPU: Generic TPU @SPARKX i7-all |
| elegoo_centauri_carbon | Elegoo Centauri Carbon 0.4 nozzle | 0.20mm Standard @Elegoo CC 0.4 nozzle | PLA: Generic PLA @Elegoo Centauri, PETG: Generic PETG @System, ABS: Generic ABS @Elegoo Centauri, ASA: Generic ASA @System, TPU: Generic TPU @System |
| elegoo_centauri_carbon_2 | Elegoo Centauri Carbon 2 0.4 nozzle | 0.20mm Standard @Elegoo CC2 0.4 nozzle | PLA: Generic PLA @Elegoo Centauri, PETG: Generic PETG @System, ABS: Generic ABS @Elegoo Centauri, ASA: Generic ASA @System, TPU: Generic TPU @System |
| elegoo_neptune4 | Elegoo Neptune 4 0.4 nozzle | 0.20mm Standard @Elegoo N4 0.4 nozzle | PLA: Generic PLA @Elegoo, PETG: Generic PETG @Elegoo, ABS: Generic ABS @Elegoo, ASA: Generic ASA @Elegoo, TPU: Generic TPU @System |
| elegoo_neptune4_max | Elegoo Neptune 4 Max 0.4 nozzle | 0.20mm Standard @Elegoo N4Max 0.4 nozzle | PLA: Generic PLA @Elegoo, PETG: Generic PETG @Elegoo, ABS: Generic ABS @Elegoo, ASA: Generic ASA @Elegoo, TPU: Generic TPU @System |
| elegoo_neptune4_plus | Elegoo Neptune 4 Plus 0.4 nozzle | 0.20mm Standard @Elegoo N4Plus 0.4 nozzle | PLA: Generic PLA @Elegoo, PETG: Generic PETG @Elegoo, ABS: Generic ABS @Elegoo, ASA: Generic ASA @Elegoo, TPU: Generic TPU @System |
| elegoo_neptune4_pro | Elegoo Neptune 4 Pro 0.4 nozzle | 0.20mm Standard @Elegoo N4Pro 0.4 nozzle | PLA: Generic PLA @Elegoo, PETG: Generic PETG @Elegoo, ABS: Generic ABS @Elegoo, ASA: Generic ASA @Elegoo, TPU: Generic TPU @System |
| elegoo_orangestorm_giga | Elegoo OrangeStorm Giga 0.4 nozzle | 0.20mm Standard @Elegoo Giga 0.4 nozzle | PLA: Generic PLA @System, PETG: Generic PETG @System, ABS: Generic ABS @System, ASA: Generic ASA @System, TPU: Generic TPU @System |
| flashforge_ad5x | Flashforge AD5X 0.4 nozzle | 0.20mm Standard @FF AD5X | PLA: Generic PLA @Flashforge, PETG: Generic PETG @Flashforge, ABS: Generic ABS @Flashforge, ASA: Generic ASA @Flashforge, TPU: Generic TPU @System |
| flashforge_adventurer_5m | Flashforge Adventurer 5M 0.4 Nozzle | 0.20mm Standard @Flashforge AD5M 0.4 Nozzle | PLA: Generic PLA @Flashforge, PETG: Generic PETG @Flashforge, ABS: Generic ABS @Flashforge, ASA: Generic ASA @Flashforge, TPU: Generic TPU @Flashforge |
| flashforge_adventurer_5m_pro | Flashforge Adventurer 5M Pro 0.4 Nozzle | 0.20mm Standard @Flashforge AD5M Pro 0.4 Nozzle | PLA: Generic PLA @Flashforge, PETG: Generic PETG @Flashforge, ABS: Generic ABS @Flashforge, ASA: Generic ASA @Flashforge, TPU: Generic TPU @Flashforge |
| flashforge_guider_3_ultra | Flashforge Guider 3 Ultra 0.4 Nozzle | 0.20mm Standard @Flashforge G3U 0.4 Nozzle | PLA: Generic PLA @Flashforge G3U, PETG: Generic PETG @Flashforge G3U, ABS: Generic ABS @Flashforge G3U, ASA: Generic ASA @Flashforge G3U, TPU: Generic TPU @System |
| qidi_q1_pro | Qidi Q1 Pro 0.4 nozzle | 0.20mm Standard @Qidi Q1 Pro | PLA: Generic PLA @Qidi Q1 Pro 0.4 nozzle, PETG: Generic PETG @Qidi Q1 Pro 0.4 nozzle, ABS: Generic ABS @Qidi Q1 Pro 0.4 nozzle, ASA: Generic ASA @Qidi Q1 Pro 0.4 nozzle, TPU: Generic TPU @Qidi Q1 Pro 0.4 nozzle |
| qidi_q2 | Qidi Q2 0.4 nozzle | 0.20mm Standard @Qidi Q2 | PLA: Generic PLA @Qidi Q2 0.4 nozzle, PETG: Generic PETG @Qidi Q2 0.4 nozzle, ABS: Generic ABS @Qidi Q2 0.4 nozzle, ASA: Generic ASA @System, TPU: Generic TPU @System |
| qidi_q2c | Qidi Q2C 0.4 nozzle | 0.20mm Standard @Qidi Q2C | PLA: Generic PLA @Qidi Q2C 0.4 nozzle, PETG: Generic PETG @Qidi Q2C 0.4 nozzle, ABS: Generic ABS @Qidi Q2C 0.4 nozzle, ASA: Generic ASA @System, TPU: Generic TPU @System |
| sovol_sv06_ace | Sovol SV06 ACE 0.4 nozzle | 0.20mm Standard @Sovol SV06 ACE | PLA: Generic PLA @Sovol SV06 ACE, PETG: Generic PETG @Sovol SV06 ACE, ABS: Generic ABS @Sovol SV06 ACE, ASA: Generic ASA @System, TPU: Generic TPU @Sovol SV06 ACE |
| sovol_sv06_plus_ace | Sovol SV06 Plus ACE 0.4 nozzle | 0.20mm Standard @Sovol SV06 Plus ACE | PLA: Generic PLA @Sovol SV06 Plus ACE, PETG: Generic PETG @Sovol SV06 Plus ACE, ABS: Generic ABS @Sovol SV06 Plus ACE, ASA: Generic ASA @System, TPU: Generic TPU @Sovol SV06 Plus ACE |
| sovol_sv08 | Sovol SV08 0.4 nozzle | 0.20mm Standard @Sovol SV08 0.4 nozzle | PLA: Generic PLA @Sovol SV08, PETG: Generic PETG @Sovol SV08, ABS: Generic ABS @Sovol SV08, ASA: Generic ASA @System, TPU: Generic TPU @Sovol SV08 |
| sovol_sv08_max | Sovol SV08 MAX 0.4 nozzle | 0.20mm Standard @Sovol SV08 MAX 0.4 nozzle | PLA: Generic PLA @Sovol SV08 MAX, PETG: Generic PETG @Sovol SV08 MAX, ABS: Generic ABS @Sovol SV08 MAX, ASA: Generic ASA @System, TPU: Generic TPU @Sovol SV08 MAX |
| sovol_zero | Sovol Zero 0.4 nozzle | 0.20mm Standard @Sovol Zero 0.4 nozzle | PLA: Generic PLA @Sovol Zero, PETG: Generic PETG @Sovol Zero, ABS: Generic ABS @Sovol Zero, ASA: Generic ASA @System, TPU: Generic TPU @Sovol Zero |

Without a name in OrcaSlicer (EXP_016):

```text
anycubic_kobra4                  no printer profile under this name in OrcaSlicer 2.5.2
flashforge_creator_5             no printer profile of 0.4 mm with one nozzle under this name
flashforge_creator_5_pro         no printer profile of 0.4 mm with one nozzle under this name
makerbot_sketch_sprint           no printer profile of 0.4 mm with one nozzle under this name
prusa_core_one_l_plus            no printer profile of 0.4 mm with one nozzle under this name
prusa_core_one_plus              no printer profile of 0.4 mm with one nozzle under this name
prusa_mini_plus                  no printer profile of 0.4 mm with one nozzle under this name
prusa_mk4s                       no process profile found for this printer
prusa_xl_plus                    no printer profile of 0.4 mm with one nozzle under this name
prusa_xl_plus_5_toolhead         profiles "Prusa XL 5T" only (without "+")
qidi_max4                        no printer profile of 0.4 mm with one nozzle under this name
qidi_plus4                       no printer profile of 0.4 mm with one nozzle under this name
qidi_plus5                       no printer profile of 0.4 mm with one nozzle under this name
raise3d_pro3                     no printer profile of 0.4 mm with one nozzle under this name
raise3d_pro3_plus                no printer profile of 0.4 mm with one nozzle under this name
snapmaker_j1                     no printer profile of 0.4 mm with one nozzle under this name
snapmaker_u1                     no printer profile of 0.4 mm with one nozzle under this name
ultimaker_factor_4_plus          no printer profile of 0.4 mm with one nozzle under this name
ultimaker_s5                     no printer profile of 0.4 mm with one nozzle under this name
ultimaker_s6                     no printer profile of 0.4 mm with one nozzle under this name
ultimaker_s7                     no printer profile of 0.4 mm with one nozzle under this name
ultimaker_s8                     no printer profile of 0.4 mm with one nozzle under this name
```

## Bambu Studio

23 printers of SlicyWeb have a name in Bambu Studio (19 in lot 117, 4 added in lot 190).

| SlicyWeb printer | Printer profile | Process profile | Filaments |
|------------------|-----------------|-----------------|-----------|
| bambu_a1 | Bambu Lab A1 0.4 nozzle | 0.20mm Standard @BBL A1 | PLA: Generic PLA @BBL A1, PETG: Generic PETG @BBL A1, ABS: Generic ABS @BBL A1, ASA: Generic ASA @BBL A1, TPU: Generic TPU @BBL A1 |
| bambu_a1_mini | Bambu Lab A1 mini 0.4 nozzle | 0.20mm Standard @BBL A1M | PLA: Generic PLA @BBL A1M, PETG: Generic PETG @BBL A1M, TPU: Generic TPU @BBL A1M (none for ABS, ASA) |
| bambu_h2c | Bambu Lab H2C 0.4 nozzle | 0.20mm Standard @BBL H2C | PLA: Generic PLA @BBL H2C 0.4 nozzle, PETG: Generic PETG @BBL H2C 0.4 nozzle, ABS: Generic ABS @BBL H2C 0.4 nozzle, ASA: Generic ASA @BBL H2C 0.4 nozzle, TPU: Generic TPU @BBL H2C 0.4 nozzle |
| bambu_h2d | Bambu Lab H2D 0.4 nozzle | 0.20mm Standard @BBL H2D | PLA: Generic PLA @BBL H2D, PETG: Generic PETG @BBL H2D, ABS: Generic ABS @BBL H2D, ASA: Generic ASA @BBL H2D, TPU: Generic TPU @BBL H2D |
| bambu_h2s | Bambu Lab H2S 0.4 nozzle | 0.20mm Standard @BBL H2S | PLA: Generic PLA @BBL H2S, PETG: Generic PETG @BBL H2S, ABS: Generic ABS @BBL H2S 0.4 nozzle, ASA: Generic ASA @BBL H2S 0.4 nozzle, TPU: Generic TPU @BBL H2S |
| bambu_p1p | Bambu Lab P1P 0.4 nozzle | 0.20mm Standard @BBL P1P | PLA: Generic PLA @BBL P1P, PETG: Generic PETG @BBL P1P, ABS: Generic ABS @BBL P1P, ASA: Generic ASA @BBL P1P, TPU: Generic TPU @BBL P1P |
| bambu_p1s | Bambu Lab P1S 0.4 nozzle | 0.20mm Standard @BBL X1C | PLA: Generic PLA, PETG: Generic PETG, ABS: Generic ABS, ASA: Generic ASA, TPU: Generic TPU |
| bambu_p2s | Bambu Lab P2S 0.4 nozzle | 0.20mm Standard @BBL P2S | PLA: Generic PLA @BBL P2S, PETG: Generic PETG @BBL P2S, ABS: Generic ABS @BBL P2S, ASA: Generic ASA @BBL P2S, TPU: Generic TPU @BBL P2S |
| bambu_x1c | Bambu Lab X1 Carbon 0.4 nozzle | 0.20mm Standard @BBL X1C | PLA: Generic PLA, PETG: Generic PETG, ABS: Generic ABS, ASA: Generic ASA, TPU: Generic TPU |
| creality_ender3_s1 | Creality Ender-3 S1 0.4 nozzle | 0.20mm Standard @Creality Ender3S1 | PLA: Generic PLA @Creality, PETG: Generic PETG @Creality, ABS: Generic ABS @Creality, ASA: Generic ASA @Creality, TPU: Generic TPU @Creality |
| creality_ender3_s1_pro | Creality Ender-3 S1 Pro 0.4 nozzle | 0.20mm Standard @Creality Ender3S1Pro | PLA: Generic PLA @Creality, PETG: Generic PETG @Creality, ABS: Generic ABS @Creality, ASA: Generic ASA @Creality, TPU: Generic TPU @Creality |
| creality_ender3_v2 | Creality Ender-3 V2 0.4 nozzle | 0.20mm Standard @Creality Ender3V2 | PLA: Generic PLA @Creality, PETG: Generic PETG @Creality, ABS: Generic ABS @Creality, ASA: Generic ASA @Creality, TPU: Generic TPU @Creality |
| creality_ender3_v3 | Creality Ender-3 V3 0.4 nozzle | 0.20mm Standard @Creality Ender3V3 | PLA: Generic PLA @Creality, PETG: Generic PETG @Creality, ABS: Generic ABS @Creality, ASA: Generic ASA @Creality, TPU: Generic TPU @Creality |
| creality_ender3_v3_ke | Creality Ender-3 V3 KE 0.4 nozzle | 0.20mm Standard @Creality Ender3V3KE | PLA: Generic PLA @Creality, PETG: Generic PETG @Creality, ABS: Generic ABS @Creality, ASA: Generic ASA @Creality, TPU: Generic TPU @Creality |
| creality_ender3_v3_plus | Creality Ender-3 V3 Plus 0.4 nozzle | 0.20mm Standard @Creality Ender3V3Plus | PLA: Generic PLA @Creality, PETG: Generic PETG @Creality, ABS: Generic ABS @Creality, ASA: Generic ASA @Creality, TPU: Generic TPU @Creality |
| creality_k1 | Creality K1 0.4 nozzle | 0.20mm Standard @Creality K1 0.4 nozzle | PLA: Generic PLA @Creality, PETG: Generic PETG @Creality, ABS: Generic ABS @Creality, ASA: Generic ASA @Creality, TPU: Generic TPU @Creality |
| creality_k1_max | Creality K1 Max 0.4 nozzle | 0.20mm Standard @Creality K1Max 0.4 nozzle | PLA: Generic PLA @Creality, PETG: Generic PETG @Creality, ABS: Generic ABS @Creality, ASA: Generic ASA @Creality, TPU: Generic TPU @Creality |
| creality_k1c | Creality K1C 0.4 nozzle | 0.20mm Standard @Creality K1C | PLA: Generic PLA @Creality, PETG: Generic PETG @Creality, ABS: Generic ABS @Creality, ASA: Generic ASA @Creality, TPU: Generic TPU @Creality |
| elegoo_neptune4 | Elegoo Neptune 4 0.4 nozzle | 0.20mm Standard @Elegoo Neptune4 0.4 nozzle | PLA: Generic PLA @Elegoo, PETG: Generic PETG @Elegoo, ABS: Generic ABS @Elegoo (none for ASA, TPU) |
| elegoo_neptune4_max | Elegoo Neptune 4 Max 0.4 nozzle | 0.20mm Standard @Elegoo Neptune4Max 0.4 nozzle | PLA: Generic PLA @Elegoo, PETG: Generic PETG @Elegoo, ABS: Generic ABS @Elegoo (none for ASA, TPU) |
| elegoo_neptune4_plus | Elegoo Neptune 4 Plus 0.4 nozzle | 0.20mm Standard @Elegoo Neptune4 Plus 0.4 nozzle | PLA: Generic PLA @Elegoo, PETG: Generic PETG @Elegoo, ABS: Generic ABS @Elegoo (none for ASA, TPU) |
| elegoo_neptune4_pro | Elegoo Neptune 4 Pro 0.4 nozzle | 0.20mm Standard @Elegoo Neptune4Pro 0.4 nozzle | PLA: Generic PLA @Elegoo, PETG: Generic PETG @Elegoo, ABS: Generic ABS @Elegoo (none for ASA, TPU) |
| qidi_q1_pro | Qidi Q1 Pro 0.4 nozzle | 0.20mm Standard @Qidi Q1 Pro | PLA: Generic PLA @Qidi Q1 Pro 0.4 nozzle, PETG: Generic PETG @Qidi Q1 Pro 0.4 nozzle, ABS: Generic ABS @Qidi Q1 Pro 0.4 nozzle, ASA: Generic ASA @Qidi Q1 Pro 0.4 nozzle, TPU: Generic TPU @Qidi Q1 Pro 0.4 nozzle |

Without a name in Bambu Studio (EXP_016):

```text
anycubic_kobra2_max              no printer profile of 0.4 mm with one nozzle under this name
anycubic_kobra2_neo              no printer profile of 0.4 mm with one nozzle under this name
anycubic_kobra2_plus             no printer profile of 0.4 mm with one nozzle under this name
anycubic_kobra2_pro              no printer profile of 0.4 mm with one nozzle under this name
anycubic_kobra3                  no printer profile of 0.4 mm with one nozzle under this name
anycubic_kobra3_max              no printer profile of 0.4 mm with one nozzle under this name
anycubic_kobra3_v2               no printer profile of 0.4 mm with one nozzle under this name
anycubic_kobra4                  no printer profile of 0.4 mm under this name
anycubic_kobra_s1                no printer profile of 0.4 mm with one nozzle under this name
anycubic_kobra_s1_max            no printer profile of 0.4 mm with one nozzle under this name
anycubic_kobra_x                 no printer profile of 0.4 mm with one nozzle under this name
artillery_sidewinder_x4_plus     no printer profile of 0.4 mm with one nozzle under this name
artillery_sidewinder_x4_pro      no printer profile of 0.4 mm with one nozzle under this name
biqu_b1                          no printer profile of 0.4 mm with one nozzle under this name
biqu_bx                          no printer profile of 0.4 mm with one nozzle under this name
biqu_hurakan                     no printer profile of 0.4 mm with one nozzle under this name
creality_ender3_neo              no printer profile of 0.4 mm with one nozzle under this name
creality_ender3_pro              no printer profile of 0.4 mm with one nozzle under this name
creality_ender3_v2_neo           no printer profile of 0.4 mm with one nozzle under this name
creality_ender3_v3_se            no printer profile of 0.4 mm with one nozzle under this name
creality_ender3_v4               no printer profile of 0.4 mm under this name
creality_ender5_max              no printer profile of 0.4 mm with one nozzle under this name
creality_hi                      no printer profile of 0.4 mm with one nozzle under this name
creality_k1_se                   no printer profile of 0.4 mm with one nozzle under this name
creality_k2                      no printer profile of 0.4 mm with one nozzle under this name
creality_k2_plus                 no printer profile of 0.4 mm with one nozzle under this name
creality_k2_pro                  no printer profile of 0.4 mm with one nozzle under this name
creality_k2_se                   no printer profile of 0.4 mm with one nozzle under this name
creality_sparkx_i7               no printer profile of 0.4 mm with one nozzle under this name
elegoo_centauri_carbon           no printer profile of 0.4 mm with one nozzle under this name
elegoo_centauri_carbon_2         no printer profile of 0.4 mm under this name
elegoo_orangestorm_giga          no printer profile of 0.4 mm under this name
flashforge_ad5x                  no printer profile of 0.4 mm with one nozzle under this name
flashforge_adventurer_5m         no printer profile of 0.4 mm with one nozzle under this name
flashforge_adventurer_5m_pro     no printer profile of 0.4 mm with one nozzle under this name
flashforge_creator_5             no printer profile of 0.4 mm with one nozzle under this name
flashforge_creator_5_pro         no printer profile of 0.4 mm with one nozzle under this name
flashforge_guider_3_ultra        no printer profile of 0.4 mm with one nozzle under this name
makerbot_sketch_sprint           no printer profile of 0.4 mm with one nozzle under this name
prusa_core_one_l_plus            no printer profile of 0.4 mm with one nozzle under this name
prusa_core_one_plus              no printer profile of 0.4 mm with one nozzle under this name
prusa_mini_plus                  no printer profile of 0.4 mm with one nozzle under this name
prusa_mk4s                       no printer profile of 0.4 mm with one nozzle under this name
prusa_xl_plus                    no printer profile of 0.4 mm with one nozzle under this name
prusa_xl_plus_5_toolhead         no printer profile of 0.4 mm under this name
qidi_max4                        no printer profile of 0.4 mm with one nozzle under this name
qidi_plus4                       no printer profile of 0.4 mm with one nozzle under this name
qidi_plus5                       no printer profile of 0.4 mm with one nozzle under this name
qidi_q2                          no printer profile of 0.4 mm with one nozzle under this name
qidi_q2c                         no printer profile of 0.4 mm with one nozzle under this name
raise3d_pro3                     no printer profile of 0.4 mm with one nozzle under this name
raise3d_pro3_plus                no printer profile of 0.4 mm with one nozzle under this name
snapmaker_j1                     no printer profile of 0.4 mm with one nozzle under this name
snapmaker_u1                     no printer profile of 0.4 mm with one nozzle under this name
sovol_sv06_ace                   no printer profile of 0.4 mm with one nozzle under this name
sovol_sv06_plus_ace              no printer profile of 0.4 mm with one nozzle under this name
sovol_sv08                       no printer profile of 0.4 mm with one nozzle under this name
sovol_sv08_max                   no printer profile of 0.4 mm with one nozzle under this name
sovol_zero                       no printer profile of 0.4 mm with one nozzle under this name
ultimaker_factor_4_plus          no printer profile of 0.4 mm with one nozzle under this name
ultimaker_s5                     no printer profile of 0.4 mm with one nozzle under this name
ultimaker_s6                     no printer profile of 0.4 mm with one nozzle under this name
ultimaker_s7                     no printer profile of 0.4 mm with one nozzle under this name
ultimaker_s8                     no printer profile of 0.4 mm with one nozzle under this name
```

Printers of the user (Local Custom) never have a name (EXP_016).

Not taken although a profile with a near name exists (the name is not clear; to check with the maker before an addition): prusa_core_one_plus, prusa_core_one_l_plus, prusa_mini_plus, prusa_xl_plus (profiles without "+"), prusa_mk4s in OrcaSlicer (no process profile found), qidi_max4, qidi_plus4, qidi_plus5 (profiles "Qidi X-Max 4", "Qidi X-Plus 4", "Qidi X-Plus 5"), raise3d_pro3, raise3d_pro3_plus (profiles for the left, right or both heads), snapmaker_j1, snapmaker_u1 (profiles "(0.4 nozzle)" with several heads), ultimaker_s5 (two profiles).

## Cura

How a printer was chosen (lot 118):

```text
printer      a visible definition of Cura 5.13.0 (resources/definitions/)
             whose name is the brand and the model of the SlicyWeb
             printer; its name as Cura lists it. The Ender-3 V2 of
             SlicyWeb is "Creality Ender-3 / Ender-3 v2" in Cura
definition   its quality_definition, or the printer itself when it has
             its own qualities (has_machine_quality), otherwise
             fdmprinter
qualityType  the quality of 0.2 mm of that definition: standard first,
             then draft, then the quality of 0.2 mm of the brand
shifted      yes when half the difference between machine_width or
             machine_depth in Cura and the build volume of SlicyWeb is
             more than 2 mm (EXP_017, decision 130)
```

How the mark "Objects shifted" was made (decision 130 of Noam): one comparison, done once on 2026-11-29, between machine_width and machine_depth of each printer in the definitions of Cura 5.13.0 and the build volume of the same printer in data/printers/. Only the result, yes or no (plateShifted), is kept in cura_family/mapping.json. The sizes of Cura were not kept anywhere in SlicyWeb (decision 47). For a new version of Cura, the comparison is done again the same way.

25 printers of SlicyWeb have a printer in Cura.

| SlicyWeb printer | Definition of the printer | Printer in Cura | Quality definition | Quality type | Objects shifted |
|------------------|---------------------------|-----------------|--------------------|--------------|-----------------|
| anycubic_kobra3_v2 | anycubic_kobra3v2 | Anycubic Kobra 3 v2 | fdmprinter | draft | yes |
| anycubic_kobra_s1 | anycubic_kobra_s1 | Anycubic Kobra S1 | anycubic_kobra_s1 | standard | no |
| biqu_b1 | biqu_b1 | Biqu B1 | biqu_base | standard | no |
| biqu_bx | biqu_bx_abl | Biqu BX | biqu_base | standard | no |
| biqu_hurakan | biqu_hurakan | Biqu Hurakan | biqu_base | standard | yes |
| creality_ender3_pro | creality_ender3pro | Creality Ender-3 Pro | creality_base | standard | no |
| creality_ender3_s1 | creality_ender3s1 | Creality Ender-3 S1 | creality_base | standard | no |
| creality_ender3_s1_pro | creality_ender3s1pro | Creality Ender-3 S1 Pro | creality_base | standard | no |
| creality_ender3_v2 | creality_ender3 | Creality Ender-3 / Ender-3 v2 | creality_base | standard | yes |
| creality_ender3_v2_neo | creality_ender3v2neo | Creality Ender-3 v2 Neo | creality_base | standard | yes |
| creality_ender3_v3_ke | creality_ender3v3ke | Creality Ender-3 V3 KE | creality_base | standard | no |
| creality_ender3_v3_se | creality_ender3v3se | Creality Ender-3 V3 SE | creality_base | standard | no |
| creality_k1_max | creality_k1max | Creality K1 Max | creality_base | standard | no |
| elegoo_centauri_carbon | elegoo_centauri_carbon | ELEGOO Centauri Carbon | elegoo_centauri_carbon | elegoo_cc_layer_020 | no |
| elegoo_neptune4 | elegoo_neptune_4 | ELEGOO NEPTUNE 4 | elegoo_neptune_4 | Elegoo_layer_020 | yes |
| elegoo_neptune4_max | elegoo_neptune_4max | ELEGOO NEPTUNE 4 Max | elegoo_neptune_4 | Elegoo_layer_020 | yes |
| elegoo_neptune4_plus | elegoo_neptune_4plus | ELEGOO NEPTUNE 4 Plus | elegoo_neptune_4 | Elegoo_layer_020 | yes |
| elegoo_neptune4_pro | elegoo_neptune_4pro | ELEGOO NEPTUNE 4 Pro | elegoo_neptune_4 | Elegoo_layer_020 | yes |
| makerbot_sketch_sprint | ultimaker_sketch_sprint | MakerBot Sketch Sprint | ultimaker_sketch_sprint | draft | no |
| sovol_sv08 | sovol_sv08 | Sovol SV08 | sovol_sv08 | standard | no |
| ultimaker_factor_4_plus | ultimaker_factor4_plus | UltiMaker Factor 4+ | ultimaker_factor4_plus | draft | no |
| ultimaker_s5 | ultimaker_s5 | UltiMaker S5 | ultimaker_s5 | draft | no |
| ultimaker_s6 | ultimaker_s6 | UltiMaker S6 | ultimaker_s8 | draft | no |
| ultimaker_s7 | ultimaker_s7 | UltiMaker S7 | ultimaker_s5 | draft | no |
| ultimaker_s8 | ultimaker_s8 | UltiMaker S8 | ultimaker_s8 | draft | no |

Without a printer in Cura (EXP_016):

```text
anycubic_kobra2_max              a printer with a near name only (another model): not taken
anycubic_kobra2_neo              a printer with a near name only (another model): not taken
anycubic_kobra2_plus             a printer with a near name only (another model): not taken
anycubic_kobra2_pro              a printer with a near name only (another model): not taken
anycubic_kobra3                  a printer with a near name only (another model): not taken
anycubic_kobra3_max              a printer with a near name only (another model): not taken
anycubic_kobra4                  no visible definition of Cura 5.13.0 under this brand and model
anycubic_kobra_s1_max            a printer with a near name only (another model): not taken
anycubic_kobra_x                 no visible definition of Cura 5.13.0 under this brand and model
artillery_sidewinder_x4_plus     a printer with a near name only (another model): not taken
artillery_sidewinder_x4_pro      a printer with a near name only (another model): not taken
bambu_a1                         no visible definition of Cura 5.13.0 under this brand and model
bambu_a1_mini                    no visible definition of Cura 5.13.0 under this brand and model
bambu_h2c                        no visible definition of Cura 5.13.0 under this brand and model
bambu_h2d                        no visible definition of Cura 5.13.0 under this brand and model
bambu_h2s                        no visible definition of Cura 5.13.0 under this brand and model
bambu_p1p                        no visible definition of Cura 5.13.0 under this brand and model
bambu_p1s                        no visible definition of Cura 5.13.0 under this brand and model
bambu_p2s                        no visible definition of Cura 5.13.0 under this brand and model
bambu_x1c                        no visible definition of Cura 5.13.0 under this brand and model
creality_ender3_neo              no visible definition of Cura 5.13.0 under this brand and model
creality_ender3_v3               no visible definition of Cura 5.13.0 under this brand and model
creality_ender3_v3_plus          no visible definition of Cura 5.13.0 under this brand and model
creality_ender3_v4               no visible definition of Cura 5.13.0 under this brand and model
creality_ender5_max              no visible definition of Cura 5.13.0 under this brand and model
creality_hi                      no visible definition of Cura 5.13.0 under this brand and model
creality_k1                      a printer with a near name only (another model): not taken
creality_k1_se                   a printer with a near name only (another model): not taken
creality_k1c                     no visible definition of Cura 5.13.0 under this brand and model
creality_k2                      no visible definition of Cura 5.13.0 under this brand and model
creality_k2_plus                 no visible definition of Cura 5.13.0 under this brand and model
creality_k2_pro                  no visible definition of Cura 5.13.0 under this brand and model
creality_k2_se                   no visible definition of Cura 5.13.0 under this brand and model
creality_sparkx_i7               no visible definition of Cura 5.13.0 under this brand and model
elegoo_centauri_carbon_2         no visible definition of Cura 5.13.0 under this brand and model
elegoo_orangestorm_giga          no visible definition of Cura 5.13.0 under this brand and model
flashforge_ad5x                  no visible definition of Cura 5.13.0 under this brand and model
flashforge_adventurer_5m         no visible definition of Cura 5.13.0 under this brand and model
flashforge_adventurer_5m_pro     no visible definition of Cura 5.13.0 under this brand and model
flashforge_creator_5             no visible definition of Cura 5.13.0 under this brand and model
flashforge_creator_5_pro         no visible definition of Cura 5.13.0 under this brand and model
flashforge_guider_3_ultra        no visible definition of Cura 5.13.0 under this brand and model
prusa_core_one_l_plus            no visible definition of Cura 5.13.0 under this brand and model
prusa_core_one_plus              no visible definition of Cura 5.13.0 under this brand and model
prusa_mini_plus                  no visible definition of Cura 5.13.0 under this brand and model
prusa_mk4s                       no visible definition of Cura 5.13.0 under this brand and model
prusa_xl_plus                    no visible definition of Cura 5.13.0 under this brand and model
prusa_xl_plus_5_toolhead         no visible definition of Cura 5.13.0 under this brand and model
qidi_max4                        no visible definition of Cura 5.13.0 under this brand and model
qidi_plus4                       no visible definition of Cura 5.13.0 under this brand and model
qidi_plus5                       no visible definition of Cura 5.13.0 under this brand and model
qidi_q1_pro                      no visible definition of Cura 5.13.0 under this brand and model
qidi_q2                          no visible definition of Cura 5.13.0 under this brand and model
qidi_q2c                         no visible definition of Cura 5.13.0 under this brand and model
raise3d_pro3                     no visible definition of Cura 5.13.0 under this brand and model
raise3d_pro3_plus                no visible definition of Cura 5.13.0 under this brand and model
snapmaker_j1                     no visible definition of Cura 5.13.0 under this brand and model
snapmaker_u1                     no visible definition of Cura 5.13.0 under this brand and model
sovol_sv06_ace                   a printer with a near name only (another model): not taken
sovol_sv06_plus_ace              a printer with a near name only (another model): not taken
sovol_sv08_max                   a printer with a near name only (another model): not taken
sovol_zero                       no visible definition of Cura 5.13.0 under this brand and model
```

## PrusaSlicer

No profile name of PrusaSlicer is kept (lot 119, decision 131): prusa_family/mapping.json holds only the names of the settings of each object and of their values. Read in PrusaSlicer 2.9.2 on 2026-12-01:

```text
settings     layer_height, perimeters, top_solid_layers,
             bottom_solid_layers, fill_density, fill_pattern,
             support_material, support_material_style, brim_type,
             external_perimeter_speed, perimeter_speed, infill_speed:
             options of PrintObjectConfig or PrintRegionConfig, the
             settings PrusaSlicer accepts for one object
values       fill_pattern gyroid, lightning, cubic;
             support_material_style organic, grid;
             brim_type no_brim, outer_only
3MF          Metadata/Slic3r_PE_model.config: <object id instances_count>
             with <metadata type="object" key value>, then <volume
             firstid lastid>; slic3rpe:Version3mf 1 in 3D/3dmodel.model
import       a 3MF without Metadata/Slic3r_PE.config is not a project:
             the profiles of the user stay, the objects are centered on
             the plate (Plater.cpp, center_instances_around_point)
profiles     Import Config and a config bundle start from the factory
             values (FullPrintConfig::defaults, PresetBundle.cpp): a
             partial profile would replace the printer of the user; no
             profile is written
```
