import { part, instance, PI, P, sin, cos, local, face, box, rod, rect, section } from './kit.js'
import { tree, ao, bush, hedge, lamp } from './garden.js'
import { drop, laneZ, rampStart, rampEnd, laneHalfWidth } from './levels.js'

const asphalt = '66696a',
  curb = 'd0cbbd',
  paint = 'efece0',
  glass = '3c5260',
  rubber = '22272b'
const roadY = 0.142
const cars = ['f8f6ee', '29425a', 'dce0e0', '8d999f', '44464b', 'f9f6ef', '934337', 'b9c9cf', 'f3f1e7']

// Cross sections from the rear bumper to the bonnet. The two profiles
// have different roof heights, rear windows and overhangs.
function car(color, tall) {
  instance('car', '车辆', () => {
    const H = tall ? 1.73 : 1.48,
      L = tall ? 2.33 : 2.22
    const y = roadY
    const profiles = [
      [-L, 0.73, 0.7, 0.81, 0.76],
      [-L + 0.19, 0.89, 0.84, 0.93, 0.83],
      [tall ? -1.79 : -1.66, 0.93, 0.9, 1.02, 0.86],
      [tall ? -1.48 : -0.94, 0.93, 0.93, H - 0.055, 0.72],
      [-0.32, 0.93, 0.93, H, 0.73],
      [0.53, 0.92, 0.92, H - 0.055, 0.715],
      [1.23, 0.91, 0.89, 0.98, 0.829],
      [L - 0.26, 0.87, 0.79, 0.855, 0.8],
      [L, 0.72, 0.7, 0.72, 0.68],
    ]
    function cross([z, w, waist, top, r]) {
      return [
        [-w * 0.94, 0.22],
        [-w, waist - 0.13],
        [-w * 0.966, waist],
        [-r, top - 0.025],
        [0, top],
        [r, top - 0.025],
        [w * 0.966, waist],
        [w, waist - 0.13],
        [w * 0.94, 0.22],
      ].map(([x, h]) => P(x, z, y + h))
    }
    const sections = profiles.map(cross)
    for (let i = 1; i < sections.length; i++) {
      const a = sections[i - 1],
        b = sections[i]
      for (let j = 0; j < 8; j++) {
        const pane = ((j === 2 || j === 5) && i >= 3 && i <= 6) || ((j === 3 || j === 4) && (i === 3 || i === 6))
        face(a[j], b[j], b[j + 1], a[j + 1], pane ? glass : color, 'two', null, pane ? 0.46 : 0.81)
      }
    }
    for (const s of [-1, 1]) {
      const p = s < 0 ? sections[0] : sections.at(-1)
      face(p[0], p[8], p[6], p[2], color, 'two')
      face(p[2], p[6], p[5], p[3], color, 'two')
      box(0, L * s, y + 0.234, 1.45, 0.074, 0.116, '393d40')
      box(0, L * s, y + 0.36, 0.73, 0.102, 0.267, '323539')
      box(0, (L + 0.062) * s, y + 0.39, 0.43, 0.028, 0.15, '496795')
      for (const j of [-1, 1]) {
        box(j * 0.574, L * s, y + 0.546, 0.355, 0.088, 0.139, s > 0 ? 'fbf3d8' : 'ba3b30')
        const z = j * (tall ? 1.49 : 1.36)
        // Six short spokes sit on the outer face of each wheel.
        for (let a = 0; a < 6; a++) {
          const t = (a * PI) / 3
          rod(
            s * 1.005,
            z + 0.062 * cos(t),
            y + 0.337 + 0.062 * sin(t),
            s * 1.005,
            z + 0.19 * cos(t),
            y + 0.337 + 0.19 * sin(t),
            0.018,
            'd3d6d4',
            'paint',
            4,
          )
        }
        rod(0.79 * s, z, y + 0.337, 0.98 * s, z, y + 0.337, 0.333, rubber, 'paint', 14)
        // Tapered end faces close the tyres and form contrasting wheel hubs.
        for (const [depth, r, c] of [
          [0.98, 0.333, rubber],
          [0.988, 0.214, 'b5bec1'],
          [0.996, 0.115, '737c80'],
        ])
          rod(depth * s, z, y + 0.337, (depth + 0.008) * s, z, y + 0.337, r, c, 'paint', 14, 0.001)
      }
      for (const i of [3, 4, 5]) {
        const [, w, waist, top, r] = profiles[i],
          z = profiles[i][0]
        rod(w * s * 0.967, z, y + waist, r * s, z, y + top - 0.02, 0.048, i === 4 ? '242c33' : color)
      }
      box(0.957 * s, 0.77, y + 0.976, 0.208, 0.185, 0.106, color)
      box(0.925 * s, -0.51, y + 0.772, 0.034, 0.219, 0.042, 'c7cbca')
      box(0.925 * s, 0.39, y + 0.772, 0.034, 0.219, 0.042, 'c7cbca')
      for (const z of [-0.28, 1.16]) box(0.93 * s, z, y + 0.31, 0.012, 0.014, 0.451, '697377')
      if (tall) rod(0.59 * s, -1.37, y + H + 0.024, 0.59 * s, 0.48, y + H + 0.015, 0.02, '595f64')
      box(0.92 * s, 0, y + 0.24, 0.052, 2.29, 0.069, rubber)
    }
    ao(0, 0, 3.96, 7.2, y + 0.028)
  })
}

