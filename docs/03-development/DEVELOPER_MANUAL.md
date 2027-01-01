# SlicyWeb SMART SLICER

# DEVELOPER MANUAL

Version: 1.8.1

Status: Approved

Priority: High

---

# Purpose

Tasks that the developer of SlicyWeb does by hand on his own PC, outside the code of the application.

The users of SlicyWeb never do any of these tasks.

Related documents:

- SECURITY_SPEC.md (Profile Repository Signature)
- DATA_SCHEMA.md (Profile Repository Index Signature Schema, Profile Signing Key File)
- DECISIONS.md (ADR-046, decisions 156 and 160 of PASSATION.md)
- TECH_STACK.md (electron-builder)

---

# Profile Signing Key

Every index.json of the repository slicyweb-profiles is signed (index.json.sig). SlicyWeb checks the signature at each download, automatically and always; the users do nothing (lot 148, ADR-046; one key since decision 156, Q9 A).

## One Key

```text
One key pair only, no backup key
Private key: <user folder>/slicyweb-keys/slicyweb-profiles.key (Windows: C:\Users\<name>\slicyweb-keys\)
Public key: src/constants/ProfileSigningKey.ts, sent to GitHub with the code
The key file is encrypted by its password (scrypt, then AES-256-GCM): without the password it is useless
```

## Password And Backup Copy

Since decision 173 (1.4.0, lot 167: the password of the first key was lost):

```text
The password goes into a password manager (Bitwarden, KeePass, 1Password...), in an entry
  "SlicyWeb profile signing key", before typing it in npm run profiles:keygen
  (type it from there, by copy and paste: the password noted is the password used)
The backup copy of slicyweb-profiles.key goes elsewhere: a folder of your cloud (OneDrive,
  Google Drive, Dropbox...) or a USB key, never in the password manager entry
Right after npm run profiles:keygen, check the password: npm run profiles:sign, with the
  password pasted from the password manager. "Signed: ..." means the password noted is the
  right one; "Wrong password" means it is not: make the key again at once, nothing is
  published yet (delete the new key file, then npm run profiles:keygen -- --replace)
```

Never:

```text
put the key file or the password into the project folder
send the key file or the password to GitHub
give the key file or the password to anyone, Claude included
```

## Password

```text
12 characters at least; best: 4 or 5 unrelated words, for example "lampe-orange-velo-pluie-42"
Not used anywhere else
Typed at each signature; nothing is shown while typing (one * per character)
Without accents (it may have to be typed on another keyboard)
Written down in one place only, apart from the key file
```

## Make The Key (Once)

```text
npm run profiles:keygen
```

The command asks the password twice, writes the key file and the public key, signs the four index.json of data/ and prepares the folder to publish (Publish below). It refuses to run when the key file already exists or when the application already has a public key. Then check the password at once (Password And Backup Copy).

## Sign A New Version Of The Profiles

```text
npm run profiles:sign
```

The command asks the password, signs data/printers, data/materials, data/filaments, data/templates and, since lot 189 (ADR-050), data/filament-systems (index.json.sig next to each index.json) and prepares the folder to publish. It refuses a key that is not the one of the application. Another key file can be given: npm run profiles:sign -- <path of the key file>.

## Publish

```text
Folder: <user folder>/slicyweb-publish/slicyweb-profiles (emptied and filled again by each command)
Drag everything inside this folder to the root of slicyweb-profiles on GitHub (main)
Create the release named by the command (the tag written exactly as in index.json)
```

The folder holds the four index.json.sig, and the index.json and files of each list that differs from main of slicyweb-profiles.

If you delete a release, delete its tag too (Releases > Tags), so that the tag can be created again on the right commit (lot 191, decision 202 of Noam).

The command lists each folder it writes with its number of files ("Written: …\templates\ (6 files)", lot 192, decision 203). The folder is emptied and filled again at each run: close a window of it that was open, then open it again, before dragging its content.

## Lost Key Or Lost Password

