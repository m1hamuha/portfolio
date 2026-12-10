/* v-fast/src/mascot3d.js -> v-fast/mascot3d.min.js with `npm run build:mascot` (three.js bundled, tree-shaken).
   After a rebuild, put the new file hash into V3D in v-fast/mascot.js.
   misha's own character, the cream fennec with golden horns, a flower wreath, a green vest and white wings,
   as a real 3D model made from his 8-view sheet (TRELLIS on RunPod, see .github/fennec on branch claude/fennec-3d).
   The model is one textured mesh with no skeleton, so it is animated in the vertex shader: each vertex gets weights
   for the head, the ears, the wings, the arms and the horns (worked out once from its position and colour), and each
   part turns around its own joint. Eyelids, happy eyes, cheeks and the mouth are small shapes on the face.
   State comes from the #botFab button that mascot.js drives:
   - inline --flap (seconds per wing beat; short while flying), --tilt is applied by CSS on the canvas
   - .is-listen: ears up, head tilts, the horns glow warm gold
   - .is-talk: the mouth moves, the head bobs, the hands gesture
   - .is-point + data-point="l"|"r": the arm on that side points
   - data-prop="<service id>": holds up a small thing for that service (chat bubble, envelope, star...)
   - "m3d" events with detail.g = hello | joy | think | thinkEnd | shrug | nod: one-off gestures
   On its own it waves when the pointer comes near, spins with joy on a click, looks around, stretches its wings,
   twitches its ears and blinks. It pauses when the tab is hidden or it is off screen.
   Data: assets/fennec.bin (int16 positions, uint16 uvs, uint16 indices) + assets/fennec.webp (baked colour). */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, BufferGeometry, BufferAttribute, MeshBasicMaterial,
  TextureLoader, CanvasTexture, SRGBColorSpace, CircleGeometry, RingGeometry, Matrix4, Euler, Vector3, HemisphereLight, DirectionalLight
} from "three";
import { prop as makeProp, burst } from "./props3d.js";

const HERE = import.meta.url;

/* Where the parts are on this mesh (model units: about 1 tall, y up, the face looks to +z). */
const J = {
  neck: [0, -0.04, 0.04],
  earL: [-0.15, 0.22, -0.02], earR: [0.15, 0.22, -0.02],
  wingL: [-0.1, 0.0, -0.06], wingR: [0.1, 0.0, -0.06],
  armL: [-0.11, -0.07, 0.09], armR: [0.11, -0.07, 0.09],
  handL: [-0.3, -0.245, 0.073], handR: [0.3, -0.245, 0.073],
  mouth: [0, 0.022], eyes: [[-0.068, 0.118], [0.068, 0.118]], cheeks: [[-0.1, 0.06], [0.1, 0.06]]
};
const REST = 0.14; /* close to the sheet's pose: the mesh is one piece, big arm turns tear it */
let disc = null;
function softDisc() { /* white centre fading to the edge, for lids and cheeks */
  if (disc) return disc;
  const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d");
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "#fff"); r.addColorStop(0.72, "#fff"); r.addColorStop(1, "#000");
  g.fillStyle = r; g.fillRect(0, 0, 64, 64); disc = new CanvasTexture(c); return disc;
} /* arms come down this much from the sheet's open pose */

