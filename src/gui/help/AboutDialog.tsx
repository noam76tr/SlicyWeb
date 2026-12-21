/**
 * SlicyWeb
 * About Dialog
 *
 * The window Help > About (Phase 16, subject 5, lot 157, ADR-046;
 * decision 165 of Noam, Q1, Q3, Q13 and Q14 A):
 * - SlicyWeb, its version and its copyright;
 * - the page of the versions of SlicyWeb, always shown, opened in the
 *   browser (the only contact, Q3 A);
 * - the versions of Electron, Chromium and Node.js, and Copy Information
 *   (for a question or a problem, Q14 A);
 * - Licence: the full text of the user licence, in the language shown
 *   (the text of the installer, Q1 and Q2 A);
 * - Open-Source Components: the packages shipped (name, version,
 *   licence); a click on a line shows its full licence text; the first
 *   line opens LICENSES.chromium.html of the installation folder, the
 *   licences of Electron and Chromium (Q13 A).
 * Escape, × or Close closes the window.
 * Windows version (lot 177, decision 183 Q39 A): the address of SlicyWeb
 * online, opened in the browser.
 *
 * No business logic: HelpService reads, copies and opens.
 *
 * Based on:
 * - GUI_SPEC.md (Help Menu, About Window)
 */

import { useEffect, useState } from "react";

import { RELEASES_PAGE_URL, SITE_URL } from "../../constants/HelpConstants";
import {
  HelpService,
  type OpenSourceComponent,
} from "../../services/HelpService";
import { useHelpStore } from "../../state/helpStore";
import { browserVersion, isWeb } from "../../utils/Platform";
import { Button } from "../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import { useTranslation } from "../hooks/useTranslation";

/** Part shown under the versions */
type View =
  | { kind: "none" }
  | { kind: "license" }
  | { kind: "components" }
  | { kind: "component"; component: OpenSourceComponent };

/** Short message under a button, or null */
type Note = { key: string; error: boolean } | null;

function TextBox({
  text,
  label,
}: {
  text: string;
  label: string;
}): JSX.Element {
  return (
    <pre
      aria-label={label}
      tabIndex={0}
      dir="auto"
      className="max-h-full min-h-0 overflow-auto whitespace-pre-wrap break-words rounded border border-border bg-muted/40 p-3 font-sans text-xs"
    >
      {text}
    </pre>
  );
}