```text
1. Take the copy of the key file into <user folder>/slicyweb-keys/
   (with the password, nothing else is needed)
2. If the copy or the password is lost too (lot 167, decision 173):
   delete the old key file and its backup copies: without its password it signs nothing
   npm run profiles:keygen -- --replace, then check the password (Password And Backup Copy)
   a new version of SlicyWeb (package.json, its release notes) carries the new public key
   (src/constants/ProfileSigningKey.ts)
   publish the folder of the command: the four index.json.sig on main, and the lists whose
   index.json changed; a list whose index.json did not change keeps its tag (its files are
   read at that tag, only its signature changes)
```

Order of publication, so that nothing breaks for the users of the previous version:

```text
1. Release of the new version in slicyweb-releases (installer and notes), latest.json not yet
2. slicyweb-profiles: the folder of the command, then the releases it names
3. latest.json of slicyweb-releases, last: the previous versions show the update bar
```

Until the users install the new version, their SlicyWeb refuses the profiles signed with the new key and keeps the profiles in use (SYNC_004, "Profiles of the repository refused"). The users do nothing else: the check stays automatic and always on. The release of the previous version is kept: its installer still works, without the updates of the profiles.

## Stolen Key File

The key file alone is useless without the password. If the password may be known too, do as for a lost password (--replace).

---

# Windows Installer

The installer of SlicyWeb is built on the PC of the developer, in PowerShell, in the project folder (1.1.0, lot 154, ADR-046 subject 4; decision 152 Q19 and Q20 A).

## Build The Installer

```text
npm run dist
```

```text
Result: release\SlicyWeb-Setup-<version>.exe (the version of package.json, 1.0.0-rc.1 for the tests)
release\ is ignored by git: the installer is never sent with the code
release\win-unpacked\SlicyWeb.exe: the same application without installation, to try it quickly
The first build downloads the tools of electron-builder (Electron for Windows, NSIS) into its cache
At the end, npm run dist checks the installer (npm run check:installer, alone at any time): the
command of the .wyproj files must be "<folder>\SlicyWeb.exe" "%1", with quotes; otherwise
"Installer check failed" and the exit code 1: do not publish this installer
```

electron-builder 26.18 writes the command of the .wyproj files without quotes around the program; with a space in the folder (C:\Users\My pc\...), a double-click fails with "This app can't run on this PC" (lot 154 v5, check 1 of Noam). assets/installer/installer.nsh (nsis.include in electron-builder.json) writes it again with quotes, just after electron-builder. The shortcuts (Start menu, Desktop) and the icon of the .wyproj files (DefaultIcon, "<folder>\SlicyWeb.exe,0") are not commands: a space in their path is allowed.

## Licence Page

The installer shows the user licence before the installation (1.2.0, lot 157, ADR-046 subject 5, decision 165 Q1 and Q2 A), in its language (French, Hebrew, otherwise English), with the check box "I accept the terms of the License Agreement": Next stays disabled until it is checked.

```text
assets/installer/license_en_US.txt   English (the text that prevails)
assets/installer/license_fr_FR.txt   French
assets/installer/license_he_IL.txt   Hebrew
```

- The three files are in UTF-8 with a byte order mark (electron-builder writes one into the file when it is missing). Keep the names with the region: electron-builder 26.18 refuses "license_he.txt" (unknown language).
- assets/installer/ is the folder of the installer resources (directories.buildResources of electron-builder.json); MUI_LICENSEPAGE_CHECKBOX in installer.nsh gives the check box.
- Help > About shows the same files: a change of the licence is a change of the three files, then a new version of SlicyWeb. The first line of each file is its title: npm run dist checks that the three titles and the check box are in the installer.
- LICENSE.md, at the root of the repository, is the licence of the source code: it does not change with the user licence.

## Open-Source Components

