import { P, PI, box, face, local, rod, rect, sign, tint, rand } from './kit.js'
import { ao } from './garden.js'

// Local +Z faces the outdoor courts. Use the existing site footprint, with
// seven bays along the long wall. All heights, including the roof, are estimates.
const end = 21.75,
  front = 15,
  eave = 15.52,
  ridge = 19.38
const cream = 'f5ead8',
  white = 'faf2e3',
  sill = 'c7b79f',
  frame = 'bbc2bc'
const metal = 'c6cbd0',
  joint = '73797c',
  iron = '434644',
  green = '225342'
const ground = 0.12,
  floor = 4.08,
  terrace = 20.2
const pitch = (z) => eave + (ridge - eave) * Math.min(1, (17 - Math.abs(z)) / 8.8)

// A strip between two stations in the roof cross-section. Each pair of
// vertices on its top edge follows the pitch, including the flat shoulders.
function strip(x1, x2, z1, z2, y1, y2, h, color) {
  const a = P(x1, z1, y1),
    b = P(x2, z1, y1),
    c = P(x2, z2, y2),
    d = P(x1, z2, y2)
  const A = P(x1, z1, y1 + h),
    B = P(x2, z1, y1 + h),
    C = P(x2, z2, y2 + h),
    D = P(x1, z2, y2 + h)
  face(d, c, C, D, color, 'roof')
  face(b, a, A, B, color, 'roof')
  face(c, b, B, C, color, 'roof')
  face(a, d, D, A, color, 'roof')
  face(A, D, C, B, color, 'roof')
  face(a, b, c, d, tint(color, 0.74), 'roof')
}

function roof() {
  // Close the gable above the long rectangular wall. The folded sheet
  // has a blue pitched face, a daylight strip, and a raised centre cap.
  for (const s of [-1, 1]) {
    const half = (a, b, fn) => (s > 0 ? fn(a, b) : fn(-b, -a))
    for (const [a, b] of [
      [0, 8.2],
      [8.2, front],
    ])
      half(a, b, (u, v) => {
        for (const x of [-end, end]) {
          const side = (z, y) => P(x, z, y)
          const points = [side(v, 13.06), side(u, 13.06), side(u, pitch(u) - 0.22), side(v, pitch(v) - 0.22)]
          if (x < 0) points.reverse()
          face(...points, cream, 'plaster')
        }
      })
    for (const [a, b, c] of [
      [0, 2.1, '4a94ce'],
      [2.1, 8.2, '4c9be1'],
      [8.2, 11.7, '519de4'],
      [11.7, 13.45, '579fdc'],
      [13.45, 17, '4c97da'],
    ]) {
      half(a, b, (u, v) => strip(-22.15, 22.15, u, v, pitch(u) - 0.26, pitch(v) - 0.26, 0.22, c))
    }
    half(11.7, 13.45, (u, v) => strip(-12.8, 12.8, u, v, pitch(u) - 0.045, pitch(v) - 0.045, 0.062, 'bbd1d7'))
    for (let k = -24; k <= 24; k++) {
      const x = k * 0.89
      for (const [a, b] of [
        [1.98, 8.2],
        [8.2, 17],
      ])
        rod(x, a * s, pitch(a) - 0.036, x, b * s, pitch(b) - 0.036, 0.028, '3b81b5', 'paint', 4)
    }
    // Wide tiled end caps fold over each pitch with a step back at the ridge.
    local(s * end, 0, (-s * PI) / 2, () => {
      for (const [lo, hi, count] of [
        [-17, -8.2, 8],
        [-8.2, -1.62, 6],
        [-1.62, 1.62, 3],
        [1.62, 8.2, 6],
        [8.2, 17, 8],
      ]) {
        const recessed = Math.abs(lo) < 2 && Math.abs(hi) < 2
        const z = recessed ? 0.42 : 1.04
        const top = (x) => pitch(x) + (recessed ? -0.53 : 0.44)
        const band = (a, b, d, l, h, c) => {
          const A = (x, e) => P(x, d, top(x) + e)
          face(A(a, l), A(b, l), A(b, h), A(a, h), c, 'roof')
        }
        const height = recessed ? 3.04 : 3.91
        band(lo, hi, z, -height, 0, joint)
        for (let j = 0; j < count; j++) {
          const a = lo + ((hi - lo) * j) / count,
            b = lo + ((hi - lo) * (j + 1)) / count
          for (let i = 0; i < 3; i++) {
            band(
              a + 0.019,
              b - 0.019,
              z + 0.028,
              (i / 3 - 1) * height + 0.042,
              ((i + 1) / 3 - 1) * height - 0.033,
              tint(metal, 0.925 + 0.034 * ((i + j) % 4)),
            )
          }
        }
        for (const y of [0, -height]) {
          const p = (x, v) => P(x, v, top(x) + y)
          face(p(lo, -0.1), p(lo, z), p(hi, z), p(hi, -0.1), y === 0 ? 'e2e5e5' : '989897', 'roof')
        }
        for (const x of [lo, hi]) {
          if (Math.abs(x) === 8.2) continue
          const y = top(x)
          face(P(x, -0.1, y - height), P(x, z, y - height), P(x, z, y), P(x, -0.1, y), metal, 'roof')
        }
        if (Math.abs(lo) > 8 || Math.abs(hi) > 8) {
          const y = (x) => top(x)
          face(
            P(lo, -0.1, y(lo) - height),
            P(hi, -0.1, y(hi) - height),
            P(hi, -0.1, y(hi)),
            P(lo, -0.1, y(lo)),
            metal,
            'roof',
          )
        }
      }
    })
    local(0, 0, s > 0 ? 0 : PI, () => {
      box(0, 15.98, 12.38, 44.35, 2.06, 3.14, '92999d')
      panels(0, 17.02, 12.42, 44.5, 3.1, 36, 4)
      box(0, 17.05, 15.5, 44.54, 0.18, 0.09, 'dae0e3')
      box(0, 16, 12.36, 44.3, 2.07, 0.09, 'a3a3a0')
    })
  }
  box(0, 0, ridge - 0.08, 43.72, 3.37, 0.28, '377db4')
  box(0, 0, ridge + 0.18, 43.87, 3.68, 0.11, '6cb7e6')
}

