/**
 * Verified Unity Target Calibration for ShootingRange.unity
 *
 * Derived directly from:
 * - Assets/_Project/Scripts/Target/CircularTargetScoring.cs
 * - Assets/_Project/Scripts/Target/ShootingTarget.cs
 * - Assets/_Project/Scripts/Target/CircularTargetVisuals.cs
 * - Assets/_Project/Scenes/ShootingRange.unity + StartAnimation.anim
 *
 * Transform Hierarchy:
 * - shooting_range:  pos=(0, 0, 0), rot=Identity, scale=(1, 1, 1)
 * - Destructables:   pos=(0, 0, -7.65), rot=Identity, scale=(1, 1, 1)
 * - Target_Top__1_:  pos=(-3.892, 2.1813, -9.721) [after StartAnimation.anim], rot=(0, -90 deg, 0), scale=(1, 1, 1)
 * - Target:          localPos=(0, -0.208, 0.011), rot=Identity, scale=(1, 1, 1)
 *   => Target worldPos = (-3.903, 1.9733, -17.371)
 *   => Target local +X -> world +Z (front normal toward player)
 *   => Target local +Y -> world +Y (vertical up)
 *   => Target local +Z -> world -X (horizontal right from shooter's view)
 *
 * BoxCollider.center (useBoxColliderCenter = true): (-0.02891213, -0.8082116, 0.0024599878)
 * => World scoring center = Target.TransformPoint(BoxCollider.center)
 *    worldCenter = (-3.90546, 1.16509, -17.39991)
 */

export interface TargetCalibrationConfig {
  targetPlane: 'YZ';
  targetWorldPosition: { x: number; y: number; z: number };
  boxColliderCenterLocal: { x: number; y: number; z: number };
  scoringWorldCenter: { x: number; y: number; z: number };
  outerScoringRadius: number;
  rings: {
    bullseye: number;
    inner: number;
    middle: number;
    outer: number;
  };
}

export const TARGET_CALIBRATION: TargetCalibrationConfig = {
  targetPlane: 'YZ',
  targetWorldPosition: { x: -3.903, y: 1.9733, z: -17.371 },
  boxColliderCenterLocal: { x: -0.02891213, y: -0.8082116, z: 0.0024599878 },
  scoringWorldCenter: { x: -3.90546, y: 1.16509, z: -17.39991 },
  outerScoringRadius: 0.4,
  rings: {
    bullseye: 0.2,
    inner: 0.45,
    middle: 0.72,
    outer: 1.0,
  },
};

export interface ProjectedTargetPoint {
  /** Normalized horizontal offset (+right, -left) where 1.0 = outerScoringRadius */
  u: number;
  /** Normalized vertical offset (+up, -down) where 1.0 = outerScoringRadius */
  v: number;
  /** Normalized radial distance from bullseye center */
  normalizedRadius: number;
  /** True if the point falls outside the 1.0 outer ring */
  isOutsideRing: boolean;
}

/**
 * Equivalent to Unity's:
 *   local = targetTransform.InverseTransformPoint(worldImpact);
 *   u = (local.z - center.z) / outerScoringRadius;
 *   v = (local.y - center.y) / outerScoringRadius;
 *
 * Because Target is rotated -90 deg around Y with scale (1,1,1):
 *   local.z = -(world.x - targetWorldPosition.x)
 *   local.y =   world.y - targetWorldPosition.y
 */
export function projectWorldImpactToTarget2D(
  impactX: number | null,
  impactY: number | null,
  impactZ: number | null
): ProjectedTargetPoint | null {
  if (impactX === null || impactY === null || impactZ === null) {
    return null;
  }

  const { targetWorldPosition, boxColliderCenterLocal, outerScoringRadius } = TARGET_CALIBRATION;
  const localY = impactY - targetWorldPosition.y;
  const localZ = -(impactX - targetWorldPosition.x);

  const u = (localZ - boxColliderCenterLocal.z) / outerScoringRadius;
  const v = (localY - boxColliderCenterLocal.y) / outerScoringRadius;
  const normalizedRadius = Math.hypot(u, v);

  return {
    u,
    v,
    normalizedRadius,
    isOutsideRing: normalizedRadius > TARGET_CALIBRATION.rings.outer,
  };
}
