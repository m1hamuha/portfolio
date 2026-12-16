/* packs.js: on the works page (#/works), examples by kind of business.
   Pick a business: an example firm of that kind, every service I would set up for it (each opens
   its own page with the hands-on demo), the "New customers" package and the whole package with
   its price. Everything is labelled as an example; nothing claims a real client.
   Names and prices come from window.FUNNEL, content.js and i18n.js. Text is set with textContent. */
(function () {
  "use strict";
  if (window.__vfPacks) return;
  window.__vfPacks = true;

  var S = {
    en: { h: "Examples by type of business", s: "Pick your business: here is what I would set up for a firm like yours. Every block opens a demo you can try.", ex: "Example", try: "Try it", what: "What I would set up", one: "one-time", mo: "/ month", photo: "+ photos at €1 each",
      newh: "New customers", news: "So that people nearby find you, trust you and come in.", ads: "Ads on Google and Instagram", adsp: "price after a short talk", allh: "The whole package", alls: "Everything above, set up in one go.", want: "I want this", total: "Total", from: "from",
      office: "Accounting office “Balance”" },
    de: { h: "Beispiele nach Branche", s: "Wähl deine Branche: Das würde ich für ein Geschäft wie deins einrichten. Jeder Block öffnet eine Demo zum Ausprobieren.", ex: "Beispiel", try: "Ausprobieren", what: "Was ich einrichten würde", one: "einmalig", mo: "/ Monat", photo: "+ Fotos je 1 €",
      newh: "Neue Kunden", news: "Damit Leute in der Nähe dich finden, dir vertrauen und kommen.", ads: "Werbung bei Google und Instagram", adsp: "Preis nach kurzem Gespräch", allh: "Das ganze Paket", alls: "Alles oben, auf einmal eingerichtet.", want: "Das will ich", total: "Summe", from: "ab",
      office: "Steuerbüro „Balance“" },
    uk: { h: "Приклади за видами бізнесу", s: "Обери свій бізнес: ось що я налаштував би для такої фірми, як твоя. Кожен блок відкриває демо, яке можна спробувати.", ex: "Приклад", try: "Спробувати", what: "Що я налаштую", one: "один раз", mo: "/ місяць", photo: "+ фото по €1",
      newh: "Нові клієнти", news: "Щоб люди поруч тебе знаходили, довіряли й приходили.", ads: "Реклама в Google та Instagram", adsp: "ціна після короткої розмови", allh: "Увесь пакет", alls: "Усе, що вище, налаштую разом.", want: "Хочу так", total: "Разом", from: "від",
      office: "Бухгалтерія «Баланс»" },
    ru: { h: "Примеры по видам бизнеса", s: "Выбери свой бизнес: вот что я настроил бы для такой фирмы, как твоя. Каждый блок открывает демо, которое можно попробовать.", ex: "Пример", try: "Попробовать", what: "Что я настрою", one: "один раз", mo: "/ месяц", photo: "+ фото по €1",
      newh: "Новые клиенты", news: "Чтобы люди рядом тебя находили, доверяли и приходили.", ads: "Реклама в Google и Instagram", adsp: "цена после короткого разговора", allh: "Весь пакет", alls: "Всё, что выше, настрою разом.", want: "Хочу так", total: "Итого", from: "от",
      office: "Бухгалтерия «Баланс»" }
  };
  var NEW = ["site", "reviews", "social"];
  var root = null, pick = "salon";
  function lang() { return (window.VF && window.VF.lang && window.VF.lang()) || "en"; }
  function T(k) { var L = S[lang()] || S.en; return L[k] != null ? L[k] : S.en[k]; }
  function I(k) { return window.VF && window.VF.t ? window.VF.t(k) : k; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function add(p) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) p.appendChild(arguments[i]); return p; }
  function ico(name) { var s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), u = document.createElementNS("http://www.w3.org/2000/svg", "use"); s.setAttribute("class", "ico ph"); s.setAttribute("aria-hidden", "true"); u.setAttribute("href", "#l-" + name); s.appendChild(u); return s; }
  function F() { return window.FUNNEL || { niches: {}, icons: {}, sv: {} }; }
  function C(n, sid) { return window.VF && window.VF.content ? window.VF.content(n, sid) : null; }
  function amt(sid) { var sv = F().sv[sid]; return sv ? +String(sv.amt).replace(/[^\d]/g, "") : 0; }
  function nameOf(n) {
    if (n === "office") return T("office");
    var c = C(n, "site") || C(n, "social"), w = c && c.v && c.v.who;
    return w && n !== "other" ? w : I("n." + n);
  }
  function sum(list) {
    var once = 0, mo = 0, photo = false;
    list.forEach(function (sid) { var sv = F().sv[sid]; if (!sv) return; if (sid === "content") photo = true; else if (sv.per) mo += amt(sid); else once += amt(sid); });
    var parts = [];
    if (once) parts.push(T("from") + " €" + once + " " + T("one"));
    if (mo) parts.push("+ €" + mo + " " + T("mo"));
    if (photo) parts.push(T("photo"));
    return parts.join(" ");
  }
  function orderBtn(id, n) {
    var a = el("a", "btn btn--ink", T("want")); a.href = "#contact";
    a.addEventListener("click", function () { if (window.VF && window.VF.order) window.VF.order(id, n); });
    return a;
  }

  function render() {
    root = root || document.getElementById("packs");
    if (!root || !window.FUNNEL) return;
    root.innerHTML = "";
    var niches = Object.keys(F().niches);
    if (niches.indexOf(pick) < 0) pick = niches[0];
    var tabs = el("div", "pk__tabs"); tabs.setAttribute("role", "tablist");
    niches.forEach(function (n) {
      var b = add(el("button", "pk__tab"), ico(F().icons[n] || "sparkles"), el("span", "", I("n." + n)));
      b.type = "button"; b.setAttribute("role", "tab"); b.setAttribute("aria-selected", String(n === pick));
      b.addEventListener("click", function () { pick = n; render(); var t = root.querySelector('.pk__tab[aria-selected="true"]'); if (t) t.focus(); });
      tabs.appendChild(b);
    });
    var list = F().niches[pick].map(function (x) { return x[0]; });
    var head = add(el("div", "pk__head"), add(el("div"), el("span", "scr__ex", T("ex")), el("h3", "pk__name", nameOf(pick)), el("p", "pk__what", T("what"))));
    var grid = el("div", "pk__grid");
    list.forEach(function (sid) {
      var c = C(pick, sid), sv = F().sv[sid] || {};
      var a = add(el("a", "pk__svc"), add(el("span", "pk__ico"), ico(sv.icon || "sparkles")), el("b", "", I("sv." + sid + ".h")), el("p", "", (c && (c.short || c.promise)) || ""),
        add(el("span", "pk__foot"), el("small", "", sid === "content" ? "€1 " + I("pr.photo") : I("pr.from") + " " + sv.amt + " " + (sv.per ? I("pr.mo") : I("pr.once"))), el("em", "", T("try") + " →")));
      a.href = "#/for/" + pick + "/" + sid;
      grid.appendChild(a);
    });
    var have = NEW.filter(function (x) { return list.indexOf(x) >= 0; });
    var cards = el("div", "pk__cards");
    if (have.length) {
      var ul = el("ul");
      have.forEach(function (x) { ul.appendChild(el("li", "", I("sv." + x + ".h"))); });
      ul.appendChild(add(el("li"), el("span", "", T("ads") + " "), el("small", "", "(" + T("adsp") + ")")));
      add(cards, add(el("div", "pk__card pk__card--new"), el("b", "pk__ch", T("newh")), el("p", "", T("news")), ul, add(el("p", "pk__price"), el("span", "", sum(have))), orderBtn("newcl", pick)));
    }
    add(cards, add(el("div", "pk__card"), el("b", "pk__ch", T("allh")), el("p", "", T("alls")), add(el("p", "pk__price"), el("span", "", sum(list))), orderBtn("pack", pick)));
    add(root, add(el("header", "pk__top"), el("h3", "pk__h", T("h")), el("p", "pk__s", T("s"))), tabs, add(el("div", "pk__panel"), head, grid, cards));
  }
  function boot() { if (window.FUNNEL) render(); }
  window.addEventListener("vf:lang", render);
  window.addEventListener("content", function () { setTimeout(render, 0); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