npm run build writes dist/renderer/licenses/third-party.json, the list of the open-source components shown in Help > About (lot 157, decision 165 Q13 A): the production dependencies of package.json, the packages they need, and Electron, with their licence texts (scripts/build/third-party-licenses.mjs). A new package with a licence outside MIT, ISC, BSD-2-Clause, BSD-3-Clause, Apache-2.0, OFL-1.1, 0BSD and Unlicense, or without licence text, stops the build with its name: read its licence before adding it to KNOWN_LICENSES (a licence such as GPL or AGPL is not allowed in SlicyWeb).

## Install And Uninstall

```text
Double-click SlicyWeb-Setup-<version>.exe: the assistant is in the language of Windows (French,
Hebrew, otherwise English), installs for the current user without administrator rights, lets
choose the folder, adds SlicyWeb to the Start menu and to the Desktop, and associates .wyproj
Uninstall: Settings of Windows > Apps > SlicyWeb > Uninstall; the settings, printers, filaments,
presets and cache of %APPDATA%\SlicyWeb stay
```

## "Windows Protected Your PC"

The installer is not signed (KI-037). At the first start of the installer, Windows SmartScreen may show "Windows protected your PC". Click "More info", then "Run anyway". The manual of the users (Help > Documentation, subject 5) explains the same.

## Before A Version

Run the performance tests once on the PC of the developer (1.3.0, lot 160, decision 167 Q3 A): npm run test:perf builds the application, measures the targets of PERFORMANCE_SPEC.md and shows a table; a target missed fails the command (the STL of 500 MB is only noted). It writes two STL files of 50 MB and 500 MB in test-results-perf/ during the test (ignored by git) and removes them.

## Create slicyweb-releases (Once)

Before the first version (decision 167 Q10 and Q11 A, decision 166):

```text
1. GitHub > New repository: noam76tr/slicyweb-releases, Public, with a README
2. Settings > General > Features: Issues CHECKED (the user licence gives this page as
   the contact, article 12); Wiki, Projects and Discussions not checked
3. Files (given by the lot of the release, lot 162): README.md (short, English), licence/ with
   the three texts of assets/installer/license_*.txt (same names), .github/ISSUE_TEMPLATE/bug_report.md
   (English: what happened, what was expected, the information of Help > About > Copy
   Information, the version of Windows)
4. latest.json only at the end of Publish A Version
```

## Publish A Version

From 1.0 (subject 6), the installers are published in the Releases of the public repository noam76tr/slicyweb-releases (decision 152 Q21 A):

```text
1. package.json: "version" of the new version (1.0.0, then 1.0.1 for a fix, 1.1.0 for a new feature);
   public/help/en, fr and he/release-notes.md: the section "## SlicyWeb <version> {#v<version>}"
   at the top, the same in the three languages (lot 157, decision 165 Q10 A), with the month
   of the release under the title; a test checks that this section is the newest one;
   npm install --package-lock-only writes the version into package-lock.json
2. npm run dist
3. On GitHub, slicyweb-releases > Releases > Draft a new release:
   tag v<version> (for example v1.0.0), title "SlicyWeb <version>",
   attach release\SlicyWeb-Setup-<version>.exe, notes: the English text of the
   section of the version in public/help/en/release-notes.md (Q12 A), then a line
   "SHA-256 of SlicyWeb-Setup-<version>.exe: <hash>" (decision 167 Q12 A), the hash
   given in PowerShell by: (Get-FileHash release\SlicyWeb-Setup-<version>.exe).Hash
   "Set as a pre-release" NOT checked; "Set as the latest release" checked
4. Publish release; copy the address of its page (https://github.com/noam76tr/slicyweb-releases/releases/tag/v<version>)
5. Last, in slicyweb-releases, branch main: create or edit latest.json at the root
   (Add file > Create new file, or the pencil of latest.json), Commit changes:
```

```json
{
  "format": 1,
  "version": "1.0.0",
  "url": "https://github.com/noam76tr/slicyweb-releases/releases/tag/v1.0.0"
}
```

