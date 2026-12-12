/**
 * SlicyWeb
 * Help Document Dialog
 *
 * The windows Help > Documentation (F1) and Help > Release Notes (Phase
 * 16, subject 5, lot 157, ADR-046; decision 165 of Noam, Q4 to Q10 A):
 * - a window inside SlicyWeb, as Preferences; Escape, × or Close closes
 *   it (Q4 A);
 * - on the start side, the table of contents: one line per section (on
 *   the right in Hebrew, Q5 A); the section chosen is shown alone, the
 *   first one at opening; no search;
 * - the text is the help file of the language shown (public/help/
 *   <language>/manual.md or release-notes.md, Q6 A, Q9 A): it changes
 *   with the language; a link of the text opens its section;
 * - Release Notes: one section per version, the newest first (Q10 A).
 *
 * No business logic: HelpService reads the files.
 *
 * Based on:
 * - GUI_SPEC.md (Help Menu)
 */

import { useEffect, useRef, useState } from "react";

import { HelpService } from "../../services/HelpService";
import { useHelpStore } from "../../state/helpStore";
import type { HelpDocument } from "../../utils/HelpMarkdown";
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

import HelpMarkdownView from "./HelpMarkdownView";

type Kind = "manual" | "releaseNotes";

const TITLE_KEYS: Record<Kind, string> = {
  manual: "help.documentation",
  releaseNotes: "help.releaseNotes",
};

function HelpDocumentWindow({ kind }: { kind: Kind }): JSX.Element {
  const { t, language } = useTranslation();
  const open = useHelpStore((state) => state.window === kind);
  const [document, setDocument] = useState<HelpDocument | null>(null);
  const [failed, setFailed] = useState(false);
  const [sectionId, setSectionId] = useState<string | null>(null);
  const contentRef = useRef<HTMLElement>(null);

  // The file of the language shown, read again at each opening
  useEffect(() => {
    if (!open) {
      return;
    }

    let current = true;

    setFailed(false);
    void HelpService.loadDocument(kind, language).then((loaded) => {
      if (!current) {
        return;
      }

      setDocument(loaded);
      setFailed(loaded === null);
      setSectionId((previous) =>
        loaded?.sections.some((section) => section.id === previous)
          ? previous
          : (loaded?.sections[0]?.id ?? null),
      );
    });

    return () => {
      current = false;
    };
  }, [open, kind, language]);

  // A new opening starts at the first section
  useEffect(() => {
    if (!open) {
      setSectionId(null);
    }
  }, [open]);

  const section =
    document?.sections.find((item) => item.id === sectionId) ??
    document?.sections[0] ??
    null;

  const show = (id: string): void => {
    if (document?.sections.some((item) => item.id === id)) {
      setSectionId(id);
      contentRef.current?.scrollTo({ top: 0 });
    }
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
        data-help-window={kind}
        className="grid h-[85vh] max-h-[85vh] grid-rows-[auto_minmax(0,1fr)_auto] text-sm sm:max-w-4xl"
      >
        <DialogHeader>
          <DialogTitle>{t(TITLE_KEYS[kind])}</DialogTitle>
          <DialogDescription>
            {document?.title ?? (failed ? "" : t("help.loading"))}
          </DialogDescription>
        </DialogHeader>

        {failed ? (
          <p role="alert" className="text-destructive">
            {t("help.loadFailed")}
          </p>
        ) : (
          <div className="grid min-h-0 grid-cols-[14rem_minmax(0,1fr)] gap-4">
            <nav
              aria-label={t("help.contents")}
              className="min-h-0 overflow-y-auto border-e border-border pe-2"
            >
              <ul className="space-y-0.5">
                {document?.sections.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      data-help-section={item.id}
                      aria-current={
                        item.id === section?.id ? "page" : undefined
                      }
                      onClick={() => show(item.id)}
                      className="w-full rounded px-2 py-1 text-start hover:bg-muted aria-[current=page]:bg-muted aria-[current=page]:font-medium"
                    >
                      {item.title}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>

            <section
              ref={contentRef}
              aria-label={section?.title ?? t(TITLE_KEYS[kind])}
              data-help-content={section?.id ?? ""}
              className="min-h-0 overflow-y-auto pe-2"
            >
              {section && (
                <>
                  <h3 className="mb-3 text-base font-semibold text-foreground">
                    {section.title}
                  </h3>
                  <HelpMarkdownView blocks={section.blocks} onLink={show} />
                </>
              )}
            </section>
          </div>
        )}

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

/** Documentation and Release Notes (one of them open at a time) */
export default function HelpDocumentDialog(): JSX.Element {
  return (
    <>
      <HelpDocumentWindow kind="manual" />
      <HelpDocumentWindow kind="releaseNotes" />
    </>
  );
}
