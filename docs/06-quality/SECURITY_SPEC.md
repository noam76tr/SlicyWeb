# SlicyWeb Smart Slicer

# SECURITY SPECIFICATION


Version: 2.13.0

Status: Approved

Priority: Critical


---

# Purpose

This document defines all security requirements for SlicyWeb Smart Slicer.

The objectives are:

- Protect application stability
- Protect user data
- Prevent corrupted imports
- Prevent malicious files
- Protect local profiles
- Protect project data
- Protect future cloud integrations

Security is mandatory.

Security must never be sacrificed for convenience.

---

# Security Philosophy

The application follows:

```text
Validate Everything

Trust Nothing

Fail Safely

Least Privilege

Local First

Backward Compatible
```

---

# Security Priorities

Priority Order:

```text
1. Data Integrity

2. Application Stability

3. User Data Protection

4. External Data Validation

5. System Reliability
```

---

# Threat Categories

Supported Threat Detection

```text
Corrupted Files

Malformed Files

Invalid Profiles

Invalid Filament Profiles

Invalid Print Presets

Schema Violations

Malicious Repositories

Invalid Configuration

Data Corruption

Cache Corruption

Version Incompatibility

Untrusted Community Profiles
```

---

# Security Layers

```text
User Input

↓

Validation Layer

↓

Application Layer

↓

Storage Layer

↓

Repository Layer

↓

AI Validation Layer
```

Every layer must validate incoming data.

---

# RepositorySync and Remote Source Security

All repository synchronization and remote data access must follow:

```text
GUI
↓
Application Layer
↓
IPC Layer
↓
Services
↓
Repositories
├── Local Storage / Cache
└── RepositorySync
    ↓
    Remote Sources
```

The following rules are mandatory:

```text
GUI must never access Remote Sources directly.
GUI must never access RepositorySync directly.
Services must never bypass the Repository layer.
Repositories must not bypass RepositorySync when retrieving remote data.
Remote data must be validated before use.
Cached data must also be validated before consumption.
Remote synchronization failures must be handled safely.
```

A repository or remote source is untrusted until validation succeeds.

---

# Printer Profile Files

The main process reads the printer profile files (DECISIONS.md, ADR-032, D4):

```text
Only two folders: data/printers/ of the application (Official, read only)
and printers/ of the user data folder (Local Custom)
The folders are fixed by the main process, never given by the renderer
Only the *.json files directly in these folders; subfolders and links are not followed
At most 1 MB per file
Each file is validated (Repository Data Schema envelope, PrinterSchema) before use
A refused file (PRN_002) never stops the loading of the other files
Results name a file by its name only, never by its path
```

The printers entered by the user (Phase 7 lot 61) are written by the main process only:

```text
Only in printers/ of the user data folder (Local Custom)
The renderer sends a printer (validated with PrinterSchema) or an id, never a path
A file name is the id of the printer chosen by the main process (user_ + random UUID),
or the name of the file loaded; only letters, digits, "_" and "-" with .json are accepted
Written to a temporary file, then renamed: never left half written
At most 1 MB per file
Official printers are never written or deleted (PRN_005)
A failed write or delete changes nothing (PRN_007); the error gives no path
```

---

# Material and Filament Profile Files

The main process reads the material and filament profile files with the same rules (DECISIONS.md, ADR-033, D6; Phase 8 lot 68):

```text
Only three folders: data/materials/ and data/filaments/ of the application (Official, read only)
and filaments/ of the user data folder (Local Custom); no material of the user
The folders are fixed by the main process, never given by the renderer
Only the *.json files directly in these folders; subfolders and links are not followed
At most 1 MB per file
Each file is validated (Repository Data Schema envelope, MaterialSchema or FilamentSchema) before use
A refused file (MAT_002, FIL_002) never stops the loading of the other files
Results name a file by its name only, never by its path
```

The filaments entered by the user (Phase 8 lot 71) are written by the main process only, with the rules of the printers of the user:

```text
Only in filaments/ of the user data folder (Local Custom)
The renderer sends a filament (validated with FilamentSchema) or an id, never a path
A file name is the id of the filament chosen by the main process (user_ + random UUID without dashes),
or the name of the file loaded; only letters, digits, "_" and "-" with .json are accepted
Written to a temporary file, then renamed: never left half written
At most 1 MB per file
Official filaments are never written or deleted (FIL_003)
A failed write or delete changes nothing (FIL_005); the error gives no path
```

---

# Preset Files Of The User

The presets of the user (Phase 15 lot 126, Preset Library; DECISIONS.md, ADR-042; decision 138, Q15 A) are read and written by the main process only, with the rules of the filaments of the user:

```text
Only in presets/ of the user data folder (Local Custom); the shipped presets of data/presets/ stay read only
The folder is fixed by the main process, never given by the renderer
Only the *.json files directly in the folder; subfolders and links are not followed
At most 1 MB per file and 100 presets; each file validated (Repository Data Schema envelope, UserPresetSchema strict)
A refused file (PRE_002) is ignored and never stops the loading of the other files
The renderer sends a preset (validated with UserPresetSchema) or an id, never a path
A file name is the id of the preset chosen by the main process (user_ + random UUID without dashes);
only letters, digits, "_" and "-" with .json are accepted
Written to a temporary file, then renamed: never left half written
Shipped presets are never written or deleted (PRE_003)
A failed write or delete changes nothing (PRE_005); the error gives no path
The name of a preset is text only: shown as typed, never run as code or used as a file name
```

---

# Profile Files Chosen By The User

A file of profiles exported or imported by the user (.wyprofiles; Phase 15 lot 131, Import And Export Of Profiles; DECISIONS.md, ADR-043; decision 142, Q13, Q16 and Q17 A). The file comes from anywhere: it is untrusted, as a Community profile.

```text
Only the main process opens the Windows dialogs, reads and writes the file
The renderer never sends a path to write; it sends the ids of the profiles of the user to export
A file read is known by the renderer through a random token only; profile:import takes the token and the choices (one file pending at a time)
Paths read: the file of the Open dialog, and a .wyprofiles dropped on the viewport (path given by Electron for the dropped file)
Only files ending with .wyprofiles are read (PRF_002); size checked before reading: 5 MB at most (PRF_003)
Header checked (format, formatVersion, strict); 300 profiles at most (PRF_003)
Each profile checked with the strict schema of its kind before it is shown; a refused profile is never written
Only the source Local Custom is accepted; a profile with another source is refused (never Official)
An id of the file: letters, digits, "_" and "-" only, 1 to 100 characters: it is the file name in the user data folder
Each profile is written through its manager, with the rules of Printer Profile Files, Material and Filament Profile Files and Preset Files Of The User (same folder, same limits, Official never changed)
The exported file is written to a temporary file, then renamed: never left half written (PRF_005)
Errors give no path; names of profiles are text only, never run as code
```

---

# Printer Profile Download

The Official printer profiles are updated from the SlicyWeb profile repository (DECISIONS.md, ADR-032, D5; Phase 7 lot 62):

```text
Download by the main process only; the renderer makes no network request (connect-src 'self' unchanged)
Only HTTPS addresses under https://raw.githubusercontent.com/noam76tr/slicyweb-profiles/
No redirection followed, no cookie or credential sent, no GitHub token in the application
index.json read on the main branch; the profile files read at the tag named by the index
index.json.sig read on main next to index.json and checked before anything else (Profile Repository Signature)
Tag vX.Y.Z and file names checked before use: no "/", no "..", file names ending with .json
At most 1 MB per file (index.json included), 20 MB for the whole download, 500 profiles,
15 seconds per file (SYNC_003)
Each file: SHA-256 equal to the one of the index, UTF-8, Repository Data Schema envelope,
PrinterSchema, source Official, id equal to the id of the index
All or nothing: one file refused refuses the whole download (SYNC_004)
Only what is needed (2.9.1, lot 171 v2): after index.json and its signature are checked, the
profile files are read only when the tag is newer than the copy of the application and the
index differs from the one of the cache; otherwise the check is "up to date" with 2 files read
The profile files are read 6 at a time (DOWNLOAD_CONCURRENCY), with the same limits; after a
first refusal no other file is started
A failed download or a cache not written keeps the profiles in use (offline use)
Errors name the repository and the file of the repository, never a local path
At most one automatic check every 24 hours, only when the setting printer.autoCheckProfiles is true;
Printer > Refresh Profiles checks at once
Version rule: profiles older than the copy of the application (tag vX.Y.Z) are never kept or used
Printers entered by the user are never changed
```

The downloaded profiles are kept in cache/printers/ of the user data folder (DATA_SCHEMA.md, Cache Schema):

```text
Profile files and index.json written in a temporary folder, then the folder replaces the old one
cache.json written to a temporary file, then renamed
Validated again at each start: cache.json, SHA-256 of index.json, Profile Repository Index Schema,
each listed file present, a regular file of 1 MB at most, with its SHA-256; no other profile file
A cache that fails is not used (CACHE_001 in the log): data/printers/ is loaded instead,
and the next check rebuilds the cache
The profile files of the cache are then validated as the other profile files (PrinterSchema)
```

The SHA-256 of index.json checks the integrity of the files; since lot 148, the signature of index.json checks their author (Profile Repository Signature; KI-025 resolved): someone who can write to the repository without the private key of the owner cannot publish profiles that the application accepts. The owner of the repository also uses two-factor authentication on GitHub.

The logic of the download and of the check (src/repositories/PrinterRepositorySync.ts, src/services/ProfileSyncService.ts) uses no Electron and no Node.js module (KI-024, option B): fetch and Web Crypto only, and the cache through the ProfileCacheStore contract, so that a future web version keeps the same rules.

# Material and Filament Profile Download

The Official materials and filaments are updated from the same profile repository, with the same rules as the printers (DECISIONS.md, ADR-033, D7; Phase 8 lot 72):

