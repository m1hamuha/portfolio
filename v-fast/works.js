/* "Examples of my work" page (#/works), the cards under the game. Every card moves by itself in
   a loop, the same calm way, and the whole card opens the service:
   - product photo: before/after wipes back and forth, then the next product;
   - short videos: play one after another;
   - ad pictures: one at a time, with a slow zoom.
   Nothing runs or downloads until the page is opened, and it all stops when the page closes. */
(function () {
  var sec = document.getElementById("v-works");
  if (!sec) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var timers = [], running = false;
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function lang() { return document.documentElement.lang || "en"; }

  /* ---------- before / after ---------- */
  var PAIRS = ["can", "sneaker", "candle"], pair = 0, t0 = 0;
  var cmp = document.getElementById("wcmp"), imgA = document.getElementById("wcmpA"), imgB = document.getElementById("wcmpB");
  function setPos(v) { cmp.style.setProperty("--pos", v.toFixed(2) + "%"); }
  function sweep(now) {
    if (!running) return;
    if (!t0) t0 = now;
    var p = Math.min((now - t0) / 4200, 1);
    setPos(50 - 42 * Math.cos(p * Math.PI * 2)); /* 8% → 92% → 8%: before, after, before */
    if (p < 1) { requestAnimationFrame(sweep); return; }
    later(nextPair, 600);
  }
  function nextPair() {
    pair = (pair + 1) % PAIRS.length;
    imgA.src = "./img/pair-" + PAIRS[pair] + "-after.webp";
    imgB.src = "./img/pair-" + PAIRS[pair] + "-before.webp";
    t0 = 0; later(function () { requestAnimationFrame(sweep); }, 300);
  }

  /* ---------- videos ---------- */
  var video = document.getElementById("wreel"), bars = sec.querySelectorAll(".wk__bars i"), reel = 0;
  function loadReel(n) {
    reel = n;
    video.poster = "./img/reel-" + (n + 1) + "-poster.jpg";
    video.src = "./img/reel-" + (n + 1) + ".mp4";
    bars.forEach(function (b, i) { b.className = i < n ? "done" : i === n ? "on" : ""; });
    if (!reduce) { var p = video.play(); if (p && p.catch) p.catch(function () {}); }
  }
  video.addEventListener("ended", function () { loadReel((reel + 1) % 3); });

  /* ---------- ad pictures ---------- */
  var ads = document.getElementById("wads"), SET = [7, 1, 10, 3, 8, 5, 11, 2, 9, 6, 12, 4], cur = 0, slots = [];
  function url(n) { return "./img/wall-" + (n < 10 ? "0" + n : n) + (n >= 7 ? "-" + lang() : "") + ".webp"; }
  function deal() {
    if (slots.length) return;
    for (var i = 0; i < 2; i++) { var im = document.createElement("img"); im.alt = ""; im.width = 900; im.height = 1200; ads.appendChild(im); slots.push(im); }
    slots[0].src = url(SET[0]); slots[0].className = "on";
  }
  function swapAd() {
    if (!running) return;
    var on = slots[0].className === "on" ? slots[0] : slots[1], off = on === slots[0] ? slots[1] : slots[0];
    cur = (cur + 1) % SET.length;
    off.onload = function () { off.className = "on"; on.className = ""; };
    off.src = url(SET[cur]);
    later(swapAd, 2600);
  }
  window.addEventListener("vf:lang", function () { var on = ads.querySelector("img.on"); if (on) on.src = url(SET[cur]); });

  /* ---------- start when the page opens, stop when it closes ---------- */
  function start() {
    if (running) return; running = true;
    deal(); loadReel(reel);
    if (!reduce) { t0 = 0; later(function () { requestAnimationFrame(sweep); }, 500); later(swapAd, 2600); }
  }
  function stop() { if (!running) return; running = false; timers.forEach(clearTimeout); timers = []; video.pause(); }
  function check() { if (sec.hidden || document.hidden) stop(); else start(); }
  new MutationObserver(check).observe(sec, { attributes: true, attributeFilter: ["hidden"] });
  document.addEventListener("visibilitychange", check);
  window.addEventListener("pageshow", check);
  window.addEventListener("pagehide", stop);
  check();
})();
