/**
 * SlicyWeb
 * Transform Section (Properties Panel)
 *
 * Transform of the selected object (GUI_SPEC.md, Transform Section,
 * Transform Actions):
 * - Position X, Y in mm; Position Z of one object editable downward only:
 *   lower than "on the plate", the object is sunk under the plate, and a
 *   line "Sunk by N mm" is shown under the row (lot 139, ADR-045, Q3 A,
 *   Q5 A, Q10 A); greyed out for several objects;
 * - Rotation X, Y, Z in degrees (around the axes of the plate, ADR-031);
 * - Scale X, Y, Z in %, with a lock that keeps the proportions (on by
 *   default);
 * - Size X, Y, Z in mm (along the axes of the object), linked to the scale:
 *   changing one updates the other;
 * - Reset Position, Reset Rotation, Reset Scale, Center On Bed.
 *
 * The rows follow the mode of the gizmo (decision of Noam, Phase 6):
 * - Move: Position and Scale; Reset Position, Center On Bed, Reset Scale;
 * - Rotate: Rotation; Reset Rotation;
 * - Scale: Scale and Size; Reset Scale.
 * The lock of the scale is kept in the viewport store: the Scale gizmo
 * uses the same one.
 *
 * Several objects selected (group, decisions of Noam, Phase 6): the
 * fields act like the gizmo on the group. Position: center of the group;
 * Rotation: relative turn of the group around its center (the field goes
 * back to 0); Scale: 100 % = size of the group, always uniform (the lock
 * is closed and cannot be opened); Size: size of the group. Reset
 * Position and Center On Bed move the center of the group to the center of
 * the plate; Reset Rotation and Reset Scale reset each object.
 *
 * A value is applied with Enter or when the field loses the focus; Escape
 * restores it. A comma is accepted as decimal separator; values are shown
 * with the decimal separator of the language (lot 81). Every change goes
 * through TransformService (one place for undo and redo).
 *
 * Ctrl+Z in a field (decision of Noam, Phase 6): typing not applied yet is
 * undone (the field shows the applied value again, no history action);
 * with nothing pending, Ctrl+Z is the undo of the application, at once,
 * and the field shows the new value. Ctrl+Y and Ctrl+Shift+Z: the redo of
 * the application when nothing is pending, nothing otherwise.
 *
 * Locked or hidden (lot 106, decision 112 of Noam, Q11 A, Q12 A, Q15 A):
 * while an object of the selection is locked or hidden, the fields are
 * read only (the values stay readable) and the buttons are disabled; a
 * line says why: "Object locked", "The selection contains a locked
 * object", "Object hidden", "The selection contains a hidden object".
 *
 * No business logic.
 *
 * Based on:
 * - GUI_SPEC.md (Transform Section, Transform Actions)
 * - DATA_SCHEMA.md (Transform Rules)
 * - CLAUDE.md (Internationalization Rule)
 */

import { Lock, LockOpen } from "lucide-react";
import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import type { SupportedLanguage } from "../../i18n/LanguageManager";
import { formatFieldNumber, formatQuantity } from "../../i18n/NumberFormatter";
import { TransformService, type Axis } from "../../services/TransformService";
import {
  useViewportStore,
  type TransformMode,
} from "../../state/viewportStore";
import { Button } from "../components/ui/button";
import { useTranslation } from "../hooks/useTranslation";
import { undoRedoCommand } from "../hooks/useUndoRedoShortcuts";

import type { Object3D } from "../../types/Object3D";

const AXES: Axis[] = ["x", "y", "z"];

type TransformRow = "position" | "rotation" | "scale" | "size";

type TransformAction =
  "resetPosition" | "centerOnBed" | "resetRotation" | "resetScale";

/** Rows and actions shown for each mode of the gizmo */
const MODE_LAYOUT: Record<
  TransformMode,
  { rows: TransformRow[]; actions: TransformAction[] }
