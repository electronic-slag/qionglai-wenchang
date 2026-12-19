// The school photos show a single flight flanking the entrance planting bed.
// The number and size of risers are visual estimates, in metres.
export const rise = 0.155
export const steps = 7
export const drop = steps * rise
export const tread = 0.46
export const stairTop = 41.6
export const stairFoot = stairTop + (steps - 1) * tread
export const axis = 9
export const terraceHalfWidth = 20
export const courtZ = 67
export const courtFloor = 0.14
export const laneZ = 24.15
export const laneHalfWidth = 2.98
export const rampStart = -22.5
export const rampEnd = axis - terraceHalfWidth

// A continuous eye path along the stair noses avoids seven abrupt camera jumps.
export function groundHeight(x, z) {
  if (z <= 11) return drop
  if (x >= rampStart && x < rampEnd && Math.abs(z - laneZ) <= laneHalfWidth)
    return (drop * (x - rampStart)) / (rampEnd - rampStart)
  if (Math.abs(x - axis) <= terraceHalfWidth)
    return drop * Math.max(0, Math.min(1, (stairFoot + tread / 2 - z) / (tread * steps)))
  if (x >= -15 && x <= 40) return drop * Math.max(0, Math.min(1, (24 - z) / 5))
  return 0
}
