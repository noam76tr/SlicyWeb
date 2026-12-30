/**
 * SlicyWeb
 * Scene Integration
 *
 * Registers an imported model in the scene (IMPORT_EXPORT_SPEC.md,
 * Scene Integration): create the scene object, generate its
 * transform and bounding box, register it.
 *
 * Placement (ADR-029, ADR-031): the geometry of each object is moved so
 * that its local origin is the center of its bounding box (X, Y and Z):
 * the object turns around its center, and its position is the place of
 * its center (DATA_SCHEMA.md 3.4.0, Transform Rules).
 * - One object (STL): position (0, 0, half the height), the object is
 *   centered on the build plate and placed on it (ADR-028).
 * - Several objects of one file (3MF, ADR-030): the layout of the file is
 *   kept; the group is centered on the origin and its lowest point is at
 *   Z = 0; each object gets the position of its center.
 * - Free place (lot 106, decision 114 of Noam, Q31 to Q33 A): when the new
 *   object (or the block of the objects of one 3MF, layout kept) would
 *   touch an object already on the plate, or be the space between the
 *   objects or less from it (layout.objectGap of the preferences, 10 mm by
 *   default; lot 114, Q6 A), it goes to the free place of the plate nearest to the center, as
 *   Arrange (PlateLayout.separateLayout); with no free place, to the right
 *   of the plate (warning of the Plate Check). The objects already on the
 *   plate never move; hidden objects are not counted, locked ones are;
 *   without a printer, every place is free. The files of one import are
 *   registered one after the other, so each one sees those before it.
 *
 * The first new object becomes the selected object.
 *
 * Domain: Scene. Called by the Import Domain (Import -> Scene,
 * DOMAINS_DEPENDENCY_MATRIX.md); depends on State Management.
 *
 * Based on:
 * - IMPORT_EXPORT_SPEC.md (Scene Integration, Object Naming)
 * - DATA_SCHEMA.md (Object Schema, Model Geometry Schema, Mesh Statistics Schema)
 * - DECISIONS.md (ADR-028, ADR-029)
 */

import * as THREE from "three";

import { MAX_OBJECT_PARTS } from "../constants/FilamentSlotConstants";
import { normalizeName } from "../constants/ObjectConstants";
import { ObjectFactory } from "../object_manager/ObjectFactory";
import { useObjectStore } from "../state/objectStore";
import { currentObjectGap } from "../state/preferencesStore";
import { usePrinterStore } from "../state/printerStore";

import { GeometryRegistry } from "./GeometryRegistry";
import { objectBounds } from "./ObjectBounds";
import type { Bounds } from "./ObjectTransform";
import { separateLayout } from "./PlateLayout";

/** Triangle data of an imported model (millimeters) */
export interface ImportedMesh {
  /** Vertex count (Mesh Statistics); default: 3 per triangle (STL) */
  vertexCount?: number;

  /** 9 values per triangle */
  positions: Float32Array;

  /** Normal of each vertex */
  normals: Float32Array;

  triangleCount: number;

  min: [number, number, number];
  max: [number, number, number];

  /** mm³ */
  volume: number;

  /** mm² */
  surfaceArea: number;

  /**
   * Name of the object in its file (3MF attribute name; lot 111, Q21 A:
   * KI-020); null or absent: the name made from the file name
   */
  name?: string | null;

  /**
   * The parts of a 3MF object (lot 190, Q20 A), two or more, in the order
   * of the triangles; null or absent: one part
   */
  parts?: { name: string | null; triangleStart: number; triangleCount: number }[] | null;
}

/**
 * Registers an imported model and returns its objectId.
 */
export function registerImportedObject(
  fileName: string,
  fileType: string,
  mesh: ImportedMesh,
): string {
  return registerImportedObjects(fileName, fileType, [mesh])[0];
}

/**
 * Shift of the new group from the center of the plate: none when the
 * center is free (Q31 to Q33 A)
 */
