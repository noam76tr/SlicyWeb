/**
 * SlicyWeb
 * Value Field
 *
 * One value of "Details" in the Recommendation section that the user can
 * change (Phase 15, lot 123; ADR-041; decision 135 of Noam, Q8 and Q9 A):
 * - a number field (Enter or a click elsewhere keeps the value, Escape
 *   gives the value shown back), or a list;
 * - a value changed by the user is marked with a dot and a ↺ button that
 *   gives the value of the recommendation back;
 * - "Lowered to …" under the field when the value used is lower than the
 *   value typed (a limit of the printer or of the material).
 *
 * In Hebrew, the number stays at the left of its unit (lot 89).
 *
 * No business logic: the value is kept by PrintSettingsService.
 *
 * Based on:
 * - GUI_SPEC.md 2.5.0 (Recommendation Section, Values Of The User)
 * - RECOMMENDATION_RULES.md 1.3.0 (Values Of The User)
 */

import { RotateCcw } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";

import { formatFieldNumber, formatQuantity } from "../../i18n/NumberFormatter";
import { useTranslation } from "../hooks/useTranslation";

import { FIELD_CLASS } from "../dialogs/preferences/SettingField";
import { SELECT_CLASS } from "./profileRows";

interface CommonProps {
  /** Field id (data-user-value) */
  field: string;
  label: string;
  /** The value was changed by the user */
  changed: boolean;
  onReset: () => void;
  disabled?: boolean;
}

interface NumberProps extends CommonProps {
  kind: "number";
  unit: string;
  /** Value used by the recommendation */
  value: number;
  /** Value typed by the user, when it differs from the value used */
  typed?: number | null;
  onCommit: (value: number) => void;
}

interface ListProps extends CommonProps {
  kind: "list";
  value: string;
  options: { value: string; label: string }[];
  onCommit: (value: string) => void;
}

export type ValueFieldProps = NumberProps | ListProps;

/** Reads a number typed ("0,24" and "0.24"); null when it is not one */
export function readNumber(text: string): number | null {
  const cleaned = text.trim().replace(",", ".");

  if (cleaned === "" || !/^-?\d*(\.\d*)?$/.test(cleaned)) {
    return null;
  }

  const value = Number(cleaned);

  return Number.isFinite(value) ? value : null;
}

function ResetButton({
  label,
  onReset,
  disabled,
}: {
  label: string;
  onReset: () => void;
  disabled?: boolean;
}): JSX.Element {
  const { t } = useTranslation();
  const text = t("printSettings.resetValue", { label });

  return (
    <button
      type="button"
      className="shrink-0 rounded p-0.5 text-muted-foreground hover:text-foreground disabled:opacity-50"
      aria-label={text}
      title={text}
      disabled={disabled}
      data-reset-value=""
      onClick={onReset}
    >
      <RotateCcw className="size-3" aria-hidden="true" />
    </button>
  );
}

function NumberInput({
  id,
  props,
}: {
  id: string;
  props: NumberProps;
}): JSX.Element {
  const { t, language } = useTranslation();
  const shown = formatFieldNumber(props.value, language);
  const [text, setText] = useState(shown);
  const [error, setError] = useState(false);
  const editing = useRef(false);
  const handled = useRef(false);

  useEffect(() => {
    if (!editing.current) {
      setText(shown);
      setError(false);
    }
  }, [shown]);

  const commit = (): void => {
    if (text.trim() === shown) {
      setText(shown);
      setError(false);
      return;
    }

    const value = readNumber(text);

    if (value === null) {
      setError(true);
      return;
    }

    setError(false);
    props.onCommit(value);
    // The value used comes back from the recommendation
    setText(shown);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === "Enter") {
      event.preventDefault();
      commit();
      event.currentTarget.blur();
      handled.current = true;
    } else if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      setText(shown);
      setError(false);
      handled.current = true;
      event.currentTarget.blur();
    }
  };

  return (
    <>
      {/* Left to right: in Hebrew the number stays at the left of its unit */}
      <span className="flex items-center gap-1" dir="ltr">
        <input
          id={id}
          type="text"
          inputMode="decimal"
          dir="ltr"
          value={text}
          disabled={props.disabled}
          aria-invalid={error}
          aria-describedby={error ? `${id}-error` : undefined}
          onFocus={() => {
            editing.current = true;
            handled.current = false;
          }}
          onChange={(event) => {
            setText(event.target.value);
            setError(false);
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
          className={`${FIELD_CLASS.replace("w-full", "w-16")} text-end`}
        />
        <bdi
          className="w-10 shrink-0 whitespace-nowrap"
          dir="ltr"
          data-unit=""
        >
          {props.unit}
        </bdi>
      </span>
      {error && (
        <span
          id={`${id}-error`}
          role="alert"
          className="basis-full text-end text-destructive"
        >
          {t("printSettings.invalidNumber")}
        </span>
      )}
      {!error && props.typed !== undefined && props.typed !== null && (
        <span className="basis-full text-end text-muted-foreground" data-lowered="">
          {t("printSettings.lowered", {
            value: formatQuantity(props.value, props.unit, language),
          })}
        </span>
      )}
    </>
  );
}

export default function ValueField(props: ValueFieldProps): JSX.Element {
  const id = `user-value-${props.field}`;

  return (
    <div
      className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5"
      data-user-value={props.field}
      data-changed={props.changed ? "true" : undefined}
    >
      <label htmlFor={id} className="flex min-w-0 flex-1 items-center gap-1">
        {props.changed && (
          <span
            aria-hidden="true"
            className="size-1.5 shrink-0 rounded-full bg-primary"
            data-changed-dot=""
          />
        )}
        <span className="truncate">{props.label}</span>
      </label>

      <span className="flex items-center gap-0.5">
        {props.changed && (
          <ResetButton
            label={props.label}
            onReset={props.onReset}
            disabled={props.disabled}
          />
        )}
        {props.kind === "list" ? (
          <select
            id={id}
            value={props.value}
            disabled={props.disabled}
            onChange={(event) => props.onCommit(event.target.value)}
            className={`${SELECT_CLASS} w-28`}
          >
            {props.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        ) : null}
      </span>

      {props.kind === "number" && <NumberInput id={id} props={props} />}
    </div>
  );
}
