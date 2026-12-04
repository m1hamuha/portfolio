/* "Examples of my work" page (#/works): a before/after product photo that sweeps by itself until touched,
   short product videos that play one after another while in view, and ad pictures that change in place.
   Nothing here runs or downloads video until the page is opened. */
(function () {
  var sec = document.getElementById("v-works");
  if (!sec) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var timers = [];
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function stopAll() { timers.forEach(clearTimeout); timers = []; }
  function lang() { return document.documentElement.lang || "en"; }

  /* ---------- before / after ---------- */
  var PAIRS = ["can", "sneaker", "candle"];
  var cmp = document.getElementById("wcmp"), range = cmp.querySelector("input");
  var imgA = document.getElementById("wcmpA"), imgB = document.getElementById("wcmpB");
  var touched = false, pair = 0, t0 = 0;
  function setPos(v) { cmp.style.setProperty("--pos", v + "%"); }
  function touch() { touched = true; }
  range.addEventListener("input", function () { touch(); setPos(range.value); });
  range.addEventListener("pointerdown", touch);
  range.addEventListener("keydown", touch);
  function sweep(now) {
    if (touched || sec.hidden) return;
    if (!t0) t0 = now;
    var p = Math.min((now - t0) / 3200, 1), v = 50 - 32 * Math.sin(p * Math.PI * 2);
    range.value = v; setPos(v);
    if (p < 1) { requestAnimationFrame(sweep); return; }
    later(nextPair, 1100);
  }
  function nextPair() {
    if (touched || sec.hidden) return;
    pair = (pair + 1) % PAIRS.length;
    imgA.src = "./img/pair-" + PAIRS[pair] + "-after.webp";
    imgB.src = "./img/pair-" + PAIRS[pair] + "-before.webp";
    t0 = 0;
    later(function () { requestAnimationFrame(sweep); }, 600);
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
  video.loop = false;
  video.addEventListener("ended", function () { loadReel((reel + 1) % 3); });
  video.addEventListener("click", function () { if (video.paused) video.play(); else video.pause(); });

  /* ---------- ad pictures: four tiles, one changes at a time ---------- */
  var ads = document.getElementById("wads"), SET = [7, 1, 10, 3, 8, 5, 11, 2, 9, 6, 12, 4], slots = [], shown = [];
  function url(n) { return "./img/wall-" + (n < 10 ? "0" + n : n) + (n >= 7 ? "-" + lang() : "") + ".webp"; }
  for (var i = 0; i < 4; i++) {
    var s = document.createElement("span"); s.className = "wads__s";
    s.innerHTML = '<img alt="" width="900" height="1200" loading="lazy"><img alt="" width="900" height="1200" loading="lazy">';
    ads.appendChild(s); slots.push(s); shown.push(SET[i]);
    s.firstChild.src = url(SET[i]); s.firstChild.className = "on";
  }
  var cursor = 4, slotTurn = 0;
  function swapAd() {
    if (sec.hidden) return;
    var s = slots[slotTurn], n = SET[cursor % SET.length];
    var on = s.querySelector("img.on"), off = on === s.firstChild ? s.lastChild : s.firstChild;
    off.onload = function () { off.className = "on"; on.className = ""; };
    off.src = url(n); shown[slotTurn] = n;
    cursor++; slotTurn = (slotTurn + 1) % 4;
    later(swapAd, 1800);
  }
  window.addEventListener("vf:lang", function () {
    slots.forEach(function (s, i) { var img = s.querySelector("img.on"); if (img) img.src = url(shown[i]); });
  });

  /* ---------- start when the page opens, stop when it closes ---------- */
  var running = false;
  function start() {
    if (running) return; running = true;
    if (!reduce) { if (!touched) later(function () { requestAnimationFrame(sweep); }, 700); later(swapAd, 2200); }
    loadReel(reel);
  }
  function stop() { if (!running) return; running = false; stopAll(); video.pause(); }
  function check() { if (sec.hidden) stop(); else start(); }
  new MutationObserver(check).observe(sec, { attributes: true, attributeFilter: ["hidden"] });
  document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else check(); });
  check();
})();
