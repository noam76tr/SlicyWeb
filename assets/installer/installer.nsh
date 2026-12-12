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
; Based on:
; - DECISIONS.md (ADR-046, subject 4)
; - DEVELOPER_MANUAL.md (Windows Installer)

!macro customInstall
  WriteRegStr SHELL_CONTEXT "Software\Classes\SlicyWeb.Project\shell\open\command" "" '"$appExe" "%1"'
  ; Windows reads the associations again
  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0, p 0, p 0)'
!macroend