> = {
  translate: {
    rows: ["position", "scale"],
    actions: ["resetPosition", "centerOnBed", "resetScale"],
  },
  rotate: { rows: ["rotation"], actions: ["resetRotation"] },
  scale: { rows: ["scale", "size"], actions: ["resetScale"] },
};

type Vector = Record<Axis, number>;

/**
 * Values shown and actions of the section, for one object or a group
 * (the same rows and fields for both).
 */
interface PanelModel {
  position: Vector;
  rotation: Vector;
  /** % */
  scale: Vector;
  /** mm */
  size: Vector;
  /** Group: always uniform, the lock cannot be opened */
  lockForced: boolean;
  setPosition: (axis: "x" | "y", value: number) => boolean;
  /** One object only (lot 139): undefined for a group */
  setPositionZ?: (value: number) => boolean;
  /** mm under the plate (lot 139) */
  sinkDepth: number;
  setRotation: (axis: Axis, degrees: number) => boolean;
  setScale: (axis: Axis, percent: number, uniform: boolean) => boolean;
  setSize: (axis: Axis, millimeters: number, uniform: boolean) => boolean;
  actions: Record<TransformAction, () => boolean>;
}

function objectModel(object: Object3D): PanelModel {
  const { objectId, transform } = object;

  return {
    position: transform.position,
    rotation: transform.rotation,
    scale: {
      x: transform.scale.x * 100,
      y: transform.scale.y * 100,
      z: transform.scale.z * 100,
    },
    size: TransformService.size(object),
    lockForced: false,
    setPosition: (axis, value) =>
      TransformService.setPosition(objectId, axis, value),
    setPositionZ: (value) => TransformService.setPositionZ(objectId, value),
    sinkDepth: TransformService.sinkDepth(object),
    setRotation: (axis, degrees) =>
      TransformService.setRotation(objectId, axis, degrees),
    setScale: (axis, percent, uniform) =>
      TransformService.setScale(objectId, axis, percent / 100, uniform),
    setSize: (axis, millimeters, uniform) =>
      TransformService.setSize(objectId, axis, millimeters, uniform),
    actions: {
      resetPosition: () => TransformService.resetPosition(objectId),
      centerOnBed: () => TransformService.centerOnBed(objectId),
      resetRotation: () => TransformService.resetRotation(objectId),
      resetScale: () => TransformService.resetScale(objectId),
    },
  };
}

function groupModel(objectIds: string[]): PanelModel {
  const info = TransformService.groupInfo(objectIds);
  const zero = { x: 0, y: 0, z: 0 };

  return {
    position: info ? info.center : zero,
    rotation: zero,
    scale: { x: 100, y: 100, z: 100 },
    size: info ? info.size : zero,
    lockForced: true,
    setPosition: (axis, value) =>
      TransformService.moveGroup(objectIds, axis, value),
    sinkDepth: 0,
    setRotation: (axis, degrees) =>
      TransformService.rotateGroup(objectIds, axis, degrees),
    setScale: (_axis, percent) =>
      TransformService.scaleGroup(objectIds, percent / 100),
    setSize: (axis, millimeters) =>
      TransformService.setGroupSize(objectIds, axis, millimeters),
    actions: {
      resetPosition: () => TransformService.centerGroupOnBed(objectIds),
      centerOnBed: () => TransformService.centerGroupOnBed(objectIds),
      resetRotation: () => TransformService.resetGroupRotation(objectIds),
      resetScale: () => TransformService.resetGroupScale(objectIds),
    },
  };
}

/** Value shown in a field: separator of the language, 2 decimals at most */
function format(value: number, language: SupportedLanguage): string {
  return formatFieldNumber(value, language);
}

function parse(text: string): number {
  const normalized = text.trim().replace(",", ".");
  return normalized === "" ? NaN : Number(normalized);
}

interface NumberFieldProps {
  axis: Axis;
  value: number;
  label: string;
  readOnly?: boolean;
  title?: string;
  /** Returns false when the value is refused */
  onCommit?: (value: number) => boolean;
}

