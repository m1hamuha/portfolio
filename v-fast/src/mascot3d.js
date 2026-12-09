/* v-fast/src/mascot3d.js -> v-fast/mascot3d.min.js with `npm run build:mascot` (three.js bundled, tree-shaken).
   After a rebuild, put the new file hash into V3D in v-fast/mascot.js.
   misha's own character, the cream fennec with golden horns, a flower wreath, a green vest and white wings,
   as a real 3D model made from his 8-view sheet (TRELLIS on RunPod, see .github/fennec on branch claude/fennec-3d).
   The model is one textured mesh with no skeleton, so it is animated in the vertex shader: each vertex gets weights
   for the head, the left and right wing, the left and right arm and the horns (worked out once from its position
   and colour), and each part turns around its own joint.
   It reads its state from the #botFab button that mascot.js drives:
   - inline --flap (seconds per wing beat; short while flying), --tilt is applied by CSS on the canvas
   - .is-listen: head tilts, the horns glow lime
   - .is-talk: the mouth opens and closes
   - .is-point + data-point="l"|"r": the arm on that side points
   It looks at the pointer, blinks, breathes, and pauses when the tab is hidden or it is off screen.
   Data: assets/fennec.bin (int16 positions, uint16 uvs, uint16 indices) + assets/fennec.webp (baked colour). */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, BufferGeometry, BufferAttribute, MeshBasicMaterial,
  TextureLoader, SRGBColorSpace, CircleGeometry, Matrix4, Euler
} from "three";

const HERE = import.meta.url;

/* Where the parts are on this mesh (model units: about 1 tall, y up, the face looks to +z). */
const J = {
  neck: [0, -0.04, 0.04],
  wingL: [-0.1, 0.0, -0.06], wingR: [0.1, 0.0, -0.06],
  armL: [-0.11, -0.07, 0.09], armR: [0.11, -0.07, 0.09],
  mouth: [0, 0.022, 0.0], /* x, y; z is found from the mesh (just under the nose) */
  eyes: [[-0.068, 0.118], [0.068, 0.118]]
};

function ss(a, b, x) { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

async function loadMesh() {
  const [buf, tex] = await Promise.all([
    fetch(new URL("./assets/fennec.bin", HERE)).then((r) => { if (!r.ok) throw new Error("bin"); return r.arrayBuffer(); }),
    new TextureLoader().loadAsync(new URL("./assets/fennec.webp", HERE).href)
  ]);
  const dv = new DataView(buf);
  const nv = dv.getUint32(4, true), ni = dv.getUint32(8, true);
  const q = new Int16Array(buf, 12, nv * 3), u = new Uint16Array(buf, 12 + nv * 6, nv * 2), ix = new Uint16Array(buf, 12 + nv * 10, ni);
  const pos = new Float32Array(nv * 3), uv = new Float32Array(nv * 2);
  for (let i = 0; i < nv * 3; i++) pos[i] = q[i] / 32767 * 0.6;
  for (let i = 0; i < nv * 2; i++) uv[i] = u[i] / 65535;
  tex.colorSpace = SRGBColorSpace;
  tex.flipY = false; /* glTF uv convention */
  return { pos, uv, ix: new Uint16Array(ix), tex, nv };
}

/* Weights per vertex: x = head, y = wing (signed: -1 left, +1 right), z = arm (signed), w = horn. */
function weights(pos, uv, nv, img) {
  /* colours under each vertex, to keep the green vest out of the arms */
  let px = null, S = 0;
  try {
    S = 256; const c = document.createElement("canvas"); c.width = c.height = S;
    const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0, S, S); px = g.getImageData(0, 0, S, S).data;
  } catch (e) { px = null; }
  const w = new Float32Array(nv * 4);
  let snout = -1, eyeZ = 0;
  for (let i = 0; i < nv; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], ax = Math.abs(x), s = x < 0 ? -1 : 1;
    /* wings: wide, behind the body, below the ears */
    const wing = ss(0.1, 0.17, ax) * ss(0.04, -0.03, z) * ss(0.2, 0.15, y) * ss(-0.3, -0.24, y);
    /* arms: out to the side, in front of the wings, chest to hip height */
    let fur = 1;
    if (px) { const o = ((Math.min(S - 1, uv[i * 2 + 1] * S | 0)) * S + Math.min(S - 1, uv[i * 2] * S | 0)) * 4, r = px[o], gg = px[o + 1], b = px[o + 2];
      fur = ss(-6, 10, Math.min(r - gg, r - b + 30)) * ss(40, 70, r); }
    const arm = fur * (1 - wing) * ss(0.1, 0.15, ax) * ss(-0.01, 0.04, z) * ss(0.02, -0.02, y) * ss(-0.3, -0.24, y) * ss(0.36, 0.3, ax);
    /* head with ears, horns and wreath: everything above the neck that is not wing */
    const head = (1 - wing) * (1 - arm) * ss(-0.07, -0.03, y);
    const horn = ss(0.33, 0.38, y) * ss(0.03, 0.06, ax) * ss(0.24, 0.2, ax) * ss(-0.08, -0.03, z);
    w[i * 4] = head; w[i * 4 + 1] = wing * s; w[i * 4 + 2] = arm * s; w[i * 4 + 3] = horn;
    if (ax < 0.02 && Math.abs(y - J.mouth[1]) < 0.012 && (snout < 0 || z > pos[snout * 3 + 2])) snout = i;
    if (Math.abs(ax - J.eyes[1][0]) < 0.015 && Math.abs(y - J.eyes[1][1]) < 0.015) eyeZ = Math.max(eyeZ, z);
  }
  return { w, snoutZ: snout >= 0 ? pos[snout * 3 + 2] : 0.27, eyeZ: eyeZ || 0.23 };
}