function wall() {
  // The public street is above the inside lane. The retaining base reaches
  // the level of its pavement, with the plastered wall above that.
  box(-50, 11.23, 0.01, 70, 0.58, drop + 0.45, '9d9587')
  box(-50, 11.23, drop + 0.45, 70, 0.34, 1.88, 'eee9db', 'plaster', 0.75)
  box(-50, 11.23, drop + 2.33, 70, 0.47, 0.13, '858884')
  for (let i = 0; i <= 14; i++) {
    const x = -85 + i * 5
    box(x, 11.23, 0.09, 0.51, 0.64, drop + 2.49, 'f8f2e1', 'plaster')
    box(x, 11.23, drop + 2.57, 0.63, 0.79, 0.108, '737977')
  }
}
function parkingRow(side) {
  const spacing = 2.62,
    depth = 5.23,
    z = laneZ + side * laneHalfWidth
  const layout =
    side > 0
      ? [
          [0, 2, null, 1],
          [5, 0, 8, 7],
          [null, 3, 0, 4],
          [8, null, 1, 5],
        ]
      : [
          [null, 5, 3, 4],
          [1, 0, null, 2],
          [3, null, 6, 5],
          [null, 8, 2, null],
        ]
  for (let i = 0; i < 4; i++) {
    const start = -70.2 + i * 11.84
    rect(start + 2 * spacing, z + (side * depth) / 2, roadY, 4 * spacing, depth + 0.02, '717474', 'road')
    rect(start + 2 * spacing, z + side * (depth - 0.09), roadY + 0.018, 4 * spacing, 0.103, paint)
    for (let j = 0; j <= 4; j++) {
      const u = start + j * spacing
      rect(u, z + (side * depth) / 2, roadY + 0.019, 0.095, depth, paint)
      rect(u, z + side * 0.052, roadY + 0.021, 0.58, 0.11, paint)
      if (j === 4) continue
      const x = u + spacing / 2,
        value = layout[i][j]
      for (const k of [-1, 1]) box(x + k * 0.63, z + side * 4.42, roadY + 0.002, 0.46, 0.149, 0.11, '393f3c')
      if (value !== null) {
        const reversed = (i + j + side) % 5 === 1
        const facing = reversed ? -side : side
        local(
          x + 0.068 * sin(i + 4 * j),
          z + side * (2.6 + 0.051 * cos(i + j)),
          (facing > 0 ? PI : 0) + 0.022 * sin(i - j),
          () => car(cars[value], (i + j) % 3 === 0),
        )
      }
    }
    if (i > 0) {
      const x = start - 0.68
      box(x, z + side * 2.7, 0.105, 1.26, 5.02, 0.19, curb)
      rect(x, z + side * 2.7, 0.31, 1.03, 4.81, '648447', 'turf')
      hedge(x, z + side * 0.63, x, z + side * 4.88, 0.49, 0.43, '89a955', 0.32)
      if ((side === 1 && i === 2) || (side === -1 && i !== 2)) lamp(x, z + side * 0.65, (-side * PI) / 2, 0.32)
    }
  }
}
function ramp() {
  const lo = laneZ - laneHalfWidth,
    hi = laneZ + laneHalfWidth
  const y = drop + 0.144
  face(P(rampStart, hi, roadY), P(rampEnd, hi, y), P(rampEnd, lo, y), P(rampStart, lo, roadY), asphalt, 'road')
  for (const z of [lo, hi]) {
    face(P(rampStart, z, 0.02), P(rampEnd, z, 0.02), P(rampEnd, z, y), P(rampStart, z, roadY), curb, 'two')
    rod(rampStart, z, 0.18, rampEnd, z, y + 0.04, 0.084, curb)
  }
}
export function lane() {
  section('South • Parking lane')
  part('wall', '小路旁围墙', '设施')
  wall()
  part('lane', '校内小路与车位', '设施')
  rect(-49.6, 23.8, 0.101, 68.6, 24.1, '73924c', 'turf')
  rect((-78 + rampStart) / 2, laneZ, roadY, 78 + rampStart, laneHalfWidth * 2, asphalt, 'road')
  ramp()
  for (let s of [-1, 1]) {
    parkingRow(s)
    const z = laneZ + s * (laneHalfWidth + 5.36)
    box(-47.19, z, 0.11, 46.48, 0.23, 0.18, curb)
    for (let x of [-66.7, -54.7, -43.6, -34.5, -24.4]) {
      const u = x + (s < 0 ? 1.7 : 0),
        v = z + 1.37 * s
      tree(u, v, 8.7 + 1.21 * cos(x * s + 1.2), 3.34 + 0.48 * sin(u), false, 0.12)
      bush(u + 0.84, v - 0.14, 0.135, 1.11)
      bush(u - 1.18, v + 0.19, 0.135, 0.89)
    }
  }
  hedge(-82.5, 12.28, -16.32, 12.28, 1.02, 0.7, '659249', 0.12)
  for (let x of [-81, -75, -18.6]) tree(x, 14.32, 10.73, 4.23, false, 0.123)
  rect(-74.23, 36.23, 0.137, 7.53, 18.52, asphalt, 'road')
  box(-78, 33.5, 0.112, 0.18, 24.37, 0.15, curb)
  for (const x of [-76.84, -74.26, -71.71]) {
    rod(x, 44.98, 0.128, x, 44.98, 0.93, 0.093, '6c7372', 'paint', 9)
    rod(x, 44.98, 0.64, x, 44.98, 0.78, 0.1, 'e2c378', 'paint', 9)
  }
  for (let i = 0; i < 9; i++) rect(-77.24 + i * 0.75, 29.43, 0.159, 0.375, 2.54, paint)
  for (let z of [34.8, 42.1]) tree(-69.08, z, 9.44, 3.09, false, 0.14)
  part()
  // Leave a paved, open passage between the two separate buildings.
  rect(-29.88, 46.3, 0.135, 3.91, 29.3, 'bdb7a6', 'pave')
  for (const x of [-28.12, -31.64]) rect(x, 46.3, 0.151, 0.14, 29, '948c7d')
  rect(-45.88, 36.6, 0.14, 43.8, 2, 'c5bfb0', 'pave')
  for (let x of [-64, -51, -38]) lamp(x, 34.9, -PI / 2, 0.125)
  section('Athletics • Perimeter trees')
  for (let x = -87; x > -132; x -= 6.95) tree(x, 16.5 + (-85 - x) * 0.16, 10.2, 3.56, false, 0.11)
  for (let x = -69; x > -116; x -= 7.32) tree(x, 171.3, 10.74 + 2 * cos(x), 4.07, false, 0.11)
  for (let z = 109; z <= 157; z += 8.4) tree(-63.63, z, 10.48 + 2.12 * cos(z), 4.17, false, 0.11)
  for (let z = 66; z <= 219; z += 8.7) tree(-223, z, 10.47 + 1.32 * sin(z), 4.87, false, 0.11, true)
  for (let x = -221; x < -141; x += 7.54)
    tree(x, 45.63 - (x + 218) * 0.28, 10.37 + 1.81 * sin(x), 4.64, false, 0.11, true)
}