latest.json is written last: the users are told of the version only when its page and its installer exist. version is the version of package.json, without "v" and never with "-rc"; url is the page of step 4. raw.githubusercontent.com keeps the old file in its cache for some minutes.

SlicyWeb reads https://raw.githubusercontent.com/noam76tr/slicyweb-releases/main/latest.json (lot 154 v5, Q5 B, decision 163; the GitHub API allowed only 60 requests per hour per address): a version with "-rc" is never proposed (decision 160 Q6 A). Until the first latest.json, the search says "No version of SlicyWeb published". An error of the server gives its HTTP status, a limit the minutes to wait; only no answer says to check the Internet connection.

## npm audit

npm audit counts the alerts of the build tools of electron-builder (KI-038): they are development tools, never packed in the installer. npm audit --omit=dev must report 0 vulnerabilities. Never run npm audit fix --force: it would install an old major version of electron-builder. No overrides of major versions under electron-builder 26 either (decision 171 Q9 B): KI-038 waits for electron-builder 27 stable, checked again in each lot that touches the dependencies and at the start of each phase (npm view electron-builder dist-tags).

# Online Version

The site of the online version is built on the PC of the developer, in PowerShell, in the project folder (1.5.0, lot 171, ADR-048). It is published on Cloudflare Pages, at https://slicyweb.pages.dev/ (1.6.0, lot 177, decision 183).

```text
npm run dev:web      the site with hot reload, on the address shown (http://localhost:5173/)
npm run build:web    the site in dist\web\ (static files, relative paths)
npm run preview:web  serves dist\web\ on http://localhost:4173/ (after build:web)
```

```text
Once: npx playwright install chromium (the browser of the tests of the site)
npm run test:e2e:web  builds the site, then tests it in Chromium
Open the site in Chrome or Edge (Firefox: with limits); it keeps its data in the browser,
for this address only: http://localhost:4173/ and http://localhost:5173/ do not share them
Once: npx playwright install firefox webkit (lot 177, Q38 A)
npm run test:e2e:web:smoke  builds the site, then runs the tests tagged @smoke in Firefox,
                            WebKit (the engine of Safari) and the Microsoft Edge of the
                            computer (lot 179; nothing to install on Windows 11)
```

## Create The Site On Cloudflare Pages (Once)

Free Cloudflare account, no statistics of visits (decision 175 Q7 A; decision 183 Q34 A, Q35 B):

```text
1. https://dash.cloudflare.com/sign-up: create the account (e-mail and password), confirm the e-mail
2. Workers & Pages > Create application: do NOT take the choice shown first,
   "Upload your static files" (it creates a Worker, not a Pages project); take the link to
   Pages at the bottom of the page, then "Drag and drop your files" (Upload assets)
   (1.6.1, lot 178: what Noam found on 2026-12-21)
3. Project name: slicyweb (the address becomes https://slicyweb.pages.dev/)
   If Cloudflare gives another address (name taken), stop: SITE_URL of
   src/constants/HelpConstants.ts and the help texts must change before the installer is built
4. npm run build:web, then drag the folder dist\web into the frame, then Deploy site
5. Do not turn on Web Analytics
```

## Publish The Site With A Version

The site has the version of the Windows version and is published with it (decision 175 Q6 A), between the release and latest.json (decision 183 Q40 A):

```text
1. npm run build:web (after the version of package.json is written)
2. Cloudflare > Workers & Pages > slicyweb > Create deployment > Production >
   drag the folder dist\web > Save and Deploy
3. Open https://slicyweb.pages.dev/: Help > About shows the new version "(online)"
```

dist\web holds _headers (scripts/build/web-headers.mjs): Cloudflare reads it and never serves it; it gives the Content Security Policy with frame-ancestors 'none' and the other headers of SECURITY_SPEC.md (Online Version Security). The whole folder replaces the previous version: old files are removed by Cloudflare.

A later own domain (decision 183: possible later) gives a new address: the data that the users keep in their browser (preferences, own profiles, recovery copy, licence accepted) stay with the old address.
