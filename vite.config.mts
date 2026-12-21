/**
 * SlicyWeb
 * Vite Configuration
 *
 * .mts extension: the file is loaded as an ES module, while
 * package.json stays CommonJS for the Electron main process (ADR-025).
 *
 * Builds:
 * - The renderer (index.html, src/gui/main.tsx) into dist/renderer/
 * - The Electron main process (src/electron/main.ts) into dist/electron/
 * - The Electron preload bridge (src/electron/preload.ts) into dist/electron/
 *
 * Renderer: Tailwind CSS 4 (@tailwindcss/vite) and the "@/" alias
 * for src/ (shadcn/ui prerequisite, ADR-025).
 *
 * Size warning: the renderer bundle includes Three.js (Phase 4, 3D
 * viewport) and is about 950 kB. The application is loaded from disk
 * by Electron, not downloaded, so this size does not slow its start.
 * The warning limit is raised to 1500 kB (DECISIONS.md, ADR-025), so
 * that it still reports an unexpected growth of the bundle.
 *
 * Content Security Policy (SECURITY_SPEC.md, Renderer Content Security
 * Policy): a <meta> tag is added at the top of index.html.
 * - Built application (npm run build, npm start): strict policy,
 *   only files of the application ('self'); no inline script, no
 *   eval, no network access. Assets are never inlined as data: URLs
 *   (build.assetsInlineLimit 0): the policy allows fonts from the
 *   application files only.
 * - Development server (npm run dev): also allows the inline script of
 *   React Fast Refresh, the <style> tags inserted by Vite and the
 *   WebSocket of hot reload. Never used by the built application.
 *
 * Open-source components (lot 157, decision 165 Q13 A): at each build of
 * the renderer, the list of the packages shipped, with their licence
 * texts, is written to dist/renderer/licenses/third-party.json (read by
 * Help > About). A package with an unknown licence or without licence
 * text stops the build (scripts/build/third-party-licenses.mjs).
 *
 * The output paths match src/electron/main.ts, which loads
 * preload.js next to itself and ../renderer/index.html.
 *
 * Online version (lot 171, ADR-048, decision 175): mode "web"
 * (npm run build:web, npm run dev:web, npm run preview:web) builds the
 * same window as a site, into dist/web/:
 * - entry src/web/main.ts instead of src/gui/main.tsx (checks of the
 *   browser, one tab at a time, storage of the browser, web bridge, then
 *   the window of src/gui/);
 * - the code of the main process that the site runs in the page (shared
 *   handlers, storage, profiles) receives the platform layer of
 *   src/web/platform/ under the names "node:fs", "node:path",
 *   "node:crypto" and "electron"; any other module of Node.js or Electron
 *   stops the build;
 * - app-data.json: the profiles of data/ in one file
 *   (scripts/build/web-app-data.mjs);
 * - relative paths only (base "./"): the site works at any address, with
 *   any host of static pages (Q3 and Q4 chosen in subject 4);
 * - Content Security Policy of the site: as the built application, and
 *   connect-src also allows the profile repository
 *   (https://raw.githubusercontent.com/noam76tr/slicyweb-profiles/) and
 *   nothing else (Q7 A);
 * - _headers (lot 177, decision 183 Q36 A): the headers of the site for
 *   Cloudflare Pages, with the same policy and frame-ancestors 'none'
 *   (scripts/build/web-headers.mjs).
 *
 * Based on:
 * - DECISIONS.md (ADR-025)
 * - TECH_STACK.md
 */

import { readFileSync } from "node:fs";
import { builtinModules } from "node:module";
import { fileURLToPath } from "node:url";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import electron from "vite-plugin-electron";

import { collectThirdPartyLicenses } from "./scripts/build/third-party-licenses.mjs";
import { APP_DATA_FILE, buildAppData } from "./scripts/build/web-app-data.mjs";
import { HEADERS_FILE, buildWebHeaders } from "./scripts/build/web-headers.mjs";

const electronExternals = [
  "electron",
  ...builtinModules,
  ...builtinModules.map((name) => `node:${name}`),
];

/**
 * Content Security Policy of the built application
 * (loaded from disk with BrowserWindow.loadFile).
 */
