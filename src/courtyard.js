import {
  part,
  PI,
  P,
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
import { bush, hedge, tree, lamp, palm, ao } from './garden.js'
import {
  laneHalfWidth,
  laneZ,
  drop,
  rise,
  steps,
  tread,
  stairTop,
  stairFoot,
  axis,
  terraceHalfWidth,
  courtFloor,
  courtZ,
} from './levels.js'

function forecourt() {
  section('South • Entrance terrace', drop)
  box(axis, (19 + stairTop) / 2, -drop, 2 * terraceHalfWidth, stairTop - 19, drop + 0.11, 'aa9d87')
  rect(axis, (19 + stairTop) / 2, 0.144, 2 * terraceHalfWidth, stairTop - 19, 'c8c1b6', 'pave')
  for (let s of [-1, 1]) {
    rect(axis + 10.4 * s, 30.3, 0.158, 0.19, 22.6, '8b8173')
    // Stop the west planter short of the ramp to the parking lane.
    const start = s < 0 ? laneZ + laneHalfWidth + 0.52 : 22.29
    box(
      axis + s * (terraceHalfWidth - 0.64),
      (start + stairTop) / 2,
      0.13,
      1.28,
      stairTop - start,
      0.36,
      'aa9b88',
      'granite',
    )
    hedge(axis + 19.32 * s, start + 0.35, axis + 19.32 * s, 40.9, 0.68, 0.57, '9cbe65', 0.51)
    tree(axis + 19 * s, s < 0 ? 29.75 : 26, 8.55, 3.85, false, 0.48)
    tree(axis + 18.9 * s, 36.3, 8.15, 3.18, false, 0.48)
    lamp(axis + 14.97 * s, 38.1, s === 1 ? PI : 0, 0.15)
    const x = axis + 16.85 * s
    for (let i of [-1, 1]) box(x + i * 1.94, 38.98, 0.14, 0.14, 0.17, 2.76, '855134')
    box(x, 39, 1, 4.47, 0.21, 1.9, '8f502e')
    box(x, 38.87, 1.12, 4.22, 0.056, 1.58, 'f2e8d8')
    box(x, 38.83, 2.46, 4.17, 0.045, 0.19, 'ae3922')
    for (let j = 0; j < 4; j++) box(x, 38.82, 1.35 + j * 0.24, 3.51 - j * 0.24, 0.036, 0.064, 'a29583')
    box(x, 39.13, 1.12, 4.22, 0.056, 1.58, 'f2e8d8')
    box(x, 39.17, 2.46, 4.17, 0.045, 0.19, 'ae3922')
    for (let i of [-1, 0, 1]) {
      box(x + i * 1.37, 39.175, 1.24, 1.21, 0.063, 1.08, ['b1bbb3', 'cda875', 'a6bca4'][i + 1])
      for (let j = 0; j < 4; j++)
        box(x + i * 1.37, 39.216, 1.35 + j * 0.12, 1.04 - 0.06 * j, 0.02, 0.036, 'f4e2ce')
    }
  }
  part('stone', '红字景石与花台', '景观')
  // The rock with red lettering and the inscribed wall share one planting bed.
  local(0, -6.6, 0, () => {
    box(9, 44, 0.14, 15.1, 9.85, 0.23, 'b8987b', 'granite')
    box(9, 44, 0.37, 14.45, 9.33, 0.19, 'd5b99b', 'granite')
    rect(9, 44, 0.57, 13.98, 8.8, '57732d', 'turf')
    lump(9, 44, 0.55, 2.09, 1.55, 4.6, '918c81', 13, true)
    for (let i = 0; i < 35; i++) {
      const x = i % 2 ? 3 + rand() * 3.6 : 11 + rand() * 4
      bush(
        x,
        40.6 + rand() * 6.6,
        0.58,
        0.39 + rand() * 0.66,
        i % 7 === 0 ? '842642' : pick(['b5df52', '82ab46', '729844']),
      )
    }
    hedge(2.32, 39.95, 15.56, 39.95, 0.4, 0.44, 'b3de57', 0.52)
    for (let i = 0; i < 1150; i++) {
      let x = 2.32 + rand() * 13.2,
        z = 39.74 + rand() * 0.56,
        h = 0.79 + rand() * 0.33
      face(
        P(x - 0.037, z, 0.58),
        P(x + 0.034, z, 0.58),
        P(x + 0.13 * sin(i * 31), z + 0.13 * cos(i), h),
        null,
        pick(['567c21', '769833', '93aa3e', 'aec449']),
        'two',
      )
    }
    rod(4.27, 40.39, 0.52, 4.27, 40.39, 1.32, 0.035, 'faf0d1')
    for (let i = 0; i < 22; i++) {
      let a = (PI * i) / 11,
        b = (PI * (i + 1)) / 11
      face(
        P(4.27, 40.39, 1.36),
        P(4.27 + 0.287 * cos(b), 40.39, 1.36 + 0.284 * sin(b)),
        P(4.27 + 0.287 * cos(a), 40.39, 1.36 + 0.284 * sin(a)),
        null,
        'fff8e5',
      )
    }
    box(4.27, 40.36, 1.26, 0.45, 0.04, 0.062, 'b23820')
    for (let j = 0; j < 3; j++) box(4.15 + j * 0.12, 40.36, 1.4, 0.064, 0.045, 0.083, '53516b')
    palm(12.96, 42, 0.54, 1.75)
    palm(5.17, 45.2, 0.53, 1.6)
  })
  for (let j = 0; j < 28; j++) {
    const x = 3.43 + 11.3 * rand(),
      z = 40.21 + rand() * 1.15
    bush(x, z, 1.12, 0.44 + rand() * 0.31, '8db14d', 0.52)
  }
  hedge(2.4, 41.79, 15.6, 41.79, 0.74, 0.41, '7b9b44', 0.62)
  box(axis, 42.03, 0.12, 12.47, 4.62, 0.98, 'b6a28c', 'granite')
  rect(axis, 42.09, 1.12, 12.32, 4.5, '547526', 'turf')
  hedge(3.34, 43.86, 14.66, 43.86, 0.53, 0.46, 'aac853', 1.15)
  for (let i = 0; i < 21; i++) bush(3.35 + rand() * 11.3, 41.14 + rand() * 2.17, 1.13, 0.41 + rand() * 0.49)
  bush(10.8, 41.08, 1.09, 1.53, '81965f', 2.33)
  bush(6.58, 40.97, 1.09, 1.11, '71864d', 1.78)
  palm(4.61, 41.32, 1.12, 1.48)
  palm(13.42, 41.77, 1.12, 1.39)
}

function inscription() {
  section('South • Heshan reverse')
  part('heshan', '鹤山故园石刻', '景观')
  // Face the lower court (+z). The base widens slightly towards the paving.
  const front = stairFoot + 1.26,
    wallH = 2.26
  const half = (h) => 6.64 - (0.45 * h) / wallH
  const pt = (dx, h, offset = 0) => P(axis + dx, front - h * 0.145 + offset, courtFloor + h)
  box(axis, 42.48, 0.13, 12.32, 4.95, 2.17, 'bca287', 'granite')
  for (const s of [-1, 1]) {
    face(
      pt(s * half(0), 0),
      pt(s * half(wallH), wallH),
      P(axis + s * half(wallH), 41.26, courtFloor + wallH),
      P(axis + s * half(0), 41.26, courtFloor),
      'c79e83',
      'two',
    )
  }
  for (const [lo, hi, n] of [
    [0, 0.36, 16],
    [0.36, 1.96, 5],
    [1.96, wallH, 16],
  ]) {
    const shift = lo === 0.36 ? 0.61 : 0
    const coord = (k, h) => ((2 * k) / n - 1) * (half(h) - shift)
    for (let k = 0; k < n; k++) {
      const shade = lo === 0.36 ? 'e3cdbc' : 'cfa98f'
      face(
        pt(coord(k, lo), lo),
        pt(coord(k + 1, lo), lo),
        pt(coord(k + 1, hi), hi),
        pt(coord(k, hi), hi),
        tint(shade, 0.95 + 0.04 * cos(k * 4)),
        'granite',
      )
      if (k)
        face(
          pt(coord(k, lo), lo, 0.004),
          pt(coord(k, lo) + 0.013, lo, 0.004),
          pt(coord(k, hi) + 0.013, hi, 0.004),
          pt(coord(k, hi), hi, 0.004),
          'a38e7a',
        )
    }
    if (shift)
      for (const s of [-1, 1])
        face(
          pt(s * half(lo), lo),
          pt(s * (half(lo) - shift), lo),
          pt(s * (half(hi) - shift), hi),
          pt(s * half(hi), hi),
          'c6a287',
          'two',
        )
  }
  face(
    pt(-half(wallH), wallH),
    pt(half(wallH), wallH),
    P(axis + half(wallH), 44.04, courtFloor + wallH),
    P(axis - half(wallH), 44.04, courtFloor + wallH),
    'd7b39a',
    'granite',
  )
  // Follow the inclination of the panel, including in the exported geometry.
  sign(
    '鹤山故园  西蜀文脉',
    axis,
    front - 0.145 * 0.62 + 0.027,
    courtFloor + 0.62,
    10.54,
    1.03,
    'a93622',
    1,
    false,
    false,
    -0.145,
  )
}
function flankingStairs() {
  section('South • Twin stairs')
  part('steps', '中庭双侧台阶', '设施')
  const inner = 6.39,
    outer = 18.85,
    width = outer - inner
  for (const s of [-1, 1]) {
    const x = axis + s * (inner + width / 2)
    for (let i = 0; i < steps - 1; i++) {
      const z = stairTop + (i + 0.5) * tread
      const h = rise * (steps - i - 1)
      box(x, z, courtFloor - 0.03, width, tread, h + 0.03, '958f86', 'granite')
      box(x, z + tread * 0.5 - 0.021, courtFloor + h - 0.041, width, 0.081, 0.048, 'cec3b4')
      box(x, z + tread * 0.5 + 0.005, courtFloor + h - 0.105, width, 0.016, 0.048, '776f64')
    }
    const edge = axis + s * (outer + 0.58)
    for (let i = 0; i < steps; i++) {
      const h = rise * (steps - i) + 0.23
      box(edge, stairTop + (i + 0.5) * tread, courtFloor, 1.15, tread, h, 'b8997a', 'granite')
      box(edge, stairTop + (i + 0.5) * tread, courtFloor + h, 1.17, tread + 0.012, 0.09, 'dbc2a1', 'granite')
    }
    for (let i = 0; i < 4; i++) bush(edge, stairTop + 0.36 + i * 0.66, 1.46 - i * 0.22, 0.56)
    box(x, stairTop - 0.12, courtFloor + drop - 0.05, width, 0.24, 0.058, 'd7ccbb')
    rect(x, stairFoot + 0.42, 0.151, width, 0.11, '948975')
  }
}

export function courtyard() {
  forecourt()
  flankingStairs()
  inscription()
  pool()
}

// One irregular limestone outcrop. Displace the strata continuously around
// the contour so the inner and outer silhouettes work from any view.
function crag(x, z, w, d, h, lean, seed) {
  const n = 40,
    m = 25,
    base = 0.335
  let last
  for (let i = 0; i <= m; i++) {
    const t = i / m,
      row = []
    const seam = 0.055 * sin(t * 27 + seed) + 0.035 * sin(49 * t + 0.8 * seed)
    const profile = (1 - 0.39 * t + 0.13 * cos(t * 8 + seed) + seam) * Math.pow(1 - 0.999 * t, 0.21)
    for (let j = 0; j <= n; j++) {
      const a = (2 * PI * j) / n,
        p = a + seed + 0.14 * sin(t * 6 + seed) + 0.09 * t
      const q =
        1 +
        0.16 * sin(4 * p + t * 4) +
        0.104 * cos(7 * p - 3 * t) +
        0.061 * sin(16 * p - 7 * t) +
        0.04 * sin(24 * a + 12 * t)
      const h0 =
        t + (cos(3 * a + seed) * 0.045 + sin(10 * a + 2 * t) * 0.014) * sin(t * PI) + 0.012 * sin(a * 7 + 2 * t)
      const r = profile * q
      row.push(
        P(
          x + w * (r * cos(a) + lean * t + 0.12 * sin(t * 5 + seed)),
          z + d * (r * sin(a) + 0.16 * cos(seed + t * 5)),
          base + h * h0,
        ),
      )
      if (j && i) {
        const f =
          (0.69 + 0.34 * t + 0.12 * cos(seed) + seam * 0.95 + 0.1 * cos(8 * p)) *
          (1 + 0.091 * cos(j * 17 + i * 33))
        const moss = sin(7 * p + t * 3 + seed) + cos(13 * t - 2 * a) > 0.95 && t < 0.66
        const col = tint(moss ? '737b4c' : t < 0.1 ? '625f51' : cos(seed) > 0 ? '999382' : '897f6f', f)
        face(last[j], last[j - 1], row[j - 1], null, col, 'stone')
        face(last[j], row[j - 1], row[j], null, tint(col, 0.97), 'stone')
      }
    }
    last = row
  }
  for (let i = 1; i <= n; i++)
    face(last[i], last[i - 1], P(x + lean * w, z, base + h + 0.018), null, 'a09685', 'stone')
}
function pool() {
  section('South • Courtyard pool')
  part('pool', '中庭水池与假山', '景观')
  local(axis, courtZ, 0, () => {
    // Chamfered stone surround. Only the position relative to the stairs
    // and the presence of a rockery are known. The outline is estimated.
    const verts = (o) => [
      [-6.65 - o * 0.41, -5.35 - o],
      [6.65 + o * 0.41, -5.35 - o],
      [8.2 + o, -3.8 - o * 0.41],
      [8.2 + o, 3.8 + o * 0.41],
      [6.65 + o * 0.41, 5.35 + o],
      [-6.65 - o * 0.41, 5.35 + o],
      [-8.2 - o, 3.8 + o * 0.41],
      [-8.2 - o, -3.8 - o * 0.41],
    ]
    function rim(o, bottom, thickness, width, col) {
      const points = verts(o)
      for (let i = 0; i < 8; i++) {
        const [ax, az] = points[i],
          [bx, bz] = points[(i + 1) % 8],
          l = Math.hypot(bx - ax, bz - az),
          n = Math.ceil(l / 1.29)
        local((ax + bx) / 2, (az + bz) / 2, Math.atan2(bz - az, bx - ax), () => {
          for (let j = 0; j < n; j++)
            box(
              ((j + 0.5) / n - 0.5) * l,
              0,
              bottom,
              l / n - 0.009 + (j === 0 || j === n - 1 ? width * 0.36 : 0),
              width,
              thickness,
              tint(col, 0.95 + 0.07 * sin(i * 11 + j * 23)),
              'granite',
            )
        })
      }
    }
    rim(0.22, 0.128, 0.124, 0.66, 'b6ab94')
    rim(0.18, 0.226, 0.32, 0.442, '8d8074')
    rim(0.18, 0.53, 0.11, 0.58, 'd6c3a9')
    const water = verts(0.09)
    for (let i = 0; i < 8; i++) {
      const a = water[i],
        b = water[(i + 1) % 8]
      face(P(...b, 0.451), P(...a, 0.451), P(0, 0, 0.451), null, '428489', 'water')
    }
    for (const p of [
      [-0.72, 0.28, 1.25, 1.36, 4.55, 0.49, 4.2],
      [-2.31, 0.16, 0.93, 1.06, 3.23, 0.15, 6.14],
      [1.1, 0.35, 0.89, 1.1, 3.49, 0.38, 2.4],
      [2.57, 0.21, 1.03, 0.89, 2.01, -0.12, 5.3],
      [-1.11, -1.2, 0.87, 0.65, 2.4, -0.6, 1.38],
      [0.17, -1.18, 0.76, 0.75, 1.34, 0.21, 4.91],
      [1.47, -0.92, 0.71, 0.75, 2.04, 0.22, 1.66],
      [-3.43, 0.39, 0.86, 0.92, 1.05, 0.46, 1.8],
      [2.82, -0.67, 0.96, 0.63, 1.18, -0.21, 2.5],
      [-1.81, 1.17, 0.86, 0.76, 1.17, 0.3, 2.11],
      [0.43, 1.47, 0.97, 0.86, 1.62, -0.32, 1.09],
      [1.64, 1.11, 0.86, 0.65, 0.99, -0.15, 3.05],
    ])
      crag(...p)
    for (let i = 0; i < 34; i++) {
      const a = (i * PI) / 17,
        x = 3.64 * cos(a),
        z = 1.97 * sin(a)
      lump(
        x,
        z,
        0.38,
        0.32 + rand() * 0.54,
        0.33 + rand() * 0.49,
        0.25 + rand() * 0.67,
        pick(['847d69', '948977', '787362']),
        8,
        true,
      )
      if (i % 3 === 0) bush(x * 0.82, z * 0.85, 0.63, 0.39 + rand() * 0.32, '8ca646', 0.58)
    }
    for (const [x, z, y] of [
      [-1.9, -0.34, 2.36],
      [-0.48, -0.84, 2.6],
      [1.59, 0.08, 2.53],
      [1.9, 1.24, 1.22],
      [-0.86, 1.24, 1.48],
    ]) {
      bush(x, z, y, 0.44, '82984a', 0.46)
      palm(x + 0.03, z - 0.05, y, 0.46)
    }
    ao(0, 0, 11, 6, 0.456)
  })
}
