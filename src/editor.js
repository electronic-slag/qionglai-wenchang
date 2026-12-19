import * as T from 'three'
import { design, download, exportModel, limit, round } from './design.js'
import { groundHeight, laneZ } from './levels.js'

const $ = (s) => document.querySelector(s)
const $$ = (s) => [...document.querySelectorAll(s)]
const icons = {
  undo: 'M9 4 3 10l6 6M4 10h11a6 6 0 0 1 0 12h-3',
  redo: 'm15 4 6 6-6 6m5-6H9a6 6 0 0 0 0 12h3',
  plus: 'M5 12h14M12 5v14',
  minus: 'M5 12h14',
  check: 'm4 12 5 5L20 6',
  folder: 'M3 6h7l2 2h9v12H3ZM3 6V4h7l2 2h8v2',
  open: 'M3 18v3h18v-3M12 16V3m-5 5 5-5 5 5',
  download: 'M3 18v3h18v-3M12 3v13m-5-5 5 5 5-5',
  cube: 'm12 2 9 5v10l-9 5-9-5V7Zm0 20V12M3 7l9 5 9-5',
  reset: 'M3 4v6h6M3 10a9 9 0 1 1 1 7',
  camera: 'M3 7h4l2-3h6l2 3h4v13H3ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  plan: 'M3 3h18v18H3ZM3 12h9V3m0 9v4m0-4h9',
  down: 'm5 9 7 7 7-7',
  focus: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  cursor: 'm3 3 6 18 3-8 8-3Z',
  turn: 'M21 4v6h-6m6 0a9 9 0 1 0-1 7',
  copy: 'M9 9h12v12H9ZM6 15H3V3h12v3',
  trash: 'M3 6h18m-16 0 1 15h12l1-15M9 6V3h6v3m-5 4v7m4-7v7',
  tree: 'M12 2 4 13h3l-4 5h18l-4-5h3Zm0 16v4',
  car: 'M3 11h18v7H3Zm1 0 3-6h10l3 6M5 18v2m14-2v2M6 14h2m8 0h2',
}
function icon(key) {
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + icons[key] + '"/></svg>'
}

function selectionGuide() {
  const guide = new T.Group()
  const geo = new T.EdgesGeometry(new T.BoxGeometry())
  for (const [color, opacity, depthTest] of [
    [0x633816, 0.46, false],
    [0xffcf65, 1, false],
  ]) {
    const material = new T.LineBasicMaterial({
      color,
      transparent: true,
      opacity,
      depthTest,
      depthWrite: false,
      fog: false,
    })
    const lines = new T.LineSegments(geo, material)
    lines.scale.setScalar(opacity === 1 ? 1 : 1.012)
    lines.renderOrder = 500
    guide.add(lines)
  }
  const dots = new T.Points(
    geo,
    new T.PointsMaterial({
      color: 0xffefbd,
      size: 5,
      sizeAttenuation: false,
      depthTest: false,
      depthWrite: false,
      transparent: true,
      fog: false,
    }),
  )
  dots.renderOrder = 501
  guide.add(dots)
  guide.visible = false
  return guide
}

