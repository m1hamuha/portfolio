/* Small things the fennec holds up when it offers a service: one per service id, built from a few primitives
   (no files to load). Each is about 0.12 model units across, centred on its origin. */
import {
  Group, Mesh, BoxGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, ExtrudeGeometry, Shape,
  MeshLambertMaterial, MeshBasicMaterial, OctahedronGeometry
} from "three";

const C = { lime: 0xd8ff00, white: 0xf6f3ea, dark: 0x1d1d1b, gold: 0xffc83d, red: 0xff5a6e, grey: 0x8b8b86, brown: 0x8a5a33, sky: 0x7fd3ff };
const mats = {};
function m(c, basic) { const k = c + (basic ? "b" : ""); return mats[k] || (mats[k] = basic ? new MeshBasicMaterial({ color: c }) : new MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.25 })); }
function box(w, h, d, c, x, y, z) { const o = new Mesh(new BoxGeometry(w, h, d), m(c)); o.position.set(x || 0, y || 0, z || 0); return o; }
function ext(shape, depth, c) {
  const g = new ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2, curveSegments: 10 });
  g.center(); return new Mesh(g, m(c));
}
function star(r1, r2) { const s = new Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? r2 : r1, a = Math.PI / 2 + i * Math.PI / 5; s[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } return s; }
function heart(r) {
  const s = new Shape(); s.moveTo(0, -r);
  s.bezierCurveTo(-r * 1.6, -r * 0.1, -r * 0.9, r * 1.2, 0, r * 0.45);
  s.bezierCurveTo(r * 0.9, r * 1.2, r * 1.6, -r * 0.1, 0, -r); return s;
}
function rounded(w, h, r) {
  const s = new Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
}

