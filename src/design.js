import * as T from 'three'
import { groundHeight } from './levels.js'

export const storageKey = 'wenchang.campus.design.v1'
const format = 'wenchang-layout/1'
export function download(blob, name) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = name
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}

export async function exportModel(model) {
  const { GLTFExporter } = await import('three/addons/exporters/GLTFExporter.js')
  const copy = model.clone(),
    mats = new Map()
  // The live reflection is outside the model. Include its portable water
  // mesh even if the mirror happens to be in use when the export starts.
  copy.traverse((child) => {
    if (!child.isMesh) return
    const m = child.material
    if (m.name === 'water') child.visible = true
    if (!m.isMeshLambertMaterial) return
    if (!mats.has(m))
      mats.set(
        m,
        new T.MeshStandardMaterial({
          name: m.name,
          vertexColors: m.vertexColors,
          color: m.color,
          side: m.side,
          map: m.map,
          alphaTest: m.alphaTest,
          roughness: m.name === 'glass' ? 0.3 : 0.91,
        }),
      )
    child.material = mats.get(m)
  })
  const buf = await new GLTFExporter().parseAsync(copy, { binary: true, onlyVisible: true })
  download(new Blob([buf], { type: 'model/gltf-binary' }), 'wenchang.glb')
}

// Keep the windows, sign textures, tyres and foliage details. Repaint
// the main surfaces by varying the requested colour with their lightness.
function repaint(group, original, color) {
  const kind = group.userData.kind
  const target = color && new T.Color(color)
  const walls = kind === '建筑' && original.children.some((m) => m.material.name === 'plaster')
  group.children.forEach((m, i) => {
    const source = original.children[i].geometry
    if (m.geometry !== source) {
      m.geometry.dispose()
      m.geometry = source
    }
    if (!target) return
    const name = m.material.name
    if (walls && name !== 'plaster') return
    if (original.userData.id === 'flag' && name === 'two') return
    const include =
      kind === '树木'
        ? name.startsWith('leaf')
        : kind === '车辆'
          ? name === 'two'
          : !/^(shade|glass|letter|leaf|plant|water|inscribed)/.test(name)
    if (!include) return
    const geo = source.clone(),
      rgb = geo.attributes.color
    for (let j = 0; j < rgb.count; j++) {
      const r = rgb.getX(j),
        g = rgb.getY(j),
        b = rgb.getZ(j)
      if (kind === '车辆' && b > r * 1.7 && g > r * 1.35) continue
      const value = 0.38 + 0.8 * (0.24 * r + 0.65 * g + 0.11 * b)
      rgb.setXYZ(j, Math.min(1, target.r * value), Math.min(1, target.g * value), Math.min(1, target.b * value))
    }
    m.geometry = geo
  })
}

