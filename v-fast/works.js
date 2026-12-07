/* "Examples of my work" page (#/works), the cards under the game:
   - product photo: a scratch card. The visitor rubs out the phone shot with a finger or the mouse
     and the edited photo shows through; past half it clears itself, then "Next photo".
   - short videos: play one after another, a tap jumps to the next one.
   - ad pictures: a deck of cards; drag the top one away (or wait, it flies off by itself).
   Nothing here runs or downloads video until the page is opened. */
(function () {
  var sec = document.getElementById("v-works");
  if (!sec) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var timers = [];
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function stopAll() { timers.forEach(clearTimeout); timers = []; }
  function lang() { return document.documentElement.lang || "en"; }

  /* ---------- scratch card ---------- */
  var PAIRS = ["can", "sneaker", "candle"];
  var box = document.getElementById("wscr"), cv = box.querySelector("canvas"), ctx = cv.getContext("2d");
  var after = document.getElementById("wscrA"), pair = 0, before = new Image(), drawn = false, done = false, strokes = 0, last = null, teased = false;
  function src(n, k) { return "./img/pair-" + PAIRS[n] + "-" + k + ".webp"; }
  function cover(img, w, h) { var r = Math.max(w / img.naturalWidth, h / img.naturalHeight), iw = img.naturalWidth * r, ih = img.naturalHeight * r; return [(w - iw) / 2, (h - ih) / 2, iw, ih]; }
  function paint() {
    if (!before.complete || !before.naturalWidth) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2), w = box.clientWidth, h = box.clientHeight;
    if (!w || !h) return;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    var c = cover(before, w, h); ctx.drawImage(before, c[0], c[1], c[2], c[3]);
    ctx.globalCompositeOperation = "destination-out"; ctx.lineCap = "round"; ctx.lineJoin = "round";
    drawn = true; done = false; strokes = 0; box.classList.remove("is-done", "is-going");
  }
  function load(n) {
    pair = n; drawn = false;
    before.onload = paint; before.src = src(n, "before");
    after.src = src(n, "after");
  }
  function scratch(x0, y0, x1, y1) {
    var r = Math.max(28, box.clientWidth * 0.075);
    ctx.lineWidth = r * 2; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    if (++strokes % 8 === 0) measure();
  }
  /* how much is rubbed out: sample a coarse grid of the canvas */
  function measure() {
    var w = cv.width, h = cv.height, d, n = 0, clear = 0;
    try { d = ctx.getImageData(0, 0, w, h).data; } catch (e) { return; }
    for (var y = 8; y < h; y += 24) for (var x = 8; x < w; x += 24) { n++; if (d[(y * w + x) * 4 + 3] < 40) clear++; }
    if (n && clear / n > 0.5) reveal();
  }
  function reveal() {
    if (done) return; done = true; box.classList.add("is-done");
    later(function () { box.classList.add("is-going"); }, reduce ? 0 : 3500);
  }
  function pos(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  cv.addEventListener("pointerdown", function (e) { if (!drawn || done) return; last = pos(e); box.classList.add("is-touched"); scratch(last[0], last[1], last[0] + 0.1, last[1]); });
  cv.addEventListener("pointermove", function (e) {
    if (!drawn || done) return;
    var p = pos(e);
    if (e.pointerType === "mouse" && !e.buttons) { if (!last) { last = p; box.classList.add("is-touched"); } } /* a mouse rubs just by moving over it */
    if (last) scratch(last[0], last[1], p[0], p[1]);
    last = p;
  });
  ["pointerup", "pointerleave", "pointercancel"].forEach(function (t) { cv.addEventListener(t, function () { last = null; if (drawn && !done) measure(); }); });
  box.querySelector(".wscr__show").addEventListener("click", function () { if (drawn) { ctx.clearRect(0, 0, cv.width, cv.height); reveal(); } });
  box.querySelector(".wscr__next").addEventListener("click", function () { stopAll(); box.classList.remove("is-touched"); load((pair + 1) % PAIRS.length); });
  /* a tease when it first comes into view: one stroke wipes a strip, so the visitor sees what is under it */
  function tease() {
    if (teased || reduce || !drawn || done || box.classList.contains("is-touched")) return;
    teased = true;
    var w = box.clientWidth, h = box.clientHeight, t0 = 0, from = [w * 0.12, h * 0.7], to = [w * 0.88, h * 0.3], prev = from.slice();
    function step(ts) {
      if (!t0) t0 = ts; var p = Math.min((ts - t0) / 900, 1), e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      var x = from[0] + (to[0] - from[0]) * e, y = from[1] + (to[1] - from[1]) * e + Math.sin(e * Math.PI * 3) * h * 0.06;
      ctx.lineWidth = Math.max(18, w * 0.04); ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(x, y); ctx.stroke(); prev = [x, y];
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  window.addEventListener("resize", function () { if (drawn && !done) paint(); });

  /* ---------- videos: tap for the next one ---------- */
  var video = document.getElementById("wreel"), bars = sec.querySelectorAll(".wk__bars i"), reel = 0;
  function loadReel(n) {
    reel = n;
    video.poster = "./img/reel-" + (n + 1) + "-poster.jpg";
    video.src = "./img/reel-" + (n + 1) + ".mp4";
    bars.forEach(function (b, i) { b.className = i < n ? "done" : i === n ? "on" : ""; });
    if (!reduce) { var p = video.play(); if (p && p.catch) p.catch(function () {}); }
  }
  video.loop = false;
  video.addEventListener("ended", function () { loadReel((reel + 1) % 3); });
  video.addEventListener("click", function () { video.parentNode.classList.add("is-tapped"); loadReel((reel + 1) % 3); });

  /* ---------- ad pictures: a deck you swipe ---------- */
  var deck = document.getElementById("wads"), SET = [7, 1, 10, 3, 8, 5, 11, 2, 9, 6, 12, 4], cards = [], cursor = 0, drag = null, autoT = 0;
  function url(n) { return "./img/wall-" + (n < 10 ? "0" + n : n) + (n >= 7 ? "-" + lang() : "") + ".webp"; }
  function makeCard() {
    var c = document.createElement("span"); c.className = "wdeck__c";
    var n = SET[cursor++ % SET.length]; c._n = n;
    c.innerHTML = '<img alt="" width="900" height="1200" draggable="false">';
    c.firstChild.src = url(n);
    deck.insertBefore(c, deck.firstChild);
    cards.push(c);
    return c;
  }
  function layout() {
    cards.forEach(function (c, i) {
      var k = cards.length - 1 - i; /* 0 = top */
      c.style.zIndex = String(10 - k);
      if (c._fly) return;
      var side = k % 2 ? -1 : 1; /* fan the cards behind to both sides */
      c.style.transform = k ? "translate(" + (side * (8 + k * 6)) + "px," + (k * -6) + "px) rotate(" + (side * (3 + k * 2.5)) + "deg) scale(" + (1 - k * 0.05) + ")" : "none";
      c.style.opacity = k > 2 ? "0" : "1";
    });
  }
  /* the deck is dealt only when the page first opens, so the home page downloads none of it */
  function deal() { if (cards.length) return; for (var i = 0; i < 4; i++) makeCard(); layout(); }
  function top() { return cards[cards.length - 1]; }
  function fling(dir) {
    var c = top(); if (!c || c._fly) return;
    c._fly = true; c.classList.add("fly");
    c.style.transform = "translate(" + (dir * 130) + "%, -6%) rotate(" + (dir * 24) + "deg)"; c.style.opacity = "0";
    cards.pop();
    var nc = makeCard(); cards.pop(); cards.unshift(nc);
    layout();
    setTimeout(function () { if (c.parentNode) c.parentNode.removeChild(c); }, reduce ? 0 : 500);
  }
  function autoNext() { clearTimeout(autoT); if (sec.hidden || reduce) return; autoT = setTimeout(function () { fling(Math.random() < 0.5 ? -1 : 1); autoNext(); }, 2600); }
  deck.addEventListener("pointerdown", function (e) {
    var c = top(); if (!c || !c.contains(e.target)) return;
    drag = { c: c, x: e.clientX, y: e.clientY, dx: 0 }; c.classList.add("drag"); deck.classList.add("is-touched");
    deck.setPointerCapture(e.pointerId); clearTimeout(autoT);
  });
  deck.addEventListener("pointermove", function (e) {
    if (!drag) return; drag.dx = e.clientX - drag.x; var dy = (e.clientY - drag.y) * 0.3;
    drag.c.style.transform = "translate(" + drag.dx + "px," + dy + "px) rotate(" + (drag.dx / 14) + "deg)";
  });
  function release() {
    if (!drag) return; var d = drag; drag = null; d.c.classList.remove("drag");
    if (Math.abs(d.dx) > deck.clientWidth * 0.22) fling(d.dx > 0 ? 1 : -1);
    else if (Math.abs(d.dx) < 6) fling(1); /* a tap also sends it away */
    else layout();
    autoNext();
  }
  deck.addEventListener("pointerup", release); deck.addEventListener("pointercancel", release);
  deck.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { fling(e.key === "ArrowLeft" ? -1 : 1); autoNext(); } });
  deck.tabIndex = 0;
  window.addEventListener("vf:lang", function () { cards.forEach(function (c) { c.firstChild.src = url(c._n); }); });

  /* ---------- start when the page opens, stop when it closes ---------- */
  var running = false;
  function start() {
    if (running) return; running = true;
    if (!drawn) load(pair);
    deal();
    autoNext();
    loadReel(reel);
  }
  function stop() { if (!running) return; running = false; stopAll(); clearTimeout(autoT); video.pause(); }
  function check() { if (sec.hidden) stop(); else start(); }
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { if (es[0].isIntersecting) setTimeout(tease, 400); }, { threshold: 0.6 }).observe(box);
  new MutationObserver(check).observe(sec, { attributes: true, attributeFilter: ["hidden"] });
  document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else check(); });
  check();
})();
