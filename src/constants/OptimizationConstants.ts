/**
 * SlicyWeb
 * Optimization Constants Definition
 *
 * The numbers of the orientation search of Phase 11 (ADR-036 D2, D3,
 * decisions of Noam, 2026-11-09). Each value comes from the section of
 * the document named beside it; none is chosen here.
 *
 * Phase 19, subject 5 (ADR-049, decision 187, Q11 to Q13 A): the surface
 * score Q and the round holes of a mechanical part.
 *
 * Based on:
 * - AI_ENGINE_SPEC.md 1.1.0 (Rules Of Version 1.1.0: Orientation
 *   Candidates, Orientation Score, Reliability Rules)
 * - AI_ENGINE_SPEC.md 1.3.0 (Rules Of Version 1.3.0: Surface Score,
 *   Round Holes)
 * - PERFORMANCE_SPEC.md 1.4.0 (Optimization Performance)
 */

/**
 * Orientation Candidates (AI_ENGINE_SPEC.md 1.1.0): the 6 directions of
 * the axes, then the large faces of the convex hull.
 */
export const ORIENTATION_CANDIDATES = {
  /** A face of the hull is tried when its area is at least 1 % of the hull */
  HULL_FACE_MIN_SHARE: 0.01,

  /** At most the 50 largest faces of the hull */
  MAX_HULL_FACES: 50,

  /** Two directions closer than 1 degree count as one */
  SAME_DIRECTION_DEG: 1,
} as const;

/**
 * Convex hull of the candidates (PERFORMANCE_SPEC.md 1.4.0, Optimization
 * Performance): exact hull of the vertices that are not inside the hull
 * of the extreme vertices in 128 directions; above 20 000 such vertices,
 * the hull of the extreme vertices in 512 directions.
 */
export const CANDIDATE_HULL = {
  FIRST_DIRECTIONS: 128,
  EXACT_HULL_MAX_VERTICES: 20_000,
  FINE_DIRECTIONS: 512,
} as const;

/**
 * Orientation Score (AI_ENGINE_SPEC.md 1.1.0): 100 − S − T − H, rounded
 * to the nearest whole number.
 */
export const ORIENTATION_SCORE = {
  MAX: 100,

  /**
   * S: the recommendation would enable the supports: overhangs.maxAngle
   * above 60 degrees (RECOMMENDATION_RULES.md 1.1.0, Supports And
   * Adhesion; a bridge is always beyond 80 degrees)
   */
  SUPPORTS_ANGLE_DEG: 60,
  SUPPORTS_PENALTY: 30,

  /** S: overhangs.percentage × 2, at most 30 */
  OVERHANG_FACTOR: 2,
  OVERHANG_MAX: 30,

  /** T: stability.riskScore × 0.3, at most 30 */
  RISK_FACTOR: 0.3,
  RISK_MAX: 30,

  /** H: height ÷ largest dimension × 10, at most 10 */
  HEIGHT_FACTOR: 10,
  HEIGHT_MAX: 10,
} as const;

/**
 * Surface Score Q (AI_ENGINE_SPEC.md 1.3.0, Q11 A): each area is a share
 * of the surface of the object, in %; Q = C + E + B + U + R (R: Round
 * Holes), 0 to 34, subtracted from the Orientation Score. Weights set on the test models of
 * the phase (lot 184).
 */
export const SURFACE_SCORE = {
  /**
   * C, marks of the supports: the faces turned down more than 60 degrees
   * from the vertical, not on the plate (the zones of support, lot 182)
   */
  CONTACT_ANGLE_DEG: 60,
  CONTACT_FACTOR: 0.5,
  CONTACT_MAX: 15,

  /**
   * E, stair steps: the faces turned up, between 5 and 25 degrees from
   * the horizontal
   */
  STAIR_MIN_DEG: 5,
  STAIR_MAX_DEG: 25,
  STAIR_FACTOR: 0.25,
  STAIR_MAX: 8,

  /** A face within 1 degree of the horizontal is flat */
  FLAT_DEG: 1,

  /**
   * B, large flat face on the plate (comes out smooth and straight):
   * 4 × (1 − bottom % ÷ 15), at least 0: nothing from 15 % of the
   * surface (a face of a cube is 16.7 %)
   */
  BOTTOM_FULL_SHARE: 15,
  BOTTOM_MAX: 4,

  /**
   * U, large flat top (ironing, Q16): flat faces turned up, within
   * 0.05 mm of the top of the object: 2 × (1 − top % ÷ 15), at least 0
   */
  TOP_BAND_MM: 0.05,
  TOP_FULL_SHARE: 15,
  TOP_MAX: 2,
} as const;

/**
 * Round Holes (AI_ENGINE_SPEC.md 1.3.0, Q13 A): for a mechanical part, a
 * bonus when its round holes are vertical (they come out round).
 */
export const ROUND_HOLES = {
  /** Categories of a mechanical part */
  CATEGORIES: [
    "mechanical_part",
    "gear",
    "bracket",
    "tool",
    "structural_part",
    "functional_part",
  ],

  /** A face is a wall of a hole of axis d when |n · d| ≤ sin 2 degrees */
  WALL_ANGLE_DEG: 2,

  /** A hole is vertical when its axis is within 5 degrees of Z */
  VERTICAL_DEG: 5,

  /** Radius of a hole, in mm */
  MIN_RADIUS_MM: 0.5,
  MAX_RADIUS_MM: 50,

  /** At least 8 faces, around at least 300 degrees of the axis */
  MIN_FACES: 8,
  MIN_TURN_DEG: 300,

  /** Distance of each face to the circle: at most 5 % of the radius */
  MAX_ERROR_SHARE: 0.05,

  /** R = 5 × share of the area of the walls of the holes not vertical */
  BONUS: 5,
} as const;

/** Reliability Rules (AI_ENGINE_SPEC.md 1.1.0) */
export const RELIABILITY = {
  /** Center of gravity outside the contact hull: never chosen */
  EXCLUDED_RISK: 100,

  /** Above "moderate": never chosen, unless the current one is above too */
  MAX_RISK: 60,

  /** The orientation found is applied only with at least 5 points more */
  MIN_GAIN: 5,
} as const;
