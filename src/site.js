import { lane } from './lane.js'
import { courtyard } from './courtyard.js'
import { drop } from './levels.js'
import {
  part,
  P,
  PI,
  sin,
  cos,
  rand,
  pick,
  box,
  rect,
  line,
  rod,
  local,
  face,
  sign,
  lump,
  section,
  complete,
} from './kit.js'
import { foliage, ao, tree, hedge, bush, lamp } from './garden.js'
import { fenceBay, south, north } from './academic.js'
import { entrance } from './entrance.js'
import { sports } from './sports.js'

function road(coords, w = 6.5, h = 0.119) {
  for (let j = 1; j < coords.length; j++) {
    const [x, z] = coords[j - 1],
      [u, v] = coords[j]
    const angle = Math.atan2(v - z, u - x),
      len = Math.hypot(u - x, v - z)
    local((x + u) / 2, (z + v) / 2, angle, () => {
      rect(0, 0, h, len + 1.1, w, 'b9b3a6', 'pave')
      for (let s of [-1, 1]) box(0, s * w * 0.5, h, len + 0.19, 0.24, 0.125, 'd4cdb9')
    })
  }
}
function boundary(x, z, u, v) {
  const a = Math.atan2(v - z, u - x),
    len = Math.hypot(u - x, v - z)
  local((x + u) / 2, (z + v) / 2, a, () => {
    const count = Math.ceil(len / 4.35),
      w = len / count
    box(0, 0, 0, len, 0.44, 0.44, 'a99c87')
    for (let i = 0; i < count; i++) {
      let k = w * i - len / 2
      box(k, 0, 0, 0.43, 0.51, 2.4, 'd0c5ab')
      box(k, 0, 2.39, 0.57, 0.66, 0.14, 'eae3d3')
      fenceBay(k + w * 0.5, 0, 0.39, w, 1.76, '495656', 12)
    }
  })
}
function border(path) {
  for (let i = 1; i < path.length; i++) boundary(...path[i - 1], ...path[i])
}
function slab(x, z, w, d, c, k) {
  box(x, z, -1.85, w, d, 1.81, 'b8aa92')
  box(x, z, -2.06, w + 0.14, d + 0.14, 0.23, '886345')
  rect(x, z, 0.012, w, d, c, k)
}
function basin() {
  // Garden and pavilion on the east side of the southern grounds
  section('East • Garden')
  part('gazebo', '花园凉亭', '景观')
  const x = 77,
    z = 36
  for (let i = 0; i < 8; i++) {
    const a = (PI * i) / 4,
      b = a + PI / 4
    let p = (r, v, t) => P(x + cos(t) * r, z + sin(t) * r, v)
    rod(x + 6 * cos(a), z + 6 * sin(a), 0.21, x + 6 * cos(a), z + 6 * sin(a), 5, 0.235, '863f2a')
    face(p(8, 0.51, a), p(8, 0.51, b), p(8, 0.05, b), p(8, 0.05, a), 'b9b3a4', 'two')
    face(p(8, 0.52, b), p(8, 0.52, a), p(0, 0.52, 0), null, 'cfc9b7')
    face(p(8.6, 5.38, b), p(8.6, 5.38, a), p(3.5, 6.65, a), p(3.5, 6.65, b), '41474a', 'roof')
    face(p(4.3, 6.48, b), p(4.3, 6.48, a), p(0, 9.46, 0), null, '565c5e', 'roof')
    local(x + 5.64 * cos(a + PI / 8), z + 5.64 * sin(a + PI / 8), a + PI / 8, () => {
      box(0, 0, 4.56, 0.4, 5, 0.59, '905033')
      if (i !== 1 && i !== 4) box(0, 0, 0.86, 0.6, 4.81, 0.23, '984e2b')
    })
  }
  part('lake', '东侧景观池', '景观')
  for (let i = 0; i < 22; i++) {
    let a = (i * PI) / 11,
      b = a + PI / 11
    const at = (t) => P(83 + 9.8 * cos(t) * (1 + 0.21 * sin(t * 4)), 68 + 26 * sin(t), 0.092)
    face(at(b), at(a), P(83, 68, 0.092), null, '588688')
    lump(83 + 10 * cos(a), 68 + 26 * sin(a), 0.09, 1.76, 2, 0.95, '9b9488', 6, true)
  }
  part()
  road(
    [
      [41, 21],
      [65, 26],
      [76, 36],
      [69, 53],
      [61, 79],
      [74, 91],
      [77, 108],
    ],
    3.5,
  )
}
function grounds() {
  section('Grounds')
  // Follow the boundary behind the courts, leaving the land outside
  // the angled wall out of the school model.
  slab(-3, 63, 190, 126, 'c3bbab', 'pave')
  const edge = [
    [-228, 48],
    [-218, 41],
    [-139, 18],
    [-98, 11],
  ]
  for (let i = 1; i < edge.length; i++) {
    const [x, z] = edge[i - 1],
      [u, v] = edge[i]
    for (const y of [0.012, -2.06])
      face(P(x, 126, y), P(u, 126, y), P(u, v, y), P(x, z, y), y < 0 ? '886345' : 'b6b497', y < 0 ? 'two' : 'turf')
    face(P(x, z, 0.012), P(u, v, 0.012), P(u, v, -2.06), P(x, z, -2.06), 'b8aa92', 'two')
    face(P(x, z, 0.069), P(x, 53, 0.069), P(u, 53, 0.069), P(u, v, 0.069), '79984c', 'turf')
  }
  box(-227.96, 87, -2.06, 0.08, 78, 2.071, 'b8aa92')
  slab(-143.5, 151, 169, 50, 'aeaf89', 'turf')
  slab(-174, 205, 108, 58, '69863d', 'turf')
  section('North • Grounds', drop)
  slab(22, -110, 154, 220, '769645', 'turf')
  slab(-107, -175, 104, 90, '779947', 'turf')
  // Keep the small strip of road level with the south gate threshold.
  section('Yongfeng • Road', drop)
  box(-3, 5.54, -drop, 190, 11.1, drop + 0.029, 'afaa9a')
  slab(-76.5, -6.07, 43, 12.14, '94a36c', 'turf')
  rect(-3, 0, 0.066, 190, 15.8, '747575', 'road')
  for (let k of [-1, 1]) {
    rect(-3, 9.29 * k, 0.078, 190, 3, 'a6a49a', 'pave')
    for (let x = -88; x < 87; x += 10) if (x < -8 || x > 28) rect(x, k * 3.98, 0.089, 5, 0.123, 'efe9d8')
  }
  for (let x = -84; x < 88; x += 13)
    if (x < -11 || x > 35) {
      tree(x, -11.2, 8.25 + rand() * 4, 3.06, false, 0.09, true)
      lamp(x, -9.7, -PI / 2)
    }
  section('North • Grounds', drop)
  rect(5, -65, 0.08, 118, 91, '739644', 'turf')
  rect(10, -167, 0.068, 174, 49, 'b9b39f', 'pave')
  rect(-131, -165, 0.071, 55, 51, 'baada1', 'pave')
  rect(68, -64, 0.087, 60, 65, 'c8c0ad', 'pave')
  section('Grounds')
  rect(-168, 137, 0.084, 108, 185, '729040', 'turf')
  rect(70, 62, 0.071, 41, 95, '79953c', 'turf')

  rect(-62, 25, 0.092, 72, 19, '729243', 'turf')
  rect(-5, 114, 0.11, 177, 14, '729144', 'turf')
  rect(-24, 70, 0.082, 40, 31, '879c44', 'turf')
  section('North • Grounds', drop)
  rect(11, -15, 0.12, 29, 8.6, 'bdb9ad', 'pave')
  road(
    [
      [13, -18],
      [10, -34],
      [17, -48],
      [19, -61],
      [14, -77],
      [6, -94],
      [1, -116],
      [0, -145],
    ],
    7,
  )
  road(
    [
      [17, -45],
      [38, -37],
      [58, -35],
      [87, -34],
    ],
    5,
  )
  road(
    [
      [-34, -136],
      [0, -136],
      [69, -136],
    ],
    4.5,
  )
  road(
    [
      [-154, -142],
      [-72, -142],
      [-35, -136],
    ],
    4.5,
  )
  section('Grounds')
  road(
    [
      [53, 22],
      [55, 65],
      [55, 103],
    ],
    4,
  )
  section('North • Grounds', drop)
  for (let i = 0; i < 6; i++) {
    const p = [
      [10, -49],
      [14, -63],
      [9, -78],
      [1, -95],
      [-4, -114],
      [-5, -131],
    ][i]
    lamp(p[0], p[1], 0, 0.09)
  }
  for (let z = -129; z < -39; z += 11) {
    tree(96, z, 9 + rand() * 4, 3.8, false, 0.1, true)
    if (z < -92) tree(42, z, 6 + rand() * 4.3, 2.8, false, 0.1, true)
  }
  for (let x = -153; x < 95; x += 9.3) {
    tree(x, -205, 12 + rand() * 5.5, 4.81, false, 0.09, true)
    tree(x + 3.1, -216, 9 + rand() * 4, 4.41, false, 0.09, true)
  }
  for (let i = 0; i < 125; i++) {
    const x = rand() * 136 - 47,
      z = -136 + rand() * 118
    if (
      (x > 32 && z > -94) ||
      x > 74 ||
      (z > -64 && x < -18) ||
      (z > -53 && Math.abs(x - 11) < 24) ||
      Math.abs(x - 8) < 17 ||
      (z < -119 && x < 27) ||
      (Math.abs(x) < 25 && z < -85)
    )
      continue
    tree(x, z, 4.5 + rand() * 5.4, 1.82 + rand() * 1.95, rand() < 0.083, 0.09, true)
  }
  for (let x = -77; x < -48; x += 9)
    for (let z = -191; z < -138; z += 12) tree(x + rand() * 4, z, 8 + rand() * 6, 3.85, false, 0.12, true)
  section('Grounds')
  for (let x = -50; x < 89; x += 7) tree(x, 115, 9 + rand() * 4.4, 3.65, false, 0.09, true)
  for (let z = 21; z < 118; z += 9.3) tree(90, z, 9 + rand() * 4.4, 4.33, false, 0.1, true)
  for (let z = 34; z < 111; z += 12) tree(57, z, 6.2 + rand() * 4.2, 2.66, false, 0.1, true)
  for (let x = -206; x < -85; x += 9.1)
    tree(x, 22 + Math.max(0, -x - 108) * 0.26, 8 + rand() * 3.8, 3.79, false, 0.1, true)
  section('North • Grounds', drop)
  for (let x = -34; x <= 59; x += 7.5) if (Math.abs(x) > 11) bush(x, -133, 0.1, 0.97)
  for (const x of [-11, 32]) for (let i = 0; i < 4; i++) bush(x + rand() * 3, -51 - i * 13, 0.1, 0.93 + rand())
  for (let j = 0; j < 8; j++) {
    const z = -61 - j * 9.7,
      x = [19, 16, 13, 8, 5, 2, 1, 0][j]
    for (const s of [-1, 1]) {
      const u = x + ((s < 0 ? 8.45 : 12.9) + rand() * 2.4) * s
      if (j !== 2 && j !== 0) tree(u, z, 3.7 + rand() * 2.58, 1.14 + rand() * 0.78, j === 4 && s === 1, 0.12)
      if (j % 3 === 0) bush(u + s * 2.1, z, 0.12, 0.7)
    }
  }
  for (let x = -24; x >= -44; x -= 8)
    for (let z = -78; z >= -126; z -= 12) tree(x + rand() * 3, z, 6 + rand() * 4, 2.95, false, 0.12, true)
  for (const x of [-7.6, 1.3, 22.3, 28.7]) {
    tree(x, -22.55, 10.9 + rand() * 3, 3.68, false, 0.115)
    tree(x - 1.8, -32.3, 11.35 + rand() * 3.3, 4.28, false, 0.115)
  }
  section('Grounds')
  tree(-80.5, 28.4, 7.45 + rand() * 2, 3.01, false, 0.12, true)
  for (let z of [84, 94, 104]) tree(-75.4, z, 7.45 + rand() * 2, 3.01, false, 0.12, true)
  boundary(-9, 11, -15, 11)
  border([
    [-85, 11],
    [-139, 20],
    [-218, 43],
    [-226, 49],
    [-226, 231],
    [-122, 231],
    [-122, 175],
    [-60, 175],
    [-60, 122],
    [92, 122],
    [92, 11],
    [40, 11],
  ])
  section('North • Grounds', drop)
  border([
    [-9, -11],
    [-53, -11],
    [-53, -131],
    [-159, -131],
    [-159, -215],
    [-99, -215],
    [-99, -220],
    [98, -220],
    [98, -11],
    [31, -11],
  ])
}
export function campus() {
  foliage()
  grounds()
  entrance()
  south()
  north()
  sports()
  basin()
  courtyard()
  lane()
  return complete()
}
