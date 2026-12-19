import {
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
  line,
  local,
  lump,
  sign,
  section,
} from './kit.js'
import { ao, tree, bush, palm, hedge, lamp } from './garden.js'
const wall = 'faedd6',
  frame = 'e5e4d7',
  shade = '43494b',
  ivory = 'fbf5e6',
  aqua = ['476276', '526c7a', '43637b', '6a8491', '425869'],
  rail = '3e4140'
const eave = '47494e'
export function windowBay(x, z, y, w, h, dir = 1, n = 3) {
  const glass = pick(aqua)
  box(x, z, y, w, 0.085, h, glass, 'glass')
  const t = z + 0.068 * dir
  for (let i = 0; i <= n; i++) box(x + w * (i / n - 0.5), t, y, 0.046, 0.06, h, frame)
  for (let b of [0, 0.78, 1]) box(x, t, y + b * h, w + 0.08, 0.07, 0.05, frame)
  box(x, t, y - 0.105, w + 0.26, 0.24, 0.105, 'd1c9b7')
}
export function fenceBay(x, z, y, w, h = 1.1, col = rail, n = 12) {
  for (let i = 0; i <= n; i++) box(x + w * (i / n - 0.5), z, y + 0.06, 0.031, 0.037, h - 0.06, col)
  for (const a of [0.12, h - 0.17, h]) box(x, z, y + a, w, 0.055, 0.042, col)
}
export function roof(x, z, y, w, d, h = 2, co = eave) {
  const a = w / 2 + 0.72,
    b = d / 2 + 0.72,
    s = Math.min(a * 0.62, b * 0.83)
  const p = P(x - a, z - b, y),
    q = P(x + a, z - b, y),
    r = P(x + a, z + b, y),
    t = P(x - a, z + b, y)
  const u = P(x - a + s, z, y + h),
    v = P(x + a - s, z, y + h)
  face(q, p, u, v, co, 'tileRoof')
  face(t, r, v, u, co, 'tileRoof')
  face(p, t, u, null, co, 'tileRoof')
  face(r, q, v, null, co, 'tileRoof')
  box(x, z, y + h - 0.06, 2 * (a - s) + 0.31, 0.31, 0.18, '555557')
  box(x, z, y - 0.26, w + 1.45, d + 1.45, 0.27, 'd9d0bd')
  for (let k of [-1, 1]) box(x, z + k * b, y - 0.085, w + 1.46, 0.13, 0.17, '646366')
}
function gallery(x, z, ang, bays, w, floors, d, opt = {}) {
  local(x, z, ang, () => {
    const len = w * bays,
      fc = opt.col || wall,
      h = opt.H || 3.65,
      H = h * floors,
      depth = opt.depth || 2.36
    // Each floor has a recessed classroom wall, an open gallery and a freestanding rail.
    box(0, -depth / 2, 0.1, len, d - depth, H - 0.05, tint(fc, 0.82), 'plaster', 0.77)
    box(0, -d * 0.5, 0.15, len, 0.17, H - 0.1, fc, 'plaster', 0.83)
    box(0, 0, 0.06, len + 0.38, d + 0.34, 0.53, '9d9586')
    for (let i = 0; i <= bays; i++) {
      let u = w * (i - bays * 0.5)
      box(
        u,
        d / 2 - 0.27,
        0.16,
        i === 0 || i === bays ? 0.79 : opt.wide ? 0.91 : 0.6,
        0.63,
        H - 0.06,
        fc,
        'plaster',
      )
    }
    for (let j = 0; j < floors; j++) {
      let y = 0.3 + j * h
      box(0, d / 2 - depth * 0.5, y - 0.27, len + 0.55, depth + 0.33, 0.27, 'ddd6c7')
      box(0, d / 2 - 0.15, y + h - 0.68, len + 0.63, 0.48, 0.64, fc, 'plaster')
      box(0, d / 2 + 0.13, y + h - 0.71, len + 0.72, 0.16, 0.088, 'c4ae97')
      for (let i = 0; i < bays; i++) {
        let u = (i - (bays - 1) / 2) * w,
          v = d / 2 - depth + 0.02
        const door = i % 2 === 0
        let side = i % 4 === 0 ? -1 : 1
        windowBay(u - (door ? 0.64 * side : 0), v, y + 0.99, door ? w - 2.32 : w - 1.05, 1.69, 1, door ? 3 : 4)
        if (door) {
          let a = u + (w / 2 - 0.83) * side
          box(a, v + 0.03, y, 1.03, 0.14, 2.44, '554138')
          box(a, v + 0.11, y + 1.68, 0.78, 0.05, 0.55, '3a5660', 'glass')
          box(a, v + 0.03, y + 2.51, 1.03, 0.12, 0.31, '566675', 'glass')
          box(a - side * 0.86, v + 0.04, y + 1.83, 0.35, 0.1, 0.17, '6f9583')
        }
        if (j) {
          if (opt.solid) box(u, d / 2 - 0.27, y, w - 0.35, 0.38, 1.08, fc, 'plaster')
          else fenceBay(u, d / 2 - 0.29, y, w - 0.38, 1.12, rail, Math.round(w / 0.235))
        }
        if (i % 3 === 1 && j % 2 === 0) {
          box(u + w * 0.43, v + 0.081, y + 1.27, 0.42, 0.098, 0.63, '8c3924')
          box(u + w * 0.43, v + 0.16, y + 1.62, 0.32, 0.082, 0.082, 'e0bea1')
        }
        const rear = -d / 2 - 0.015
        windowBay(u, rear - 0.078, y + 0.94, w - 0.92, 1.78, -1, 5)
        if (opt.pink) box(u, rear - 0.082, y + 0.06, w, 0.05, 0.82, 'd6a498')
        if (i % 3 === 1 && j > 0) {
          box(u + w * 0.37, rear - 0.25, y + 0.24, 0.91, 0.5, 0.59, 'ddd9d0')
          box(u + w * 0.37, rear - 0.52, y + 0.34, 0.67, 0.06, 0.38, 'a09e91')
        }
      }
      for (const side of [-1, 1])
        local(side * (len * 0.5 + 0.035), -0.43, side < 0 ? PI / 2 : -PI / 2, () => {
          if (!opt.blank) for (const r of [-1, 1]) windowBay(r * 2.27, 0, y + 1.35, 2.35, 1.19, 1, 3)
          else for (const r of [-1, 1]) windowBay(r * 0.74 - 1.28, 0, y + 1, 0.68, 1.89, 1, 1)
        })
    }
    box(0, 0, H + 0.06, len + 0.67, d + 0.4, 0.37, fc)
    if (opt.hip !== false) roof(0, 0, H + 0.71, len + 0.16, d, 1.65, opt.roof || '4c5358')
    else {
      box(0, 0, H + 0.43, len, d, 0.15, '9a948b')
      for (const k of [-1, 1]) {
        box(0, k * (d / 2 - 0.16), H + 0.4, len, 0.31, 1, fc)
        box(k * (len / 2 - 0.16), 0, H + 0.4, 0.3, d, 1, fc)
      }
    }
    ao(0, 0, len * 1.5, d * 2.15, 0.096)
  })
}
function bridge(x, z, w, levels = 5) {
  for (let i = 0; i < levels; i++) {
    const y = 0.3 + 3.65 * i
    box(x, z, y - 0.26, w, 2.87, 0.27, 'c4baa9')
    if (i > 0) for (let k of [1, -1]) fenceBay(x, z + 1.36 * k, y, w, 1.1, '514f47', 24)
  }
  for (const k of [1, -1]) box(x + k * (w / 2 - 0.27), z, 0.03, 0.42, 0.42, 3.65 * levels, wall)
  box(x, z, 3.65 * levels + 0.03, w + 1, 3.85, 0.25, '586268')
}
export function south() {
  section('South • Hall 1')
  // The rear is a five-storey gallery. Two different wings face each other.
  gallery(9, 96, PI, 9, 4.9, 5, 11.8, { wide: true })
  gallery(45, 61, PI / 2, 14, 4.9, 5, 12.5, { blank: true, hip: false, pink: true })
  gallery(-24, 59, -PI / 2, 12, 4.76, 4, 11.8, { blank: true, hip: true })
  gallery(-43, 52, PI, 5, 4.86, 5, 15.8, { pink: true, hip: false })
  gallery(-32, 95, PI, 8, 4.86, 5, 11.9, { pink: true, hip: false })
  bridge(35.1, 91, 7.65)
  box(35.27, 93, 0.26, 7.14, 6, 20.55, 'e7ddc9', 'plaster')
  box(35.27, 93, 20.79, 7.4, 6.23, 0.31, 'ada393')
  for (let i = 0; i < 5; i++) windowBay(35.47, 89.92, 1.1 + i * 3.65, 3.49, 2.15, -1, 3)
  bridge(-15.8, 87.5, 5.4, 4)
  box(9, 89.76, 10.98, 17.6, 0.32, 1.74, 'cd8064', 'plaster')
  sign('自主 探究 合作 实践', 9, 89.57, 11.17, 16.58, 1.42, 'f6d082', -1)
  // East staircase and raised tiled parapet
  box(45, 27.6, 0.1, 11.3, 6.7, 21.2, 'e3c9a6', 'plaster')
  sign('诚信做人', 44.3, 24.2, 8.76, 1.72, 10, 'ffdf8e', -1, true)
  sign('笃学励志', 46.67, 24.2, 7.35, 1.72, 10, 'ffdf8e', -1, true)
  for (let i = 0; i < 5; i++) for (let a of [40.8, 42]) windowBay(a, 24.19, i * 3.65 + 1.38, 0.51, 1.87, -1, 1)
  box(-19, 29, 0.18, 12, 5.36, 15.25, 'e9d2b4', 'plaster')
  for (let i = 0; i < 4; i++)
    for (const x of [-21, -20, -19, -18]) windowBay(x, 26.28, 1.3 + i * 3.65, 0.62, 1.75, -1, 1)
  bridge(-14.1, 89, 5.5, 4)
  for (const x of [-16, 36]) {
    for (let j = 0; j < 5; j++) {
      box(x, 88, 0.31 + j * 3.65, 3.1, 2, 0.18, 'c7c2b4')
      box(x, 88, 1.85 + j * 3.65, 0.9, 0.39, 0.6, '768385')
    }
  }
  // The axis from the gate through the garden rock to the gallery.
  rect(9, 55, 0.111, 55.4, 83, 'bcb8ad', 'pave')
  rect(9, 51, 0.131, 20, 78, 'd1cbbf', 'pave')
  for (const x of [-1.4, 19.4]) rect(x, 51, 0.138, 0.22, 76, '807976')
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
  for (let side of [-1, 1]) {
    const x = side === 1 ? 32 : -11.6
    for (let i = 0; i < 3; i++) {
      const z = 48 + 14 * i
      box(x, z, 0.142, 5.55, 5.55, 0.32, 'baa593')
      rect(x, z, 0.48, 5.25, 5.25, '6a904d', 'turf')
      tree(
        i === 2 && side < 0 ? -5.9 : x,
        z,
        i === 2 && side < 0 ? 18.9 : 6.58 + rand() * 2.3,
        i === 2 && side < 0 ? 5.83 : 3.28,
        false,
        0.45,
      )
    }
    for (let j = 0; j < 5; j++)
      local(x - side * 3.5, 40 + j * 3.2, side > 0 ? PI / 2 : -PI / 2, () => {
        for (let k of [-1, 1]) rod(k * 1.24, -0.41, 0.17, k * 1.24, 0.18, 1.91, 0.04, '70767b')
        box(0, 0, 0.69, 3.35, 0.089, 1.39, 'e7e8dc')
        box(0, 0.052, 1.84, 3.28, 0.018, 0.18, 'ad3932')
        for (let l = 0; l < 3; l++) box(l - 1, 0.055, 0.96, 0.83, 0.016, 0.64, ['9cbbb8', 'cfb278', '91a7a0'][l])
      })
  }
}
function redHall() {
  // Curved terracotta screen with paired vertical lights and a recessed portico.
  const center = [9, -168],
    r = 21
  box(9, -164, 0.09, 26, 19, 15.62, 'ae6552', 'plaster')
  for (let i = 0; i < 26; i++) {
    const a = -0.83 + ((i + 0.5) * 1.55) / 26,
      x = center[0] + sin(a) * r,
      z = center[1] + cos(a) * r
    local(x, z, -a, () => {
      const slot = (i % 4 === 0 || i % 4 === 2) && i !== 0
      const raised = i < 13
      box(0, 0, raised ? 7.25 : 0.14, 1.29, 0.69, raised ? 9.3 : 16.41, 'b9604c', 'plaster')
      if (slot)
        for (let j = raised ? 2 : 0; j < 4; j++) {
          box(0, 0.36, j * 3.68 + 1.17, 0.75, 0.08, 2.11, '75372b')
          box(0, 0.414, j * 3.68 + 1.23, 0.55, 0.05, 1.96, '4b6373', 'glass')
          box(0, 0.46, j * 3.68 + 1.69, 0.55, 0.02, 0.062, 'd0c2af')
        }
      box(0, 0, 16.52, 1.32, 0.88, 0.122, 'd09475')
      face(P(-0.65, 0.38, 16.49), P(0.65, 0.38, 16.49), P(0, -r, 16.49), null, '975848', 'roof')
    })
  }
  for (let j = 0; j < 2; j++) {
    box(1, -152.6, 0.1 + j * 3.64, 17, 0.45, 3.62, '9e584a')
    windowBay(0.4, -151.86, 0.66 + j * 3.5, 11.8, 2.76, 1, 10)
    box(1, -149.92, 3.39 + j * 3.6, 19.6, 6.1, 0.35, 'dacdbc')
  }
  for (let x of [-7.8, -2.6, 2.6, 7.8]) box(x, -147.47, 0.15, 0.69, 0.77, 7.15, 'f6f2e6')
  for (let i = 0; i < 5; i++) box(0, -144 + i * 0.48, 0.11, 17.7, 0.49, 0.77 - i * 0.14, 'a99f92')
}
export function north() {
  section('North • Academic court')
  gallery(-8, -179, 0, 12, 4.63, 4, 11.5, { col: 'f8f4e8', solid: true })
  gallery(-36, -163, -PI / 2, 7, 4.5, 4, 10, { col: 'f7f1e6', solid: true })
  gallery(34, -162, 0, 6, 4.53, 4, 11.3, { col: 'f4eee1', solid: true })
  gallery(44, -176, PI / 2, 4, 4.51, 4, 9, { col: 'f6f3e8' })
  redHall()
  section('North • Dining hall')
  local(68, -67, 0, () => {
    // Covered gallery, two-storey glazing and the rounded bay at the east end.
    const ivory = 'fff9ed',
      red = '995040'
    box(-2, -1, 0.1, 54, 31, 8.72, ivory, 'plaster')
    box(-2, -1, 8.8, 54.76, 31.55, 0.4, '707679')
    box(0, 17.2, 0.13, 50, 6.7, 0.56, 'b0afa4')
    for (let j = 0; j < 4; j++) box(0, 20.76 + j * 0.39, 0.122, 48 - j * 0.25, 0.42, 0.57 - 0.14 * j, 'b9b7a6')
    for (let j = 0; j < 2; j++)
      for (let k = 0; k < 10; k++) {
        windowBay(-25 + k * 5, 14.58, 0.77 + j * 4, 4.76, 3.46, 1, 5)
        windowBay(-25 + k * 5, -16.58, 0.98 + j * 4, 3.91, 2.39, -1, 4)
        box(-27.55 + k * 5, 14.79, 0.6, 0.33, 0.49, 8.44, ivory)
      }
    for (let s of [-1, 1])
      local(s * 27 - 2, 0, (-s * PI) / 2, () => {
        for (let k = -2; k <= 2; k++) for (let j = 0; j < 2; j++) windowBay(k * 5.34, 0, 1.3 + j * 4, 3.85, 2.47)
      })
    for (let j = 0; j < 3; j++) {
      box(-2 + j * 1.54, 14.72, 0.65, 1.45, 0.23, 2.74, 'ced1cc')
      box(-2 + j * 1.54, 14.87, 1.07, 1.22, 0.063, 2.11, '375260', 'glass')
    }
    box(-3, 17.87, 4.08, 40, 7.3, 0.51, ivory)
    for (let x = -22; x <= 17; x += 5.5) {
      box(x, 21, 0.6, 0.46, 0.47, 4, ivory)
      box(x, 21, 4.55, 0.12, 0.12, 4.45, '333531')
      box(x, 21, 4.55, 0.41, 0.41, 1.1, ivory)
      if (x < 16) fenceBay(x + 2.75, 21, 4.57, 5.38, 1.07, '444a49', 23)
    }
    box(-4.55, 18.4, 8.97, 38.4, 10.1, 0.23, '454a4e')
    for (let i = 0; i < 22; i++) box(14.4 - i * 1.78, 18.4, 8.75, 0.08, 10.15, 0.26, '3b4245')
    for (let z of [16, 19, 22]) box(-4.5, z, 8.65, 38, 0.11, 0.14, '303739')
    for (const x of [-23, 13.4]) {
      box(x, 21.54, 0.64, 0.63, 0.58, 5.34, red)
      box(x - 1.75, 21.54, 5.46, 4, 0.57, 0.57, red)
    }
    box(21, 16.9, 0.12, 12.26, 3.65, 9.06, ivory, 'plaster')
    box(20.6, 18.88, 0.12, 3.67, 9.5, 9.08, ivory, 'plaster')
    for (let i = 0; i < 18; i++) {
      const a = -0.35 + (i + 0.5) * 0.113
      local(21.3 + 7.7 * sin(a), 16.37 + 7.7 * cos(a), -a, () => {
        box(0, -0.09, 0.08, 0.95, 0.25, 9.09, ivory)
        for (let j = 0; j < 2; j++) windowBay(0, 0.086, 0.61 + j * 4.27, 0.87, 3.52, 1, 1)
        for (let y of [4.04, 8.11]) box(0, 0, y, 0.95, 0.57, 1.18, red)
        face(P(-0.46, 0.17, 9.29), P(0.46, 0.17, 9.29), P(0, -7.9, 9.29), null, '616362', 'roof')
      })
    }
    for (let i = 0; i < 23; i++) {
      const x = 11.41 + i * 0.322,
        H = 0.184 * (i + 1)
      box(x, 24.43, 0.18 + H - 0.22, 0.329, 2.84, 0.26, 'e3dece')
      if (i === 22) box(x, 22.11, 4.14, 3.67, 7.28, 0.38, 'd4ccbb')
      rod(x, 25.8, H + 0.18, x, 25.8, H + 1.22, 0.027, '474948')
    }
    rod(11.33, 25.8, 1.48, 18.76, 25.8, 5.64, 0.049, '4c4f4e')
    for (const x of [17.4, 19.7]) rod(x, 24.72, 0.17, x, 24.72, 4.39, 0.112, 'b2a893')
    fenceBay(19.4, 25.68, 4.52, 2.1, 1.02, '555650', 10)
    box(-24, 18.7, 0.21, 9.6, 8.15, 9.43, ivory, 'plaster')
    for (let j = 0; j < 2; j++)
      for (let u of [-27.3, -23.82, -20.97]) windowBay(u, 22.87, 0.83 + 4.34 * j, 1.09, 4.12, 1, 1)
    for (let u of [-28.5, -25.7, -22.41, -19.35]) box(u, 22.91, 0.3, 0.45, 1.48, 9.42, ivory)
    box(-24, 23.72, 0.1, 10.54, 1.82, 0.53, 'afad9d')
    box(-24, 23.11, 9.5, 10.32, 2.14, 0.44, ivory)
    box(0, 14.9, 0.69, 2, 0.1, 0.14, '847f74')
    tree(-16.3, 23.82, 6.17, 2.34, false, 0.14)
  })
  // Sports canopies, dormitory-style blocks and parallel courtyards
  gallery(-132, -162, 0, 10, 4.96, 5, 16, { col: 'e8d8c1', hip: false })
  for (const [x, z, w, d] of [
    [-34, -39, 29, 42],
    [67, -161, 31, 37],
  ]) {
    box(x, z, 0.1, w, d, 0.17, '6f9186')
    for (let i = -1; i <= 1; i += 2)
      for (let j = -2; j <= 2; j++)
        box(x + i * (w * 0.5 - 0.26), z + j * (d / 4 - 0.27), 0.2, 0.3, 0.31, 8.5, '557184')
    for (let i = 0; i < 16; i++) {
      const u = w * ((i + 0.5) / 16 - 0.5)
      box(x + u, z, 8.55 - 1.1 * ((2 * u) / w) ** 2, w / 16 + 0.08, d + 1, 0.36, i % 3 === 0 ? 'a8b9bf' : 'd5ddd8')
    }
  }
}
