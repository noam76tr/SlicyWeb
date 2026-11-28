/**
 * SlicyWeb
 * Setting Field
 *
 * A number of the Preferences window (lot 114, decision 123 of Noam,
 * Q3 A; GUI_SPEC.md, Preferences Window), as the fields of the Costs
 * section of Phase 12 (GUI_SPEC.md, Cost Section):
 * - the label, then its unit right after it, separated by one space, in
 *   the direction of reading: at the right of the label in English and
 *   French, at its left in Hebrew ("מרווח בין עצמים mm"); the unit is
 *   isolated left to right, so it never moves to the other side of the
 *   label (request of Noam, 2026-11-28, lot 114 v2);
 * - a value is kept when the field is left (Tab, a click elsewhere) or
 *   with Enter; Escape gives the saved value back;
 * - parse() reads the text typed (a comma is accepted as decimal
 *   separator); a value refused shows its error under the field, in red,
 *   and is not kept;
 * - the value is shown with the decimal separator of the language.
 *
 * No business logic: parse() and onCommit() come from the services.
 *
 * Based on:
 * - GUI_SPEC.md (Preferences Window, Cost Section, Localization Support)
 */

import { useEffect, useRef, useState, type KeyboardEvent } from "react";

import { formatFieldNumber } from "../../../i18n/NumberFormatter";
import { useTranslation } from "../../hooks/useTranslation";

export const FIELD_CLASS =
  "h-7 w-full min-w-0 rounded border border-input bg-background px-1.5 text-xs text-foreground tabular-nums outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 aria-invalid:border-destructive disabled:opacity-50";

/** Reading of a field: a number (or null, not given), or an error key */
export type SettingFieldResult =
  { ok: true; value: number | null } | { ok: false; error: string };

interface SettingFieldProps {
  id: string;
  label: string;
  unit: string;
  /** Saved value; null: not given (empty field) */
  value: number | null;
  /** Reads the text typed */
  parse: (text: string) => SettingFieldResult;
  /** Keeps the value */
  onCommit: (value: number | null) => Promise<unknown>;
  /** Text of an empty field */
  placeholder?: string;
  /** Values of the error text ({limit}…) */
  errorValues?: Record<string, string>;
  /** Text under the field */
  help?: string;
  disabled?: boolean;
  /** Number shown from the saved value (minutes from seconds…) */
  display?: (value: number) => number;
}

export default function SettingField({
  id,
  label,
  unit,
  value,
  parse,
  onCommit,
  placeholder,
  errorValues,
  help,
  disabled = false,
  display = (shownValue) => shownValue,
}: SettingFieldProps): JSX.Element {
  const { t, language } = useTranslation();
  const shown =
    value === null ? "" : formatFieldNumber(display(value), language);
  const [text, setText] = useState(shown);
  const [error, setError] = useState<string | null>(null);
  const editing = useRef(false);
  const handled = useRef(false);

  // The saved value, when it changes from elsewhere (another printer…)
  useEffect(() => {
    if (!editing.current) {
      setText(shown);
      setError(null);
    }
  }, [shown]);

  const commit = (): void => {
    // Unchanged: nothing to keep (a saved value is always valid)
    if (text.trim() === shown) {
      setText(shown);
      setError(null);
      return;
    }

    const result = parse(text);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setError(null);

    // Shown at once in the format of the language ("25,5" -> "25.5")
    setText(
      result.value === null
        ? ""
        : formatFieldNumber(display(result.value), language),
    );

    if (result.value !== value) {
      void onCommit(result.value);
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === "Enter") {
      event.preventDefault();
      commit();
    } else if (event.key === "Escape") {
      // Escape gives the saved value back; it does not close the window
      event.preventDefault();
      event.stopPropagation();
      setText(shown);
      setError(null);
      handled.current = true;
      event.currentTarget.blur();
    }
  };

  const described = [error ? `${id}-error` : null, help ? `${id}-help` : null]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block" data-setting-label={id}>
        <span className="font-medium text-foreground">{label}</span>{" "}
        <bdi
          className="whitespace-nowrap text-muted-foreground"
          dir="ltr"
          data-setting-unit
        >
          {unit}
        </bdi>
      </label>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        dir="ltr"
        value={text}
        disabled={disabled}
        placeholder={placeholder}
        aria-invalid={error !== null}
        aria-describedby={described || undefined}
        onFocus={() => {
          editing.current = true;
          handled.current = false;
        }}
        onChange={(event) => {
          setText(event.target.value);
          setError(null);
        }}
        onBlur={() => {
          editing.current = false;

          if (handled.current) {
            handled.current = false;
            return;
          }

          commit();
        }}
        onKeyDown={onKeyDown}
        className={FIELD_CLASS}
      />
      {error && (
        <p id={`${id}-error`} className="text-destructive" role="alert">
          {t(error, errorValues)}
        </p>
      )}
      {help && (
        <p id={`${id}-help`} className="text-muted-foreground">
          {help}
        </p>
      )}
    </div>
  );
}
