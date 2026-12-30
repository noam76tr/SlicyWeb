/**
 * SlicyWeb
 * Object Renderer
 *
 * Displays the objects of the scene in the viewport: one mesh per
 * object, built from its geometry (GeometryRegistry), placed with its
 * transform (scale, rotation in degrees around the plate axes X, Y, Z,
 * position; ObjectTransform.ts, ADR-031), hidden when the object is not
 * visible, and drawn in the accent color when it is selected.
 * pick() returns the object under the pointer (selection, Phase 6);
 * objectsInRect() returns the objects touched by a selection rectangle:
 * an object is touched when the outline of its box (bounding box of its
 * geometry, turned and scaled with it), seen from the camera, overlaps
 * the rectangle.
 * syncOverhangs() draws in red the triangles beyond 45 degrees of some
 * objects (GUI_SPEC.md, Overhang Display, lot 82): a second mesh, child
 * of the object, made of these triangles only and drawn over its faces;
 * it never answers pick() nor the selection rectangle.
 * Painted colors (Phase 20, lot 191, Q19 A, Q24 A): the painted triangles
 * of an object in a second mesh, child of the object, one group per
 * main color (PaintCodec.mainPaintState), drawn over its faces and under
 * the red and green triangles; not drawn while the object is selected or
 * out of the build volume, nor with one slot.
 * Sunk objects (lot 139, ADR-045, Q9 A): the part under the plate is not
 * drawn (clipping plane at Z = 0 on every material of the objects; the
 * renderer has localClippingEnabled), and a yellow line shows the cut at
 * the level of the plate.
 *
 * Domain: Viewport. Depends on the Scene Domain (geometry, transform).
 *
 * Based on:
 * - GUI_SPEC.md (3D Viewport, Selection Visualization, Color Philosophy)
 * - DECISIONS.md (ADR-028, ADR-029, ADR-031)
 */

import * as THREE from "three";

import {
  OBJECT_COLOR,
  OUTSIDE_OBJECT_COLOR,
  OUTSIDE_SELECTED_OBJECT_COLOR,
  OVERHANG_COLOR,
  PLATE_CLIP_TOLERANCE_MM,
  SUPPORT_ZONE_COLOR,
  SELECTED_OBJECT_COLOR,
  SINK_CUT_COLOR,
  SINK_CUT_LIFT_MM,
} from "../constants/ViewportConstants";
import { usedSlot } from "../constants/FilamentSlotConstants";
import { mainPaintState } from "../scene/PaintCodec";
import { GeometryRegistry } from "../scene/GeometryRegistry";
import { plateCrossing, sinkDepth } from "../scene/MeshCut";
import { objectMatrix } from "../scene/ObjectTransform";

import type { Object3D, ObjectPaint } from "../types/Object3D";

/** Rectangle of the screen in normalized device coordinates (-1 to 1) */
export interface ScreenRect {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

type Point2 = [number, number];

/** Convex hull of 2D points (monotone chain), counterclockwise */
function convexHull(points: Point2[]): Point2[] {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);

  if (sorted.length < 3) {
    return sorted;
  }

  const cross = (o: Point2, a: Point2, b: Point2): number =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: Point2[] = [];
  const upper: Point2[] = [];

  for (const point of sorted) {
    while (
      lower.length >= 2 &&
      cross(lower[lower.length - 2], lower[lower.length - 1], point) <= 0
    ) {
      lower.pop();
    }
    lower.push(point);
  }

