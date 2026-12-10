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
  var V3D = "27b4458c"; /* cache key of mascot3d.min.js */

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
    /* the 3D fennec: a thing in its paws for the service it talks about, and small gestures */
    if (d.type === "prop") { if (d.on) fab.dataset.prop = d.on; else delete fab.dataset.prop; }
    if (/^(hello|joy|think|thinkEnd|shrug|nod)$/.test(d.type)) { try { fab.dispatchEvent(new CustomEvent("m3d", { detail: { g: d.type } })); } catch (er) {} }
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
    /* free room on the right of what it points at (computer): point from there, away from the price on the left */
    if (r.right + b.w * 1.6 < innerWidth) px = r.right + b.w * 0.75;
    else if (px < b.w * 0.6) { px = r.right - b.w * 0.7; py = r.top - b.w * 0.8; } /* no room on the left (phone): over the right end of it */
    tx = px - b.cx; ty = py - b.cy;
    fab.dataset.point = r.left + r.width / 2 < px ? "l" : "r";
    fab.classList.add("is-point"); fab.classList.remove("off");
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
    else { x = tx; y = ty; fab.style.translate = target || x || y ? x + "px " + y + "px" : ""; placeSay(true, true); fab.style.removeProperty("--tilt"); fab.style.removeProperty("--flap"); }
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
  /* how much of the page a box at (x, y) would cover: text, prices, buttons and pictures count, empty background does not */
  function covers(x, y, w, h) {
    var bad = 0;
    for (var i = 0; i < 5; i++) for (var j = 0; j < 3; j++) {
      var px = x + w * (0.04 + 0.23 * i), py = y + h * (0.12 + 0.38 * j);
      if (px < 0 || py < 0 || px > innerWidth || py > innerHeight) { bad += 3; continue; }
      var els = document.elementsFromPoint(px, py), el = null;
      for (var k = 0; k < els.length; k++) { if (els[k] !== say && !fab.contains(els[k]) && els[k] !== fab) { el = els[k]; break; } }
      if (!el || el === document.body || el === document.documentElement) continue;
      if (/^(A|BUTTON|IMG|INPUT|TEXTAREA|SVG|H1|H2|H3|H4|P|LI|B|STRONG|SPAN|MARK|EM|SMALL|LABEL)$/i.test(el.tagName)) { bad++; continue; }
      for (var n = el.firstChild; n; n = n.nextSibling) { if (n.nodeType === 3 && n.nodeValue.trim()) { bad++; break; } }
    }
    return bad;
  }
  var sayIdx = -1;
  function placeSay(choose, final) {
    if (say.hidden) return;
    /* next to the character, on the side where it covers the least: never over the price or the button it points at */
    var r = fab.getBoundingClientRect(), w = say.offsetWidth, h = say.offsetHeight, head = fab.classList.contains("has-gl") ? r.height * 1.05 : r.height * 0.3;
    var cx = r.left + r.width / 2, clampX = function (x) { return Math.max(8, Math.min(innerWidth - w - 8, x)); }, clampY = function (y) { return Math.max(8, Math.min(innerHeight - h - 8, y)); };
    var spots = [
      [clampX(cx - w / 2), r.top - head - h - 6],
      [clampX(r.left - w - 10), clampY(r.top + r.height / 2 - h / 2 - head * 0.3)],
      [clampX(r.right + 10), clampY(r.top + r.height / 2 - h / 2 - head * 0.3)],
      [clampX(cx - w / 2), r.bottom + 10]
    ];
    /* the side is picked when the character stops (cheap and steady); in flight the bubble just follows */
    if (!choose && sayIdx > -1 && spots[sayIdx][1] >= 8) { say.style.left = spots[sayIdx][0] + "px"; say.style.top = Math.min(innerHeight - h - 8, spots[sayIdx][1]) + "px"; return; }
    var best = null, bestBad = 1e9;
    spots.forEach(function (sp, i) {
      if (sp[1] < 8 || sp[1] + h > innerHeight - 8) return;
      var b = covers(sp[0], sp[1], w, h);
      if (target) { var tr = target.getBoundingClientRect(); if (sp[0] < tr.right && sp[0] + w > tr.left && sp[1] < tr.bottom && sp[1] + h > tr.top) b += 20; }
      if (b < bestBad) { bestBad = b; best = sp; sayIdx = i; }
    });
    if (!best) { best = [clampX(cx - w / 2), clampY(r.top - head - h - 6)]; sayIdx = -1; }
    /* no free spot once it has arrived: it only points and says nothing, rather than cover the price or a text */
    if (final) say.classList.toggle("is-muted", bestBad > 0 && !!target);
    say.style.left = best[0] + "px"; say.style.top = best[1] + "px";
  }
  function show(text, ms) {
    say.textContent = text; say.hidden = false; sayIdx = -1; say.classList.remove("is-muted"); placeSay(true);
    setTimeout(function () { if (!say.hidden) placeSay(true, true); }, 1100);
    requestAnimationFrame(function () { say.classList.add("on"); placeSay(true); });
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
  W.addEventListener("resize", function () { if (target) kick(); else placeSay(true); });
  setTimeout(watchOrder, 800);
  homeHint();

  /* ---------- the real character: 3D, loaded after the page is ready; the drawn figure stays if WebGL is missing ---------- */
  function load3d() {
    var c = navigator.connection;
    if (c && (c.saveData || /2g/.test(c.effectiveType || ""))) return;
    import("./mascot3d.min.js?v=" + V3D).then(function (m) {
      var api = m.mount(fab, { reduced: reduced() });
      if (!api) return;
      return api.ready.then(function () {
      fab.classList.add("has-gl");
      if (!reduced()) { x = Math.min(220, innerWidth * 0.3); y = -60; kick(); fab.classList.add("is-tp"); setTimeout(function () { fab.classList.remove("is-tp"); }, 700); }
      });
    }).catch(function () {});
  }
  if (D.readyState === "complete") setTimeout(load3d, 300); else W.addEventListener("load", function () { setTimeout(load3d, 300); });
})();
