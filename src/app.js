import { editor } from './editor.js'
import { exportModel } from './design.js'
import { follow } from './route.js'
import { waterSurface } from './water.js'
import { groundHeight, drop, laneZ } from './levels.js'
import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { contactShadows } from './occlusion.js'
import { campus } from './site.js'
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)],
  V = T.Vector3,
  PI = Math.PI
const anchors = [
  'gate',
  'courtyard',
  'north',
  'heshan',
  'field',
  'gym',
  'dining',
  'campus',
  'pool',
  'stairs',
  'aerial',
  'lane',
]
const requestedSpot = () => Math.max(0, anchors.indexOf(location.hash.slice(1)))
const spots = [
  ['南校门', '永丰路上的灰石门柱与金色校名', [13.6, 1.76 + drop, -8.96], [14.9, 3.65 + drop, 16], 61],
  ['一号楼', '从南门看红字景石和五层回廊', [9.45, 2.42 + drop, 17.84], [9.16, 7.32, 63], 54],
  ['北校区', '草坪尽头的红色弧墙', [15.3, 2.17 + drop, -74], [-2.9, 5.65 + drop, -154], 45],
  ['鹤山故园', '从中庭回看石碑背面与南校门', [9.38, 3.09, 59.86], [9.1, 3.92, 39], 60],
  ['运动场', '塑胶跑道与双色草坪', [-309, 39, 110], [-147, 7, 137], 49],
  ['体育馆', '从跑道看蓝色折坡屋顶与双侧阶梯', [-185, 1.8, 49], [-92.5, 9.92, 146], 19.15],
  ['食堂', '玻璃圆角与挑檐下的二层外廊', [40.4, 2.32 + drop, -22.4], [64, 4.53 + drop, -49], 46],
  ['全景', '隔路相望的南北校区', [326, 345, 222], [-63, 1, 14], 43],
  ['中庭水池', '下台阶后，水池中央的假山', [21.85, 7.56, 52.14], [9, 1.38, 67], 49],
  ['两侧台阶', '从南门内侧俯瞰景石、台阶和水池', [8.82, 21.83, 22], [9, 0.42, 47.6], 60],
  ['航拍对照', '左侧是中庭，粉楼旁是升旗台和篮球场', [-22.6, 66, -43], [-60, 1.06, 61], 44.2],
  ['校内小路', '沿围墙内的两排车位走向篮球场', [-20.8, 6.91, 23.5], [-53, 3.35, 26.6], 58],
]
const cam = new T.PerspectiveCamera(42, 1, 0.13, 1800),
  scene = new T.Scene(),
  clock = () => performance.now(),
  canvas = $('canvas')