  for (const point of [...sorted].reverse()) {
    while (
      upper.length >= 2 &&
      cross(upper[upper.length - 2], upper[upper.length - 1], point) <= 0
    ) {
      upper.pop();
    }
    upper.push(point);
  }

  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

/** True when a convex polygon and a rectangle overlap (separating axes) */
function overlaps(hull: Point2[], rect: ScreenRect): boolean {
  const corners: Point2[] = [
    [rect.minX, rect.minY],
    [rect.maxX, rect.minY],
    [rect.maxX, rect.maxY],
    [rect.minX, rect.maxY],
  ];
  const axes: Point2[] = [
    [1, 0],
    [0, 1],
  ];

  for (let i = 0; i < hull.length; i += 1) {
    const a = hull[i];
    const b = hull[(i + 1) % hull.length];
    axes.push([a[1] - b[1], b[0] - a[0]]);
  }

  return axes.every(([ax, ay]) => {
    const project = (points: Point2[]): [number, number] => {
      const values = points.map(([x, y]) => x * ax + y * ay);
      return [Math.min(...values), Math.max(...values)];
    };
    const [hullMin, hullMax] = project(hull);
    const [rectMin, rectMax] = project(corners);

    return hullMax >= rectMin && rectMax >= hullMin;
  });
}

/**
 * Geometry made of some triangles of an object (index of each triangle),
 * in the coordinates of the object; an index outside the object is
 * ignored.
 */
function overhangGeometry(
  source: THREE.BufferGeometry,
  triangles: Uint32Array,
): THREE.BufferGeometry {
  const position = source.getAttribute("position");
  const index = source.getIndex();
  const triangleCount = (index ? index.count : position.count) / 3;
  const positions = new Float32Array(triangles.length * 9);
  let next = 0;

  for (const t of triangles) {
    if (t >= triangleCount) {
      continue;
    }

    for (let corner = 0; corner < 3; corner += 1) {
      const vertex = index ? index.getX(t * 3 + corner) : t * 3 + corner;

      positions[next] = position.getX(vertex);
      positions[next + 1] = position.getY(vertex);
      positions[next + 2] = position.getZ(vertex);
      next += 3;
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.BufferAttribute(positions.subarray(0, next), 3),
  );
  geometry.computeVertexNormals();

  return geometry;
}

/**
 * Nothing under the plate is drawn (lot 139, Q9 A). The plane is 0.01 mm
 * under Z = 0: a face lying on the plate is not cut by chance, now that
 * the plate seen from below is transparent (Phase 19, subject 5).
 */
const PLATE_CLIP = [
  new THREE.Plane(new THREE.Vector3(0, 0, 1), PLATE_CLIP_TOLERANCE_MM),
];

export class ObjectRenderer {
  private readonly scene: THREE.Scene;

  private readonly meshes = new Map<string, THREE.Mesh>();

  /** Line of the cut of each sunk object, and the transform it was built for */
  private readonly cuts = new Map<
    string,
    { key: string; line: THREE.LineSegments }
  >();

  private readonly cutMaterial = new THREE.LineBasicMaterial({
    color: SINK_CUT_COLOR,
  });

  private readonly material = new THREE.MeshStandardMaterial({
    color: OBJECT_COLOR,
    roughness: 0.6,
    metalness: 0.05,
    clippingPlanes: PLATE_CLIP,
  });

  private readonly selectedMaterial = new THREE.MeshStandardMaterial({
    color: SELECTED_OBJECT_COLOR,
    roughness: 0.6,
    metalness: 0.05,
    clippingPlanes: PLATE_CLIP,
  });

  private readonly outsideMaterial = new THREE.MeshStandardMaterial({
    color: OUTSIDE_OBJECT_COLOR,
    roughness: 0.6,
    metalness: 0.05,
    clippingPlanes: PLATE_CLIP,
  });

  private readonly outsideSelectedMaterial = new THREE.MeshStandardMaterial({
    color: OUTSIDE_SELECTED_OBJECT_COLOR,
    roughness: 0.6,
    metalness: 0.05,
    clippingPlanes: PLATE_CLIP,
  });

  /**
   * Material of each color of the slots of the filaments (Phase 20, lot
   * 190, Q17 A): the object, or each part, in the color of its slot
   */
  private readonly slotMaterials = new Map<string, THREE.MeshStandardMaterial>();

  /**
   * Painted triangles of each object (lot 191), for this paint and these
   * colors of the slots
   */
  private readonly paints = new Map<
    string,
    { paint: ObjectPaint; colors: string; mesh: THREE.Mesh; count: number }
  >();

  /** Material of each color of a painted triangle: over the faces */
  private readonly paintMaterials = new Map<string, THREE.MeshStandardMaterial>();

  /** Red triangles of each object, built from these triangle indices */
  private readonly overhangs = new Map<
    string,
    { triangles: Uint32Array; mesh: THREE.Mesh }
  >();

  private readonly overhangMaterial = new THREE.MeshStandardMaterial({
    color: OVERHANG_COLOR,
    roughness: 0.6,
    metalness: 0.05,
    // Drawn over the faces of the object, at the same place
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
    clippingPlanes: PLATE_CLIP,
  });

  /** Green triangles of each object (zones supported, lot 182) */
  private readonly supports = new Map<
    string,
    { triangles: Uint32Array; mesh: THREE.Mesh }
  >();

  private readonly supportMaterial = new THREE.MeshStandardMaterial({
    color: SUPPORT_ZONE_COLOR,
    roughness: 0.6,
    metalness: 0.05,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
    clippingPlanes: PLATE_CLIP,
  });

  constructor(scene: THREE.Scene) {
    this.scene = scene;
  }

  /**
   * Brings the meshes in line with the objects of the scene; the selected
   * objects (one or several) are shown in the accent color, the objects
   * out of the build volume in orange (bright when selected), the others
   * in the color of the slot of their filament, each part in the color of
   * its slot (lot 190).
   */
  public sync(
    objects: Object3D[],
    selectedObjectIds: string[],
    outsideObjectIds: string[] = [],
    slotColors: readonly string[] = [],
  ): void {
    const present = new Set<string>();
    const selected = new Set(selectedObjectIds);
    const outside = new Set(outsideObjectIds);

    for (const object of objects) {
      const geometry = GeometryRegistry.get(object.objectId);

      if (!geometry) {
        continue;
      }

      present.add(object.objectId);

      let mesh = this.meshes.get(object.objectId);

      if (!mesh || mesh.geometry !== geometry) {
        if (mesh) {
          this.scene.remove(mesh);
        }

        mesh = new THREE.Mesh(geometry, this.material);
        mesh.name = `object-${object.objectId}`;
        mesh.userData.objectId = object.objectId;
        this.meshes.set(object.objectId, mesh);
        this.scene.add(mesh);
      }

      objectMatrix(object.transform).decompose(
        mesh.position,
        mesh.quaternion,
        mesh.scale,
      );
      mesh.visible = object.visible;
      const isSelected = selected.has(object.objectId);
      mesh.material = outside.has(object.objectId)
        ? isSelected
          ? this.outsideSelectedMaterial
          : this.outsideMaterial
        : isSelected
          ? this.selectedMaterial
          : this.colorMaterial(object, geometry, slotColors);
      this.syncPaint(
        object,
        mesh,
        !isSelected && !outside.has(object.objectId) ? slotColors : [],
      );
      this.syncCut(object, geometry);
    }

    for (const [objectId, mesh] of this.meshes) {
      if (!present.has(objectId)) {
        this.scene.remove(mesh);
        this.meshes.delete(objectId);
        this.removePaint(objectId);
      }
    }

    for (const objectId of [...this.cuts.keys()]) {
      if (!present.has(objectId)) {
        this.removeCut(objectId);
      }
    }
  }

  /** Material of a color of a slot, made once */
  private slotMaterial(color: string): THREE.MeshStandardMaterial {
    let material = this.slotMaterials.get(color);

    if (!material) {
      material = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.6,
        metalness: 0.05,
        clippingPlanes: PLATE_CLIP,
      });
      this.slotMaterials.set(color, material);
    }

    return material;
  }