```text
materials/index.json and filaments/index.json read on the main branch, each profile file read
at the tag of its index, in the folder of its list (vX.Y.Z/materials/, vX.Y.Z/filaments/)
Same addresses, limits, timeout, SHA-256 and all-or-nothing rules as Printer Profile Download
The index must have the type of its folder (material-index, filament-index); each file is
validated with the schema of its list (Complete Material Schema, Filament Schema), source Official
Each list is checked, cached and refused on its own: a list refused does not change the others
Caches in cache/materials/ and cache/filaments/ of the user data folder, written and validated
again at each start as the printer cache; a cache that fails is not used and data/materials/ or
data/filaments/ is loaded instead
Version rule: the tag of the copy of the application is data/materials/index.json or
data/filaments/index.json
The same setting printer.autoCheckProfiles and Printer > Refresh Profiles check the three lists
Filaments entered by the user are never changed
```

The generic logic (src/repositories/ProfileRepositorySync.ts, with MaterialRepositorySync.ts and FilamentRepositorySync.ts) uses no Electron and no Node.js module (KI-024, option B).

# Profile Repository Signature

Every index.json of the profile repository is signed by its owner (lot 148; DECISIONS.md, ADR-046, Q8 A, Q9 A since decision 156 (one key), Q10 A; KI-025; DATA_SCHEMA.md, Profile Repository Index Signature Schema):

```text
Ed25519; index.json.sig next to each index.json, on main: the signature of the exact bytes of index.json
One public key in the application (src/constants/ProfileSigningKey.ts); a signature valid with it is
accepted; an empty key accepts nothing
Checked by the download of each list, before the index is read and before any profile file is requested
Refused (SYNC_004, the list in use is kept): index.json.sig missing (HTTP 404 included), more than 1 KB,
not valid with its schema, not valid with the key of the application; no key in the application
Verification with Web Crypto (Ed25519) and atob only (src/repositories/ProfileSignature.ts): no Electron,
no Node.js module (KI-024, option B)
The copies shipped with the application (data/) and the caches are not checked again: they are the
application itself, or were checked at their download
```

The key (one key since decision 156; DEVELOPER_MANUAL.md, Profile Signing Key):

```text
The pair is made once by npm run profiles:keygen, on the PC of the owner
Public key: written by the command in src/constants/ProfileSigningKey.ts, sent to GitHub with the code
Private key: a key file (DATA_SCHEMA.md, Profile Signing Key File), encrypted with a password of
12 characters at least (scrypt, then AES-256-GCM), in <user folder>/slicyweb-keys, outside the project
folder; the command never replaces an existing key file
Backup copy: the key file (encrypted) copied by the owner into a cloud folder or onto a USB key; the
password goes into a password manager, never in the same place as that copy; a signature is tried at
once after the key is made, with the password noted (2.8.2, lot 167, decision 173)
Lost key file or password: a new pair is made (npm run profiles:keygen -- --replace) and the next
version of the application carries the new public key; the users do nothing, the check stays on;
the previous version refuses the profiles signed with the new key and keeps its profiles (SYNC_004);
done once: SlicyWeb 1.0.1 (lot 167, decision 173)
The password is typed at each signature and never stored by the commands
npm run profiles:sign refuses a key whose public key is not in the application, and writes nothing
when one index cannot be signed
A key file and its password are never sent to GitHub, never written in the project, never given to Claude
```

# Mapping File Download

The mapping files of the slicers (data/templates/) are updated from the folder templates/ of the same profile repository (lot 148; DECISIONS.md, ADR-046, Q11 A):

```text
templates/index.json (type template-index) and templates/index.json.sig read on main, each file read at
the tag of the index, in its folder (vX.Y.Z/templates/<family>_family/mapping.json)
Same addresses, limits, timeout, SHA-256, signature and all-or-nothing rules as Printer Profile Download
A file name is "<family>_family/mapping.json" exactly, the folder being the id of its entry: no other folder, no ".."
Each file: family equal to its id; a file of the format of the application must be valid with the
Slicer Mapping Schema (otherwise the whole list is refused); a file of another format is kept, never read
Cache in cache/templates/ of the user data folder, written and validated again as the printer cache,
with the folders of the files; a cache that fails is not used and data/templates/ is read instead
Version rule: the tag of the copy of the application is data/templates/index.json
At each export, the main process reads the downloaded file when it is valid, otherwise the one of
data/templates/: a downloaded file never gives EXP_005
The same setting printer.autoCheckProfiles and Printer > Refresh Profiles check the mapping files
A mapping file holds names only (setting names, profile names): never code, never a path
```

# Filament System Download

The filament systems of the printers (data/filament-systems/) are updated from the folder filament-systems/ of the same profile repository (2.13.0, lot 189, Phase 20 subject 1; DECISIONS.md, ADR-050; decision 199 of Noam, Q4 A):

