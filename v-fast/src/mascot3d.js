/* v-fast/src/mascot3d.js -> v-fast/mascot3d.min.js with `npm run build:mascot` (three.js bundled, tree-shaken).
   After a rebuild, put the new file hash into V3D in v-fast/mascot.js.
   The assistant character in real-time 3D: a fluffy sand-coloured critter with big round ears,
   small white feathered wings and a headset with a lime mic (it is the site's voice assistant).
   Fur is shell-textured (layers of the same mesh pushed out along the normals, thinned by noise).
   It reads its state from the #botFab button that mascot.js drives:
   - inline --flap (seconds per wing beat; short while flying), --tilt is applied by CSS on the canvas
   - .is-listen: head tilts, the mic and the ear cups glow
   - .is-talk: the mouth moves
   It looks at the pointer, blinks, breathes, and pauses when the tab is hidden or it is off screen. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, SphereGeometry, TorusGeometry, CylinderGeometry,
  TubeGeometry, CatmullRomCurve3, Vector3, MeshPhongMaterial, MeshBasicMaterial, ShaderMaterial, DataTexture,
  RGBAFormat, RepeatWrapping, NearestFilter, AmbientLight, DirectionalLight, Color, DoubleSide, SRGBColorSpace
} from "three";

export function mount(host, opts) {
  opts = opts || {};
  const reduce = !!opts.reduced;
  const canvas = document.createElement("canvas");
  canvas.className = "masc__gl";
  canvas.setAttribute("aria-hidden", "true");
  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  } catch (e) { return null; }
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  const scene = new Scene();
  const cam = new PerspectiveCamera(28, 1, 0.1, 50);
  cam.position.set(0, 0.15, 8.2);
  cam.lookAt(0, -0.05, 0);

  scene.add(new AmbientLight(0xffffff, 0.75));
  const key = new DirectionalLight(0xfff4e6, 1.6); key.position.set(2.5, 3.5, 4); scene.add(key);
  const rim = new DirectionalLight(0xd8ff00, 0.5); rim.position.set(-3, 1.5, -2.5); scene.add(rim);
  const LIGHT = new Vector3(2.5, 3.5, 4).normalize();

  /* ---------- fur ---------- */
  const N = 128, data = new Uint8Array(N * N * 4);
  for (let i = 0; i < N * N; i++) { const v = Math.random(); data[i * 4] = v * 255; data[i * 4 + 1] = Math.random() * 255; data[i * 4 + 2] = 0; data[i * 4 + 3] = 255; }
  const noise = new DataTexture(data, N, N, RGBAFormat);
  noise.wrapS = noise.wrapT = RepeatWrapping; noise.magFilter = noise.minFilter = NearestFilter; noise.needsUpdate = true;

  const furVert = `
    uniform float uLayer; uniform float uLen; uniform float uTime; uniform vec3 uGrav;
    varying vec2 vUv; varying vec3 vN; varying vec3 vObjN;
    void main() {
      vUv = uv; vObjN = normal;
      vN = normalize(normalMatrix * normal);
      vec3 p = position + normal * uLen * uLayer;
      p += uGrav * pow(uLayer, 2.0) * uLen;
      p.x += sin(uTime * 1.3 + position.y * 3.0) * 0.012 * uLayer;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    }`;
  const furFrag = `
    uniform sampler2D uNoise; uniform float uLayer; uniform vec3 uBase; uniform vec3 uTip; uniform vec3 uBelly;
    uniform float uBellyAmt; uniform vec2 uDensity; uniform vec3 uLight; uniform float uFirst;
    varying vec2 vUv; varying vec3 vN; varying vec3 vObjN;
    void main() {
      float n = texture2D(uNoise, vUv * uDensity).r;
      if (uFirst < 0.5 && n < uLayer * 0.92 + 0.08) discard;
      float belly = uBellyAmt * smoothstep(0.25, 0.85, vObjN.z) * smoothstep(0.35, -0.55, vObjN.y);
      vec3 col = mix(uBase, uBelly, belly);
      col = mix(col * 0.55, mix(col, uTip, 0.45), uLayer);
      float lam = max(dot(normalize(vN), uLight), 0.0);
      float rimL = pow(1.0 - max(vN.z, 0.0), 2.5);
      col *= 0.62 + 0.55 * lam;
      col += vec3(0.85, 1.0, 0.0) * rimL * 0.12 * uLayer;
      gl_FragColor = vec4(col, 1.0);
      #include <colorspace_fragment>
    }`;
  const furry = [];
  function fur(geo, o) {
    const g = new Group();
    const layers = o.layers || 14;
    for (let i = 0; i < layers; i++) {
      const m = new ShaderMaterial({
        vertexShader: furVert, fragmentShader: furFrag,
        uniforms: {
          uLayer: { value: i / (layers - 1) }, uLen: { value: o.len || 0.09 }, uTime: { value: 0 },
          uGrav: { value: new Vector3(0, -0.35, 0) }, uNoise: { value: noise },
          uBase: { value: new Color(o.base || 0xc9a274) }, uTip: { value: new Color(o.tip || 0xf4e3c3) },
          uBelly: { value: new Color(o.belly || 0xf6ead6) }, uBellyAmt: { value: o.bellyAmt || 0 },
          uDensity: { value: o.density || [3, 3] }, uLight: { value: LIGHT }, uFirst: { value: i === 0 ? 1 : 0 }
        }
      });
      const mesh = new Mesh(geo, m);
      mesh.renderOrder = i;
      g.add(mesh); furry.push(m);
    }
    return g;
  }
  const phong = (c, s) => new MeshPhongMaterial({ color: c, shininess: s == null ? 30 : s });

  /* ---------- the character ---------- */
  const root = new Group(); scene.add(root);
  const bodyPivot = new Group(); root.add(bodyPivot);
  const sph = (r, w, h) => new SphereGeometry(r, w || 48, h || 32);

  const body = fur(sph(0.6), { len: 0.08, bellyAmt: 1, density: [4, 4] });
  body.scale.set(1, 1.02, 0.9); body.position.set(0, -0.62, 0); bodyPivot.add(body);

  const head = new Group(); head.position.set(0, 0.42, 0.02); bodyPivot.add(head);
  const skull = fur(sph(0.72), { len: 0.07, density: [4, 4] }); skull.scale.set(1.1, 0.96, 0.95); head.add(skull);
  const muzzle = fur(sph(0.3), { len: 0.05, base: 0xead7b8, tip: 0xfbf3e4, layers: 8, density: [4, 4] });
  muzzle.scale.set(1.25, 0.82, 0.7); muzzle.position.set(0, -0.2, 0.55); head.add(muzzle);

  /* ears: big and round, set high and wide (not antlers, not a hat) */
  const ears = [];
  [-1, 1].forEach((s) => {
    const e = new Group(); e.position.set(0.5 * s, 0.6, -0.08); e.rotation.z = -0.5 * s; head.add(e);
    const outer = fur(sph(0.3, 32, 24), { len: 0.045, layers: 10, density: [3, 3] }); outer.scale.set(0.95, 1.45, 0.35); outer.position.y = 0.3; e.add(outer);
    const inner = new Mesh(sph(0.22, 32, 24), phong(0xe9b49a, 8)); inner.scale.set(0.8, 1.3, 0.2); inner.position.set(0, 0.3, 0.07); e.add(inner);
    ears.push(e);
  });

  /* eyes: big, glossy, with highlights; lids for blinking */
  const eyeMat = phong(0x17110d, 120), hiMat = new MeshBasicMaterial({ color: 0xffffff }), lidMat = phong(0xc9a274, 5);
  const lids = [];
  [-1, 1].forEach((s) => {
    const eg = new Group(); eg.position.set(0.29 * s, 0.04, 0.66); head.add(eg);
    const eye = new Mesh(sph(0.17), eyeMat); eye.scale.set(1, 1.15, 0.75); eg.add(eye);
    const hi = new Mesh(sph(0.04, 12, 8), hiMat); hi.position.set(0.045, 0.06, 0.1); eg.add(hi);
    const hi2 = new Mesh(sph(0.018, 8, 6), hiMat); hi2.position.set(-0.04, -0.05, 0.1); eg.add(hi2);
    const lid = new Mesh(sph(0.155, 24, 16), lidMat); lid.scale.set(1.05, 0.01, 0.85); lid.position.set(0, 0.12, 0.01); eg.add(lid);
    lids.push(lid);
  });
  const nose = new Mesh(sph(0.075, 24, 16), phong(0x3b2a21, 90)); nose.scale.set(1.35, 0.9, 0.8); nose.position.set(0, -0.12, 0.8); head.add(nose);
  const mouth = new Mesh(sph(0.07, 24, 16), phong(0x4a1f1a, 20)); mouth.scale.set(1.3, 0.25, 0.4); mouth.position.set(0, -0.3, 0.74); head.add(mouth);
  [-1, 1].forEach((s) => { const c = new Mesh(sph(0.1, 16, 12), new MeshBasicMaterial({ color: 0xf2a08a, transparent: true, opacity: 0.55, depthWrite: false })); c.scale.set(1.2, 0.7, 0.3); c.position.set(0.45 * s, -0.16, 0.6); head.add(c); });

  /* headset: the one thing that says "assistant"; lime = listening */
  const dark = phong(0x1b1c1a, 60);
  const lime = new MeshPhongMaterial({ color: 0xd8ff00, emissive: 0x7a9000, emissiveIntensity: 0.3, shininess: 80 });
  const band = new Mesh(new TorusGeometry(0.82, 0.045, 12, 48, Math.PI), dark); band.position.set(0, 0.02, 0.08); band.rotation.y = 0.12; head.add(band);
  const cups = [];
  [-1, 1].forEach((s) => {
    const cup = new Group(); cup.position.set(0.8 * s, 0.0, 0.08); cup.rotation.z = Math.PI / 2; head.add(cup);
    cup.add(new Mesh(new CylinderGeometry(0.17, 0.17, 0.12, 28), dark));
    const ring = new Mesh(new TorusGeometry(0.15, 0.025, 10, 28), lime); ring.rotation.x = Math.PI / 2; ring.position.y = 0.065 * s; cup.add(ring);
    cups.push(ring);
  });
  const boom = new CatmullRomCurve3([new Vector3(-0.82, -0.05, 0.12), new Vector3(-0.72, -0.32, 0.45), new Vector3(-0.38, -0.4, 0.72), new Vector3(-0.2, -0.36, 0.78)]);
  head.add(new Mesh(new TubeGeometry(boom, 24, 0.022, 8, false), dark));
  const micTip = new Mesh(sph(0.055, 16, 12), lime); micTip.position.set(-0.19, -0.36, 0.79); head.add(micTip);

  /* arms (on shoulder pivots, so one can point), feet, tail */
  const arms = [];
  [-1, 1].forEach((s) => {
    const sh = new Group(); sh.position.set(0.48 * s, -0.42, 0.18); bodyPivot.add(sh);
    const a = fur(sph(0.17, 24, 16), { len: 0.05, layers: 8 }); a.scale.set(0.8, 1.5, 0.8); a.position.set(0.06 * s, -0.24, 0.04); a.rotation.z = 0.35 * s; sh.add(a);
    arms.push({ sh, s });
    const f = fur(sph(0.18, 24, 16), { len: 0.04, layers: 7, base: 0xb48d62 }); f.scale.set(1, 0.6, 1.3); f.position.set(0.27 * s, -1.2, 0.18); bodyPivot.add(f);
  });
  const tail = fur(sph(0.16, 24, 16), { len: 0.09, layers: 10, base: 0xe9d6b6 }); tail.position.set(0, -0.95, -0.55); bodyPivot.add(tail);

  /* wings: small white feather fans on the back */
  const feather = phong(0xf7f3ea, 25);
  feather.side = DoubleSide;
  const wings = [];
  [-1, 1].forEach((s) => {
    const pivot = new Group(); pivot.position.set(0.42 * s, -0.2, -0.28); bodyPivot.add(pivot);
    const fan = new Group(); pivot.add(fan);
    for (let i = 0; i < 6; i++) {
      const len = 1.08 - i * 0.12;
      const fe = new Mesh(sph(0.5, 20, 12), feather);
      fe.scale.set(len, 0.2, 0.05);
      const ang = 0.62 - i * 0.2;
      fe.position.set(Math.cos(ang) * len * 0.5 * s, Math.sin(ang) * len * 0.5 + 0.05, 0);
      fe.rotation.z = ang * s;
      fan.add(fe);
    }
    wings.push({ pivot, s });
  });

  root.scale.setScalar(1.02);

  /* ---------- sizing and loop ---------- */
  host.appendChild(canvas);
  function size() {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix();
  }
  size();
  window.addEventListener("resize", size);
  if ("ResizeObserver" in window) new ResizeObserver(() => { size(); if (!raf) requestAnimationFrame(frame); }).observe(canvas);

  let hopT = 0, wasTalk = false, px = 0, py = 0, lookX = 0, lookY = 0, blinkAt = 1.5, talk = 0, listen = 0, phase = 0, last = performance.now(), raf = 0, visible = true;
  window.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    px = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (innerWidth * 0.5)));
    py = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (innerHeight * 0.5)));
  }, { passive: true });

  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const t = now / 1000;
    const isTalk = host.classList.contains("is-talk"), isListen = host.classList.contains("is-listen");
    const flap = parseFloat(host.style.getPropertyValue("--flap")) || 0.9;
    talk += ((isTalk ? 1 : 0) - talk) * 0.2; listen += ((isListen ? 1 : 0) - listen) * 0.12;
    furry.forEach((m) => { m.uniforms.uTime.value = t; });

    if (!reduce) {
      phase += dt * Math.PI / flap;
      const beat = Math.sin(phase) * (flap < 0.6 ? 0.75 : 0.42);
      wings.forEach((w) => { w.pivot.rotation.y = (-0.55 + beat * 0.8) * w.s; w.pivot.rotation.z = (0.1 + beat * 0.35) * w.s; });
      bodyPivot.position.y = Math.sin(t * 2.2) * 0.05;
      bodyPivot.scale.y = 1 + Math.sin(t * 2.2 + 0.6) * 0.012;
      lookX += (px * 0.55 - lookX) * 0.08; lookY += (py * 0.3 - lookY) * 0.08;
      head.rotation.y = lookX; head.rotation.x = lookY * 0.8 - listen * 0.05; head.rotation.z = -listen * 0.18 + Math.sin(t * 1.1) * 0.02;
      /* pointing: the arm on the side of the target goes up and out (data-point="l" or "r" on the button) */
      const pt = host.classList.contains("is-point") ? host.dataset.point : "";
      arms.forEach((a) => {
        const on = pt && ((pt === "r") === (a.s > 0));
        const wantZ = on ? 2.1 * a.s : Math.sin(t * 2.2 + a.s) * 0.06 * a.s;
        const wantX = on ? -0.5 : 0;
        a.sh.rotation.z += (wantZ - a.sh.rotation.z) * 0.15; a.sh.rotation.x += (wantX - a.sh.rotation.x) * 0.15;
      });
      if (pt) { lookX += ((pt === "r" ? 0.5 : -0.5) - lookX) * 0.1; }
      ears.forEach((e, i) => { e.rotation.x = Math.sin(t * 2.2 + i) * 0.05 - listen * 0.15; });
      if (t > blinkAt) { const k = (t - blinkAt) / 0.14; const v = k < 1 ? Math.sin(k * Math.PI) : 0; lids.forEach((l) => { l.scale.y = 0.01 + v * 1.0; l.position.y = 0.12 - v * 0.06; }); if (k >= 1) blinkAt = t + 2.5 + Math.random() * 3; }
    }
    if (isTalk && !wasTalk && !reduce) hopT = t;
    wasTalk = isTalk;
    const hop = hopT ? Math.max(0, 1 - (t - hopT) / 0.35) : 0;
    root.position.y = Math.sin(hop * Math.PI) * 0.12;
    mouth.scale.set(1.3 - talk * 0.2, 0.25 + talk * (0.55 + Math.sin(t * 22) * 0.45), 0.4);
    const glow = 0.3 + listen * (0.9 + Math.sin(t * 7) * 0.3);
    cups.forEach((c) => { c.material.emissiveIntensity = glow; });
    renderer.render(scene, cam);
    if (visible && !document.hidden && !reduce) raf = requestAnimationFrame(frame);
  }
  function play() { if (!raf) raf = requestAnimationFrame(frame); }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) play(); });
  if ("IntersectionObserver" in window) new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; if (visible) play(); }).observe(canvas);
  frame(performance.now());
  if (reduce) new MutationObserver(() => requestAnimationFrame(frame)).observe(host, { attributes: true, attributeFilter: ["class"] });
  return { canvas, render: () => requestAnimationFrame(frame) };
}