export default function AboutDialog(): JSX.Element {
  const { t, language } = useTranslation();
  const open = useHelpStore((state) => state.window === "about");
  const info = useHelpStore((state) => state.info);
  const [view, setView] = useState<View>({ kind: "none" });
  const [components, setComponents] = useState<
    OpenSourceComponent[] | null | undefined
  >(undefined);
  const [note, setNote] = useState<Note>(null);
  // Online version (lot 174, Q29 A): the browser, no Electron
  const web = isWeb();

  // A new opening shows the versions only
  useEffect(() => {
    if (!open) {
      setView({ kind: "none" });
      setNote(null);
    }
  }, [open]);

  const showComponents = (): void => {
    setView({ kind: "components" });

    if (components === undefined || components === null) {
      void HelpService.loadComponents().then(setComponents);
    }
  };

  const copy = (): void => {
    void HelpService.copyInfo().then((copied) =>
      setNote(
        copied
          ? { key: "about.copied", error: false }
          : { key: "about.copyFailed", error: true },
      ),
    );
  };

  const openReleases = (): void => {
    void HelpService.openReleasesPage().then((opened) =>
      setNote(opened ? null : { key: "about.openFailed", error: true }),
    );
  };

  const openSite = (): void => {
    void HelpService.openSitePage().then((opened) =>
      setNote(opened ? null : { key: "about.openFailed", error: true }),
    );
  };

  const openChromium = (): void => {
    void HelpService.openChromiumLicenses().then((opened) =>
      setNote(opened ? null : { key: "about.chromiumFailed", error: true }),
    );
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) HelpService.close();
      }}
    >
      <DialogContent
        closeLabel={t("action.close")}
        data-about=""
        className="grid max-h-[85vh] grid-rows-[auto_auto_minmax(0,1fr)_auto] text-sm sm:max-w-2xl"
      >
        <DialogHeader>
          <DialogTitle>{t("about.title")}</DialogTitle>
          <DialogDescription>{t("about.description")}</DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div>
            <p className="font-semibold text-foreground" data-about-version="">
              SlicyWeb{" "}
              <bdi>
                {info
                  ? t(web ? "about.versionOnline" : "about.version", {
                      version: info.version,
                    })
                  : ""}
              </bdi>
            </p>
            <p className="text-xs text-muted-foreground">
              {t("about.copyright")}
            </p>
          </div>

          {web ? (
            <p className="text-xs">
              <button
                type="button"
                data-about-releases=""
                onClick={openReleases}
                className="text-primary underline underline-offset-2 hover:no-underline"
              >
                {t("web.windowsVersion")}
              </button>
            </p>
          ) : (
            <p className="text-xs">
              {t("about.releases")}{" "}
              <button
                type="button"
                data-about-releases=""
                onClick={openReleases}
                className="text-primary underline underline-offset-2 hover:no-underline"
              >
                <bdi>{RELEASES_PAGE_URL}</bdi>
              </button>
              <br />
              {t("about.online")}{" "}
              <button
                type="button"
                data-about-site=""
                onClick={openSite}
                className="text-primary underline underline-offset-2 hover:no-underline"
              >
                <bdi>{SITE_URL}</bdi>
              </button>
            </p>
          )}

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
            <dl className="flex flex-wrap gap-x-4" data-about-runtime="">
              {(web
                ? [[t("about.browser"), browserVersion()]]
                : [
                    ["Electron", info?.electron],
                    ["Chromium", info?.chrome],
                    ["Node.js", info?.node],
                  ]
              ).map(([name, value]) => (
                <div key={name} className="flex gap-1">
                  <dt>{name}</dt>
                  <dd>
                    <bdi>{value ?? "?"}</bdi>
                  </dd>
                </div>
              ))}
            </dl>
            <Button variant="outline" size="sm" onClick={copy}>
              {t("about.copyInfo")}
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant={view.kind === "license" ? "secondary" : "outline"}
              size="sm"
              aria-pressed={view.kind === "license"}
              onClick={() =>
                setView(
                  view.kind === "license"
                    ? { kind: "none" }
                    : { kind: "license" },
                )
              }
            >
              {t("about.license")}
            </Button>
            <Button
              variant={
                view.kind === "components" || view.kind === "component"
                  ? "secondary"
                  : "outline"
              }
              size="sm"
              aria-pressed={
                view.kind === "components" || view.kind === "component"
              }
              onClick={() =>
                view.kind === "components" || view.kind === "component"
                  ? setView({ kind: "none" })
                  : showComponents()
              }
            >
              {t("about.components")}
            </Button>
          </div>

          {note && (
            <p
              role={note.error ? "alert" : "status"}
              className={`text-xs ${note.error ? "text-destructive" : "text-muted-foreground"}`}
            >
              {t(note.key)}
            </p>
          )}
        </div>

        <div className="flex min-h-0 flex-col gap-2">
          {view.kind === "license" && (
            <TextBox
              label={t("about.license")}
              text={HelpService.licenseText(language)}
            />
          )}

          {view.kind === "components" && (
            <div className="flex min-h-0 flex-col gap-2 text-xs">
              <p>{t("about.componentsIntro")}</p>
              {components === null ? (
                <p role="alert" className="text-destructive">
                  {t("about.componentsFailed")}
                </p>
              ) : (
                <ul
                  aria-label={t("about.components")}
                  className="min-h-0 space-y-0.5 overflow-y-auto"
                >
                  {!web && (
                    <li>
                      <button
                        type="button"
                        data-about-chromium=""
                        onClick={openChromium}
                        className="w-full rounded px-2 py-1 text-start hover:bg-muted"
                      >
                        {t("about.chromium")}
                      </button>
                    </li>
                  )}
                  {(components ?? []).map((component) => (
                    <li key={`${component.name}@${component.version}`}>
                      <button
                        type="button"
                        data-about-component={component.name}
                        onClick={() =>
                          setView({ kind: "component", component })
                        }
                        className="flex w-full gap-2 rounded px-2 py-1 text-start hover:bg-muted"
                      >
                        <bdi className="flex-1 truncate">{component.name}</bdi>
                        <bdi className="text-muted-foreground">
                          {component.version}
                        </bdi>
                        <bdi className="w-28 truncate text-muted-foreground">
                          {component.license}
                        </bdi>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {view.kind === "component" && (
            <>
              <div className="flex items-center gap-2 text-xs">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setView({ kind: "components" })}
                >
                  {t("about.back")}
                </Button>
                <bdi className="font-medium">
                  {view.component.name} {view.component.version} (
                  {view.component.license})
                </bdi>
              </div>
              <TextBox
                label={`${view.component.name} ${view.component.version}`}
                text={view.component.text}
              />
            </>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            size="sm"
            onClick={() => HelpService.close()}
          >
            {t("action.close")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