function panels(x, z, y, w, h, n, rows) {
  box(x, z, y, w, 0.055, h, joint)
  const a = w / n,
    b = h / rows
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < n; i++) {
      const X = x - w / 2 + i * a,
        Y = y + b * j
      const pt = (u, v) => P(X + u, z + 0.042, Y + v)
      face(
        pt(0.019, 0.039),
        pt(a - 0.019, 0.039),
        pt(a - 0.019, b - 0.031),
        pt(0.019, b - 0.031),
        tint(metal, 0.94 + 0.026 * ((i + j) % 4)),
        'paint',
        null,
        0.93,
      )
    }
}

// The lower lights are green glazing. A separate shaded band above them
// sits behind the steel brackets that carry the overhanging roof.
function windows(x, z, y, w, h, n, color, upper = false) {
  box(x, z + 0.025, y, w, 0.095, h, upper ? '242624' : '303b38')
  const dx = w / n
  for (let k = 0; k < n; k++) {
    const u = x - w / 2 + k * dx
    const pane = tint(color, 0.82 + 0.085 * ((k * 7 + 2) % 5))
    const p = (a, b) => P(a, z + 0.08, b)
    face(p(u, y), p(u + dx, y), p(u + dx, y + h), p(u, y + h), pane, upper ? 'paint' : 'glass', null, 0.76)
    if (k) box(u, z + 0.107, y, 0.046, 0.06, h, upper ? '766e62' : frame)
  }
  for (const side of [-1, 1]) box(x + (side * w) / 2, z + 0.096, y, 0.078, 0.106, h, sill)
  box(x, z + 0.105, y - 0.09, w + 0.12, 0.2, 0.108, sill)
  box(x, z + 0.104, y + h - 0.02, w + 0.12, 0.2, 0.097, 'b9ac9a')
}

function shutter(x, z, y, w, h, slat = 'caba98') {
  box(x, z + 0.047, y, w, 0.13, h, '817765')
  box(x, z + 0.12, y, w - 0.18, 0.05, h - 0.12, slat)
  for (let i = 1; i < h / 0.145 - 1; i++) box(x, z + 0.15, y + 0.145 * i, w - 0.17, 0.019, 0.021, 'a1937a')
  box(x, z + 0.155, y + 0.075, w - 0.14, 0.04, 0.057, '8c8371')
}

