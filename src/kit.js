import * as T from 'three'
export const PI = Math.PI,
  cos = Math.cos,
  sin = Math.sin
let seed = 1806
export function rand() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 4294967296
}
export const pick = (a) => a[Math.floor(rand() * a.length)]
const colors = new Map()
export function C(k) {
  if (typeof k !== 'string') return k
  if (!colors.has(k)) colors.set(k, new T.Color('#' + k).toArray())
  return colors.get(k)
}
export const tint = (color, f) => C(color).map((x) => Math.min(1, x * f))
export const world = new T.Group()
world.name = 'Wenchang'
const batches = new Map()
let owner = null
const counters = new Map()

// A part can span many materials. Only complete named objects are editable.
// Temporarily override the active part when a tree or car is nested in it.
export function part(id, label, kind = '建筑') {
  owner = id ? { id, label, kind } : null
}
export function instance(type, label, build) {
  const parent = owner
  const i = (counters.get(type) || 0) + 1
  counters.set(type, i)
  part(type + '-' + i, label + ' ' + i, label)
  build()
  owner = parent
}
let lot = 'Campus',
  elevation = 0,
  X = 0,
  Z = 0,
  A = 0,
  cs = 1,
  sn = 0
export function section(n, height = 0) {
  owner = null
  lot = n
  elevation = height
}
export function P(x, z, y) {
  return [X + x * cs - z * sn, y, Z + x * sn + z * cs]
}
export function local(x, z, angle, fn) {
  const [u, , v] = P(x, z, 0),
    prev = [X, Z, A, cs, sn]
  X = u
  Z = v
  A += angle
  cs = cos(A)
  sn = sin(A)
  fn()
  ;[X, Z, A, cs, sn] = prev
}
function batch(k) {
  const id = (owner ? owner.id : lot) + ' · ' + k
  if (!batches.has(id)) batches.set(id, { k, owner, elevation, pos: [], idx: [], rgb: [], uv: [] })
  return batches.get(id)
}
export function face(a, b, c, d, col, type = 'paint', uv = null, shade = 1) {
  const g = batch(type),
    i = g.pos.length / 3,
    co = C(col)
  g.pos.push(...a, ...b, ...c)
  const low = shade === 1 ? co : tint(co, shade)
  g.rgb.push(...low, ...low, ...co)
  g.idx.push(i, i + 1, i + 2)
  if (d) {
    g.pos.push(...d)
    g.rgb.push(...co)
    g.idx.push(i, i + 2, i + 3)
  }
  if (uv) g.uv.push(...uv)
}
export function box(x, z, y, w, d, h, col, k = 'paint', shadow = 1) {
  const a = w * 0.5,
    b = d * 0.5
  const p = P(x - a, z - b, y),
    q = P(x + a, z - b, y),
    r = P(x + a, z + b, y),
    s = P(x - a, z + b, y)
  const t = [p[0], y + h, p[2]],
    u = [q[0], y + h, q[2]],
    v = [r[0], y + h, r[2]],
    o = [s[0], y + h, s[2]]
  face(s, r, v, o, col, k, null, shadow)
  face(q, p, t, u, col, k, null, shadow)
  face(r, q, u, v, col, k, null, shadow)
  face(p, s, o, t, col, k, null, shadow)
  face(t, o, v, u, col, k)
  face(p, q, r, s, tint(col, 0.72), k)
}
export function rect(x, z, y, w, d, c, k = 'paint', u = null) {
  const a = w / 2,
    b = d / 2
  face(P(x - a, z + b, y), P(x + a, z + b, y), P(x + a, z - b, y), P(x - a, z - b, y), c, k, u)
}
export function rod(x, z, y, u, v, h, r, col, k = 'paint', n = 6, r2 = r) {
  const a = new T.Vector3(...P(x, z, y)),
    b = new T.Vector3(...P(u, v, h))
  const axis = b.clone().sub(a).normalize()
  let t = axis
    .clone()
    .cross(new T.Vector3(...(Math.abs(axis.y) > 0.9 ? [0, 0, 1] : [0, 1, 0])))
    .normalize()
  let t2 = axis.clone().cross(t)
  let prev, up
  for (let i = 0; i <= n; i++) {
    const q = (2 * PI * i) / n,
      offset = t.clone().multiplyScalar(cos(q)).addScaledVector(t2, sin(q))
    const p = a.clone().addScaledVector(offset, r).toArray(),
      f = b.clone().addScaledVector(offset, r2).toArray()
    if (i) face(prev, p, f, up, col, k)
    prev = p
    up = f
  }
}
export function line(x, z, u, v, y, w, h, c, k = 'paint') {
  const a = Math.atan2(v - z, u - x),
    l = Math.hypot(u - x, v - z)
  local((x + u) / 2, (z + v) / 2, a, () =>
    h > 0 ? box(0, 0, y, l, w, h, c, k) : rect(0, 0, y, l + 0.015, w, c, k),
  )
}
export function ring(x, z, y, r, w, c, start = 0, end = PI * 2, n = 64, k = 'paint') {
  for (let i = 0; i < n; i++) {
    let a = start + ((end - start) * i) / n,
      b = start + ((end - start) * (i + 1)) / n
    const pt = (a, r) => P(x + r * cos(a), z + r * sin(a), y)
    face(pt(b, r), pt(b, r + w), pt(a, r + w), pt(a, r), c, k)
  }
}
export function lump(x, z, y, rx, rz, h, c, n = 9, stony = false) {
  if (stony && h > 3) return boulder(x, z, y, rx, rz, h, c)
  const phase = rand() * 6
  let prev = []
  const profile = stony
    ? [
        [0, 0.78],
        [0.17, 1],
        [0.49, 0.91],
        [0.77, 0.62],
        [0.94, 0.38],
        [1, 0.04],
      ]
    : [
        [0, 0.28],
        [0.25, 0.88],
        [0.61, 1],
        [0.86, 0.71],
        [1, 0.04],
      ]
  for (const [t, m] of profile) {
    let row = []
    for (let j = 0; j < n; j++) {
      const a = (2 * PI * j) / n + phase + t * 0.5,
        b = m * (0.84 + 0.28 * rand())
      row.push(
        P(x + rx * cos(a) * b, z + rz * sin(a) * b, y + t * h + (t > 0 && t < 1 ? (rand() - 0.5) * h * 0.12 : 0)),
      )
    }
    if (prev.length)
      for (let j = 0; j < n; j++) {
        const i = (j + 1) % n,
          f = tint(c, (0.57 + 0.51 * t) * (0.8 + rand() * 0.32)),
          k = stony ? 'stone' : 'plant'
        face(prev[i], prev[j], row[j], null, f, k)
        face(prev[i], row[j], row[i], null, tint(f, 0.94 + rand() * 0.1), k)
      }
    prev = row
  }
}
// A radial mesh, with layered fissures along the grain and a flatter front face.
function boulder(x, z, y, rx, rz, h, col) {
  const rows = 52,
    n = 96,
    key = y < 1 ? 'inscribed' : 'stone'
  if (key === 'inscribed')
    tex(key, 2048, 768, (g, w, h) => {
      g.fillStyle = 'white'
      g.fillRect(0, 0, w, h)
      g.save()
      g.translate(w * 0.48, h * 0.55)
      g.rotate(-0.055)
      // Only the clearly visible central character is reproduced.
      g.font = '94px Ma'
      g.fillStyle = '#c84e33'
      g.fillText('心', -45, 33)
      for (let i = 1; i < 95; i++) {
        const a = sin(i * 39.27),
          b = cos(i * 42.54)
        const k = i < 46
        g.fillStyle = i % 3 ? '#ca523a' : '#dd6f48'
        g.globalAlpha = 0.56 + 0.34 * b
        g.fillRect((k ? 0 : 66) + a * 17, (k ? -141 : 128) + b * (k ? 83 : 142), a * 7 + 2, 4 + a * 10)
      }
      g.restore()
    })
  const profile = [0.8, 0.94, 1, 0.98, 0.93, 0.86, 0.8, 0.69, 0.57, 0.4, 0.01]
  let last
  for (let i = 0; i <= rows; i++) {
    const t = i / rows,
      f = Math.min(t * 10, 9.999),
      m = Math.floor(f),
      r = profile[m] + (f - m) * (profile[m + 1] - profile[m])
    const row = []
    for (let j = 0; j <= n; j++) {
      const u = j / n,
        a = PI * 2 * u + PI * 0.5
      const p = a + 0.15 * t + 0.07 * sin(8 * a - 5 * t) + 0.03 * cos(t * 11 + a)
      const vein = Math.abs(sin(10 * p - 1.3 * t + 0.46 * sin(p * 17 + t * 6)))
      const k =
        0.98 +
        0.052 * sin(3 * a + 4 * t) +
        0.059 * cos(7 * a - 2 * t) -
        0.096 * (1 - vein) ** 5 +
        0.039 * sin(21 * p + 8 * t) +
        0.026 * cos(43 * a - 19 * t) +
        0.013 * cos(71 * a + 42 * t)
      const b = r * k,
        ht =
          t +
          0.063 * sin(a * 3 + 0.4) * sin(PI * t) +
          0.017 * sin(PI * t) * cos(23 * a - 4 * t) +
          0.008 * cos(a * 8 + t * 17)
      row.push(P(x + rx * (b * cos(a) + 0.08 * sin(5 * t)), z + rz * (b * sin(a) + 0.11 * t), y + h * ht))
      if (j && last) {
        const v = (j - 1) / n,
          l = (i - 1) / rows
        const color = tint(col, (0.82 + 0.29 * t) * (0.85 + 0.17 * vein + 0.062 * cos(p * 29 + 7 * t)))
        face(
          last[j],
          last[j - 1],
          row[j - 1],
          row[j],
          color,
          key,
          key === 'inscribed' ? [u, l, v, l, v, t, u, t] : null,
        )
      }
    }
    last = row
  }
}

