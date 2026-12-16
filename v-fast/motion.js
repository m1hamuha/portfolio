/* Motion layer: the Three.js hero scene (loaded after the page, never blocks it) and
   GSAP ScrollTrigger for scroll-driven, film-like moves. Without WebGL or GSAP the page
   simply stays static. */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var host = document.getElementById("gl");
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  if (hasGsap) {
    window.gsap.registerPlugin(window.ScrollTrigger);
    document.documentElement.classList.add("has-gsap");
  }

  /* 3D hero: load after first paint */
  function loadScene() {
    if (!host) return;
    /* fixed full-screen background */
    import("./scene.min.js?v=e52d7051").then(function (m) {
      var scene = m.start(host, { reduce: reduce });
      if (!scene) return;
      document.documentElement.classList.add("has-gl");
      /* the scene sits behind the whole site: bright on the first screen, dim behind content,
         and on a business page the camera flies to that business's node */
      var NICHES = ["salon", "cafe", "shop", "trades", "fitness", "clinic", "cleaning", "office", "other"];
      var bg = document.getElementById("gl");
      var HOME = 0.5; /* the home screen now has text and a picture over the scene */
      function dim(v) { bg.style.setProperty("--gl", String(v)); }
      function sync() {
        var h = location.hash, nm = h.match(/^#\/for\/([a-z]+)/), sv = /^#\/[a-z]+$/.test(h);
        if (nm) { scene.focus(NICHES.indexOf(nm[1])); dim(/\/for\/[a-z]+\/[a-z]+/.test(h) ? 0.14 : 0.45); }
        else if (sv) { scene.focus(-1); dim(0.18); }
        else if (h === "#contact") { scene.focus(-1); dim(0.18); }
        else { scene.focus(-1); dim(HOME); }
      }
      window.addEventListener("hashchange", sync);
      sync();
      if (hasGsap) {
        window.ScrollTrigger.create({
          trigger: ".hero", start: "top top", end: "bottom top", scrub: true,
          onUpdate: function (s) { scene.setProgress(s.progress); if (!/^#\//.test(location.hash)) dim(HOME * (1 - s.progress * 0.65)); },
        });
      }
    }).catch(function () {});
  }
  if ("requestIdleCallback" in window) window.requestIdleCallback(loadScene, { timeout: 1200 });
  else setTimeout(loadScene, 300);

  if (!hasGsap || reduce) return;
  var gsap = window.gsap;

  function anim(sel, from, to) { var els = typeof sel === "string" ? document.querySelectorAll(sel) : sel; if (els && els.length) gsap.fromTo(els, from, to); }

  /* the hero text drifts up and fades as the camera flies into the core */
  if (document.querySelector(".hero h1")) {
    gsap.fromTo(".hero h1, .hero__ask", { yPercent: 0, opacity: 1 }, {
      yPercent: -35, opacity: 0.15, ease: "none", immediateRender: false,
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
    });
  }

  /* each step enters with a short camera-like move */
  window.addEventListener("hashchange", function () {
    var sec = document.querySelector(".svc:not([hidden])");
    if (!sec) { window.ScrollTrigger.refresh(); return; }
    anim(sec.querySelectorAll(".svc__head, .l3__line, .l3__demo, .l3__buy"), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.08, ease: "expo.out" });
  });
})();