function longWall(isFront) {
  for (let k = -3; k <= 3; k++) {
    const x = 6 * k
    windows(x, front, 8.18, 5.41, 1.84, 8, tint('325945', 0.85 + rand() * 0.35))
    windows(x, front, 10.62, 5.43, 1.98, 4, tint('262725', 0.75 + rand() * 0.36), true)
    if (k !== 3) {
      const a = x + 3
      for (const y of [10.45, 12.46]) {
        box(a, 15.155, y - 0.55, 0.31, 0.32, 0.71, 'b67757')
        rod(a, 15.23, y - 0.54, a, 15.76, y + 0.05, 0.095, 'bc7a4c', 'paint', 5)
      }
    }
    if (Math.abs(k) < 3) {
      const variation = 0.86 + rand() * 0.22
      if (isFront) shutter(x * 0.992, front, ground, k === 0 ? 3 : 2.36, 2.86, tint('aa9c84', variation))
      else windows(x, front, 1.1, 2.4, 1.7, 3, tint('304c45', variation))
      if (k === 0 || Math.abs(k) === 1) shutter(x, front, floor, k === 0 ? 1.42 : 4.05, 2.27)
      if (!isFront && Math.abs(k) === 2) windows(x, front, 4.92, 2.8, 1.32, 4, '355549')
    } else {
      const s = Math.sign(k)
      windows(s * 20.15, front, 6.91, 1.36, 1.16, 2, '335b45')
      windows(s * 20.15, front, 1.42, 1.48, 4.16, 2, '315644')
      box(s * 20.15, 15.14, 3.59, 1.46, 0.087, 0.079, frame)
    }
  }
}

function diamond(x, y, w, h) {
  // Four dark green triangular panes around a rectangular cross-light.
  const p = (u, v) => P(x + u, 0.158, y + v)
  const corners = [
    [-w, 0],
    [0, -h],
    [w, 0],
    [0, h],
  ]
  for (let i = 0; i < 4; i++) {
    const [u, v] = corners[i],
      [a, b] = corners[(i + 1) % 4]
    face(
      p(u, v),
      p((a + u) / 2, (b + v) / 2),
      p((u - a) / 2, (v - b) / 2),
      null,
      tint(green, i === 3 ? 1.18 : 0.86),
      'two',
    )
    rod(x + u, 0.176, y + v, x + a, 0.176, y + b, 0.049, '686e62')
  }
  box(x, 0.15, y - h * 0.5, w, 0.065, h, 'cfdae0')
  for (const k of [-0.5, 0, 0.5]) {
    box(x + w * k, 0.199, y - h * 0.5, 0.061, 0.052, h, '666d68')
    box(x, 0.196, y + h * k, w, 0.055, 0.053, '656c64')
  }
}

function endWall() {
  for (const s of [-1, 1]) {
    windows(s * 8.77, 0, 8.21, 11.8, 2.42, 15, '504d44', true)
    windows(s * 13.63, 0, 3.9, 1.25, 4.26, 2, '285042')
    windows(s * 13.63, 0, 1.43, 1.25, 1.84, 2, '325348')
    for (const y of [5.38, 6.84]) box(s * 13.63, 0.12, y, 1.25, 0.06, 0.054, frame)
    windows(s * 4.6, 0, 1.53, 0.81, 6.58, 1, '2d5643')
    for (const y of [3.36, 5.87]) box(s * 4.6, 0.13, y - 0.23, 1, 0.085, 0.46, cream, 'plaster')
    diamond(s * 9.05, 5.67, 1.46, 1.68)
    windows(s * 8.28, 0, 1.69, 2.36, 0.61, 3, '474f48', true)
    shutter(s * 1.97, 0.015, 0.22, 2.61, 3.05)
    box(s * 3.27, 0.49, 0.14, 0.48, 1.14, 3.41, cream, 'plaster')
    box(s * 2.64, 0.097, 8.1, 0.23, 0.24, 7.78, 'e3d5bc')
  }
  windows(0, 0, 7.39, 8.44, 0.76, 10, '27503e')
  box(0, 0.92, 3.52, 9.23, 2.26, 0.32, cream, 'plaster')
  box(0, 2.026, 3.81, 9.29, 0.126, 0.11, sill)
  box(0, 0.95, ground, 7.43, 2.17, 0.1, 'd5cbb9')
  diamond(0, 13.02, 2.47, 2.48)
}

