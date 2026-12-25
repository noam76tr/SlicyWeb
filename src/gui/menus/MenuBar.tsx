/**
 * SlicyWeb
 * Menu Bar
 *
 * The nine menus of GUI_SPEC.md (Menu Bar to Help Menu): File, Edit,
 * View, Printer, Material, Filament, Tools, Language, Help.
 *
 * Active items:
 * - Language: changes the interface language (saved in the user
 *   settings, I18nProvider);
 * - File > New Project (Ctrl+N), Open Project (Ctrl+O), Recent Projects
 *   (the 10 last projects, Clear List; disabled while the list is empty),
 *   Save (Ctrl+S), Save As (Ctrl+Shift+S), Close Project (disabled while
 *   the project is empty and never saved), Exit (Phase 13, lot 111,
 *   decision 119 of Noam, Q8 A: Open WYPROJ and Export WYPROJ removed);
 *   ProjectService asks "Save the changes?" first when the project is
 *   modified (Q13 A);
 * - View (Phase 4): perspective or orthographic projection, the seven
 *   view presets and Reset View (viewport store); Show Overhangs (lot 82):
 *   turns the Overhang Display on and off, like the button Overhangs over
 *   the viewport, disabled while the scene has no object; Show All
 *   (Alt+H, lot 106): every hidden object shown, disabled while none is
 *   hidden;
 * - File > Import… (Ctrl+I; Phase 19 subject 1, lot 179; Import STL and
 *   Import 3MF of Phase 5 before): system file dialog with the STL and
 *   3MF files together, as the Import button of the toolbar, import
 *   (openImportDialog, ImportService);
 * - Edit > Select All, Edit > Deselect All (Phase 6): selects all the
 *   objects, clears the object selection;
 * - Edit > Undo, Edit > Redo (Phase 6): last change of transform
 *   (TransformService), disabled while their history is empty; also
 *   Delete and Duplicate (lot 100);
 * - Edit > Duplicate (Ctrl+D), Edit > Delete (Del) (lot 100): duplicate
 *   (ObjectEditService) or delete (DeleteObjectsDialog, confirmation for
 *   several objects) the selected objects; disabled while no object is
 *   selected;
 * - Edit > Arrange (A) (lot 101, Q5 A): all the objects placed on the
 *   build plate without contact (ArrangeService); disabled while the scene
 *   has no object;
 * - Edit > Preferences (Ctrl+,) (lot 114, Q2 A): opens the Preferences
 *   window (PreferencesDialog);
 * - Printer > Select Printer (Phase 7): moves the focus to the printer
 *   selector of the Properties Panel (PrinterSection), when the menu
 *   closes (otherwise the menu gives the focus back to its title);
 * - Printer > Manage Printers (Phase 7 lot 61): opens the Printer
 *   Manager (PrinterManagerDialog);
 * - Printer > Refresh Profiles (Phase 7 lot 62): checks the SlicyWeb
 *   profile repository now (PrinterSelectionService.refresh);
 * - Material > Select Material, Filament > Select Filament (Phase 8 lot
 *   70): move the focus to the selectors of the Material and Filament
 *   sections, like Printer > Select Printer;
 * - these three items open the Printer tab of the Properties Panel first,
 *   when another tab is open (lot 93, PropertiesTabService): the tab
 *   changes because the user asked for it, never by itself;
 * - Filament > Manage Filaments (Phase 8 lot 71): opens the Filament
 *   Manager (FilamentManagerDialog);
 * - Tools > Analyze Models, Tools > Recompute Analysis (Phase 9 lot 80):
 *   analysis of the objects without an analysis up to date, analysis of
 *   the selected objects again (AnalysisService); disabled while the
 *   scene has no object, Recompute Analysis while no object is selected;
 * - Tools > Generate Recommendations (Phase 10 lot 88, ADR-035 D11):
 *   generates again the recommendations of the selected objects (all the
 *   objects when none is selected; RecommendationService); disabled while
 *   the scene has no object, or no printer or no material is selected;
 * - Tools > Optimize Orientation (Phase 11 lot 98, ADR-036 D4): searches
 *   and applies the best orientation of the selected objects (all the
 *   objects when none is selected; OptimizationService); disabled while
 *   the scene has no object or while a search runs;
 * - Tools > Manage Presets… (Phase 15 lot 126, ADR-042): opens the window
 *   Manage Presets (PresetManagerDialog);
 * - Help > Check For Updates (Phase 16 lot 154, ADR-046): searches for a
 *   new version of SlicyWeb now (UpdateService); the result is shown in
 *   the bar under the Toolbar;
 * - Help > Documentation (F1), Release Notes, About (Phase 16 lot 157,
 *   decision 165): open their window (HelpService);
 * - the other items are visible and disabled until the phase that
 *   provides their action.
 *
 * Shortcuts are those of GUI_SPEC.md (Keyboard Shortcuts); they are
 * displayed only, and become active with their action.
 *
 * No business logic.
 *
 * Based on:
 * - GUI_SPEC.md (Menu Bar, Keyboard Shortcuts, Overhang Display)
 * - CLAUDE.md (Internationalization Rule)
 */

