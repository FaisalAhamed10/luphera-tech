/* LUPHERA — interactive Three.js globe.
   Hover: dots bulge out & glow under the cursor · Drag: spin the globe · Click: shockwave ripple */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';

export default function init(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  const COARSE = matchMedia('(pointer: coarse)').matches, PR = Math.min(devicePixelRatio, COARSE ? 1.25 : 1.75); r.setPixelRatio(PR);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 1, .1, 100);
  cam.position.z = 10;
  const grp = new THREE.Group(); scene.add(grp);

  // fibonacci sphere of dots
  const N = COARSE ? 1800 : 4200, RAD = 3.3, pos = new Float32Array(N * 3), rnd = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const t = Math.acos(1 - 2 * (i + .5) / N), p = Math.PI * (1 + 5 ** .5) * i;
    pos.set([RAD * Math.sin(t) * Math.cos(p), RAD * Math.cos(t), RAD * Math.sin(t) * Math.sin(p)], i * 3); rnd[i] = Math.random();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('rnd', new THREE.BufferAttribute(rnd, 1));
  const U = {
    uTime: { value: 0 }, uMouse: { value: new THREE.Vector3(99, 99, 99) }, uHover: { value: 0 },
    uRipO: { value: new THREE.Vector3() }, uRipT: { value: 9 }, uPR: { value: PR },
    uC1: { value: new THREE.Color() }, uC2: { value: new THREE.Color() }, uAlpha: { value: 1 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false,
    vertexShader: `
      uniform float uTime,uHover,uRipT,uPR; uniform vec3 uMouse,uRipO; attribute float rnd; varying float vM; varying float vF;
      void main(){
        vec4 wp = modelMatrix*vec4(position,1.);
        vec3 c = (modelMatrix*vec4(0.,0.,0.,1.)).xyz; vec3 n = normalize(wp.xyz-c);
        float d = distance(wp.xyz,uMouse);
        float f = smoothstep(2.2,0.,d)*uHover;
        wp.xyz += n*(f*1.1 + sin(uTime*1.6+rnd*6.28)*.035);
        float rw = uRipT*5.; float rd = distance(wp.xyz,uRipO);
        float rip = exp(-pow(rd-rw,2.)*3.)*exp(-uRipT*1.2);
        wp.xyz += n*rip*.8;
        vM = clamp(f+rip,0.,1.);
        vec4 mv = viewMatrix*wp; vF = smoothstep(-4.,2.,(wp.z-c.z));
        gl_PointSize = (3.2+rnd*1.6)*(1.+vM*1.8)*uPR*(10./-mv.z);
        gl_Position = projectionMatrix*mv;
      }`,
    fragmentShader: `
      uniform vec3 uC1,uC2; uniform float uAlpha; varying float vM; varying float vF;
      void main(){ float d=length(gl_PointCoord-.5); if(d>.5) discard;
        float a = smoothstep(.5,.15,d)*(.25+.75*vF)*uAlpha;
        gl_FragColor = vec4(mix(uC1,uC2,vM),a*(1.+vM)); }`,
  });
  const globe = new THREE.Points(g, mat); grp.add(globe);

  // orbit rings + satellites
  const ringMat = new THREE.MeshBasicMaterial({ color: '#a855f7', transparent: true, opacity: .7 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(4.3, .012, 8, 200), ringMat); ring.rotation.x = 1.3; grp.add(ring);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(5, .008, 8, 200), ringMat.clone()); ring2.material.opacity = .3; ring2.rotation.set(1.1, .5, 0); grp.add(ring2);
  const sat = new THREE.Mesh(new THREE.SphereGeometry(.09, 16, 16), new THREE.MeshBasicMaterial({ color: '#e879f9' })); ring.add(sat);
  const sat2 = sat.clone(); ring2.add(sat2);

  // pixel cubes (logo motif)
  const box = new THREE.BoxGeometry(.16, .16, .16), cubes = [];
  const cm = new THREE.MeshBasicMaterial({ color: '#8b5cf6', transparent: true, opacity: .5 });
  for (let i = 0; i < 18; i++) {
    const m = new THREE.Mesh(box, cm); m.position.set(-8 + Math.random() * 7, -4 + Math.random() * 8, -6 + Math.random() * 2);
    m.userData.s = .2 + Math.random() * .5; m.scale.setScalar(.6 + Math.random()); scene.add(m); cubes.push(m);
  }

  // theme-aware colours
  const theme = () => {
    const light = document.documentElement.dataset.theme === 'light';
    U.uC1.value.set(light ? '#7c3aed' : '#a78bfa'); U.uC2.value.set(light ? '#c026d3' : '#ffffff'); U.uAlpha.value = light ? .9 : 1; cm.opacity = light ? .18 : .5;
  };
  theme(); new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight, mob = w < 960;
    r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    grp.position.set(mob ? 1.5 : 4.4, mob ? -3.4 : 0, 0); grp.scale.setScalar(mob ? .55 : .78);
  };
  size(); addEventListener('resize', size);

  // interaction
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), sph = new THREE.Sphere(), hit = new THREE.Vector3();
  let hover = 0, inside = false, drag = false, lx = 0, ly = 0, vx = 0, vy = .0025, mx = 0, my = 0;
  const pick = e => {
    const b = canvas.getBoundingClientRect(); ndc.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1);
    mx = ndc.x; my = ndc.y; ray.setFromCamera(ndc, cam);
    sph.set(grp.position, RAD * grp.scale.x * 1.05);
    return ray.ray.intersectSphere(sph, hit);
  };
  addEventListener('pointermove', e => {
    inside = !!pick(e); if (inside) U.uMouse.value.copy(hit);
    if (drag) { vy = (e.clientX - lx) * .0009; vx = (e.clientY - ly) * .0009; lx = e.clientX; ly = e.clientY; }
  }, { passive: true });
  canvas.addEventListener('pointerdown', e => { drag = e.pointerType !== 'touch'; lx = e.clientX; ly = e.clientY; if (pick(e)) { U.uRipO.value.copy(hit); U.uRipT.value = 0; } });
  addEventListener('pointerup', () => drag = false);

  let run = true, raf, last = performance.now();
  const loop = now => {
    const dt = Math.min((now - last) / 1000, .05); last = now; U.uTime.value += dt; U.uRipT.value += dt;
    hover += ((inside ? 1 : 0) - hover) * .08; U.uHover.value = hover;
    if (!drag) { vy += (.0025 - vy) * .02; vx *= .95; }
    globe.rotation.y += vy; globe.rotation.x = THREE.MathUtils.clamp(globe.rotation.x + vx, -.6, .6);
    ring.rotation.z += .004; ring2.rotation.z -= .003;
    const t = U.uTime.value; sat.position.set(Math.cos(t * .8) * 4.3, Math.sin(t * .8) * 4.3, 0); sat2.position.set(Math.cos(-t * .5) * 5, Math.sin(-t * .5) * 5, 0);
    cubes.forEach(c => { c.position.x += c.userData.s * .006; c.rotation.x = c.rotation.y = t * c.userData.s; if (c.position.x > 0) c.position.x = -9; });
    cam.position.x += (mx * .6 - cam.position.x) * .03; cam.position.y += (my * .4 - cam.position.y) * .03; cam.lookAt(0, 0, 0);
    r.render(scene, cam); raf = requestAnimationFrame(loop);
  };
  const toggle = on => { if (on && !run) { run = true; last = performance.now(); raf = requestAnimationFrame(loop); } else if (!on && run) { run = false; cancelAnimationFrame(raf); } };
  new IntersectionObserver(([e]) => toggle(e.isIntersecting)).observe(canvas);
  document.addEventListener('visibilitychange', () => toggle(!document.hidden));
  raf = requestAnimationFrame(loop);
  canvas.style.opacity = 0; canvas.style.transition = 'opacity 1.4s'; requestAnimationFrame(() => canvas.style.opacity = 1);
}