// Two flights, a landing and an open underside. The cheek and handrail
// follow the pitch independently, so the stair still reads from the track.
function stairs(side) {
  const depth = 3.04,
    center = terrace - depth / 2,
    run = 0.302,
    rise = (floor - ground) / 24
  let x = 10.14,
    y = floor
  for (const count of [12, 0, 12]) {
    const span = count ? count * run : 1.48
    const u = x + span,
      v = y - count * rise
    const at = (a, z, b) => P(side * a, z, Math.max(ground, b))
    function beam(z, w, bottom, top, col) {
      const edge = (z, offset) => [at(x, z, y + offset), at(u, z, v + offset)]
      const [a, b] = edge(z - w / 2, bottom),
        [c, d] = edge(z + w / 2, bottom)
      const [e, f] = edge(z - w / 2, top),
        [g, h] = edge(z + w / 2, top)
      for (const pts of [
        [a, b, f, e],
        [d, c, g, h],
        [e, f, h, g],
        [c, d, b, a],
        [a, e, g, c],
        [b, d, h, f],
      ])
        face(...pts, col, 'two')
    }
    beam(center, depth, -0.35, 0.016, 'd6cabb')
    for (let i = 0; i < count; i++) {
      const t = side * (x + run * (i + 0.5))
      const foot = Math.max(ground, y - rise * (i + 1) - 0.05)
      box(t, center, foot, run + 0.006, depth, y - rise * i - foot, 'dad1c2')
      box(t, center, y - rise * i - 0.033, run + 0.02, depth, 0.04, 'beb3a5')
    }
    if (!count) {
      box((side * (x + u)) / 2, center, y - 0.1, span, depth, 0.1, 'c6b9a4')
      box((side * (x + u)) / 2, center, ground, 0.47, depth - 0.3, y - ground - 0.32, 'e3d5c0')
    }
    for (const z of [terrace - 0.035, terrace - depth + 0.035]) {
      beam(z, 0.185, -0.36, 0.24, cream)
      for (const h of [0.38, 0.85, 1.03]) beam(z, 0.069, h, h + 0.06, iron)
      const n = count || 5
      for (let j = 0; j < n; j++) {
        const t = j / n
        box(side * (x + span * t), z, y + (v - y) * t + 0.23, j % 4 === 0 ? 0.07 : 0.032, 0.051, 0.83, iron)
      }
    }
    x = u
    y = v
  }
  for (const z of [terrace - 0.035, terrace - depth + 0.035]) {
    box(side * x, z, ground, 0.24, 0.25, 1.16, white)
    box(side * x, z, 1.27, 0.29, 0.29, 0.09, sill)
  }
}

function veranda() {
  box(0, (front + terrace) / 2, 3.34, 20.28, terrace - front, 0.73, cream, 'plaster')
  box(0, 17.63, 4.055, 20.29, 5.18, 0.025, 'c6b4a3', 'pave')
  box(0, 20.22, 4.025, 20.3, 0.13, 0.071, white)
  for (const x of [-9.4, -3.15, 3.15, 9.4]) {
    box(x, 19.45, ground, 0.56, 0.56, 3.28, '8e4031', 'paint', 0.65)
    box(x, 19.45, ground, 0.7, 0.7, 0.31, '724133')
    box(x, 19.45, 3.23, 0.75, 0.76, 0.15, 'a3715a')
  }
  // Shade inside the covered arcade, with exposed support beams.
  box(0, 15.016, ground, 31, 0.055, 3.32, 'b4a892', 'plaster', 0.65)
  for (const x of [-9.4, -3.15, 3.15, 9.4]) {
    box(x, 17.39, 3.15, 0.45, 4.86, 0.25, 'ae9e8c')
    ao(x, 19.45, 2.2, 2, 0.167)
  }
  // Inset decorative rail panels across the second-floor terrace.
  for (let i = 0; i <= 10; i++) {
    const x = (i - 5) * 2.028
    box(x, 20.13, floor, 0.19, 0.19, 1.07, white)
    if (i === 10) continue
    for (const y of [0.12, 0.82, 0.97]) box(x + 1.014, 20.13, floor + y, 1.89, 0.057, 0.049, iron)
    for (let j = 1; j < 11; j++) box(x + 0.184 * j, 20.13, floor + 0.12, 0.026, 0.04, 0.715, iron)
    for (const u of [0.54, 1.49]) {
      const pt = (k) => [x + u + Math.cos((k * PI) / 2) * 0.22, 20.14, 4.55 + Math.sin((k * PI) / 2) * 0.245]
      for (let k = 0; k < 4; k++) rod(...pt(k), ...pt(k + 1), 0.021, iron, 'paint', 4)
    }
  }
  for (const s of [-1, 1]) {
    stairs(s)
    for (let j = 0; j <= 7; j++) box(s * 10.1, 15 + j * 0.303, 4.08, 0.041, 0.04, 1.01, iron)
    box(s * 10.1, 16.065, 5.08, 0.063, 2.18, 0.058, iron)
    for (const x of [13.8, 19.9]) box(s * x, 15.62, ground, 0.54, 0.65, 3.36, 'e4d7c4', 'plaster')
    box(s * 15.95, 15.9, 3.43, 11.6, 1.86, 0.68, cream, 'plaster')
    for (let j = 0; j <= 6; j++) box(s * (10.17 + j * 1.91), 16.74, 4.09, 0.19, 0.19, 0.99, white)
    for (const y of [0.12, 0.82, 0.97]) box(s * 15.95, 16.74, 4.1 + y, 11.6, 0.058, 0.05, iron)
    for (let j = 1; j < 56; j++) box(s * (10.18 + j * 0.204), 16.74, 4.22, 0.03, 0.043, 0.72, iron)
  }
}

