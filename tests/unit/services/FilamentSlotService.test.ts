/**
 * SlicyWeb
 * Filament Slot Service Tests
 *
 * Phase 20, subject 2 (lot 190, ADR-050; decision 199 of Noam): the slots
 * of the filaments of the project.
 * - Q7 A: "Add a filament" up to the number of filaments of the printer;
 *   greyed without a printer and for a printer of one filament.
 * - Q16 A, Q18 A: slot 1 is the material and the filament of the project;
 *   a new slot takes them, and the next color of SlicyWeb.
 * - Q17 A: the slot of objects and parts is one action FILAMENT of the
 *   history; removing a slot moves its objects to slot 1.
 *
 * Based on:
 * - TEST_PLAN.md (Filaments Of Each Object, lot 190; Painted Colors, lot 191)
 * - UNDO_REDO_SPEC.md (FILAMENT)
 */

import { beforeEach, describe, expect, it } from "vitest";

import { DEFAULT_SLOT_COLORS, SLOT_1_COLOR } from "../../../src/constants/FilamentSlotConstants";
import { ObjectFactory } from "../../../src/object_manager/ObjectFactory";
import { FilamentSlotService } from "../../../src/services/FilamentSlotService";
import { TransformService } from "../../../src/services/TransformService";
import { useFilamentSlotStore, initialSlots } from "../../../src/state/filamentSlotStore";
import { useHistoryStore } from "../../../src/state/historyStore";
import { useMaterialStore } from "../../../src/state/materialStore";
import { useObjectStore } from "../../../src/state/objectStore";
import { usePrinterStore } from "../../../src/state/printerStore";
import { material, printer } from "../project/projectTestData";

function objects(): void {
  const first = ObjectFactory.create("object-1", "robot.3mf", "3mf");
  const second = ObjectFactory.create("object-2", "cube.stl", "stl");

  first.parts = [
    { name: "Body", triangleStart: 0, triangleCount: 10, filamentSlot: 1 },
    { name: "Eyes", triangleStart: 10, triangleCount: 2, filamentSlot: 1 },
  ];
  useObjectStore.setState({ objects: [first, second], selectedObjectIds: [], selectedObjectId: null });
}

function objectOf(id: string) {
  return useObjectStore.getState().objects.find((object) => object.objectId === id)!;
}

describe("FilamentSlotService", () => {
  beforeEach(() => {
    objects();
    useHistoryStore.getState().clear();
    useFilamentSlotStore.setState({ slots: initialSlots() });
    usePrinterStore.setState({ selectedPrinter: printer("ultimaker_s5"), filamentSystems: {} });
    useMaterialStore.setState({ selectedMaterial: material("pla") });
  });

  it("slot 1: the material of the project, the gray of SlicyWeb", () => {
    const [first] = FilamentSlotService.slots();

    expect(FilamentSlotService.count()).toBe(1);
    expect(first.color).toBe(SLOT_1_COLOR);
    expect(first.material?.id).toBe("pla");
  });

  it("adds up to the filaments of the printer, then greys (Q7 A)", () => {
    expect(FilamentSlotService.add()).toBe(2);
    expect(FilamentSlotService.slots()[1].color).toBe(DEFAULT_SLOT_COLORS[1].color);
    expect(FilamentSlotService.slots()[1].material?.id).toBe("pla");
    expect(FilamentSlotService.addBlock()).toBe("full");
    expect(FilamentSlotService.add()).toBeNull();

    usePrinterStore.setState({ selectedPrinter: printer("creality_k1") });
    expect(FilamentSlotService.addBlock()).toBe("single");

    usePrinterStore.setState({ selectedPrinter: null });
    expect(FilamentSlotService.addBlock()).toBe("noPrinter");
  });

  it("gives objects and parts a slot, one action FILAMENT of the history (Q17 A)", () => {
    FilamentSlotService.add();

    expect(FilamentSlotService.assign(["object-2"], 2)).toBe(true);
    expect(FilamentSlotService.assignPart("object-1", 1, 2)).toBe(true);
    expect(objectOf("object-2").filamentSlot).toBe(2);
    expect(objectOf("object-1").parts?.map((part) => part.filamentSlot)).toEqual([1, 2]);
    expect(FilamentSlotService.commonSlot(["object-1"])).toBeNull();
    expect(FilamentSlotService.commonSlot(["object-2"])).toBe(2);
    expect(useHistoryStore.getState().undoStack.map((entry) => entry.type)).toEqual([
      "FILAMENT",
      "FILAMENT",
    ]);

    TransformService.undo();
    expect(objectOf("object-1").parts?.map((part) => part.filamentSlot)).toEqual([1, 1]);
    TransformService.undo();
    expect(objectOf("object-2").filamentSlot ?? 1).toBe(1);
  });

  it("an object given a slot gives it to all its parts", () => {
    FilamentSlotService.add();
    FilamentSlotService.assign(["object-1"], 2);

    expect(objectOf("object-1").parts?.map((part) => part.filamentSlot)).toEqual([2, 2]);
    expect(FilamentSlotService.commonSlot(["object-1", "object-2"])).toBeNull();
  });

  it("removing a slot: its objects and parts take slot 1, outside the history", () => {
    FilamentSlotService.add();
    FilamentSlotService.assign(["object-2"], 2);
    FilamentSlotService.assignPart("object-1", 0, 2);

    const before = useHistoryStore.getState().undoStack.length;

    expect(FilamentSlotService.remove(1)).toBe(false);
    expect(FilamentSlotService.remove(2)).toBe(true);
    expect(FilamentSlotService.count()).toBe(1);
    expect(objectOf("object-2").filamentSlot).toBe(1);
    expect(objectOf("object-1").parts?.map((part) => part.filamentSlot)).toEqual([1, 1]);
    expect(useHistoryStore.getState().undoStack.length).toBe(before);
  });

  it("removing a slot: its painted triangles take slot 1 (lot 191)", () => {
    FilamentSlotService.add();
    useObjectStore.setState({
      objects: useObjectStore
        .getState()
        .objects.map((object) =>
          object.objectId === "object-2"
            ? { ...object, paint: { triangles: [0, 1], codes: ["8", "841"] } }
            : object,
        ),
    });

    expect(FilamentSlotService.remove(2)).toBe(true);
    expect(objectOf("object-2").paint).toEqual({ triangles: [0, 1], codes: ["4", "441"] });
  });

  it("a slot out of range is read as slot 1", () => {
    useObjectStore.setState({
      objects: useObjectStore
        .getState()
        .objects.map((object) => (object.objectId === "object-2" ? { ...object, filamentSlot: 5 } : object)),
    });

    expect(FilamentSlotService.commonSlot(["object-2"])).toBe(1);
  });

  it("the color and its name; an empty name is the name of SlicyWeb", () => {
    FilamentSlotService.add();

    expect(FilamentSlotService.setColor(2, "#ff0000")).toBe(true);
    expect(FilamentSlotService.slots()[1].color).toBe("#FF0000");
    expect(FilamentSlotService.setColor(2, "red")).toBe(false);
    expect(FilamentSlotService.setColorName(2, "  Rouge vif ")).toBe(true);
    expect(FilamentSlotService.slots()[1].colorName).toBe("Rouge vif");
    FilamentSlotService.setColorName(2, "   ");
    expect(FilamentSlotService.slots()[1].colorName).toBeNull();
  });

  it("ensure adds slots for an import, within the printer (Q20 A)", () => {
    expect(FilamentSlotService.ensure(4)).toBe(2);
    expect(FilamentSlotService.count()).toBe(2);
  });
});