import { Fragment, useRef } from "react";

import type { SupportedLanguage } from "../../i18n/LanguageManager";
import type { PropertiesTab } from "../../types/UserPreferences";
import { AnalysisService } from "../../services/AnalysisService";
import { ArrangeService } from "../../services/ArrangeService";
import { ObjectEditService } from "../../services/ObjectEditService";
import { ObjectStateService } from "../../services/ObjectStateService";
import { PrinterSelectionService } from "../../services/PrinterSelectionService";
import { ProfileFileService } from "../../services/ProfileFileService";
import { ProjectService } from "../../services/ProjectService";
import { PropertiesTabService } from "../../services/PropertiesTabService";
import { optimizeOrientation } from "../../services/OptimizationService";
import {
  openPrintOptimization,
  useCanOptimizePrintSettings,
} from "../dialogs/PrintOptimizationDialog";
import { generateRecommendations } from "../../services/RecommendationService";
import { useMaterialStore } from "../../state/materialStore";
import { usePrinterStore } from "../../state/printerStore";
import { TransformService } from "../../services/TransformService";
import { HelpService } from "../../services/HelpService";
import { UpdateService } from "../../services/UpdateService";
import { useHistoryStore } from "../../state/historyStore";
import { useObjectStore } from "../../state/objectStore";
import { useOptimizationTaskStore } from "../../state/optimizationTaskStore";
import { useProjectStore } from "../../state/projectStore";
import {
  useViewportStore,
  type ViewPreset,
  type ViewportProjection,
} from "../../state/viewportStore";
import { canReopenFiles, isWeb } from "../../utils/Platform";
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "../components/ui/menubar";
import { LANGUAGE_NAME_KEYS, useTranslation } from "../hooks/useTranslation";
import { IMPORT_ACCEPT, openImportDialog } from "../import/openImportDialog";
import { deleteSelectedObjects } from "../dialogs/DeleteObjectsDialog";
import { openExport } from "../dialogs/ExportDialog";
import { openFilamentManager } from "../dialogs/FilamentManagerDialog";
import { openPresetManager } from "../dialogs/PresetManagerDialog";
import { openPreferences } from "../dialogs/PreferencesDialog";
import { openPrinterManager } from "../dialogs/PrinterManagerDialog";
import { FILAMENT_SELECTOR_ID } from "../sidebar/FilamentSection";
import { MATERIAL_SELECTOR_ID } from "../sidebar/MaterialSection";
import { PRINTER_SELECTOR_ID } from "../sidebar/PrinterSection";

interface MenuItemDefinition {
  /** Dictionary key of the item label */
  key: string;

  /** Shortcut shown next to the item (GUI_SPEC.md, Keyboard Shortcuts) */
  shortcut?: string;

  /** Action of the item; an item without action is disabled */
  action?: () => void;

  /** Id of the element that gets the focus when the menu closes */
  focusId?: string;

