# Filament System Sources

Sources of the filament systems of data/filament-systems/ (Phase 20, subject 1, DECISIONS.md ADR-050; decision 199 of Noam, Q3 A to Q11 A). One file per printer, named by the id of its printer profile.

Rules:

- maxFilaments: the most filaments of one print, with the accessories of the manufacturer at their maximum (Q3 A, Q6 A). It comes from a page of the manufacturer of the printer: the page of the printer, or the page of its accessory at the same manufacturer (Q5 A). Never a shop of another company, a forum or a video. null when nothing is published.
- name: the name of the system given by the manufacturer (AMS, CFS, QIDI Box…); null for a printer with several toolheads and no accessory (Q10 A: maxFilaments = extruder.count).
- requiresAccessory: true when the accessory is bought separately or in a Combo; false when it is part of every printer (Flashforge AD5X) or for the toolheads.
- maxFilamentsWithoutAccessory: the number published without the accessory, when the manufacturer gives one (Bambu Lab H2C, Q11 A); otherwise null.
- A printer without a file prints one filament at a time (Q7 A): no system, or a system whose number is not published (Creality K1, K1C, K1 Max, K1 SE: "Auto Filament Relay (With CFS)" without a number of colors; Anycubic Kobra 3 V2; Prusa CORE One L+: MMU3 "Compatible as a Community mod", Q8 A; Prusa XL+ single toolhead; Creality K2 SE and Qidi Q1 Pro: not on the pages of the systems read).
- No value is copied from a slicer (decision 47).

All the pages below were read on 2026-12-27 and 2026-12-28.

## Bambu Lab AMS

- https://wiki.bambulab.com/ams/manual/multi-model-AMS-compatibility-guide (AMS compatibility guide): X1 and P1 series "Up to 4 AMS 2 Pro or 4 AMS HT", "Multi-Color Printing: Up to 16 colors": bambu_x1c, bambu_p1s, bambu_p1p 16
- https://bambulab-us.myshopify.com/products/ams-lite (official Bambu Lab US store, AMS lite): "it can only support 4-color printing at most", "The A1 series printers can only be connected to one AMS lite": bambu_a1, bambu_a1_mini 4 (AMS lite)
- https://blog.bambulab.com/bambu-lab-h2c-where-multi-material-vortek-system-meets-engineering-precision (Bambu Lab blog, H2C): "up to seven colors or materials in a single job" without AMS, "24 filaments simultaneously" with the AMS: bambu_h2c 24, 7 without the AMS (Q11 A)
- https://wiki.bambulab.com/en/h2/manual/h2d-faq (H2D FAQ): "a maximum of 4 AMS 2 Pro and 8 AMS HT … 24 slots": bambu_h2d 24
- https://wiki.bambulab.com/en/h2/manual/h2s-faq (H2S FAQ): "up to 4 AMS 2 Pro and 8 AMS HT units, totaling 12 units with 24 filament slots": bambu_h2s 24
- https://wiki.bambulab.com/en/p2s/manual/p2s-faq (P2S FAQ): up to 8 AMS units (4 AMS 2 Pro and 4 AMS HT), 20 slots, up to 20-color printing: bambu_p2s 20

## Flashforge IFS

- https://www.flashforge.com/collections/multicolor-3d-printers/products/flashforge-ad5x-3d-printer (official Flashforge store, AD5X): "Print in 4 colors", IFS part of the printer: flashforge_ad5x 4, requiresAccessory false

## Elegoo CANVAS

- https://www.elegoo.com/collections/all/products/canvas-for-centauri-carbon (official Elegoo store, CANVAS): "fully automated 4-color printing", "Only compatible with Centauri Carbon": elegoo_centauri_carbon 4
- same page: "A version of CANVAS for Centauri Carbon 2 is coming soon"; https://us.elegoo.com/products/centauri-carbon-2: "Multicolor Upgrade Ready (CANVAS sold separately)", no number of colors: elegoo_centauri_carbon_2 null

## Creality CFS

- https://www.creality.com/products/k2-series (K2 series): "4 CFS units for up to 16 colors": creality_k2, creality_k2_pro, creality_k2_plus 16
- https://www.creality.com/products/creality-hi-combo (Hi Combo, specifications): "Max Number of Filaments 1 (without CFS); 16 (with four CFS)": creality_hi 16, 1 without the CFS
- https://www.creality.com/products/sparkx-i7 (SPARKX i7): CFS Lite "Up to 4 Colors": creality_sparkx_i7 4
- https://www.creality.com/products/ender-3-v4-3d-printer (Ender-3 V4): "4 × CFS for up to 16 colors", CFS sold separately: creality_ender3_v4 16

## Anycubic ACE

- https://us.anycubic.com/products/ace-pro (official Anycubic store, ACE Pro): 4 colors with one ACE Pro (8 with two ACE Pro and a hub "expected to be released": not counted); compatible with the Kobra 3, and with the Kobra 3 Max and Kobra S1 with a compatibility kit: anycubic_kobra3, anycubic_kobra3_max, anycubic_kobra_s1 4
- https://store.anycubic.com/products/kobra-s1-max-combo (Kobra S1 Max Combo): "Maximum 16-Color Printing" with ACE 2 Pro: anycubic_kobra_s1_max 16
- https://store.anycubic.com/products/kobra-x (Kobra X): "Native 4-color | Expandable to 19" with ACE 2 Pro: anycubic_kobra_x 19, 4 without the ACE 2 Pro
- https://store.anycubic.com/products/kobra-4-3d-printer (Kobra 4): multicolor with the ACE 2 Pro (4 colors in the Combo); 8 colors with a second ACE 2 Pro and the 8-color hub: anycubic_kobra4 8

## QIDI Box

- https://us.qidi3d.com/products/qidi-box (official QIDI store, QIDI Box): "up to 16 colors", "Chain 4 QIDI Boxes"; compatible with the Plus4, Max4, Q2, Q2C and Plus5: qidi_plus4, qidi_max4, qidi_q2, qidi_q2c, qidi_plus5 16

## Prusa MMU3

- https://www.prusa3d.com/en/product/original-prusa-mmu3 (MMU3): "printing with up to five filaments at the same time"
- https://help.prusa3d.com/article/mmu3-compatibility_470808 (MMU3 compatibility): MK4S and CORE One/+ "Compatible": prusa_mk4s, prusa_core_one_plus 5

## Several toolheads (Q10 A)

maxFilaments = extruder.count of the printer profile (sources in data/printers/SOURCES.md), name null, requiresAccessory false:

- snapmaker_u1, flashforge_creator_5, flashforge_creator_5_pro 4
- flashforge_guider_3_ultra, snapmaker_j1, raise3d_pro3, raise3d_pro3_plus, ultimaker_s5, ultimaker_s6, ultimaker_s7, ultimaker_s8, ultimaker_factor_4_plus 2
- prusa_xl_plus_5_toolhead 5 (https://www.prusa3d.com/product/original-prusa-xl-semi-assembled-5-toolhead-3d-printer/, Q9 A)
