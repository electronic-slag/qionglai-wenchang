import { part, PI, P, sin, cos, local, face, box, rod, rect, section, tint } from './kit.js'
import { ao } from './garden.js'

const cream = 'f6ead4',
  white = 'fff7e4',
  pink = 'efb5ae',
  shadow = '4e5656',
  h = 3.65
const panes = ['33474e', '62777e', '405a64', '364c51', '809195', '486368', '324856']

// Glazing on the two long facades, in a local frame facing +z.
function ribbon(x, z, y, w, height, n, offset) {
  const start = x - w / 2,
    step = w / n
  box(x, z, y, w, 0.12, height, shadow)
  for (let i = 0; i < n; i++) {
    const k = (i + offset) % panes.length
    box(start + (i + 0.5) * step, z + 0.066, y + 0.02, step - 0.025, 0.03, height - 0.04, panes[k], 'glass')
    box(start + i * step, z + 0.103, y, 0.065, 0.064, height, white)
  }
  box(x + w / 2, z + 0.103, y, 0.06, 0.064, height, white)
  for (const f of [0, 0.78, 1]) box(x, z + 0.105, y + f * height, w + 0.08, 0.08, 0.055, white)
  box(x, z + 0.07, y - 0.105, w + 0.16, 0.29, 0.104, cream)
}

function flatRoof(w, d, y, wall, membrane) {
  box(0, 0, y - 0.19, w, d, 0.19, membrane)
  const nx = Math.ceil(w / 3),
    nz = Math.ceil(d / 3)
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++)
      rect(
        w * ((i + 0.5) / nx - 0.5),
        d * ((j + 0.5) / nz - 0.5),
        y + 0.012,
        w / nx - 0.03,
        d / nz - 0.03,
        tint(membrane, 0.83 + 0.18 * sin(13 * i + 7 * j) + 0.08 * cos(i * j)),
        'road',
      )
  for (const s of [-1, 1]) {
    const a = s * (w / 2 - 0.115),
      b = s * (d / 2 - 0.115)
    box(0, b, y - 0.22, w, 0.23, 0.92, wall, 'plaster')
    box(a, 0, y - 0.21, 0.23, d - 0.46, 0.91, wall, 'plaster')
    box(0, b, y + 0.7, w + 0.09, 0.32, 0.09, cream)
    box(a, 0, y + 0.7, 0.32, d - 0.55, 0.09, cream)
  }
}

function tank() {
  box(0, 0, 18.54, 3.48, 3.26, 0.16, 'aaa391')
  for (const x of [-0.92, 0.92]) box(x, 0, 18.67, 0.32, 2.66, 0.44, '88847b')
  box(0, 0, 19.1, 2.57, 2.39, 2.14, 'c7c8c3', 'paint', 0.72)
  for (let side of [-1, 1]) {
    for (let k of [-1, 0, 1]) {
      box(k * 0.83, side * 1.21, 19.12, 0.048, 0.05, 2.13, 'edeade')
      box(side * 1.3, k * 0.78, 19.12, 0.05, 0.048, 2.13, 'edeade')
    }
    box(0, side * 1.21, 20.18, 2.61, 0.055, 0.054, 'eeebe1')
    box(side * 1.3, 0, 20.18, 0.055, 2.42, 0.054, 'eeebe1')
  }
  box(0, 0, 21.24, 2.64, 2.47, 0.09, 'e9e6d9')
  box(-0.55, 0.27, 21.33, 0.69, 0.69, 0.11, 'a1a39d')
  rod(1.2, 0, 19.33, 1.76, 0, 19.33, 0.083, 'bcb8ac')
  rod(1.76, 0, 19.33, 1.76, 0, 18.6, 0.08, 'bcb8ac')
  rod(1.76, 0, 18.62, 1.76, 4.5, 18.62, 0.08, 'bcb8ac')
}

