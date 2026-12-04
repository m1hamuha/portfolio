/* v-fast/src/mascot3d.js -> v-fast/mascot3d.min.js with `npm run build:mascot` (three.js bundled, tree-shaken).
   After a rebuild, put the new file hash into V3D in v-fast/mascot.js.
   The assistant character in real-time 3D: a fluffy sand-coloured critter with big round ears,
   misha's character: a cream fennec-like critter with golden horns, a flower wreath, a green vest and white wings.
   Fur is shell-textured (layers of the same mesh pushed out along the normals, thinned by noise).
   It reads its state from the #botFab button that mascot.js drives:
   - inline --flap (seconds per wing beat; short while flying), --tilt is applied by CSS on the canvas
   - .is-listen: head tilts, the horns glow lime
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

  /* misha's character: a cream fennec-like critter with tall pointed ears, small golden horns, a twig wreath
     with flowers, amber eyes, a white chest ruff, a green vest with gold trim, green shorts, white wings */
  const FUR = 0xd9c4a0, FUR_TIP = 0xf6eddc, FUR_DARK = 0xc2a57c;
  const body = fur(sph(0.6), { len: 0.07, bellyAmt: 1, base: FUR, tip: FUR_TIP, density: [4, 4] });
  body.scale.set(0.95, 1.05, 0.88); body.position.set(0, -0.62, 0); bodyPivot.add(body);

  /* clothes: open green vest with a gold edge, green shorts, a rope belt */
  const green = phong(0x3d5a2a, 18), gold = new MeshPhongMaterial({ color: 0xc89b3c, emissive: 0x6b5200, emissiveIntensity: 0.15, shininess: 90 });
  [-1, 1].forEach((s) => {
    const panel = new Mesh(new SphereGeometry(0.69, 32, 24, s > 0 ? Math.PI * 0.6 : Math.PI * 0.04, Math.PI * 0.36, Math.PI * 0.26, Math.PI * 0.38), green);
    panel.scale.set(0.95, 1.05, 0.88); panel.position.set(0, -0.62, 0); bodyPivot.add(panel);
  });
  const shorts = new Mesh(new SphereGeometry(0.7, 40, 24, 0, Math.PI * 2, Math.PI * 0.6, Math.PI * 0.4), green);
  shorts.scale.set(0.95, 1.05, 0.88); shorts.position.set(0, -0.62, 0); bodyPivot.add(shorts);
  const belt = new Mesh(new TorusGeometry(0.665, 0.035, 8, 48), gold); belt.rotation.x = Math.PI / 2; belt.scale.set(0.95, 0.88, 1); belt.position.set(0, -0.82, 0); bodyPivot.add(belt);
  /* white chest ruff */
  const ruff = fur(sph(0.3, 32, 24), { len: 0.09, layers: 12, base: 0xf1ece2, tip: 0xffffff, density: [5, 5] });
  ruff.scale.set(1.25, 0.8, 0.7); ruff.position.set(0, -0.2, 0.32); bodyPivot.add(ruff);

  const head = new Group(); head.position.set(0, 0.42, 0.02); bodyPivot.add(head);
  const skull = fur(sph(0.72), { len: 0.07, base: FUR, tip: FUR_TIP, density: [4, 4] }); skull.scale.set(1.08, 0.95, 0.95); head.add(skull);
  const tuft = fur(sph(0.3, 32, 24), { len: 0.12, layers: 12, base: FUR, tip: FUR_TIP, density: [5, 5] }); tuft.scale.set(1.2, 0.6, 1); tuft.position.set(0, 0.62, 0.05); head.add(tuft);
  const muzzle = fur(sph(0.3), { len: 0.04, base: 0xf1e6d2, tip: 0xffffff, layers: 8, density: [4, 4] });
  muzzle.scale.set(1.2, 0.78, 0.66); muzzle.position.set(0, -0.22, 0.56); head.add(muzzle);

  /* ears: tall and pointed, pink inside */
  const ears = [];
  [-1, 1].forEach((s) => {
    const e = new Group(); e.position.set(0.52 * s, 0.42, -0.05); e.rotation.z = -0.75 * s; head.add(e);
    const outer = fur(sph(0.3, 32, 24), { len: 0.04, layers: 10, base: FUR, tip: FUR_TIP, density: [3, 3] }); outer.scale.set(1.0, 2.0, 0.3); outer.position.y = 0.5; e.add(outer);
    const inner = new Mesh(sph(0.22, 32, 24), phong(0xeab0a8, 8)); inner.scale.set(0.85, 1.85, 0.18); inner.position.set(0, 0.48, 0.07); e.add(inner);
    ears.push(e);
  });

  /* small golden horns curling up and out; they glow lime while it listens */
  const horn = new MeshPhongMaterial({ color: 0xd2a441, emissive: 0x000000, emissiveIntensity: 1, shininess: 110, specular: 0xfff1c0 });
  [-1, 1].forEach((s) => {
    const c = new CatmullRomCurve3([new Vector3(0.22 * s, 0.58, 0.14), new Vector3(0.32 * s, 0.84, 0.12), new Vector3(0.46 * s, 1.02, 0.02), new Vector3(0.4 * s, 1.2, -0.08)]);
    head.add(new Mesh(new TubeGeometry(c, 28, 0.075, 12, false), horn));
    const tip = new Mesh(sph(0.075, 12, 10), horn); tip.position.set(0.4 * s, 1.2, -0.08); head.add(tip);
  });
  /* twig wreath with little flowers and leaves */
  const twig = phong(0x6b4a2e, 10);
  const wreath = new Mesh(new TorusGeometry(0.58, 0.028, 8, 64), twig); wreath.rotation.x = Math.PI / 2 - 0.35; wreath.position.set(0, 0.5, 0.06); head.add(wreath);
  const petal = phong(0xf3c6c0, 15), petal2 = phong(0xfaf3ea, 15), leaf = phong(0x5b7a3a, 15), core = phong(0xe2b04a, 30);
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (0.15 + i * 0.087), r = 0.58;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    const p = new Vector3(x, 0.5 + Math.sin(0.35) * z * 0.95, 0.06 + z * Math.cos(0.35));
    if (i % 2 === 0) {
      const f = new Group(); f.position.copy(p); head.add(f);
      for (let k = 0; k < 5; k++) { const pe = new Mesh(sph(0.04, 8, 6), i % 4 === 0 ? petal : petal2); const b = k / 5 * Math.PI * 2; pe.position.set(Math.cos(b) * 0.045, Math.sin(b) * 0.045, 0.01); pe.scale.set(1, 1, 0.5); f.add(pe); }
      const cc = new Mesh(sph(0.025, 8, 6), core); cc.position.z = 0.03; f.add(cc);
    } else {
      const l = new Mesh(sph(0.05, 8, 6), leaf); l.scale.set(1.6, 0.7, 0.4); l.position.copy(p); l.rotation.z = a; head.add(l);
    }
  }

  /* eyes: big amber eyes with dark pupils and two highlights; lids blink */
  const eyeMat = phong(0x9a5512, 120), pupilMat = phong(0x140c08, 140), hiMat = new MeshBasicMaterial({ color: 0xffffff }), lidMat = phong(FUR, 5);
  const lids = [];
  [-1, 1].forEach((s) => {
    const eg = new Group(); eg.position.set(0.29 * s, 0.04, 0.66); head.add(eg);
    const eye = new Mesh(sph(0.165), eyeMat); eye.scale.set(1, 1.12, 0.75); eg.add(eye);
    const pupil = new Mesh(sph(0.1, 24, 16), pupilMat); pupil.scale.set(1, 1.1, 0.6); pupil.position.set(0, 0.01, 0.07); eg.add(pupil);
    const hi = new Mesh(sph(0.04, 12, 8), hiMat); hi.position.set(0.05, 0.06, 0.12); eg.add(hi);
    const hi2 = new Mesh(sph(0.018, 8, 6), hiMat); hi2.position.set(-0.045, -0.05, 0.12); eg.add(hi2);
    const lid = new Mesh(sph(0.155, 24, 16), lidMat); lid.scale.set(1.05, 0.01, 0.85); lid.position.set(0, 0.12, 0.01); eg.add(lid);
    lids.push(lid);
  });
  const nose = new Mesh(sph(0.06, 24, 16), phong(0x2e221c, 90)); nose.scale.set(1.35, 0.9, 0.8); nose.position.set(0, -0.14, 0.8); head.add(nose);
  const mouth = new Mesh(sph(0.07, 24, 16), phong(0x4a1f1a, 20)); mouth.scale.set(1.3, 0.25, 0.4); mouth.position.set(0, -0.3, 0.74); head.add(mouth);
  [-1, 1].forEach((s) => { const c = new Mesh(sph(0.1, 16, 12), new MeshBasicMaterial({ color: 0xf2a08a, transparent: true, opacity: 0.5, depthWrite: false })); c.scale.set(1.2, 0.7, 0.3); c.position.set(0.45 * s, -0.16, 0.6); head.add(c); });

  /* arms (on shoulder pivots, so one can point), feet, tail */
  const arms = [];
  [-1, 1].forEach((s) => {
    const sh = new Group(); sh.position.set(0.48 * s, -0.42, 0.18); bodyPivot.add(sh);
    const a = fur(sph(0.17, 24, 16), { len: 0.05, layers: 8, base: FUR, tip: FUR_TIP }); a.scale.set(0.8, 1.5, 0.8); a.position.set(0.06 * s, -0.24, 0.04); a.rotation.z = 0.35 * s; sh.add(a);
    arms.push({ sh, s });
    const f = fur(sph(0.18, 24, 16), { len: 0.04, layers: 7, base: FUR_DARK, tip: FUR_TIP }); f.scale.set(1, 0.6, 1.3); f.position.set(0.27 * s, -1.2, 0.18); bodyPivot.add(f);
  });
  const tail = fur(sph(0.17, 24, 16), { len: 0.1, layers: 10, base: 0xe9dcc4, tip: 0xffffff }); tail.position.set(0, -0.95, -0.55); bodyPivot.add(tail);

  /* wings: white feathered wings on the back, two rows */
  const feather = phong(0xf8f5ee, 25), feather2 = phong(0xe9e3d6, 20);
  feather.side = feather2.side = DoubleSide;
  const wings = [];
  [-1, 1].forEach((s) => {
    const pivot = new Group(); pivot.position.set(0.4 * s, -0.18, -0.3); bodyPivot.add(pivot);
    const fan = new Group(); pivot.add(fan);
    for (let row = 0; row < 2; row++) {
      for (let i = 0; i < 7; i++) {
        const len = (row ? 0.75 : 1.18) - i * (row ? 0.07 : 0.12);
        const fe = new Mesh(sph(0.5, 20, 12), row ? feather2 : feather);
        fe.scale.set(len, 0.19, 0.05);
        const ang = 0.7 - i * 0.19;
        fe.position.set(Math.cos(ang) * len * 0.5 * s, Math.sin(ang) * len * 0.5 + 0.05, row * 0.03);
        fe.rotation.z = ang * s;
        fan.add(fe);
      }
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
    const gl = listen * (0.55 + Math.sin(t * 7) * 0.2); horn.emissive.setRGB(0.6 * gl, 0.75 * gl, 0);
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
