import { part, P, PI, cos, sin, rand, face, box, rod, rect, ring, sign, local, section } from './kit.js'
import { gym } from './gym.js'
import { tree, bush } from './garden.js'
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
  for (const x of [-10.63, 3.3, 9.75, 23.1])
    local(-92, 147, -0.21, () => tree(x, -22.25, 4.04 + rand() * 1.54, 1.31, false, 0.16))
  for (let z = 47; z < 234; z += 9) tree(-219, z, 6 + rand() * 2.3, 2.8, false, 0.08, true)
  for (let x = -209; x < -125; x += 8) tree(x, 228, 7 + rand() * 2.8, 3.34, false, 0.08, true)
  section('Gymnasium')
  part('gym', '体育馆')
  local(-92, 147, PI - 0.21, gym)
}
