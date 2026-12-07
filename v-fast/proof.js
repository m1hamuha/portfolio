/* proof.js: a client's doubt answered by a real, dated number, shown as motion instead of a paragraph.
   First layer: the doubt (crossed out), a big number and 100 dots that light up, one short line and the source
   with its date. Second layer, only on a tap: two sentences of detail and the link to the original article.

   Every number here was checked against the page it links to (Dec 2026). Nothing is rounded up or reworded
   into a stronger claim; "was" values are the source's own earlier figure. A service without a fitting,
   recent source shows nothing. Text is always set with textContent. */
(function () {
  "use strict";
  if (window.__vfProof) return;
  window.__vfProof = true;

  var SRC = {
    bl: { name: "BrightLocal", url: "https://www.brightlocal.com/research/local-consumer-review-survey/", d: [2026, 2, 11] },
    pb: { name: "Professional Beauty", url: "https://professionalbeauty.co.uk/digital-booking-ai-tools-salon-business-growth-europe-benchmark-report", d: [2026, 6, 9] },
    nhs: { name: "NHS England", url: "https://www.england.nhs.uk/2026/03/nhs-urges-tap-the-app-as-1-in-4-miss-appointments/", d: [2026, 3] },
    b25: { name: "Boston 25 News", url: "https://www.boston25news.com/news/americans-are-using/WKKTGKWZWY6KHONBGXA4EAQ3GI/", d: [2026, 11, 4] },
    eu: { name: "Eurostat", url: "https://ec.europa.eu/eurostat/web/products-eurostat-news/w/ddn-20251211-2", d: [2025, 12, 11] }
  };
  /* n: the number, lit dots; was: the earlier figure (dim dots first); big: shown instead of n + "%" */
  var FACT = {
    reviews: { src: "bl", n: 97 },
    booking: { src: "pb", n: 77, was: 40 },
    forget: { src: "nhs", n: 23, warn: true },
    social: { src: "b25", n: 55, was: 17 },
    aisearch: { src: "bl", n: 45, was: 6 },
    ai: { src: "eu", n: 20, was: 13.5 }
  };
  /* which doubt each service page answers; booking data is from salons and spas, so only for those niches */
  function pick(niche, task) {
    if (task === "reviews") return "reviews";
    if (task === "mail") return "forget";
    if (task === "social") return "social";
    if (task === "site") return "aisearch";
    if (task === "bot") return niche === "salon" || niche === "fitness" ? "booking" : "ai";
    if (/^(assistant|docs|reports|data|leads)$/.test(task)) return "ai";
    return null;
  }

  var T = {
    ru: {
      kicker: "Проверено", more: "Откуда цифра", less: "Свернуть", open: "Открыть статью", was: "было", now: "сейчас",
      months: ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"],
      monthsN: ["январь", "февраль", "март", "апрель", "май", "июнь", "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь"],
      reviews: { fear: "Отзывы никто не читает", line: "людей читают отзывы, прежде чем выбрать, куда пойти", more: "Опрос 1002 жителей США, 2026 год. 47% не пойдут туда, где меньше 20 отзывов. 89% ждут, что владелец ответит на отзыв." },
      booking: { fear: "Мои клиенты звонят, онлайн не записываются", line: "записей онлайн у самых доходных салонов Европы", wasL: "у обычных салонов", more: "Отчёт Zenoti по салонам и спа Европы за 2025 год, пересказ в журнале Professional Beauty. Онлайн-запись ловит клиентов, когда салон закрыт." },
      forget: { fear: "Клиенты и так помнят про запись", big: "1 из 4", line: "людей хоть раз пропускали запись: забыли или опоздали", more: "Опрос 2000 человек в Англии для NHS, март 2026. В 2025 году пациенты не пришли на 16 миллионов приёмов у семейных врачей." },
      social: { fear: "Из соцсетей клиенты не приходят", line: "ищут местные места через соцсети", wasL: "в 2024 году", more: "Опрос более 1000 жителей США, июль 2026 (SOCi, Local Discovery Index). Материал SOCi, вышел через агентство Stacker." },
      aisearch: { fear: "Сайт сейчас никому не нужен", line: "спрашивают ChatGPT и другие ИИ, куда пойти", wasL: "год назад", more: "Опрос 1002 жителей США, 2026 год. ИИ стал третьим по популярности источником советов, где искать местный бизнес." },
      ai: { fear: "ИИ это только для больших компаний", line: "фирм в ЕС уже работают с ИИ", wasL: "год назад", more: "Официальная статистика ЕС за 2025 год, фирмы от 10 сотрудников. В 2023 году было 8%." }
    },
    uk: {
      kicker: "Перевірено", more: "Звідки цифра", less: "Згорнути", open: "Відкрити статтю", was: "було", now: "зараз",
      months: ["січня", "лютого", "березня", "квітня", "травня", "червня", "липня", "серпня", "вересня", "жовтня", "листопада", "грудня"],
      monthsN: ["січень", "лютий", "березень", "квітень", "травень", "червень", "липень", "серпень", "вересень", "жовтень", "листопад", "грудень"],
      reviews: { fear: "Відгуки ніхто не читає", line: "людей читають відгуки, перш ніж обрати, куди піти", more: "Опитування 1002 жителів США, 2026 рік. 47% не підуть туди, де менше 20 відгуків. 89% чекають, що власник відповість на відгук." },
      booking: { fear: "Мої клієнти дзвонять, онлайн не записуються", line: "записів онлайн у найприбутковіших салонів Європи", wasL: "у звичайних салонів", more: "Звіт Zenoti про салони та спа Європи за 2025 рік, переказ у журналі Professional Beauty. Онлайн-запис ловить клієнтів, коли салон зачинений." },
      forget: { fear: "Клієнти й так пам'ятають про запис", big: "1 з 4", line: "людей хоч раз пропускали запис: забули або запізнилися", more: "Опитування 2000 людей в Англії для NHS, березень 2026. У 2025 році пацієнти не прийшли на 16 мільйонів прийомів у сімейних лікарів." },
      social: { fear: "Із соцмереж клієнти не приходять", line: "шукають місцеві заклади через соцмережі", wasL: "у 2024 році", more: "Опитування понад 1000 жителів США, липень 2026 (SOCi, Local Discovery Index). Матеріал SOCi, вийшов через агентство Stacker." },
      aisearch: { fear: "Сайт зараз нікому не потрібен", line: "питають ChatGPT та інші ШІ, куди піти", wasL: "рік тому", more: "Опитування 1002 жителів США, 2026 рік. ШІ став третім за популярністю джерелом порад, де шукати місцевий бізнес." },
      ai: { fear: "ШІ лише для великих компаній", line: "фірм у ЄС уже працюють зі ШІ", wasL: "рік тому", more: "Офіційна статистика ЄС за 2025 рік, фірми від 10 працівників. У 2023 році було 8%." }
    },
    en: {
      kicker: "Checked", more: "Where it's from", less: "Close", open: "Open the article", was: "was", now: "now",
      months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
      reviews: { fear: "Nobody reads reviews", line: "of people read reviews before choosing where to go", more: "Survey of 1,002 US adults, 2026. 47% won't use a business with fewer than 20 reviews. 89% expect the owner to reply." },
      booking: { fear: "My customers call, nobody books online", line: "of bookings are online at Europe's top-earning salons", wasL: "at a typical salon", more: "Zenoti's report on European salons and spas, 2025 data, as covered by Professional Beauty. Online booking catches customers while the salon is closed." },
      forget: { fear: "My customers remember their bookings", big: "1 in 4", line: "people have missed an appointment: they forgot or came too late", more: "Survey of 2,000 people in England for the NHS, March 2026. In 2025 patients missed 16 million GP appointments." },
      social: { fear: "Social media brings no customers", line: "of people find local places through social media", wasL: "in 2024", more: "Survey of 1,000+ US adults, July 2026 (SOCi Local Discovery Index). Written by SOCi, distributed by Stacker." },
      aisearch: { fear: "Nobody needs a website any more", line: "ask ChatGPT or another AI where to go", wasL: "a year ago", more: "Survey of 1,002 US adults, 2026. AI became the third most used source of local recommendations." },
      ai: { fear: "AI is only for big companies", line: "of EU firms already use AI", wasL: "a year ago", more: "Official EU statistics for 2025, firms with 10 or more staff. In 2023 it was 8%." }
    },
    de: {
      kicker: "Geprüft", more: "Woher die Zahl", less: "Schließen", open: "Artikel öffnen", was: "vorher", now: "jetzt",
      months: ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"],
      reviews: { fear: "Bewertungen liest doch keiner", line: "lesen Bewertungen, bevor sie wählen, wohin sie gehen", more: "Umfrage unter 1.002 Erwachsenen in den USA, 2026. 47% meiden Geschäfte mit weniger als 20 Bewertungen. 89% erwarten eine Antwort des Inhabers." },
      booking: { fear: "Meine Kunden rufen an, online bucht keiner", line: "der Termine buchen Europas umsatzstärkste Salons online", wasL: "beim typischen Salon", more: "Zenoti-Bericht über Salons und Spas in Europa, Daten 2025, berichtet von Professional Beauty. Online-Buchung fängt Kunden, während der Salon geschlossen ist." },
      forget: { fear: "Meine Kunden denken an ihre Termine", big: "1 von 4", line: "Menschen haben schon einen Termin verpasst: vergessen oder zu spät", more: "Umfrage unter 2.000 Menschen in England für den NHS, März 2026. 2025 wurden 16 Millionen Hausarzttermine nicht wahrgenommen." },
      social: { fear: "Über Social Media kommen keine Kunden", line: "finden lokale Orte über Social Media", wasL: "2024", more: "Umfrage unter über 1.000 Erwachsenen in den USA, Juli 2026 (SOCi Local Discovery Index). Text von SOCi, verbreitet über Stacker." },
      aisearch: { fear: "Eine Website braucht heute keiner", line: "fragen ChatGPT oder eine andere KI, wohin sie gehen", wasL: "vor einem Jahr", more: "Umfrage unter 1.002 Erwachsenen in den USA, 2026. KI ist die drittgrößte Quelle für lokale Empfehlungen geworden." },
      ai: { fear: "KI ist nur was für große Firmen", line: "der Firmen in der EU nutzen schon KI", wasL: "vor einem Jahr", more: "Offizielle EU-Statistik für 2025, Firmen ab 10 Beschäftigten. 2023 waren es 8%." }
    }
  };

  function lang() { var l = (document.documentElement.lang || "en").slice(0, 2); return T[l] ? l : "en"; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function num(v, l) { return String(v).replace(".", l === "en" ? "." : ","); }
  function date(d, l) {
    var L = T[l];
    if (d.length === 2) return l === "en" || l === "de" ? L.months[d[1] - 1] + " " + d[0] : L.monthsN[d[1] - 1] + " " + d[0];
    if (l === "en") return d[2] + " " + L.months[d[1] - 1] + " " + d[0];
    if (l === "de") return d[2] + ". " + L.months[d[1] - 1] + " " + d[0];
    return d[2] + " " + L.months[d[1] - 1] + " " + d[0];
  }
  var reduce = matchMedia("(prefers-reduced-motion: reduce)");

  function build(root, id) {
    var f = FACT[id], l = lang(), L = T[l], x = L[id], s = SRC[f.src];
    root.innerHTML = ""; root.hidden = false;
    root.classList.remove("is-on", "is-open", "is-live");
    root.classList.toggle("proof--warn", !!f.warn);
    root.style.setProperty("--n", f.n);

    var card = el("div", "proof__card");
    /* the visual: 100 dots, the earlier figure dim, today's figure lit */
    var grid = el("div", "proof__dots"); grid.setAttribute("aria-hidden", "true");
    var wasN = f.was ? Math.floor(f.was) : 0;
    /* a wide card (the page for companies) lays the 100 dots out 20 x 5, a normal one 10 x 10 */
    var C = root.classList.contains("proof--wide") ? 20 : 10, R = 100 / C;
    for (var j = 0; j < 100; j++) {
      /* filled from the bottom row up, like a level rising */
      var row = R - 1 - Math.floor(j / C), d = el("i"), i = row * C + (j % C);
      d.style.setProperty("--w", (j % C) + row);   /* place in the endless wave: bottom-left first */
      if (i < wasN) { d.className = "w"; d.style.setProperty("--d", i); }
      else if (i < f.n) { d.className = "o"; d.style.setProperty("--d", i - wasN); }
      grid.appendChild(d);
    }
    card.appendChild(grid);

    /* the text over it: doubt (struck through), number, one line */
    var txt = el("div", "proof__txt");
    var fear = el("p", "proof__fear"); fear.appendChild(el("s", null, x.fear)); txt.appendChild(fear);
    var big = el("p", "proof__big");
    var nEl = el("b", "proof__n", x.big ? x.big : (reduce.matches ? num(f.n, l) : "0") + "%");
    big.appendChild(nEl);
    txt.appendChild(big);
    txt.appendChild(el("p", "proof__line", x.line));
    if (f.was) {
      var leg = el("p", "proof__leg");
      leg.appendChild(el("span", "proof__k proof__k--w", (x.wasL || L.was) + " " + num(f.was, l) + "%"));
      txt.appendChild(leg);
    }
    card.appendChild(txt);
    root.appendChild(card);

    /* source row: who said it and when, always visible; the detail opens on a tap */
    var row = el("div", "proof__src");
    var a = el("a", "proof__chip"); a.href = s.url; a.target = "_blank"; a.rel = "noopener";
    a.insertAdjacentHTML("beforeend", '<span class="proof__ok" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 12.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>');
    a.appendChild(el("b", null, s.name)); a.appendChild(el("span", null, date(s.d, l)));
    a.insertAdjacentHTML("beforeend", '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="M7 17L17 7M8 7h9v9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>');
    a.setAttribute("aria-label", s.name + ", " + date(s.d, l) + ". " + L.open);
    var btn = el("button", "proof__more"); btn.type = "button";
    var pid = "proofMore-" + (root.id || id);
    btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", pid);
    var bt = el("span", null, L.more); btn.appendChild(bt); btn.appendChild(el("i", null, "+"));
    row.appendChild(a); row.appendChild(btn);
    root.appendChild(row);
    var det = el("div", "proof__det"); det.id = pid;
    var inner = el("div"); inner.appendChild(el("p", null, x.more));
    var a2 = el("a", "proof__open", L.open + " →"); a2.href = s.url; a2.target = "_blank"; a2.rel = "noopener";
    inner.appendChild(a2); det.appendChild(inner); det.setAttribute("aria-hidden", "true");
    root.appendChild(det);
    btn.addEventListener("click", function () {
      var on = root.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(on)); det.setAttribute("aria-hidden", String(!on));
      bt.textContent = on ? L.less : L.more;
    });

    /* plays once when it comes into view: the doubt is struck through, the dots light up, the number counts */
    var played = false;
    function play() {
      if (played) return; played = true;
      root.classList.add("is-on");
      /* once the dots have lit up, they keep breathing in a slow wave, like a looping gif */
      clearTimeout(root._lt); root._lt = setTimeout(function () { root.classList.add("is-live"); }, 1700);
      if (x.big || reduce.matches) { nEl.textContent = x.big || num(f.n, l) + "%"; return; }
      var t0 = 0, dur = 1100, delay = 350;
      function step(t) {
        if (!t0) t0 = t;
        var p = Math.min(1, Math.max(0, (t - t0 - delay) / dur)), e = 1 - Math.pow(1 - p, 3);
        nEl.textContent = Math.round(f.n * e) + "%";
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    if (root._io) root._io.disconnect();
    if (!("IntersectionObserver" in window)) { play(); return; }
    root._io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { play(); root._io.disconnect(); } }, { threshold: 0.25 });
    root._io.observe(root);
  }

  /* the service page: one slot, filled for each business + service */
  var cur = null;
  function slot() { return document.getElementById("proof"); }
  function render() {
    var r = slot(); if (!r) return;
    var id = cur && pick(cur.niche, cur.task);
    if (!id) { r.hidden = true; r.innerHTML = ""; return; }
    build(r, id);
  }
  /* fixed spots elsewhere (the page for companies): data-proof="<fact id>" */
  function fixed() { Array.prototype.forEach.call(document.querySelectorAll("[data-proof]"), function (r) { if (FACT[r.dataset.proof]) build(r, r.dataset.proof); }); }

  window.addEventListener("vf:scene", function (e) {
    var d = e.detail || {}, next = d.niche && d.task ? { niche: d.niche, task: d.task } : null;
    if (d.keep && cur && next && cur.niche === next.niche && cur.task === next.task && slot() && !slot().hidden) return;
    cur = next; render();
  });
  window.addEventListener("vf:lang", function () { render(); fixed(); });
  window.addEventListener("hashchange", function () { if (!/^#\/for\/[^/]+\/[^/]+/.test(location.hash)) { cur = null; var r = slot(); if (r) { r.hidden = true; r.innerHTML = ""; } } });
  fixed();
  /* wide screens: the phone and the fact ride together on the left (style.css .l3side). When the pair is taller
     than the window, it sticks by its bottom edge instead, so the fact under the phone is never cut off. */
  var side = document.getElementById("l3side");
  function sideTop() {
    if (!side) return;
    var h = side.offsetHeight, top = 96;
    side.style.setProperty("--side-top", Math.min(top, innerHeight - h - 16) + "px");
  }
  if (side) {
    addEventListener("resize", sideTop);
    if ("ResizeObserver" in window) new ResizeObserver(sideTop).observe(side);
    sideTop();
  }
  /* the task page may have been drawn before this file loaded */
  (function boot() { var c = window.PH && window.PH.ctx && window.PH.ctx(); if (c && c[0] && c[1] && /^#\/for\//.test(location.hash)) { cur = { niche: c[0], task: c[1] }; render(); } })();
})();
