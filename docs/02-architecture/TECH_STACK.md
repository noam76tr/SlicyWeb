# SlicyWeb SMART SLICER

# TECHNOLOGY STACK

Version: 2.4.1

Status: Approved

Priority: High

---



# Purpose

This document defines the official technology stack used by the project.


Goals:


- Long-term maintainability

- High performance

- Cross-platform support

- Modular architecture

- Large model support

- Professional desktop experience

- Compatibility with future extensions


All development should follow this document.


Technology changes require:


- Architecture review

- Documentation update

- Changelog update


---

# Technology Governance

Technology modifications must comply with:

```text
DOMAIN_BOUNDARIES.md

DOMAINS_DEPENDENCY_MATRIX.md

FILE_OWNERSHIP_MATRIX.md

PROJECT_IMPACT_MATRIX.md

CHANGE_CLASSIFICATION_RULES.md

CHANGE_VERIFICATION_CHECKLIST.md

DOCUMENT_UPDATE_MATRIX.md

CROSS_DOCUMENT_DEPENDENCIES.md
```

Technology changes require:

```text
Impact Analysis

Architecture Review

Compatibility Review

Documentation Review

Migration Evaluation
```

---

# Technology Selection Philosophy



Selection priorities:



1. Stability

2. Community Support

3. Performance

4. Scalability

5. Developer Experience

6. AI Development Compatibility



Avoid technologies that are:



- Experimental

- Poorly documented

- Difficult to maintain

- Rarely used



---



# Official Application Stack



```text

Frontend

    ↓

React



Desktop Runtime

    ↓

Electron



3D Rendering

    ↓

Three.js



State Management

    ↓

Zustand



Language

    ↓

TypeScript



Build Tool

    ↓

Vite



Testing

    ↓

Vitest

```



---



# Architecture Overview



```text

Electron

│

├── React

│

├── Three.js

│

├── Zustand

│

├── Services

│

├── Analysis Engine

│

└── Local Database

```



---



# Primary Language



## TypeScript



Reason:



- Type Safety

- Better Refactoring

- Large Project Support

- Better AI Assistance

- Better IDE Support



---



# TypeScript Rules



Strict Mode:



```text

Enabled

```



---



# Configuration



```json

{

  "strict": true,

  "noImplicitAny": true,

  "strictNullChecks": true

}

```



---



# UI Framework



## React



Version:



18 (major version, ADR-025)



---



# Reason



Provides:



- Component Architecture

- Reusable Interface Elements

- Fast Development

- Large Ecosystem

- Excellent Tooling



---



# React Guidelines



Use:



```text

Functional Components

```



Avoid:



```text

Class Components

```



---



# State Management



## Zustand



---



# Why Zustand



Advantages:



- Lightweight

- Fast

- Minimal Boilerplate

- Excellent for Desktop Apps

- Easy Testing



---



# Responsibilities



Zustand manages:



```text

Application State

Scene State

Selected Objects

Printer Profiles

Materials

Filaments

Print Presets

Analysis Results

Recommendations

```


---


# Forbidden


Do not use Zustand for:


```text

Temporary Form Fields


One-Time UI States

```


Use local component state instead.


---



# Desktop Framework



## Electron



Version:



45 (major version, 45.6.1 since CHANGELOG 0.1.147, ADR-025 amendment, ADR-046; npm installed 45.6.2 at Noam, ^45.6.2 in package.json, checked in 0.1.148; 45.7.0, ^45.7.0, checked again before 1.0 in 0.1.160: Node.js 24.23, Chromium 156); 44 from Phase 1 to 0.1.146



---



# Why Electron



Requirements:



- Windows Support

- Linux Support

- macOS Support

- Local File Access

- STL/3MF Import

- Future G-Code Support



---



# Benefits



Electron allows:



```text

Desktop Application

File System Access

Project Saving

Project Loading

Offline Usage

```



---



# Electron Structure



```text

Main Process

↓

Renderer Process

↓

React Application

```



---



# Communication


Use:


```text

IPC Layer

```
Technology:

```text
ipcMain
ipcRenderer
preload.ts
```


