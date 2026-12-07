/* news.js: newspaper clippings at the top of the works page (#/works). A ribbon of real headlines
   about AI that drifts by itself; each clipping names the outlet and date and opens the article.
   Rule of the project: only figures checked on the linked page, with the date. Text via textContent. */
(function () {
  "use strict";
  if (window.__vfNews) return;
  window.__vfNews = true;
  var root = document.getElementById("wnews"), sec = document.getElementById("v-works");
  if (!root || !sec) return;

  /* [outlet, date, url, marked part, rest of the headline] per language */
  var SRC = [
    ["PC Gamer", "13.11.2026", "https://www.pcgamer.com/software/ai/heist-of-a-new-kind-ai-enabled-scam-reportedly-managed-to-steal-usd110-million-from-french-bank/"],
    ["TechCrunch", "04.11.2025", "https://techcrunch.com/2025/11/04/googles-ai-mode-gets-new-agentic-capabilities-to-help-book-event-tickets-and-beauty-appointments/"],
    ["SBE Council", "11.03.2026", "https://sbecouncil.org/2026/03/11/new-sbe-council-tech-use-survey-the-digital-state-of-small-business/"],
    ["CPA Practice Advisor", "14.07.2026", "https://www.cpapracticeadvisor.com/2026/07/14/ai-adoption-continues-to-rise-but-70-say-they-need-more-training/186565/"],
    ["BrightLocal", "11.02.2026", "https://www.brightlocal.com/research/local-consumer-review-survey/"]
  ];
  var T = {
    en: { h: "Others already work with AI", s: "Real headlines. Tap one to read it.",
      n: [["€100 million", " lost by a French bank. Its chairman: the attack was “very likely” aided by AI"], ["Google's AI books", " beauty appointments for people by itself"], ["82%", " of US small businesses already use at least one AI tool"], ["70%", " of small business owners in the US say AI raised their revenue"], ["45%", " ask AI where to go. A year ago it was 6%"]] },
    de: { h: "Andere arbeiten schon mit KI", s: "Echte Schlagzeilen. Tippen zum Lesen.",
      n: [["100 Mio. €", " verlor eine französische Bank. Ihr Chef: Die Attacke wurde „sehr wahrscheinlich“ von KI unterstützt"], ["Googles KI bucht", " selbst Termine beim Friseur und im Kosmetikstudio"], ["82 %", " der kleinen Firmen in den USA nutzen schon ein KI-Tool"], ["70 %", " der Inhaber kleiner Firmen in den USA: KI hat den Umsatz erhöht"], ["45 %", " fragen eine KI, wohin sie gehen. Vor einem Jahr 6 %"]] },
    uk: { h: "Інші вже працюють з ШІ", s: "Справжні заголовки. Натисни, щоб прочитати.",
      n: [["100 млн €", " втратив французький банк. Голова банку: атаці «дуже ймовірно» допоміг ШІ"], ["ШІ Google сам записує", " людей у салони краси"], ["82%", " малих фірм у США вже користуються ШІ"], ["70%", " власників малого бізнесу в США: ШІ підняв виручку"], ["45%", " питають ШІ, куди піти. Рік тому було 6%"]] },
    ru: { h: "Другие уже работают с ИИ", s: "Настоящие заголовки. Нажми, чтобы прочитать.",
      n: [["100 млн €", " потерял французский банк. Глава банка: атаке «очень вероятно» помог ИИ"], ["ИИ Google сам записывает", " людей в салоны красоты"], ["82%", " малых фирм в США уже работают с ИИ"], ["70%", " владельцев малого бизнеса в США: ИИ поднял выручку"], ["45%", " спрашивают ИИ, куда пойти. Год назад было 6%"]] }
  };
  function lang() { var l = (window.VF && window.VF.lang && window.VF.lang()) || document.documentElement.lang || "en"; return T[l] ? l : "en"; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function clip(i, L, hidden) {
    var s = SRC[i], a = el("a", "wn__c"); a.href = s[2]; a.target = "_blank"; a.rel = "noopener";
    if (hidden) { a.setAttribute("aria-hidden", "true"); a.tabIndex = -1; }
    var src = el("span", "wn__src"); src.appendChild(el("b", "", s[0])); src.appendChild(el("span", "", s[1]));
    var h = el("span", "wn__h"); h.appendChild(el("mark", "", L.n[i][0])); h.appendChild(document.createTextNode(L.n[i][1]));
    a.appendChild(src); a.appendChild(h);
    a.style.setProperty("--tilt", ((i % 2 ? 1 : -1) * (0.8 + (i % 3) * 0.5)).toFixed(1) + "deg");
    return a;
  }
  function build() {
    var L = T[lang()];
    root.innerHTML = "";
    var head = el("div", "wn__head"); head.appendChild(el("h3", "wn__t", L.h)); head.appendChild(el("p", "wn__s", L.s));
    var track = el("div", "wn__track");
    /* the ribbon is drawn twice, so the loop has no seam; the copy is hidden from screen readers */
    for (var r = 0; r < 2; r++) for (var i = 0; i < SRC.length; i++) track.appendChild(clip(i, L, r === 1));
    var rib = el("div", "wn__rib"); rib.appendChild(track);
    root.appendChild(head); root.appendChild(rib);
  }
  /* the ribbon only moves while the page is open and on screen */
  function check() { root.classList.toggle("is-off", sec.hidden || document.hidden); }
  new MutationObserver(check).observe(sec, { attributes: true, attributeFilter: ["hidden"] });
  document.addEventListener("visibilitychange", check);
  window.addEventListener("pageshow", check); /* back from an article, also from the back-forward cache */
  window.addEventListener("vf:lang", build);
  build(); check();
})();
