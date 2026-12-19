import { CatmullRomCurve3, Vector3 } from 'three'
import { groundHeight } from './levels.js'

// The visitor enters through the opening in the south gate, rounds the
// lettered stone on the left and descends to the pool. Heights track the mesh.
export const tourDuration = 18000
const samples = [
  [12, -5, 12, 3.98, 15],
  [11.1, 1, 10, 3.71, 19],
  [10.2, 7, 9.5, 3.24, 29],
  [9.6, 13, 9, 3.1, 36],
  [9.4, 19, 9, 3.29, 37],
  [10, 24, 9.6, 3.05, 37],
  [13.45, 28.6, 11.9, 2.91, 37],
  [18.15, 32.4, 16.1, 2.14, 39],
  [20.1, 37.6, 19.8, 0.14, 43.6],
  [20.15, 42.25, 19.66, 0.12, 46.55],
  [19.97, 47.1, 16.35, 1.04, 58],
  [17.55, 52.5, 10, 1.77, 66],
  [13.16, 55.74, 9, 1.81, 67],
  [9.67, 56.6, 9, 1.7, 67],
  [9.64, 56.6, 9, 1.7, 67],
]
const path = new CatmullRomCurve3(
  samples.map(([x, z]) => new Vector3(x, 0, z)),
  false,
  'catmullrom',
  0.45,
)
const gaze = new CatmullRomCurve3(
  samples.map(([, , x, y, z]) => new Vector3(x, y, z)),
  false,
  'catmullrom',
  0.4,
)
export function follow(elapsedMs, camera, target) {
  const t = Math.min(1, Math.max(0, elapsedMs / tourDuration))
  path.getPoint(t, camera.position)
  camera.position.y = 1.78 + groundHeight(camera.position.x, camera.position.z)
  gaze.getPoint(t, target)
  camera.lookAt(target)
  return t === 1
}