```text
filament-systems/index.json (type filament-system-index) and filament-systems/index.json.sig read on main,
each file read at the tag of the index (vX.Y.Z/filament-systems/<printer id>.json)
Same addresses, limits, timeout, SHA-256, signature and all-or-nothing rules as Printer Profile Download
Each file: Filament System Schema (strict), source Official, id of its entry
Cache in cache/filament-systems/ of the user data folder, written and validated again as the printer cache;
a cache that fails is not used and data/filament-systems/ is read instead
Version rule: the tag of the copy of the application is data/filament-systems/index.json
The same setting printer.autoCheckProfiles and Printer > Refresh Profiles check the filament systems
A folder of its own, never named in the index of the printers: SlicyWeb 1.0 to 1.2 read only the lists they
know (root, materials/, filaments/, templates/) at fixed addresses and never list a folder of the repository
```

---

# Application Update Check

The search for a new version of SlicyWeb (2.6.0, lot 154; DECISIONS.md, ADR-046 subject 4, decision 160, Q5 and Q6 A; DATA_SCHEMA.md 3.27.0, Application Update Schema):

```text
Main process only (src/repositories/AppUpdateCheck.ts, without Electron: KI-024 B); the window
only asks update:check and update:download (API_SPEC.md, AppIPC Channels)
One address: https://raw.githubusercontent.com/noam76tr/slicyweb-releases/main/latest.json (GET; the host
of the profiles; lot 154 v5, Q5 B: no limit of 60 requests per hour as the GitHub API)
No redirect followed; 15 seconds at most; an answer of 64 KB at most (Content-Length and read size)
The answer is JSON valid with the Latest Version File, otherwise refused
The page opened by Download is html_url of the answer, only when it starts with
https://github.com/noam76tr/slicyweb-releases/releases/ and holds only letters, digits, . _ / -
The window never gives an address to open; the page is the one of the last search started by the main
process: an older search that ends later changes nothing (2.8.1, lot 166, decision 172)
Nothing is downloaded or installed by SlicyWeb: the browser opens the page, the user downloads
No data is sent: the request carries no identifier of the user or of the PC (Q31 A)
A pre-release is never proposed
No token; a limit of the server (429, or 403 with X-RateLimit-Remaining 0 or Retry-After) gives
its own message with the wait; another HTTP status gives its status; only no answer speaks of the
Internet connection; none of them is counted for the 24 hours (lot 154 v5)
```

# Help Menu

The windows of the Help menu (2.7.0, lot 157; DECISIONS.md, ADR-046 subject 5, decision 165, Q3, Q6, Q13, Q14 A):

```text
The help files are files of the application (public/help/), read with fetch as the dictionaries;
never a file of the user, never downloaded
The reader of Markdown gives plain data; the window draws it with React elements: a text is never
read as HTML (no dangerouslySetInnerHTML), a tag is shown as typed; a link goes only to a
section of the same file, never to an address
The window opens nothing by an address or a path: app:open takes one of two fixed targets, the
page https://github.com/noam76tr/slicyweb-releases/releases (browser) and LICENSES.chromium.html
next to SlicyWeb.exe (its program)
Copy Information copies the versions of SlicyWeb, Electron, Chromium and Node.js and the
platform: no name, no path, no file of the user
No e-mail address in the application or in the licence; the only contact is the page of the
releases (Q3 A)
The list of the open-source components is written at the build; a package with an unknown licence
stops the build
```

# Network Access

No data leaves the PC (2.8.0, lot 160; DECISIONS.md, ADR-046 subject 6, decision 152 Q31 A and decision 167 Q4 A):

```text
SlicyWeb contacts only raw.githubusercontent.com: the profiles and their signatures
(slicyweb-profiles) and latest.json (slicyweb-releases), from the main process
No statistics, no crash report, no other server; the window makes no network request
github.com is only opened in the browser of the user (Download, Help > About)
The spell checker of Chromium has no language (session.setSpellCheckerLanguages([]),
spellcheck false in the window): otherwise Chromium downloads its dictionaries from a
Google server (redirector.gvt1.com) at the first window
```

Checked by the end-to-end test network.spec.ts: during a start, Printer > Refresh Profiles and Help > Check For Updates, every connection of the main process and every request of Chromium is noted and refused; only raw.githubusercontent.com is allowed.

# Online Version Security

The site of the online version (2.9.0, lot 171; DECISIONS.md, ADR-048; decision 175 Q7 A, Q18 A, Q24 A) runs SlicyWeb in the browser. Nothing is sent to a server.

```text
Content Security Policy of the site (meta tag, vite.config.mts, npm run build:web):
the policy of the built application, with one more source in connect-src:
connect-src 'self' https://raw.githubusercontent.com/noam76tr/slicyweb-profiles/
(the profiles and their signatures, read by the page; latest.json is not read:
no search for a new version on the site, Q20 A)
npm run dev:web adds the development sources of npm run dev (hot reload)
No other server: no statistics, no font, no script, no style from elsewhere
frame-ancestors and the other headers wait for the host (subject 4): a meta tag cannot set them
```