Used For:


```text

File Access

Project Save/Load

System Operations

Profile Management

```

---

# IPC Architecture Rules

Preferred Flow:

```text
Renderer
↓
IPC
↓
Service
↓
Repository
```

Renderer components must not directly access:

```text
Repositories

Storage Systems

Remote Sources
```

All communication must pass through the IPC layer.

Reference:

```text
API_SPEC.md

ARCHITECTURE.md
```

---

# 3D Rendering Engine



## Three.js



---



# Why Three.js



Provides:



- High Performance Rendering

- Large Community

- STL Support

- Extensive Documentation



---



# Responsibilities



Three.js handles:



```text

Viewport

Grid

Axes

Camera

Objects

Selection

Transformations

```



---



# Forbidden



Three.js should NOT manage:



```text

Application State

Printer Profiles

Business Logic

```



---



# STL Support



Primary Library:



```text

src/importer/StlParser.ts (project parser, binary and ASCII STL)

```



Source:



SlicyWeb (runs in the import Web Worker, ADR-029; the STLLoader of Three.js is not used)



---



# 3MF Support



Primary Libraries:


```text

fflate        ZIP decompression (Inflate stream)
fast-xml-parser   XML parts

```


Source:


npm (MIT licenses), used by src/importer/ThreeMFParser.ts and src/importer/ZipReader.ts (central directory of the archive) in the import Web Worker (ADR-030). The 3MFLoader of Three.js is not used: it needs DOMParser, which does not exist in a Web Worker.


---


# 3D Helper Libraries



Use:


```text

three/examples

```


For:



```text

Line2, LineMaterial (rings of the Rotate gizmo, lot 103; the gizmos are drawn by SlicyWeb, TransformControls is no longer used)



OrbitControls



GridHelper



AxesHelper

```



---



# UI Component Library



## shadcn/ui



Installation:



shadcn command line tool (shadcn init, shadcn add); components are copied into the repository and imported with the "@/" alias (src/), ADR-025



Settings:



Base UI component library, style base-nova, Lucide icons; components in src/gui/components/ui/ (components.json); right-to-left support (rtl: true, logical classes)

Components added: Button (button.tsx), Resizable (resizable.tsx, react-resizable-panels 4), Menubar (menubar.tsx) and Dropdown Menu (dropdown-menu.tsx)

Text direction: the Base UI DirectionProvider (@base-ui/react/direction-provider) receives the direction of the current language, so that menus follow right-to-left in Hebrew (keyboard navigation, popup placement)

Fonts: Inter (@fontsource-variable/inter) and Noto Sans Hebrew (@fontsource-variable/noto-sans-hebrew) for Hebrew characters



---



# Purpose



Provides:



```text

Professional Components



Consistent Design



Accessibility



Customization

```



---



# Components



Examples:



```text

Buttons



Dropdowns



Tabs



Dialogs



Menus



Tables



Cards

```



---



# Styling System



## Tailwind CSS



Version:



4 (major version), through @tailwindcss/vite; entry point src/gui/styles/global.css (ADR-025)



---



# Benefits



```text

Fast Development



Consistent Design



Easy Maintenance



Small Bundle Size

```



---



# Design Rules



Avoid:



```text

Large Custom CSS Files

```



Prefer:



```text

Tailwind Utilities

```



---



# Icons



## Lucide React



Version:



1 (major version, ADR-025)



---



# Purpose



Unified icon library.



Examples:



```text

Import



Save



Delete



Rotate



Scale



Printer



Material

```



---



# Data Validation



## Zod



Version:



4.6.x since CHANGELOG 0.1.146 (ADR-025 amendment, ADR-046, KI-026); 3.25.x from Phase 1 to 0.1.145



---



# Why



Validate:



```text

Printer Profiles

Material Profiles

Filament Profiles

Print Presets

Settings

Imported Data

API Responses

```


---


# File Formats


Supported:


```text

Supported:

JSON
STL
3MF
WYPROJ

Project Extension:

.wyproj

```



Future:



```text

OBJ



STEP



AMF

```



---



# Local Storage