const MAKE = {
  bot() { /* chat bubble with three dots */
    const g = new Group(); g.add(ext(rounded(0.13, 0.09, 0.03), 0.02, C.lime));
    const tail = box(0.03, 0.03, 0.02, C.lime, -0.035, -0.048); tail.rotation.z = 0.8; g.add(tail);
    for (let i = -1; i <= 1; i++) { const d = new Mesh(new SphereGeometry(0.011, 10, 8), m(C.dark)); d.position.set(i * 0.033, 0, 0.018); g.add(d); }
    return g;
  },
  mail() { /* envelope */
    const g = new Group(); g.add(box(0.14, 0.095, 0.014, C.white));
    [-1, 1].forEach((s) => { const f = box(0.085, 0.008, 0.004, C.grey, s * 0.032, 0.018, 0.009); f.rotation.z = -s * 0.6; g.add(f); });
    const seal = new Mesh(new CylinderGeometry(0.014, 0.014, 0.006, 16), m(C.red)); seal.rotation.x = Math.PI / 2; seal.position.set(0, -0.004, 0.011); g.add(seal);
    return g;
  },
  reviews() { return ext(star(0.075, 0.032), 0.02, C.gold); },
  social() { return ext(heart(0.06), 0.022, C.red); },
  content() { /* camera */
    const g = new Group(); g.add(box(0.13, 0.085, 0.05, C.dark)); g.add(box(0.035, 0.018, 0.03, C.dark, -0.03, 0.05));
    const lens = new Mesh(new CylinderGeometry(0.03, 0.03, 0.03, 20), m(C.lime)); lens.rotation.x = Math.PI / 2; lens.position.z = 0.035; g.add(lens);
    const glass = new Mesh(new CylinderGeometry(0.02, 0.02, 0.01, 20), m(C.sky)); glass.rotation.x = Math.PI / 2; glass.position.z = 0.052; g.add(glass);
    return g;
  },
  site() { /* browser window */
    const g = new Group(); g.add(box(0.15, 0.11, 0.012, C.white)); g.add(box(0.15, 0.022, 0.014, C.lime, 0, 0.044, 0.001));
    g.add(box(0.06, 0.05, 0.004, C.sky, -0.035, -0.012, 0.008)); g.add(box(0.05, 0.008, 0.004, C.grey, 0.04, 0.0, 0.008)); g.add(box(0.05, 0.008, 0.004, C.grey, 0.04, -0.02, 0.008));
    return g;
  },
  leads() { /* magnet */
    const g = new Group(); const arc = new Mesh(new TorusGeometry(0.045, 0.016, 10, 24, Math.PI), m(C.red)); arc.rotation.z = Math.PI; g.add(arc);
    [-1, 1].forEach((s) => { g.add(box(0.032, 0.035, 0.032, C.red, s * 0.045, 0.018)); g.add(box(0.032, 0.022, 0.032, C.white, s * 0.045, 0.046)); });
    g.position.y = -0.01; return g;
  },
  docs() { /* a sheet with lines */
    const g = new Group(); g.add(box(0.1, 0.13, 0.01, C.white));
    for (let i = 0; i < 4; i++) g.add(box(i === 0 ? 0.05 : 0.07, 0.008, 0.004, i === 0 ? C.lime : C.grey, i === 0 ? -0.01 : 0, 0.04 - i * 0.025, 0.007));
    return g;
  },
  reports() { /* bar chart */
    const g = new Group(); g.add(box(0.14, 0.012, 0.04, C.white, 0, -0.05));
    [0.04, 0.07, 0.1].forEach((h, i) => g.add(box(0.03, h, 0.03, i === 2 ? C.lime : C.white, -0.04 + i * 0.04, -0.044 + h / 2)));
    return g;
  },
  data() { /* a stack of discs: a database */
    const g = new Group(); for (let i = 0; i < 3; i++) { const d = new Mesh(new CylinderGeometry(0.05, 0.05, 0.03, 20), m(i === 2 ? C.lime : C.white)); d.position.y = -0.035 + i * 0.035; g.add(d); }
    return g;
  },
  translate() { /* two bubbles */
    const g = new Group(); const a = ext(rounded(0.09, 0.065, 0.022), 0.016, C.lime); a.position.set(-0.025, 0.02, 0); g.add(a);
    const b = ext(rounded(0.09, 0.065, 0.022), 0.016, C.white); b.position.set(0.03, -0.025, 0.02); g.add(b);
    return g;
  },
  assistant() { /* light bulb: an idea */
    const g = new Group(); const bulb = new Mesh(new SphereGeometry(0.045, 18, 14), m(C.gold)); bulb.position.y = 0.012; g.add(bulb);
    const base = new Mesh(new CylinderGeometry(0.022, 0.022, 0.035, 14), m(C.grey)); base.position.y = -0.045; g.add(base);
    return g;
  },
  hiring() { /* briefcase */
    const g = new Group(); g.add(box(0.13, 0.09, 0.04, C.brown)); g.add(box(0.13, 0.01, 0.042, C.gold, 0, 0.01));
    const h = new Mesh(new TorusGeometry(0.022, 0.007, 8, 16, Math.PI), m(C.dark)); h.position.y = 0.045; g.add(h);
    return g;
  },
  sparkle() { return ext(star(0.06, 0.022), 0.016, C.lime); }
};

const cache = {};
export function prop(id) {
  const k = MAKE[id] ? id : "sparkle";
  return cache[k] || (cache[k] = MAKE[k]());
}

/* a few lime bits that burst out when a prop appears */
export function burst(n) {
  const g = new Group(), geo = new OctahedronGeometry(0.012), mat = m(C.lime, true);
  for (let i = 0; i < n; i++) {
    const o = new Mesh(geo, mat); const a = i / n * Math.PI * 2;
    o.userData.v = [Math.cos(a) * (0.5 + Math.random() * 0.5), Math.sin(a) * (0.5 + Math.random() * 0.5) + 0.2, (Math.random() - 0.5) * 0.4];
    g.add(o);
  }
  return g;
}
