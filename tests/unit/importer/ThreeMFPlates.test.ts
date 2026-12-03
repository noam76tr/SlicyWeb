/**
 * SlicyWeb
 * 3MF Plates Tests
 *
 * Phase 15, subject 4 (lot 135, ADR-044; decision 145 of Noam, answers to
 * lot 134, Q3 to Q7 A; KI-019): the plates of a 3MF file of Bambu Studio
 * or OrcaSlicer (Metadata/model_settings.config):
 * - the objects of each plate, the number and the name of each plate;
 * - an object on no plate goes with the first plate (Q4 A);
 * - one plate with objects, or no plates: as before (Q5 A);
 * - plates that cannot be read: all the objects, warning MF_005 (Q6 A).
 *
 * Based on:
 * - IMPORT_EXPORT_SPEC.md 3.10.0 (3MF Reading, Plates Of Bambu Studio And
 *   OrcaSlicer)
 * - ERROR_CODES_SPEC.md 2.15.0 (MF_005)
 * - TEST_PLAN.md (Unit Testing; lot 135)
 */

import { describe, expect, it } from "vitest";

import { parse3mf } from "../../../src/importer/ThreeMFParser";
import { assignPlates, type RawPlate } from "../../../src/importer/ThreeMFPlates";
import {
  platesConfig,
  platesThreeMf,
  type PlateSpec,
} from "../../helpers/plates3mf";

function buffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength,
  ) as ArrayBuffer;
}

const twoPlates: PlateSpec[] = [
  {
    name: "Gears",
    objects: [
      { name: "Gear A", size: 10, x: 100, y: 100 },
      { name: "Gear B", size: 10, x: 120, y: 100 },
    ],
  },
  { name: "", objects: [{ name: "Box", size: 20, x: 400, y: 100 }] },
];

describe("ThreeMFPlates", () => {
  it("reads the plates of Bambu Studio and OrcaSlicer", () => {
    const result = parse3mf(buffer(platesThreeMf(twoPlates)), () => {});

    expect(result.objects.map((object) => object.name)).toEqual([
      "Gear A",
      "Gear B",
      "Box",
    ]);
    expect(result.platesUnread).toBe(false);
    expect(result.plates).toEqual([
      { number: 1, name: "Gears", objectIndexes: [0, 1] },
      { number: 2, name: null, objectIndexes: [2] },
    ]);
  });

  it("puts an object on no plate with the first plate (Q4 A)", () => {
    const result = parse3mf(
      buffer(
        platesThreeMf(twoPlates, {
          unplaced: [{ name: "Alone", size: 5, x: 0, y: 0 }],
        }),
      ),
      () => {},
    );

    expect(result.plates?.map((plate) => plate.objectIndexes)).toEqual([
      [0, 1, 3],
      [2],
    ]);
  });

  it("gives no plates for one plate with objects, or no plates (Q5 A)", () => {
    const one = parse3mf(
      buffer(
        platesThreeMf([...twoPlates.slice(0, 1), { name: "Empty", objects: [] }]),
      ),
      () => {},
    );
    expect(one.plates).toBeNull();
    expect(one.platesUnread).toBe(false);
    expect(one.objects).toHaveLength(2);

    const none = parse3mf(
      buffer(platesThreeMf(twoPlates, { config: "<config></config>" })),
      () => {},
    );
    expect(none.plates).toBeNull();
    expect(none.platesUnread).toBe(false);
  });

  it("imports all the objects with MF_005 when the plates cannot be read (Q6 A)", () => {
    const good = platesConfig(twoPlates);
    const configs = [
      // Not XML
      "<config><plate>",
      // An object that does not exist
      good.replace('key="object_id" value="3"', 'key="object_id" value="9"'),
      // Two plates with the same number
      good.replace('key="plater_id" value="2"', 'key="plater_id" value="1"'),
      // A plate number that is not a number
      good.replace('key="plater_id" value="2"', 'key="plater_id" value="two"'),
      // The same object on two plates
      good.replace('key="object_id" value="3"', 'key="object_id" value="1"'),
    ];

    for (const config of configs) {
      const result = parse3mf(
        buffer(platesThreeMf(twoPlates, { config })),
        () => {},
      );

      expect(result.plates).toBeNull();
      expect(result.platesUnread).toBe(true);
      expect(result.objects).toHaveLength(3);
    }
  });

  it("finds each instance of an object, and leaves out the objects without triangles", () => {
    const raw: RawPlate[] = [
      {
        number: "2",
        name: "  Second  ",
        instances: [{ objectId: "7", instanceId: "1" }],
      },
      {
        number: "1",
        name: null,
        instances: [
          { objectId: "7", instanceId: "0" },
          { objectId: "8", instanceId: "0" },
        ],
      },
    ];
    const items = [
      { objectId: "7", objectIndex: 0 },
      { objectId: "8", objectIndex: null },
      { objectId: "7", objectIndex: 1 },
      { objectId: "9", objectIndex: 2 },
    ];

    expect(assignPlates(raw, items)).toEqual({
      plates: [
        { number: 1, name: null, objectIndexes: [0, 2] },
        { number: 2, name: "Second", objectIndexes: [1] },
      ],
      unread: false,
    });

    // An instance number past the last build item of the object
    expect(
      assignPlates(
        [{ number: "1", name: null, instances: [{ objectId: "7", instanceId: "2" }] }],
        items,
      ),
    ).toEqual({ plates: null, unread: true });
  });
});