let tour = null,
  editing,
  reflect,
  render,
  renderer,
  controls,
  sun,
  hemi,
  sky,
  model,
  current = 0,
  walk = false,
  anim = null,
  drag = null,
  night = false,
  dirty = true,
  keys = {},
  prev = 0
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  ratio = () => canvas.clientWidth / Math.max(canvas.clientHeight, 1)
const up = new V(0, 1, 0)
const fog = new T.FogExp2(0xe6f1f9, 0.00063)
function lights() {
  scene.fog = fog
  sky = new T.Mesh(
    new T.SphereGeometry(1200, 42, 28),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: { late: { value: 0 } },
      vertexShader:
        'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 dir;uniform float late;
   float rnd(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
   float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rnd(i),rnd(i+vec2(1,0)),f.x),mix(rnd(i+vec2(0,1)),rnd(i+vec2(1,1)),f.x),f.y);}
   void main(){vec3 v=normalize(dir);float h=max(v.y,0.);
    vec3 bot=mix(vec3(.86,.933,.971),vec3(1.,.77,.57),late);
    vec3 top=mix(vec3(.22,.54,.82),vec3(.25,.38,.59),late);
    vec3 co=mix(bot,top,smoothstep(0.,1.,pow(h,.55)));
    vec2 p=v.xz/(h+.042)*2.6;float f=.55*n(p)+.23*n(p*2.3)+.13*n(p*5.)+.08*n(p*13.);
    co=mix(co,mix(vec3(1.),vec3(1.,.83,.66),late),smoothstep(.52,.81,f)*smoothstep(.01,.28,h)*.66);
    co=mix(co,mix(vec3(.76,.801,.81),vec3(.68,.596,.521),late),smoothstep(0.,.19,-v.y));
    gl_FragColor=vec4(pow(co,vec3(1.74)),1.);
    #include <colorspace_fragment>
    }`,
    }),
  )
  sky.renderOrder = -99
  scene.add(sky)
  hemi = new T.HemisphereLight()
  sun = new T.DirectionalLight()
  scene.add(hemi, sun, sun.target)
  sun.castShadow = true
  const size = Math.min(renderer.capabilities.maxTextureSize, innerWidth < 700 ? 2048 : 4096)
  sun.shadow.mapSize.set(size, size)
  sun.shadow.camera.near = 1
  sun.shadow.camera.far = 1350
  sun.shadow.normalBias = 0.022
  sun.shadow.bias = -0.000028
  lighting()
}
function lighting() {
  const back = current === 2 || current === 3 || current === 7 || current === 6
  hemi.color.set(night ? 0xffe0d3 : 0xd1e2ff)
  hemi.groundColor.set(night ? 0xc39989 : 0xdcc4ac)
  hemi.intensity = night ? 1.57 : 1.72
  sun.color.set(night ? 0xffb164 : 0xfff6e8)
  sun.intensity = night ? 3.76 : 3.56
  fog.color.set(night ? 0xfad3ac : 0xe7f1f5)
  sky.material.uniforms.late.value = +night
  lightDir.set(
    night ? -418 : current === 1 ? 454 : current === 5 ? -271 : 347,
    night ? 167 : 431,
    back ? 356 : -297,
  )
  focusShadow()
}
let lastShadow = new V(999, 999, 999),
  lastSpan = 0
const lightDir = new V()
function focusShadow() {
  if (!sun || !controls) return
  const tgt = walk ? cam.position : controls.target,
    dist = cam.position.distanceTo(tgt)
  const span = walk ? 89 : dist < 85 ? 93 : dist < 190 ? 165 : 380
  const ctr = walk ? cam.position.clone().addScaledVector(cam.getWorldDirection(new V()), 31) : tgt.clone()
  ctr.y = 0
  sun.target.position.copy(ctr)
  sun.position.copy(ctr).add(lightDir)
  Object.assign(sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span })
  sun.shadow.camera.updateProjectionMatrix()
  lastShadow.copy(ctr)
  lastSpan = span
  renderer.shadowMap.needsUpdate = true
  dirty = true
}
function targetPose(i) {
  const a = spots[i],
    eye = new V(...a[2]),
    at = new V(...a[3])
  let fov = a[4]
  if (i === 5) {
    // Frame both stepped gables and the whole terrace in a narrow viewport.
    fov = (2 * Math.atan(Math.tan((fov * PI) / 360) * Math.max(1, 1.49 / ratio())) * 180) / PI
  } else if (i === 10 && ratio() < 1.3) {
    // Keep both roofs and both parking rows in the portrait crop.
    eye.set(-32, 75, -21)
    at.set(-46, 0, 57)
    fov = Math.min(82, 55 / Math.pow(ratio(), 0.4))
  } else if (ratio() < 1.3) {
    let r = clamp(1.3 / ratio(), 1, 3.2)
    if (i === 7 && r > 1.62) {
      eye.set(-132, 511, 376)
      at.set(-68, 0, 56)
    }
    if (i === 7 || i === 4)
      eye
        .sub(at)
        .multiplyScalar(1 + (r - 1) * (i === 7 && r > 1.62 ? 0.58 : 0.72))
        .add(at)
    else fov = Math.min(83, fov * Math.pow(r, 0.76))
    if (i === 8 || i === 9)
      eye
        .sub(at)
        .multiplyScalar(1 + Math.min(0.42, (r - 1) * 0.22))
        .add(at)
    if (i === 3) {
      eye.y += Math.min(1, (r - 1) * 0.6)
      eye.z += Math.min(3.95, (r - 1) * 2.2)
      at.y -= 0.52
    }
    if (i === 0) at.x -= Math.min(3.3, (r - 1) * 1.77)
  }
  return { eye, at, fov }
}
function choose(i, instant = false) {
  if (tour !== null) endTour()
  if (walk) setWalk(false)
  current = i
  const target = targetPose(i)
  $$('#places button').forEach((b) => b.setAttribute('aria-pressed', String(i === Number(b.dataset.spot))))
  $('#current').textContent = spots[i][0]
  $('#caption').textContent = spots[i][1]
  const dist = target.eye.distanceTo(cam.position)
  const a = cam.getWorldDirection(new V()),
    b = target.at.clone().sub(target.eye).normalize()
  const yaw = Math.atan2(a.x, a.z),
    dy = Math.atan2(b.x, b.z) - yaw
  anim = {
    reverse: a.dot(b) < -0.48,
    yaw,
    sweep: Math.atan2(Math.sin(dy), Math.cos(dy)),
    pitch: Math.asin(a.y),
    endPitch: Math.asin(b.y),
    from: cam.position.clone(),
    at: controls.target.clone(),
    fov: cam.fov,
    to: target,
    t: clock(),
    len: instant || matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : clamp(900 + dist * 3, 1040, 2000),
    hop: dist > 48 ? Math.min(130, dist * 0.46) : dist > 16 ? Math.min(10, dist * 0.24) : 0,
  }
  controls.enabled = false
  if (instant) travel(clock() + 5)
  dirty = true
}
function travel(now) {
  const f = anim,
    t = clamp((now - f.t) / f.len, 0, 1),
    s = t * t * (3 - 2 * t)
  cam.position.lerpVectors(f.from, f.to.eye, s)
  cam.position.y += f.hop * Math.sin(PI * s)
  if (f.reverse) {
    const yaw = f.yaw + f.sweep * s,
      pitch = f.pitch + (f.endPitch - f.pitch) * s
    const look = new V(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch))
    const d = f.from.distanceTo(f.at) * (1 - s) + f.to.eye.distanceTo(f.to.at) * s
    controls.target.copy(cam.position).addScaledVector(look, d)
    controls.target.y -= f.hop * Math.sin(PI * s)
  } else controls.target.lerpVectors(f.at, f.to.at, s)
  cam.fov = f.fov + (f.to.fov - f.fov) * s
  cam.updateProjectionMatrix()
  cam.lookAt(controls.target)
  dirty = true
  if (t >= 1) {
    anim = null
    controls.enabled = true
    controls.update()
    lighting()
  }
}
function walkMove(forward, side) {
  const v = cam.getWorldDirection(new V())
  v.y = 0
  v.normalize()
  cam.position.addScaledVector(v, forward).addScaledVector(v.cross(up), side)
  cam.position.x = clamp(cam.position.x, -227, 97)
  cam.position.z = clamp(cam.position.z, -218, 231)
  cam.position.y = 1.78 + groundHeight(cam.position.x, cam.position.z)
  dirty = true
}
function setWalk(on) {
  if (tour !== null) endTour()
  if (on === walk) return
  anim = null
  walk = on
  controls.enabled = !on
  document.body.classList.toggle('walking', on)
  $('#walk').setAttribute('aria-pressed', String(on))
  $('#walk span').textContent = on ? '退出步行' : '步行'
  if (on) {
    if (cam.position.y > 20 && current !== 9 && current !== 10 && current !== 11) {
      if (current === 4) cam.position.set(-200, 1.78, 97)
      else cam.position.set(10, 1.78, -5)
    }
    const v = cam.getWorldDirection(new V())
    if (current === 7) v.set(0, 0, 1)
    if ((current === 10 || current === 11) && cam.position.y > 4) {
      cam.position.set(-22, 1.78, laneZ)
      v.set(-1, 0, 0)
    }
    if (current === 9 && cam.position.y > 7) {
      cam.position.set(-2.4, 1.78 + drop, 32.8)
      v.set(0, 0, 1)
    }
    if (current === 0 && cam.position.z < 4 && Math.abs(cam.position.x - 12) < 3)
      v.set(9.6 - cam.position.x, 0, 12 - cam.position.z)
    if (current === 4) v.set(0.85, 0, 0.54)
    cam.position.y = 1.78 + groundHeight(cam.position.x, cam.position.z)
    v.y = 0
    v.normalize()
    cam.lookAt(v.add(cam.position))
    cam.fov = 67
    cam.updateProjectionMatrix()
  } else {
    keys = {}
    drag = null
    controls.target.copy(cam.position).addScaledVector(cam.getWorldDirection(new V()), 15)
    controls.target.y = Math.max(0.2, controls.target.y)
    controls.update()
  }
  focusShadow()
  dirty = true
}
function gaze(dx, dy) {
  const e = new T.Euler().setFromQuaternion(cam.quaternion, 'YXZ')
  e.y -= dx * 0.0038
  e.x = clamp(e.x - dy * 0.0038, -1.43, 1.43)
  e.z = 0
  cam.quaternion.setFromEuler(e)
  dirty = true
}
function changeZoom(mult) {
  if (tour !== null) endTour()
  if (walk) {
    walkMove(mult < 1 ? 2 : -2, 0)
    return
  }
  if (anim) return
  cam.position.sub(controls.target).multiplyScalar(mult).add(controls.target)
  controls.update()
  focusShadow()
}
function startTour() {
  choose(0, true)
  tour = clock()
  controls.enabled = false
  cam.fov = ratio() < 0.95 ? 84 : 67
  cam.updateProjectionMatrix()
  $$('#places button').forEach((b) => b.setAttribute('aria-pressed', 'false'))
  $('#tour').setAttribute('aria-pressed', 'true')
  $('#tour span').textContent = '停止'
  $('#current').textContent = '南门导览'
  $('#caption').textContent = '进南门，绕过景石，沿左侧台阶下到水池'
  if (location.protocol === 'https:' && location.hash !== '#export') history.replaceState(null, '', '#tour')
}
function endTour() {
  if (tour === null) return
  tour = null
  current = cam.position.z > 45 ? 8 : cam.position.z > 28 ? 9 : cam.position.z > 14 ? 1 : 0
  $('#tour').setAttribute('aria-pressed', 'false')
  $('#tour span').textContent = '导览'
  $('#current').textContent = spots[current][0]
  $('#caption').textContent = spots[current][1]
  $$('#places button').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.spot) === current)))
  if (location.protocol === 'https:' && location.hash === '#tour')
    history.replaceState(null, '', '#' + anchors[current])
  controls.enabled = true
  controls.update()
  focusShadow()
}
function stop() {
  if (tour !== null) endTour()
  if (!anim) return
  anim = null
  controls.enabled = true
  controls.update()
  focusShadow()
}
function setup() {
  const order = [0, 1, 9, 3, 8, 10, 11, 4, 5, 2, 6, 7]
  for (const i of order) {
    const [label] = spots[i]
    const btn = document.createElement('button')
    btn.dataset.spot = i
    btn.innerText = label
    btn.onclick = () => {
      if (location.protocol === 'https:' && location.hash !== '#export') {
        history.replaceState(null, '', '#' + anchors[i])
      }
      choose(i)
    }
    $('#places').append(btn)
  }
  $('#tour').onclick = () => (tour !== null ? endTour() : startTour())
  $('#sun').onclick = () => {
    night = !night
    lighting()
    $('#sun span').innerText = night ? '日光' : '夕照'
    $('#sun').setAttribute('aria-pressed', String(night))
  }
  $('#walk').onclick = () => setWalk(!walk)
  $('#reset').onclick = () => choose(current)
  $('#plus').onclick = () => changeZoom(0.77)
  $('#minus').onclick = () => changeZoom(1.3)
  $('#info').onclick = () => {
    endTour()
    $('dialog').showModal()
    keys = {}
  }
  $('#close').onclick = () => $('dialog').close()
  $('dialog').onclick = (e) => {
    if (e.target === $('dialog')) e.target.close()
  }
  window.addEventListener('keydown', (e) => {
    if ($('dialog').open || editing?.active) return
    if (e.key === 'Escape') setWalk(false)
    if (e.code === 'KeyH' && !e.repeat) document.body.classList.toggle('clean')
    if (e.code === 'KeyR') choose(current)
    if (e.code === 'KeyF' && !e.repeat) setWalk(!walk)
    if (/^(Key[WASD]|Arrow)/.test(e.code)) {
      e.preventDefault()
      if (!walk) setWalk(true)
      keys[e.code] = true
    }
  })
  window.addEventListener('keyup', (e) => (keys[e.code] = false))
  window.addEventListener('blur', () => {
    keys = {}
    drag = null
  })
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      stop()
      if (walk) {
        canvas.setPointerCapture(e.pointerId)
        drag = { x: e.clientX, y: e.clientY }
      }
    },
    true,
  )
  canvas.addEventListener('pointermove', (e) => {
    if (!walk || !drag) return
    gaze(e.clientX - drag.x, e.clientY - drag.y)
    drag = { x: e.clientX, y: e.clientY }
  })
  canvas.addEventListener('pointerup', () => (drag = null))
  canvas.addEventListener('pointercancel', () => (drag = null))
  canvas.addEventListener(
    'wheel',
    (e) => {
      stop()
      if (walk) {
        e.preventDefault()
        walkMove(-Math.sign(e.deltaY) * 0.91, 0)
      }
    },
    { capture: true, passive: false },
  )
  for (const b of $$('#pad button')) {
    b.onpointerdown = (e) => {
      e.preventDefault()
      b.setPointerCapture(e.pointerId)
      keys[b.dataset.key] = true
    }
    b.onlostpointercapture = b.onpointerup = b.onpointercancel = () => (keys[b.dataset.key] = false)
  }
  window.addEventListener('resize', () => {
    resize()
    if (!walk && tour === null && !editing?.active) choose(current, true)
    dirty = true
  })
}
function resize() {
  dirty = true
  const w = canvas.clientWidth,
    h = Math.max(1, canvas.clientHeight)
  renderer.setPixelRatio(Math.min(2, devicePixelRatio, Math.max(1, Math.sqrt(3320000 / (w * h)))))
  renderer.setSize(w, h, false)
  cam.aspect = w / h
  cam.updateProjectionMatrix()
}
function tick(now) {
  requestAnimationFrame(tick)
  const dt = clamp((now - prev) / 1000, 0, 0.065)
  prev = now
  if (tour !== null) {
    if (follow(now - tour, cam, controls.target)) endTour()
    dirty = true
  } else if (anim) travel(now)
  else if (walk) {
    const fw = !!(keys.KeyW || keys.ArrowUp) - !!(keys.KeyS || keys.ArrowDown),
      sd = !!(keys.KeyD || keys.ArrowRight) - !!(keys.KeyA || keys.ArrowLeft)
    if (fw || sd) walkMove(dt * fw * 6.5, dt * sd * 6.5)
  } else if (controls.update()) dirty = true
  if (!dirty) return
  if (cam.position.y < 0.55) cam.position.y = 0.55
  if (!anim && !walk && controls.target.distanceTo(lastShadow) > lastSpan * 0.63) focusShadow()
  if (walk && cam.position.distanceTo(lastShadow) > 55) focusShadow()
  // Raise the near clip at altitude to keep painted lines and turf layers distinct.
  const near = clamp(cam.position.y * 0.081, 0.15, 48)
  if (cam.near !== near) {
    cam.near = near
    cam.updateProjectionMatrix()
  }
  fog.density = 0.00016 + 0.00118 / (1 + (cam.position.y / 66) ** 2)
  sky.position.copy(cam.position)
  reflect(cam)
  render(scene, cam)
  dirty = false
}
async function start() {
  await document.fonts.load('140px Ma')
  renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' })
  const desktop = matchMedia('(pointer:fine)').matches && innerWidth > 700
  render = desktop ? contactShadows(renderer) : (s, c) => renderer.render(s, c)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.type = T.PCFSoftShadowMap
  resize()
  controls = new OrbitControls(cam, canvas)
  controls.enableDamping = true
  controls.dampingFactor = 0.14
  controls.maxPolarAngle = PI * 0.57
  controls.minDistance = 0.45
  controls.maxDistance = 1650
  controls.zoomToCursor = true
  controls.addEventListener('change', () => (dirty = true))
  controls.addEventListener('end', () => {
    if (!walk) focusShadow()
  })
  lights()
  model = campus()
  scene.add(model)
  reflect = waterSurface(renderer, model, scene)
  setup()
  function updateHash(hash) {
    if (location.protocol === 'https:' || location.protocol === 'http:') history.replaceState(null, '', '#' + hash)
    else if (location.hash === '#edit' && hash !== 'edit') location.replace('#' + hash)
  }
  function exit() {
    editing.close()
    updateHash(anchors[current])
    choose(current, true)
  }
  editing = editor({
    model,
    scene,
    cam,
    controls,
    canvas,
    redraw: focusShadow,
    resize,
    changeZoom,
    spots,
    choose,
    exit,
  })
  function enter(i) {
    stop()
    if (walk) setWalk(false)
    keys = {}
    document.body.classList.remove('clean')
    editing.open(i)
  }
  $('#edit').onclick = () => {
    updateHash('edit')
    enter(current === 0 ? 10 : current)
  }
  function loadAnchor(initial = false) {
    if (location.hash === '#edit') return enter(10)
    if (editing.active) editing.close()
    if (location.hash === '#tour' && !matchMedia('(prefers-reduced-motion: reduce)').matches) startTour()
    else choose(requestedSpot(), initial)
  }
  loadAnchor(true)
  window.addEventListener('hashchange', () => loadAnchor())
  tick(clock())
  $('#loader').hidden = true
  document.documentElement.dataset.ready = 'true'
  if (location.hash === '#export') window.exportCampus = () => exportModel(model)
}
start().catch((e) => {
  console.error(e)
  $('#loader').innerText = '加载失败，请使用支持 WebGL 2 的浏览器打开。'
})