export function editor({ model, scene, cam, controls, canvas, redraw, resize, changeZoom, spots, choose, exit }) {
  const doc = design(model, redraw)
  const guide = selectionGuide()
  scene.add(guide)
  const ray = new T.Raycaster(),
    v = new T.Vector2(),
    plane = new T.Plane(new T.Vector3(0, 1, 0), 0)
  const objects = $('#objects'),
    view = $('#edit-view'),
    inputs = $$('#fields [data-key]')
  let active = false,
    selected = null,
    placement = null,
    pointer = null,
    pending = null,
    noticeTimer,
    busy = false
  const item = () => doc.get(selected)
  function notify(message) {
    const n = $('#notice')
    n.textContent = message
    n.hidden = false
    clearTimeout(noticeTimer)
    noticeTimer = setTimeout(() => (n.hidden = true), 2900)
  }
  function refresh() {
    const changed = doc.snapshot.size > 0
    $('#sync').textContent = !doc.saved ? '未能自动保存' : changed ? '已保存到本机' : '初始校园'
    $('#sync').classList.toggle('warn', !doc.saved)
    $('#draft').hidden = !changed
    $('#edit').title = changed ? '编辑校园 · 正在显示本机方案' : '编辑校园'
    $('#undo').disabled = !doc.canUndo
    $('#redo').disabled = !doc.canRedo
    $('#clear-plan').disabled = !changed
    $('#restore-part').disabled = !selected || !doc.snapshot.has(selected)
  }
  function list() {
    const groups = new Map()
    let count = 0
    objects.replaceChildren(new Option('点选画面或从列表选择', ''))
    for (const [id, obj] of doc.nodes) {
      if (!obj.visible) continue
      const kind = doc.defaults.has(id) ? obj.userData.kind : '新增'
      if (!groups.has(kind)) {
        const g = document.createElement('optgroup')
        g.label = kind
        groups.set(kind, g)
      }
      groups.get(kind).append(new Option(obj.name, id))
      count++
    }
    for (const key of ['新增', '建筑', '设施', '场地', '景观', '车辆', '树木', '路灯']) {
      if (groups.has(key)) objects.append(groups.get(key))
    }
    $('#objectCount').textContent = count + ' 个物体'
    objects.value = selected || ''
  }
  function updateGuide() {
    const obj = doc.nodes.get(selected)
    guide.visible = active && !!obj?.visible
    if (guide.visible) {
      const a = item()
      guide.position.copy(obj.position)
      guide.position.y += a.height / 2
      guide.rotation.copy(obj.rotation)
      guide.scale.set(a.width + 0.14, a.height + 0.14, a.depth + 0.14)
    }
    redraw()
  }
  function renderFields() {
    const a = item()
    if (a) {
      for (const input of inputs) input.value = round(a[input.dataset.key])
      $('#angle-range').value = a.angle
      for (const b of $$('#palette button')) b.setAttribute('aria-pressed', String(b.dataset.color === a.color))
      const custom = !!a.color && !$('#palette button[aria-pressed=true]')
      $('#palette label').classList.toggle('custom', custom)
      $('#palette label').style.backgroundColor = a.color || ''
      $('#paint').value = a.color || '#b65843'
      $('#clear-color').disabled = !a.color
    }
    updateGuide()
    refresh()
  }
  function finishPreview() {
    if (!pending) return
    doc.commit(pending.snapshot, pending.id)
    pending = null
    refresh()
  }
  function select(id) {
    finishPreview()
    selected = doc.nodes.get(id)?.visible ? id : null
    objects.value = selected || ''
    $('#category').textContent = selected ? doc.nodes.get(selected).userData.kind : '场景'
    $('#fields').hidden = !selected
    $('#no-object').hidden = !!selected
    $('#focus-object').disabled = !selected
    canvas.classList.remove('over')
    $('#stageHint').textContent = selected
      ? '拖动选中物体移动　·　拖空白处旋转视角'
      : '点选物体　·　拖动旋转　·　右键平移'
    renderFields()
  }
  function apply(patch, preview = false) {
    if (!selected) return
    if (preview) pending ??= { snapshot: doc.snapshot, id: selected }
    else finishPreview()
    doc.change(selected, patch, preview)
    renderFields()
  }
  function fit(overhead = false) {
    const a = item()
    const at = a ? new T.Vector3(a.x, a.y + a.height * 0.4, a.z) : controls.target.clone()
    const span = a
      ? Math.hypot(a.width, a.depth, overhead ? 0 : a.height)
      : Math.max(20, cam.position.distanceTo(at) * 0.7)
    cam.fov = 45
    cam.updateProjectionMatrix()
    const distance = Math.max(5, (span * 0.7) / (Math.tan(Math.PI / 8) * Math.min(1, cam.aspect)))
    // Look at parked cars from the open lane so the camera stays out of the trees.
    const dir = new T.Vector3(0.52, 0.78, -1).normalize()
    if (a?.source.startsWith('car-')) dir.set(0.27, 0.8, a.z < laneZ ? 1 : -1).normalize()
    if (overhead) dir.set(0, 1, -0.0001)
    cam.position.copy(at).addScaledVector(dir, distance)
    controls.target.copy(at)
    controls.update()
    view.value = ''
    redraw()
  }
  function create(source, x, z, copy) {
    finishPreview()
    const id = doc.add(source, x, z, copy)
    if (!id) return notify('已达到 300 个新增物体，请先删除不需要的物体。')
    list()
    select(id)
    notify(copy ? '已复制，可直接拖到新位置' : '已添加，可拖动调整位置')
  }
  function duplicate() {
    if (!selected) return
    const a = item()
    const dist = Math.max(1.2, Math.min(a.width, a.depth) * 0.62)
    const right = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 0)
    create(a.source, round(a.x + dist * right.x), round(a.z + dist * right.z), a)
  }
  function remove() {
    if (!selected) return
    apply({ hidden: true })
    list()
    select(null)
    notify('已删除，可撤销')
  }
  function history(action) {
    finishPreview()
    if (!(action === 'undo' ? doc.canUndo : doc.canRedo)) return
    const id = doc[action]()
    list()
    select(id)
    notify(action === 'undo' ? '已撤销' : '已重做')
  }
  function placing(id) {
    placement = id
    $('#placement').hidden = !id
    if (id) $('#placement span').textContent = '点地面放置' + doc.templates.get(id).name.replace(/ \d+$/, '')
    canvas.classList.toggle('adding', !!id)
  }
  function setRay(e) {
    const r = canvas.getBoundingClientRect()
    v.set(((e.clientX - r.left) * 2) / r.width - 1, 1 - ((e.clientY - r.top) * 2) / r.height)
    cam.updateMatrixWorld()
    ray.setFromCamera(v, cam)
  }
  function pick() {
    model.updateMatrixWorld()
    const hits = ray.intersectObjects(
      [...doc.nodes.values()].filter((obj) => obj.visible),
      true,
    )
    return hits.find((hit) => {
      const mat = hit.object.material
      if (mat.name === 'shade') return false
      if (mat.alphaTest && hit.uv && mat.map?.image?.getContext) {
        const img = mat.map.image
        const u = Math.floor(hit.uv.x * img.width),
          v = Math.floor((1 - hit.uv.y) * img.height)
        return img.getContext('2d').getImageData(u, v, 1, 1).data[3] > mat.alphaTest * 255
      }
      return true
    })
  }
  function cancelPointer(rollback = false) {
    if (!pointer) return
    const p = pointer
    pointer = null
    if (canvas.hasPointerCapture(p.id)) canvas.releasePointerCapture(p.id)
    if (p.move) {
      if (rollback) doc.replace(p.before)
      else if (p.moved) doc.commit(p.before, selected)
      renderFields()
    }
    canvas.classList.remove('moving')
    controls.enabled = true
  }
  function onDown(e) {
    if (!active || e.button !== 0) return
    if (!e.isPrimary || pointer) {
      if (pointer?.move || placement) e.stopImmediatePropagation()
      if (pointer && !pointer.move) pointer.moved = true
      return
    }
    if (document.activeElement instanceof HTMLInputElement) document.activeElement.blur()
    finishPreview()
    setRay(e)
    const hit = placement ? null : pick()
    const id = hit?.object.parent.userData.id
    const move = !!id && id === selected
    pointer = { id: e.pointerId, x: e.clientX, y: e.clientY, hit: id, move, moved: false }
    if (move || placement) {
      controls.enabled = false
      canvas.setPointerCapture(e.pointerId)
      e.stopImmediatePropagation()
      if (move) {
        plane.constant = -hit.point.y
        Object.assign(pointer, { point: hit.point, start: item(), before: doc.snapshot })
      }
    }
  }
  function onMove(e) {
    if (active && !pointer && !placement && e.pointerType === 'mouse' && !e.buttons) {
      const obj = doc.nodes.get(selected)
      setRay(e)
      canvas.classList.toggle(
        'over',
        !!obj && ray.intersectObject(obj, true).some((hit) => hit.object.material.name !== 'shade'),
      )
    }
    const p = pointer
    if (!active || !p || p.id !== e.pointerId) return
    if (!p.moved && Math.hypot(e.clientX - p.x, e.clientY - p.y) < 4) return
    p.moved = true
    if (!p.move) return
    setRay(e)
    const pos = ray.ray.intersectPlane(plane, new T.Vector3())
    if (!pos || Math.abs(ray.ray.direction.y) < 0.025) return
    canvas.classList.add('moving')
    const a = p.start
    const x = limit('x', round(a.x + pos.x - p.point.x)),
      z = limit('z', round(a.z + pos.z - p.point.z))
    const y = limit('y', a.y + groundHeight(x, z) - groundHeight(a.x, a.z))
    doc.change(selected, { x, z, y }, true)
    renderFields()
  }
  function onUp(e) {
    const p = pointer
    if (!active || !p || p.id !== e.pointerId) return
    cancelPointer()
    if (p.moved) return
    if (placement) {
      setRay(e)
      const pos = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), new T.Vector3())
      if (!pos || pos.x < -228 || pos.x > 99 || pos.z < -220 || pos.z > 234)
        return notify('请点校园内的地面，或先切换到俯视图')
      const source = placement
      placing(null)
      create(source, round(pos.x), round(pos.z))
    } else select(p.hit)
  }
  canvas.addEventListener('pointerdown', onDown, true)
  canvas.addEventListener('pointermove', onMove, true)
  canvas.addEventListener('pointerup', onUp, true)
  for (const evt of ['pointercancel', 'lostpointercapture'])
    canvas.addEventListener(evt, (e) => {
      if (pointer?.id === e.pointerId) cancelPointer(true)
    })
  window.addEventListener('blur', () => {
    cancelPointer(true)
    finishPreview()
  })
  window.addEventListener('pagehide', () => {
    cancelPointer()
    finishPreview()
  })

  function menus(which) {
    for (const [id, popup] of [
      ['add', 'addMenu'],
      ['files', 'fileMenu'],
    ]) {
      const open = id === which && $('#' + popup).hidden
      $('#' + popup).hidden = !open
      $('#' + id).setAttribute('aria-expanded', String(open))
    }
  }
  for (const id of ['add', 'files'])
    $('#' + id).onclick = () => {
      placing(null)
      menus(id)
    }
  document.addEventListener('pointerdown', (e) => {
    if (active && !e.target.closest('.menuHolder')) menus()
  })
  for (const [source, title, key] of [
    ['pink', '粉色教学楼', 'cube'],
    ['west', '坡顶教学楼', 'cube'],
    ['guard', '小平房', 'cube'],
    ['tree-1', '树木', 'tree'],
    ['car-2', '轿车', 'car'],
    ['car-1', '越野车', 'car'],
    ['lamp-1', '路灯', 'plus'],
    ['wall', '围墙', 'plan'],
    ['gazebo', '凉亭', 'cube'],
    ['pool', '水池假山', 'plan'],
  ]) {
    const b = document.createElement('button')
    b.dataset.source = source
    b.innerHTML = icon(key) + title
    b.onclick = () => {
      menus()
      placing(source)
    }
    $('#addMenu').append(b)
  }
  for (const el of $$('[data-icon]')) el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon))
  for (const [color, name] of [
    ['#e5ad9d', '浅粉'],
    ['#b95b43', '砖红'],
    ['#f8edda', '米白'],
    ['#d8b262', '暖黄'],
    ['#72a27a', '草绿'],
    ['#729fc5', '浅蓝'],
    ['#505d69', '灰蓝'],
  ]) {
    const b = document.createElement('button')
    b.style.setProperty('--color', color)
    b.dataset.color = color
    b.title = name
    b.setAttribute('aria-label', name)
    b.onclick = () => apply({ color })
    $('#palette label').before(b)
  }
  for (const input of inputs) {
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') input.blur()
      if (e.key === 'Escape') {
        renderFields()
        input.blur()
      }
    })
    input.onchange = () => {
      const key = input.dataset.key
      if (!Number.isFinite(input.valueAsNumber)) return renderFields()
      apply({ [key]: limit(key, round(input.valueAsNumber)) })
    }
  }
  for (const id of ['angle-range', 'paint']) {
    const el = $('#' + id)
    const patch = () => (id === 'paint' ? { color: el.value } : { angle: el.valueAsNumber })
    el.oninput = () => apply(patch(), true)
    el.onchange = () => {
      apply(patch(), true)
      finishPreview()
    }
    el.onblur = finishPreview
  }
  $('#turn').onclick = () => apply({ angle: ((item().angle + 270) % 360) - 180 })
  $('#clear-color').onclick = () => apply({ color: null })
  $('#duplicate').onclick = duplicate
  $('#remove').onclick = remove
  $('#restore-part').onclick = () => {
    const a = item(),
      base = doc.defaults.get(a.source)
    if (a.id === a.source) apply(base)
    else apply({ ...base, id: a.id, x: a.x, y: a.y, z: a.z })
  }
  $('#undo').onclick = () => history('undo')
  $('#redo').onclick = () => history('redo')
  $('#cancel-add').onclick = () => placing(null)
  $('#top-view').onclick = () => fit(true)
  $('#focus-object').onclick = () => fit()
  $('#zoom-out').onclick = () => changeZoom(1.3)
  $('#zoom-in').onclick = () => changeZoom(0.77)
  $('#fold').onclick = () => {
    const collapsed = document.body.classList.toggle('collapsed')
    $('#fold').setAttribute('aria-expanded', String(!collapsed))
    $('#fold').setAttribute('aria-label', collapsed ? '展开属性面板' : '收起属性面板')
    resize()
  }
  view.append(new Option('自由视角', ''))
  for (const i of [10, 7, 9, 11, 1, 0, 3, 8, 4, 5, 2, 6]) view.append(new Option(spots[i][0], i))
  function selectView(i) {
    view.value = i
    choose(i, true)
    const initial = [
      'gate',
      'main',
      'north-4',
      'heshan',
      'track',
      'gym',
      'north-5',
      null,
      'pool',
      'stone',
      'pink',
      'car-1',
    ]
    select(initial[i])
  }
  view.onchange = () => {
    if (view.value) selectView(+view.value)
  }
  objects.onchange = () => {
    placing(null)
    select(objects.value)
    if (selected) fit()
    objects.blur()
  }
  $('#save-plan').onclick = $('#save-copy').onclick = () => {
    menus()
    finishPreview()
    download(new Blob([doc.pack()], { type: 'application/json' }), 'wenchang-layout.json')
    notify('方案已导出，可在其他设备导入')
  }
  $('#read-plan').onclick = () => {
    menus()
    $('#plan-file').click()
  }
  $('#plan-file').onchange = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    try {
      if (file.size > 1024 * 1024) throw Error()
      const text = await file.text()
      if (!active) return
      if (doc.snapshot.size && !confirm('用导入的方案替换当前布局？替换后可撤销。')) return
      doc.load(text, selected)
      list()
      select(null)
      notify('已载入校园方案')
    } catch {
      notify('无法导入，请选择本编辑器导出的 JSON 方案文件')
    }
  }
  $('#clear-plan').onclick = () => {
    menus()
    if (!confirm('恢复初始校园？本机方案将被清除，本次编辑中可撤销。')) return
    doc.load(null, selected)
    list()
    select('pink')
    notify('已恢复初始校园')
  }
  $('#export-glb').onclick = async () => {
    menus()
    if (busy) return
    finishPreview()
    busy = true
    notify('正在导出三维模型…')
    try {
      await exportModel(model)
      notify('模型已导出为 wenchang.glb')
    } catch (e) {
      console.error(e)
      notify('导出失败，请先保存方案文件再重试')
    } finally {
      busy = false
    }
  }
  $('#finish').onclick = exit
  window.addEventListener('keydown', (e) => {
    if (!active) return
    if (pointer) {
      if (e.key === 'Escape') cancelPointer(true)
      return
    }
    if (
      e.target.matches('input,select,textarea') &&
      !((e.metaKey || e.ctrlKey) && e.target.matches('select,input[type=range]'))
    )
      return
    const mod = e.metaKey || e.ctrlKey
    if (e.key === 'Escape') {
      if (placement) placing(null)
      else if (!$('#addMenu').hidden || !$('#fileMenu').hidden) menus()
      else select(null)
    } else if (mod && e.code === 'KeyZ') history(e.shiftKey ? 'redo' : 'undo')
    else if (mod && e.code === 'KeyY') history('redo')
    else if (mod && e.code === 'KeyD') duplicate()
    else if (mod && e.code === 'KeyS') $('#save-plan').click()
    else if (selected && (e.key === 'Backspace' || e.key === 'Delete')) remove()
    else if (selected && e.key === 'f') fit()
    else if (selected && e.key.startsWith('Arrow')) {
      const a = item(),
        step = e.shiftKey ? 1 : 0.1
      const dir = cam.getWorldDirection(new T.Vector3())
      dir.y = 0
      dir.normalize()
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') dir.cross(cam.up)
      dir.multiplyScalar(e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -step : step)
      apply({ x: limit('x', round(a.x + dir.x)), z: limit('z', round(a.z + dir.z)) })
    } else return
    e.preventDefault()
  })
  refresh()
  return {
    get active() {
      return active
    },
    open(i) {
      active = true
      document.body.classList.add('editing')
      controls.enableDamping = false
      resize()
      list()
      selectView(i)
      if (doc.warning) notify(doc.warning)
    },
    close() {
      cancelPointer()
      finishPreview()
      active = false
      menus()
      placing(null)
      guide.visible = false
      document.body.classList.remove('editing')
      controls.enableDamping = true
      resize()
      redraw()
    },
  }
}
