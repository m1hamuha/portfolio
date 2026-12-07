/* game.js: the first thing on the works page (#/works). A small game, "Saturday at the salon".
   Messages from clients pour into the salon's WhatsApp; the visitor taps them to answer, but only
   one at a time, and now and then the hands are busy with a client in the chair. Unanswered
   clients leave for the salon next door. Then the visitor flips the switch "Turn on the assistant"
   and the same Saturday fills itself. The result card compares both and leads to ordering the bot.
   Everything is local and labelled as an example; numbers are the game's, not a real salon's.
   The clock only runs while the page is open, visible and the stage is on screen. */
(function () {
  "use strict";
  if (window.__vfGame) return;
  window.__vfGame = true;
  var sec = document.getElementById("v-works"), root = document.getElementById("sgame");
  if (!sec || !root) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var S = {
    en: {
      hudl: "left", t: "Answer every client in time", chip: "Example · game", sub: "Saturday at the salon. Tap the messages before clients leave.",
      salon: "Salon Lina", app: "WhatsApp", hint: "Tap a message to answer", typing: "You are typing…", busy: "A client is in the chair. Your hands are busy",
      reply: "Done, see you at {t} ✓", lost: "went next door", cash: "Today's takings", day: "Saturday bookings", gone: "Went next door",
      clock: "Saturday is running", mid: "On your own: {b} booked, {l} went next door.", sw: "Turn on the assistant", swh: "Tap or drag",
      bot: "The assistant answers in 1 second", botr: "Hi! {t} is free, you are booked ✓", tag: "assistant",
      eh: "The same Saturday", me: "On your own", ai: "With the assistant", rb: "booked", rc: "takings", rl: "left",
      cta: "I want this assistant", how: "How it works", again: "Play again", note: "Game numbers, not a real salon.",
      names: ["Anna", "Lisa", "Julia", "Sophie", "Mia", "Emma", "Lena", "Clara", "Nora", "Eva", "Zoe", "Kate"],
      svc: [["Haircut", 35], ["Colour", 80], ["Manicure", 25], ["Blow-dry", 30], ["Brows", 20]],
      msgs: [["Can I come for a haircut on Saturday?", 0], ["How much is colouring? Any free time?", 1], ["Manicure tomorrow, possible?", 2], ["Book me for a blow-dry please", 3], ["Brows tonight, can you fit me in?", 4], ["Free for a haircut at 3 pm?", 0], ["I want colour this week", 1], ["Any manicure slot after work?", 2]]
    },
    de: {
      hudl: "weg", t: "Antworte allen Kundinnen rechtzeitig", chip: "Beispiel · Spiel", sub: "Samstag im Salon. Tipp auf die Nachrichten, bevor die Kundinnen gehen.",
      salon: "Salon Lina", app: "WhatsApp", hint: "Tipp auf eine Nachricht", typing: "Du schreibst…", busy: "Eine Kundin sitzt im Stuhl. Deine Hände sind voll",
      reply: "Gern, bis {t} ✓", lost: "ging nebenan", cash: "Kasse heute", day: "Termine am Samstag", gone: "Gingen nebenan",
      clock: "Der Samstag läuft", mid: "Allein: {b} gebucht, {l} gingen nebenan.", sw: "Assistent einschalten", swh: "Tippen oder ziehen",
      bot: "Der Assistent antwortet in 1 Sekunde", botr: "Hallo! {t} ist frei, du bist eingetragen ✓", tag: "Assistent",
      eh: "Derselbe Samstag", me: "Allein", ai: "Mit Assistent", rb: "gebucht", rc: "Kasse", rl: "gegangen",
      cta: "Ich will diesen Assistenten", how: "So funktioniert es", again: "Nochmal", note: "Zahlen aus dem Spiel, kein echter Salon.",
      names: ["Anna", "Lisa", "Julia", "Sophie", "Mia", "Emma", "Lena", "Clara", "Nora", "Eva", "Lea", "Marie"],
      svc: [["Haarschnitt", 35], ["Färben", 80], ["Maniküre", 25], ["Föhnen", 30], ["Brauen", 20]],
      msgs: [["Haarschnitt am Samstag möglich?", 0], ["Was kostet Färben? Habt ihr Zeit?", 1], ["Maniküre morgen, geht das?", 2], ["Bitte einmal Föhnen buchen", 3], ["Brauen heute Abend noch?", 4], ["Haarschnitt um 15 Uhr frei?", 0], ["Ich möchte diese Woche färben", 1], ["Maniküre nach der Arbeit?", 2]]
    },
    uk: {
      hudl: "пішли", t: "Встигни відповісти всім клієнткам", chip: "Приклад · гра", sub: "Субота в салоні. Тисни на повідомлення, поки клієнтки не пішли.",
      salon: "Салон Ліна", app: "WhatsApp", hint: "Натисни на повідомлення", typing: "Пишеш відповідь…", busy: "Клієнтка в кріслі. Руки зайняті",
      reply: "Готово, чекаємо о {t} ✓", lost: "пішла до сусідів", cash: "Каса дня", day: "Запис на суботу", gone: "Пішли до сусідів",
      clock: "Субота йде", mid: "Сама відповідь: {b} записів, {l} пішли до сусідів.", sw: "Увімкнути помічника", swh: "Натисни або потягни",
      bot: "Помічник відповідає за 1 секунду", botr: "Вітаю! О {t} вільно, ви записані ✓", tag: "помічник",
      eh: "Та сама субота", me: "Без помічника", ai: "З помічником", rb: "записів", rc: "каса", rl: "пішли",
      cta: "Хочу такого помічника", how: "Як це працює", again: "Ще раз", note: "Цифри з гри, не з реального салону.",
      names: ["Аня", "Оля", "Катя", "Марія", "Олена", "Іра", "Світлана", "Даша", "Віка", "Юля", "Настя", "Поліна"],
      svc: [["Стрижка", 35], ["Фарбування", 80], ["Манікюр", 25], ["Укладка", 30], ["Брови", 20]],
      msgs: [["Можна на стрижку в суботу?", 0], ["Скільки коштує фарбування? Є вікно?", 1], ["Манікюр завтра можна?", 2], ["Запишіть на укладку, будь ласка", 3], ["Брови сьогодні ввечері встигнете?", 4], ["Вільно на стрижку о 15:00?", 0], ["Хочу фарбування цього тижня", 1], ["Є час на манікюр після роботи?", 2]]
    },
    ru: {
      hudl: "ушли", t: "Успей ответить всем клиенткам", chip: "Пример · игра", sub: "Суббота в салоне. Жми на сообщения, пока клиентки не ушли.",
      salon: "Салон Лина", app: "WhatsApp", hint: "Нажми на сообщение", typing: "Пишешь ответ…", busy: "Клиентка в кресле. Руки заняты",
      reply: "Готово, ждём вас в {t} ✓", lost: "ушла к соседям", cash: "Касса дня", day: "Запись на субботу", gone: "Ушли к соседям",
      clock: "Суббота идёт", mid: "Без помощника: {b} записей, {l} ушли к соседям.", sw: "Включить помощника", swh: "Нажми или потяни",
      bot: "Помощник отвечает за 1 секунду", botr: "Здравствуйте! В {t} свободно, вы записаны ✓", tag: "помощник",
      eh: "Та же суббота", me: "Без помощника", ai: "С помощником", rb: "записей", rc: "касса", rl: "ушли",
      cta: "Хочу такого помощника", how: "Как это устроено", again: "Ещё раз", note: "Цифры из игры, не из реального салона.",
      names: ["Аня", "Оля", "Катя", "Маша", "Лена", "Ира", "Света", "Даша", "Вика", "Юля", "Настя", "Полина"],
      svc: [["Стрижка", 35], ["Окрашивание", 80], ["Маникюр", 25], ["Укладка", 30], ["Брови", 20]],
      msgs: [["Можно на стрижку в субботу?", 0], ["Сколько стоит окрашивание? Есть окно?", 1], ["Маникюр завтра можно?", 2], ["Запишите на укладку, пожалуйста", 3], ["Брови сегодня вечером успеете?", 4], ["Свободно на стрижку в 15:00?", 0], ["Хочу окрашивание на этой неделе", 1], ["Есть время на маникюр после работы?", 2]]
    }
  };
  var HUES = ["#ffb3c7", "#ffd36b", "#9fe3ff", "#c9b6ff", "#7cf0b8", "#ffa79a"];
  var SLOTS = 16, CHAIR = ["10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"];
  var MANUAL = 16000, AUTO = 9000, PATIENCE = 4200, TYPE = 1150;
  var BUSY = [[4200, 2600], [10200, 2600]];

  function lang() { var l = (window.VF && window.VF.lang && window.VF.lang()) || document.documentElement.lang || "en"; return S[l] ? l : "en"; }
  function T(k) { return S[lang()][k]; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function add(p) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) p.appendChild(arguments[i]); return p; }
  function svg(id, cls) { var s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), u = document.createElementNS("http://www.w3.org/2000/svg", "use"); s.setAttribute("class", "ico " + (cls || "")); s.setAttribute("aria-hidden", "true"); u.setAttribute("href", "#" + id); s.appendChild(u); return s; }
  function fmt(n) { return "€" + n; }
  function botPrice() { var f = window.FUNNEL, s = f && f.sv && f.sv.bot; return s ? s.amt : "€79"; }

  /* ---------- the stage ---------- */
  var ui = {};
  function build() {
    root.innerHTML = "";
    var head = add(el("header", "sg__head"), add(el("div", "sg__ttl"), el("h3", "sg__h", T("t"))), el("p", "sg__sub", T("sub")));
    /* the phone */
    ui.hud = add(el("span", "sg__hud"), ui.hudC = el("b", "", fmt(0)), ui.hudL = el("small", "", ""));
    var top = add(el("div", "sg__top"), el("span", "sg__ava", T("salon").charAt(T("salon").lastIndexOf(" ") + 1)), add(el("span", "sg__who"), el("b", "", T("salon")), ui.app = el("small", "", T("app"))), ui.hud);
    ui.list = el("div", "sg__list");
    ui.busy = add(el("div", "sg__busy"), svg("i-scissors"), el("b", "", T("busy")), add(el("span", "sg__bar"), el("i")));
    ui.hint = add(el("div", "sg__hint"), add(el("span", "sg__finger"), el("i")), el("span", "", T("hint")));
    ui.phone = add(el("div", "sg__phone"), top, ui.list, ui.busy, ui.hint);
    /* the board: takings, the Saturday, who left */
    ui.cash = el("b", "sg__cash", fmt(0));
    ui.slots = el("div", "sg__slots");
    ui.slotEls = [];
    for (var c = 0; c < 2; c++) for (var h = 0; h < CHAIR.length; h++) {
      var s = add(el("span", "sg__slot"), el("i", "", CHAIR[h]), el("em"));
      ui.slots.appendChild(s); ui.slotEls.push(s);
    }
    ui.gone = el("div", "sg__gone");
    ui.goneN = el("b", "", "0");
    var board = add(el("div", "sg__board"),
      add(el("div", "sg__card sg__card--cash"), el("small", "", T("cash")), ui.cash, ui.fly = el("span", "sg__fly")),
      add(el("div", "sg__card sg__card--day"), el("small", "", T("day")), ui.slots),
      add(el("div", "sg__card sg__card--gone"), add(el("small", ""), document.createTextNode(T("gone") + " · "), ui.goneN), ui.gone));
    /* the controls under it all */
    ui.clock = add(el("div", "sg__clock"), el("span", "", T("clock")), add(el("span", "sg__bar"), ui.clockBar = el("i")));
    ui.mid = el("p", "sg__mid");
    ui.knob = add(el("span", "sg__knob"), svg("i-bot"));
    ui.sw = add(el("button", "sg__sw"), ui.knob, add(el("span", "sg__swt"), el("b", "", T("sw")), el("small", "", T("swh"))));
    ui.sw.type = "button"; ui.sw.setAttribute("role", "switch"); ui.sw.setAttribute("aria-checked", "false");
    ui.botOn = add(el("div", "sg__on"), svg("i-bot"), el("span", "", T("bot")));
    ui.ctl = add(el("div", "sg__ctl"), ui.clock, add(el("div", "sg__swrap"), ui.mid, ui.sw), ui.botOn);
    /* result */
    ui.end = el("div", "sg__end");
    ui.stage = add(el("div", "sg__stage"), ui.phone, board, ui.ctl, ui.end);
    add(root, head, ui.stage);
    ui.list.addEventListener("click", onTap);
    wireSwitch();
  }

  /* ---------- state ---------- */
  var st, msgs = [], seq = 0, now = 0, last = 0, raf = 0, visible = false, inView = false;
  function reset(mode, keep) {
    st = { mode: mode || "attract", t0: now, next: now + 600, typing: null, busyUntil: 0, me: { b: 0, c: 0, l: 0 }, ai: { b: 0, c: 0, l: 0 }, filled: 0, cash: 0, lost: 0, pick: 0 };
    if (keep) { msgs.forEach(function (o) { o.born = now; }); }
    else { msgs = []; if (ui.list) ui.list.innerHTML = ""; }
    if (ui.list) { ui.gone.innerHTML = ""; ui.slotEls.forEach(function (s) { s.className = "sg__slot"; s.lastChild.textContent = ""; }); ui.cash.textContent = fmt(0); ui.goneN.textContent = "0"; ui.hudC.textContent = fmt(0); ui.hudL.textContent = ""; }
  }
  function setMode(m) {
    st.mode = m; st.t0 = now; root.setAttribute("data-mode", m);
    if (m === "switch") { ui.sw.setAttribute("aria-checked", "false"); ui.sw.style.removeProperty("--k"); knobRoom(); }
  }
  function knobRoom() { if (ui.sw) ui.sw.style.setProperty("--kw", Math.max(0, ui.sw.clientWidth - ui.knob.offsetWidth - 12) + "px"); }

  function spawn() {
    var L = S[lang()], m = L.msgs[seq % L.msgs.length], name = L.names[(seq * 5) % L.names.length];
    var b = el("button", "sg__m"); b.type = "button";
    var ring = document.createElementNS("http://www.w3.org/2000/svg", "svg"); ring.setAttribute("viewBox", "0 0 36 36"); ring.setAttribute("class", "sg__ring"); ring.setAttribute("aria-hidden", "true");
    ring.innerHTML = '<circle cx="18" cy="18" r="15" pathLength="100"></circle><circle class="sg__left" cx="18" cy="18" r="15" pathLength="100"></circle>';
    var ava = el("span", "sg__mava", name.charAt(0)); ava.style.background = HUES[seq % HUES.length];
    var txt = add(el("span", "sg__mt"), el("small", "", name), el("span", "sg__q", m[0]));
    add(b, ava, txt, ring);
    var o = { id: seq++, el: b, born: now, svc: m[1], name: name, state: "wait", ring: ring.lastChild, txt: txt };
    b._m = o;
    ui.list.appendChild(b);
    requestAnimationFrame(function () { b.classList.add("in"); });
    msgs.push(o);
    trim();
    return o;
  }
  function trim() {
    /* never more than 5 on screen; the one being typed stays */
    var live = msgs.filter(function (m) { return m.el.parentNode && !m.el.classList.contains("out") && m.state !== "typing"; });
    var n = msgs.filter(function (m) { return m.el.parentNode && !m.el.classList.contains("out"); }).length;
    while (n-- > 5 && live.length) { var x = live.shift(); if (x.state === "wait") lose(x); drop(x); }
  }
  function drop(o) { o.el.classList.add("out"); setTimeout(function () { if (o.el.parentNode) o.el.parentNode.removeChild(o.el); }, reduce ? 0 : 450); }

  function freeSlot() {
    if (st.filled >= SLOTS) return -1;
    /* fill in a scattered but fixed order, so the day looks like real bookings */
    var order = [2, 9, 5, 12, 0, 14, 7, 3, 10, 6, 15, 1, 8, 13, 4, 11];
    for (var i = 0; i < order.length; i++) if (!ui.slotEls[order[i]].classList.contains("on")) return order[i];
    return -1;
  }
  function book(o, who) {
    var k = freeSlot(), L = S[lang()], svc = L.svc[o.svc];
    o.state = "done";
    if (k < 0 || st.mode === "end") { o.el.classList.add("ok", "by-ai"); o.txt.firstChild.textContent = o.name + " · " + L.tag; o.txt.querySelector(".sg__q").classList.add("dim"); o.txt.appendChild(el("span", "sg__r", L.botr.replace("{t}", CHAIR[(o.id * 3) % CHAIR.length]))); setTimeout(function () { drop(o); }, 1400); return; }
    var t = CHAIR[k % CHAIR.length];
    var slot = ui.slotEls[k]; slot.classList.add("on", who === "ai" ? "ai" : "me"); slot.lastChild.textContent = o.name;
    st.filled++;
    st[who].b++; st[who].c += svc[1]; st.cash += svc[1];
    ui.cash.textContent = fmt(st.cash); ui.hudC.textContent = fmt(st.cash);
    ui.fly.textContent = "+" + fmt(svc[1]); ui.fly.classList.remove("go"); void ui.fly.offsetWidth; ui.fly.classList.add("go");
    o.el.classList.add("ok", who === "ai" ? "by-ai" : "by-me");
    var q = o.txt.querySelector(".sg__q"); var r = el("span", "sg__r", (who === "ai" ? L.botr : L.reply).replace("{t}", t));
    o.txt.appendChild(r);
    if (who === "ai") o.txt.firstChild.textContent = o.name + " · " + L.tag;
    q.classList.add("dim");
    setTimeout(function () { drop(o); }, who === "ai" ? 1400 : 1600);
  }
  function lose(o) {
    o.state = "lost";
    o.el.classList.add("lost");
    o.txt.querySelector(".sg__q").textContent = S[lang()].lost;
    var svc = S[lang()].svc[o.svc][1];
    if (st.mode === "manual") {
      st.me.l++; st.lost++;
      ui.goneN.textContent = String(st.lost); ui.hudL.textContent = "−" + st.lost + " " + T("hudl");
      if (ui.gone.children.length < 10) { var a = el("span", "sg__g", o.name.charAt(0)); a.title = o.name + " · −" + fmt(svc); ui.gone.appendChild(a); }
    }
    setTimeout(function () { drop(o); }, 900);
  }

  /* the visitor answers: one message at a time, never while the hands are busy */
  function onTap(e) {
    var b = e.target.closest(".sg__m"); if (!b || !b._m) return;
    var o = b._m;
    if (o.state !== "wait") return;
    if (st.mode === "attract") { start(); }
    if (st.mode !== "manual") return;
    if (now < st.busyUntil || st.typing) { b.classList.remove("no"); void b.offsetWidth; b.classList.add("no"); return; }
    o.state = "typing"; st.typing = o; b.classList.add("typing");
    o.txt.appendChild(el("span", "sg__r sg__r--typing", T("typing")));
    o.doneAt = now + TYPE;
  }
  /* the first tap starts the Saturday: the messages on screen stay and their clocks start over */
  function start() { reset("manual", true); setMode("manual"); st.next = now + 900; }

  /* ---------- the switch: tap, Enter or drag the knob to the right ---------- */
  function wireSwitch() {
    var drag = null;
    ui.sw.addEventListener("click", function () { if (drag && drag.moved) return; flip(); });
    ui.knob.addEventListener("pointerdown", function (e) {
      if (st.mode !== "switch") return;
      knobRoom(); drag = { x: e.clientX, w: ui.sw.clientWidth - ui.knob.offsetWidth - 12, moved: false };
      ui.knob.setPointerCapture(e.pointerId); ui.sw.classList.add("drag");
    });
    ui.knob.addEventListener("pointermove", function (e) {
      if (!drag) return; var dx = Math.max(0, Math.min(drag.w, e.clientX - drag.x));
      if (dx > 4) drag.moved = true;
      ui.sw.style.setProperty("--k", (dx / drag.w).toFixed(3));
    });
    function up(e) {
      if (!drag) return; var dx = e.clientX - drag.x, moved = drag.moved;
      ui.sw.classList.remove("drag");
      if (moved && dx > drag.w * 0.5) flip(); else ui.sw.style.removeProperty("--k");
      setTimeout(function () { drag = null; }, 0);
      if (!moved) { drag = null; }
    }
    ui.knob.addEventListener("pointerup", up); ui.knob.addEventListener("pointercancel", up);
  }
  function flip() {
    if (st.mode !== "switch") return;
    ui.sw.setAttribute("aria-checked", "true"); ui.sw.style.setProperty("--k", "1");
    setTimeout(function () { setMode("auto"); st.next = now + 150; }, reduce ? 0 : 380);
  }

  /* ---------- the result ---------- */
  function showEnd() {
    var L = S[lang()];
    ui.end.innerHTML = "";
    function col(cls, h, s) {
      return add(el("div", "sg__col " + cls), el("small", "", h),
        add(el("p", "sg__big"), el("b", "", String(s.b)), el("span", "", " " + L.rb)),
        add(el("p", ""), el("b", "", fmt(s.c)), el("span", "", " " + L.rc)),
        add(el("p", ""), el("b", "", String(s.l)), el("span", "", " " + L.rl)));
    }
    var ai = { b: st.me.b + st.ai.b, c: st.me.c + st.ai.c, l: 0 };
    var cta = add(el("a", "btn btn--ink sg__cta"), el("span", "", L.cta), el("small", "", (window.VF && window.VF.t ? window.VF.t("pr.from") : "from") + " " + botPrice()), svg("i-arrow"));
    cta.href = "#contact";
    cta.addEventListener("click", function () { if (window.VF && window.VF.order) window.VF.order("bot", "salon"); });
    var how = add(el("a", "sg__how"), el("span", "", L.how), svg("i-arrow")); how.href = "#/for/salon/bot";
    var again = add(el("button", "sg__again"), svg("f-refresh"), el("span", "", L.again)); again.type = "button";
    again.addEventListener("click", function () { reset("attract"); setMode("attract"); seed(); });
    add(ui.end, el("h4", "sg__eh", L.eh), add(el("div", "sg__cmp"), col("sg__col--me", L.me, st.me), col("sg__col--ai", L.ai, ai)),
      add(el("div", "sg__go"), cta, how, again), el("p", "sg__note", L.note));
    setMode("end");
  }

  /* ---------- the clock ---------- */
  function tick(ts) {
    raf = 0;
    if (!running()) { last = 0; return; }
    var dt = last ? Math.min(ts - last, 100) : 16; last = ts; now += dt;
    var m = st.mode, el0 = now - st.t0;
    /* spawning */
    /* the phone never goes quiet: while the switch waits clients keep writing and leaving,
       after the game the assistant keeps answering */
    if (m !== "ending" && now >= st.next) {
      spawn();
      if (m === "attract") st.next = now + 2600;
      else if (m === "manual") st.next = now + Math.max(620, 1250 - el0 * 0.045);
      else if (m === "auto") st.next = now + 430;
      else st.next = now + 2200;
    }
    /* hands busy with the client in the chair */
    if (m === "manual") {
      BUSY.forEach(function (b) { if (el0 >= b[0] && el0 < b[0] + 30 && st.busyUntil < now) { st.busyUntil = now + b[1]; if (st.typing) { /* typing finishes later */ st.typing.doneAt += b[1]; } } });
      var busy = now < st.busyUntil; root.classList.toggle("is-busy", busy);
      if (busy) ui.busy.lastChild.firstChild.style.transform = "scaleX(" + ((st.busyUntil - now) / 2600).toFixed(3) + ")";
      ui.clockBar.style.transform = "scaleX(" + Math.min(el0 / MANUAL, 1).toFixed(4) + ")";
    } else root.classList.remove("is-busy");
    /* each message: typing done, ring running out */
    msgs.forEach(function (o) {
      if (o.state === "typing" && now >= o.doneAt) {
        var t = o.txt.querySelector(".sg__r--typing"); if (t) t.remove();
        o.el.classList.remove("typing"); st.typing = null; book(o, "me");
      }
      if (o.state !== "wait") return;
      if ((m === "auto" || m === "end") && now - o.born > 520) { book(o, "ai"); return; }
      var left = 1 - (now - o.born) / (m === "attract" ? 3400 : PATIENCE);
      o.ring.style.strokeDashoffset = String((1 - Math.max(left, 0)) * 100);
      if (left <= 0) lose(o);
    });
    msgs = msgs.filter(function (o) { return o.el.parentNode || o.state === "typing"; });
    /* phase changes */
    if (m === "manual" && el0 >= MANUAL && !st.typing) {
      msgs.forEach(function (o) { if (o.state === "wait") lose(o); });
      ui.mid.textContent = T("mid").replace("{b}", st.me.b).replace("{l}", st.me.l);
      setMode("switch");
    }
    if (m === "auto" && (el0 >= AUTO || st.filled >= SLOTS)) {
      msgs.forEach(function (o) { if (o.state === "wait") book(o, "ai"); });
      setTimeout(showEnd, reduce ? 0 : 900); st.mode = "ending";
    }
    queue();
  }
  function running() { return visible && inView && !document.hidden; }
  function queue() { if (!raf && running()) raf = requestAnimationFrame(tick); }
  window.addEventListener("resize", knobRoom);

  /* start when the page opens and the stage is on screen, pause otherwise */
  function check() { visible = !sec.hidden; queue(); }
  new MutationObserver(check).observe(sec, { attributes: true, attributeFilter: ["hidden"] });
  document.addEventListener("visibilitychange", function () { last = 0; queue(); });
  window.addEventListener("pageshow", function () { last = 0; check(); });
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { inView = es[0].isIntersecting; last = 0; queue(); }, { threshold: 0.15 }).observe(root);
  else inView = true;
  window.addEventListener("vf:lang", function () { build(); reset("attract"); setMode("attract"); seed(); });

  function seed() { for (var i = 0; i < 2; i++) { var o = spawn(); o.born = now - 1200 * i; o.el.classList.add("in"); } st.next = now + 1800; }
  build(); reset("attract"); setMode("attract"); seed(); check();
})();