export const UV = [0, 0, 1, 0, 1, 1, 0, 1]
function paint(w, h, draw) {
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  draw(el.getContext('2d'), w, h)
  const tex = new T.CanvasTexture(el)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}
const textures = {}
export function tex(key, w, h, fn) {
  textures[key] = paint(w, h, fn)
}
let signNo = 0
export function sign(str, x, z, y, w, h, col = 'efd592', dir = 1, vert = false, plain = false, slope = 0) {
  const k = 'letter' + ++signNo
  let len = [...str].length
  let W = vert ? 200 : Math.max(192, Math.min(2048, 134 * len)),
    H = vert ? 180 * len : 208
  tex(k, W, H, (g, u, v) => {
    const cw = vert ? u : u / len,
      ch = vert ? v / len : v
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = plain ? 'bold 142px "PingFang SC",sans-serif' : '161px Ma,"Songti SC",serif'
    Array.from(str).forEach((chara, i) => {
      g.save()
      g.translate(vert ? u / 2 : (i + 0.5) * cw, vert ? (i + 0.5) * ch : v / 2)
      g.scale(cw / 177, ch / 194)
      g.fillStyle = '#312722'
      g.fillText(chara, 2, 7)
      g.fillStyle = '#' + col
      g.fillText(chara, 0, 2)
      g.restore()
    })
  })
  const s = (w / 2) * dir
  face(
    P(x - s, z, y),
    P(x + s, z, y),
    P(x + s, z + h * slope, y + h),
    P(x - s, z + h * slope, y + h),
    'ffffff',
    k,
    UV,
  )
}
function surface(kind) {
  const translucent = kind === 'shade',
    leaves = kind.startsWith('leaf'),
    letters = kind.startsWith('letter')
  const Basic = translucent ? T.MeshBasicMaterial : T.MeshLambertMaterial
  const m = new Basic({
    vertexColors: true,
    side:
      leaves ||
      kind === 'plant' ||
      kind === 'stone' ||
      kind === 'inscribed' ||
      kind === 'tileRoof' ||
      kind === 'roof' ||
      kind === 'two'
        ? T.DoubleSide
        : T.FrontSide,
    map: textures[kind] || null,
    alphaTest: leaves ? 0.47 : letters ? 0.37 : 0,
    transparent: translucent,
    depthWrite: !translucent,
  })
  m.name = kind
  if (letters) {
    m.emissive.setRGB(0.045, 0.03, 0.014)
  }
  let effect = {
    plaster:
      'vec2 grid=abs(fract(vec2(side*10.,vP.y*10.))-.5);float seam=smoothstep(.44,.5,max(grid.x,grid.y));diffuseColor.rgb*=1.-.14*seam*detail;',
    inscribed:
      'float noise=rnd(floor(vP*64.));float seam=abs(sin(23.*vP.x+3.*vP.y+1.8*sin(vP.x*11.-vP.y*6.)+noise));diffuseColor.rgb*=.56+.56*noise+.26*seam;',
    stone: 'diffuseColor.rgb*=.79+.42*rnd(floor(vP*34.))+.13*sin(side*12.+1.5*sin(vP.y*2.));',
    granite:
      'vec2 grid=abs(fract(vec2(side*1.22,vP.y*1.67))-.5);float seam=smoothstep(.478,.5,max(grid.x,grid.y));diffuseColor.rgb*=(.75+.36*rnd(floor(vP*155.))+.09*sin(vP.y*19.+sin(side*2.))+.19*rnd(floor(vec3(side*1.22,vP.y*1.67,0.))))*(1.-.22*seam);',
    glass:
      'vec3 V=normalize(cameraPosition-vP);float up=smoothstep(-.38,.42,-V.y+.12);diffuseColor.rgb*=.23+1.03*up;totalEmissiveRadiance+=vec3(.018,.026,.039)*up+vec3(.08)*pow(1.-abs(dot(V,fn)),2.);',
    tileRoof: 'diffuseColor.rgb*=.85+.24*abs(cos(side*22.))*detail;',
    turf: 'diffuseColor.rgb*=.80+.30*rnd(floor(vP*20.))+.09*sin(vP.x*.65+sin(vP.z*.87));',
    pave: 'vec2 g=abs(fract(vP.xz*vec2(1.12,1.66))-.5);diffuseColor.rgb*=(.94+.1*rnd(floor(vP.xzy*135.))-.16*smoothstep(.477,.5,max(g.x,g.y))*detail);',
    road: 'diffuseColor.rgb*=.83+.29*rnd(floor(vP*78.));',
  }[kind]
  if (effect) {
    m.customProgramCacheKey = () => kind
    m.onBeforeCompile = (s) => {
      s.vertexShader =
        'varying vec3 vP;\n' +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nvP=(modelMatrix*vec4(position,1.)).xyz;',
        )
      s.fragmentShader =
        'varying vec3 vP; float rnd(vec3 v){v=fract(v*.1031);v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}\n' +
        s.fragmentShader.replace(
          '#include <normal_fragment_maps>',
          `
    #include <normal_fragment_maps>
    vec3 fn=normalize(cross(dFdx(vP),dFdy(vP)));
    float side=abs(fn.x)>abs(fn.z)?vP.z:vP.x;
    float detail=1.-smoothstep(19.,80.,length(vViewPosition));
    ${effect}
   `,
        )
    }
  }
  return m
}
export function complete() {
  const mats = {},
    parts = new Map()
  for (const [id, b] of batches) {
    if (!b.pos.length) continue
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(b.pos, 3))
    g.setAttribute(
      'color',
      new T.Uint8BufferAttribute(
        new Uint8Array(b.rgb.map((x) => Math.max(0, Math.min(255, Math.round(x * 255))))),
        3,
        true,
      ),
    )
    if (b.uv.length) g.setAttribute('uv', new T.Float32BufferAttribute(b.uv, 2))
    if (b.elevation) g.translate(0, b.elevation, 0)
    g.setIndex(b.idx)
    g.computeVertexNormals()
    g.computeBoundingSphere()
    const mesh = new T.Mesh(g, (mats[b.k] ??= surface(b.k)))
    mesh.name = id
    mesh.castShadow = !['shade', 'turf', 'pave', 'road', 'glass'].includes(b.k) && !b.k.startsWith('letter')
    mesh.receiveShadow = b.k !== 'shade' && !b.k.startsWith('letter')
    if (b.owner) {
      const { id, label } = b.owner
      if (!parts.has(id)) {
        const group = new T.Group()
        group.name = label
        group.userData = b.owner
        parts.set(id, group)
        world.add(group)
      }
      parts.get(id).add(mesh)
    } else world.add(mesh)
    batches.delete(id)
  }
  // Position each pivot at the bottom centre. A contact shadow must not
  // inflate the width of a building or the dimensions shown by the editor.
  for (const group of parts.values()) {
    const bounds = new T.Box3()
    for (const m of group.children) {
      if (m.material.name === 'shade') continue
      m.geometry.computeBoundingBox()
      bounds.union(m.geometry.boundingBox)
    }
    bounds.getCenter(group.position)
    group.position.y = bounds.min.y
    group.userData.size = bounds.getSize(new T.Vector3()).toArray()
    for (const m of group.children) m.geometry.translate(-group.position.x, -group.position.y, -group.position.z)
  }
  return world
}
