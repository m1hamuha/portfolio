(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var LANGS = ["en", "de", "uk", "ru"];
  var D = window.I18N;
  var lang = "en";
  var timers = {};
  var resay = function () {};
  var refillL3 = function () {};
  var repaintCards = function () {};
  var relocWall = function () {};
  var PAIRS = ["can", "candle", "sneaker"];

  /* ---------- i18n ---------- */
  var originals = {};
  $$("[data-i18n]").forEach(function (el) { originals[el.dataset.i18n] = el.textContent; });
  $$("[data-i18n-html]").forEach(function (el) { originals[el.dataset.i18nHtml] = el.innerHTML; });
  $$("[data-i18n-aria]").forEach(function (el) { originals[el.dataset.i18nAria] = el.getAttribute("aria-label"); });

  function t(key) {
    var v = D[lang] && D[lang][key];
    if (v == null) v = D.en[key];
    if (v == null) v = originals[key];
    return v;
  }

  function pickLang() {
    var q = new URLSearchParams(location.search).get("lang");
    if (LANGS.indexOf(q) > -1) return q;
    try {
      var s = localStorage.getItem("lang");
      if (LANGS.indexOf(s) > -1) return s;
    } catch (e) {}
    var n = (navigator.language || "en").slice(0, 2).toLowerCase();
    return LANGS.indexOf(n) > -1 ? n : "en";
  }

  function setLang(next, persist) {
    lang = next;
    document.documentElement.lang = lang;
    document.title = t("meta.title");
    var md = $('meta[name="description"]');
    if (md) md.setAttribute("content", t("meta.desc"));
    var canon = $('link[rel="canonical"]');
    if (canon) canon.href = "https://m1hamuha.github.io/portfolio/v-fast/" + (lang === "en" ? "" : "?lang=" + lang);
    $$("[data-i18n]").forEach(function (el) { el.textContent = t(el.dataset.i18n); });
    if (window.firmLadRepaint) window.firmLadRepaint();
    if (window.firmExRepaint) window.firmExRepaint();
    $$("[data-i18n-html]").forEach(function (el) { el.innerHTML = t(el.dataset.i18nHtml); });
    $$("[data-i18n-aria]").forEach(function (el) { el.setAttribute("aria-label", t(el.dataset.i18nAria)); });
    $$("[data-i18n-ph]").forEach(function (el) { el.setAttribute("placeholder", t(el.dataset.i18nPh)); });
    $$(".lang button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.lang === lang)); });
    if (persist) {
      try { localStorage.setItem("lang", lang); } catch (e) {}
      var u = new URL(location.href);
      if (lang === "en") u.searchParams.delete("lang"); else u.searchParams.set("lang", lang);
      history.replaceState(null, "", u);
    }
    resay();
    refillL3();
    window.dispatchEvent(new CustomEvent("vf:lang", { detail: { lang: lang } }));
    repaintCards();
    relocWall();
    paintOrder();
    startChat();
    startTerm();
  }

  $$(".lang button").forEach(function (b) {
    b.addEventListener("click", function () { setLang(b.dataset.lang, true); });
  });

  /* ---------- reveal ---------- */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
  $$(".rv").forEach(function (el) { io.observe(el); });

  /* Run a looping demo only while it is on screen. */
  function whenVisible(el, start, stop) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.isIntersecting ? start() : stop(); });
    }, { threshold: 0.2 }).observe(el);
  }

  /* ---------- photo page: before / after ----------
     The slider sweeps by itself and steps through the photo pairs until the
     visitor touches it; from then on it is theirs. It starts when it comes into view. */
  (function () {
    var cmp = $("#cmp"), range = $("input", cmp), before = $("#cmpBefore"), after = $("#cmpAfter");
    var touched = false, pair = 0, t0 = 0;
    function set(v) { cmp.style.setProperty("--pos", v + "%"); }
    function stop() { touched = true; clearTimeout(timers.cmp); }
    range.addEventListener("input", function () { stop(); set(range.value); });
    range.addEventListener("pointerdown", stop);
    range.addEventListener("keydown", stop);
    if (reduce) return;
    /* the other photo pairs load only once this slider is on screen (a light first load) */
    function preload() { for (var i = 1; i < PAIRS.length; i++) { new Image().src = "./img/pair-" + PAIRS[i] + "-before.webp"; new Image().src = "./img/pair-" + PAIRS[i] + "-after.webp"; } }

    function sweep(now) {
      if (touched) return;
      if (!t0) t0 = now;
      var p = Math.min((now - t0) / 3600, 1);
      /* 50 → 25 → 75 → 50: show more of the "after" side, then more of the "before" side. */
      var v = 50 - 25 * Math.sin(p * Math.PI * 2);
      range.value = v; set(v);
      if (p < 1) { requestAnimationFrame(sweep); return; }
      timers.cmp = setTimeout(next, 900);
    }
    function next() {
      if (touched) return;
      pair = (pair + 1) % PAIRS.length;
      before.src = "./img/pair-" + PAIRS[pair] + "-before.webp";
      after.src = "./img/pair-" + PAIRS[pair] + "-after.webp";
      t0 = 0;
      timers.cmp = setTimeout(function () { requestAnimationFrame(sweep); }, 700);
    }
    var started = false;
    whenVisible(cmp, function () {
      if (started) return;
      started = true; preload();
      timers.cmp = setTimeout(function () { requestAnimationFrame(sweep); }, 900);
    }, function () {});
  })();

  /* ---------- content calendar ---------- */
  (function () {
    var grid = $("#cal");
    var pics = ["t-01.webp", "t-02.webp", "t-03.webp", "t-04.webp", "t-05.webp", "t-09.webp", "t-12.webp", "t-08.webp"];
    var order = [0, 2, 4, 1, 7, 9, 3, 11, 5, 13, 6, 8, 10, 12];
    for (var d = 0; d < 14; d++) {
      var c = document.createElement("div");
      c.className = "cal__cell";
      c.innerHTML = '<img src="./img/' + pics[d % pics.length] + '" alt="" loading="lazy" width="150" height="200">';
      grid.appendChild(c);
    }
    var cells = $$(".cal__cell", grid), n = 0;
    if (reduce) { cells.forEach(function (c) { c.classList.add("on"); }); return; }
    function tick() {
      if (n >= 14) {
        timers.cal = setTimeout(function () {
          cells.forEach(function (c) { c.classList.remove("on"); });
          n = 0;
          timers.cal = setTimeout(tick, 700);
        }, 2600);
        return;
      }
      cells[order[n]].classList.add("on");
      n++;
      timers.cal = setTimeout(tick, 380);
    }
    whenVisible(grid, function () { clearTimeout(timers.cal); tick(); }, function () { clearTimeout(timers.cal); });
  })();

  /* ---------- chat ---------- */
  var chatVisible = false;
  function bubble(kind, text) {
    var b = document.createElement("div");
    b.className = "bub bub--" + kind;
    b.textContent = text;
    return b;
  }
  function startChat() {
    var box = $("#chat"), script = t("chat");
    clearTimeout(timers.chat);
    box.innerHTML = "";
    box.style.minHeight = "";
    script.forEach(function (m) { box.appendChild(bubble(m[0], m[1])); });
    if (reduce || !chatVisible) return;
    /* Reserve the height of the full conversation so the loop never moves the page. */
    box.style.minHeight = box.offsetHeight + "px";
    box.innerHTML = "";
    var i = 0;
    (function next() {
      if (i >= script.length) { timers.chat = setTimeout(startChat, 3600); return; }
      var m = script[i++];
      if (m[0] === "b") {
        var typing = document.createElement("div");
        typing.className = "bub bub--b bub--t";
        typing.innerHTML = "<i></i><i></i><i></i>";
        box.appendChild(typing);
        timers.chat = setTimeout(function () {
          box.replaceChild(bubble("b", m[1]), typing);
          timers.chat = setTimeout(next, 1100);
        }, 1000);
      } else {
        box.appendChild(bubble("u", m[1]));
        timers.chat = setTimeout(next, 800);
      }
    })();
  }
  whenVisible($("#chat"),
    function () { chatVisible = true; startChat(); },
    function () { chatVisible = false; clearTimeout(timers.chat); });

  /* ---------- "terminal": a short job report typed out in the visitor's language ---------- */
  var termVisible = false;
  function startTerm() {
    var box = $("#term"), lines = t("term");
    clearTimeout(timers.term);
    function line(cls, text) { var d = document.createElement("div"); d.className = cls; d.textContent = text; box.appendChild(d); return d; }
    box.innerHTML = "";
    if (reduce || !termVisible) { lines.forEach(function (l) { line(l[0], l[1]); }); return; }
    var el = line("cmd cur", ""), cmd = lines[0][1], k = 0;
    (function type() {
      el.textContent = cmd.slice(0, ++k);
      if (k < cmd.length) { timers.term = setTimeout(type, 55); return; }
      el.classList.remove("cur");
      var i = 1;
      (function out() {
        if (i >= lines.length) { timers.term = setTimeout(startTerm, 3800); return; }
        line(lines[i][0], lines[i][1]); i++;
        timers.term = setTimeout(out, 520);
      })();
    })();
  }
  whenVisible($("#term"),
    function () { termVisible = true; startTerm(); },
    function () { termVisible = false; clearTimeout(timers.term); });

  /* ---------- work: endless strips of images moving in opposite directions ----------
     Pictures 7-12 carry a short caption, rendered once per language, so they follow the language switch. */
  (function () {
    var wall = $("#wall");
    var sets = [[1, 7, 5, 10], [8, 6, 2, 11], [3, 9, 4, 12]];
    function url(n) { return "./img/wall-" + (n < 10 ? "0" + n : n) + (n >= 7 ? "-" + lang : "") + ".webp"; }
    sets.forEach(function (set) {
      var col = document.createElement("div"), track = document.createElement("div"), html = "";
      col.className = "wall__col"; track.className = "wall__track";
      for (var r = 0; r < 2; r++) set.forEach(function (n) { html += '<img data-n="' + n + '" src="' + url(n) + '" alt="" loading="lazy" width="900" height="1200">'; });
      track.innerHTML = html; col.appendChild(track); wall.appendChild(col);
    });
    relocWall = function () {
      $$("#wall img").forEach(function (im) {
        var n = +im.dataset.n;
        if (n >= 7 && im.getAttribute("src") !== url(n)) im.src = url(n);
      });
    };
  })();

  /* ---------- reel: three short videos in a row, like stories ----------
     Plays only while on screen; a tap or click jumps to the next one. */
  (function () {
    var v = $("#reel"), bars = $$(".reel__bars span"), next = $(".reel__next"), N = bars.length, cur = 0, started = false;
    if (reduce) { v.controls = true; next.hidden = true; $(".reel__bars").hidden = true; return; }
    v.controls = false;
    function paint(p) { bars.forEach(function (b, k) { b.style.setProperty("--p", k < cur ? 1 : k === cur ? p : 0); }); }
    function play() { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
    function show(i) {
      cur = i % N;
      v.poster = "./img/reel-" + (cur + 1) + "-poster.jpg";
      v.src = "./img/reel-" + (cur + 1) + ".mp4";
      v.load();
      paint(0);
      play();
    }
    v.addEventListener("timeupdate", function () { if (v.duration) paint(v.currentTime / v.duration); });
    v.addEventListener("ended", function () { show(cur + 1); });
    next.addEventListener("click", function () { show(cur + 1); });
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) { v.pause(); return; }
        if (started) play(); else { started = true; show(0); }
      });
    }, { threshold: 0.25 }).observe(v);
  })();

  /* ---------- contact form ---------- */
  (function () {
    var form = $("#form"), msg = $("#formMsg"), btn = $("button[type=submit]", form), busy = false;
    var ENDPOINT = "https://formsubmit.co/ajax/kostinmihail40@gmail.com";
    var last = null;
    resay = function () { if (last) say(last[0], last[1], last[2], true); }; /* language switch: repaint in place, never scroll */
    var sentLabel = "", sentText = "", sentOrd = null; /* sentOrd: [id, niche] so the "sent" card follows a language switch */
    function clearBad() { $$(".form__bad", form).forEach(function (x) { x.remove(); }); $$("[aria-invalid]", form).forEach(function (x) { x.removeAttribute("aria-invalid"); }); }
    function markBad(name) {
      clearBad();
      var f = $('[name="' + name + '"]', form), b = document.createElement("small");
      b.className = "form__bad"; b.dataset.bad = name; b.textContent = t("fm.bad." + name);
      f.setAttribute("aria-invalid", "true"); f.parentNode.appendChild(b); f.focus();
    }
    form.addEventListener("input", function (e) { if (e.target.hasAttribute && e.target.hasAttribute("aria-invalid")) clearBad(); });
    function say(kind, key, withMail, quiet) {
      last = [kind, key, withMail];
      $$(".form__bad", form).forEach(function (x) { x.textContent = t("fm.bad." + x.dataset.bad); });
      if (!key) return;
      msg.hidden = false;
      if (msg.scrollIntoView && !quiet) setTimeout(function () { msg.scrollIntoView({ block: key === "fm.ok" ? "center" : "nearest", behavior: "smooth" }); }, 50);
      msg.className = "form__msg " + kind;
      msg.textContent = "";
      if (key === "fm.ok" && form.classList.contains("sent")) {
        if (sentOrd) sentLabel = labelFor(sentOrd[0], sentOrd[1]);
        if (sentLabel) { var bl = document.createElement("b"); bl.textContent = sentLabel; msg.appendChild(bl); }
        var sp = document.createElement("span"); sp.textContent = t(key); msg.appendChild(sp);
        var w = document.createElement("a"); w.className = "btn btn--wa"; w.target = "_blank"; w.rel = "noopener";
        w.href = WA + "?text=" + encodeURIComponent(sentText || t("wa.hero")); w.textContent = t("fm.wa"); msg.appendChild(w);
        return;
      }
      msg.appendChild(document.createTextNode(t(key)));
      if (withMail) {
        var a = document.createElement("a");
        a.href = "mailto:kostinmihail40@gmail.com";
        a.textContent = "kostinmihail40@gmail.com";
        msg.appendChild(document.createTextNode(" "));
        msg.appendChild(a);
      }
    }
    $("#formOpen").addEventListener("click", function () {
      form.classList.remove("is-closed"); this.setAttribute("aria-expanded", "true");
      var f = $('[name="name"]', form); if (f) setTimeout(function () { f.focus(); fitTa($('[name="message"]', form)); }, 30);
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (busy) return;
      var f = new FormData(form);
      var name = String(f.get("name") || "").trim(), email = String(f.get("email") || "").trim(), message = String(f.get("message") || "").trim();
      if (String(f.get("_honey") || "").trim()) { say("ok", "fm.ok"); form.reset(); return; }
      var bad = !name ? "name" : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "email" : !message ? "message" : "";
      if (bad) { msg.hidden = true; markBad(bad); last = ["err", "", false]; return; }
      clearBad();
      sentLabel = order ? labelFor(order) : ""; sentOrd = order ? [order, order.indexOf("firm") === 0 ? null : orderNiche] : null;
      if (sentLabel && message.indexOf(sentLabel) < 0) message = sentLabel + "\n\n" + message;
      sentText = message;
      busy = true; btn.disabled = true; say("ok", "fm.sending");
      var ctl = new AbortController(), to = setTimeout(function () { ctl.abort(); }, 15000);
      fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        signal: ctl.signal,
        body: JSON.stringify({
          name: name, email: email, message: message, _replyto: email,
          _subject: "New portfolio request" + (sentLabel ? ": " + sentLabel : ": Kostin Automation"), _template: "table", order: sentLabel || "-",
          source: "portfolio-contact", language: lang, page: location.origin + location.pathname,
        }),
      })
        .then(function (r) { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
        .then(function (j) {
          if (j && String(j.success) === "false") throw new Error("rejected");
          markSent(); form.classList.add("sent"); say("ok", "fm.ok"); form.reset();
        })
        .catch(function () { say("err", "fm.err", true); })
        .then(function () { clearTimeout(to); busy = false; btn.disabled = false; });
    });
  })();

  /* ---------- messengers and the chosen offer ----------
     Tapping "Order" on a page or a price card remembers what was chosen, shows it
     next to the messenger buttons and prefills the WhatsApp text and the form. */
  var WA = "https://wa.me/491709094298";
  var ctxNiche = null;
  var order = null, orderNiche = null, lastAuto = "", TG = "https://t.me/onomamichail";
  /* id -> [name key, "from" prefix?, amount] ; plans are named under social media */
  var ORD = {
    social: ["sv.social.h", 1, "€10"], bot: ["sv.bot.h", 1, "€79"], content: ["sv.content.h", 1, "€1"],
    reports: ["sv.reports.h", 1, "€19"], docs: ["sv.docs.h", 1, "€19"], reviews: ["sv.reviews.h", 1, "€15"],
    data: ["sv.data.h", 1, "€29"], site: ["sv.site.h", 1, "€29"], leads: ["sv.leads.h", 1, "€29"], mail: ["sv.mail.h", 1, "€19"],
    translate: ["sv.translate.h", 1, "€5"], assistant: ["sv.assistant.h", 1, "€49"], hiring: ["sv.hiring.h", 1, "€15"], custom: ["sv.custom.h", 0, ""], firm: ["firm.order", 1, "€300"], firmtry: ["firm.lad.1", 1, "€49"], firmsetup: ["firm.setup", 1, "€300"], firmcare: ["firm.lad.3", 1, "€99"],
    photo: ["pm.photo", 0, "€1"], video: ["pm.video", 1, "€8"],
    plan1: ["pl.1", 0, "€10 " ], plan2: ["pl.2", 0, "€25 "], plan3: ["pl.3", 0, "€40 "]
  };
  function labelFor(id) {
    var o = ORD[id], name = t(o[0]);
    var nn = arguments.length > 1 ? arguments[1] : (order ? orderNiche : ctxNiche);
    var isFirm = id.indexOf("firm") === 0, pre = nn && !isFirm ? t("n." + nn) + ": " : "";
    var nb = function (x) { return x.replace(/ /g, " "); };
    /* company offers never take a business prefix; a picked price step is named after the offer */
    if (isFirm) return id === "firm" ? name : t("firm.order") + ": " + name + ", " + nb(t("pr.from") + " " + o[2] + " " + (id === "firmcare" ? t("pr.mo") : t("pr.once")));
    if (id.indexOf("plan") === 0) return pre + t("sv.social.h") + ", " + name + ": " + nb(o[2] + t("pr.mo"));
    if (id === "content") return pre + name + ": " + nb("€1 " + t("pr.photo"));
    if (id === "social") return pre + name + ": " + nb(t("pr.from") + " " + o[2] + " " + t("pr.mo"));
    return pre + (o[2] ? name + ": " + nb((o[1] ? t("pr.from") + " " : "") + o[2] + " " + t("pr.once")) : name);
  }
  function fitTa(ta) { if (!ta || !ta.offsetParent) return; ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight + 4, 260) + "px"; }
  function paintOrder() {
    var box = $("#order"), lab = $("#orderLabel"), ta = $('#form [name="message"]');
    lab.textContent = order ? labelFor(order) : "";
    box.hidden = !order;
    var auto = order ? (order.indexOf("firm") === 0 ? t("firm.talk") : t("wa.order")) + lab.textContent : "";
    if (ta.value.indexOf(lastAuto) === 0) ta.value = auto + ta.value.slice(lastAuto.length);
    lastAuto = auto;
    var seen = !order && l3ctx && l3 && !l3.hidden && ORD[l3ctx[1]] ? t("wa.order") + labelFor(l3ctx[1], l3ctx[0]) : "";
    var text = order ? auto : seen || t("wa.hero");
    $$("[data-wa]").forEach(function (a) { a.href = WA + "?text=" + encodeURIComponent(text); });
    $$('a[href^="' + TG + '"]').forEach(function (a) { a.href = TG + "?text=" + encodeURIComponent(text); });
    $("#ctH").textContent = t("ct.h2");
    var cv = order && orderNiche ? content(orderNiche, order) : null, waFirst = !!(cv && cv.v && /chat|reminder/.test(cv.v.type));
    $$("#contact .msgs .btn").forEach(function (a) { var wa = a.hasAttribute("data-wa"); a.classList.toggle("btn--ink", wa === waFirst); a.classList.toggle("btn--wa", wa !== waFirst); });
    fitTa(ta);
    paintPay();
  }
  /* PayPal: half up front for the chosen service (prices are "from", so it is paid once the details are agreed);
     with nothing chosen, or a package without a fixed price, the visitor types the amount agreed in the chat */
  var PP = "https://paypal.me/automationKostin";
  function paintPay() {
    var go = $("#payGo"), tx = $("#payT"); if (!go || !tx) return;
    var o = order && ORD[order], eur = o && o[1] && o[2] && order !== "content" && order !== "photo" ? +String(o[2]).replace(/[^\d.]/g, "") : 0;
    if (eur) {
      var half = Math.round(eur * 50) / 100;
      go.href = PP + "/" + half.toFixed(2) + "EUR";
      tx.textContent = t("pay.half").replace("{a}", "€" + (half % 1 ? half.toFixed(2).replace(".", lang === "en" ? "." : ",") : half)).replace("{p}", o[2]);
    } else { go.href = PP; tx.textContent = t("pay.any"); }
  }
  $('#form [name="message"]').addEventListener("input", function () { fitTa(this); });
  var orderAt = null; /* the page the order was made on: coming back to it keeps the choice */
  function keepOrder() { try { if (order) sessionStorage.setItem("vf.order", JSON.stringify({ id: order, niche: orderNiche, at: orderAt })); else sessionStorage.removeItem("vf.order"); } catch (e) {} }
  function setOrder(id, niche, at) { order = id || null; orderNiche = order ? niche || null : null; orderAt = order ? at || null : null; keepOrder(); paintOrder(); }
  /* Back + Forward or a reload on #contact: the choice comes back (same tab only) */
  function restoreOrder(prev) {
    if (order) return;
    var s = null; try { s = JSON.parse(sessionStorage.getItem("vf.order") || "null"); } catch (e) {}
    if (!s || !s.id || !ORD[s.id]) return;
    if (prev && prev !== "#contact" && prev !== s.at) return; /* came from another page: a fresh start */
    if (s.off && !prev) return; /* the choice was already let go (visitor moved on): a reload does not bring it back */
    order = s.id; orderNiche = s.niche || null; orderAt = s.at || null; paintOrder();
  }
  /* the order was really sent (form or messenger): only now it counts as ordered */
  function markSent() {
    if (!order || !orderNiche || order === "custom" || order.indexOf("firm") === 0) return;
    var id = order.indexOf("plan") === 0 ? "social" : order;
    var o = stored("ordered"); if (!Array.isArray(o)) o = [];
    var k = orderNiche + "/" + id; if (o.indexOf(k) < 0) o.push(k); store("ordered", o);
  }
  $$("[data-order]").forEach(function (el) { el.addEventListener("click", function () {
    if (!el.dataset.order) return; setOrder(el.dataset.order, el.dataset.order.indexOf("firm") === 0 ? null : ctxNiche, location.hash);
    window.dispatchEvent(new CustomEvent("vf:order", { detail: { niche: orderNiche, order: order } }));
  }); });
  $$("#contact .msgs a").forEach(function (a) { a.addEventListener("click", markSent); });
  $("#orderClear").addEventListener("click", function () { setOrder(null); });

  /* ---------- company page: six pictures, the whole list opens under "Full list" ---------- */
  /* company page: price steps. Pick one, the ball hops onto it and the button below names it. */
  (function () {
    var lad = $("#firmLad"), go = $("#firmLadGo");
    if (!lad || !go) return;
    var steps = $$(".firm-lad__s", lad), ball = $(".firm-lad__ball", lad), name = $("#firmLadName"), cur = steps[0];
    function place() {
      if (!lad.offsetParent) { ball.classList.remove("is-on"); return; }
    var phone = window.matchMedia("(max-width: 760px)").matches;
      ball.style.left = (phone ? cur.offsetLeft + cur.offsetWidth - 6 : cur.offsetLeft + cur.offsetWidth / 2) + "px";
      ball.style.top = cur.offsetTop + "px";
      ball.classList.add("is-on");
    }
    function pick(b) {
      cur = b;
      steps.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      go.dataset.order = b.dataset.pick;
      name.textContent = $(".firm-lad__n", b).textContent + ", " + $(".firm-lad__p", b).textContent.replace(/\s+/g, "\u00a0").trim();
      place();
    }
    steps.forEach(function (b) { b.addEventListener("click", function () { pick(b); }); });
    window.addEventListener("resize", place);
    window.addEventListener("hashchange", function () { setTimeout(place, 60); });
    /* the page can open on another route and show later: place the ball once it has a real size */
    if ("ResizeObserver" in window) new ResizeObserver(place).observe(lad);
    pick(cur);
    window.firmLadRepaint = function () { pick(cur); };
  })();

  /* company page: several examples in one window. The bar under the card names the next one and flips to it. */
  (function () {
    var ex = $("#firmEx");
    if (!ex) return;
    var panels = $$(".firm-ex__view > .firm-log", ex), cur = 0, timers = [], seen = {};
    var nName = $("#firmExNextName");
    function light(p) {
      timers.forEach(clearTimeout); timers = [];
      if (!p.classList.contains("firm-log--ex")) return;
      var rows = $$(".firm-log__list li", p);
      if (seen[p.id] || reduce) { rows.forEach(function (r) { r.classList.add("is-on"); }); return; }
      seen[p.id] = 1;
      rows.forEach(function (r, i) { timers.push(setTimeout(function () { r.classList.add("is-on"); }, 250 + i * 160)); });
    }
    function bar() {
      var nx = (cur + 1) % panels.length, p = panels[nx];
      nName.textContent = $(".firm-log__head b", p).textContent;
    }
    function go(n) {
      n = (n + panels.length) % panels.length;
      ex.classList.add("is-used");
      if (n === cur) return;
      var down = n === (cur + 1) % panels.length;
      panels.forEach(function (p, i) {
        p.classList.toggle("is-cur", i === n); p.inert = i !== n;
        /* the card that leaves goes the way the visitor pushed it; the others wait on the side they will come from */
        p.dataset.pos = i === n ? "" : i === cur ? (down ? "above" : "below") : (down ? "below" : "above");
      });
      cur = n; light(panels[n]); bar();
    }
    panels.forEach(function (p, i) { if (p.classList.contains("firm-log--ex")) p.classList.add("is-live"); p.inert = i !== 0; });
    $("#firmExNext").addEventListener("click", function () { go(cur + 1); });
    $("#firmExPrev").addEventListener("click", function () { go(cur - 1); });
    $$(".firm-log__n", ex).forEach(function (b) { b.addEventListener("click", function () {
        go(cur + 1);
        /* keep the keyboard on the same control of the new card; if it cannot take focus yet, use the bar */
        var nb = $(".firm-log__n", panels[cur]);
        requestAnimationFrame(function () { nb.focus({ preventScroll: true }); if (document.activeElement !== nb) $("#firmExNext").focus({ preventScroll: true }); });
      }); });
    bar();
    window.firmExRepaint = bar;
  })();

  /* company page: the night is a slider. Drag the sun and the morning numbers grow. */
  (function () {
    var sky = $(".firm-log__sky"), inp = $("#firmNight");
    if (!sky || !inp) return;
    var fig = sky.closest(".firm-log"), knob = $(".firm-night__knob", sky), clip = $("#firmNightClip rect"), clock = $("#firmClock");
    var rows = $$(".firm-log__list li[data-n]", fig), done = $(".firm-log__done", fig), raf = 0, touched = false, wait = 0, val = 100;
    function bx(u) { var m = 1 - u; return 24 * m * m * m + 300 * u * m * m + 900 * u * u * m + 376 * u * u * u; }
    function by(u) { var m = 1 - u; return 78 * m * m * m - 18 * u * m * m - 18 * u * u * m + 78 * u * u * u; }
    function paint(v) {
      v = Math.max(0, Math.min(100, v));
      var x = 24 + 3.52 * v, lo = 0, hi = 1, u = 0.5;
      for (var i = 0; i < 20; i++) { u = (lo + hi) / 2; if (bx(u) < x) lo = u; else hi = u; }
      knob.setAttribute("transform", "translate(" + x.toFixed(1) + " " + by(u).toFixed(1) + ")");
      clip.setAttribute("width", x.toFixed(1));
      var min = (18 * 60 + Math.round(v * 0.84) * 10) % 1440, txt = ("0" + Math.floor(min / 60)).slice(-2) + ":" + ("0" + (min % 60)).slice(-2);
      clock.textContent = txt; inp.setAttribute("aria-valuetext", txt);
      rows.forEach(function (li) {
        var n = +li.dataset.n, on = v >= +li.dataset.at;
        /* only the big number counts up; "1 report" must never read as half a report */
        if (n > 9) { n = Math.round(n * Math.min(1, v / +li.dataset.at)); on = n > 0; }
        $("b", li).textContent = n; li.classList.toggle("is-on", on);
      });
      done.classList.toggle("is-on", v >= 99);
    }
    function set(v) { val = Math.max(0, Math.min(100, v)); inp.value = val; paint(val); }
    function stop() { cancelAnimationFrame(raf); raf = 0; clearTimeout(wait); if (!touched) { touched = true; fig.classList.add("is-touched"); } }
    /* the night keeps going: from wherever the sun is, on to the morning */
    function play(from) {
      var t0 = 0, span = (100 - from) * 42;
      cancelAnimationFrame(raf);
      if (reduce || span <= 0) return;
      raf = requestAnimationFrame(function step(ts) {
        if (!t0) t0 = ts;
        var p = Math.min(1, (ts - t0) / span);
        set(from + (100 - from) * p);
        raf = p < 1 ? requestAnimationFrame(step) : 0;
      });
    }
    function resume() { clearTimeout(wait); wait = setTimeout(function () { play(val); }, 900); }
    function at(e) { var r = sky.getBoundingClientRect(); return ((e.clientX - r.left) / r.width * 400 - 24) / 3.52; }
    sky.addEventListener("pointerdown", function (e) { stop(); sky.classList.add("is-drag"); try { sky.setPointerCapture(e.pointerId); } catch (x) {} set(at(e)); });
    sky.addEventListener("pointermove", function (e) { if (sky.classList.contains("is-drag")) set(at(e)); });
    ["pointerup", "pointercancel"].forEach(function (k) { sky.addEventListener(k, function () { if (sky.classList.contains("is-drag")) { sky.classList.remove("is-drag"); resume(); } }); });
    inp.addEventListener("input", function () { stop(); val = +inp.value; paint(val); });
    inp.addEventListener("focus", function () { if (inp.matches(":focus-visible")) sky.classList.add("is-focus"); });
    inp.addEventListener("blur", function () { sky.classList.remove("is-focus"); if (touched) resume(); });
    fig.classList.add("is-live");
    if (reduce || !("IntersectionObserver" in window)) { paint(100); return; }
    set(0);
    var io = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return;
      io.disconnect();
      if (!touched) play(0);
    }, { threshold: 0.5 });
    io.observe(sky);
  })();

  (function () {
    var more = $("#firmMore"), full = $("#firmFull");
    if (!more || !full) return;
    var hitT = 0;
    /* the picked category glows, then lets go slowly once the visitor has had time to find it */
    function hit(el) {
      $$(".firm-fc.is-hit").forEach(function (x) { x.classList.remove("is-hit"); });
      el.classList.add("is-hit"); clearTimeout(hitT);
      hitT = setTimeout(function () { el.classList.remove("is-hit"); }, 5200);
    }
    function open(on, to) {
      full.hidden = !on; more.setAttribute("aria-expanded", String(on));
      var el = on && to ? $("#fc-" + to) : null;
      if (el) { el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }); el.focus({ preventScroll: true }); hit(el); }
    }
    more.addEventListener("click", function () { open(full.hidden); });
    $("#firmLess").addEventListener("click", function () { open(false); more.focus({ preventScroll: true }); more.scrollIntoView({ behavior: "auto", block: "center" }); });
    $$(".firm-cat").forEach(function (b) { b.addEventListener("click", function () { open(true, b.dataset.cat); }); });
  })();

  /* phone only: a bar with both messengers appears once the first button has scrolled away */
  (function () {
    var dock = $("#dock"), first = $(".hero__cta"), contact = $("#contact"), away = false, inContact = false;
    if (!dock || !first || !contact) return;
    function sync() { dock.classList.toggle("on", away && !inContact); }
    new IntersectionObserver(function (es) { away = !es[0].isIntersecting; sync(); }).observe(first);
    new IntersectionObserver(function (es) { inContact = es[0].isIntersecting; sync(); }, { threshold: 0.1 }).observe(contact);
  })();

  /* ---------- 3D carousels ----------
     The carousel keeps its own position (an index and a pixel offset) and moves the track with a
     transform. It does not use the browser's scrolling at all, so it behaves the same in every
     browser. Arrows, dots, keyboard, wheel, mouse drag and touch swipe all change the same index. */
  $$("[data-car]").forEach(function (car) {
    var track = $(".car__track", car), prev = $(".car__btn--prev", car), next = $(".car__btn--next", car), dots = $(".car__dots", car);
    var cs = $$(".cc", track), idx = 0, x = 0, raf = 0, ready = false, dragging = false, tilt = null;
    if (!cs.length) return;
    if (dots) dots.innerHTML = cs.map(function () { return "<i></i>"; }).join("");
    function listMode() { return getComputedStyle(track).flexDirection === "column"; }
    function centre(k) { return cs[k].offsetLeft + cs[k].offsetWidth / 2; }
    function target(k) { return car.clientWidth / 2 - centre(k); }
    function nearest() { var mid = car.clientWidth / 2 - x, bi = 0, bd = 1e9; cs.forEach(function (c, k) { var d = Math.abs(centre(k) - mid); if (d < bd) { bd = d; bi = k; } }); return bi; }
    function paint() {
      if (listMode()) { track.style.transform = ""; cs.forEach(function (c) { c.style.transform = ""; c.style.opacity = ""; c.classList.remove("mid"); }); return; }
      var cw = car.clientWidth, w = cs[0].offsetWidth || 1, m = nearest();
      track.style.transform = "translate3d(" + x.toFixed(1) + "px,0,0)";
      cs.forEach(function (c, k) {
        var d = (centre(k) + x - cw / 2) / w, a = Math.abs(d), tr;
        if (reduce) tr = "";
        else {
          tr = "perspective(1100px) translateZ(" + (-Math.min(a, 2) * 70).toFixed(1) + "px) rotateY(" + Math.max(-48, Math.min(48, -d * 30)).toFixed(2) + "deg) scale(" + (1 - Math.min(a, 2) * 0.07).toFixed(3) + ")";
          if (k === m && tilt && !dragging) tr += " rotateX(" + (-tilt[1] * 7).toFixed(2) + "deg) rotateY(" + (tilt[0] * 9).toFixed(2) + "deg)";
        }
        c.style.transform = tr;
        c.style.opacity = String(1 - Math.min(a, 2.5) * 0.16);
        c.classList.toggle("mid", k === m);
        if (dots && dots.children[k]) dots.children[k].classList.toggle("on", k === m);
      });
    }
    var lastT = 0;
    function tick(now) {
      raf = 0;
      if (dragging) { paint(); return; }
      var tx = target(idx), d = tx - x, dt = Math.min((now - (lastT || now)) / 1000, 0.1); lastT = now;
      if (Math.abs(d) < 0.4 || reduce) { x = tx; lastT = 0; paint(); return; }
      x += d * (1 - Math.exp(-dt * 11)); paint(); /* time based, so slow devices arrive just as fast */
      raf = requestAnimationFrame(tick);
    }
    function run() { if (!raf) { lastT = 0; raf = requestAnimationFrame(tick); } }
    function ends() { if (prev) prev.disabled = false; if (next) next.disabled = false; }
    function go(k) { var n = cs.length; idx = ((k % n) + n) % n; ends(); run(); }
    if (car.id === "work") window.addEventListener("car:show", function (e) {
      var k = cs.findIndex(function (c) { return (c.getAttribute("href") || "").split("/").pop() === e.detail; });
      if (k > -1 && ready) { idx = k; ends(); x = target(idx); paint(); }
    });
    /* In a business the card that costs the owner most opens in the centre. When it is the first card,
       the second one goes to its left (a card on each side), but only while this is a carousel: the
       phone list (and a window made narrow later) always shows the cards in their own order. */
    var own = cs.slice(), swapped = false;
    function arrange() {
      var want = !listMode() && own.length > 2 && own[0].classList.contains("cc--top") && window.innerWidth >= 760;
      if (want === swapped) return false;
      var at = cs[idx];
      if (want) track.insertBefore(own[1], own[0]); else track.insertBefore(own[0], own[1]);
      swapped = want; cs = $$(".cc", track);
      /* the advised card (it may have moved: fx/retention) is the centre, else the centre card stays */
      var top = cs.findIndex(function (c) { return c.classList.contains("cc--top"); });
      idx = top > -1 ? top : at ? Math.max(0, cs.indexOf(at)) : idx;
      return true;
    }
    /* fx/retention may move the advised label after init (or back and forth on a route): arrange at once,
       so the advised card always has a card on its left and the order never flips later on a resize */
    if (own.some(function (c) { return c.classList.contains("cc--top"); }) && "MutationObserver" in window)
      new MutationObserver(function () { if (arrange() && ready && !listMode()) { x = target(idx); ends(); paint(); } })
        .observe(track, { attributes: true, attributeFilter: ["class"], subtree: true });
    function init() {
      if (ready || !car.clientWidth || listMode()) { arrange(); paint(); return; }
      ready = true; arrange();
      var top = cs.findIndex(function (c) { return c.classList.contains("cc--top"); });
      idx = top > -1 ? top : (window.innerWidth < 760 ? 0 : Math.min(car.id === "work" ? 2 : 1, cs.length - 1)); /* home: two cards on each side */ x = target(idx); ends(); paint();
    }
    if (prev) prev.addEventListener("click", function () { go(idx - 1); });
    if (next) next.addEventListener("click", function () { go(idx + 1); });
    if (dots) dots.addEventListener("click", function (e) { var k = Array.prototype.indexOf.call(dots.children, e.target); if (k > -1) go(k); });
    /* keyboard: the arrows move the carousel and focus follows the new centre card */
    function focusMid() { var a = cs[idx]; if (a && a.focus && !listMode()) a.focus({ preventScroll: true }); }
    track.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") { go(idx + 1); focusMid(); e.preventDefault(); } if (e.key === "ArrowLeft") { go(idx - 1); focusMid(); e.preventDefault(); } });
    /* Tab onto a card: that card comes to the centre (nothing scrolls sideways) */
    track.addEventListener("focusin", function (e) {
      if (listMode()) return;
      var c = e.target.closest && e.target.closest(".cc"), k = c ? cs.indexOf(c) : -1;
      if (k > -1 && k !== idx && !down) go(k); /* not when a press or drag focused it: the drag decides */
      if (track.scrollLeft) track.scrollLeft = 0;
    });
    track.addEventListener("scroll", function () { if (track.scrollLeft && !listMode()) track.scrollLeft = 0; });
    /* wheel: one sideways gesture (trackpad swipe with its momentum, shift+wheel) moves one card;
       the gesture ends after 150ms without wheel events. A vertical wheel scrolls the page. */
    var acc = 0, lock = false, quiet = 0;
    car.addEventListener("wheel", function (e) {
      if (listMode()) return;
      var dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
      if (!dx) return;
      e.preventDefault();
      clearTimeout(quiet);
      quiet = setTimeout(function () { lock = false; acc = 0; }, 150);
      if (lock) return;
      acc += dx;
      if (Math.abs(acc) > 40) { go(idx + (acc > 0 ? 1 : -1)); acc = 0; lock = true; }
    }, { passive: false });
    /* drag with mouse, swipe with a finger: same code, pointer events */
    var down = false, sx = 0, sy = 0, x0 = 0, moved = false, pid = null;
    track.addEventListener("dragstart", function (e) { e.preventDefault(); });
    car.addEventListener("pointerdown", function (e) { /* the whole carousel, so a swipe may start in the margin next to the first or last card */
      if (listMode() || (e.pointerType === "mouse" && e.button !== 0)) return;
      down = true; moved = false; sx = e.clientX; sy = e.clientY; x0 = x; pid = e.pointerId;
    });
    window.addEventListener("pointermove", function (e) {
      if (!down || e.pointerId !== pid) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (!dragging) {
        if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy)) return;
        dragging = true; moved = true; track.classList.add("drag");
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
      }
      x = Math.max(target(cs.length - 1) - 90, Math.min(target(0) + 90, x0 + dx));
      paint();
    });
    function release(e) {
      if (!down || (e && e.pointerId !== pid)) return;
      down = false;
      if (!dragging) return;
      dragging = false; track.classList.remove("drag");
      var dx = e ? e.clientX - sx : 0, k = nearest();
      if (k === idx && Math.abs(dx) > 40) k = idx + (dx < 0 ? 1 : -1); /* a short flick still moves one card */
      go(k);
    }
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    /* Clicks are resolved by position, not by what the browser says was hit: with 3D transforms
       some browsers (Firefox) report the wrong element, and the card could not be opened. */
    var passing = false;
    car.addEventListener("click", function (e) {
      if (passing || listMode()) return;
      if (e.detail === 0) return; /* Enter or Space on a focused card: the browser opens that card */
      if (e.target.closest && e.target.closest(".car__btn, .car__dots, .car__nav")) return;
      var hit = [prev, next, dots].some(function (b) { if (!b || !b.offsetWidth) return false; var q = b.getBoundingClientRect(); return e.clientX >= q.left - 8 && e.clientX <= q.right + 8 && e.clientY >= q.top - 8 && e.clientY <= q.bottom + 8; });
      if (hit) return;
      if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; return; }
      /* a card opens only from inside its drawn rectangle (after the 3D transforms), never from the
         empty space around it or from the row of controls under it */
      var px = e.clientX, py = e.clientY, k = -1, m = nearest(), band = null;
      [prev, next, dots].forEach(function (b) { if (!b || !b.offsetWidth) return; var q = b.getBoundingClientRect(); band = band ? { t: Math.min(band.t, q.top), b: Math.max(band.b, q.bottom) } : { t: q.top, b: q.bottom }; });
      var inBand = band && py >= band.t - 4 && py <= band.b + 4;
      function inside(c) { var q = c.getBoundingClientRect(); return px >= q.left && px <= q.right && py >= q.top && py <= q.bottom; }
      if (!inBand) { if (inside(cs[m])) k = m; else cs.forEach(function (c, n) { if (k < 0 && inside(c)) k = n; }); }
      if (k < 0) { if (e.target.closest && e.target.closest(".cc")) { e.preventDefault(); e.stopPropagation(); } return; }
      e.preventDefault(); e.stopPropagation();
      /* a side card comes to the centre first; on a computer a home card opens at once (it is readable) */
      if (k !== m && (car.id !== "work" || window.innerWidth < 761)) { go(k); return; }
      /* centre card: an inner control (Order, Details) keeps its own action, otherwise open the card */
      var inner = e.target.closest && e.target.closest("a, button"), card = cs[k];
      var el = inner && card.contains(inner) ? inner : (card.matches("a") ? card : $("a", card));
      if (el) { passing = true; el.click(); passing = false; }
    }, true);
    /* the centre card leans toward the cursor */
    car.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse" || reduce || listMode()) return;
      var c = cs[nearest()], r = c.getBoundingClientRect();
      var inside = e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom;
      tilt = inside ? [(e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5] : null;
      if (!raf && !dragging) paint();
    });
    car.addEventListener("pointerleave", function () { tilt = null; if (!raf) paint(); });
    var wasList = listMode();
    window.addEventListener("resize", function () {
      var lm = listMode(); arrange();
      /* from the phone list back to a carousel (turned to landscape): the advised card in the centre again */
      if (wasList && !lm && ready) { var top = cs.findIndex(function (c) { return c.classList.contains("cc--top"); }); if (top > -1) idx = top; }
      wasList = lm;
      if (!ready && !listMode() && car.clientWidth) { init(); return; }
      if (ready && !listMode()) { x = target(idx); } paint();
    });
    new IntersectionObserver(function () { init(); }, { threshold: 0.05 }).observe(car);
    init();
  });

  /* ---------- pages inside the page: one step at a time ----------
     home (pick a business) > #/for/<business> (pick a task) > #/for/<business>/<task> (example, price, order)
     > contact. Each level shows only what that step needs. #contact on its own is the contact page. */
  var home = $("#home"), views = $("#views"), current = null, homeY = 0;
  var F = window.FUNNEL || { niches: {}, sv: {}, icons: {} };
  var l3 = $("#l3"), l3demo = $("#l3demo"), l3ctx = null;
  var LEGACY = { "#creatives": "#/content" };
  function svg(name) { return '<svg class="ico ph"><use href="#l-' + name + '" /></svg>'; }
  /* demos live in the old service pages; lend them to the level-3 page while it shows */
  function demoFor(sid) { return sid === "social" ? $("#v-social .pgroup") : null; }
  /* plain-language page text: per language, business and service; falls back to English, then to nothing */
  function content(n, sid) {
    var C = window.CONTENT || {};
    return (C[lang] && C[lang][n] && C[lang][n][sid]) || (C.en && C.en[n] && C.en[n][sid]) || (C[lang] && C[lang].other && C[lang].other[sid]) || null;
  }
  function priceHtml(sid) {
    var sv = F.sv[sid]; if (!sv) return "";
    if (sid === "content") return "<b>€1</b> <span>" + t("pr.photo") + "</span>";
    return "<span>" + t("pr.from") + "</span> <b>" + sv.amt + "</b> <span>" + (sv.per ? t("pr.mo") : t("pr.once")) + "</span>";
  }
  function priceShort(sid) {
    var sv = F.sv[sid]; if (!sv) return "";
    if (sid === "content") return "<b>€1</b> <span>" + t("pr.photo") + "</span>";
    return "<span>" + t("pr.from") + "</span> <b>" + sv.amt + "</b>" + (sv.per ? "<span>" + t("pr.mos") + "</span>" : "");
  }
  function paintCards() {
    $$("[data-amt]").forEach(function (el) { el.innerHTML = priceShort(el.dataset.amt); });
    $$("[data-c]").forEach(function (el) {
      var p = el.dataset.c.split("."), c = content(p[0], p[1]); el.textContent = c ? c.promise : ""; el.hidden = !c;
      var card = el.parentNode, pr = $(".cc__price", card);
      if (!pr) { pr = document.createElement("span"); pr.className = "cc__price"; card.insertBefore(pr, el); }
      pr.innerHTML = priceShort(p[1]);
      /* one short, calm line per task card: what the owner gets (content.js "short") */
      var ln = lines(c), ll = $(".cc__ll", card);
      if (!ll) { ll = document.createElement("span"); ll.className = "cc__ll"; ll.innerHTML = '<span class="cc__ll-l"></span><span class="cc__ll-g" aria-hidden="true"></span>'; card.insertBefore(ll, el); }
      ll.hidden = !ln.loss; ll.firstChild.textContent = ln.loss; ll.lastChild.textContent = "";
      var h = $("h3", card); if (h && c) card.setAttribute("aria-label", h.textContent + ". " + c.promise);
    });
  }
  /* the card line of a task: what the owner gets, said calmly (no loss fragments out of context) */
  function lines(c) { return { loss: (c && c.short) || "", gain: "" }; }
  window.addEventListener("content", function () { paintCards(); if (l3ctx) fillL3(); });
  repaintCards = paintCards;
  var lent = null, lentFrom = null;
  function giveBack() { if (lent && lentFrom) lentFrom.appendChild(lent); lent = lentFrom = null; }
  function fillL3(keep) {
    if (!l3ctx) return;
    var n = l3ctx[0], sid = l3ctx[1], row = (F.niches[n] || []).filter(function (x) { return x[0] === sid; })[0], sv = F.sv[sid];
    if (!row || !sv) return;
    /* came here from the assistant's answer: Back returns to that conversation, not to a list of services */
    var rb = window.vfBotReturn && window.vfBotReturn.to === location.hash ? window.vfBotReturn : null;
    $("#l3nb").textContent = rb ? t("l3.backTalk") : t("n." + n);
    $("#l3back").setAttribute("href", rb ? rb.from : "#/for/" + n);
    $("#l3ico").innerHTML = svg(sv.icon);
    $("#l3h").textContent = t("sv." + sid + ".h");
    var c = content(n, sid);
    $("#l3line").textContent = c ? c.promise : t(row[1]);
    $("#scene").hidden = !c; $("#l3steps").hidden = !c;
    if (c) {
      $("#stGive").textContent = c.give; $("#stMake").textContent = c.make; $("#stGet").textContent = c.get;
      scene = {
        before: { label: c.beforeLabel || c.exInLabel, text: c.before || c.exIn, note: c.loss || "" },
        after: { label: c.afterLabel || c.exOutLabel, text: c.after || c.exOut, note: c.gain || "" },
        v: c.v || null
      };
      playScene(keep);
      window.dispatchEvent(new CustomEvent("vf:scene", { detail: { niche: n, task: sid, type: c.v ? c.v.type : null, keep: keep === true } }));
    }
    $("#l3price").innerHTML = sid === "social" ? "" : priceHtml(sid);
    var fee = $("#l3fee"); fee.hidden = !(c && c.fee); fee.textContent = t("pr.fee");
    $("#l3tag").innerHTML = sid === "social" ? "" : priceShort(sid);
    $("#l3barP").innerHTML = priceShort(sid); $("#l3barGo").dataset.order = sid;
    document.documentElement.classList.toggle("has-buy", sid !== "social");
    barH();
    $("#l3order").dataset.order = sid;
    /* the price stands still: no count-up (it ran beside the phone story and on every Back or language switch) */
    $(".l3__buy").hidden = sid === "social"; /* social media has its own three plans, each with Order */
  }
  /* the slim price row: after a touch on the phone, after "with me" was seen, or once the phone is scrolled past;
     hidden while the big Order is on screen */
  var bar = $("#l3bar"), seenScene = false, barT = 0;
  function barSync() {
    if (!bar) return;
    var big = $("#l3buy").getBoundingClientRect(), bigOn = big.height > 0 && big.top < innerHeight - 8 && big.bottom > 0;
    if (!seenScene && !l3.hidden && $("#ph").getBoundingClientRect().bottom < 80) seenScene = true;
    var on = !!(document.documentElement.classList.contains("has-buy") && !l3.hidden && seenScene && !bigOn && innerWidth <= 760);
    /* nor over the phone's gain line while that line sits where the row would be */
    var gn = $("#scGain"), gr = gn && !gn.hidden && $("#ph").classList.contains("is-after") ? gn.getBoundingClientRect() : null;
    if (on && gr && gr.height && gr.top < innerHeight && gr.bottom > innerHeight - (bar.offsetHeight || 64) - 6) on = false;
    bar.classList.toggle("on", on); bar.setAttribute("aria-hidden", String(!on)); $("#l3barGo").tabIndex = on ? 0 : -1;
    document.documentElement.style.setProperty("--bar", on ? bar.offsetHeight + "px" : "0px");
  }
  function barLater() { if (!barT) barT = requestAnimationFrame(function () { barT = 0; barSync(); }); }
  $("#ph").addEventListener("pointerdown", function () { seenScene = true; barLater(); });
  $("#ph").addEventListener("transitionend", barLater);   /* also sent by fx/taskdemo when its story comes to rest */
  addEventListener("scroll", barLater, { passive: true });
  window.addEventListener("hashchange", function () { seenScene = false; setTimeout(barSync, 0); });
  /* the round assistant button sits just above the pinned price row */
  function barH() { barLater(); }
  window.addEventListener("resize", barH);
  $("#l3more").addEventListener("click", function () {
    var on = $("#l3steps").classList.toggle("open"); this.setAttribute("aria-expanded", String(on));
    $("span", this).textContent = t(on ? "l3.less" : "l3.more"); $("span", this).dataset.i18n = on ? "l3.less" : "l3.more";
  });
  refillL3 = function () { fillL3(true); };

  /* ---------- "without me / with me": a phone the visitor handles ----------
     Two screens of the same moment sit on top of each other. Dragging the handle (mouse, finger
     or arrow keys) uncovers the "with me" screen, its gain line included. The page itself moves nothing:
     the one story (fx/taskdemo.js) plays once and holds on "with me". */
  var scene = null, pos = 86;
  function stopNudge() { if (ph) ph.classList.remove("is-idle"); }
  var ph = $("#ph"), knob = $("#phKnob");
  function setPos(v, smooth) {
    pos = Math.max(0, Math.min(100, v));
    ph.classList.toggle("smooth", !!smooth);
    ph.style.setProperty("--pos", pos + "%");
    knob.setAttribute("aria-valuenow", String(Math.round(100 - pos)));
    ph.classList.toggle("is-after", pos < 45);
    if (pos < 45 && !seenScene) { seenScene = true; barLater(); }
    cutLabels();
  }
  /* a short label (status-bar title, Example, the time, a tag) is shown whole or not at all: never a stub
     like "LIENT" where the divider crosses it */
  var LBL = ".scr__head b, .scr__ex, .scr__time, .mk-from, .mk-status, .mk-title, .mk-when, .mk-btn";
  var BLK = ".sbub, .scr__note, .mk-note, .mk-muted, .mk-reply, .mk-row, .mk-line, .mk-total, .mk-tr, .mk-rhead, .mk-card > p, .mk-slot > b";
  function cutLabels() {
    var r = ph.getBoundingClientRect(); if (!r.width) return;
    var x = r.left + r.width * pos / 100;
    ph.classList.toggle("edge-a", pos <= 12);   /* resting on "with me": the thin "without me" strip shows no slivers */
    /* during the story's own sweep the text blocks (bubbles, loss and gain lines, rows) go whole too: no letter stubs */
    var sel = ph.classList.contains("td-sweep") ? LBL + ", " + BLK : LBL;
    $$(".scr--b .lbl-cut, .scr--a .lbl-cut").forEach(function (e) { e.classList.remove("lbl-cut"); });
    $$(".scr--b " + sel.split(", ").join(", .scr--b ")).forEach(function (e) { var q = e.getBoundingClientRect(); e.classList.toggle("lbl-cut", q.width > 0 && q.right > x - 3); });
    $$(".scr--a " + sel.split(", ").join(", .scr--a ")).forEach(function (e) { var q = e.getBoundingClientRect(); e.classList.toggle("lbl-cut", q.width > 0 && q.left < x + 3); });
  }
  window.addEventListener("resize", function () { if (l3ctx) cutLabels(); });
  /* Each kind of service has its own mock-up inside the phone: a review card, a post, a map
     listing, a booking slot, a table, a document, a chat. Text is always set with textContent. */
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function add(p) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) p.appendChild(arguments[i]); return p; }
  function cells(line) { return String(line || "").split(/\s+·\s+/); }
  function photo(src, alt, fresh) {
    var f = el("div", "mk-img mk-photo" + (fresh ? "" : " old")), im = document.createElement("img");
    im.src = src; im.alt = alt || ""; im.loading = "lazy"; im.decoding = "async"; im.width = 640; im.height = 480;
    f.appendChild(im); return f;
  }
  /* photos for the post mock-ups, by business and service (free-licence pictures, see img/photo-credits.txt) */
  var PHOTOS = {
    "salon/social": "Kate Brady, CC BY 2.0", "salon/content": "Theknowhau, CC BY-SA 4.0",
    "cafe/social": "MOs810, CC BY-SA 4.0", "cafe/content": "Calliopejen1, CC BY-SA 3.0",
    "shop/social": "Garry Knight, CC BY 2.0", "shop/content": "Nicole Qowens, CC BY-SA 4.0",
    "fitness/social": "Nenad Stojkovic, CC BY 2.0", "fitness/content": "Scott Webb, CC0",
    "other/social": "Kenneth C. Zirkel, CC BY-SA 4.0", "other/content": "anna Hanks, CC BY 2.0"
  };
  var DRAW = {
    chat: function (v, after) {
      var w = el("div", "mk-chat");
      add(w, el("small", "mk-from", v.who), el("div", "sbub sbub--before", after ? v.a1 : v.b1));
      if (!after) add(w, el("div", "mk-status bad", v.b2));
      else { add(w, el("div", "sbub sbub--after", v.a2)); if (v.a3) add(w, el("div", "sbub sbub--before", v.a3)); }
      return w;
    },
    reminder: function (v, after) {
      var w = el("div", "mk-rem"), slot = add(el("div", "mk-slot"), el("b", "", v.who));
      if (!after) { add(slot, el("span", "mk-status bad", v.b1)); add(w, slot, v.b2 ? el("p", "mk-muted", v.b2) : null); }
      else { add(w, el("div", "mk-note", v.a1), v.a2 ? el("div", "sbub sbub--before", v.a2) : null); add(slot, el("span", "mk-status good", v.a3)); add(w, slot); }
      return w;
    },
    review: function (v, after) {
      var w = el("div", "mk-card"), n = Math.max(1, Math.min(5, Math.round(v.stars || 2)));
      add(w, add(el("div", "mk-rhead"), el("i", "mk-ava", (v.who || "?").charAt(0)), el("b", "", v.who), el("span", "mk-stars", "★★★★★".slice(0, n) + "☆☆☆☆☆".slice(0, 5 - n))), el("p", "", after ? v.a1 : v.b1));
      if (!after) add(w, el("div", "mk-status bad", v.b2));
      else add(w, add(el("div", "mk-reply"), el("small", "", t("sc.owner")), el("p", "", v.a2)));
      return w;
    },
    post: function (v, after) {
      var w = el("div", "mk-card mk-post");
      add(w, add(el("div", "mk-rhead"), el("i", "mk-ava", (v.who || "?").charAt(0)), el("b", "", v.who)));
      /* a real photo where there is one (same picture: dim and old before, bright after); the words that
         described the picture are its alt text, not a label painted on a grey box */
      var ph = v.photo ? photo(v.photo, after ? v.a1 : v.b1, after) : null;
      if (!after) {
        var dt = String(v.b1 || "").split(":").slice(1).join(":").trim();
        if (ph && /\d/.test(dt)) add(ph, el("span", "mk-date", dt));
        add(w, ph || el("div", "mk-img old", v.b1), el("p", "mk-muted", v.b2));
      } else { if (ph && v.credit) add(ph, el("span", "mk-credit", "© " + v.credit)); add(w, ph || el("div", "mk-img", v.a1), el("p", "", v.a2), el("small", "mk-when", v.a3)); }
      return w;
    },
    listing: function (v, after) {
      var w = el("div", "mk-card mk-listing");
      add(w, el("b", "mk-title", v.who));
      if (!after) [v.b1, v.b2, v.b3].forEach(function (x) { if (x) add(w, el("p", "mk-row bad", x)); });
      else add(w, el("p", "mk-row good", v.a1), el("p", "mk-row good", v.a2), v.a3 ? el("span", "mk-btn", v.a3) : null);
      return w;
    },
    list: function (v, after) {
      var w = el("div", after ? "mk-table" : "mk-mess");
      if (!after) [v.b1, v.b2, v.b3].forEach(function (x, k) { if (x) add(w, el("div", "mk-scrap s" + k, x)); });
      else { add(w, el("b", "mk-title", v.who)); [v.a1, v.a2, v.a3].forEach(function (x) { if (!x) return; var r = el("div", "mk-tr"); cells(x).forEach(function (c) { add(r, el("span", "", c)); }); add(w, r); }); }
      return w;
    },
    doc: function (v, after) {
      var w = el("div", after ? "mk-sheet" : "mk-rem");
      if (!after) add(w, el("div", "mk-scrap s1", v.b1), el("div", "mk-status bad", v.b2));
      else { add(w, el("b", "mk-title", v.who)); [v.a1, v.a2].forEach(function (x) { if (!x) return; var c = cells(x), r = el("div", "mk-line"); add(r, el("span", "", c[0]), el("span", "", c.slice(1).join(" · "))); add(w, r); }); add(w, el("div", "mk-total", v.a3)); }
      return w;
    }
  };
  /* the moment of each half ("Tuesday, 9:40 pm") as a small still line inside it, next to the message;
     a leading "Without me:" / "With me:" is dropped, the handle's own labels say that */
  function stamp(lb, side) {
    lb = String(lb || "").trim();
    var pre = t(side === "a" ? "sc.after" : "sc.before");
    if (pre && lb.toLowerCase().indexOf(pre.toLowerCase() + ":") === 0) lb = lb.slice(pre.length + 1).trim();
    if (!lb) return null;
    lb = lb.charAt(0).toUpperCase() + lb.slice(1);
    /* the clock only beside a time or a span of days (a digit); a plain phrase stands without it */
    /* only a real moment (a time or a date) is shown: phrases like "the same page" were words for words' sake */
    if (!/\d/.test(lb)) return null;
    var e = el("p", "scr__time"); if (/\d/.test(lb)) e.innerHTML = '<svg class="ico" aria-hidden="true"><use href="#i-clock" /></svg>';
    add(e, el("span", "", lb)); return e;
  }
  function putStamp(body, lb, side) {
    var s = stamp(lb, side), w = body.firstElementChild; if (!s) return;
    var bub = w && w.classList.contains("mk-chat") ? $(".sbub", w) : null;
    if (bub) bub.parentNode.insertBefore(s, bub.nextSibling); else body.insertBefore(s, body.firstChild);
  }
  function playScene(keep) {
    if (!scene) return;
    var kp = keep === true ? { pos: pos } : null;
    var v = scene.v, B = $("#scBodyB"), A = $("#scBodyA"), type = v && DRAW[v.type] ? v.type : null;
    B.innerHTML = ""; A.innerHTML = "";
    if (type) {
      var sid = l3ctx ? l3ctx[1] : "", hd = t("sc.t.s." + sid) || t("sc.t." + type);
      /* the "without me" half has not got the service yet: its title says it is today's picture */
      $("#scLabelB").textContent = t("sc.now") || hd; $("#scLabelA").textContent = hd;
      var pk = l3ctx ? l3ctx[0] + "/" + l3ctx[1] : "";
      if (type === "post" && PHOTOS[pk]) { v = Object.assign({}, v, { photo: "img/post-" + pk.replace("/", "-") + ".webp", credit: PHOTOS[pk] }); }
      B.appendChild(DRAW[type](v, false)); A.appendChild(DRAW[type](v, true));
      $("#scLoss").textContent = v.loss || scene.before.note; $("#scGain").textContent = v.gain || scene.after.note;
    } else {
      $("#scLabelB").textContent = scene.before.label || ""; $("#scLabelA").textContent = scene.after.label || "";
      B.appendChild(el("div", "sbub sbub--before", scene.before.text || "")); A.appendChild(el("div", "sbub sbub--after", scene.after.text || ""));
      $("#scLoss").textContent = scene.before.note; $("#scGain").textContent = scene.after.note;
    }
    putStamp(B, scene.before.label || (v && v.capB), "b"); putStamp(A, scene.after.label || (v && v.capA), "a");
    /* one plain sentence on top of each half says what the screen shows, so the mock-up below reads without guessing */
    function cap(c, lb, side) { c = String(c || "").trim(); lb = String(lb || "").trim(); var pre = t(side === "a" ? "sc.after" : "sc.before"); if (pre && lb.toLowerCase().indexOf(pre.toLowerCase() + ":") === 0) lb = lb.slice(pre.length + 1).trim(); if (lb && c.toLowerCase().indexOf(lb.toLowerCase()) === 0) c = c.slice(lb.length).replace(/^[\s.,:;—-]+/, ""); return c ? c.charAt(0).toUpperCase() + c.slice(1) : ""; }
    var cB = v && scene.before.label ? cap(v.capB, scene.before.label, "b") : "", cA = v && scene.after.label ? cap(v.capA, scene.after.label, "a") : "";
    /* misha (Dec 2026): less text, the picture speaks. The sentence on top stays only for screen readers */
    if (cB) B.insertBefore(el("p", "scr__cap sr-only", cB), B.firstChild);
    if (cA) A.insertBefore(el("p", "scr__cap sr-only", cA), A.firstChild);
    $("#scLoss").hidden = !$("#scLoss").textContent; $("#scGain").hidden = !$("#scGain").textContent;
    stopNudge();
    /* a repaint (language switch) keeps the handle where it was */
    setPos(kp ? kp.pos : 86, false);
  }
  /* the demo module drives the same handle the visitor drags */
  window.PH = { set: function (v, smooth) { setPos(v, smooth); }, pos: function () { return pos; }, stop: function () { stopNudge(); }, kind: function () { return scene && scene.v ? scene.v.type : null; }, ctx: function () { return l3ctx; } };
  /* after a tap the whole phone is on screen: between the menu and the round assistant button */
  function showDemo() { requestAnimationFrame(function () { var nav = $("#nav"), fab = $("#botFab"), top = (nav && getComputedStyle(nav).position === "fixed" ? nav.getBoundingClientRect().bottom : 0) + 8; var r = ph.getBoundingClientRect(), lim = (fab && fab.offsetWidth ? fab.offsetTop : innerHeight) - 12; var d = Math.min(r.bottom - lim, r.top - top); if (d > 4) scrollBy({ top: d, behavior: reduce ? "auto" : "smooth" }); }); }
  function fromX(x) { var r = ph.getBoundingClientRect(); return ((x - r.left) / r.width) * 100; }
  var dragging = false, pend = null;
  function grab(e) {
    pend = null; stopNudge(); ph.classList.add("drag");
    dragging = true; try { ph.setPointerCapture(e.pointerId); } catch (x) {} setPos(fromX(e.clientX), false);
  }
  ph.addEventListener("pointerdown", function (e) {
    if (e.target.closest(".ph__lbl")) return;
    /* a finger anywhere but on the handle may be the start of a page scroll: wait and see which way it goes */
    if (e.pointerType === "touch" && !e.target.closest("#phKnob")) { pend = { x: e.clientX, y: e.clientY }; return; }
    grab(e);
  });
  ph.addEventListener("pointermove", function (e) {
    if (pend) {
      var dx = Math.abs(e.clientX - pend.x), dy = Math.abs(e.clientY - pend.y);
      if (dx > 8 && dx > dy) grab(e); else if (dy > 8) pend = null;
    }
    if (dragging) setPos(fromX(e.clientX), false);
  });
  function end() { ph.classList.remove("drag"); if (!dragging) return; dragging = false; setPos(pos < 50 ? 0 : 100, true); document.documentElement.classList.add("sc-used"); if (pos < 50) showDemo(); }
  ph.addEventListener("pointerup", function (e) { if (pend) grab(e); end(); });   /* a plain tap still jumps the divider */
  ph.addEventListener("pointercancel", function () { pend = null; end(); });       /* the browser took the finger to scroll */
  knob.addEventListener("keydown", function (e) {
    if (/^(Arrow|Home|End)/.test(e.key)) stopNudge();
    if (e.key === "ArrowLeft") { setPos(pos - 10, true); e.preventDefault(); }
    if (e.key === "ArrowRight") { setPos(pos + 10, true); e.preventDefault(); }
    if (e.key === "Home") { setPos(0, true); e.preventDefault(); }
    if (e.key === "End") { setPos(100, true); e.preventDefault(); }
  });
  $$(".ph__lbl").forEach(function (l) { l.addEventListener("click", function (e) { e.stopPropagation(); stopNudge(); var a = l.classList.contains("ph__lbl--a"); setPos(a ? 0 : 100, true); if (a) showDemo(); }); });
  var ys = {}, lastHash = location.hash;
  function depth(h) { return h === "#contact" ? 3 : /^#\/for\/[a-z]+\/[a-z]+$/.test(h) || /^#\/[a-z]+$/.test(h) ? 2 : /^#\/for\//.test(h) ? 1 : 0; }
  function show(sec, key) {
    if (current === null) homeY = window.pageYOffset;
    $$(".svc").forEach(function (v) { v.hidden = v !== sec; });
    home.hidden = true; views.hidden = false;
    current = key;
    var back = depth(key) < depth(lastHash) && ys[key];
    window.scrollTo({ top: back || 0, behavior: "instant" });
    $$(".rv", sec).forEach(function (el) { el.classList.add("in"); });
    var hd = $(".svc__h", sec); if (hd) hd.focus({ preventScroll: true });
  }
  function route() {
    var h = LEGACY[location.hash] || location.hash;
    if (h !== location.hash) { history.replaceState(null, "", h); }
    var root = document.documentElement;
    var m3 = h.match(/^#\/for\/([a-z]+)\/([a-z]+)$/), m2 = h.match(/^#\/for\/([a-z]+)$/), m1 = h.match(/^#\/([a-z]+)$/);
    root.classList.remove("lvl3", "ctpage"); if (!/^#\/for\/[a-z]+\/[a-z]+$/.test(h)) root.classList.remove("has-buy");
    if (h !== "#contact" && order && h !== orderAt) { order = null; orderNiche = null; orderAt = null; paintOrder(); try { var so = JSON.parse(sessionStorage.getItem("vf.order") || "null"); if (so) { so.off = 1; sessionStorage.setItem("vf.order", JSON.stringify(so)); } } catch (e) {} }
    if (h === "#contact") restoreOrder(lastHash === h ? "" : lastHash);
    if (m1 && m1[1] === "firm") ctxNiche = null; /* the company page has no small-business context */
    function lists(n, sid) { return (F.niches[n] || []).some(function (r) { return r[0] === sid; }); }
    function swap(to) { history.replaceState(null, "", to); h = to; m3 = h.match(/^#\/for\/([a-z]+)\/([a-z]+)$/); m2 = h.match(/^#\/for\/([a-z]+)$/); m1 = null; }
    if (m3 && F.niches[m3[1]] && !lists(m3[1], m3[2])) swap(lists("other", m3[2]) ? "#/for/other/" + m3[2] : "#/for/" + m3[1]);
    if (m1 && m1[1] === "assistant") swap("#/for/office/assistant");
    else if (m1 && lists(ctxNiche, m1[1])) swap("#/for/" + ctxNiche + "/" + m1[1]);
    else if (m1 && lists("other", m1[1])) swap("#/for/other/" + m1[1]);
    if (m3 && F.niches[m3[1]]) {
      giveBack();
      ctxNiche = m3[1]; l3ctx = [m3[1], m3[2]]; fillL3();
      var d = demoFor(m3[2]); if (d) { lentFrom = d.parentNode; lent = d; l3demo.appendChild(d); }
      root.classList.add("lvl3");
      show(l3, h); return;
    }
    if (m2 && $("#n-" + m2[1])) { giveBack(); ctxNiche = m2[1]; show($("#n-" + m2[1]), h); return; }
    if (m1 && $("#v-" + m1[1])) { giveBack(); show($("#v-" + m1[1]), h); root.classList.add("lvl3"); return; }
    if (h === "#contact") {
      root.classList.add(current !== null ? "lvl3" : "ctpage");
      if (current === null) { home.hidden = true; views.hidden = true; }
      var ct = $("#contact"), alone = current === null; /* contact as its own page: from the top, so the menu is not cut */
      requestAnimationFrame(function () { if (alone) window.scrollTo({ top: 0, behavior: "instant" }); else ct.scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); });
      return;
    }
    giveBack();
    var wasView = current !== null;
    current = null; ctxNiche = null; l3ctx = null;
    $$(".svc").forEach(function (v) { v.hidden = true; });
    views.hidden = true; home.hidden = false;
    var target = h.length > 1 && document.getElementById(h.slice(1));
    if (target) target.scrollIntoView();
    else if (wasView) window.scrollTo({ top: homeY, behavior: "instant" });
  }
  window.addEventListener("scroll", function () { if (location.hash === lastHash) ys[lastHash] = window.pageYOffset; }, { passive: true });
  function store(k, v) { try { localStorage.setItem("vf." + k, typeof v === "string" ? v : JSON.stringify(v)); } catch (e) {} }
  function stored(k) { try { var v = localStorage.getItem("vf." + k); return v && v.charAt(0) === "[" ? JSON.parse(v) : v; } catch (e) { return null; } }
  window.VF = { store: store, stored: stored, lang: function () { return lang; }, t: t, content: function (n, sid) { return content(n, sid); },
    /* a package picked on the works page: the contact form names it, with its business */
    order: function (id, niche) { if (!ORD[id]) return; setOrder(id, niche, location.hash); window.dispatchEvent(new CustomEvent("vf:order", { detail: { niche: niche, order: id } })); } };
  function routeAll() {
    var fm = lastHash.match(/^#\/for\/([a-z]+)/), from = fm ? fm[1] : (/^#\/firm/.test(lastHash) ? "firm" : null);
    var backY = depth(location.hash) < depth(lastHash) && ys[location.hash] || 0; /* Back to a list: its place, not the top */
    route();
    lastHash = location.hash;
    paintOrder();
    /* back to the list of businesses: the card of the page the visitor came from is in the centre */
    if (from && !home.hidden) window.dispatchEvent(new CustomEvent("car:show", { detail: from }));
    var r = document.documentElement, was = r.classList.contains("at-home"), now = !home.hidden;
    var nv = document.querySelector(".svc.nv:not([hidden])"), wasN = r.classList.contains("at-niche"), nowN = !now && !!nv && location.hash !== "#contact";
    r.classList.toggle("at-home", now);
    r.classList.toggle("at-niche", nowN);
    if (nowN) window.scrollTo({ top: backY, behavior: "instant" });
    if (was !== now || wasN !== nowN) window.dispatchEvent(new Event("resize"));
    if (wasN && !nowN && location.hash === "#contact") {
      var ct = $("#contact"), ST = window.ScrollTrigger;
      var again = function () { if (ST) ST.removeEventListener("refresh", again); if (location.hash === "#contact") ct.scrollIntoView(); };
      ct.scrollIntoView();
      if (ST) ST.addEventListener("refresh", again);
    }
    if (location.hash === "#contact") requestAnimationFrame(function () { fitTa($('#form [name="message"]')); });
    if (nowN && ctxNiche) store("lastNiche", ctxNiche);
    if (l3ctx && !l3.hidden) { store("lastNiche", l3ctx[0]); store("lastTask", l3ctx[0] + "/" + l3ctx[1]); }
    /* a video's cover picture loads only when its page is shown */
    $$("video[data-poster]").forEach(function (v) { if (v.offsetParent && !v.poster) v.poster = v.dataset.poster; });
    window.dispatchEvent(new CustomEvent("vf:route", { detail: { hash: location.hash, from: from && !home.hidden ? from : null, niche: ctxNiche, task: l3ctx && !l3.hidden ? l3ctx[1] : null, order: order, orderNiche: orderNiche } })); /* sizes changed: carousels re-centre */
  }
  window.addEventListener("hashchange", routeAll);
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  /* ---------- "find your service": a small assistant, text or voice, in the visitor's language ----------
     No server and no key: it understands the words locally (keywords in all four languages) and
     sends the visitor to the right business and task. Voice uses the browser's own speech recognition. */
  (function () {
    var fab = $("#botFab"), box = $("#bot"), log = $("#botLog"), form = $("#botForm"), inp = $("#botIn"), mic = $("#botMic");
    if (!fab) return;
    var DODGE = '.proof__chip, .proof__more, #phKnob, #scGain, #l3order, #orderClear, .plan__go, .plan, .nv .cc__go, #contact .msgs .btn, #contact .msgs__note, #contact .ct-chips li, #contact .order, #formOpen, #form input, #form textarea, #form button[type="submit"], #formMsg .btn, #l3note, #l3fee, .firm-lad__s, .firm-log__n, #firmExNext, .svc .btn, #firmMore', tick = 0;
    /* cards and list rows: the button steps aside only when it really sits on them (not when it grazes an edge) */
    var DODGE_BIG = '.proof__dots, #work .cc.mid, .nv .cc, #l3steps li, .firm-cat, .custom, .firm-log__list li, .firm__facts li, .firm-safe__list li, .firm-steps li';
    function dodge() { tick = 0; if (docked) { fab.classList.remove("off"); return; } if (fab.classList.contains("is-point")) { fab.classList.remove("off"); return; } /* pointing at something: it must stay visible */ var l = fab.offsetLeft, tp = fab.offsetTop, r = l + fab.offsetWidth, b = tp + fab.offsetHeight; function near(m) { return function (el) { if (!el.offsetWidth) return false; var q = el.getBoundingClientRect(); return q.right > l - m && q.left < r + m && q.bottom > tp - m && q.top < b + m; }; }
      var hit = box.hidden && ([].some.call(document.querySelectorAll(DODGE), near(12)) || [].some.call(document.querySelectorAll(DODGE_BIG), near(-10))); fab.classList.toggle("off", hit); }
    function later() { if (!tick) tick = requestAnimationFrame(dodge); }
    addEventListener("scroll", later, { passive: true }); addEventListener("resize", later); addEventListener("pointerup", function () { setTimeout(later, 450); }, { passive: true }); addEventListener("keyup", later); addEventListener("hashchange", function () { setTimeout(dodge, 400); }); $("#ph").addEventListener("transitionend", later); $("#ph").addEventListener("pointermove", later); $("#ph").addEventListener("pointerup", later); setTimeout(dodge, 300);
    var NK = {
      salon: "салон красот парикмахер стрижк барбер маникюр ногт педикюр бров ресниц косметолог массаж спа beauty hair barber nail brow lash massage spa salon kosmetikstudio nagelstudio friseur kosmetik nagel перукар манікюр нігт масаж краса",
      cafe: "кафе ресторан кофейн бар пекарн пицц суши еда столик меню cafe restaurant coffee bakery pizza food menu table café speisekarte bäckerei кав'ярн піц їжа",
      shop: "магазин цвет ларёк ларек киоск flower stall kiosk blumen квіт товар маркетплейс одежд обув склад shop store ecommerce marketplace clothes products laden onlineshop kleidung ware одяг",
      trades: "ремонт мастер сантехник электрик строител отделк мебел автосервис шиномонтаж repair handyman plumber electrician builder trades carpenter handwerk reparatur klempner elektriker майстер сантехнік електрик будівель",
      fitness: "фитнес спорт тренер тренировк зал йог бассейн танц fitness gym trainer yoga studio pool dance fitnessstudio training фітнес зал йога",
      clinic: "клиник врач стоматолог зубн медицин пациент доктор психолог clinic doctor dentist medical patient practice therapist praxis arzt zahnarzt клінік лікар пацієнт",
      cleaning: "клининг уборк убор чистк мойк химчистк cleaning cleaner janitor window reinigung putz fenster прибиранн клінінг",
      office: "офис бухгалтер юрист компани фирма агентств консалт бизнес office accountant lawyer company agency consulting firm büro buchhalter anwalt firma agentur офіс компані фірм"
    };
    var SK = {
      social: "соцсет инстаграм instagram пост рилс reels контент тикток tiktok подписчик публикац social followers posts facebook соцмереж інстаграм публікац підписник",
      bot: "бот чатбот записаться бронь брониров whatsapp telegram мессенджер пишут отвечать ответ ночью сообщен пишуть відповід вночі schreiben antworten nachts nachricht reply answer message night booking chatbot reservation buchung бронюв",
      content: "фото видео картинк реклам баннер описани карточк photo video image banner copy description foto bild werbung beschreibung відео опис",
      reports: "отчёт отчет таблиц excel эксель учёт учет касс продаж аналитик report spreadsheet sheet accounting sales analytics bericht tabelle buchhaltung umsatz звіт облік",
      docs: "письм почт документ договор счёт счет накладн предложени email mail letter contract invoice offer brief dokument vertrag rechnung angebot лист договір рахунок",
      reviews: "отзыв рейтинг репутац google review rating reputation stars bewertung rezension відгук",
      data: "парсинг парсер мониторинг цен конкурент данные собрать скрап scrape monitoring price competitor data crawl preis konkurrent daten моніторинг ціни дані",
      site: "сайт лендинг визитк seo веб страниц website landing homepage webseite лендінг сторінк",
      leads: "лид crm контакт обращени lead leads inquiry anfrage kontakte заявк",
      mail: "напомин неявк забыва забывают приходят пришла пропуска no-show forget appointments vergess vergessen gekommen забува забувають приходять пропуска рассылк уведомлен вернуть reminder newsletter mailing notification remind erinnerung benachrichtigung нагад розсилк сповіщ",
      translate: "перевод перевест язык немецк английск translate translation language übersetz sprache переклад мов",
      hiring: "сотрудник персонал ваканси найм нанять работник кандидат уборщиц официант staff hiring hire vacancy job candidate employee personal mitarbeiter stelle stellenanzeige bewerber працівник вакансі найняти кандидат",
      assistant: "помощник ассистент ии нейросет команд assistant helper gpt assistent ki mitarbeiter помічник асистент штучн"
    };
    function toks(x) { return x.toLowerCase().replace(/[^\p{L}\p{N}']+/gu, " ").split(" ").filter(function (w) { return w.length >= 3; }); }
    function prep(o) { var r = {}; Object.keys(o).forEach(function (k) { r[k] = toks(o[k]); }); return r; }
    var NKT = prep(NK), SKT = prep(SK);
    var FKT = toks("фирма фирмы фирму компания компании команда команды сотрудников отдел firma unternehmen betrieb team mitarbeiter abteilung company companies business team employees staff department фірма фірми компанія команда працівників відділ");
    function score(ts, kws) {
      var n = 0;
      kws.forEach(function (k) { ts.forEach(function (w) { if (w === k || (k.length >= 4 && w.length >= 4 && w.slice(0, 5) === k.slice(0, 5))) n++; }); });
      return n;
    }
    function best(ts, table) {
      var id = null, top = 0;
      function cost(k) { var v = F.sv && F.sv[k]; return v ? parseInt(String(v.amt).replace(/\D/g, ""), 10) || 0 : 0; }
      Object.keys(table).forEach(function (k) { var s = score(ts, table[k]); if (s > top || (s && s === top && table === SKT && cost(k) < cost(id))) { top = s; id = k; } }); /* a tie goes to the cheaper task */
      return id;
    }
    function say(kind, text) { if (kind === "u") $$(".bot__log > *", log).forEach(function (x) { x.classList.add("old"); }); var b = document.createElement("div"); b.className = "bub bub--" + kind; b.textContent = text; log.appendChild(b); log.scrollTop = log.scrollHeight; return b; }
    function sayK(k) { var b = say("b", t(k)); b._re = function () { b.textContent = t(k); }; return b; }
    function link(href, label, order) {
      var a = document.createElement("a"); a.className = "bot__go"; a.href = href;
      a.innerHTML = "<span></span>" + '<svg class="ico"><use href="#i-arrow" /></svg>';
      if (typeof label === "function") { a._re = function () { a.firstChild.textContent = label(); }; a._re(); } else a.firstChild.textContent = label;
      if (order) a.dataset.order = order;
      a.addEventListener("click", function () { remember(href); close(); });
      log.appendChild(a); log.scrollTop = log.scrollHeight;
    }
    /* a task link goes to the page of the visitor's own business, with the same price line as on that page */
    function taskHref(n, sid) {
      function lists(x) { return x && (F.niches[x] || []).some(function (r) { return r[0] === sid; }); }
      var b = lists(n) ? n : lists(ctxNiche) ? ctxNiche : sid === "assistant" ? "office" : lists("other") ? "other" : null;
      return b ? "#/for/" + b + "/" + sid : "#/" + sid;
    }
    function priceLine(sid) { var d = document.createElement("div"); d.className = "bot__price"; d.innerHTML = priceHtml(sid); d._re = function () { d.innerHTML = priceHtml(sid); }; if (d.innerHTML) { log.appendChild(d); log.scrollTop = log.scrollHeight; } masc("prop", sid); }
    /* the first question is about the visitor's pain, and each answer is a solution to that pain, not a random task page */
    var PAINS = { few: ["site", "reviews", "social"], replies: ["bot"], noshow: ["mail"], lost: ["leads"], posts: ["social"], other: [] };
    /* a link from the assistant to a page: Back on that page (or the browser's Back) reopens this conversation */
    function remember(href) { var from = location.hash || "#"; window.vfBotReturn = href && href !== from ? { from: from, to: href } : null; }
    addEventListener("hashchange", function (e) {
      var r = window.vfBotReturn; if (!r) return;
      var was = "#" + (String(e.oldURL).split("#")[1] || "");
      if (location.hash === r.from && was === r.to) { window.vfBotReturn = null; if (!docked) setTimeout(open, 60); } /* the voice card stays on its own */
      else if (location.hash !== r.to && !/^#contact/.test(location.hash)) window.vfBotReturn = null;
    });
    function pain(id) {
      /* the reasons stay on screen: another tap swaps the answer, so a visitor can look around freely */
      $$(".pain-ans", log).forEach(function (x) { x.remove(); });
      var mark = log.lastChild;
      $$(".bot__chips .bot__go", log).forEach(function (x) { x.classList.toggle("is-on", x.dataset.pain === id); x.setAttribute("aria-pressed", String(x.dataset.pain === id)); });
      var n = ctxNiche && F.niches[ctxNiche] ? ctxNiche : null, text = t("bot.a." + id);
      var b = sayK("bot.a." + id);
      hist.push({ role: "user", content: t("bot.p." + id) }); hist.push({ role: "assistant", content: text });
      PAINS[id].forEach(function (sid) { link(taskHref(n, sid), function () { return t("sv." + sid + ".h"); }); });
      /* several answers sit side by side like the first choices, so the character and the question stay in view */
      if (PAINS[id].length > 1) { var g = document.createElement("div"); g.className = "bot__opts"; $$(".bot__go", log).slice(-PAINS[id].length).forEach(function (x) { g.appendChild(x); }); log.appendChild(g); }
      if (PAINS[id][0]) priceLine(PAINS[id][0]);
      speak(text);
      if (id === "other") { if (SR || !rtOff) setTimeout(function () { if (!box.hidden && !hot) listen(); }, 400); else inp.focus(); }
      for (var x = mark ? mark.nextSibling : log.firstChild; x; x = x.nextSibling) x.classList.add("pain-ans");
      /* once a reason is picked the reasons fold into one slim row that stays on top of the answer, so another one is a tap away */
      var row = $(".bot__chips", log);
      if (row && row.querySelector(".is-on")) {
        row.classList.add("is-picked");
        var on = row.querySelector(".is-on"); if (on) { row.scrollLeft = 0; row.scrollLeft = Math.max(0, on.getBoundingClientRect().left - row.getBoundingClientRect().left - 16); }
        log.scrollTop = 0; log.scrollTop = Math.max(0, row.getBoundingClientRect().top - log.getBoundingClientRect().top - 22);
      } else log.scrollTop = log.scrollHeight;
      return b;
    }
    function chips() {
      if (answered && $(".bot__chips .is-on", log)) return; /* a reason is picked: the row stays where it is, lit */
      $$(".bot__chips", log).forEach(function (x) { x.remove(); });
      if (/^#\/firm/.test(location.hash)) return;
      var w = document.createElement("div"); w.className = "bot__chips";
      Object.keys(PAINS).forEach(function (id) {
        var a = document.createElement("button"); a.type = "button"; a.className = "bot__go"; a.innerHTML = "<span></span>" + '<svg class="ico"><use href="#i-arrow" /></svg>';
        a._re = function () { a.firstChild.textContent = t("bot.p." + id); }; a._re(); a.dataset.pain = id; a.setAttribute("aria-pressed", "false");
        a.addEventListener("click", function () {
          answered = true; voiceMode = false; hush(); if (rt) endLive();
          /* the chosen reason is lit on the row itself, no echo bubble; the answer goes below the row */
          pain(id);
        });
        w.appendChild(a);
      });
      var hi = !answered && $(".bub", log); if (hi && hi.nextSibling) log.insertBefore(w, hi.nextSibling); else log.appendChild(w);
    }
    /* "customers don't come" mostly means too few customers (attraction); only with a booking word it means missed appointments */
    var FEW = /мало\s+(новых\s+)?клиент|нет\s+клиент|не\s+хватает\s+клиент|новых\s+клиент|привлеч|мало\s+(нових\s+)?клієнт|немає\s+клієнт|нових\s+клієнт|залуч|few\s+customers|no\s+customers|more\s+customers|new\s+customers|get\s+customers|wenig(e)?\s+kunden|keine\s+kunden|neue\s+kunden|mehr\s+kunden/i;
    var NOCOME = /не\s+приход|не\s+приходя|don'?t\s+come|do\s+not\s+come|kommen\s+nicht/i, BOOKED = /запис|визит|при[её]м|термин|бронь|appointment|booking|termin|візит|прийом/i;
    function painOf(text) { if (FEW.test(text) || (NOCOME.test(text) && !BOOKED.test(text))) return "few"; if (NOCOME.test(text) && BOOKED.test(text)) return "noshow"; return null; }
    var PAY = toks("сколько стоит стоимость цена цены платить оплата оплатить скільки коштує ціна платити оплата kostet kosten preis zahlen bezahlen bezahlung price cost costs pay payment much");
    /* what the visitor said, in the visitor's words, wrapped as a ready message to the owner */
    function draftFor(q) { return t("bot.tpl").replace("{q}", q); }
    function showDraft(text, q) {
      var wrap = document.createElement("div"); wrap.className = "bot__draft";
      var ta = document.createElement("textarea"); ta.value = text; ta.rows = 4; ta.maxLength = 800; ta.setAttribute("aria-label", t("bot.draft"));
      var row = document.createElement("div"); row.className = "bot__send3";
      var tg = document.createElement("a"); tg.className = "bot__ch"; tg.target = "_blank"; tg.rel = "noopener"; tg.textContent = "Telegram";
      var wa = document.createElement("a"); wa.className = "bot__ch"; wa.target = "_blank"; wa.rel = "noopener"; wa.textContent = "WhatsApp";
      var ml = document.createElement("a"); ml.className = "bot__ch"; ml.textContent = "Email";
      function sync() {
        var v = ta.value.trim();
        wa.href = "https://wa.me/491709094298?text=" + encodeURIComponent(v);
        tg.href = "https://t.me/onomamichail?text=" + encodeURIComponent(v);
        ml.href = "mailto:kostinmihail40@gmail.com?subject=" + encodeURIComponent(t("bot.subject")) + "&body=" + encodeURIComponent(v);
      }
      ta.addEventListener("input", function () { sync(); fitTa(ta); }); sync();
      wrap._re = function () { ta.setAttribute("aria-label", t("bot.draft")); if (q != null && ta.value === text) { text = draftFor(q); ta.value = text; sync(); } }; setTimeout(function () { fitTa(ta); log.scrollTop = log.scrollHeight; }, 0);
      row.appendChild(tg); row.appendChild(wa); row.appendChild(ml);
      wrap.appendChild(ta); wrap.appendChild(row);
      log.appendChild(wrap); log.scrollTop = log.scrollHeight;
    }
    function local(text) {
      var pn = painOf(text); if (pn) { pain(pn); return; }
      /* "salary" is not "pay": зарплата must not trigger the payment answer */
      var noSal = text.replace(/зарплат\S*|заробітн\S*|gehalt\S*|salar\S*|payroll/gi, " ");
      var ts = toks(text), n = best(ts, NKT), sid = best(ts, SKT), pay = score(toks(noSal), PAY) > 0;
      /* answering messages is the chat assistant, even when Instagram is named */
      if (sid === "social" && /отвеч|ответ|відпов|antwort|reply|answer|respond/i.test(text)) sid = "bot";
      /* a team or a company without a named task: the company page */
      if (!sid && (!n || n === "office") && score(ts, FKT) > 0) { sayK("bot.found"); link("#/firm", function () { return t("firm.nav"); }); return; }
      if (sid) {
        sayK("bot.found");
        link(taskHref(n, sid), function () { return t("sv." + sid + ".h") + (n ? ", " + t("n." + n) : ""); });
        if (pay) priceLine(sid);
        if (/плат|оплат|zahl|pay|paypal|крипт|krypto|crypto/i.test(noSal)) sayK("bot.pay.short");
      } else if (n) {
        sayK("bot.niche");
        (F.niches[n] || []).slice(0, 3).forEach(function (r) { link("#/for/" + n + "/" + r[0], function () { return t("sv." + r[0] + ".h"); }); });
      } else if (pay && /сколько|стоит|цен|скільки|кошту|ціна|kostet|preis|price|cost|much/i.test(noSal) && !/плат|оплат|zahl|pay/i.test(noSal)) {
        sayK("bot.price"); chips(); var cw = $(".bot__chips", log); if (cw) { log.appendChild(cw); log.scrollTop = log.scrollHeight; }
      } else if (/плат|оплат|zahl|pay|paypal|крипт|krypto|crypto|наличн|готівк|\bbar\b|cash|überweis|перевод|переказ|transfer/i.test(noSal)) {
        sayK("bot.pay"); showDraft(draftFor(text), text);
      } else {
        /* not understood: first ask once more with the choices, then offer the job done individually, with a ready message */
        misses++;
        if (misses < 2) { masc("shrug"); sayK("bot.more"); chips(); var mw = $(".bot__chips", log); if (mw) { log.appendChild(mw); log.scrollTop = log.scrollHeight; } }
        else { sayK("bot.custom"); link(taskHref(ctxNiche, "custom"), function () { return t("sv.custom.h"); }); showDraft(draftFor(text), text); }
      }
    }
    var misses = 0;
    /* with an AI address set, the model understands any wording; if it is down, the local matcher answers */
    var meta = $('meta[name="chat-api"]'), API = meta ? meta.getAttribute("content") : "", hist = [];
    function ask(text) {
      hist.push({ role: "user", content: text });
      masc("think"); masc("prop", "");
      var wait = say("b", t("bot.think")); wait.classList.add("bub--t"); wait.innerHTML = "<i></i><i></i><i></i>";
      var ctl = new AbortController(), to = setTimeout(function () { ctl.abort(); }, 12000);
      fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, signal: ctl.signal, body: JSON.stringify({ lang: lang, messages: hist.slice(-12) }) })
        .then(function (r) { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
        .then(function (j) {
          clearTimeout(to); wait.remove(); masc("thinkEnd");
          if (!j || typeof j.reply !== "string" || !j.reply.trim() || /^\[object /.test(j.reply)) throw new Error("bad");
          say("b", j.reply); hist.push({ role: "assistant", content: j.reply }); speak(j.reply);
          if (j.service && (j.niche || F.sv && F.sv[j.service])) {
            link(taskHref(j.niche, j.service), function () { return t("sv." + j.service + ".h") + (j.niche ? ", " + t("n." + j.niche) : ""); });
            priceLine(j.service);
          } else if (j.niche) {
            link("#/for/" + j.niche, function () { return t("n." + j.niche); });
          } else if (j.draft) {
            showDraft(j.draft);
          }
        })
        .catch(function () { clearTimeout(to); wait.remove(); masc("thinkEnd"); local(text); speakLast(); });
    }
    var answered = false;
    function answer(text) {
      answered = true; $$(".bot__chips", log).forEach(function (x) { x.remove(); });
      var pn = text.length < 80 && painOf(text); /* a short, clear pain gets the right answer at once */
      if (pn) { pain(pn); return; }
      if (API) ask(text); else { local(text); speakLast(); }
    }
    /* phones: a real backdrop; a tap on it closes the panel and never reaches the page below */
    var back = document.createElement("div"); back.className = "bot-back"; back.hidden = true; back.setAttribute("aria-hidden", "true");
    box.parentNode.insertBefore(back, box);
    back.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); close(); });
    function open() { box.hidden = false; back.hidden = false; fab.setAttribute("aria-expanded", "true"); fab.classList.add("on"); masc("hello"); if (!answered) chips(); if (innerWidth > 760) setTimeout(function () { inp.focus(); }, 50); }
    window.addEventListener("vf:lang", function () {
      /* a live call follows the site language too */
      if (rt && rt.dc && rt.dc.readyState === "open") rt.dc.send(JSON.stringify({ type: "conversation.item.create", item: { type: "message", role: "system", content: [{ type: "input_text", text: "The visitor switched the site language to " + ({ en: "English", de: "German", uk: "Ukrainian", ru: "Russian" }[lang] || "English") + ". Speak only this language from now on." }] } }));
      $$("*", log).forEach(function (el) { if (el._re) el._re(); });
      if ($(".bot__chips", log)) chips();
    });
    window.addEventListener("vf:route", function () { if (!answered && !box.hidden) chips(); });
    relocWall = (function (old) { return function () { old(); if (!box.hidden && $(".bot__chips", log)) chips(); }; })(relocWall);
    $("#botHuman").addEventListener("click", function () { close(); });
    function close() { box.hidden = true; back.hidden = true; fab.setAttribute("aria-expanded", "false"); fab.classList.remove("on"); voiceMode = false; hush(); stopMic(); masc("prop", ""); }
    /* voice first: opening the assistant starts listening at once, so a visitor can just talk */
    /* open: the character takes the stage and listens; a tap on it while open starts or stops listening */
    /* voice right on the page (owner's choice, Dec 2026): a tap on the orb starts a spoken conversation without opening
       any window; a small card next to the orb shows the last answer and its link, with "type instead" and "end".
       Only "type instead" opens the text chat. Without any voice in the browser the tap opens the text chat. */
    var docked = false, dock = document.createElement("div");
    dock.className = "bot-dock"; dock.id = "botDock"; dock.hidden = true; dock.setAttribute("aria-live", "polite");
    dock.innerHTML = '<div class="bot-dock__said"></div><div class="bot-dock__reply"></div><div class="bot-dock__out"></div>' +
      '<div class="bot-dock__bar"><span class="bot-dock__st"></span><button type="button" class="bot-dock__kb"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12" rx="2.5" /><path d="M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M8 14.2h8" /></svg><span></span></button><button type="button" class="bot-dock__x"><svg class="ico ph" aria-hidden="true"><use href="#l-close" /></svg></button></div>';
    document.body.appendChild(dock);
    var dSaid = $(".bot-dock__said", dock), dReply = $(".bot-dock__reply", dock), dOut = $(".bot-dock__out", dock), dSt = $(".bot-dock__st", dock), dKb = $(".bot-dock__kb", dock), dX = $(".bot-dock__x", dock);
    function dockText() { dKb.lastChild.textContent = t("bot.type"); dX.setAttribute("aria-label", t("bot.end")); dX.title = t("bot.end"); dockState(); }
    /* the card sits right above the orb, wherever the orb's corner is on this page */
    function dockPlace() { if (!docked) return; var r = fab.getBoundingClientRect(); if (innerWidth > 760) { dock.style.bottom = Math.max(8, Math.round(innerHeight - r.top + 14)) + "px"; dock.style.right = Math.max(8, Math.round(innerWidth - r.right)) + "px"; } else { /* phone: a low bar beside the orb, never over it */ dock.style.bottom = Math.max(8, Math.round(innerHeight - r.bottom)) + "px"; dock.style.right = Math.max(8, Math.round(innerWidth - r.left + 10)) + "px"; } }
    addEventListener("resize", dockPlace);
    function dockState() { dockPlace(); dSt.textContent = fab.classList.contains("is-talk") ? "" : hot ? t("bot.listen") : ""; dock.classList.toggle("is-hot", hot); }
    /* the card mirrors the current turn of the chat log: what the visitor said, the answer, links and price */
    function dockSync() {
      if (!docked) return;
      var kids = [].slice.call(log.children), u = -1;
      kids.forEach(function (k, i) { if (k.classList.contains("bub--u")) u = i; });
      var turn = kids.slice(u + 1), lastU = u >= 0 ? kids[u] : null, b = turn.filter(function (k) { return k.classList.contains("bub--b") && !k.classList.contains("bub--t"); }).pop();
      dSaid.textContent = lastU ? lastU.textContent : ""; dSaid.hidden = !lastU;
      var thinking = turn.some(function (k) { return k.classList.contains("bub--t"); });
      var rt0 = b ? b.textContent : thinking ? "…" : ""; if (dReply.textContent !== rt0) { dReply.textContent = rt0; dReply.classList.remove("is-open"); } dReply.hidden = !b && !thinking;
      dOut.innerHTML = "";
      turn.forEach(function (k) {
        if (k.matches("a.bot__go, .bot__price") || k.querySelector && k.querySelector("a.bot__go")) {
          var c = k.cloneNode(true); dOut.appendChild(c);
        }
      });
      dOut.hidden = !dOut.children.length;
      dock.classList.toggle("has-text", !dSaid.hidden || !dReply.hidden || !dOut.hidden);
      dockState();
    }
    new MutationObserver(dockSync).observe(log, { childList: true, subtree: true, characterData: true });
    new MutationObserver(dockState).observe(fab, { attributes: true, attributeFilter: ["class"] });
    dOut.addEventListener("click", function (e) {
      var a = e.target.closest("a"); if (!a) return;
      /* a draft button or a link: the text chat handles drafts; plain links go and the talk goes on */
      if (!a.getAttribute("href") || a.getAttribute("href") === "#") { e.preventDefault(); toText(); }
      else remember(a.getAttribute("href"));
    });
    function startDock() { docked = true; dock.hidden = false; document.documentElement.classList.add("voice-dock"); masc("dock", true); dockText(); dockSync(); fab.setAttribute("aria-expanded", "true"); if (!hot) listen(); }
    function endDock() { if (!docked) return; docked = false; dock.hidden = true; document.documentElement.classList.remove("voice-dock"); masc("dock", false); voiceMode = false; hush(); stopMic(); masc("prop", ""); if (box.hidden) fab.setAttribute("aria-expanded", "false"); }
    function toText() { var wasDock = docked; endDock(); open(); if (wasDock) setTimeout(function () { inp.focus(); }, 60); }
    dReply.addEventListener("click", function () { dReply.classList.toggle("is-open"); }); /* three lines by default; a tap shows the whole answer */
    dKb.addEventListener("click", toText);
    dX.addEventListener("click", endDock);
    window.addEventListener("vf:lang", function () { if (docked) dockText(); });
    fab.addEventListener("click", function () {
      if (!box.hidden) { if (SR || !rtOff) { if (hot) stopMic(); else listen(); } else inp.focus(); return; }
      if (!(SR || (API && !rtOff))) { open(); return; }
      if (!docked) { startDock(); return; }
      if (hot) stopMic(); else listen();
    });
    $("#botClose").addEventListener("click", close);
    document.addEventListener("keydown", function (e) { if (e.key !== "Escape") return; if (!box.hidden) close(); else if (docked) endDock(); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = inp.value.trim(); if (!v) return;
      voiceMode = false; hush(); if (rt) endLive();
      say("u", v); inp.value = ""; answer(v);
    });
    /* voice */
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition, rec = null, hot = false;
    var CODES = { en: "en-US", de: "de-DE", uk: "uk-UA", ru: "ru-RU" };
    function masc(type, on) { try { window.dispatchEvent(new CustomEvent("vf:masc", { detail: { type: type, on: on } })); } catch (e) {} }
    function stopMic() { if (rt) { endLive(); return; } hot = false; mic.classList.remove("on"); masc("listen", false); if (rec) { try { rec.stop(); } catch (e) {} } }
    /* a visitor who spoke hears the answer, and then the assistant listens again: a conversation, not a form */
    var synth = window.speechSynthesis, voiceMode = false;
    function hush() { if (synth) { try { synth.cancel(); } catch (e) {} } masc("talk", false); }
    function voiceFor(code) {
      var vs = synth ? synth.getVoices() : [], l2 = code.slice(0, 2);
      return vs.filter(function (v) { return v.lang === code; })[0] || vs.filter(function (v) { return (v.lang || "").slice(0, 2) === l2; })[0] || null;
    }
    var mouthT = 0;
    function speak(text) {
      /* typed chat: the character still "says" the reply (mouth moves for about as long as reading it takes) */
      if (!voiceMode && text) { clearTimeout(mouthT); masc("babble", text.length); masc("talk", true); mouthT = setTimeout(function () { masc("talk", false); }, Math.min(4000, 600 + text.length * 40)); return; }
      if (!voiceMode || !synth || !text || !window.SpeechSynthesisUtterance) return;
      try {
        synth.cancel();
        var u = new SpeechSynthesisUtterance(text), code = CODES[lang] || "en-US", v = voiceFor(code);
        u.lang = code; if (v) u.voice = v; u.rate = 1.04; u.pitch = 1.45; /* a lighter, friendlier voice for a small character */
        u.onstart = function () { masc("talk", true); };
        u.onend = u.onerror = function () {
          masc("talk", false);
          if (voiceMode && (!box.hidden || docked) && SR && !hot) setTimeout(function () { if (voiceMode && (!box.hidden || docked) && !hot) listen(); }, 250);
        };
        synth.speak(u);
      } catch (e) { masc("talk", false); }
    }
    function speakLast() { var b = $$(".bub--b", log).pop(); if (b) speak(b.textContent); }
    /* live voice (OpenAI Realtime over WebRTC): a natural, fast spoken conversation with the character.
       The Worker opens the call with its own key and holds the limits (7 minutes a call, pauses, a daily cap); the page
       only sends its WebRTC offer. Without a key on the Worker, the browser voice above is used. */
    var rt = null, rtOff = !window.RTCPeerConnection || !(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    function endLive() {
      if (!rt) return;
      var s = rt; rt = null; clearTimeout(s.idle); clearTimeout(s.cap); clearTimeout(s.wrap);
      if (s.id) { try { fetch(API.replace(/\/+$/, "") + "/voice/end", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: s.id }) }); } catch (e) {} }
      try { s.dc && s.dc.close(); } catch (e) {}
      try { s.pc.close(); } catch (e) {}
      if (s.mic) s.mic.getTracks().forEach(function (k) { k.stop(); });
      if (s.audio) { s.audio.srcObject = null; s.audio.remove(); }
      hot = false; mic.classList.remove("on"); masc("listen", false); masc("talk", false); inp.placeholder = t("bot.ph");
    }
    function liveShow(a) {
      var n = a && typeof a.niche === "string" && t("n." + a.niche) ? a.niche : null;
      var s = a && typeof a.service === "string" && F.sv && F.sv[a.service] ? a.service : null;
      if (s) { link(taskHref(n, s), function () { return t("sv." + s + ".h") + (n ? ", " + t("n." + n) : ""); }); priceLine(s); }
      else if (n) link("#/for/" + n, function () { return t("n." + n); });
      else if (a && typeof a.draft === "string" && a.draft.trim()) showDraft(a.draft.replace(/[–—]/g, "-").slice(0, 800));
    }
    function live() {
      hush(); voiceMode = true; hot = true; mic.classList.add("on"); masc("listen", true); inp.placeholder = t("bot.listen");
      var s = rt = { pc: null }, base = API.replace(/\/+$/, "");
      function bail() { if (rt !== s) return; endLive(); rtOff = true; listen(); }
      function idle() { clearTimeout(s.idle); s.idle = setTimeout(function () { if (rt === s) endLive(); }, 45000); }
      /* ask first whether live voice is on, so the mic is not opened twice while the Worker has no key */
      fetch(base + "/voice/call?probe=1", { method: "POST" })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (p) { if (!p || !p.on) throw new Error("off"); return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); })
        .then(function (m) {
        if (rt !== s) { m.getTracks().forEach(function (k) { k.stop(); }); return; }
        s.mic = m;
        var pc = s.pc = new RTCPeerConnection();
        s.audio = document.createElement("audio"); s.audio.autoplay = true; s.audio.hidden = true; document.body.appendChild(s.audio);
        pc.ontrack = function (e) { s.audio.srcObject = e.streams[0]; };
        pc.addTrack(s.mic.getTracks()[0], s.mic);
        var dc = s.dc = pc.createDataChannel("oai-events");
        /* history typed before going live, so the character keeps the context */
        dc.onopen = function () {
          hist.slice(-8).forEach(function (m) {
            dc.send(JSON.stringify({ type: "conversation.item.create", item: { type: "message", role: m.role, content: [{ type: m.role === "user" ? "input_text" : "output_text", text: m.content }] } }));
          });
          idle();
        };
        dc.onmessage = function (ev) {
          var e; try { e = JSON.parse(ev.data); } catch (x) { return; }
          switch (e.type) {
            case "input_audio_buffer.speech_started": masc("talk", false); masc("listen", true); idle(); break;
            case "output_audio_buffer.started": masc("listen", false); masc("talk", true); idle(); break;
            case "output_audio_buffer.stopped": case "output_audio_buffer.cleared": masc("talk", false); if (rt === s) masc("listen", true); idle(); break;
            case "conversation.item.input_audio_transcription.completed":
              if (e.transcript && e.transcript.trim()) { answered = true; $$(".bot__chips", log).forEach(function (x) { x.remove(); }); say("u", e.transcript.trim()); hist.push({ role: "user", content: e.transcript.trim().slice(0, 400) }); }
              break;
            case "response.output_audio_transcript.done":
              if (e.transcript && e.transcript.trim()) { say("b", e.transcript.trim()); hist.push({ role: "assistant", content: e.transcript.trim().slice(0, 400) }); }
              break;
            case "response.done":
              var out = (e.response && e.response.output) || [], spoke = false, called = false;
              out.forEach(function (it) {
                if (it.type === "message") spoke = true;
                if (it.type === "function_call" && it.name === "show_solution") {
                  called = true;
                  var a = null; try { a = JSON.parse(it.arguments || "{}"); } catch (x) {}
                  liveShow(a);
                  dc.send(JSON.stringify({ type: "conversation.item.create", item: { type: "function_call_output", call_id: it.call_id, output: "{\"shown\":true}" } }));
                }
              });
              /* it showed something without a word: let it say one short line about it */
              if (called && !spoke) dc.send(JSON.stringify({ type: "response.create" }));
              break;
            case "error": if (!s.started) bail(); break;
            case "session.created": s.started = true; break;
          }
        };
        return pc.createOffer().then(function (o) { return pc.setLocalDescription(o).then(function () { return o; }); }).then(function (o) {
          return fetch(base + "/voice/call?lang=" + lang, { method: "POST", body: o.sdp, headers: { "Content-Type": "application/sdp" } });
        }).then(function (r) {
          if (r.status === 429 || /json/.test(r.headers.get("Content-Type") || "")) return r.json().then(function (j) { var e = new Error("limit"); e.limit = (j && j.limit) || "hour"; throw e; });
          if (!r.ok) throw new Error(String(r.status));
          s.id = r.headers.get("X-Call-Id") || ""; s.max = (Number(r.headers.get("X-Call-Max")) || 420) * 1000;
          return r.text();
        }).then(function (sdp) {
          if (rt !== s) return;
          /* near the limit the character says a warm goodbye and points to the request button; the Worker hangs up at the limit anyway */
          s.wrap = setTimeout(function () {
            if (rt !== s || !s.dc || s.dc.readyState !== "open") return;
            s.dc.send(JSON.stringify({ type: "conversation.item.create", item: { type: "message", role: "system", content: [{ type: "input_text", text: "Time is almost over. In one or two short sentences say a warm goodbye and suggest sending Mikhail a request with the button on the screen." }] } }));
            s.dc.send(JSON.stringify({ type: "response.create" }));
          }, Math.max(10000, s.max - 40000));
          s.cap = setTimeout(function () { if (rt === s) { endLive(); say("b", t("bot.timeup")); } }, s.max);
          return pc.setRemoteDescription({ type: "answer", sdp: sdp });
        });
      }).catch(function (err) {
        /* no live voice (no key yet, or blocked): the browser voice answers instead; a refused mic stays refused */
        if (err && (err.name === "NotAllowedError" || err.name === "SecurityError")) { endLive(); say("b", t("bot.nomic")); return; }
        /* a limit: say so kindly and keep typed chat and the request button; no browser-voice loophole around it */
        if (err && err.limit) { endLive(); voiceMode = false; say("b", t("bot.limit")); return; }
        bail();
      });
    }
    function listen() {
      if (API && !rtOff) { live(); return; }
      if (!SR) { say("b", t("bot.nomic")); return; }
      hush();
      rec = new SR(); rec.lang = CODES[lang] || "en-US"; rec.interimResults = true; rec.maxAlternatives = 1; rec.continuous = false;
      var finalText = "";
      rec.onresult = function (e) {
        var s = ""; for (var i = e.resultIndex; i < e.results.length; i++) { s += e.results[i][0].transcript; if (e.results[i].isFinal) finalText = s; }
        inp.value = s;
      };
      rec.onend = function () {
        var v = (finalText || inp.value).trim(); hot = false; mic.classList.remove("on"); masc("listen", false); inp.placeholder = t("bot.ph");
        if (v) { voiceMode = true; say("u", v); inp.value = ""; answer(v); }
      };
      rec.onerror = function () { hot = false; mic.classList.remove("on"); masc("listen", false); inp.placeholder = t("bot.ph"); };
      hot = true; mic.classList.add("on"); masc("listen", true); inp.placeholder = t("bot.listen");
      try { rec.start(); } catch (e) { hot = false; mic.classList.remove("on"); masc("listen", false); }
    }
    mic.addEventListener("click", function () { if (hot) { stopMic(); return; } listen(); });
  })();

  /* spotlight border: the card edge brightens where the cursor is */
  document.addEventListener("pointermove", function (e) {
    var c = e.target.closest && e.target.closest(".cc");
    if (!c) return;
    var r = c.getBoundingClientRect();
    c.style.setProperty("--mx", (e.clientX - r.left) + "px");
    c.style.setProperty("--my", (e.clientY - r.top) + "px");
  }, { passive: true });

  /* language is a stored preference: a ?lang link wins on load (and becomes the preference), then the stored choice.
     The address always carries it, so every history entry made from here on is in the chosen language. */
  function urlLang() { var q = new URLSearchParams(location.search).get("lang"); return LANGS.indexOf(q) > -1 ? q : (location.search.indexOf("lang=") > -1 ? null : "en"); }
  function syncUrlLang() {
    var u = new URL(location.href), has = u.searchParams.get("lang");
    if (lang === "en" ? has === null : has === lang) return;
    if (lang === "en") u.searchParams.delete("lang"); else u.searchParams.set("lang", lang);
    history.replaceState(history.state, "", u);
  }
  /* Back or Forward into this page from another document (an outside link, a reload of an older entry): the visitor's
     stored choice wins over the old ?lang in that entry. A fresh ?lang link still wins and becomes the choice. */
  var navType = ""; try { navType = (performance.getEntriesByType("navigation")[0] || {}).type || ""; } catch (e) {}
  var stLang = null; try { stLang = localStorage.getItem("lang"); } catch (e) {}
  var first = navType === "back_forward" && LANGS.indexOf(stLang) > -1 ? stLang : pickLang();
  try { if (new URLSearchParams(location.search).get("lang") === first) localStorage.setItem("lang", first); } catch (e) {}
  setLang(first, false);
  syncUrlLang();
  /* Back / Forward: an entry made before a language switch differs from the current one in ?lang, not only in the hash,
     and then the browser fires popstate but no hashchange. So: re-apply the chosen language and route ourselves. */
  window.addEventListener("popstate", function () {
    var want = null;
    try { want = localStorage.getItem("lang"); } catch (e) {}
    if (LANGS.indexOf(want) < 0) want = urlLang() || lang;
    if (want !== lang) setLang(want, false);
    syncUrlLang();
    setTimeout(function () { if (location.hash !== lastHash) window.dispatchEvent(new HashChangeEvent("hashchange")); }, 40);
  });
  /* page restored from the back/forward cache: the language may have been changed in another tab or entry since */
  window.addEventListener("pageshow", function (e) {
    if (!e.persisted) return;
    var want = null; try { want = localStorage.getItem("lang"); } catch (er) {}
    if (LANGS.indexOf(want) > -1 && want !== lang) setLang(want, false);
    syncUrlLang();
  });
  routeAll();
})();