function NumberField({
  axis,
  value,
  label,
  readOnly = false,
  title,
  onCommit,
}: NumberFieldProps): JSX.Element {
  const { language } = useTranslation();
  const [text, setText] = useState(format(value, language));
  // Typed since the value was last applied or shown
  const [dirty, setDirty] = useState(false);

  // Set by Enter and Escape, which handle the value themselves: the blur
  // that follows must not apply it again (or apply a cancelled value)
  const handled = useRef(false);

  useEffect(() => {
    if (!dirty) {
      setText(format(value, language));
    }
  }, [value, dirty, language]);

  // Typing not applied yet
  const pending = dirty && text !== format(value, language);

  const commit = (): void => {
    setDirty(false);
    const number = parse(text);

    if (
      !onCommit ||
      !Number.isFinite(number) ||
      format(number, language) === format(value, language) ||
      !onCommit(number)
    ) {
      setText(format(value, language));
    }
  };

  const onBlur = (): void => {
    if (handled.current) {
      handled.current = false;
      return;
    }

    commit();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    const command = undoRedoCommand(event);

    if (command) {
      // The history of the browser is never used: it would mix the typing
      // with values already applied
      event.preventDefault();

      if (pending) {
        if (command === "undo") {
          setText(format(value, language));
          setDirty(false);
        }
        return;
      }

      setDirty(false);

      if (command === "undo") {
        TransformService.undo();
      } else {
        TransformService.redo();
      }
    } else if (event.key === "Enter") {
      event.preventDefault();
      commit();
      handled.current = true;
      event.currentTarget.blur();
    } else if (event.key === "Escape") {
      // The value typed is dropped at once, whatever happens next
      event.preventDefault();
      setText(format(value, language));
      setDirty(false);
      handled.current = true;
      event.currentTarget.blur();
    }
  };

  return (
    <label className="flex min-w-0 items-center gap-1" title={title}>
      <span className="w-3 shrink-0 text-center font-medium text-muted-foreground uppercase">
        {axis}
      </span>
      <input
        type="text"
        inputMode="decimal"
        dir="ltr"
        aria-label={label}
        readOnly={readOnly}
        value={text}
        onFocus={() => {
          handled.current = false;
        }}
        onChange={(event) => {
          setText(event.target.value);
          setDirty(true);
        }}
        onBlur={onBlur}
        onKeyDown={onKeyDown}
        className="h-6 w-full min-w-0 rounded border border-input bg-background px-1.5 text-xs text-foreground tabular-nums outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 read-only:bg-muted read-only:text-muted-foreground"
      />
    </label>
  );
}

interface RowProps {
  title: string;
  unit: string;
  children: ReactNode;
  extra?: ReactNode;
}

function Row({ title, unit, children, extra }: RowProps): JSX.Element {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2">
        <span className="font-medium text-foreground">
          {title} <span className="text-muted-foreground">({unit})</span>
        </span>
        {extra}
      </div>
      <div className="grid grid-cols-3 gap-1.5">{children}</div>
    </div>
  );
}