const PRODUCTION_CSP = [
  "default-src 'none'",
  "script-src 'self'",
  "worker-src 'self'",
  "style-src 'self'",
  "font-src 'self'",
  "img-src 'self' data: blob:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join("; ");

/**
 * Content Security Policy of the development server (npm run dev):
 * inline script of React Fast Refresh, <style> tags of Vite,
 * WebSocket of hot reload on localhost. No eval.
 */
const DEVELOPMENT_CSP = [
  "default-src 'none'",
  "script-src 'self' 'unsafe-inline'",
  "worker-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  "img-src 'self' data: blob:",
  "connect-src 'self' ws://localhost:* ws://127.0.0.1:*",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join("; ");

/**
 * The only address the site reads besides its own files: the profile
 * repository (ProfileRepositorySync.ts, ADR-032 D5; decision 175 Q7 A)
 */
const PROFILE_REPOSITORY =
  "https://raw.githubusercontent.com/noam76tr/slicyweb-profiles/";

/** Content Security Policy of the site (mode "web", lot 171) */
const WEB_CSP = PRODUCTION_CSP.replace(
  "connect-src 'self'",
  `connect-src 'self' ${PROFILE_REPOSITORY}`,
);

/** Content Security Policy of npm run dev:web */
const WEB_DEVELOPMENT_CSP = DEVELOPMENT_CSP.replace(
  "connect-src 'self'",
  `connect-src 'self' ${PROFILE_REPOSITORY}`,
);

/**
 * Adds the Content Security Policy at the top of index.html:
 * development policy with the dev server, production policy in builds.
 */
function contentSecurityPolicy(web = false): Plugin {
  return {
    name: "slicyweb-content-security-policy",
    transformIndexHtml: {
      order: "pre",
      handler(_html, context) {
        return [
          {
            tag: "meta",
            attrs: {
              "http-equiv": "Content-Security-Policy",
              content: web
                ? context.server
                  ? WEB_DEVELOPMENT_CSP
                  : WEB_CSP
                : context.server
                  ? DEVELOPMENT_CSP
                  : PRODUCTION_CSP,
            },
            injectTo: "head-prepend",
          },
        ];
      },
    },
  };
}

/**
 * Writes licenses/third-party.json in the built renderer (lot 157,
 * Q13 A); stops the build on an unknown licence or a missing text.
 */
function thirdPartyLicenses(web = false): Plugin {
  return {
    name: "slicyweb-third-party-licenses",
    apply: "build",
    generateBundle() {
      // The site ships no Electron (lot 174, Q29 A)
      const { packages, problems } = collectThirdPartyLicenses(
        fileURLToPath(new URL(".", import.meta.url)),
        web ? [] : undefined,
      );

      if (problems.length > 0) {
        this.error(
          `Open-source licences to check (scripts/build/third-party-licenses.mjs):\n${problems.join("\n")}`,
        );
      }

      this.emitFile({
        type: "asset",
        fileName: "licenses/third-party.json",
        source: `${JSON.stringify({ format: 1, packages }, null, 2)}\n`,
      });
    },
  };
}

/** Version of package.json, given to the main process (lot 154) */
const VERSION = (
  JSON.parse(
    readFileSync(new URL("./package.json", import.meta.url), "utf8"),
  ) as {
    version: string;
  }
).version;

/** Folder of the project (vite.config.mts is at its root) */
const ROOT = fileURLToPath(new URL(".", import.meta.url));

/** Online version: src/web/main.ts starts the site, icon of the tab (lot 171) */
function webEntry(): Plugin {
  return {
    name: "slicyweb-web-entry",
    transformIndexHtml: {
      order: "pre",
      handler(html) {
        if (!html.includes('src="/src/gui/main.tsx"')) {
          throw new Error("index.html: entry /src/gui/main.tsx not found.");
        }
        // The icon of SlicyWeb in the tab of the browser
        return html
          .replace('src="/src/gui/main.tsx"', 'src="/src/web/main.ts"')
          .replace(
            "</title>",
            '</title>\n    <link rel="icon" type="image/png" href="/assets/icons/icon.png" />',
          );
      },
    },
  };
}

/** Online version: app-data.json, the profiles of data/ (lot 171) */
function webAppData(): Plugin {
  const dataFolder = fileURLToPath(new URL("./data", import.meta.url));

  return {
    name: "slicyweb-web-app-data",
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        if (request.url?.split("?")[0] !== `/${APP_DATA_FILE}`) {
          next();
          return;
        }
        response.setHeader("Content-Type", "application/json");
        response.end(buildAppData(dataFolder));
      });
    },
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: APP_DATA_FILE,
        source: buildAppData(dataFolder),
      });
    },
  };
}

