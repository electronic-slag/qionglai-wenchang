import {
  part,
  P,
  PI,
  cos,
  sin,
  rand,
  pick,
  face,
  box,
  rod,
  rect,
  line,
  ring,
  sign,
  local,
  section,
} from './kit.js'
import { fenceBay, windowBay } from './academic.js'
import { tree, ao, bush } from './garden.js'
function flag() {
  const w = 2.76,
    h = 1.84,
    x0 = 0.068,
    z0 = 5,
    y0 = 16.29
  // Cloth and stars share the same curved surface.
  const point = (x, y, d = 0) =>
    P(
      x0 + (x * w) / 30,
      z0 + 0.145 * sin(x * 0.34) * (x / 30) ** 0.61 + d,
      y0 - (y * h) / 20 - 0.12 * (x / 30) ** 2,
    )
  for (let j = 0; j < 30; j++) face(point(j, 20), point(j + 1, 20), point(j + 1, 0), point(j, 0), 'd6251c', 'two')
  for (const [x, y, r] of [
    [5, 5, 3],
    [10, 2, 1],
    [12, 4, 1],
    [12, 7, 1],
    [10, 9, 1],
  ]) {
    const off = r === 3 ? -PI / 2 : Math.atan2(5 - y, 5 - x)
    for (const k of [-1, 1]) {
      const pt = (j) => {
        const a = off + (PI * j) / 5,
          R = j % 2 ? 0.382 * r : r
        return point(x + R * cos(a), y + R * sin(a), 0.008 * k)
      }
      for (let j = 0; j < 10; j++) face(point(x, y, 0.008 * k), pt(j), pt(j + 1), null, 'ffda32', 'two')
    }
  }
}
const chalk = 'f7f3de',
  iron = '265b7c'