  /**
   * The object in the color of its slot; an object with parts gets one
   * group of triangles per part, each in the color of the slot of the part
   */
  private colorMaterial(
    object: Object3D,
    geometry: THREE.BufferGeometry,
    slotColors: readonly string[],
  ): THREE.Material | THREE.Material[] {
    if (slotColors.length === 0) {
      return this.material;
    }

    const colorOf = (slot: number | undefined): THREE.MeshStandardMaterial =>
      this.slotMaterial(slotColors[usedSlot(slot, slotColors.length) - 1]);

    if (!object.parts) {
      return colorOf(object.filamentSlot);
    }

    const key = object.parts
      .map((part) => `${part.triangleStart}:${part.triangleCount}`)
      .join(",");

    if (geometry.userData.partGroups !== key) {
      geometry.clearGroups();
      object.parts.forEach((part, index) => {
        geometry.addGroup(part.triangleStart * 3, part.triangleCount * 3, index);
      });
      geometry.userData.partGroups = key;
    }

    return object.parts.map((part) => colorOf(part.filamentSlot));
  }

  /** Material of a color of painted triangles, made once */
  private paintMaterial(color: string): THREE.MeshStandardMaterial {
    let material = this.paintMaterials.get(color);

    if (!material) {
      material = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.6,
        metalness: 0.05,
        // Over the faces of the object, under the red and green triangles
        polygonOffset: true,
        polygonOffsetFactor: -0.5,
        polygonOffsetUnits: -0.5,
        clippingPlanes: PLATE_CLIP,
      });
      this.paintMaterials.set(color, material);
    }

    return material;
  }

  /**
   * The painted triangles of an object in their main color (Q24 A), one
   * group per slot; none without colors (selected, out of the volume, one
   * slot) or without paint
   */
  private syncPaint(
    object: Object3D,
    mesh: THREE.Mesh,
    slotColors: readonly string[],
  ): void {
    const paint = object.paint;
    const colors = slotColors.length > 1 ? slotColors.join(",") : "";
    const entry = this.paints.get(object.objectId);

    if (entry && entry.paint === paint && entry.colors === colors && entry.mesh.parent === mesh) {
      return;
    }

    this.removePaint(object.objectId);

    if (!paint || colors === "") {
      return;
    }

    // The triangles of each slot, one after the other
    const bySlot = new Map<number, number[]>();

    paint.triangles.forEach((triangle, index) => {
      const state = mainPaintState(paint.codes[index]);

      if (state > 0) {
        const slot = usedSlot(state, slotColors.length);
        let list = bySlot.get(slot);

        if (!list) {
          list = [];
          bySlot.set(slot, list);
        }

        list.push(triangle);
      }
    });

    const slots = [...bySlot.keys()].sort((a, b) => a - b);
    const ordered = Uint32Array.from(slots.flatMap((slot) => bySlot.get(slot)!));

    if (ordered.length === 0) {
      return;
    }

    const geometry = overhangGeometry(mesh.geometry, ordered);
    let start = 0;

    slots.forEach((slot, index) => {
      const count = bySlot.get(slot)!.length;

      geometry.addGroup(start * 3, count * 3, index);
      start += count;
    });

    const painted = new THREE.Mesh(
      geometry,
      slots.map((slot) => this.paintMaterial(slotColors[slot - 1])),
    );
    painted.name = `paint-${object.objectId}`;
    mesh.add(painted);
    this.paints.set(object.objectId, {
      paint,
      colors,
      mesh: painted,
      count: ordered.length,
    });
  }

  private removePaint(objectId: string): void {
    const entry = this.paints.get(objectId);

    if (entry) {
      entry.mesh.removeFromParent();
      entry.mesh.geometry.dispose();
      this.paints.delete(objectId);
    }
  }

  /** Painted triangles drawn, all the objects (tests, data-painted-triangles) */
  public paintedTriangleCount(): number {
    let count = 0;

    for (const entry of this.paints.values()) {
      count += entry.count;
    }

    return count;
  }

  /** Line of the cut of a sunk object at the level of the plate (Q9 A) */
  private syncCut(object: Object3D, geometry: THREE.BufferGeometry): void {
    const positions = geometry.getAttribute("position")?.array;
    const key = JSON.stringify(object.transform);
    const entry = this.cuts.get(object.objectId);

    if (entry && entry.key === key) {
      entry.line.visible = object.visible;
      return;
    }

    this.removeCut(object.objectId);

    if (!positions || sinkDepth(object.transform, positions) <= 0) {
      return;
    }

    const segments = plateCrossing(object.transform, positions);
    const points = new Float32Array((segments.length / 2) * 3);

    for (let i = 0, j = 0; i < segments.length; i += 2, j += 3) {
      points[j] = segments[i];
      points[j + 1] = segments[i + 1];
      points[j + 2] = SINK_CUT_LIFT_MM;
    }

    const lineGeometry = new THREE.BufferGeometry();
    lineGeometry.setAttribute("position", new THREE.BufferAttribute(points, 3));
    const line = new THREE.LineSegments(lineGeometry, this.cutMaterial);
    line.name = `sink-cut-${object.objectId}`;
    line.visible = object.visible;
    this.scene.add(line);
    this.cuts.set(object.objectId, { key, line });
  }

  private removeCut(objectId: string): void {
    const entry = this.cuts.get(objectId);

    if (entry) {
      this.scene.remove(entry.line);
      entry.line.geometry.dispose();
      this.cuts.delete(objectId);
    }
  }

  /** Lines of the cut drawn, by object (tests) */
  public cutLineCount(): number {
    return this.cuts.size;
  }

  /**
   * Draws in red the triangles given for each object (index in its
   * triangle data), and nothing on the other objects. Call after sync().
   * Returns the number of red triangles drawn.
   */
  public syncOverhangs(trianglesById: Map<string, Uint32Array>): number {
    let count = 0;

    for (const [objectId, entry] of this.overhangs) {
      const mesh = this.meshes.get(objectId);

      if (
        entry.triangles !== trianglesById.get(objectId) ||
        entry.mesh.parent !== mesh
      ) {
        this.removeOverhang(objectId);
      }
    }

    for (const [objectId, triangles] of trianglesById) {
      const mesh = this.meshes.get(objectId);

      if (!mesh || triangles.length === 0) {
        continue;
      }

      if (!this.overhangs.has(objectId)) {
        const red = new THREE.Mesh(
          overhangGeometry(mesh.geometry, triangles),
          this.overhangMaterial,
        );
        red.name = `overhangs-${objectId}`;
        mesh.add(red);
        this.overhangs.set(objectId, { triangles, mesh: red });
      }

      count += triangles.length;
    }

    return count;
  }

  /**
   * Draws in green the triangles given for each object (zones that will
   * be supported, Support Display, lot 182), and nothing on the other
   * objects. Call after sync(). Returns the number of green triangles.
   */
  public syncSupports(trianglesById: Map<string, Uint32Array>): number {
    let count = 0;

    for (const [objectId, entry] of this.supports) {
      const mesh = this.meshes.get(objectId);

      if (
        entry.triangles !== trianglesById.get(objectId) ||
        entry.mesh.parent !== mesh
      ) {
        this.removeSupport(objectId);
      }
    }

    for (const [objectId, triangles] of trianglesById) {
      const mesh = this.meshes.get(objectId);

      if (!mesh || triangles.length === 0) {
        continue;
      }

      if (!this.supports.has(objectId)) {
        const green = new THREE.Mesh(
          overhangGeometry(mesh.geometry, triangles),
          this.supportMaterial,
        );
        green.name = `supports-${objectId}`;
        mesh.add(green);
        this.supports.set(objectId, { triangles, mesh: green });
      }

      count += triangles.length;
    }

    return count;
  }

  private removeSupport(objectId: string): void {
    const entry = this.supports.get(objectId);

    if (entry) {
      entry.mesh.removeFromParent();
      entry.mesh.geometry.dispose();
      this.supports.delete(objectId);
    }
  }

  private removeOverhang(objectId: string): void {
    const entry = this.overhangs.get(objectId);

    if (entry) {
      entry.mesh.removeFromParent();
      entry.mesh.geometry.dispose();
      this.overhangs.delete(objectId);
    }
  }

  /**
   * Visible object under the ray (nearest) and the triangle hit (index in
   * its triangle data; lot 182), or null.
   */
  public pickTriangle(
    raycaster: THREE.Raycaster,
  ): { objectId: string; triangle: number } | null {
    const visible = [...this.meshes.values()].filter((mesh) => mesh.visible);
    const hit = raycaster.intersectObjects(visible, false)[0];

    return hit && hit.faceIndex != null
      ? { objectId: hit.object.userData.objectId as string, triangle: hit.faceIndex }
      : null;
  }

  /**
   * Visible object under the ray (nearest), or null.
   */
  public pick(raycaster: THREE.Raycaster): string | null {
    const visible = [...this.meshes.values()].filter((mesh) => mesh.visible);
    const hit = raycaster.intersectObjects(visible, false)[0];

    return hit ? (hit.object.userData.objectId as string) : null;
  }

  /**
   * Objects touched by a rectangle of the screen (selection rectangle);
   * hidden objects and objects behind the camera are left out.
   */
  public objectsInRect(camera: THREE.Camera, rect: ScreenRect): string[] {
    const touched: string[] = [];

    camera.updateMatrixWorld();

    for (const [objectId, mesh] of this.meshes) {
      const box = mesh.geometry.boundingBox;

      if (!mesh.visible || !box) {
        continue;
      }

      mesh.updateMatrixWorld();

      const points: Point2[] = [];

      for (const x of [box.min.x, box.max.x]) {
        for (const y of [box.min.y, box.max.y]) {
          for (const z of [box.min.z, box.max.z]) {
            const point = new THREE.Vector3(x, y, z)
              .applyMatrix4(mesh.matrixWorld)
              .project(camera);

            // In front of the camera only
            if (point.z >= -1 && point.z <= 1) {
              points.push([point.x, point.y]);
            }
          }
        }
      }

      if (points.length > 0 && overlaps(convexHull(points), rect)) {
        touched.push(objectId);
      }
    }

    return touched;
  }

  public dispose(): void {
    for (const objectId of [...this.overhangs.keys()]) {
      this.removeOverhang(objectId);
    }

    for (const objectId of [...this.supports.keys()]) {
      this.removeSupport(objectId);
    }

    for (const objectId of [...this.paints.keys()]) {
      this.removePaint(objectId);
    }

    for (const mesh of this.meshes.values()) {
      this.scene.remove(mesh);
    }

    for (const objectId of [...this.cuts.keys()]) {
      this.removeCut(objectId);
    }

    this.meshes.clear();
    this.cutMaterial.dispose();
    this.material.dispose();
    this.selectedMaterial.dispose();
    this.outsideMaterial.dispose();
    this.outsideSelectedMaterial.dispose();
    this.overhangMaterial.dispose();
    this.supportMaterial.dispose();

    for (const material of this.slotMaterials.values()) {
      material.dispose();
    }

    this.slotMaterials.clear();

    for (const material of this.paintMaterials.values()) {
      material.dispose();
    }

    this.paintMaterials.clear();
  }
}
