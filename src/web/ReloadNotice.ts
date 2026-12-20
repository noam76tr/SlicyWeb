/**
 * SlicyWeb
 * Reload Notice (online version)
 *
 * A new version of SlicyWeb was put online while the page was open
 * (lot 174, decision 175 Q20 A): the parts of the old version that the
 * page loads later are no longer on the site. The site never searches
 * for updates; when such a part cannot be loaded, a band at the top of
 * the page says "A new version of SlicyWeb is online. Reload the page."
 * with a button "Reload". Shown once.
 *
 * Plain DOM, in the language of the window (or of the browser), with the
 * texts of public/locales/ (keys web.reload.*).
 *
 * Based on:
 * - GUI_SPEC.md (Online Version)
 * - DECISIONS.md (ADR-048)
 */

import { browserLanguage, textsFor, type StartupLanguage } from "./StartupPage";

/** Messages of the browsers when a module of the site cannot be loaded */
const MISSING_MODULE = [
  /dynamically imported module/i,
  /Importing a module script failed/i,
  /Unable to preload CSS/i,
];

/** The error is a part of the site that could not be loaded */
export function isMissingModule(reason: unknown): boolean {
  const message =
    reason instanceof Error ? reason.message : String(reason ?? "");

  return MISSING_MODULE.some((pattern) => pattern.test(message));
}

function windowLanguage(): StartupLanguage {
  const language = document.documentElement.lang;

  return language === "en" || language === "fr" || language === "he"
    ? language
    : browserLanguage();
}

let shown = false;

/** Shows the band (once) */
export async function showReloadNotice(
  reload: () => void = () => location.reload(),
): Promise<void> {
  if (shown) {
    return;
  }
  shown = true;

  const t = await textsFor(windowLanguage());
  const band = document.createElement("div");
  band.dataset.reloadNotice = "";
  band.setAttribute("role", "alert");
  band.dir = "auto";
  band.className =
    "fixed inset-x-0 top-0 z-[1000] flex items-center justify-center gap-3 bg-primary px-4 py-2 text-sm text-primary-foreground shadow";

  const text = document.createElement("span");
  text.textContent = t("web.reload.text");

  const button = document.createElement("button");
  button.type = "button";
  button.className =
    "rounded-md border border-primary-foreground px-3 py-1 font-medium";
  button.textContent = t("web.reload.button");
  button.addEventListener("click", () => reload());

  band.append(text, button);
  document.body.append(band);
}

/** Listens to the parts of the site that cannot be loaded */
export function watchMissingModules(): void {
  // Vite: a part (and its styles) loaded on demand is missing
  window.addEventListener("vite:preloadError", (event) => {
    event.preventDefault();
    void showReloadNotice();
  });
  window.addEventListener("unhandledrejection", (event) => {
    if (isMissingModule(event.reason)) {
      void showReloadNotice();
    }
  });
}
