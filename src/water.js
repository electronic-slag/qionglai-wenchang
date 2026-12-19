import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { Vector3, Group } from 'three'

// Keep a solid, portable copy of the water in the GLB. In the browser the
// same outline receives the reflection of the actual rockery and gallery.
export function waterSurface(renderer, model, scene) {
  const group = model.children.find((o) => o.userData.id === 'pool')
  const pool = group.children.find((o) => o.material.name === 'water')
  if (!pool || !renderer.extensions.has('EXT_color_buffer_float')) return () => {}
  const size = innerWidth < 700 ? 384 : 768
  const geom = pool.geometry.clone()
  const center = new Vector3()
  geom.computeBoundingBox()
  geom.boundingBox.getCenter(center)
  geom.translate(-center.x, -center.y, -center.z)
  geom.rotateX(Math.PI / 2)
  const mirror = new Reflector(geom, {
    textureWidth: size,
    textureHeight: size,
    multisample: 0,
    clipBias: 0.0002,
    shader: {
      name: 'Courtyard reflection',
      uniforms: Reflector.ReflectorShader.uniforms,
      vertexShader: `
       uniform mat4 textureMatrix;
       varying vec4 uvScreen;
       varying vec3 world;
       varying vec2 p;
       void main(){
        p=position.xy;
        uvScreen=textureMatrix*vec4(position,1.);
        world=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
       }`,
      fragmentShader: `
       uniform sampler2D tDiffuse;
       varying vec4 uvScreen;
       varying vec3 world;
       varying vec2 p;
       void main(){
         vec3 eye=normalize(cameraPosition-world);
         float a=sin(33.*p.y+3.7*sin(4.3*p.x+1.8*p.y)+1.68*sin(9.*p.y+3.9*p.x));
         float b=cos(27.*p.x+34.9*p.y+7.*cos(2.4*p.x-p.y));
         float c=sin(p.y*11.4+cos(p.x*2.8+p.y*4.8));
         vec2 shift=vec2(a+b*.46,c*.85+b*.41+a*.57);
         vec3 reflected=texture2D(tDiffuse,uvScreen.xy/uvScreen.w+shift*.0035).rgb;
         float fresnel=pow(1.-abs(eye.y),2.8);
         float shore=min(8.2-abs(p.x),5.35-abs(p.y));
         float depth=smoothstep(.015,.62,shore)*smoothstep(.68,1.26,length(p/vec2(4.,2.1)));
         vec3 water=mix(vec3(.017,.079,.074),vec3(.037,.232,.242),depth);
         vec3 rgb=mix(water,reflected,(.3+.43*fresnel)*(.91+a*.08));
         rgb+=.009*(a+b+c)+.052*pow(max(0.,(a+b+c)*.333),9.);
         gl_FragColor=vec4(rgb,1.);
         #include <colorspace_fragment>
       }`,
    },
  })
  mirror.rotation.x = -Math.PI / 2
  mirror.position.copy(center)
  // Keep the dynamic mirror out of the exportable model.
  const parent = new Group()
  scene.add(parent)
  parent.add(mirror)
  const pos = new Vector3()
  return (camera) => {
    parent.position.copy(group.position)
    parent.quaternion.copy(group.quaternion)
    parent.scale.copy(group.scale)
    const near = group.visible && camera.position.distanceTo(mirror.getWorldPosition(pos)) < 70
    mirror.visible = near
    pool.visible = !near
  }
}
