/**
 * SlicyWeb
 * Startup Page (online version)
 *
 * The pages the site shows instead of SlicyWeb (lot 171, ADR-048;
 * decision 175 Q2 A, Q10 A, Q18 A), in the language of the browser
 * (English, French or Hebrew, right to left in Hebrew), with the texts
 * of public/locales/ (keys web.*):
 * - "device": SlicyWeb needs a computer;
 * - "browser": this browser cannot run SlicyWeb, with the supported
 *   browsers and the link to the Windows version;
 * - on "device" and "browser", a small line "Missing: ..." names what the
 *   check found missing (lot 177 v2), for the user who reports a problem
 *   and for the tests; the names are technical (WebGL 2, Web Locks...)
 *   and stay in English, left to right;
 * - "otherTab": SlicyWeb is already open in another tab, button
 *   "Use here";
 * - "failed": SlicyWeb could not start (load the page again);
 * - "license" (lot 174, decision 175 Q28 A): the user licence, with
 *   "I accept" and "I refuse", at the first visit and when the licence
 *   changes;
 * - "licenseRefused": SlicyWeb cannot be used without the licence,
 *   button "Read the licence".
 * Plain DOM: shown before the window of src/gui/ is loaded, and on
 * browsers that cannot run it.
 *
 * Based on:
 * - GUI_SPEC.md (Localization)
 * - DECISIONS.md (ADR-048)
 */

import { RELEASES_PAGE_URL } from "../constants/HelpConstants";

export type StartupLanguage = "en" | "fr" | "he";

export type StartupPageKind =
  "device" | "browser" | "otherTab" | "failed" | "license" | "licenseRefused";

/** Language of the browser among the three of SlicyWeb, English otherwise */
export function browserLanguage(
  languages: readonly string[] = navigator.languages ?? [navigator.language],
): StartupLanguage {
  for (const tag of languages) {
    const code = tag.toLowerCase().split("-")[0];

    if (code === "fr" || code === "he") {
      return code;
    }
    if (code === "en") {
      return "en";
    }
  }
  return "en";
}

type Texts = Record<string, string>;

async function loadTexts(language: StartupLanguage): Promise<Texts> {
  const response = await fetch(
    new URL(`locales/${language}.json`, document.baseURI),
  );

  if (!response.ok) {
    throw new Error(`locales/${language}.json: HTTP ${response.status}`);
  }
  return (await response.json()) as Texts;
}

/** Texts of the language, then English, then the key itself */
export async function textsFor(
  language: StartupLanguage,
): Promise<(key: string) => string> {
  const [texts, english] = await Promise.all([
    loadTexts(language).catch(() => ({}) as Texts),
    language === "en"
      ? Promise.resolve({} as Texts)
      : loadTexts("en").catch(() => ({}) as Texts),
  ]);

  return (key) => texts[key] ?? english[key] ?? key;
}

function element<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== undefined) {
    node.textContent = text;
  }
  return node;
}

export interface StartupPageOptions {
  /** What the browser check found missing ("device" and "browser") */
  missing?: readonly string[];
  /** "Use here" of the page "otherTab" */
  onUseHere?: () => void;
  /** The text of the licence of the page "license" */
  licenseText?: string;
  /** "I accept" and "I refuse" of the page "license" */
  onAccept?: () => void;
  onRefuse?: () => void;
  /** "Read the licence" of the page "licenseRefused" */
  onReadAgain?: () => void;
}

function button(text: string, primary: boolean, onClick: () => void) {
  const node = element(
    "button",
    primary
      ? "rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
      : "rounded-md border border-border px-4 py-2 text-sm font-medium disabled:opacity-50",
    text,
  );
  node.type = "button";
  node.addEventListener("click", () => {
    node.disabled = true;
    onClick();
  });
  return node;
}

/** Shows the page in #root (replaces what it holds) */
export async function showStartupPage(
  kind: StartupPageKind,
  language: StartupLanguage,
  options: StartupPageOptions = {},
): Promise<void> {
  const t = await textsFor(language);
  const root = document.getElementById("root") ?? document.body;

  document.documentElement.lang = language;
  document.documentElement.dir = language === "he" ? "rtl" : "ltr";
  document.title = "SlicyWeb";

  const page = element(
    "main",
    "flex min-h-screen items-center justify-center bg-background p-8 text-foreground",
  );
  page.dataset.startupPage = kind;

  const box = element(
    "div",
    kind === "license"
      ? "flex w-full max-w-3xl flex-col gap-4"
      : "flex max-w-lg flex-col gap-4",
  );
  box.append(element("h1", "text-xl font-semibold", t(`web.${kind}.title`)));
  box.append(
    element("p", "text-sm text-muted-foreground", t(`web.${kind}.text`)),
  );

  if (kind === "browser" || kind === "device") {
    const link = element(
      "a",
      "text-sm text-primary underline",
      t("web.windowsVersion"),
    );
    link.href = RELEASES_PAGE_URL;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    box.append(link);

    if (options.missing && options.missing.length > 0) {
      const missing = element(
        "p",
        "text-xs text-muted-foreground",
        `${t("web.missing")} `,
      );
      missing.dataset.startupMissing = "";
      const names = element("bdi", "", options.missing.join(", "));
      names.dir = "ltr";
      missing.append(names);
      box.append(missing);
    }
  }

  if (kind === "license") {
    const text = element(
      "pre",
      "max-h-[55vh] overflow-auto whitespace-pre-wrap break-words rounded border border-border bg-muted/40 p-3 font-sans text-xs",
      options.licenseText ?? "",
    );
    text.dir = "auto";
    text.tabIndex = 0;
    text.setAttribute("aria-label", t("web.license.title"));
    box.append(text);

    const buttons = element("div", "flex flex-wrap gap-2");
    if (options.onAccept) {
      buttons.append(button(t("web.license.accept"), true, options.onAccept));
    }
    if (options.onRefuse) {
      buttons.append(button(t("web.license.refuse"), false, options.onRefuse));
    }
    box.append(buttons);
  }

  if (kind === "licenseRefused" && options.onReadAgain) {
    const readAgain = button(
      t("web.licenseRefused.readAgain"),
      false,
      options.onReadAgain,
    );
    readAgain.classList.add("self-start");
    box.append(readAgain);
  }

  if (kind === "otherTab" && options.onUseHere) {
    const button = element(
      "button",
      "self-start rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50",
      t("web.otherTab.useHere"),
    );
    const onUseHere = options.onUseHere;
    button.type = "button";
    button.addEventListener("click", () => {
      button.disabled = true;
      onUseHere();
    });
    box.append(button);
  }

  page.append(box);
  root.replaceChildren(page);
}
