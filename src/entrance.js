import { drop } from './levels.js'
import {
  part,
  P,
  PI,
  cos,
  sin,
  rand,
  pick,
  tint,
  face,
  box,
  rod,
  rect,
  local,
  lump,
  sign,
  section,
} from './kit.js'
import { ao, tree, bush, palm, hedge, lamp } from './garden.js'
import { windowBay, fenceBay } from './academic.js'
const coal = '676b71',
  slate = '54575d',
  ivory = 'dfddd1',
  ochre = 'ae7135'
function post(x, z, w = 1.72, h = 7.4, d = 1.65) {
  const r = (w - 0.4) * 0.5
  for (let i of [-1, 1]) {
    box(x + i * (w - r) * 0.5, z, 0, r, d, h, coal, 'granite', 0.72)
    box(x + i * (w - r) * 0.5, z, h, r + 0.026, d + 0.035, 0.23, 'bfc2bd')
  }
  box(x, z, 0.04, 0.45, d - 0.47, h - 1.39, '2d3338', 'granite')
  for (const k of [-1, 1]) {
    box(x, z + k * d * 0.5, h - 1.6, 0.78, 0.38, 0.83, 'a7a6a1', 'granite')
    for (let j of [-1, 0, 1]) box(x + j * 0.104, z + k * (d * 0.5 - 0.12), 0.18, 0.045, 0.047, h - 1.75, '828385')
  }
}
function wallUnit(x, z, w, idx) {
  box(x, z, 0, w, 0.46, 3.38, '737479', 'granite')
  for (let k of [-1, 1]) {
    box(x + (k * w) / 2, z, 0, 0.68, 0.72, 3.8, slate, 'granite')
    box(x + (k * w) / 2, z, 3.8, 0.71, 0.74, 0.18, 'b5b4a9')
  }
  box(x, z - 0.27, 0.44, w - 0.69, 0.09, 2.5, '874a27')
  box(x, z - 0.332, 0.8, w - 1.05, 0.045, 1.91, idx === 2 ? 'aa281b' : 'e0dacf')
  box(x, z - 0.3, 3, w - 0.35, 0.75, 0.16, '617d8b')
  if (idx === 1) {
    sign('办学理念', x + 0.79, z - 0.37, 2.39, 1.6, 0.28, 'a43122', -1)
    sign('弘 文 昌 理', x, z - 0.37, 1.76, w - 1.58, 0.5, 'b03321', -1)
    sign('笃 学 砺 行', x, z - 0.37, 1.06, w - 1.58, 0.5, 'b03321', -1)
  } else if (idx === 2) {
    sign('诚信做人 笃学励志', x, z - 0.37, 1.65, w - 1.42, 0.55, 'ffdf84', -1)
  } else {
    for (let row = 0; row < 8; row++) {
      const num = row === 7 ? 2 : 5
      for (let j = 0; j < num; j++)
        box(
          x + (j - (num - 1) / 2) * 0.74,
          z - 0.38,
          1.02 + row * 0.191,
          0.661 - 0.045 * cos(1.7 * row + 2.41 * j),
          0.026,
          0.052,
          row === 7 ? 'b1402c' : 'a29286',
        )
    }
  }
}
export function entrance() {
  section('Yongfeng • South gate', drop)
  // Facing south, positive x is on the left of the visitor.
  box(12.5, 14.94, -drop, 55, 8.14, drop + 0.106, 'a79e91', 'pave')
  rect(12.5, 14.94, 0.158, 55, 8.14, 'b1aa9e', 'pave')
  // Short shoulders connect the elevated threshold to the paths beside the wings.
  for (const [a, b] of [
    [-15, -11],
    [29, 40],
  ]) {
    face(P(a, 24, 0.14 - drop), P(b, 24, 0.14 - drop), P(b, 19, 0.16), P(a, 19, 0.16), 'c2baac', 'pave')
  }
  part('gate', '南校门')
  for (const x of [3.9, 16.1, 27.4]) post(x, 11.7, 1.96, 7.34, 1.96)
  box(4.58, 10.688, 2.78, 0.57, 0.079, 0.78, '443950')
  box(3.23, 10.688, 2.92, 0.59, 0.079, 0.41, 'dedfd8')
  for (let i = 0; i < 12; i++) {
    let a = (i * PI) / 6,
      b = a + PI / 6
    face(
      P(4.58, 10.633, 3.27),
      P(4.58 + 0.194 * cos(b), 10.633, 3.27 + 0.194 * sin(b)),
      P(4.58 + 0.194 * cos(a), 10.633, 3.27 + 0.194 * sin(a)),
      null,
      'ecdfab',
    )
  }
  for (let x of [-3, -0.9, 1.2, 3.3]) box(x, 13.58, 3.81, 0.065, 4.46, 0.15, '395781')
  for (let i = 0; i < 39; i++) box(-4.32 + i * 0.22, 13.58, 3.9, 0.041, 4.14, 0.096, '709cc0')
  for (const x of [3.9, 16.1, 27.4]) {
    box(x, 15.12, 5.62, 1.76, 5.49, 1.89, '616268', 'granite')
    post(x, 17.21, 1.94, 7.34, 1.45)
    ao(x, 11.9, 4.1, 4.7, 0.183)
  }
  box(14.39, 11.88, 0.135, 1.55, 1.8, 5.22, '676971', 'granite', 0.8)
  box(14.39, 11.93, 5.3, 1.7, 2, 0.19, '797c82')
  sign('文昌中学', 14.35, 10.95, 0.61, 1.19, 4.51, 'c19a4a', -1, true)
  box(15.71, 10.685, 3.25, 0.91, 0.13, 0.61, '174e9f')
  sign('128', 15.71, 10.612, 3.31, 0.85, 0.44, 'ffffff', -1, false, true)
  box(21.76, 12.44, 0.09, 9.41, 0.92, 2.49, '696865', 'granite')
  for (let k = 0; k < 11; k++)
    for (let j = 0; j < 2; j++) {
      let a = 17.69 + k * 0.81,
        b = 1.42 + j * 0.5
      box(a, 11.92, b, 0.739, 0.1, 0.458, j === 1 && k % 6 === 0 ? 'd5d1c3' : 'dabe78')
      for (let t = 0; t < 3; t++) box(a, 11.86, b + 0.108 + t * 0.083, 0.54 - 0.1 * t, 0.034, 0.023, '977142')
    }
  box(21.8, 11.34, 0.13, 9.34, 1.11, 0.48, '957e65', 'granite')
  hedge(17.5, 11.4, 26.1, 11.4, 0.37, 0.39, '679140', 0.55)
  for (let i = 0; i < 61; i++)
    box(
      17.46 + rand() * 8.7,
      11.06 + rand() * 0.55,
      0.92,
      0.085,
      0.094,
      0.074,
      pick(['b32b31', 'de6549', 'e6a7b1']),
    )
  wallUnit(0.11, 11.7, 5.38, 1)
  wallUnit(-5.61, 11.7, 6.06, 2)
  wallUnit(31.4, 11.7, 5.81, 0)
  wallUnit(37.4, 11.7, 6.18, 0)
  part('guard', '门卫室')
  box(0.04, 16.66, 0, 8.74, 5.05, 3.54, 'dbd6c8', 'plaster')
  for (let k = 0; k < 3; k++) windowBay(-1.82 + 2.14 * k, 14.1, 1, 1.97, 1.67, -1, 2)
  for (let k = 0; k < 3; k++) windowBay(-2.75 + 2.14 * k, 19.23, 1, 1.97, 1.67, 1, 2)
  box(-0.8, 19.31, 2.81, 4.21, 0.14, 0.59, 'a83121')
  box(0.04, 16.3, 3.55, 9.4, 5.85, 0.31, '537795')
  box(0.04, 14.46, 3.87, 9.2, 0.75, 0.15, '7398b1')
  part('booth', '门口岗亭', '设施')
  local(5.68, 15.2, 0, () => {
    rod(0, 0, 0.12, 0, 0, 3.24, 0.061, '6e6862')
    for (let j = 0; j < 10; j++) {
      let a = (2 * PI * j) / 10,
        b = (2 * PI * (j + 1)) / 10
      face(
        P(0, 0, 3.63),
        P(2.03 * cos(b), 2.03 * sin(b), 2.94),
        P(2.03 * cos(a), 2.03 * sin(a), 2.94),
        null,
        j % 2 ? '8a8c8b' : '7a7d7a',
        'two',
      )
      rod(0, 0, 3.52, 2.03 * cos(b), 2.03 * sin(b), 2.93, 0.02, '585849')
    }
    box(0, 0.25, 0.19, 1.44, 0.75, 0.78, '925936')
    box(0, 0.25, 0.97, 1.5, 0.79, 0.086, '68442c')
    for (let k = 0; k < 10; k++) {
      const a = (k * PI) / 5
      local(1.91 * sin(a), 1.91 * cos(a), -a, () => {
        box(0, 0, 2.81, 1.24, 0.07, 0.149, '646765')
        face(P(-0.62, 0, 2.82), P(0, 0, 2.69), P(0.62, 0, 2.82), null, '6b6c6b', 'two')
      })
    }
    for (let k of [-1, 1]) {
      box(k * 0.51, -0.152, 0.19, 0.046, 0.077, 0.79, '543722')
      box(k * 0.51, -0.15, 0.95, 0.04, 0.078, 0.046, '533a27')
    }
  })
  for (let x of [20.5, 22.9, 34.1, 39.6]) tree(x, 18.6, 9.3 + rand() * 2, x < 26 ? 2.79 : 3.5, true, 0.12)
  for (let x of [53, 62, 70, 78]) tree(x, 14, 11, 4.4, false, 0.12)
  tree(-10, 17.9, 11.6, 4.3, false, 0.12)
  part()
  // The crosswalk in front of the south gate
  rect(15, 0, 0.075, 11, 16, '786f63', 'road')
  for (let i = -6; i <= 6; i++) rect(15, i * 1.18, 0.097, 10.96, 0.54, 'd9d5c9', 'road')
  for (let k of [-1, 1]) rect(0, k * 7.15, 0.084, 145, 0.13, 'fff7de')
}
