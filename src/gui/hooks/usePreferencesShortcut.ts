/**
 * SlicyWeb
 * Preferences Shortcut
 *
 * Ctrl+, (Cmd+, on a Mac) opens the Preferences window, as Edit >
 * Preferences (lot 114, decision 123 of Noam, Q2 A; GUI_SPEC.md,
 * Keyboard Shortcuts). The key is read from its position (the comma key)
 * when the layout gives another character (Hebrew). It works in the text
 * fields too (a comma typed with Ctrl means nothing there), and when the
 * focus is on a title of the menu bar (read first, in the capture phase);
 * not while a window or a menu is open.
 *
 * No business logic.
 *
 * Based on:
 * - GUI_SPEC.md (Keyboard Shortcuts, Edit Menu, Preferences Window)
 */

import { useEffect } from "react";

import { openPreferences } from "../dialogs/PreferencesDialog";

/** Element of an open window or menu */
function isIgnoredTarget(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    target.closest('[role="dialog"], [role="alertdialog"], [role="menu"]') !==
      null
  );
}

export function usePreferencesShortcut(): void {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (
        event.altKey ||
        event.shiftKey ||
        !(event.ctrlKey || event.metaKey) ||
        !(event.key === "," || event.code === "Comma") ||
        isIgnoredTarget(event.target) ||
        document.querySelector('[role="dialog"][data-open]')
      ) {
        return;
      }

      event.preventDefault();
      openPreferences();
    };

    window.addEventListener("keydown", onKeyDown, true);

    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, []);
}