  /**
   * Tab of the Properties Panel that holds focusId, opened by the item
   * (lot 93: the tab changes only on this command of the user)
   */
  focusTab?: PropertiesTab;

  /** History read to enable the item (Undo, Redo) */
  history?: "undo" | "redo";

  /**
   * Enabled only when the scene has objects, or objects are selected, or
   * the scene has objects and a printer and a material are selected
   * (recommend), or the scene has objects and no search runs (optimize),
   * or an object is hidden (hidden: View > Show All, lot 106)
   */
  needs?:
    | "objects"
    | "selection"
    | "recommend"
    | "optimize"
    | "hidden"
    | "project"
    | "export"
    | "timeMaterial";

  /** The submenu of the recent projects (lot 111, Q17 A) */
  recent?: boolean;
}

interface MenuDefinition {
  /** Dictionary key of the menu title */
  key: string;

  /** Groups of items, separated by a line */
  groups: MenuItemDefinition[][];
}

function requestView(view: ViewPreset): () => void {
  return () => {
    useViewportStore.getState().requestView(view);
  };
}

/** Import Profiles… (Open dialog, then the Import window; lot 131) */
function openProfileImport(): void {
  void ProfileFileService.openImport();
}

/** Export Profiles… (the Export window; lot 131) */
function openProfileExport(): void {
  ProfileFileService.openExport();
}

/**
 * Items hidden in the online version: File > Exit (lot 172, a page
 * cannot close its tab), Help > Check For Updates (lot 174, Q20 A: the
 * site is up to date when the page is loaded)
 */
const WEB_HIDDEN_ITEMS = new Set(["app.exit", "help.checkUpdates"]);

/** Items of a menu */
function visibleGroups(menu: MenuDefinition): MenuItemDefinition[][] {
  return isWeb()
    ? menu.groups
        .map((group) => group.filter((item) => !WEB_HIDDEN_ITEMS.has(item.key)))
        .filter((group) => group.length > 0)
    : menu.groups;
}

function closeApplication(): void {
  // Closing the only window quits the application
  // (src/electron/main.ts, window-all-closed); "Save the changes?" first
  // when the project is modified (lot 111, Q13 A).
  void ProjectService.quit();
}