## JSON Based



Initial Versions



---



# Storage Location



```text

User Data Folder

```



Contains:



```text

Projects



Profiles



Cache



Settings

```



---



# Future Database



Potential Upgrade



```text

SQLite

```



Only when required.



---



# GitHub Integration



## Octokit



---

# Repository Integration

Primary Technology:

```text
Octokit
```

Repository access flow:

```text
Service
↓
Repository
↓
RepositorySync
↓
GitHub
```

Direct GitHub access from GUI modules is forbidden.

---


# Purpose



Access:


```text
Printer Profiles
Material Profiles
Filament Profiles
Community Data
```


---


# Strategy



```text

Local First



Then Cache



Then GitHub

```



---



# Search Indexing



Future



Potential:



```text

FlexSearch

```



Used for:



```text

Profile Search



Printer Search



Material Search

```



---



# Geometry Analysis



## three-mesh-bvh


Installed since CHANGELOG 0.1.80: three-mesh-bvh 0.9.17 (MIT; needs three 0.159 or later). Used by src/model_analysis/PrintabilityAnalyzer.ts (thin walls, rays towards the inside) in the Web Worker of the analysis (ADR-034 D5).


---



# Purpose



Accelerated Geometry Operations



Provides:



```text

Faster Raycasting



Fast Analysis



Large Model Support

```



---



# Mathematical Calculations



Use:



```text

Native TypeScript



Three.js Math

```



Avoid unnecessary dependencies.



---



# Logging System



## Electron Log



---



# Responsibilities



```text

Debug



Info



Warnings



Errors

```



---



# Settings Management



Store:



```text

JSON Configuration Files

```



Examples:



```text

settings.json



preferences.json

```



---



# Testing Framework

## Coverage Target

Minimum:

80%

Critical Modules:

90%

## Vitest

Installed since CHANGELOG 0.1.47: vitest 5.0.3 (development dependency; requires Node.js 22.12 or later and Vite 6 to 8).

```text
Configuration: vitest.config.mts (separate from vite.config.mts: the Electron plugin and the Content Security Policy are not needed by the tests)
Tests:         tests/unit/**/*.test.ts, environment node
Delays:        30 s for each test and each hook (testTimeout, hookTimeout; lot 113)
Command:       npm test (vitest run)
```

The coverage target above is not measured yet.

---



# Responsibilities



```text

Unit Tests



Integration Tests

```



---



# UI Testing



## Testing Library



---



# Purpose



Interaction Testing



Component Testing



Accessibility Verification



---



# Online Version Build

The site of the online version (2.3.0, lot 171; DECISIONS.md, ADR-048) is built by the same Vite, in the mode "web" of vite.config.mts. No new dependency.

```text
npm run dev:web      the site on the computer, with hot reload (vite --mode web)
npm run build:web    the site in dist/web/ (vite build --mode web): static files only,
                     relative paths, for any static host
npm run preview:web  serves dist/web/ on http://localhost:4173/
```

In the mode "web": the page starts with src/web/main.ts; node:fs, node:path, node:crypto and electron are given by src/web/platform/ (the build stops on any other module of Node.js or Electron); app-data.json holds the files of data/ that the installer ships (scripts/build/web-app-data.mjs); the Content Security Policy of the site (SECURITY_SPEC.md, Online Version Security); _headers for Cloudflare Pages (2.4.0, lot 177, scripts/build/web-headers.mjs).

Host (2.4.0, lot 177, decision 183): Cloudflare Pages, the folder dist/web uploaded by hand at each version, at https://slicyweb.pages.dev/. Tests of the site: Playwright in Chromium (npm run test:e2e:web) and a smoke set in Firefox and WebKit (npm run test:e2e:web:smoke, browsers of Playwright installed once with npx playwright install firefox webkit). Lot 179: the smoke set also runs in the Microsoft Edge of the computer (Playwright channel msedge).

---

# End-To-End Testing



## Playwright



Installed since CHANGELOG 0.1.57: @playwright/test 1.64.1 (development dependency). The tests start the built Electron application (Playwright Electron support); no browser is downloaded.



