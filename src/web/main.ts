/**
 * SlicyWeb
 * Online Version Entry Point
 *
 * Starts the site (lot 171, ADR-048, decision 175), in this order:
 * 1. checks the browser and the device (BrowserCheck.ts, Q2 A, Q10 A):
 *    otherwise a page in the language of the browser, and nothing else;
 * 2. one SlicyWeb at a time (SingleTab.ts, Q18 A): otherwise the page
 *    "already open in another tab" with "Use here";
 * 3. the data of the browser, the shipped profiles and the handlers
 *    (WebMain.ts); the user licence accepted at the first visit
 *    (LicenseGate.ts, lot 174, Q28 A); then the browser is asked to keep
 *    the data (Q19 A), without waiting for the answer (lot 177 v3:
 *    Firefox asks the user, who may refuse or never answer); then
 *    window.slicyWeb (WebBridge.ts);
 * 4. the window of SlicyWeb, the same as in Windows (src/gui/main.tsx).
 * A part of the site that cannot be loaded later (new version online)
 * shows "Reload the page" (ReloadNotice.ts, lot 174, Q20 A).
 * A failure shows the page "SlicyWeb could not start".
 *
 * Based on:
 * - DECISIONS.md (ADR-048)
 * - TECH_STACK.md
 */

// First: Zod without generated code (Content Security Policy)
import "../utils/ZodConfig";
import "../gui/styles/global.css";

import { checkBrowser } from "./BrowserCheck";
import { askLicense, licenseAccepted } from "./LicenseGate";
import { watchMissingModules } from "./ReloadNotice";
import { SingleTab } from "./SingleTab";
import {
  browserLanguage,
  showStartupPage,
  type StartupLanguage,
} from "./StartupPage";
import { createWebBridge } from "./WebBridge";
import { askPersistentStorage, startWebMain } from "./WebMain";
import type { BrowserFileStore } from "./platform/BrowserFileStore";

/** Version of package.json, written by the build (vite.config.mts) */
declare const __SLICYWEB_VERSION__: string;

let store: BrowserFileStore | null = null;

async function startSite(language: StartupLanguage): Promise<void> {
  const site = await startWebMain(__SLICYWEB_VERSION__);

  store = site.store;
  // The licence, accepted once (and again when it changes)
  if (!licenseAccepted()) {
    await askLicense(language);
    await store.flush();
  }
  // Never awaited: SlicyWeb starts whatever the answer, or without one
  void askPersistentStorage();
  window.slicyWeb = createWebBridge({
    version: __SLICYWEB_VERSION__,
    files: site.files,
  });
  // The window of SlicyWeb replaces the page "already open" (Use here)
  document.getElementById("root")?.replaceChildren();
  await import("../gui/main");
}

async function start(): Promise<void> {
  const language = browserLanguage();

  watchMissingModules();

  try {
    const check = await checkBrowser();

    if (!check.ok) {
      console.error(`SlicyWeb cannot start here: ${check.missing.join(", ")}.`);
      await showStartupPage(check.reason, language, {
        missing: check.missing,
      });
      return;
    }

    const tab = new SingleTab(async () => {
      // Lot 172: the copy of the automatic save, then no question of the
      // browser when the page reloads (Use here in another tab)
      if (store) {
        const { ProjectService } = await import("../services/ProjectService");
        await ProjectService.leave().catch(() => undefined);
      }
      await store?.flush();
    });

    if (!(await tab.tryAcquire())) {
      await showStartupPage("otherTab", language, {
        onUseHere: () => {
          tab
            .takeOver()
            .then(() => startSite(language))
            .catch(async (error: unknown) => {
              console.error("SlicyWeb could not start.", error);
              await showStartupPage("failed", language);
            });
        },
      });
      return;
    }

    await startSite(language);
  } catch (error) {
    console.error("SlicyWeb could not start.", error);
    await showStartupPage("failed", language);
  }
}

void start();
