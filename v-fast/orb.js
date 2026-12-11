/* v-fast/orb.js: the assistant as a living orb of light (no figure, no 3D library, one small WebGL shader).
   mount(host) draws into a canvas inside #botFab and reads its state from the host:
   - .is-listen: the orb opens up and brightens, soft rings go out from it, as if it hears you
   - .is-talk: the surface ripples and the glow beats like a voice
   - "m3d" events with detail.g = think | thinkEnd | hello | joy | nod | shrug: thinking swirls the inside
     and sends sparks round the edge; the rest are short pulses, a spin, a bounce or a wobble
   - data-prop (a service id): a short bright pulse when the assistant offers a service
   Reduced motion: a still orb that changes colour and size with the state, no motion of its own.
   Returns { canvas, ready } or null without WebGL (the CSS orb in .masc__fig stays then). */

const VS = `attribute vec2 p; varying vec2 v; void main(){ v = p; gl_Position = vec4(p, 0.0, 1.0); }`;

const FS = `precision mediump float;
varying vec2 v;
uniform float t, listen, talk, think, pulse, spin, wob, lvl, px;
// 3D simplex noise (Ashima Arts, MIT)
vec3 m289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 m289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 perm(vec4 x){return m289(((x*34.0)+1.0)*x);}
vec4 tis(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float sn(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=m289(i);
  vec4 p=perm(perm(perm(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 nr=tis(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3))); p0*=nr.x; p1*=nr.y; p2*=nr.z; p3*=nr.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }
void main(){
  vec2 uv = v;
  float a = atan(uv.y, uv.x), d = length(uv);
  // the edge breathes, ripples while talking and wobbles on a shrug
  float R = 0.5 + 0.018*sin(t*1.6) + 0.06*listen + 0.05*pulse;
  // the edge stays a clean circle at rest; it only ripples while talking and wobbles on a shrug
  float edge = talk*lvl*0.035*sn(vec3(cos(a)*1.3, sin(a)*1.3, t*2.4))
             + wob*0.05*sin(a*3.0 + t*14.0);
  float R0 = R;
  R += edge;
  float r = d / R;
  vec3 lime = vec3(0.847, 1.0, 0.0), mint = vec3(0.2, 1.0, 0.72), deep = vec3(0.02, 0.17, 0.13), white = vec3(1.0, 1.0, 0.92);
  vec3 col = vec3(0.0); float alpha = 0.0;
  if (r < 1.0) {
    // a ball: the inside flows past the curved surface
    float z = sqrt(1.0 - r*r);
    vec2 q = rot(spin + t*(0.12 + 0.9*think)) * uv / R;
    vec3 P = vec3(q / (0.6 + 0.4*z), t*(0.18 + 0.5*think + 0.35*talk));
    float n1 = sn(P*0.85);
    float n2 = sn(P*1.5 + vec3(n1*1.2, -n1*0.9, t*0.25));
    float f = 0.5 + 0.5*(0.6*n1 + 0.4*n2);
    // silky bands that flow through the ball
    float band = 0.5 + 0.5*sin(f*7.0 - t*(0.8 + 2.0*think + 1.5*talk));
    col = mix(deep, mint*0.85, smoothstep(0.2, 0.8, f));
    col = mix(col, lime, band*smoothstep(0.35, 0.85, f) * (0.75 + 0.25*listen) + 0.12*talk*lvl);
    // light from above left, a bright core, a soft rim
    col *= 0.55 + 0.55*z;
    col += white * pow(max(0.0, 1.0 - length(uv/R - vec2(-0.32, 0.36))/0.55), 3.0) * 0.55;
    col += lime * pow(1.0 - z, 3.0) * (0.9 + 0.6*listen);
    col += white * (0.18*pulse + 0.12*talk*lvl) * z;
    float aa = 1.6*px/R;
    alpha = 1.0 - smoothstep(1.0 - aa, 1.0, r);
  }
  // glow around it
  float g = exp(-max(0.0, d - R) * (5.5 - 1.2*listen - 1.0*talk*lvl - 1.8*pulse)) * (0.8 + 0.25*listen + 0.3*talk*lvl + 0.5*pulse);
  // listening: soft rings going out
  float rings = 0.0;
  if (listen > 0.01) { float k = fract(t*0.7); rings = listen * smoothstep(0.03, 0.0, abs(d - R0*(1.05 + k*0.75))) * (1.0 - k) * 0.7;
                       float k2 = fract(t*0.7 + 0.5); rings += listen * smoothstep(0.03, 0.0, abs(d - R0*(1.05 + k2*0.75))) * (1.0 - k2) * 0.7; }
  // thinking: three sparks run round the edge
  float sp = 0.0;
  if (think > 0.01) { for (int i = 0; i < 3; i++) { float ang = t*3.2 + float(i)*2.094; vec2 c = vec2(cos(ang), sin(ang)) * R0 * 1.22; sp += think * smoothstep(0.06, 0.0, length(uv - c)); } }
  vec3 halo = mix(mint, lime, 0.6) * (g + rings) + white * sp;
  // everything outside the ball fades out in a circle well before the canvas edge: no square, no cut glow
  float fade = 1.0 - smoothstep(0.5, 0.98, d);
  // premultiplied alpha: no dark fringe on light or dark pages
  vec3 hc = clamp(halo * fade, 0.0, 1.0);
  float hn = max(hc.r, max(hc.g, hc.b));
  vec3 hcol = hn > 0.0 ? hc / hn : vec3(0.0);
  float hA = clamp(hn, 0.0, 1.0) * (1.0 - alpha);
  gl_FragColor = vec4(col * alpha + hcol * hA, alpha + hA);
}`;