function freePlaceShift(
  groupMin: number[],
  groupMax: number[],
): { dx: number; dy: number } {
  const halfX = (groupMax[0] - groupMin[0]) / 2;
  const halfY = (groupMax[1] - groupMin[1]) / 2;
  const block: Bounds = {
    min: { x: -halfX, y: -halfY, z: 0 },
    max: { x: halfX, y: halfY, z: groupMax[2] - groupMin[2] },
  };
  const others = useObjectStore
    .getState()
    .objects.filter((object) => object.visible)
    .flatMap((object) => {
      const bounds = objectBounds(object);
      return bounds ? [bounds] : [];
    });
  const volume =
    usePrinterStore.getState().selectedPrinter?.buildVolume ?? null;

  return (
    separateLayout(
      [{ id: "new", bounds: block }],
      others,
      volume,
      currentObjectGap(),
    ).new ?? {
      dx: 0,
      dy: 0,
    }
  );
}

/**
 * Registers the objects of one file, keeping their layout, and returns
 * their objectId.
 */
export function registerImportedObjects(
  fileName: string,
  fileType: string,
  meshes: ImportedMesh[],
): string[] {
  if (meshes.length === 0) {
    return [];
  }

  // Bounding box of the group
  const groupMin = [Infinity, Infinity, Infinity];
  const groupMax = [-Infinity, -Infinity, -Infinity];

  for (const mesh of meshes) {
    for (let axis = 0; axis < 3; axis += 1) {
      groupMin[axis] = Math.min(groupMin[axis], mesh.min[axis]);
      groupMax[axis] = Math.max(groupMax[axis], mesh.max[axis]);
    }
  }

  // Group centered on the origin, then moved to a free place (Q31 A)
  const shift = freePlaceShift(groupMin, groupMax);
  const groupCenterX = (groupMin[0] + groupMax[0]) / 2 - shift.dx;
  const groupCenterY = (groupMin[1] + groupMax[1]) / 2 - shift.dy;

  const store = useObjectStore.getState();
  const objectIds: string[] = [];

  for (const mesh of meshes) {
    const [minX, minY, minZ] = mesh.min;
    const [maxX, maxY, maxZ] = mesh.max;
    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;
    const centerZ = (minZ + maxZ) / 2;

    // Local origin: center of the bounding box
    const positions = mesh.positions;

    for (let i = 0; i < positions.length; i += 3) {
      positions[i] -= centerX;
      positions[i + 1] -= centerY;
      positions[i + 2] -= centerZ;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("normal", new THREE.BufferAttribute(mesh.normals, 3));
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();

    const object = ObjectFactory.create(crypto.randomUUID(), fileName, fileType);

    // The name of the object in a 3MF file (KI-020), as a name given by
    // the user: trimmed, 100 characters at most (lot 111, Q21 A)
    object.name = mesh.name ? normalizeName(mesh.name, fileName) : null;

    // Position of the center in the group (ADR-028 frame): the group stands
    // on the plate
    object.transform.position = {
      x: centerX - groupCenterX,
      y: centerY - groupCenterY,
      z: centerZ - groupMin[2],
    };

    object.geometry = {
      width: maxX - minX,
      depth: maxY - minY,
      height: maxZ - minZ,
      volume: mesh.volume,
      surfaceArea: mesh.surfaceArea,
    };

    // Lot 190 (Q20 A): the parts of a 3MF object, slot 1 until the
    // filaments of the file are given (ImportService)
    if (mesh.parts && mesh.parts.length >= 2 && mesh.parts.length <= MAX_OBJECT_PARTS) {
      object.parts = mesh.parts.map((part) => ({
        name: part.name ? normalizeName(part.name, fileName) : null,
        triangleStart: part.triangleStart,
        triangleCount: part.triangleCount,
        filamentSlot: 1,
      }));
    }

    object.mesh = {
      // STL data: each triangle has its own 3 vertices
      vertices: mesh.vertexCount ?? mesh.triangleCount * 3,
      triangles: mesh.triangleCount,
    };

    GeometryRegistry.set(object.objectId, geometry);
    store.addObject(object);
    objectIds.push(object.objectId);
  }

  store.selectObject(objectIds[0]);

  return objectIds;
}

/**
 * Selects an object just imported: the first object of the first plate
 * chosen (lot 135, ADR-044)
 */
export function selectImportedObject(objectId: string | undefined): void {
  if (objectId !== undefined) {
    useObjectStore.getState().selectObject(objectId);
  }
}