```text
Headers of the host (2.12.0, lot 177; decision 183 Q34 A, Q36 A): Cloudflare
Pages reads dist/web/_headers (scripts/build/web-headers.mjs), for every file:
Content-Security-Policy: the policy of the meta tag; frame-ancestors 'none'
X-Frame-Options: DENY (no site shows SlicyWeb in a frame, article 3 of the licence)
X-Content-Type-Options: nosniff
Referrer-Policy: no-referrer (the profile repository is never told the address)
Permissions-Policy: camera=(), microphone=(), geolocation=()
HTTPS only: *.pages.dev is under .dev, which browsers load only with HTTPS
No Web Analytics of Cloudflare; Cloudflare receives the IP address of the
visitors as any host (Privacy section of the manual, licence article 7)
```

```text
window.slicyWeb of the site (src/web/WebBridge.ts): the same allow list of
invoke channels as the preload bridge (IpcChannels.ts); every request and every
answer is copied (structuredClone), as by Electron; the same handlers validate
the data (Zod), as in Windows
The build of the site stops when the page would need a module of Node.js or of
Electron that is not given by src/web/platform/ (no hidden access)
The files of data/ are read-only in the page (/app); only /userData is written,
in IndexedDB of the site (settings, profiles of the user, caches), never on disk
The profiles of the repository are accepted only with a valid signature
(Ed25519, Web Crypto of the browser), as in Windows; a browser without Ed25519
gets the page of the supported browsers
One SlicyWeb per browser (Web Locks): a second tab never writes the same data
```

```text
Files of the computer (2.10.0, lot 172, subject 2; decision 175 Q12 to Q15,
src/web/WebFiles.ts): the page reads only the file the user chose in a window
of the browser or dropped on the window, and writes only the file the user
chose in a Save window (Chrome and Edge, File System Access) or a download;
never a folder, never another file
A file chosen is in the page only while its channel runs (/files/<id>/<name>),
then removed; it is never kept in IndexedDB. The same checks as in Windows
(Project Validation, profile files: size, schema, limits)
Recent projects (Chrome and Edge only, Q13 A): the browser keeps the handle of
each file of the list (IndexedDB, store "handles"), never its content; the
browser asks the user again for permission when one is opened (read) or saved
(write). Clear List and a project removed from the list remove its handle
The copy of the automatic save is in /userData/recovery (IndexedDB of the site),
removed by Save, New Project, Close Project or "Don't recover" (Q17 A)
Downloads: a link of the page (blob:), never an address of a server
```

```text
What only the site has (2.11.0, lot 174, subject 3; decision 175 Q11, Q20,
Q27 to Q29 A):
User licence: the same text as Windows (assets/installer, text version 2),
bundled in the site, shown before the window of SlicyWeb at the first visit
and when the text version grows; nothing of SlicyWeb runs before "I accept"
except the browser check and the data of the site. The answer is
/userData/web-license.json { version, acceptedAt } (IndexedDB of the site),
read with a strict schema: a damaged file asks the licence again
No search for a new version: no request to latest.json, Help > Check For
Updates and the automatic search are not shown; a part of the site that
cannot be loaded shows "Reload the page" (no download by the page)
The notice "Save downloads the project" (Firefox, Safari): "Don't show again"
is the key slicyweb.downloadNotice = "hidden" in the localStorage of the site;
nothing else is kept there
About and Copy Information name the browser and its version, read in the user
agent of the page; nothing is sent
The open-source components listed by the site have no Electron (not shipped)
```

---

# Project File Given By Windows

A double-click on a .wyproj starts SlicyWeb with the path on its command line (lot 154, Q1 A). The main process takes only an argument that does not start with "-", ends with .wyproj and is an existing file; the window opens it with project:openPath, as a recent project: the same Project Validation applies. One SlicyWeb at a time: a second start gives its command line to the first one (Electron single instance lock) and stops.

---

# Zero Trust Rule

All external data is considered untrusted.

Including:

```text
STL Files

3MF Files

WYPROJ Files

JSON Profiles

Material Profiles

Filament Profiles

Print Presets

Project Files

GitHub Repositories

User Imports

Cached Files
```

Until validation succeeds.

---

# Input Validation Rules

All imported data must be validated before processing.

Validation includes:

```text
Schema Validation

Field Validation

Data Type Validation

Value Range Validation

Version Validation

Integrity Validation
```

---

# File Import Security

Applicable To

```text
STL

3MF

WYPROJ
```

---

# STL Validation

Before loading:

Validate:

```text
File Exists

File Size

Header

Mesh Structure

Triangle Count

Coordinate Values
```

---

# STL Rejection Conditions

Reject when:

```text
Empty File

Corrupted Header

Invalid Geometry

Negative Triangle Count

Malformed Structure

Unsupported Encoding
```

---

# 3MF Validation

Before loading:

Validate:

```text
Archive Structure

Metadata

Model Data

Relationships

Referenced Files
```

---

# 3MF Rejection Conditions

Reject when:

```text
Missing Components

Broken References

Corrupted Archive

Invalid XML

Incomplete Package
```

How the 3MF import applies these rules (src/importer/ThreeMFParser.ts, ADR-030):

| Rule | Check |
|---|---|
| Archive Structure, Corrupted Archive | ZIP signature; every part read must decompress without error |
| Incomplete Package, Relationships | [Content_Types].xml and _rels/.rels present; the 3D model relationship points to a part of the archive |
| Invalid XML | Every XML part is well-formed (fast-xml-parser XMLValidator) and valid UTF-8; DOCTYPE refused; entities not processed |
| Model Data | Coordinates and transforms are finite numbers; vertex indices exist; known unit; at least one build item and one triangle |
| Missing Components, Broken References, Referenced Files | Every referenced object and model part exists; component cycles and nesting deeper than 32 levels refused |
| Metadata | Not read by the import (thumbnails, slicer settings and Metadata/ parts are not decompressed) |

---

# Archive Extraction Limits

Protection against zip bombs and model amplification (3MF):

```text
Only the parts needed are decompressed: .rels, .model, [Content_Types].xml

Sizes read from the central directory of the archive (correct with a data descriptor, Zip64 supported)

Declared decompressed size checked before decompression:
  one part: 500 MB at most
  all parts read: 1 GB at most

Decompression by chunks of 16 kB, stopped as soon as a part produces more than its declared size:
  the part is refused (MF_003); the work never goes beyond the declared size

Encrypted parts, unknown compression methods, duplicate names and offsets outside the file are refused (MF_003)

Triangles produced (objects reused by build items or components): 20 million at most
```

A file over these limits is refused with the code MF_004 (ERROR_CODES_SPEC.md; IMPORT_EXPORT_SPEC.md, Import Error Codes).

---

# Project File Validation

Applicable To

```text
WYPROJ
```

---

Validate:

```text
Schema Version

Scene Integrity

Printer References

Material References

Filament References

Print Preset References
```

---

Reject When:

```text
Missing References

Corrupted JSON

Unsupported Version

Invalid Structure

Broken Relationships
```

Phase 13 (lot 111; DECISIONS.md, ADR-038; decision 119 of Noam, Q16 and Q20 A): a WYPROJ file is read only by the main process (ProjectManager, WYPROJImporter) and validated in full before it is sent to the window: size at most 500 MB (PROJ_005, checked before reading), JSON, format and version (PROJ_003), ProjectSchema strict (every object, analysis, recommendation and profile; analysis and recommendation keys are objectIds of the scene), meshData decoded (base64, finite numbers, a multiple of 9 numbers; PROJ_002). A file refused changes nothing in the scene. A project file is written through a temporary file of the same folder, renamed at the end: an interruption never leaves a file half written, and a write that fails leaves the existing file unchanged (PROJ_004).

---

# Geometry Validation

Every imported model must pass:

```text
Bounding Box Validation

Vertex Validation

Normal Validation

Triangle Validation

Coordinate Validation
```

---

# Geometry Rejection Conditions

Reject when:

```text
NaN Coordinates

Infinite Coordinates

Invalid Vertices

Invalid Normals

Broken Geometry

Empty Mesh
```

---

# Profile Security

Applicable To

```text
Printer Profiles

Material Profiles

Filament Profiles

Print Presets
```

---

Validate:

```text
Required Fields

Schema Compliance

Version Compatibility

Field Types

Value Ranges
```

---

# Profile Rejection Conditions

Reject when:

```text
Missing Required Fields

Invalid Types

Invalid Values

Unsupported Version

Corrupted JSON
```

---

# Material Profile Security

Validate:

```text
Thermal Values

Cooling Values

Compatibility Rules

Printing Limits

Risk Factors
```

---

# Filament Profile Security

Validate:

```text
Material Reference

Temperature Overrides

Cooling Overrides

Retraction Values

Cost Information
```

---

# Print Preset Security

Validate:

```text
Layer Height

Wall Count

Infill Density

Support Settings

Speed Limits

Temperature Limits
```

---

# Repository Security

Applicable To:

```text
GitHub Repositories

Verified Online Sources

Community Sources
```

---

# Repository Validation

Every downloaded file must pass:

```text
Schema Validation

Integrity Validation

Version Validation

Source Verification
```

---

# Repository Rejection Conditions

Reject when:

```text
Unknown Schema

Invalid Version

Corrupted Download

Missing Required Fields

Integrity Check Failure
```

---

# RepositorySync Security Rules

RepositorySync operations must be validated before any external data is consumed.

Required validation:

```text
Schema Validation
Integrity Validation
Version Validation
Source Verification
Failure Handling
Fallback Strategy
```

Reject when:

```text
Remote Source Is Unavailable
Remote Data Is Invalid
RepositorySync Is Misconfigured
Remote Data Fails Validation
Remote Data Causes Incompatibility
```

Remote synchronization failures must never leave the application in an inconsistent state.

---

# Cache Security

Cached files must never bypass validation.

Rules:

```text
Validate Before Cache

Validate After Cache Load

Reject Corrupted Cache

Rebuild Invalid Cache
```

---

# Cache Recovery

If cache corruption is detected:

```text
Invalidate Cache

Delete Corrupted Data

Rebuild Cache

Restore Safe State
```

---

# IPC Security Rules

IPC payloads must be treated as untrusted input.

Before processing an IPC response or request:

```text
Validate payload schema
Validate required fields
Validate data types
Validate version compatibility
Reject invalid payloads
Log security events
```

Reject when:

```text
Payload Format Is Invalid
Required Fields Are Missing
Type Validation Fails
Version Is Unsupported
Payload Origin Is Untrusted
```

IPC error handling must never expose internal paths, raw stack traces, or sensitive data. 

The preload bridge accepts only the channels of the allow list (API_SPEC.md, Allowed IPC Channels).

Project channels (Phase 13, Q20 A; API_SPEC.md, ProjectIPC Channels): the window never sends a path to write. The Windows dialogs are opened by the main process; an opened or saved project is known by the window through a token (random UUID) that the main process maps to its path; a token not known is refused (PROJ_002). Only two paths are read from the window: a number of the list of recent projects, and the absolute path of a file dropped, accepted only when it ends with .wyproj. Every payload is validated with a strict schema; an invalid payload is refused with PROJ_002 without throwing.

Export channels (Phase 14, lot 117; API_SPEC.md, ExportIPC Channels): the window never sends a path. The Save dialog is opened by the main process, which writes the 3MF and the two profiles next to it, in the folder chosen only; "Show in folder" takes an export id (random UUID) known by the main process, never a path. The request is validated with a strict schema: target slicer, at most 500 objects, triangles as finite numbers (9 per triangle, 20 000 000 at most in all), printer, material, filament and recommendations by their schemas. An invalid payload is refused with EXP_006 without throwing.

---

# Slicer Export Security

Phase 14 (lot 117, ADR-040; SLICER_EXPORT_SPEC.md 2.1.0, Security Rules):

```text
The mapping files of data/templates/ are read only, validated (SlicerMappingSchema) before use; an invalid file stops the export (EXP_005)
The slicer, its installation and its own profiles are never read, changed, started or downloaded
The files are written only in the folder chosen in the Save dialog; Windows asks before replacing a file
Each file is written to a temporary file of the same folder, then renamed; a failure removes the temporary files (EXP_006)
The names written in the files (objects, project) are escaped for XML; the name proposed for the files has no character forbidden by Windows
No value of a slicer profile is copied: only the names of the profiles the exported profiles inherit from (decision 47)
```



---

# Renderer Content Security Policy

The renderer page (index.html) declares a Content Security Policy. It is added by vite.config.mts (meta tag at the top of the page).

Built application (npm run build, npm start; page loaded from disk):

```text
default-src 'none'
script-src 'self'
worker-src 'self'
style-src 'self'
font-src 'self'
img-src 'self' data: blob:
connect-src 'self'
object-src 'none'
base-uri 'none'
form-action 'none'
```

Development server (npm run dev) only, never in the built application:

```text
script-src adds 'unsafe-inline' (inline script of React Fast Refresh)
style-src adds 'unsafe-inline' (style elements inserted by Vite)
connect-src adds ws://localhost:* ws://127.0.0.1:* (hot reload)
```

Rules:

```text
No 'unsafe-eval' in any mode
Built assets are never inlined as data: URLs (vite.config.mts, build.assetsInlineLimit 0): fonts and styles are files of the application
No remote source in any mode: the renderer loads only files of the application
A component that inserts style elements (Base UI Select, ScrollArea) uses CSPProvider or a reviewed policy change
Zod runs without generated code in the page (z.config({ jitless: true }), src/utils/ZodConfig.ts,
imported first; 2.9.1, lot 171 v2): otherwise Zod 4 tries new Function("") once and the browser
reports the refused eval() in the console
A change of the policy is reviewed and recorded in CHANGELOG.md
```



---

# Version Compatibility Security

Every profile must declare:

```json
{
  "profileVersion": "1.0.0"
}
```

---

# Version Validation

Verify:

```text
Supported Version

Schema Compatibility

Migration Availability
```

---

# Version Rejection Conditions

Reject when:

```text
Unsupported Version

Unknown Schema

Invalid Migration Path
```

---

# AI Recommendation Security

AI recommendations must never bypass validation.

Every generated recommendation must be verified against:

```text
Printer Limits

Material Limits

Filament Limits

Geometry Constraints

Safety Rules
```

---

# AI Validation Rules

The AI must never recommend:

```text
Unsupported Temperatures

Unsupported Speeds

Invalid Layer Heights

Unsafe Retraction Values

Invalid Cooling Values
```

---

# Recommendation Rejection

Reject recommendations when:

```text
Printer Limits Exceeded

Material Limits Exceeded

Filament Limits Exceeded

Invalid Geometry Constraints

Validation Failure
```

---

# Confidence Security