// The curved soffits turn from the two silver columns up around the sides
// of the projecting name panel. Their section is a tiled quarter circle.
function returnPanel(x) {
  const bottom = 9.67,
    r = 3.73,
    z = 17.95
  const point = (a, offset, u) => P(x + u, z + (r + offset) * Math.sin(a), bottom + r - (r + offset) * Math.cos(a))
  for (let i = 0; i < 13; i++) {
    const a = (i * PI) / 26,
      b = ((i + 1) * PI) / 26
    face(
      point(a, 0, -0.65),
      point(a, 0, 0.65),
      point(b, 0, 0.65),
      point(b, 0, -0.65),
      i % 2 ? 'b8bdbe' : 'bec3c3',
      'roof',
    )
    if (i % 2 === 0)
      face(
        point(a, 0.008, -0.65),
        point(a, 0.008, 0.65),
        point(a + 0.012, 0.008, 0.65),
        point(a + 0.012, 0.008, -0.65),
        joint,
        'roof',
      )
  }
  box(x, 16.47, bottom, 1.28, 3.04, 0.32, 'b7bab9')
  box(x, 21.53, 13.39, 1.28, 0.34, 2.79, metal)
  for (const y of [13.47, 14.42]) box(x, 21.714, y, 1.28, 0.023, 0.055, joint)
  for (const s of [-1, 1]) {
    const u = x + s * 0.65
    for (let i = 0; i < 13; i++) {
      const a = (i * PI) / 26,
        b = ((i + 1) * PI) / 26
      const p = (t) => point(t, 0, s * 0.65),
        top = (t) => P(u, z + r * Math.sin(t), 16.18)
      face(p(a), p(b), top(b), top(a), 'a7adb1', 'roof')
    }
    face(P(u, 15, bottom), P(u, z, bottom), P(u, z, 16.18), P(u, 15, 16.18), '9da1a1', 'roof')
  }
}

