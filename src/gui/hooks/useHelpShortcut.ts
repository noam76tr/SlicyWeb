/**
 * SlicyWeb
 * Help Shortcut
 *
 * F1 opens Help > Documentation (lot 157, decision 165 of Noam, Q8 A;
 * GUI_SPEC.md, Keyboard Shortcuts). It works in the text fields too and
 * when the focus is on a title of the menu bar (read first, in the
 * capture phase); not while a window or a menu is open, as Ctrl+,.
 *
 * No business logic.
 *
 * Based on:
 * - GUI_SPEC.md (Keyboard Shortcuts, Help Menu)
 */

import { useEffect } from "react";

import { HelpService } from "../../services/HelpService";

/** Element of an open window or menu */
function isIgnoredTarget(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    target.closest('[role="dialog"], [role="alertdialog"], [role="menu"]') !==
      null
  );
}

export function useHelpShortcut(): void {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (
        event.key !== "F1" ||
        event.altKey ||
        event.shiftKey ||
        event.ctrlKey ||
        event.metaKey ||
        isIgnoredTarget(event.target) ||
        document.querySelector('[role="dialog"][data-open]')
      ) {
        return;
      }

      event.preventDefault();
      HelpService.open("manual");
    };

    window.addEventListener("keydown", onKeyDown, true);

    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, []);
}
