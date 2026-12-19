import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { design, storageKey } from '../src/design.js'

function fixture(t) {
  const saved = new Map()
  const storage = {
    getItem: (key) => saved.get(key),
    setItem: (key, value) => saved.set(key, value),
    removeItem: (key) => saved.delete(key),
  }
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true })
  t.after(() => {
    if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor)
    else delete globalThis.localStorage
  })
  function build() {
    const model = new T.Group(),
      block = new T.Group()
    block.userData = { id: 'pink', label: '粉楼', kind: '建筑', size: [10, 6, 2] }
    const g = new T.BoxGeometry(10, 6, 2)
    g.setAttribute(
      'color',
      new T.Uint8BufferAttribute(new Uint8Array(g.attributes.position.count * 3).fill(235), 3, true),
    )
    const m = new T.MeshLambertMaterial({ name: 'plaster', vertexColors: true })
    block.add(new T.Mesh(g, m))
    model.add(block)
    return design(model, () => {})
  }
  return { build, saved }
}

test('drag commits once and survives a reload', (t) => {
  const { build, saved } = fixture(t),
    doc = build()
  const before = doc.snapshot
  doc.change('pink', { x: 5 }, true)
  doc.change('pink', { x: 9, width: 15, height: 12, angle: 45 }, true)
  assert.equal(saved.size, 0)
  doc.commit(before, 'pink')
  assert.equal(build().get('pink').x, 9)
  const node = doc.nodes.get('pink')
  assert.deepEqual(node.scale.toArray(), [1.5, 2, 1])
  assert.equal(node.rotation.y, -Math.PI / 4)
  doc.undo()
  assert.equal(node.position.x, 0)
  assert.equal(saved.has(storageKey), false)
  assert.equal(doc.canUndo, false)
  doc.redo()
  assert.equal(node.position.x, 9)
})

test('duplicate, colour and deletion stay independent', (t) => {
  const { build } = fixture(t),
    doc = build()
  const id = doc.add('pink', 20, 10, doc.get('pink'))
  const color = (id) => doc.nodes.get(id).children[0].geometry.attributes.color.getY(0)
  const original = color('pink')
  doc.change(id, { color: '#ff0000' })
  assert.equal(color(id), 0)
  assert.equal(color('pink'), original)
  doc.change('pink', { hidden: true })
  assert.equal(build().nodes.get('pink').visible, false)
  assert.equal(doc.nodes.get(id).visible, true)
  doc.change(id, { hidden: true })
  assert.equal(doc.nodes.has(id), false)
  doc.undo()
  assert.equal(color(id), 0)
  doc.undo()
  assert.equal(doc.nodes.get('pink').visible, true)
  doc.load(null, id)
  assert.equal(doc.nodes.has(id), false)
  doc.undo()
  assert.equal(doc.get(id).color, '#ff0000')
})

test('invalid plans cannot partially replace a saved edit', (t) => {
  const { build, saved } = fixture(t),
    doc = build()
  doc.change('pink', { angle: 18 })
  const text = doc.pack()
  for (const patch of [
    { height: -2 },
    { width: '30' },
    { color: 'red' },
    { source: 'missing' },
    { hidden: 1 },
    { x: Infinity },
  ]) {
    const p = JSON.parse(text)
    Object.assign(p.objects[0], patch)
    assert.throws(() => doc.load(JSON.stringify(p)))
    assert.equal(doc.pack(), text)
    assert.equal(saved.get(storageKey), text)
  }
  doc.load(null)
  doc.load(text)
  assert.equal(doc.get('pink').angle, 18)
})