export function mount(host, opts) {
  const canvas = document.createElement("canvas");
  canvas.className = "masc__gl";
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
  if (!gl) return null;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram();
  try { gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); } catch (e) { return null; }
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ["t", "listen", "talk", "think", "pulse", "spin", "wob", "lvl", "px"].forEach((n) => { U[n] = gl.getUniformLocation(pr, n); });
  host.appendChild(canvas);

  const reduce = !!(opts && opts.reduced);
  const S = { listen: 0, talk: 0, think: 0, pulse: 0, spin: 0, wob: 0 };
  let thinking = false, pulseT = -9, pulseAmp = 0, spinT = -9, wobT = -9, bounceT = -9, prop = "";
  const t0 = performance.now();
  const bell = (k) => (k <= 0 || k >= 1 ? 0 : Math.sin(Math.PI * k));
  function kick(kind) {
    const t = (performance.now() - t0) / 1000;
    if (kind === "think") thinking = true;
    else if (kind === "thinkEnd") { thinking = false; pulseT = t; pulseAmp = 0.6; }
    else if (kind === "hello" || kind === "prop") { pulseT = t; pulseAmp = 1; }
    else if (kind === "joy") { spinT = t; pulseT = t; pulseAmp = 1; }
    else if (kind === "nod") bounceT = t;
    else if (kind === "shrug") wobT = t;
    play();
  }
  host.addEventListener("m3d", (e) => kick(e.detail && e.detail.g));
  host.addEventListener("pointerenter", () => kick("hello"));

  let raf = 0, visible = true, last = 0;
  function size() {
    const r = canvas.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(2, Math.round(r.width * dpr)), h = Math.max(2, Math.round(r.height * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
  }
  function frame(now) {
    raf = 0;
    const t = (now - t0) / 1000, dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    const isTalk = host.classList.contains("is-talk"), isListen = host.classList.contains("is-listen");
    const want = host.dataset.prop || "";
    if (want && want !== prop) kick("prop");
    prop = want;
    const f = reduce ? 1 : 1 - Math.pow(0.001, dt);
    S.listen += ((isListen ? 1 : 0) - S.listen) * f;
    S.talk += ((isTalk ? 1 : 0) - S.talk) * f;
    S.think += ((thinking ? 1 : 0) - S.think) * f;
    const kp = (t - pulseT) / 0.9; S.pulse = reduce ? 0 : bell(Math.min(1, kp)) * pulseAmp * (kp < 1 ? 1 : 0);
    const ks = (t - spinT) / 1.2; S.spin = ks >= 0 && ks < 1 ? (1 - Math.cos(Math.PI * ks)) * Math.PI : 0;
    const kw = (t - wobT) / 0.9; S.wob = reduce ? 0 : bell(Math.min(1, kw)) * (kw < 1 ? 1 : 0);
    const kb = (t - bounceT) / 0.6; const bounce = reduce || kb >= 1 ? 0 : Math.sin(kb * Math.PI * 2) * (1 - kb) * 6;
    canvas.style.transform = bounce ? "translateY(" + bounce.toFixed(1) + "px)" : "";
    /* a voice-like level: syllables and short pauses */
    const lvl = reduce ? 0.5 : 0.35 + 0.65 * Math.max(0, Math.sin(t * 11.0) * 0.6 + Math.sin(t * 4.3 + 1.3) * 0.5);
    size();
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(U.t, reduce ? 3.0 : t); gl.uniform1f(U.listen, S.listen); gl.uniform1f(U.talk, S.talk); gl.uniform1f(U.think, S.think);
    gl.uniform1f(U.pulse, S.pulse); gl.uniform1f(U.spin, S.spin); gl.uniform1f(U.wob, S.wob); gl.uniform1f(U.lvl, lvl); gl.uniform1f(U.px, 2 / canvas.width);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!reduce && visible && !document.hidden) play();
  }
  function play() { if (!raf) raf = requestAnimationFrame(frame); }
  if ("IntersectionObserver" in window) new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) play(); }).observe(host);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) play(); });
  if (reduce) new MutationObserver(() => play()).observe(host, { attributes: true, attributeFilter: ["class", "data-prop"] });
  play();
  return { canvas, ready: Promise.resolve() };
}
