import { instance, P, PI, cos, sin, rand, pick, tint, face, box, rod, rect, tex, UV, lump, local } from './kit.js'
export function foliage() {
  tex('shade', 128, 128, (g) => {
    let r = g.createRadialGradient(64, 64, 2, 64, 64, 64)
    r.addColorStop(0, 'rgba(24,30,20,.66)')
    r.addColorStop(0.42, 'rgba(26,31,22,.4)')
    r.addColorStop(1, 'rgba(22,27,18,0)')
    g.fillStyle = r
    g.fillRect(0, 0, 128, 128)
  })
  for (let id = 0; id < 3; id++)
    tex('leaf' + id, 384, 384, (g, w, h) => {
      const leaf = (x, y, l, c, a) => {
        g.save()
        g.translate(x, y)
        g.rotate(a)
        g.fillStyle = c
        g.beginPath()
        g.ellipse(0, 0, l * 0.83, l * 0.42, 0, 0, 2 * PI)
        g.fill()
        g.restore()
      }
      for (let cluster = 0; cluster < 57; cluster++) {
        let a = rand() * PI * 2,
          r = Math.sqrt(rand()) * 134
        let x = 192 + cos(a) * r,
          y = 205 + sin(a) * r
        g.strokeStyle = '#494738'
        g.lineWidth = 1.8
        g.beginPath()
        g.moveTo(192, 237)
        g.lineTo(x, y)
        g.stroke()
        for (let j = 0; j < 70; j++) {
          const aa = rand() * PI * 2,
            d = rand() ** 0.6 * 53
          const l = (rand() * 69 + 65 + (365 - y) * 0.19) * (j < 33 ? 0.64 : 1)
          leaf(
            x + cos(aa) * d,
            y + sin(aa) * d,
            3 + rand() * 7.9,
            'rgb(' + [l * 0.98, l * 1.15, l * 0.87].join(',') + ')',
            aa + rand(),
          )
        }
      }
    })
}
export function ao(x, z, w, d, y = 0.052) {
  rect(x, z, y, w, d, 'ffffff', 'shade', UV)
}
function crown(x, z, y, r, h, c, n) {
  let ph = rand() * PI * 2
  for (let i = 0; i < n; i++) {
    const a = ph + (PI * i) / n
    const ox = cos(a) * r,
      oz = sin(a) * r,
      of = (rand() - 0.5) * r * 0.87,
      lean = (rand() - 0.5) * r * 0.99
    const q = (k, t) => P(x + ox * k - sin(a) * (of + lean * t), z + oz * k + cos(a) * (of + lean * t), y + h * t)
    face(q(-1, 0), q(1, 0), q(1, 1), q(-1, 1), tint(c, 0.88 + rand() * 0.27), 'leaf' + (i % 3), UV, 0.4)
  }
}
const greens = ['b7d079', '95c071', 'a4c587', '83ad5a', '9abb5a', 'bad16d', '7eaf75']
export function tree(x, z, h = 7, r = h * 0.38, red = false, base = 0, crowded = false) {
  instance('tree', '树木', () => {
    const col = red ? 'a14866' : pick(greens)
    const bark = pick(['63513d', '554939', '75624a', '6a5b47'])
    const b = h * 0.29,
      t = h * 0.63,
      rad = h * 0.021
    rod(x, z, base, x - 0.07, z + 0.04, base + t, rad, bark, 'plant', 7, rad * 0.48)
    if (!crowded)
      rod(
        x,
        z,
        base,
        x - 0.025,
        z + 0.014,
        base + Math.min(1.12, b * 0.88),
        rad * 1.03,
        'dfdbce',
        'paint',
        7,
        rad * 0.85,
      )
    ao(x, z, r * 2.8, r * 2.65, base + 0.086)
    const count = crowded ? 4 : 8
    for (let j = 0; j < count; j++) {
      const a = j * 2.4,
        hf = j / count
      const u = x + r * 0.71 * cos(a) * (1 - hf * 0.51),
        v = z + r * 0.71 * sin(a) * (1 - hf * 0.51)
      rod(
        x - 0.02,
        z,
        base + b + hf * h * 0.22,
        u,
        v,
        base + h * (0.54 + 0.32 * hf),
        rad * 0.55,
        bark,
        'plant',
        4,
        0.023,
      )
      crown(
        u,
        v,
        base + h * (0.29 + hf * 0.33),
        r * (0.54 + rand() * 0.41),
        h * (0.325 + rand() * 0.217),
        tint(col, 0.75 + rand() * 0.6),
        crowded ? 3 : 5,
      )
    }
  })
}
export function bush(x, z, y, r, c = pick(greens), h = 1.3 * r) {
  lump(x, z, y, r * 0.66, r * 0.66, h * 0.72, tint(c, 0.39), 6)
  crown(x, z, y - 0.1, r * 1.43, h * 1.18, c, 5)
  ao(x, z, r * 3.5, r * 3.35, y + 0.042)
}
export function hedge(x, z, u, v, h = 0.82, r = 0.54, c = '85aa44', y = 0.12) {
  let n = Math.ceil(Math.hypot(u - x, v - z) / r)
  for (let i = 0; i <= n; i++)
    crown(
      x + ((u - x) * i) / n,
      z + ((v - z) * i) / n,
      y,
      r * 1.45,
      h + rand() * 0.25,
      tint(c, 0.79 + 0.42 * rand()),
      3,
    )
}
export function palm(x, z, y, r) {
  for (let i = 0; i < 33; i++) {
    const a = rand() * 2 * PI,
      L = r * (0.56 + 0.57 * rand()),
      H = r * (0.55 + rand() * 0.86),
      w = 0.09 * r
    let prev = P(x, z, y)
    for (let j = 1; j <= 5; j++) {
      let f = j / 5,
        xx = x + cos(a) * L * f,
        zz = z + sin(a) * L * f,
        yy = y + H * Math.sin(f * 2.13)
      const p = P(xx, zz, yy)
      face(
        prev,
        P(xx - w * sin(a), zz + w * cos(a), yy - 0.06),
        p,
        P(xx + w * sin(a), zz - w * cos(a), yy - 0.06),
        pick(['427038', '627f31', '759740', '44662e']),
        'two',
      )
      prev = p
    }
  }
}
export function lamp(x, z, ang = 0, y = 0) {
  instance('lamp', '路灯', () => {
    local(x, z, ang, () => {
      rod(0, 0, y, 0, 0, y + 5.1, 0.085, 'd1d4d4', 'paint', 8, 0.052)
      rod(0, 0, y + 5.1, 0.37, 0, y + 5.83, 0.052, 'dbddd7')
      rod(0.37, 0, y + 5.83, 1.11, 0, y + 6.2, 0.05, 'd4d5cd')
      box(1.26, 0, 6.14 + y, 0.74, 0.29, 0.13, '406485')
      box(1.26, 0, 6.1 + y, 0.64, 0.25, 0.04, 'ffefc9')
    })
  })
}