```text
Configuration: playwright.config.mts (one worker: the tests use the keyboard and the mouse)
Tests:         tests/e2e/**/*.spec.ts; tests/e2e/fixtures.ts starts the application in a new user data folder for each test
Command:       npm run test:e2e (vite build, then playwright test)
Results:       test-results/ (screenshot and trace of a failed test; not in the repository)
```



On Linux, the application is started without the Chromium sandbox and with the software renderer (SwiftShader), for machines without a graphics card.



Tests of the site (2.3.0, lot 171, ADR-048): the same Playwright runs the built site in Chromium; this needs the browser of Playwright, downloaded once with npx playwright install chromium.



```text
Configuration: playwright.web.config.mts (starts vite preview --mode web on http://localhost:4173/)
Tests:         tests/e2e-web/**/*.spec.ts
Command:       npm run test:e2e:web (vite build --mode web, then playwright test)
Optional:      SLICYWEB_CHROMIUM = path of another Chromium
```



---



# Responsibilities



Validate:



```text

Imports



Transformations



Project Saving



Project Loading



GUI Workflows

```



---



# Build System



## Vite



Electron Integration:



vite-plugin-electron builds the Electron main process (src/electron/main.ts) and the preload bridge (src/electron/preload.ts) with the renderer (ADR-025).



Renderer Entry:



index.html and src/gui/main.tsx

The version of package.json is written into the main process at the build (__SLICYWEB_VERSION__, vite.config.mts; 2.2.0, lot 154): it is the version shown and compared by the search for a new version.



## electron-builder

Installed since CHANGELOG 0.1.154 (lot 154, ADR-046 subject 4): electron-builder 26.18 (^26.18.0, development dependency). npm run dist builds the application (vite build), then the Windows installer: an NSIS assistant for the current user, x64, SlicyWeb-Setup-<version>.exe in release/ (ignored by git). Settings in electron-builder.json; icon assets/icons/icon.png (512 x 512). The application is packed in an asar file with dist/ and data/ only: the main process is bundled by Vite, so no node_modules is packed. Nothing is published by electron-builder (publish null): the installers are published by hand (DEVELOPER_MANUAL.md, Windows Installer). npm audit reports alerts in the build tools of electron-builder (development only, never packed): KI-038.



---



# Why



```text

Fast Startup



Fast Build



Modern Tooling

```



---



# Package Manager



## npm



Preferred



Alternative:



```text

pnpm

```



Supported



---



# Source Control



## Git



Hosted On:



```text

GitHub

```



---



# Branch Strategy



```text

main



develop



feature/*

```



---



# CI/CD



Future



Recommended:



```text

GitHub Actions

```



---



# CI Tasks



```text

Lint



Tests



Build Verification



Schema Validation

```



---



# Code Quality



## ESLint



Mandatory



---



# Formatting



## Prettier



Mandatory



---



# Linting Rules



Required Before Commit



```text

No Errors



No Warnings

```



---



# Performance Targets



GUI Startup:



```text

< 3 seconds

```



---



# STL Loading



Medium Models



```text

< 2 seconds

```



---



# Scene FPS



Target:



```text

60 FPS

```



Minimum:



```text

30 FPS

```



---



# Memory Goals



Efficient handling of:



```text

Multiple Models



Large Models



Long Sessions

```



---



# Future Technologies


Reserved


Do Not Implement Yet


---


## G-Code Engine


Possible:


```text

Rust

```


---


## Machine Learning


Possible:


```text

ONNX Runtime

Computer Vision Models

Local Inference

```


---


## Cloud Sync



Possible:



```text

Azure



Firebase

```



---



# Forbidden Technologies



Do Not Use:



```text

jQuery



Angular



Vue



Redux



MobX

```



Reason:



Maintain stack consistency.



---



# Stack Stability Rule



Technology choices should remain stable.



Changing a core technology requires:



1. Architecture Review

2. Changelog Update

3. Migration Plan

4. Compatibility Analysis



---



# Golden Rule



Choose technologies that make the project easier to maintain five years from now, not only faster to develop today.



---



# End Of Document