const MENUS: MenuDefinition[] = [
  {
    key: "menu.file",
    groups: [
      [
        {
          key: "project.new",
          shortcut: "Ctrl+N",
          action: () => void ProjectService.newProject(),
        },
        {
          key: "project.open",
          shortcut: "Ctrl+O",
          action: () => void ProjectService.open(),
        },
        { key: "project.recent", recent: true },
      ],
      [
        {
          key: "project.save",
          shortcut: "Ctrl+S",
          action: () => void ProjectService.save(),
        },
        {
          key: "project.saveAs",
          shortcut: "Ctrl+Shift+S",
          action: () => void ProjectService.saveAs(),
        },
      ],
      [
        // Lot 179 (Phase 19 subject 1): one line, STL and 3MF together
        {
          key: "project.import",
          shortcut: "Ctrl+I",
          action: () => openImportDialog(IMPORT_ACCEPT.all),
        },
      ],
      [
        {
          key: "export.menu",
          shortcut: "Ctrl+E",
          needs: "export",
          action: openExport,
        },
      ],
      // Lot 131 (ADR-043, Q7 and Q9 A): files of the profiles of the user
      [
        { key: "profileFile.importMenu", action: openProfileImport },
        { key: "profileFile.exportMenu", action: openProfileExport },
      ],
      [
        {
          key: "project.close",
          action: () => void ProjectService.closeProject(),
          needs: "project",
        },
      ],
      [{ key: "app.exit", action: closeApplication }],
    ],
  },
  {
    key: "menu.edit",
    groups: [
      [
        {
          key: "edit.undo",
          shortcut: "Ctrl+Z",
          history: "undo",
          action: () => {
            TransformService.undo();
          },
        },
        {
          key: "edit.redo",
          shortcut: "Ctrl+Y",
          history: "redo",
          action: () => {
            TransformService.redo();
          },
        },
      ],
      [
        {
          key: "edit.duplicate",
          shortcut: "Ctrl+D",
          needs: "selection",
          action: () => {
            ObjectEditService.duplicateSelection();
          },
        },
        {
          key: "edit.delete",
          shortcut: "Del",
          needs: "selection",
          action: deleteSelectedObjects,
        },
      ],
      [
        {
          key: "edit.arrange",
          shortcut: "A",
          needs: "objects",
          action: () => {
            ArrangeService.arrange();
          },
        },
      ],
      [
        {
          key: "edit.selectAll",
          shortcut: "Ctrl+A",
          action: () => useObjectStore.getState().selectAllObjects(),
        },
        {
          key: "edit.deselectAll",
          shortcut: "Esc",
          action: () => useObjectStore.getState().selectObject(null),
        },
      ],
      [
        {
          key: "edit.preferences",
          shortcut: "Ctrl+,",
          action: openPreferences,
        },
      ],
    ],
  },
  {
    key: "menu.printer",
    groups: [
      [
        {
          key: "printer.select",
          focusId: PRINTER_SELECTOR_ID,
          focusTab: "printer",
        },
        { key: "printer.manage", action: openPrinterManager },
      ],
      [
        {
          key: "printer.refreshProfiles",
          action: () => void PrinterSelectionService.refresh(true),
        },
        { key: "printer.importProfile", action: openProfileImport },
        { key: "printer.exportProfile", action: openProfileExport },
      ],
    ],
  },
  {
    key: "menu.material",
    groups: [
      [
        {
          key: "material.select",
          focusId: MATERIAL_SELECTOR_ID,
          focusTab: "printer",
        },
        { key: "material.manage" },
      ],
    ],
  },
  {
    key: "menu.filament",
    groups: [
      [
        {
          key: "filament.select",
          focusId: FILAMENT_SELECTOR_ID,
          focusTab: "printer",
        },
        { key: "filament.manage", action: openFilamentManager },
      ],
      [
        { key: "filament.import", action: openProfileImport },
        { key: "filament.export", action: openProfileExport },
      ],
    ],
  },
  {
    key: "menu.tools",
    groups: [
      [
        {
          key: "tools.analyzeModels",
          needs: "objects",
          action: () => AnalysisService.analyzeModels(),
        },
        {
          key: "tools.recomputeAnalysis",
          needs: "selection",
          action: () =>
            AnalysisService.recompute(
              useObjectStore.getState().selectedObjectIds,
            ),
        },
      ],
      [
        {
          key: "tools.generateRecommendations",
          needs: "recommend",
          action: generateRecommendations,
        },
        {
          key: "tools.optimizeOrientation",
          needs: "optimize",
          action: optimizeOrientation,
        },
        {
          // Phase 15, lot 123 (ADR-041; decision 135, Q20 and Q21 A)
          key: "tools.optimizeTimeMaterial",
          needs: "timeMaterial",
          action: openPrintOptimization,
        },
      ],
      [
        // Phase 15, lot 126 (ADR-042; decision 138, Q13 A)
        { key: "tools.managePresets", action: openPresetManager },
      ],
    ],
  },
];

/**
 * View menu (GUI_SPEC.md, View Menu). The projection is a choice
 * between two items, shown as a radio group before these groups.
 */
const VIEW_MENU: MenuDefinition = {
  key: "menu.view",
  groups: [
    [
      { key: "view.top", action: requestView("top") },
      { key: "view.bottom", action: requestView("bottom") },
      { key: "view.front", action: requestView("front") },
      { key: "view.back", action: requestView("back") },
      { key: "view.left", action: requestView("left") },
      { key: "view.right", action: requestView("right") },
      { key: "view.isometric", action: requestView("isometric") },
    ],
    [{ key: "view.resetView", shortcut: "Home", action: requestView("reset") }],
    [
      {
        key: "view.showAll",
        shortcut: "Alt+H",
        needs: "hidden",
        action: () => {
          ObjectStateService.showAll();
        },
      },
    ],
  ],
};