// The five-storey pink block ends at x = -32. Its roof, stairs and
// foundations are independent of the narrower, hipped courtyard wing.
export function pinkBlock() {
  section('West • Pink classroom block')
  part('pink', '粉色教学楼')
  local(-47.8, 46.8, 0, () => {
    const w = 31.6,
      d = 16.4
    box(0, 0, 0.06, w + 0.28, d + 0.26, 0.5, '9f9c91')
    box(0, 0, 0.32, w, d, 18.16, cream, 'plaster', 0.8)
    for (const s of [1, -1])
      local(0, 0, s === 1 ? 0 : PI, () => {
        box(0, 8.21, 0.56, w - 0.22, 0.18, 17.96, pink, 'plaster', 0.79)
        for (let level = 0; level < 5; level++) {
          const y = 0.34 + level * h
          for (let i = 0; i < 6; i++) {
            const x = (i - 2.5) * 4.53
            ribbon(x, 8.345, y + 1.04, 4.04, 1.67, 6, level * 3 + i)
            if (s > 0 && level > 0 && i % 2 === 1) {
              box(x + 1.25, 8.58, y + 0.18, 0.93, 0.52, 0.63, 'd8d0bd')
              box(x + 1.25, 8.856, y + 0.25, 0.73, 0.041, 0.46, '8f9391')
            }
          }
          for (let k of [-1, 1]) ribbon(14.68 * k, 8.34, y + 1.05, 1.47, level === 4 ? 1.37 : 1.61, 2, level)
        }
        for (let x of [-15.53, -6.79, 6.79, 15.53]) {
          box(x, 8.33, 0.28, 0.34, 0.26, 18.68, cream, 'plaster')
          rod(x + 0.19, 8.49, 0.37, x + 0.19, 8.49, 18.74, 0.074, 'f4e5db', 'paint', 9)
          for (let j = 1; j < 5; j++) box(x + 0.19, 8.49, j * h, 0.17, 0.17, 0.06, 'a59f91')
        }
      })
    // End windows and an open stair recess facing the sports ground.
    for (let s of [-1, 1])
      local(15.8 * s, 0, (-s * PI) / 2, () => {
        const off = s < 0 ? 1.47 : 0
        for (let j = 0; j < 5; j++) {
          const y = 0.3 + j * h
          ribbon(-4.5 + off * 0.42, 0.027, y + 1.82, 4.72, 0.88, 7, j)
          ribbon(5.97, 0.027, y + 1.82, 2.94, 0.88, 4, j + 2)
          box(off, 0.08, y, 4.46, 0.11, 3.26, '4a5555')
          box(off - 0.86, 0.15, y + 1.26, 1.09, 0.08, 1.98, '344750')
          for (let k = -4; k <= 4; k++) {
            const bend = cos(k * 0.24)
            local(off + (2.12 * sin(k * 0.24)) / sin(0.96), 0.22 + 0.66 * (bend - 0.57), -0.24 * k * 0.53, () => {
              box(0, 0, y, 0.7, 0.2, j ? 1.13 : 0.1, cream, 'plaster')
              box(0, 0, y + 3.24, 0.7, 0.22, 0.42, cream)
            })
          }
        }
        for (let k of [-1, 1]) box(off + k * 2.28, 0.221, 0.29, 0.27, 0.39, 18.27, cream)
        box(off, 0.14, 0.26, 2.42, 0.1, 2.64, '344149', 'glass')
        box(off, 0.22, 0.26, 0.083, 0.11, 2.61, white)
        box(off, 0.37, 2.95, 4.26, 0.96, 0.23, cream)
      })
    flatRoof(w, d, 18.54, cream, '555953')
    for (const s of [-1, 1]) box(0, 8.215 * s, 18.27, w - 0.18, 0.133, 0.96, pink, 'plaster')
    local(-3.41, 2.64, 0, tank)
    for (let x of [-13.37, 13.37])
      for (let z of [-3.56, 3.5]) {
        rod(x, z, 18.55, x, z, 19.46, 0.099, 'd8d4c7')
        box(x, z, 19.43, 0.39, 0.39, 0.095, 'eee6d2')
        box(x, z, 18.56, 0.68, 0.68, 0.18, 'b1a58c')
      }
    ao(0, 0, 42, 26, 0.117)
  })
}

