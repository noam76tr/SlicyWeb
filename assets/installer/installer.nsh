; SlicyWeb
; Installer Additions (NSIS, included by electron-builder: nsis.include)
;
; Lot 154 v5 (check 1 of Noam, 2026-12-11): electron-builder 26.18 writes
; the command of the .wyproj files without quotes around the program:
;   C:\Users\My pc\AppData\Local\Programs\SlicyWeb\SlicyWeb.exe "%1"
; With a space in the folder (a user name such as "My pc"), Windows cuts
; the path and a double-click fails ("This app can't run on this PC").
; customInstall runs just after the association of electron-builder
; (installSection.nsh: registerFileAssociations, then customInstall) and
; writes the command again, with the program in quotes:
;   "C:\Users\My pc\AppData\Local\Programs\SlicyWeb\SlicyWeb.exe" "%1"
; SlicyWeb.Project is the name of the association in electron-builder.json
; (fileAssociations); tests/unit/build/Installer.test.ts checks both.
;
;
; Lot 157 (decision 165 of Noam, Q1 and Q2 A): the licence page of the
; installer shows license_en_US.txt, license_fr_FR.txt or license_he_IL.txt of this
; folder (directories.buildResources), in the language of the installer
; (English otherwise). With MUI_LICENSEPAGE_CHECKBOX, the page has a check
; box "I accept the terms of the License Agreement": Next stays disabled
; until it is checked. This file is included before the pages are
; declared, so the define applies to the licence page.
;
; Based on:
; - DECISIONS.md (ADR-046, subjects 4 and 5)
; - DEVELOPER_MANUAL.md (Windows Installer)

!define MUI_LICENSEPAGE_CHECKBOX

!macro customInstall
  WriteRegStr SHELL_CONTEXT "Software\Classes\SlicyWeb.Project\shell\open\command" "" '"$appExe" "%1"'
  ; Windows reads the associations again
  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0, p 0, p 0)'
!macroend