// Gold sports reliefs flank the three brush-written characters.
function emblems() {
  const gold = 'c49436',
    center = 13.14
  function stroke(points, width = 0.078) {
    for (let i = 1; i < points.length; i++) {
      const [a, b] = points[i - 1],
        [c, d] = points[i]
      rod(a, 0.09, center + b, c, 0.09, center + d, width, gold, 'paint', 7)
    }
  }
  function head(x, y) {
    for (let j = 0; j < 16; j++) {
      const pt = (a) => P(x + 0.145 * Math.cos(a), 0.125, center + y + 0.145 * Math.sin(a))
      face(P(x, 0.125, center + y), pt((PI * j) / 8), pt((PI * (j + 1)) / 8), null, gold, 'two')
    }
  }
  local(-8.28, 21.805, 0, () => {
    head(0.035, 0.696)
    stroke(
      [
        [0.68, 0.96],
        [0.14, 0.3],
        [-0.21, -0.11],
        [-0.51, -0.85],
      ],
      0.098,
    )
    stroke([
      [-0.03, 0.16],
      [-0.59, 0.52],
      [-0.49, 0.91],
    ])
    stroke([
      [-0.2, -0.15],
      [0.42, -0.22],
      [0.22, -0.57],
    ])
    stroke(
      [
        [0.14, 0.29],
        [0.54, 0.13],
        [0.75, 0.45],
      ],
      0.065,
    )
  })
  local(8.28, 21.805, 0, () => {
    head(0.43, 0.75)
    stroke(
      [
        [0.59, 0.02],
        [0.32, 0.45],
        [-0.35, 0.42],
        [-0.73, 0.68],
      ],
      0.093,
    )
    stroke([
      [0.34, 0.23],
      [-0.3, 0.07],
      [-0.76, 0.22],
    ])
    stroke([
      [0.41, 0.39],
      [0.25, -0.18],
    ])
    box(0, 0.09, center - 0.57, 1.5, 0.15, 0.29, gold)
    for (const x of [-0.43, 0.43]) box(x, 0.09, center - 0.78, 0.16, 0.13, 0.24, gold)
  })
  for (const [x, y, color] of [
    [-0.73, 15.53, '2a5870'],
    [0, 15.53, '383831'],
    [0.73, 15.53, 'a44137'],
    [-0.365, 15.21, 'cda342'],
    [0.365, 15.21, '336348'],
  ]) {
    const pt = (i) => [x + 0.329 * Math.cos((i * PI) / 16), 21.8, y + 0.329 * Math.sin((i * PI) / 16)]
    for (let j = 0; j < 32; j++) rod(...pt(j), ...pt(j + 1), 0.051, color, 'paint', 6)
  }
}

function canopy() {
  for (const s of [-1, 1]) {
    const x = s * 10.36
    returnPanel(x)
    box(x, 18.3, 9.72, 1.29, 1.1, 0.34, 'acb2b5')
    box(x, 18.3, 3.71, 0.97, 1.3, 0.37, cream)
    rod(x, 18.3, floor, x, 18.3, 9.78, 0.335, 'bcc5cb', 'paint', 18)
    for (let j = 0; j < 5; j++) rod(x, 18.3, 4.25 + j * 1.33, x, 18.3, 4.3 + j * 1.33, 0.35, '818789', 'paint', 18)
    box(x, 18.3, 9.48, 0.92, 0.9, 0.23, metal)
  }
  box(0, 18.32, 14.32, 22.08, 6.68, 1.84, 'b3b8bc')
  box(0, 18.32, 16.17, 22.16, 6.79, 0.086, '599acf')
  panels(0, 21.685, 14.48, 22.04, 1.68, 18, 1)
  box(0, 21.745, 14.41, 20.4, 0.14, 0.103, '575961')
  box(0, 21.43, 11.91, 19.78, 0.61, 2.5, '939498')
  for (let i = 0; i < 16; i++) box((i - 7.5) * 1.23, 21.75, 11.94, 1.213, 0.07, 2.43, 'e5e2d8')
  for (const s of [-1, 1]) {
    box(s * 9.94, 21.45, 11.89, 0.21, 0.79, 2.58, 'c1c1bb')
    box(s * 9.49, 18.04, 11.87, 0.32, 6.48, 0.28, '8e918f')
    for (let k = 0; k < 6; k++) box(s * 11.035, 15.53 + k * 1.07, 14.34, 0.066, 0.037, 1.82, joint)
  }
  sign('体 育 馆', 0, 21.869, 11.87, 12.38, 2.73, 'c49028', 1)
  emblems()
}
export function gym() {
  rect(0, 1.9, ground, 45.64, 36.85, 'cbbfb0', 'pave')
  rect(0, 17.6, ground + 0.008, 21.4, 5.04, '8d8479', 'pave')
  box(0, 0, ground, 2 * end, 2 * front, 12.94, cream, 'plaster', 0.88)
  box(0, 0, ground, 2 * end + 0.073, 2 * front + 0.073, 0.31, 'b6a68f')
  for (const s of [-1, 1]) {
    local(0, 0, s === 1 ? 0 : PI, () => longWall(s === 1))
    local(s * end, 0, (-s * PI) / 2, endWall)
  }
  roof()
  veranda()
  canopy()
  ao(0, 0, 68, 48, 0.152)
}