function track() {
  const radius = 36.5,
    half = 42.195,
    outer = radius + 6 * 1.22
  const stripe = (r, w, y, c) => {
    for (const s of [1, -1]) {
      rect(s * (r + w * 0.5), 0, y, w, half * 2, c)
      ring(0, s * half, y, r, w, c, s > 0 ? 0 : PI, s > 0 ? PI : PI * 2, 82)
    }
  }
  rect(0, 0, 0.108, 2 * radius, 2 * half, '5b8435', 'turf')
  for (let s of [1, -1])
    ring(0, s * half, 0.108, 0.001, radius + 0.05, '568138', s > 0 ? 0 : PI, s > 0 ? PI : 2 * PI, 82, 'turf')
  stripe(radius, 7.43, 0.12, '994758')
  stripe(outer + 0.15, 1.1, 0.126, 'd9caba')
  for (let i = 0; i <= 6; i++) stripe(radius + 1.22 * i, 0.086, 0.155, chalk)
  const y = 0.17
  for (let i = 0; i < 18; i++) rect(0, (i - 8.5) * 5.95, 0.138, 68.1, 5.96, i % 2 ? '799c42' : '93a84c', 'turf')
  rect(0, -62.4, 0.142, 19.1, 9.8, '863f4f', 'turf')
  rect(0, 61.8, 0.142, 35.5, 4.1, '8e4053', 'turf')
  rect(0, 0, y, 67, 0.13, chalk)
  ring(0, 0, y, 9.12, 0.13, chalk)
  for (let s of [-1, 1]) {
    rect(s * 33.5, 0, y, 0.13, 105, chalk)
    rect(0, s * 52.5, y, 67.12, 0.13, chalk)
    for (const [w, d] of [
      [40.32, 16.5],
      [18.32, 5.5],
    ]) {
      rect(0, s * (52.5 - d), y, w, 0.13, chalk)
      for (let k of [-1, 1]) rect(w * 0.5 * k, s * (52.5 - d * 0.5), y, 0.13, d, chalk)
    }
    rect(0, s * 41.5, y, 0.26, 0.26, chalk)
    ring(0, s * 41.5, y, 9.14, 0.13, chalk, s === 1 ? PI + 0.64 : 0.64, s === 1 ? PI * 2 - 0.64 : PI - 0.64, 29)
    const end = s * 52.5
    for (let k of [-3.66, 3.66]) {
      box(k, end, 0.18, 0.148, 0.148, 2.44, chalk)
      rod(k, end, 2.62, k, end + 2 * s, 0.21, 0.053, chalk)
      box(k, end + s, 0.18, 0.128, 2, 0.08, chalk)
    }
    box(0, end, 2.55, 7.48, 0.16, 0.152, chalk)
    for (let x = -3.6; x <= 3.6; x += 0.21) rod(x, end, 2.6, x, end + 2 * s, 0.19, 0.008, chalk, 'paint', 3)
    for (let i = 0; i <= 10; i++) box(0, end + (2 * s * i) / 10, 2.6 - (2.4 * i) / 10, 7.3, 0.018, 0.018, chalk)
    for (let j = -5; j <= 5; j++) rect(40, j * 7, 0.157, 7.36, 0.081, chalk)
  }
  for (let i = 0; i < 6; i++) rect(-37.11 - 1.22 * i, 38 - i * 3.82, 0.157, 1.22, 0.121, chalk)
}
function court(x, z) {
  rect(x, z, 0.144, 15.6, 28.5, '749589', 'turf')
  for (const k of [1, -1]) {
    rect(x + 7.5 * k, z, 0.167, 0.095, 28, chalk)
    rect(x, z + 14 * k, 0.167, 15, 0.095, chalk)
    rect(x, z + 11.13 * k, 0.163, 4.9, 5.8, 'd3868e')
    for (let j of [-1, 1]) rect(x + j * 2.45, z + 11 * k, 0.175, 0.09, 5.8, chalk)
    rect(x, z + 8.1 * k, 0.175, 4.98, 0.09, chalk)
    ring(x, z + 8.1 * k, 0.176, 1.78, 0.085, chalk)
    ring(x, z + 12.45 * k, 0.172, 6.71, 0.091, chalk, k > 0 ? PI : 0, k > 0 ? PI * 2 : PI, 35)
    let a = z + 15.21 * k,
      b = z + 12.9 * k
    box(x, a, 0.19, 1.22, 1.65, 0.52, iron)
    rod(x, a, 0.55, x, a + 0.31 * k, 2.52, 0.11, iron)
    rod(x, a + 0.31 * k, 2.52, x, b, 3.34, 0.107, iron)
    box(x, b, 2.98, 1.84, 0.116, 1.11, '447066')
    box(x, b - 0.09 * k, 3.12, 1.64, 0.12, 0.87, 'd7e0d4')
    ring(x, b - 0.39 * k, 3.17, 0.245, 0.043, 'd65a1e', 0, 2 * PI, 16)
  }
  rect(x, z, 0.168, 15, 0.11, chalk)
  ring(x, z, 0.168, 1.8, 0.1, chalk)
}
function gym() {
  const pearl = 'f0dacf',
    turq = '527565',
    roof = 'c3cdd1',
    glass = '35534c'
  box(0, 0, 0.12, 43.5, 30, 14.33, pearl, 'plaster', 0.84)
  for (const s of [1, -1]) {
    // Long facade, facing the outdoor courts
    for (let x = -18; x <= 18; x += 6) {
      windowBay(x, s * 15.08, 8.18, 5.71, 2.32, s, 6)
      box(x, s * 15.06, 10.96, 5.72, 0.18, 2.15, '27363a')
      if (Math.abs(x) < 15) windowBay(x, s * 15.06, 3.96, 2.24, 2.32, s, 2)
      windowBay(x, s * 15.06, 0.58, 1.66, 1.85, s, 2)
      box(x - 2.91, s * 15.2, 0.23, 0.48, 0.51, 13.64, 'c6b99e')
    }
    box(0, s * 15.1, 13.1, 44.38, 1.13, 0.57, '9e927d')
    local(21.79 * s, 0, (-PI / 2) * s, () => {
      for (const j of [-1, 1]) {
        box(j * 10, 0, 0.37, 7.26, 0.28, 0.48, 'ae997c')
        box(j * 10, 0, 8.63, 7.22, 0.2, 1.2, '8c9188')
        box(0, 0, 10.07, 28, 0.23, 0.32, 'ad967a')
      }
      for (const [x, y, r] of [
        [0, 13.04, 2.76],
        [-9, 4.79, 1.38],
        [9, 4.79, 1.38],
      ]) {
        const at = (u, v) => P(u, 0.22, v)
        face(at(x - r, y), at(x, y - r), at(x + r, y), at(x, y + r), turq)
        box(x, 0.26, y - r * 0.41, r * 0.82, 0.19, r * 0.82, 'dedcc4')
      }
      for (let k = -1; k <= 1; k++) box(k * 3, 0.1, 0.19, 2.74, 0.16, 3.3, '9d9581')
      box(0, 0.67, 3.27, 10.5, 1.57, 0.37, pearl)
    })
  }
  // Segmented blue barrel roof and folded metal fascia
  for (let i = 0; i < 18; i++) {
    const a = -15.92 + 1.77 * i,
      b = a + 1.77,
      Y = (z) => 13.62 + 3.85 * (1 - (z / 16) ** 2)
    face(
      P(-22.47, b, Y(b)),
      P(22.47, b, Y(b)),
      P(22.47, a, Y(a)),
      P(-22.47, a, Y(a)),
      i === 4 || i === 13 ? 'bda79a' : i % 2 ? 'a5c2cd' : 'b7ccd3',
      'roof',
    )
    for (let k of [-1, 1]) {
      let x = k * 22.49
      face(P(x, a, Y(a) - 2.49), P(x, b, Y(b) - 2.49), P(x, b, Y(b)), P(x, a, Y(a)), roof, 'two')
      rod(x, a, Y(a) - 2.47, x, a, Y(a), 0.043, '8d999e')
    }
  }
  box(0, 0, 17.33, 43.4, 2.32, 0.67, '77abc3')
  box(0, 0, 18, 43.53, 2.5, 0.14, '91cce0')
  for (let x = -21; x <= 21; x += 2)
    for (let i = 0; i < 12; i++) {
      const a = (i - 6) * 2.64,
        b = a + 2.64,
        y = (z) => 13.68 + 3.85 * (1 - (z / 16) ** 2)
      rod(x, a, y(a), x, b, y(b), 0.043, '899fa8', 'paint', 4)
    }
  for (let s of [1, -1]) {
    box(0, 15.76 * s, 13.13, 44.66, 0.52, 1.44, roof)
    for (let i = -21; i <= 21; i += 2) box(i, 16.04 * s, 13.17, 0.05, 0.05, 1.4, '809399')
  }
  box(0, -17.11, 3.57, 18, 4.58, 0.43, pearl)
  fenceBay(0, -19.39, 4.02, 17.9, 1.12, '595854', 72)
  for (let k of [-1, 1]) {
    rod(8 * k, -18.65, 0.23, 8 * k, -18.65, 12.64, 0.265, 'dddcd4')
    for (let i = 0; i < 23; i++) box((9.22 + i * 0.32) * k, -17, 0.19, 0.33, 3.75, (23 - i) * 0.163, pearl)
    for (let j of [-1, 1]) {
      rod(9.06 * k, -17 + j * 1.8, 5, 16.42 * k, -17 + j * 1.8, 1.2, 0.054, '55565a')
      for (let i = 0; i <= 22; i++)
        rod(
          (9.22 + i * 0.32) * k,
          -17 + j * 1.8,
          4 - i * 0.165,
          (9.22 + i * 0.32) * k,
          -17 + j * 1.8,
          4.92 - i * 0.165,
          0.035,
          '66656a',
        )
    }
  }
  box(0, -17.37, 12.64, 19.42, 5.26, 2.22, 'c4c4bf')
  box(0, -17.37, 14.86, 19.61, 5.35, 0.23, '84bbce')
  for (let i = -9; i <= 9; i += 1.5) box(i, -20.04, 12.64, 0.04, 0.036, 2.25, '9a9d98')
  sign('体 育 馆', 0, -20.09, 12.76, 11, 1.91, 'bd8d2f', -1)
  for (let i of [-1, 1]) for (let j = 0; j < 3; j++) box(8 * i, -20.09, 13 + j * 0.62, 1.84, 0.13, 0.13, 'bd8d2f')
  ao(0, 0, 68, 48, 0.11)
}
export function sports() {
  section('Athletics • 400 m')
  part('track', '田径场', '场地')
  local(-169, 137, 0.025, track)
  part('courts', '篮球场', '场地')
  rect(-100, 66, 0.12, 42, 69, 'b58383', 'turf')
  for (let x of [-110, -91]) for (let z of [49.7, 82.4]) court(x, z)
  part('badminton', '小球场', '场地')
  for (let k = 0; k < 3; k++) {
    let x = -114 + k * 11
    rect(x, 108, 0.12, 10, 15, '608b85')
    rect(x, 108, 0.16, 9.97, 0.12, chalk)
    for (let s of [-1, 1]) {
      rect(x + s * 4.38, 108, 0.16, 0.081, 14.1, chalk)
      rect(x, 108 + s * 7.05, 0.16, 8.75, 0.08, chalk)
    }
  }
  // Single flag platform between the pink block and the four courts.
  section('Athletics • Flag platform')
  part('flag', '升旗台', '设施')
  local(-72, 62.8, PI / 2, () => {
    box(0, 0, 0.12, 27, 7, 0.86, 'bd7b65')
    box(0, -2.7, 0.94, 20, 0.76, 4.2, 'ecdac1')
    box(0, -2.21, 4.1, 19.72, 0.24, 0.9, '3a3936')
    sign('诚信做人 笃学励志', 0, -2.04, 4.15, 11.35, 0.75, 'ed6541', 1, false, true)
    box(0, -0.04, 0.98, 27.06, 6.94, 0.1, 'd2b89e')
    box(0, -2.71, 5.14, 20.46, 1.14, 0.18, 'faf2de')
    for (let s of [-1, 1]) {
      box(11.66 * s, -2.6, 1.06, 3.83, 0.86, 2.13, 'd4a498')
      box(11.66 * s, -2.6, 3.18, 4.06, 0.99, 0.18, 'e6d5bf')
      box(9.8 * s, -2.61, 0.98, 0.52, 1.08, 4.21, 'f9edda')
      for (let j = 0; j < 6; j++) box(s * 10.37, 3.76 + j * 0.39, 0.13, 4.55, 0.4, 0.95 - j * 0.156, 'dec5b1')
      for (const x of [7.54, 13]) {
        box(x * s, 2.72, 1.08, 0.79, 0.79, 0.59, 'a97960')
        bush(x * s, 2.72, 1.67, 0.79, '7eac54')
      }
    }
    rod(0, 5, 0.14, 0, 5, 16.6, 0.086, 'd3d4d1')
    box(0, 5, 0.14, 1.21, 1.21, 0.65, 'aaa399')
    flag()
  })
  section('Athletics • 400 m')
  for (const x of [-14.3, -4.35, 3.9, 14.6])
    local(-92, 147, -0.21, () => tree(x, -21.4, 5.5 + rand() * 1.4, 1.86, false, 0.16))
  for (let z = 47; z < 234; z += 9) tree(-219, z, 6 + rand() * 2.3, 2.8, false, 0.08, true)
  for (let x = -209; x < -125; x += 8) tree(x, 228, 7 + rand() * 2.8, 3.34, false, 0.08, true)
  section('Gymnasium')
  part('gym', '体育馆')
  local(-92, 147, -0.21, gym)
}