Confidence scores must never be manipulated.

Confidence calculations must be based only on:

```text
Verified Printer Profiles

Verified Material Profiles

Verified Filament Profiles

Complete Analysis Data

Validated Recommendations
```

---

# Classification Security

Object classification must be:

```text
Deterministic

Explainable

Reproducible

Validated
```

---

# Classification Validation

Validate:

```text
Detected Features

Geometry Indicators

Classification Confidence

Final Category
```

---

# Project Security

Applicable To:

```text
WYPROJ Files

Saved Projects

Auto Save Files

Recovery Files
```

---

# Project Validation

Validate:

```text
Project Structure

Scene Data

References

Version Information

Profile Links
```

---

# Project Rejection Conditions

Reject when:

```text
Corrupted Structure

Missing References

Unsupported Version

Invalid Scene Data

Broken Links
```

---

# Auto Save Security

Auto save files must:

```text
Be Versioned

Be Verified

Be Recoverable

Be Isolated From Main Project
```

Phase 13 (Q18 A): the copy is written in the recovery folder of the user data folder (Windows: %APPDATA%\SlicyWeb\recovery), never in the file of the user: autosave.wyproj (a project file, validated as any project) and autosave.json (its description: format, version, savedAt, projectName, projectPath), each written through a temporary file then renamed; the description is written last, so a copy without a valid description is never offered.

---

# Recovery Security

Recovery operations must:

```text
Validate Backup

Validate Project Data

Verify References

Restore Safe State
```

Phase 13 (Q19 A): at start, the description and the project of the copy are validated in full before the Recovery Dialog is shown (GUI_SPEC.md). A damaged copy is moved to recovery/quarantine/<time>/ and never opened. The copy is removed at a save, at "Don't Save", at Ignore and when the window is closed normally.

---

# Local Storage Security

Store only validated data.

Rules:

```text
No Invalid Profiles

No Corrupted Cache

No Invalid Projects

No Incomplete Recovery Files
```

---

# Local Project Security Rules

Local project files must remain secure even when the application is offline.

Rules:

```text
Project files must be validated before load.
Auto-save files must be versioned.
Recovery files must be validated before restore.
Corrupted local states must be quarantined.
Cache files must be rebuilt when invalid.
```

Do not trust stored project data without validation.

---

# Logging Security

Every security event must be logged.

Required Fields:

```text
Timestamp

Severity

Source

Action

Result
```

---

# Security Event Types

```text
Validation Failure
Import Rejection
Profile Rejection
Repository Rejection
RepositorySync Failure
Remote Source Failure
Cache Corruption
Recovery Event
Version Error
IPC Validation Failure
Security Policy Violation
```

---

# Security Severity Levels

```text
Information

Warning

Error

Critical
```

---

# Repository Download Security

Downloaded content must be:

```text
Verified

Validated

Cached Safely

Version Checked
```

---

# Community Profile Security

Community content is considered untrusted.

Before use:

```text
Schema Validation

Integrity Validation

Version Validation
```

must succeed.

---

# Offline Security

The application must remain secure when:

```text
Offline

Disconnected

Repository Unavailable
```

---

# Failure Handling

If validation cannot be completed:

```text
Reject Data

Notify User

Log Event

Maintain Safe State
```

---

# Security Notifications

The user must be informed when:

```text
Import Rejected

Profile Rejected

Project Rejected

Version Unsupported

Repository Data Rejected
```

---

# Security Warning Examples

```text
Invalid STL Structure

Unsupported Profile Version

Corrupted Project File

Invalid Material Profile

Unknown Filament Profile
```

---

# Security Error Examples

```text
Repository Validation Failed

Recovery Validation Failed

Profile Integrity Failed

Geometry Validation Failed
```

---

# Security Audit Requirements

Every release must verify:

```text
File Validation

Profile Validation

Repository Validation

AI Validation

Project Validation
```

---

# Security Testing

Required:

```text
Import Testing

Profile Testing

Cache Testing

Repository Testing

Recovery Testing
```

---

# Security Compliance Rules

Every module must:

```text
Validate Inputs

Handle Errors Safely

Prevent Corruption

Log Security Events
```

---

# Future Cloud Security

Reserved For Future Versions.

Potential Features:

```text
User Authentication

Cloud Project Sync

Encrypted Storage

API Authentication

Organization Accounts
```

---

# Future Repository Security

Reserved:

```text
Digital Signatures

Repository Reputation

Publisher Verification

Trust Scoring
```

---

# Future AI Security

Reserved:

```text
Recommendation Auditing

Classification Auditing

Confidence Verification

Model Validation
```

---

# Security Review Checklist

Before Release:

```text
All Validation Rules Implemented

All Critical Tests Passed

No Known Critical Security Issues

No Data Corruption Risks

Recovery Process Verified
```

---

# Security Golden Rule

No data, profile, recommendation, or project may be trusted until validation has succeeded.

When uncertainty exists:

```text
Reject

Warn

Log

Fail Safely
```

---

# End Of Document