export default function TransformSection({
  objects,
}: {
  /** Selected objects: one object, or a group */
  objects: Object3D[];
}): JSX.Element {
  const { t, language } = useTranslation();
  const mode = useViewportStore((state) => state.transformMode);
  const keepProportions = useViewportStore((state) => state.keepProportions);
  const setUniform = useViewportStore((state) => state.setKeepProportions);

  const model =
    objects.length === 1
      ? objectModel(objects[0])
      : groupModel(objects.map((object) => object.objectId));
  const uniform = model.lockForced || keepProportions;
  // Lot 106: no change while an object is locked or hidden
  const locked = objects.some((object) => object.locked);
  const hidden = objects.some((object) => !object.visible);
  const blocked = locked || hidden;
  const single = objects.length === 1;
  const blockedText = locked
    ? t(single ? "transform.locked" : "transform.lockedInSelection")
    : hidden
      ? t(single ? "transform.hidden" : "transform.hiddenInSelection")
      : null;
  const layout = MODE_LAYOUT[mode];
  const fieldLabel = (row: string, axis: Axis): string =>
    `${row} ${axis.toUpperCase()}`;

  const rows: Record<TransformRow, JSX.Element> = {
    position: (
      <Row title={t("transform.position")} unit={t("unit.mm")}>
        {AXES.map((axis) =>
          axis === "z" ? (
            <NumberField
              key={axis}
              axis={axis}
              value={model.position.z}
              label={fieldLabel(t("transform.position"), axis)}
              readOnly={blocked || !model.setPositionZ}
              title={t(model.setPositionZ ? "transform.sinkHint" : "transform.onPlate")}
              onCommit={model.setPositionZ}
            />
          ) : (
            <NumberField
              key={axis}
              axis={axis}
              value={model.position[axis]}
              label={fieldLabel(t("transform.position"), axis)}
              readOnly={blocked}
              onCommit={(value) => model.setPosition(axis, value)}
            />
          ),
        )}
      </Row>
    ),

    rotation: (
      <Row title={t("transform.rotation")} unit={t("unit.degree")}>
        {AXES.map((axis) => (
          <NumberField
            key={axis}
            axis={axis}
            value={model.rotation[axis]}
            label={fieldLabel(t("transform.rotation"), axis)}
            readOnly={blocked}
            onCommit={(value) => model.setRotation(axis, value)}
          />
        ))}
      </Row>
    ),

    scale: (
      <Row
        title={t("transform.scale")}
        unit={t("unit.percent")}
        extra={
          <button
            type="button"
            aria-pressed={uniform}
            aria-label={t("transform.keepProportions")}
            title={t("transform.keepProportions")}
            disabled={model.lockForced || blocked}
            onClick={() => setUniform(!keepProportions)}
            className={`rounded p-0.5 hover:bg-muted disabled:pointer-events-none disabled:opacity-60 ${
              uniform ? "text-primary" : "text-muted-foreground"
            }`}
          >
            {uniform ? (
              <Lock className="size-3.5" aria-hidden="true" />
            ) : (
              <LockOpen className="size-3.5" aria-hidden="true" />
            )}
          </button>
        }
      >
        {AXES.map((axis) => (
          <NumberField
            key={axis}
            axis={axis}
            value={model.scale[axis]}
            label={fieldLabel(t("transform.scale"), axis)}
            readOnly={blocked}
            onCommit={(value) => model.setScale(axis, value, uniform)}
          />
        ))}
      </Row>
    ),

    size: (
      <Row title={t("transform.size")} unit={t("unit.mm")}>
        {AXES.map((axis) => (
          <NumberField
            key={axis}
            axis={axis}
            value={model.size[axis]}
            label={fieldLabel(t("transform.size"), axis)}
            readOnly={blocked}
            onCommit={(value) => model.setSize(axis, value, uniform)}
          />
        ))}
      </Row>
    ),
  };

  return (
    <div className="space-y-3">
      {blockedText && (
        <p className="text-muted-foreground" data-transform-blocked="">
          {blockedText}
        </p>
      )}

      {layout.rows.map((row) => (
        <Fragment key={row}>
          {rows[row]}
          {row === "position" && model.sinkDepth > 0 && (
            <p className="text-muted-foreground" data-transform-sunk="">
              {t("transform.sunk", {
                depth: formatQuantity(model.sinkDepth, t("unit.mm"), language),
              })}
            </p>
          )}
        </Fragment>
      ))}

      <div className="grid grid-cols-2 gap-1.5">
        {layout.actions.map((action, index) => (
          <Button
            key={action}
            variant="outline"
            size="xs"
            // An odd last button takes the full width
            className={
              index === layout.actions.length - 1 && index % 2 === 0
                ? "col-span-2"
                : undefined
            }
            disabled={blocked}
            onClick={() => model.actions[action]()}
          >
            {t(`transform.${action}`)}
          </Button>
        ))}
      </div>
    </div>
  );
}
