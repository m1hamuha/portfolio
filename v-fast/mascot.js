/* v-fast/mascot.js: the assistant as a small winged character instead of a round chat button.
   It is the same #botFab button (same panel, same place, same dodging), with a character drawn inside.
   - Scroll: it lags behind the page and flies back with quicker wing beats, so it follows the visitor.
   - Route change: it vanishes and reappears with a small flash (teleport).
   - Task page: when the order button comes into view, it flies next to it once and says where to order.
   - Voice: listening lights the antenna, speaking moves the mouth (events from app.js, "vf:masc").
   The figure is a stand-in; the 3D model made from the owner's picture replaces .masc__fig later.
   Reduced motion: no flight, no flapping, no bobbing; the hint still shows next to the button. */
(function () {
  "use strict";
  var D = document, W = window, root = D.documentElement;
  var fab = D.getElementById("botFab");
  if (!fab || W.__masc) return;
  W.__masc = true;
  var V3D = "a3627b37"; /* cache key of mascot3d.min.js */

  var mq = W.matchMedia ? W.matchMedia("(prefers-reduced-motion: reduce)") : null;
  function reduced() { return !!(mq && mq.matches); }

  var SAY = {
    pay: { ru: "Оформить можно тут", uk: "Оформити можна тут", de: "Hier bestellen", en: "You can order here" },
    home: { ru: "Выбери свой бизнес или просто скажи мне голосом", uk: "Обери свій бізнес або просто скажи мені голосом", de: "Wähl dein Business oder sag es mir einfach", en: "Pick your business or just tell me out loud" }
  };
  function lang() { var l = (root.lang || "en").slice(0, 2).toLowerCase(); return SAY.pay[l] ? l : "en"; }

  /* ---------- the figure (stand-in) ---------- */
  fab.classList.add("masc");
  fab.insertAdjacentHTML("beforeend",
    '<svg class="masc__fig" viewBox="-50 -50 100 100" aria-hidden="true">' +
      '<g class="masc__body">' +
        '<path class="masc__w masc__w--l" d="M-16 -4 C-34 -22 -48 -14 -46 0 C-44 10 -30 12 -18 6 Z" />' +
        '<path class="masc__w masc__w--r" d="M16 -4 C34 -22 48 -14 46 0 C44 10 30 12 18 6 Z" />' +
        '<line class="masc__stem" x1="0" y1="-22" x2="0" y2="-31" />' +
        '<circle class="masc__ant" cx="0" cy="-34" r="4" />' +
        '<circle class="masc__head" cx="0" cy="0" r="22" />' +
        '<g class="masc__eyes"><ellipse cx="-8" cy="-3" rx="3.4" ry="4.6" /><ellipse cx="8" cy="-3" rx="3.4" ry="4.6" /></g>' +
        '<path class="masc__m" d="M-6 8 Q0 13 6 8" />' +
      '</g>' +
    '</svg>');
  var say = D.createElement("div");
  say.className = "masc-say";
  say.hidden = true;
  say.setAttribute("aria-hidden", "true");
  D.body.appendChild(say);

  /* ---------- states from the chat (app.js) ---------- */
  W.addEventListener("vf:masc", function (e) {
    var d = e.detail || {};
    if (d.type === "listen") { if (stage() && !!d.on !== fab.classList.contains("is-listen")) sfx(d.on ? "up" : "down"); fab.classList.toggle("is-listen", !!d.on); }
    if (d.type === "talk") fab.classList.toggle("is-talk", !!d.on);
    if (d.type === "babble") sfx("babble", d.on);
  });

  /* ---------- sound: soft synthesized notes (no files), quiet, only after the visitor opened the assistant ---------- */
  var ac = null, NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
  function note(f, at, dur, vol, type) {
    var o = ac.createOscillator(), g = ac.createGain(), lp = ac.createBiquadFilter();
    o.type = type || "sine"; o.frequency.setValueAtTime(f, at);
    lp.type = "lowpass"; lp.frequency.value = 2400;
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(lp); lp.connect(g); g.connect(ac.destination); o.start(at); o.stop(at + dur + 0.05);
  }
  function sfx(kind, n) {
    if (!ac) return;
    try {
      if (ac.state === "suspended") ac.resume();
      var t = ac.currentTime + 0.01;
      if (kind === "open") { note(659.25, t, 0.22, 0.05); note(987.77, t + 0.09, 0.3, 0.045); }
      else if (kind === "close") { note(783.99, t, 0.18, 0.035); note(523.25, t + 0.08, 0.25, 0.03); }
      else if (kind === "up") { var o = ac.createOscillator(), g = ac.createGain(); o.type = "sine"; o.frequency.setValueAtTime(600, t); o.frequency.exponentialRampToValueAtTime(1100, t + 0.14); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.035, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.25); }
      else if (kind === "down") { note(880, t, 0.12, 0.025); note(698.46, t + 0.06, 0.16, 0.022); }
      else if (kind === "babble") { var k = Math.max(3, Math.min(7, Math.round((n || 20) / 18))); for (var i = 0; i < k; i++) note(NOTES[(i * 3 + k) % NOTES.length] * (i % 2 ? 1 : 1.122), t + i * 0.085, 0.09, 0.022, "triangle"); }
    } catch (e) {}
  }
  function audioOn() { if (ac) return; var A = W.AudioContext || W.webkitAudioContext; if (A) { try { ac = new A(); } catch (e) { ac = null; } } }

  /* ---------- the stage: while the assistant is open, the character sits in the middle and the talk happens around it ---------- */
  var box = D.getElementById("bot");
  function stage() { return root.classList.contains("masc-stage"); }
  if (box) new MutationObserver(function () {
    var on = !box.hidden;
    if (on === stage()) return;
    root.classList.toggle("masc-stage", on);
    if (on) { audioOn(); land(); clearTimeout(homeT); try { sessionStorage.setItem("vf.masc.home", "1"); } catch (e) {} x = y = vx = vy = 0; fab.style.translate = ""; sfx("open"); }
    else { sfx("close"); fab.classList.remove("is-listen", "is-talk"); kick(); }
    fab.classList.remove("is-tp"); void fab.offsetWidth; fab.classList.add("is-tp"); setTimeout(function () { fab.classList.remove("is-tp"); }, 700);
  }).observe(box, { attributes: true, attributeFilter: ["hidden"] });

  /* ---------- flight: a spring pulls the figure back to its place ---------- */
  var x = 0, y = 0, vx = 0, vy = 0, tx = 0, ty = 0, raf = 0, lastY = W.scrollY, target = null, holdT = 0;
  function base() { var r = fab.getBoundingClientRect(); return { cx: r.left + r.width / 2 - x, cy: r.top + r.height / 2 - y, w: r.width }; }
  function aim() {
    if (!target) { tx = 0; ty = 0; return; }
    var r = target.getBoundingClientRect(), b = base();
    if (!r.width || r.bottom < 0 || r.top > innerHeight) { land(); return; }
    var px = r.left - b.w * 0.75, py = r.top + r.height / 2;
    if (px < b.w * 0.6) { px = r.right - b.w * 0.7; py = r.top - b.w * 0.8; } /* no room on the left (phone): over the right end of it */
    tx = px - b.cx; ty = py - b.cy;
    fab.dataset.point = r.left + r.width / 2 < px ? "l" : "r";
    fab.classList.add("is-point");
  }
  function step() {
    raf = 0;
    if (stage()) { x = y = vx = vy = 0; fab.style.translate = ""; return; }
    aim();
    vx = (vx + (tx - x) * 0.07) * 0.8;
    vy = (vy + (ty - y) * 0.07) * 0.8;
    x += vx; y += vy;
    var speed = Math.min(1, Math.hypot(vx, vy) / 14);
    fab.style.translate = x.toFixed(1) + "px " + y.toFixed(1) + "px";
    fab.style.setProperty("--tilt", Math.max(-18, Math.min(18, vx * 1.2)).toFixed(1) + "deg");
    fab.style.setProperty("--flap", (0.9 - speed * 0.7).toFixed(2) + "s");
    placeSay();
    if (Math.abs(tx - x) > 0.4 || Math.abs(ty - y) > 0.4 || Math.abs(vx) > 0.05 || Math.abs(vy) > 0.05) raf = requestAnimationFrame(step);
    else { x = tx; y = ty; fab.style.translate = target || x || y ? x + "px " + y + "px" : ""; fab.style.removeProperty("--tilt"); fab.style.removeProperty("--flap"); }
  }
  function kick() { if (!raf) raf = requestAnimationFrame(step); }

  W.addEventListener("scroll", function () {
    var dy = W.scrollY - lastY; lastY = W.scrollY;
    if (stage()) return;
    if (reduced() || target) { if (target) kick(); return; }
    /* the page carries it a little, then it flies back to its place */
    y = Math.max(-70, Math.min(70, y - dy * 0.35));
    kick();
  }, { passive: true });

  /* ---------- a short line next to the figure ---------- */
  function placeSay() {
    if (say.hidden) return;
    /* above the character's head, so it never covers what it points at */
    var r = fab.getBoundingClientRect(), w = say.offsetWidth, h = say.offsetHeight, head = fab.classList.contains("has-gl") ? r.height * 1.05 : r.height * 0.3;
    var left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2));
    var top = r.top - head - h - 6;
    if (top < 8) top = r.bottom + 10;
    say.style.left = left + "px"; say.style.top = top + "px";
  }
  function show(text, ms) {
    say.textContent = text; say.hidden = false; placeSay();
    requestAnimationFrame(function () { say.classList.add("on"); placeSay(); });
    clearTimeout(holdT); holdT = setTimeout(land, ms);
  }
  function land() {
    clearTimeout(holdT); target = null; fab.classList.remove("is-point");
    say.classList.remove("on");
    setTimeout(function () { if (!say.classList.contains("on")) say.hidden = true; }, 300);
    kick();
  }

  /* ---------- task page: point at the order button once per visit of that page ---------- */
  var io = null, pointed = {};
  function watchOrder() {
    if (io) { io.disconnect(); io = null; }
    var btn = D.getElementById("l3order"), page = D.getElementById("l3");
    if (!btn || !page || page.hidden || !("IntersectionObserver" in W)) return;
    var key = location.hash;
    io = new IntersectionObserver(function (es) {
      var e = es[es.length - 1];
      if (!e.isIntersecting || pointed[key] || !D.getElementById("bot").hidden) return;
      pointed[key] = true; io.disconnect(); io = null;
      setTimeout(function () {
        if (!D.getElementById("bot").hidden) return;
        if (!reduced()) { target = btn; kick(); }
        show(SAY.pay[lang()], 3800);
      }, 500);
    }, { threshold: 0.9 });
    io.observe(btn);
  }

  /* ---------- home: once per session, point at the business cards ---------- */
  var homeT = 0;
  function homeHint() {
    clearTimeout(homeT);
    var done = false; try { done = sessionStorage.getItem("vf.masc.home") === "1"; } catch (e) {}
    if (done || !root.classList.contains("at-home")) return;
    homeT = setTimeout(function () {
      var card = D.querySelector("#work .cc.mid") || D.querySelector("#work .cc");
      if (!card || !root.classList.contains("at-home") || !D.getElementById("bot").hidden || D.hidden) return;
      try { sessionStorage.setItem("vf.masc.home", "1"); localStorage.setItem("vf.fx.fabCue", "1"); } catch (e) {}
      if (!reduced()) { target = card; kick(); }
      show(SAY.home[lang()], 4500);
    }, 4000);
  }
  ["pointerdown", "keydown", "wheel", "touchstart"].forEach(function (ev) { W.addEventListener(ev, function () { if (homeT && !target) homeHint(); }, { passive: true }); });

  /* ---------- route change: teleport ---------- */
  function teleport() {
    land();
    if (reduced()) { watchOrder(); return; }
    fab.classList.remove("is-tp"); void fab.offsetWidth; fab.classList.add("is-tp");
    setTimeout(function () { fab.classList.remove("is-tp"); }, 700);
    setTimeout(watchOrder, 600);
    setTimeout(homeHint, 600);
  }
  W.addEventListener("hashchange", teleport);
  W.addEventListener("vf:route", function () { setTimeout(watchOrder, 600); });
  fab.addEventListener("click", land);
  W.addEventListener("resize", function () { if (target) kick(); else placeSay(); });
  setTimeout(watchOrder, 800);
  homeHint();

  /* ---------- the real character: 3D, loaded after the page is ready; the drawn figure stays if WebGL is missing ---------- */
  function load3d() {
    var c = navigator.connection;
    if (c && (c.saveData || /2g/.test(c.effectiveType || ""))) return;
    import("./mascot3d.min.js?v=" + V3D).then(function (m) {
      var api = m.mount(fab, { reduced: reduced() });
      if (!api) return;
      fab.classList.add("has-gl");
      if (!reduced()) { x = Math.min(220, innerWidth * 0.3); y = -60; kick(); fab.classList.add("is-tp"); setTimeout(function () { fab.classList.remove("is-tp"); }, 700); }
    }).catch(function () {});
  }
  if (D.readyState === "complete") setTimeout(load3d, 300); else W.addEventListener("load", function () { setTimeout(load3d, 300); });
})();
