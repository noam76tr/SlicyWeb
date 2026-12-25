/**
 * SlicyWeb
 * Transform Mode Bar
 *
 * Buttons Move, Rotate, Scale over the 3D viewport (top, start side):
 * they choose the gizmo of the selected object, like the keys G, R, S;
 * the active tool is shown highlighted. They are the only mode buttons
 * (not in the main toolbar), active only when an object is selected and
 * grayed out otherwise (decisions of Noam, Phase 6).
 *
 * Next to them, the button Overhangs (lot 82) turns the Overhang Display
 * on and off, like View > Show Overhangs: the faces beyond 45 degrees of
 * all the objects are drawn in red in the viewport. It is a separate
 * toolbar, pressed while the display is on, grayed out while the scene has
 * no object; the display is off at each start (not saved).
 *
 * Beside it, the button Supports (Phase 19, lot 182, decision 187, Q26 A)
 * turns the Support Display on and off, like View > Show Supports: the
 * zones that will be supported in green, the overhangs left without
 * support in red, with a legend of two lines under the buttons while it
 * is on. One display at a time: Overhangs and Supports turn each other off.
 *
 * Mounted by the GUI over the viewport, in the top row of the import drop
 * zone (ImportDropZone, lot 104), before the messages: the Viewport Domain
 * does not depend on the GUI.
 *
 * No business logic.
 *
 * Based on:
 * - GUI_SPEC.md (Toolbar Buttons, Object Gizmos, Keyboard Shortcuts,
 *   Overhang Display)
 * - CLAUDE.md (Internationalization Rule)
 */

import {
  LifeBuoy,
  Move,
  Rotate3d,
  Scaling,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";

import { useObjectStore } from "../../state/objectStore";
import {
  useViewportStore,
  type TransformMode,
} from "../../state/viewportStore";
import { useTranslation } from "../hooks/useTranslation";

const MODES: {
  mode: TransformMode;
  key: string;
  shortcut: string;
  icon: LucideIcon;
}[] = [
  { mode: "translate", key: "transform.move", shortcut: "G", icon: Move },
  { mode: "rotate", key: "transform.rotate", shortcut: "R", icon: Rotate3d },
  { mode: "scale", key: "transform.scale", shortcut: "S", icon: Scaling },
];

export default function TransformModeBar(): JSX.Element {
  const { t } = useTranslation();
  const transformMode = useViewportStore((state) => state.transformMode);
  const setTransformMode = useViewportStore((state) => state.setTransformMode);
  const hasSelection = useObjectStore(
    (state) => state.selectedObjectId !== null,
  );
  const hasObjects = useObjectStore((state) => state.objects.length > 0);
  const showOverhangs = useViewportStore((state) => state.showOverhangs);
  const setShowOverhangs = useViewportStore((state) => state.setShowOverhangs);
  const overhangsLabel = t("view.overhangs");
  const showSupports = useViewportStore((state) => state.showSupports);
  const setShowSupports = useViewportStore((state) => state.setShowSupports);

  return (
    <div className="pointer-events-auto flex gap-2">
      <div
        role="toolbar"
        aria-label={t("transform.title")}
        className="flex gap-0.5 rounded-lg border border-border bg-card/90 p-0.5 shadow-sm"
      >
        {MODES.map(({ mode, key, shortcut, icon: Icon }) => {
          const label = t(key);

          return (
            <button
              key={mode}
              type="button"
              aria-pressed={mode === transformMode}
              disabled={!hasSelection}
              title={`${label} (${shortcut})`}
              onClick={() => setTransformMode(mode)}
              className="flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs text-foreground hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring aria-pressed:bg-primary aria-pressed:text-primary-foreground disabled:pointer-events-none disabled:opacity-40"
            >
              <Icon className="size-4" aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col items-start gap-1">
      <div
        role="toolbar"
        aria-label={t("view.showOverhangs")}
        className="flex gap-0.5 rounded-lg border border-border bg-card/90 p-0.5 shadow-sm"
      >
        <button
          type="button"
          aria-pressed={showOverhangs}
          disabled={!hasObjects}
          title={t("view.showOverhangs")}
          onClick={() => setShowOverhangs(!showOverhangs)}
          className="flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs text-foreground hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring aria-pressed:bg-primary aria-pressed:text-primary-foreground disabled:pointer-events-none disabled:opacity-40"
        >
          <TriangleAlert className="size-4" aria-hidden="true" />
          <span>{overhangsLabel}</span>
        </button>
        <button
          type="button"
          aria-pressed={showSupports}
          disabled={!hasObjects}
          title={t("view.showSupports")}
          onClick={() => setShowSupports(!showSupports)}
          className="flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs text-foreground hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring aria-pressed:bg-primary aria-pressed:text-primary-foreground disabled:pointer-events-none disabled:opacity-40"
        >
          <LifeBuoy className="size-4" aria-hidden="true" />
          <span>{t("view.supports")}</span>
        </button>
      </div>

      {showSupports && hasObjects && (
        <ul
          aria-label={t("view.supportsLegend")}
          data-role="support-legend"
          className="flex flex-col justify-center gap-0.5 rounded-lg border border-border bg-card/90 px-2 py-1 text-xs text-foreground shadow-sm"
        >
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2.5 rounded-sm bg-[#30a46c]" />
            {t("view.supportsLegendSupported")}
          </li>
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2.5 rounded-sm bg-[#e5484d]" />
            {t("view.supportsLegendUnsupported")}
          </li>
        </ul>
      )}
      </div>
    </div>
  );
}