function ss(a, b, x) { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
function ease(k) { return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
function bell(k) { return Math.sin(Math.max(0, Math.min(1, k)) * Math.PI); }
function env(k, a, r) { return Math.min(ss(0, a, k), ss(1, 1 - r, k)); } /* rise over a, fall over the last r */

async function loadMesh() {
  const [buf, tex] = await Promise.all([
    fetch(new URL("./assets/fennec.bin", HERE)).then((r) => { if (!r.ok) throw new Error("bin"); return r.arrayBuffer(); }),
    new TextureLoader().loadAsync(new URL("./assets/fennec.webp?v=410ceefe", HERE).href)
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

/* aW: x = head, y = wing (signed: -1 left, +1 right), z = arm (signed), w = horn. aE: ear (signed). */
function weights(pos, uv, nv, img) {
  /* colours under each vertex, to keep the green vest out of the arms */
  let px = null, S = 0;
  try {
    S = 256; const c = document.createElement("canvas"); c.width = c.height = S;
    const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0, S, S); px = g.getImageData(0, 0, S, S).data;
  } catch (e) { px = null; }
  const w = new Float32Array(nv * 4), e = new Float32Array(nv);
  let snout = -1, eyeZ = 0, cheekZ = 0; const lid = [0, 0, 0, 0];
  for (let i = 0; i < nv; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], ax = Math.abs(x), s = x < 0 ? -1 : 1;
    /* wings: wide, behind the body, below the ears */
    const wing = ss(0.1, 0.17, ax) * ss(0.04, -0.03, z) * ss(0.2, 0.15, y) * ss(-0.3, -0.24, y);
    let fur = 1;
    if (px) {
      const o = ((Math.min(S - 1, uv[i * 2 + 1] * S | 0)) * S + Math.min(S - 1, uv[i * 2] * S | 0)) * 4, r = px[o], gg = px[o + 1], b = px[o + 2];
      fur = 1 - ss(-4, 8, gg - r); /* not green: the vest stays put, dark claws move with the paw */
    }
    /* arms: out to the side, in front of the wings, chest to hip height, fur coloured */
    const arm = fur * (1 - wing) * ss(0.1, 0.15, ax) * ss(-0.01, 0.04, z) * ss(0.02, -0.02, y) * ss(-0.3, -0.24, y) * ss(0.36, 0.3, ax);
    /* head with ears, horns and wreath: everything above the neck that is not wing */
    const head = (1 - wing) * (1 - arm) * ss(-0.07, -0.03, y);
    const horn = ss(0.33, 0.38, y) * ss(0.03, 0.06, ax) * ss(0.24, 0.2, ax) * ss(-0.08, -0.03, z);
    const ear = head * (1 - horn) * ss(0.14, 0.21, ax) * ss(0.17, 0.24, y);
    w[i * 4] = head; w[i * 4 + 1] = wing * s; w[i * 4 + 2] = arm * s; w[i * 4 + 3] = horn; e[i] = ear * s;
    if (ax < 0.02 && Math.abs(y - J.mouth[1]) < 0.012 && (snout < 0 || z > pos[snout * 3 + 2])) snout = i;
    if (Math.abs(ax - J.eyes[1][0]) < 0.015 && Math.abs(y - J.eyes[1][1]) < 0.015) eyeZ = Math.max(eyeZ, z);
    const de = Math.hypot(ax - J.eyes[1][0], y - J.eyes[1][1] - 0.035);
    if (px && de < 0.012 && z > 0.15) { const o = ((Math.min(S - 1, uv[i * 2 + 1] * S | 0)) * S + Math.min(S - 1, uv[i * 2] * S | 0)) * 4; lid[0] += px[o]; lid[1] += px[o + 1]; lid[2] += px[o + 2]; lid[3]++; }
    if (Math.abs(ax - J.cheeks[1][0]) < 0.015 && Math.abs(y - J.cheeks[1][1]) < 0.015) cheekZ = Math.max(cheekZ, z);
  }
  return { lid: lid[3] ? [lid[0] / lid[3], lid[1] / lid[3], lid[2] / lid[3]] : null, w, e, snoutZ: snout >= 0 ? pos[snout * 3 + 2] : 0.27, eyeZ: eyeZ || 0.23, cheekZ: cheekZ || 0.22 };
}

/* one-off gestures: length in seconds; pose(k, t, P) writes into the pose P (k runs 0..1) */
const GESTURES = {
  hello: { d: 2.0, pose(k, t, P) { const a = env(k, 0.15, 0.2); P.armR.z += a * (0.32 + Math.sin(t * 13) * 0.12); P.head.z += a * 0.14; P.happy += a; P.blush += a; P.earR += a * 0.25; } },
  joy: { d: 1.5, pose(k, t, P) { const a = env(k, 0.1, 0.25); P.spin += ease(Math.min(1, k * 1.15)) * Math.PI * 2; P.hop += bell(k * 1.15) * 0.16; P.armL.z -= a * 0.3; P.armR.z += a * 0.3; P.happy += a; P.blush += a; P.wingFast += a; P.mouth = Math.max(P.mouth, a * 0.6); } },
  nod: { d: 0.8, pose(k, t, P) { P.head.x += Math.sin(k * Math.PI * 3) * 0.16 * (1 - k); } },
  shrug: { d: 1.4, pose(k, t, P) { const a = env(k, 0.2, 0.3); P.armL.z -= a * 0.3; P.armR.z += a * 0.3; P.head.z += a * 0.2; P.ears -= a * 0.35; P.bodyY += a * 0.02; } },
  stretch: { d: 2.2, pose(k, t, P) { const a = env(k, 0.3, 0.3); P.wingOpen += a * 0.7; P.armL.z -= a * 0.35; P.armR.z += a * 0.35; P.head.x -= a * 0.18; P.lids = Math.max(P.lids, a * 0.85); P.mouth = Math.max(P.mouth, a * bell(k) * 0.9); } },
  around: { d: 2.6, pose(k, t, P) { P.look.y += Math.sin(k * Math.PI * 2) * 0.55 * env(k, 0.1, 0.1); P.look.x -= bell(k) * 0.08; } },
  twitch: { d: 0.5, pose(k, t, P) { P.earL += Math.sin(k * Math.PI * 4) * 0.25 * (1 - k); } },
  sparkle: { d: 1.0, pose(k, t, P) { P.happy += bell(k); P.blush += bell(k); } }
};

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
  /* lights only touch the props: the fennec itself carries baked light in its texture */
  scene.add(new HemisphereLight(0xffffff, 0x404040, 1.6));
  const sun = new DirectionalLight(0xffffff, 1.4); sun.position.set(2, 3, 4); scene.add(sun);

  const root = new Group(); scene.add(root);
  const body = new Group(); root.add(body);
  const SCALE = 2.8;
  body.scale.setScalar(SCALE);
  body.position.y = -0.1;

  /* shader uniforms: one rotation matrix per part, around its joint */
  const U = {
    uHead: { value: new Matrix4() }, uEarL: { value: new Matrix4() }, uEarR: { value: new Matrix4() },
    uWingL: { value: new Matrix4() }, uWingR: { value: new Matrix4() },
    uArmL: { value: new Matrix4() }, uArmR: { value: new Matrix4() },
    uGlow: { value: 0 }, uDebug: { value: debug ? 1 : 0 }, uLift: { value: [0, 0] }
  };

  /* face: mouth, eyelids, happy eyes, cheeks (they turn with the head) */
  const face = new Group(); face.matrixAutoUpdate = false;
  const mouthMat = new MeshBasicMaterial({ color: 0x5a2a26, transparent: true, opacity: 0, alphaMap: softDisc(), depthWrite: false });
  const mouth = new Mesh(new CircleGeometry(0.019, 24), mouthMat); face.add(mouth);
  const lidMat = new MeshBasicMaterial({ color: 0xc9b49a, transparent: true, alphaMap: softDisc(), depthWrite: false });
  const lids = J.eyes.map(([x, y]) => { const l = new Mesh(new CircleGeometry(0.04, 24), lidMat); l.position.set(x, y, 0); l.visible = false; face.add(l); return l; });
  const arcMat = new MeshBasicMaterial({ color: 0x2b1a14 });
  const arcs = J.eyes.map(([x, y]) => { const a = new Mesh(new RingGeometry(0.016, 0.0225, 16, 1, 0.2, Math.PI - 0.4), arcMat); a.position.set(x, y - 0.01, 0); a.visible = false; face.add(a); return a; });
  const blushMat = new MeshBasicMaterial({ color: 0xff8a9a, transparent: true, opacity: 0, depthWrite: false, alphaMap: softDisc() });
  const cheeks = J.cheeks.map(([x, y]) => { const c = new Mesh(new CircleGeometry(0.022, 20), blushMat); c.position.set(x, y, 0); c.scale.y = 0.6; face.add(c); return c; });

  /* the prop in the right hand, and the burst when it appears */
  const hold = new Group(); body.add(hold);
  let propId = "", propK = 0, held = null, puff = null, puffT = 0;

  let ready = false;
  const api = { canvas, render: () => requestAnimationFrame(frame), ready: null };
  api.ready = loadMesh().then(({ pos, uv, ix, tex, nv }) => {
    const geo = new BufferGeometry();
    geo.setAttribute("position", new BufferAttribute(pos, 3));
    geo.setAttribute("uv", new BufferAttribute(uv, 2));
    const { w, e, snoutZ, eyeZ, cheekZ, lid } = weights(pos, uv, nv, tex.image);
    if (lid) lidMat.color.setRGB(lid[0] / 255, lid[1] / 255, lid[2] / 255, SRGBColorSpace);
    geo.setAttribute("aW", new BufferAttribute(w, 4));
    geo.setAttribute("aE", new BufferAttribute(e, 1));
    geo.setIndex(new BufferAttribute(ix, 1));
    const mat = new MeshBasicMaterial({ map: tex });
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", `#include <common>
          attribute vec4 aW; attribute float aE; uniform mat4 uHead, uEarL, uEarR, uWingL, uWingR, uArmL, uArmR; varying vec4 vW;`)
        .replace("#include <begin_vertex>", `
          vec4 p0 = vec4(position, 1.0);
          vec4 q = mix(p0, uEarL * p0, max(-aE, 0.0));
          q = mix(q, uEarR * p0, max(aE, 0.0));
          vec4 p = mix(p0, uHead * q, aW.x);
          p = mix(p, uWingL * p0, max(-aW.y, 0.0)); p = mix(p, uWingR * p0, max(aW.y, 0.0));
          p = mix(p, uArmL * p0, max(-aW.z, 0.0)); p = mix(p, uArmR * p0, max(aW.z, 0.0));
          vec3 transformed = p.xyz; vW = aW;`);
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", `#include <common>
          uniform float uGlow, uDebug; uniform float uLift[2]; varying vec4 vW;`)
        .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
`)
        .replace("#include <dithering_fragment>", `#include <dithering_fragment>
          gl_FragColor.rgb += vec3(0.35, 0.27, 0.08) * uGlow * vW.w;
          if (uDebug > 0.5) gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(vW.x, abs(vW.y), abs(vW.z)) + vec3(vW.w), 0.7);`);
    };
    const mesh = new Mesh(geo, mat);
    mesh.frustumCulled = false;
    body.add(mesh);
    mouth.position.set(J.mouth[0], J.mouth[1], snoutZ + 0.004);
    lids.forEach((l) => { l.position.z = eyeZ + 0.006; });
    arcs.forEach((a) => { a.position.z = eyeZ + 0.009; });
    cheeks.forEach((c) => { c.position.z = cheekZ + 0.004; });
    body.add(face);
    ready = true;
    size(); play();
    later(() => gesture("hello"), 700);
    return api;
  });

  /* ---------- gestures ---------- */
  const active = []; /* {g, t0} */
  let now0 = performance.now() / 1000, nextIdle = now0 + 6, thinking = false, helloAt = 0, nextTwitch = now0 + 3;
  function later(f, ms) { setTimeout(f, ms); }
  function gesture(name) {
    if (reduce || !GESTURES[name]) return;
    const t = performance.now() / 1000;
    for (let i = active.length - 1; i >= 0; i--) if (active[i].g === name) active.splice(i, 1);
    active.push({ g: name, t0: t });
    nextIdle = t + 7 + Math.random() * 5;
    play();
  }
  host.addEventListener("m3d", (ev) => {
    const g = ev.detail && ev.detail.g;
    if (g === "think") { thinking = true; play(); return; }
    if (g === "thinkEnd") { if (thinking) { thinking = false; gesture("nod"); } return; }
    gesture(g);
  });
  host.addEventListener("pointerenter", () => { const t = performance.now() / 1000; if (t - helloAt > 10) { helloAt = t; gesture("hello"); } });
  host.addEventListener("click", () => { if (!host.classList.contains("on")) gesture("joy"); });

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

  let wasTalk = false, px = 0, py = 0, lookX = 0, lookY = 0, blinkAt = 1.5, talk = 0, listen = 0, phase = 0,
    last = performance.now(), raf = 0, visible = true, ptL = 0, ptR = 0, gestT = 0, gestSide = 1, think = 0;
  const S = { armL: new Vector3(), armR: new Vector3(), head: new Vector3(), ears: 0, earL: 0, earR: 0, wingOpen: 0, wingFast: 0, happy: 0, blush: 0, lids: 0 };
  window.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    px = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (innerWidth * 0.5)));
    py = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (innerHeight * 0.5)));
  }, { passive: true });

  const m1 = new Matrix4(), m2 = new Matrix4(), m3 = new Matrix4(), eu = new Euler(), hv = new Vector3();
  function around(out, j, rx, ry, rz) {
    m1.makeTranslation(j[0], j[1], j[2]);
    m2.makeRotationFromEuler(eu.set(rx, ry, rz));
    m3.makeTranslation(-j[0], -j[1], -j[2]);
    return out.copy(m1).multiply(m2).multiply(m3);
  }
  function blank() {
    return { armL: new Vector3(), armR: new Vector3(), head: new Vector3(), look: new Vector3(), ears: 0, earL: 0, earR: 0, wingOpen: 0, wingFast: 0,
      happy: 0, blush: 0, lids: 0, mouth: 0, spin: 0, hop: 0, bodyY: 0, lean: 0 };
  }

  function frame(nowMs) {
    raf = 0;
    if (!ready) return;
    const dt = Math.min(0.05, (nowMs - last) / 1000); last = nowMs;
    const t = nowMs / 1000;
    const isTalk = host.classList.contains("is-talk"), isListen = host.classList.contains("is-listen");
    const flap = parseFloat(host.style.getPropertyValue("--flap")) || 0.9;
    talk += ((isTalk ? 1 : 0) - talk) * 0.2; listen += ((isListen ? 1 : 0) - listen) * 0.12;
    think += ((thinking ? 1 : 0) - think) * 0.1;
    const pt = host.classList.contains("is-point") ? host.dataset.point : "";
    const want = host.dataset.prop || "";
    const P = blank();
    const k1 = reduce ? 0 : 1;

    /* idle life: now and then look around, stretch, twitch an ear */
    if (!reduce && t > nextIdle && !isTalk && !thinking && !pt && !want) gesture(Math.random() < 0.55 ? "around" : "stretch");
    if (!reduce && t > nextTwitch) { gesture("twitch"); nextTwitch = t + 3 + Math.random() * 5; }

    /* base pose */
    lookX += (px * 0.5 - lookX) * 0.08; lookY += (py * 0.25 - lookY) * 0.08;
    P.look.y = lookX * k1; P.look.x = lookY * 0.6 * k1;
    P.armL.z = REST - Math.sin(t * 2.2) * 0.05 * k1; P.armR.z = -REST + Math.sin(t * 2.2) * 0.05 * k1;
    P.ears = listen * 0.25;
    P.head.x += listen * 0.06; P.head.z += -listen * 0.16 + Math.sin(t * 1.1) * 0.025 * k1;
    /* talking: the head bobs and the hands gesture in turns */
    if (talk > 0.05 && !reduce) {
      P.head.x += Math.sin(t * 6.5) * 0.035 * talk;
      if (t > gestT) { gestT = t + 0.9 + Math.random() * 0.9; gestSide = -gestSide; }
      const g = bell(1 - (gestT - t) / 1.2) * 0.25 * talk;
      if (gestSide > 0) P.armR.z += g; else P.armL.z -= g;
    }
    /* thinking: head tilted and up, a paw to the chin, eyes half closed */
    if (think > 0.02) {
      P.head.z += 0.2 * think; P.head.x -= 0.12 * think; P.look.y += 0.25 * think;
      P.armR.z += 0.2 * think; P.lids = Math.max(P.lids, 0.3 * think);
    }
    /* pointing: the arm on that side goes out, the head turns there */
    ptL += ((pt === "l" ? 1 : 0) - ptL) * 0.15; ptR += ((pt === "r" ? 1 : 0) - ptR) * 0.15;
    P.armL.z -= (REST + 0.4) * ptL; P.armR.z += (REST + 0.4) * ptR;
    P.look.y += (ptR - ptL) * 0.45; P.lean += (ptR - ptL) * 0.06;
    /* holding up a prop: right paw forward, looks at it proudly */
    propK += ((want ? 1 : 0) - propK) * 0.12;
    if (want !== propId) {
      if (want) {
        if (held) hold.remove(held);
        held = makeProp(want); hold.add(held); propId = want;
        if (!reduce) { if (puff) hold.remove(puff); puff = burst(10); hold.add(puff); puffT = t; gesture("sparkle"); }
      } else if (propK < 0.05) { propId = ""; if (held) { hold.remove(held); held = null; } }
    }
    if (propK > 0.01) { P.armR.z += (REST + 0.2) * propK; P.look.y += 0.2 * propK; P.look.x += 0.12 * propK; P.happy += 0.35 * propK; }

    /* one-off gestures on top */
    for (let i = active.length - 1; i >= 0; i--) {
      const a = active[i], G = GESTURES[a.g], k = (t - a.t0) / G.d;
      if (k >= 1) { active.splice(i, 1); continue; }
      G.pose(k, t, P);
    }

    /* the model is one piece of skin: keep the arms near the drawn pose so nothing tears */
    P.armL.z = Math.min(REST + 0.08, Math.max(-0.42, P.armL.z)); P.armR.z = Math.max(-REST - 0.08, Math.min(0.42, P.armR.z));
    P.armL.x = Math.max(-0.15, Math.min(0.1, P.armL.x)); P.armR.x = Math.max(-0.15, Math.min(0.1, P.armR.x));
    /* smooth everything that is not already a motion of its own */
    const f = reduce ? 1 : 0.18;
    S.armL.lerp(P.armL, f); S.armR.lerp(P.armR, f);
    S.head.lerp(P.head.add(P.look), f);
    S.ears += (P.ears - S.ears) * f; S.earL += (P.earL - S.earL) * 0.3; S.earR += (P.earR - S.earR) * 0.3;
    S.wingOpen += (P.wingOpen - S.wingOpen) * 0.1; S.wingFast += (P.wingFast - S.wingFast) * 0.1;
    S.happy += (Math.min(1, P.happy) - S.happy) * 0.2; S.blush += (Math.min(1, P.blush) - S.blush) * 0.08;

    around(U.uHead.value, J.neck, S.head.x, S.head.y, S.head.z);
    face.matrix.copy(U.uHead.value);
    around(U.uEarL.value, J.earL, -S.ears * 0.6, 0, S.ears * 0.3 + S.earL);
    around(U.uEarR.value, J.earR, -S.ears * 0.6, 0, -S.ears * 0.3 - S.earR);

    /* wings flap forward and back around the shoulder blades */
    if (!reduce) phase += dt * Math.PI / Math.max(0.2, flap * (1 - S.wingFast * 0.6));
    const amp = (flap < 0.6 ? 0.55 : 0.32) + S.wingFast * 0.2;
    const beat = reduce ? 0 : Math.sin(phase) * amp;
    around(U.uWingL.value, J.wingL, 0, -beat * 0.9 - S.wingOpen, -beat * 0.35 - S.wingOpen * 0.3);
    around(U.uWingR.value, J.wingR, 0, beat * 0.9 + S.wingOpen, beat * 0.35 + S.wingOpen * 0.3);
    U.uLift.value[0] = Math.abs(S.armL.z - REST) + Math.abs(S.armL.x); U.uLift.value[1] = Math.abs(S.armR.z + REST) + Math.abs(S.armR.x);
    around(U.uArmL.value, J.armL, S.armL.x, S.armL.y, S.armL.z);
    around(U.uArmR.value, J.armR, S.armR.x, S.armR.y, S.armR.z);

    /* body: breathing bob, hop, spin, lean */
    body.position.y = -0.1 + (reduce ? 0 : Math.sin(t * 2.2) * 0.04) + P.bodyY * SCALE;
    if (isTalk && !wasTalk) gesture("nod");
    wasTalk = isTalk;
    root.position.y = P.hop * SCALE;
    body.rotation.y = P.spin; body.rotation.z = -P.lean;

    /* face */
    if (!reduce && t > blinkAt) { const k = (t - blinkAt) / 0.16; if (k >= 1) blinkAt = t + 2.5 + Math.random() * 3; P.lids = Math.max(P.lids, bell(k)); }
    const happyEyes = false; /* the eyes from misha's sheet already smile; covering them looked like a patch */;
    lids.forEach((l) => { const v = happyEyes ? 1 : P.lids; l.visible = v > 0.02; l.scale.y = Math.max(0.01, v); });
    arcs.forEach((a) => { a.visible = happyEyes; });
    blushMat.opacity = S.blush * 0.55;
    const open = Math.max(talk * (0.5 + Math.sin(t * 22) * 0.5), P.mouth);
    mouthMat.opacity = Math.min(1, Math.max(talk * 1.5, P.mouth * 2)) * 0.9;
    mouth.scale.set(1.1 - open * 0.25 + S.happy * 0.3, 0.25 + open * 0.95, 1);
    U.uGlow.value = listen * (0.55 + Math.sin(t * 7) * 0.2);

    /* the prop sits in the right paw and pops in with a little overshoot */
    if (held) {
      hv.set(J.handR[0], J.handR[1], J.handR[2]).applyMatrix4(U.uArmR.value);
      held.position.set(hv.x - 0.01, hv.y + 0.1, hv.z + 0.09);
      const s = propK < 1 ? Math.max(0.001, propK * (1 + Math.sin(propK * Math.PI) * 0.35)) : 1;
      held.scale.setScalar(s * 1.1);
      held.rotation.y = Math.sin(t * 1.6) * 0.45; held.rotation.z = Math.sin(t * 2.1) * 0.08;
      held.position.y += Math.sin(t * 3) * 0.006;
    }
    if (puff) {
      const k = (t - puffT) / 0.7;
      if (k >= 1 || !held) { hold.remove(puff); puff = null; }
      else puff.children.forEach((o) => { const v = o.userData.v; o.position.set(held.position.x + v[0] * k * 0.12, held.position.y + v[1] * k * 0.12, held.position.z + v[2] * k * 0.12); o.scale.setScalar(1 - k); o.rotation.y = k * 6; });
    }

    renderer.render(scene, cam);
    const busy = active.length || talk > 0.01 || listen > 0.01 || think > 0.01;
    if (visible && !document.hidden && (!reduce || busy)) raf = requestAnimationFrame(frame);
  }
  function play() { if (!raf) raf = requestAnimationFrame(frame); }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) play(); });
  if ("IntersectionObserver" in window) new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; if (visible) play(); }).observe(canvas);
  if (reduce) new MutationObserver(() => play()).observe(host, { attributes: true, attributeFilter: ["class", "data-prop", "data-point"] });
  return api;
}