export function mount(host, opts) {
  opts = opts || {};
  const reduce = !!opts.reduced, debug = !!opts.debug;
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

  const root = new Group(); scene.add(root);
  const body = new Group(); root.add(body);
  body.scale.setScalar(2.35);
  body.position.y = -0.12;

  /* shader uniforms: one rotation matrix per part, around its joint */
  const U = {
    uHead: { value: new Matrix4() }, uWingL: { value: new Matrix4() }, uWingR: { value: new Matrix4() },
    uArmL: { value: new Matrix4() }, uArmR: { value: new Matrix4() },
    uGlow: { value: 0 }, uDebug: { value: debug ? 1 : 0 }
  };
  const mouthMat = new MeshBasicMaterial({ color: 0x3a1f1c, transparent: true, opacity: 0 });
  const mouth = new Mesh(new CircleGeometry(0.022, 24), mouthMat);
  const lidMat = new MeshBasicMaterial({ color: 0xc9b49a });
  const lids = J.eyes.map(([x, y]) => { const m = new Mesh(new CircleGeometry(0.026, 20), lidMat); m.position.set(x, y, 0); m.scale.y = 0.01; m.visible = false; return m; });
  const face = new Group(); face.add(mouth); lids.forEach((l) => face.add(l));

  let ready = false;
  const api = { canvas, render: () => requestAnimationFrame(frame), ready: null };
  api.ready = loadMesh().then(({ pos, uv, ix, tex, nv }) => {
    const geo = new BufferGeometry();
    geo.setAttribute("position", new BufferAttribute(pos, 3));
    geo.setAttribute("uv", new BufferAttribute(uv, 2));
    const { w, snoutZ, eyeZ } = weights(pos, uv, nv, tex.image);
    geo.setAttribute("aW", new BufferAttribute(w, 4));
    geo.setIndex(new BufferAttribute(ix, 1));
    const mat = new MeshBasicMaterial({ map: tex });
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", `#include <common>
          attribute vec4 aW; uniform mat4 uHead, uWingL, uWingR, uArmL, uArmR; varying vec4 vW;`)
        .replace("#include <begin_vertex>", `
          vec4 p0 = vec4(position, 1.0);
          vec4 p = p0;
          float wl = max(-aW.y, 0.0), wr = max(aW.y, 0.0), al = max(-aW.z, 0.0), ar = max(aW.z, 0.0);
          p = mix(p, uHead * p0, aW.x);
          p = mix(p, uWingL * p0, wl); p = mix(p, uWingR * p0, wr);
          p = mix(p, uArmL * p0, al); p = mix(p, uArmR * p0, ar);
          vec3 transformed = p.xyz; vW = aW;`);
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", `#include <common>
          uniform float uGlow, uDebug; varying vec4 vW;`)
        .replace("#include <dithering_fragment>", `#include <dithering_fragment>
          gl_FragColor.rgb += vec3(0.55, 0.75, 0.0) * uGlow * vW.w;
          if (uDebug > 0.5) gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(vW.x, abs(vW.y), abs(vW.z)) + vec3(vW.w), 0.7);`);
    };
    const mesh = new Mesh(geo, mat);
    mesh.frustumCulled = false;
    body.add(mesh);
    mouth.position.set(J.mouth[0], J.mouth[1], snoutZ + 0.004);
    lids.forEach((l) => { l.position.z = eyeZ + 0.006; });
    body.add(face);
    ready = true;
    size(); play();
    return api;
  });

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
  if ("ResizeObserver" in window) new ResizeObserver(() => { size(); play(); }).observe(canvas);

  let hopT = 0, wasTalk = false, px = 0, py = 0, lookX = 0, lookY = 0, blinkAt = 1.5, talk = 0, listen = 0, phase = 0,
    last = performance.now(), raf = 0, visible = true, ptL = 0, ptR = 0;
  window.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    px = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (innerWidth * 0.5)));
    py = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (innerHeight * 0.5)));
  }, { passive: true });

  const m1 = new Matrix4(), m2 = new Matrix4(), m3 = new Matrix4(), eu = new Euler();
  function around(out, j, rx, ry, rz) {
    /* rotation around joint j: T(j) * R * T(-j) */
    m1.makeTranslation(j[0], j[1], j[2]);
    m2.makeRotationFromEuler(eu.set(rx, ry, rz));
    m3.makeTranslation(-j[0], -j[1], -j[2]);
    return out.copy(m1).multiply(m2).multiply(m3);
  }

  function frame(now) {
    raf = 0;
    if (!ready) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const t = now / 1000;
    const isTalk = host.classList.contains("is-talk"), isListen = host.classList.contains("is-listen");
    const flap = parseFloat(host.style.getPropertyValue("--flap")) || 0.9;
    talk += ((isTalk ? 1 : 0) - talk) * 0.2; listen += ((isListen ? 1 : 0) - listen) * 0.12;
    const pt = host.classList.contains("is-point") ? host.dataset.point : "";

    let beat = 0, headY = 0, headX = 0, headZ = 0;
    if (!reduce) {
      phase += dt * Math.PI / flap;
      beat = Math.sin(phase) * (flap < 0.6 ? 0.55 : 0.32);
      body.position.y = -0.12 + Math.sin(t * 2.2) * 0.04;
      lookX += (px * 0.5 - lookX) * 0.08; lookY += (py * 0.25 - lookY) * 0.08;
      if (pt) lookX += ((pt === "r" ? 0.45 : -0.45) - lookX) * 0.1;
      headY = lookX; headX = lookY * 0.6 + listen * 0.06; headZ = -listen * 0.16 + Math.sin(t * 1.1) * 0.025;
      if (t > blinkAt) {
        const k = (t - blinkAt) / 0.16, v = k < 1 ? Math.sin(k * Math.PI) : 0;
        lids.forEach((l) => { l.visible = v > 0.02; l.scale.y = v; });
        if (k >= 1) blinkAt = t + 2.5 + Math.random() * 3;
      }
    }
    /* the face overlay (mouth, lids) turns with the head */
    around(U.uHead.value, J.neck, headX, headY, headZ);
    face.matrixAutoUpdate = false; face.matrix.copy(U.uHead.value);

    /* wings flap forward and back around the shoulder blades, and lift a little */
    around(U.uWingL.value, J.wingL, 0, -beat * 0.9, -beat * 0.35);
    around(U.uWingR.value, J.wingR, 0, beat * 0.9, beat * 0.35);
    /* arms: idle sway, or up and out to point */
    ptL += ((pt === "l" ? 1 : 0) - ptL) * 0.15; ptR += ((pt === "r" ? 1 : 0) - ptR) * 0.15;
    const sw = reduce ? 0 : Math.sin(t * 2.2) * 0.05;
    around(U.uArmL.value, J.armL, -0.35 * ptL, 0, -sw - 0.75 * ptL);
    around(U.uArmR.value, J.armR, -0.35 * ptR, 0, sw + 0.75 * ptR);

    if (isTalk && !wasTalk && !reduce) hopT = t;
    wasTalk = isTalk;
    const hop = hopT ? Math.max(0, 1 - (t - hopT) / 0.35) : 0;
    root.position.y = Math.sin(hop * Math.PI) * 0.12;
    const open = talk * (0.5 + Math.sin(t * 22) * 0.5);
    mouthMat.opacity = Math.min(1, talk * 1.5) * 0.9;
    mouth.scale.set(1.1 - open * 0.25, 0.25 + open * 0.95, 1);
    U.uGlow.value = listen * (0.55 + Math.sin(t * 7) * 0.2);
    renderer.render(scene, cam);
    if (visible && !document.hidden && !reduce) raf = requestAnimationFrame(frame);
  }
  function play() { if (!raf) raf = requestAnimationFrame(frame); }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) play(); });
  if ("IntersectionObserver" in window) new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; if (visible) play(); }).observe(canvas);
  if (reduce) new MutationObserver(() => requestAnimationFrame(frame)).observe(host, { attributes: true, attributeFilter: ["class"] });
  return api;
}
