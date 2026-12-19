import * as T from 'three'

// Small-scale contact shadows from the depth buffer, at desktop resolutions.
// Sample the nearest continuous surface on either side of each pixel to
// avoid projecting a dark fringe onto the sky around railings and foliage.
export function contactShadows(renderer) {
  const vp = new T.Vector2()
  const target = new T.WebGLRenderTarget(8, 8, {
    depthTexture: new T.DepthTexture(8, 8, T.UnsignedIntType),
    colorSpace: T.SRGBColorSpace,
    samples: Math.min(renderer.capabilities.maxSamples, 4),
  })
  const pass = new T.Scene(),
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const u = {
    beauty: { value: target.texture },
    depthTex: { value: target.depthTexture },
    size: { value: vp },
    clip: { value: new T.Vector2() },
    slope: { value: new T.Vector2() },
  }
  const mat = new T.ShaderMaterial({
    uniforms: u,
    depthWrite: false,
    depthTest: false,
    vertexShader: 'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `
   varying vec2 st;
   uniform sampler2D beauty,depthTex;
   uniform vec2 size,clip,slope;
   vec3 positionAt(vec2 s){
    float z=texture2D(depthTex,s).r;
    float d=clip.x*clip.y/(clip.y-(clip.y-clip.x)*z);
    return vec3((s*2.-1.)*slope,-1.)*d;
   }
   vec3 tangentAt(vec3 p,vec2 off){
    vec3 a=positionAt(st+off)-p,b=p-positionAt(st-off);
    return abs(a.z)<abs(b.z)?a:b;
   }
   void main(){
    vec3 p=positionAt(st);
    vec3 rgb=texture2D(beauty,st).rgb;
    if(-p.z<clip.y*.995){
     vec3 dx=tangentAt(p,vec2(1./size.x,0.));
     vec3 dy=tangentAt(p,vec2(0.,1./size.y));
     vec3 N=normalize(cross(dx,dy));
     float radius=clamp(.65-.025*p.z,.72,7.);
     float span=clamp(radius*size.y/(-p.z*slope.y*2.),5.,72.);
     float a=6.2832*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
     vec2 v=vec2(cos(a),sin(a));
     float occ=0.;
     for(int i=0;i<18;i++){
      v=mat2(-.73737,.67549,-.67549,-.73737)*v;
      float j=(float(i)+.5)/18.;
      vec3 d=positionAt(st+round(v*(1.6+j*j*span))/size)-p;
      float L=max(.001,length(d));
      occ+=max(0.,dot(N,d)/L-.075)*(1.-smoothstep(.15,1.,L/radius));
     }
     rgb*=clamp(1.-occ*.126,.42,1.);
    }
    gl_FragColor=vec4(rgb,1.);
    #include <colorspace_fragment>
   }`,
  })
  pass.add(new T.Mesh(new T.PlaneGeometry(2, 2), mat))
  return (scene, camera) => {
    renderer.getDrawingBufferSize(vp)
    target.setSize(vp.x, vp.y)
    renderer.setRenderTarget(target)
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
    u.clip.value.set(camera.near, camera.far)
    u.slope.value.set(1 / camera.projectionMatrix.elements[0], 1 / camera.projectionMatrix.elements[5])
    renderer.render(pass, cam)
  }
}