const PROJECTIONS: { value: ViewportProjection; key: string }[] = [
  { value: "perspective", key: "view.perspective" },
  { value: "orthographic", key: "view.orthographic" },
];

const HELP_MENU: MenuDefinition = {
  key: "menu.help",
  groups: [
    [
      {
        key: "help.documentation",
        shortcut: "F1",
        action: () => HelpService.open("manual"),
      },
      {
        key: "help.releaseNotes",
        action: () => HelpService.open("releaseNotes"),
      },
    ],
    [
      {
        key: "help.checkUpdates",
        action: () => void UpdateService.check(),
      },
    ],
    [{ key: "help.about", action: () => HelpService.open("about") }],
  ],
};

export default function MenuBar(): JSX.Element {
  const { t, language, languages, setLanguage } = useTranslation();
  const projection = useViewportStore((state) => state.projection);
  const setProjection = useViewportStore((state) => state.setProjection);
  const showOverhangs = useViewportStore((state) => state.showOverhangs);
  const setShowOverhangs = useViewportStore((state) => state.setShowOverhangs);
  // Lot 182: View > Show Supports (Support Display)
  const showSupports = useViewportStore((state) => state.showSupports);
  const setShowSupports = useViewportStore((state) => state.setShowSupports);
  const canUndo = useHistoryStore((state) => state.undoStack.length > 0);
  const canRedo = useHistoryStore((state) => state.redoStack.length > 0);
  const hasObjects = useObjectStore((state) => state.objects.length > 0);
  const hasSelection = useObjectStore(
    (state) => state.selectedObjectIds.length > 0,
  );
  const hasHidden = useObjectStore((state) =>
    state.objects.some((object) => !object.visible),
  );
  const hasVisible = useObjectStore((state) =>
    state.objects.some((object) => object.visible),
  );
  const hasPrinter = usePrinterStore((state) => state.selectedPrinter !== null);
  const hasMaterial = useMaterialStore(
    (state) => state.selectedMaterial !== null,
  );
  const canRecommend = hasPrinter && hasMaterial;
  const optimizing = useOptimizationTaskStore((state) => state.running);
  const canTimeMaterial = useCanOptimizePrintSettings();
  const focusTarget = useRef<string | null>(null);
  const recentProjects = useProjectStore((state) => state.recentProjects);
  const hasProject =
    useProjectStore((state) => state.token !== null) || hasObjects;

  /**
   * Element of focusId of the item chosen, otherwise the menu title; when
   * the item opened a window (Delete Objects, Manage Printers…), the focus
   * stays where the window put it: given back to the menu title at the
   * end of its closing animation, it left the Delete button of the
   * confirmation, and Enter opened the menu again (lot 102, slow PC)
   */
  const finalFocus = (): HTMLElement | boolean => {
    const id = focusTarget.current;
    focusTarget.current = null;

    if (document.querySelector('[role="dialog"][data-open]')) {
      return false;
    }

    return (id && document.getElementById(id)) || true;
  };

  const isDisabled = (item: MenuItemDefinition): boolean =>
    (!item.action && !item.focusId) ||
    (item.history === "undo" && !canUndo) ||
    (item.history === "redo" && !canRedo) ||
    (item.needs === "objects" && !hasObjects) ||
    (item.needs === "selection" && !hasSelection) ||
    (item.needs === "recommend" && !(hasObjects && canRecommend)) ||
    (item.needs === "optimize" && !(hasObjects && !optimizing)) ||
    (item.needs === "hidden" && !hasHidden) ||
    (item.needs === "project" && !hasProject) ||
    (item.needs === "export" && !(hasVisible && canRecommend)) ||
    (item.needs === "timeMaterial" && !canTimeMaterial);

  // File > Recent Projects (lot 111, Q17 A): name, full path on hover.
  // Online version (lot 172, Q13 A): only in Chrome and Edge, no path
  const renderRecent = (item: MenuItemDefinition): JSX.Element => (
    <MenubarSub key={item.key}>
      <MenubarSubTrigger
        disabled={recentProjects.length === 0}
        data-recent-projects
      >
        {t(item.key)}
      </MenubarSubTrigger>
      <MenubarSubContent>
        {recentProjects.map((project, index) => (
          <MenubarItem
            key={project.path}
            title={isWeb() ? undefined : project.path}
            onClick={() => void ProjectService.openRecent(index)}
          >
            <span dir="auto">{project.name}</span>
          </MenubarItem>
        ))}
        <MenubarSeparator />
        <MenubarItem onClick={() => void ProjectService.clearRecent()}>
          {t("project.clearRecent")}
        </MenubarItem>
      </MenubarSubContent>
    </MenubarSub>
  );

  const renderMenu = (
    menu: MenuDefinition,
    header?: JSX.Element,
    footer?: JSX.Element,
  ): JSX.Element => (
    <MenubarMenu key={menu.key}>
      <MenubarTrigger>{t(menu.key)}</MenubarTrigger>

      <MenubarContent finalFocus={finalFocus}>
        {header}

        {visibleGroups(menu).map((group, index) => (
          <Fragment key={group[0].key}>
            {(index > 0 || header) && <MenubarSeparator />}

            {group.map((item) =>
              item.recent ? (
                canReopenFiles() && renderRecent(item)
              ) : (
                <MenubarItem
                  key={item.key}
                  disabled={isDisabled(item)}
                  onClick={() => {
                    focusTarget.current = item.focusId ?? null;
                    if (item.focusTab) {
                      PropertiesTabService.choose(item.focusTab);
                    }
                    item.action?.();
                  }}
                >
                  {t(item.key)}
                  {/* Online version (lot 172, Q23 A): no Ctrl+N */}
                  {item.shortcut &&
                    !(isWeb() && item.key === "project.new") && (
                      <MenubarShortcut dir="ltr">
                        {item.shortcut}
                      </MenubarShortcut>
                    )}
                </MenubarItem>
              ),
            )}
          </Fragment>
        ))}

        {footer && (
          <>
            <MenubarSeparator />
            {footer}
          </>
        )}
      </MenubarContent>
    </MenubarMenu>
  );

  return (
    <Menubar
      aria-label={t("menu.title")}
      className="h-8 border-0 bg-transparent p-0"
    >
      {/* File, Edit */}
      {MENUS.slice(0, 2).map((menu) => renderMenu(menu))}

      {renderMenu(
        VIEW_MENU,
        <MenubarRadioGroup
          value={projection}
          onValueChange={(value: ViewportProjection) => {
            setProjection(value);
          }}
        >
          {PROJECTIONS.map((item) => (
            <MenubarRadioItem key={item.value} value={item.value} closeOnClick>
              {t(item.key)}
            </MenubarRadioItem>
          ))}
        </MenubarRadioGroup>,
        <>
        <MenubarCheckboxItem
          checked={showOverhangs}
          disabled={!hasObjects}
          onCheckedChange={(checked: boolean) => {
            setShowOverhangs(checked);
          }}
          closeOnClick
        >
          {t("view.showOverhangs")}
        </MenubarCheckboxItem>
        <MenubarCheckboxItem
          checked={showSupports}
          disabled={!hasObjects}
          onCheckedChange={(checked: boolean) => {
            setShowSupports(checked);
          }}
          closeOnClick
        >
          {t("view.showSupports")}
        </MenubarCheckboxItem>
        </>,
      )}

      {/* Printer, Material, Filament, Tools */}
      {MENUS.slice(2).map((menu) => renderMenu(menu))}

      <MenubarMenu>
        <MenubarTrigger>{t("menu.language")}</MenubarTrigger>

        <MenubarContent>
          <MenubarRadioGroup
            value={language}
            onValueChange={(value: SupportedLanguage) => {
              void setLanguage(value);
            }}
          >
            {languages.map((code) => (
              <MenubarRadioItem key={code} value={code} closeOnClick>
                {t(LANGUAGE_NAME_KEYS[code])}
              </MenubarRadioItem>
            ))}
          </MenubarRadioGroup>
        </MenubarContent>
      </MenubarMenu>

      {renderMenu(HELP_MENU)}
    </Menubar>
  );
}