// A flat-roofed stair bay at the near end of the four-storey gallery.
export function stairEnd() {
  // Small flat skylight framed by the pitched roof.
  local(-22.3, 57.6, 0, () => {
    box(0, 0, 16.16, 3.56, 4.45, 0.94, '635c54')
    rect(0, 0, 17.117, 3.53, 4.4, '779296', 'glass')
    for (const s of [-1, 1]) {
      box(s * 1.77, 0, 17.09, 0.155, 4.52, 0.22, 'cec3ad')
      box(0, s * 2.21, 17.09, 3.56, 0.15, 0.22, 'cec3ad')
    }
  })
  local(-22.3, 41.4, 0, () => {
    box(0, 1.25, 0.1, 10.58, 10.3, 14.79, 'edcfb4', 'plaster', 0.83)
    box(0, -4.91, 0.16, 3.91, 2.39, 14.85, 'f6dcc0', 'plaster')
    for (let j = 0; j < 4; j++) {
      const y = 0.29 + j * h
      for (let k of [-1, 1]) {
        local(k * 5.3, 0, (-k * PI) / 2, () => {
          for (let x of [-1.67, 2.85]) ribbon(x, 0.015, y + 1.15, 3.16, 1.56, 4, j)
        })
        local(k * 3.45, -3.91, PI, () => ribbon(0, 0, y + 0.81, 2.71, 1.78, 4, j))
        box(k * 5.09, -5.12, 0.09, 0.42, 2.52, 15.09, cream, 'plaster')
        box(k * 3.45, -6.06, y, 3.15, 0.29, j ? 0.94 : 0.14, cream, 'plaster')
        box(k * 3.45, -6.09, y + 3.12, 3.15, 0.31, 0.48, cream)
      }
      box(0, -5.09, y - 0.21, 10.59, 2.63, 0.25, 'd6c9b2')
      local(0, -6.14, PI, () => {
        for (const x of [-0.81, 0.81]) ribbon(x, 0, y + 0.91, 0.56, 1.95, 1, j)
      })
    }
    flatRoof(10.63, 12.73, 15.09, 'ecd1b5', '585e60')
    box(-2.19, 3.41, 15.11, 4.5, 2.89, 0.54, 'dfc7a8')
    box(-2.19, 3.41, 15.65, 4.64, 3.03, 0.14, 'f2ddb7')
  })
}

function porthole(x, z, y) {
  const p = (a, r) => P(x + cos(a) * r, z, y + sin(a) * r)
  for (let j = 0; j < 24; j++) {
    const a = (j * PI) / 12,
      b = ((j + 1) * PI) / 12
    face(p(a, 0.62), p(b, 0.62), p(b, 0.79), p(a, 0.79), white, 'two')
    face(p(a, 0.62), p(b, 0.62), p(0, 0), null, '35444a', 'two')
  }
  box(x, z - 0.034, y - 0.64, 0.092, 0.07, 1.28, cream)
  box(x, z - 0.036, y - 0.046, 1.28, 0.074, 0.092, cream)
}
export function rearStairs() {
  for (const x of [-54.7, -18.2]) {
    box(x, 89.12, 0.1, 5.65, 3.43, 19.39, 'ece2cd', 'plaster')
    for (const k of [-1, 1]) box(x + 2.13 * k, 87.42, 0.13, 0.8, 0.66, 19.5, 'fcf5e7', 'plaster')
    for (let j = 0; j < 5; j++) porthole(x, 87.32, 2.09 + j * h)
    local(x, 89.12, 0, () => flatRoof(5.88, 3.78, 19.5, cream, '9d9c91'))
  }
}