const limits = {
  x: [-500, 500],
  z: [-500, 500],
  y: [-50, 300],
  width: [0.01, 500],
  depth: [0.01, 500],
  height: [0.01, 300],
  angle: [-180, 180],
}
const numericFields = Object.keys(limits)
export function limit(key, v) {
  const [min, max] = limits[key]
  return Math.max(min, Math.min(max, v))
}
export const round = (v) => Math.round(v * 100) / 100
export function design(model, redraw) {
  const templates = new Map(),
    nodes = new Map(),
    defaults = new Map()
  for (const group of model.children) {
    if (!group.userData.id) continue
    const {
      id,
      size: [width, height, depth],
    } = group.userData
    const { x, y, z } = group.position
    // Templates share immutable geometry, so copies and undo do not rebuild the campus.
    templates.set(id, group.clone())
    nodes.set(id, group)
    defaults.set(id, { id, source: id, x, y, z, width, height, depth, angle: 0, color: null, hidden: false })
  }
  const undo = [],
    redo = []
  let edits = new Map(),
    saved = true
  const get = (id) => edits.get(id) || defaults.get(id)
  const pack = () => JSON.stringify({ format, objects: [...edits.values()] })
  function validate(text) {
    const { format: version, objects } = JSON.parse(text)
    if (version !== format || !Array.isArray(objects) || objects.length > defaults.size + 300)
      throw Error('格式或版本不匹配')
    const next = new Map()
    for (const obj of objects) {
      const { id, source, color, hidden } = obj
      if (
        typeof id !== 'string' ||
        next.has(id) ||
        !defaults.has(source) ||
        (defaults.has(id) ? id !== source : !/^extra-\d{1,4}$/.test(id)) ||
        (color !== null && !(typeof color === 'string' && /^#[a-f0-9]{6}$/i.test(color))) ||
        typeof hidden !== 'boolean'
      )
        throw Error('无效的对象')
      const item = { id, source, color, hidden }
      for (const key of numericFields) {
        if (!Number.isFinite(obj[key]) || limit(key, obj[key]) !== obj[key]) throw Error('无效的位置或尺寸')
        item[key] = obj[key]
      }
      next.set(id, item)
    }
    if ([...next.keys()].filter((k) => !defaults.has(k)).length > 300) throw Error('新增物体过多')
    return next
  }
  function apply(id, old) {
    const item = get(id)
    let node = nodes.get(id)
    if (!item) {
      repaint(node, templates.get(old.source), null)
      node.removeFromParent()
      nodes.delete(id)
      return
    }
    const original = templates.get(item.source)
    if (node && node.userData.source && node.userData.source !== item.source) {
      repaint(node, templates.get(old.source), null)
      node.removeFromParent()
      node = null
    }
    if (!node) {
      node = original.clone()
      node.userData.id = id
      node.userData.source = item.source
      node.name = node.userData.label = original.name + ' · 新增 ' + id.slice(6)
      nodes.set(id, node)
      model.add(node)
    }
    const base = defaults.get(item.source)
    node.visible = !item.hidden
    node.position.set(item.x, item.y, item.z)
    node.rotation.y = -T.MathUtils.degToRad(item.angle)
    node.scale.set(item.width / base.width, item.height / base.height, item.depth / base.depth)
    if (old?.color !== item.color || old?.source !== item.source) repaint(node, original, item.color)
    node.updateMatrixWorld(true)
  }
  function replace(next) {
    const previous = edits
    edits = next
    for (const id of new Set([...previous.keys(), ...edits.keys()])) {
      if (previous.get(id) !== edits.get(id)) apply(id, previous.get(id))
    }
    redraw()
  }
  function persist() {
    try {
      if (edits.size) localStorage.setItem(storageKey, pack())
      else localStorage.removeItem(storageKey)
      saved = true
    } catch {
      saved = false
    }
  }
  function commit(before, id) {
    if (before === edits) return
    undo.push({ snapshot: before, id })
    if (undo.length > 100) undo.shift()
    redo.length = 0
    persist()
  }
  function change(id, patch, preview = false) {
    const item = get(id)
    if (Object.keys(patch).every((k) => patch[k] === item[k])) return
    const before = edits
    const next = new Map(before)
    const value = { ...item, ...patch }
    if (value.hidden && !defaults.has(id)) next.delete(id)
    else if (defaults.has(id) && Object.keys(value).every((k) => value[k] === defaults.get(id)[k])) next.delete(id)
    else next.set(id, value)
    replace(next)
    if (!preview) commit(before, id)
  }
  function history(from, to) {
    if (!from.length) return
    const { snapshot, id } = from.pop()
    to.push({ snapshot: edits, id })
    replace(snapshot)
    persist()
    return nodes.get(id)?.visible ? id : null
  }
  function add(source, x, z, copy) {
    let i = 1
    while (nodes.has('extra-' + i)) i++
    if (i > 300) return null
    const id = 'extra-' + i
    const before = edits
    const item = copy || defaults.get(source)
    const y = copy ? copy.y : groundHeight(x, z) + 0.14
    replace(new Map(edits).set(id, { ...item, id, x: limit('x', x), z: limit('z', z), y, hidden: false }))
    commit(before, id)
    return id
  }
  let warning = ''
  try {
    const text = localStorage.getItem(storageKey)
    if (text) replace(validate(text))
  } catch {
    saved = false
    warning = '无法读取本机方案，请使用方案文件。'
  }
  return {
    nodes,
    templates,
    defaults,
    get,
    change,
    add,
    replace,
    commit,
    warning,
    pack,
    get snapshot() {
      return edits
    },
    get saved() {
      return saved
    },
    get canUndo() {
      return !!undo.length
    },
    get canRedo() {
      return !!redo.length
    },
    undo: () => history(undo, redo),
    redo: () => history(redo, undo),
    load(text, id) {
      const next = text === null ? new Map() : validate(text)
      const before = edits
      replace(next)
      commit(before, id)
    },
  }
}