/** Online version: _headers for Cloudflare Pages (lot 177, Q36 A) */
function webHeaders(): Plugin {
  return {
    name: "slicyweb-web-headers",
    apply: "build",
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: HEADERS_FILE,
        source: buildWebHeaders(WEB_CSP),
      });
    },
  };
}

/**
 * Online version: the platform layer given to the code of the main
 * process under the names of Node.js and Electron (ADR-048)
 */
const WEB_PLATFORM_ALIASES = [
  { find: /^(node:)?fs$/, replacement: `${ROOT}src/web/platform/node-fs.ts` },
  {
    find: /^(node:)?path$/,
    replacement: `${ROOT}src/web/platform/node-path.ts`,
  },
  {
    find: /^node:crypto$/,
    replacement: `${ROOT}src/web/platform/node-crypto.ts`,
  },
  // Lot 172: the folder proposed by the dialogs (ProjectIPC, ExportIPC)
  { find: /^(node:)?os$/, replacement: `${ROOT}src/web/platform/node-os.ts` },
  { find: /^electron$/, replacement: `${ROOT}src/web/platform/electron.ts` },
];

/**
 * Stops the build of the site when the page would need another module of
 * Node.js or Electron than the platform layer
 */
function webNoNodeModules(): Plugin {
  const forbidden = new Set([
    ...builtinModules,
    ...builtinModules.map((name) => `node:${name}`),
  ]);

  return {
    name: "slicyweb-web-no-node-modules",
    enforce: "pre",
    resolveId(source, importer) {
      if (forbidden.has(source) || source.startsWith("electron/")) {
        throw new Error(
          `The online version cannot use "${source}" (imported by ${importer ?? "?"}).`,
        );
      }
      return null;
    },
  };
}

/** Configuration of the site (mode "web", lot 171) */
const webConfig = defineConfig({
  base: "./",
  resolve: {
    alias: [...WEB_PLATFORM_ALIASES, { find: "@", replacement: `${ROOT}src` }],
  },
  define: { __SLICYWEB_VERSION__: JSON.stringify(VERSION) },
  plugins: [
    webNoNodeModules(),
    webEntry(),
    contentSecurityPolicy(true),
    thirdPartyLicenses(true),
    webAppData(),
    webHeaders(),
    react(),
    tailwindcss(),
  ],
  build: {
    outDir: "dist/web",
    emptyOutDir: true,
    chunkSizeWarningLimit: 1500,
    assetsInlineLimit: 0,
    rolldownOptions: {
      output: {
        // Lot 172: Zod and its setting without generated code
        // (src/utils/ZodConfig.ts) in one file, run before any other
        // file that checks data; otherwise a check made while the files
        // are loaded tries eval() (refused by the Content Security Policy)
        codeSplitting: {
          groups: [
            {
              name: "zod",
              test: /node_modules[\\/]zod[\\/]|src[\\/]utils[\\/]ZodConfig\.ts$/,
            },
          ],
        },
      },
    },
  },
  preview: {
    port: 4173,
    strictPort: true,
  },
});

const electronBuild = {
  outDir: "dist/electron",
  emptyOutDir: false,
  rolldownOptions: {
    external: electronExternals,
  },
};

const desktopConfig = defineConfig({
  // Relative asset paths: the built index.html is loaded from disk
  // with BrowserWindow.loadFile (src/electron/main.ts).
  base: "./",
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  plugins: [
    contentSecurityPolicy(),
    thirdPartyLicenses(),
    react(),
    tailwindcss(),
    electron([
      {
        entry: "src/electron/main.ts",
        vite: {
          build: electronBuild,
          define: { __SLICYWEB_VERSION__: JSON.stringify(VERSION) },
        },
      },
      {
        entry: "src/electron/preload.ts",
        vite: {
          build: electronBuild,
        },
      },
    ]),
  ],
  build: {
    outDir: "dist/renderer",
    emptyOutDir: true,
    chunkSizeWarningLimit: 1500,
    // No data: URL for small assets (fonts under 4 kB were inlined and
    // refused by font-src 'self'); every asset is a file of the application.
    assetsInlineLimit: 0,
  },
});

export default defineConfig(({ mode }) =>
  mode === "web" ? webConfig : desktopConfig,
);
