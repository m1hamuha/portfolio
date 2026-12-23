{
const L = (s) => { const a = lang !== "ru" && TR[s]; return a ? a[LANGS.indexOf(lang) - 1] : s; };
// short prepositions stay with the next word, as they must in Russian and Ukrainian
const nb = (s) => s.replace(/(^|\s)(на|не|но|и|в|с|у|о|а|і|й|з|до|та|але)\s/giu, "$1$2\u00a0");
const euro = (n) => ({ ru: `от ${n}\u00a0€`, en: `from €${n}`, de: `ab ${n}\u00a0€`, uk: `від ${n}\u00a0€` })[lang];
// ---- content: one week of one salon, each step follows from the one before ----
const CH = [
  { cell: [2, 1], flood: "#d8ff00", on: "#0a0a09", ta: "Вторник, 21:40", tb: "Вторник, 21:41", a: "Анна пишет. Ответа нет", b: "Анна уже записана", name: "Чат-бот", price: 79, link: "salon/bot" },
  { cell: [4, 0], flood: "#4a10e0", on: "#f6f6f1", ta: "Четверг, 14:00", tb: "Четверг, 14:00", a: "Анна забыла прийти", b: "Анна пришла вовремя", name: "Напоминания", price: 19, link: "salon/mail" },
  { cell: [1, 0], flood: "#ffb9c6", on: "#0a0a09", ta: "Пятница", tb: "Пятница", a: "Анна довольна, но молчит", b: "Анна оставила отзыв", name: "Отзывы", price: 15, link: "salon/reviews" },
  { cell: [3, 2], flood: "#ff4d5e", on: "#0a0a09", ta: "Суббота, 10:00", tb: "Суббота, 10:00", a: "Ольга вас не находит", b: "Ольга нашла и звонит", name: "Google Карты", price: 29, link: "salon/site" },
  { cell: [0, 2], flood: "#f6f6f1", on: "#0a0a09", ta: "Конец месяца", tb: "Конец месяца", a: "Сколько вышло, неясно", b: "Весь месяц на одном экране", name: "Отчёт", price: 19, link: "cafe/reports" },
];
const PRICES = [
  ["bot", "#d8ff00", "salon"], ["mail", "#4a10e0", "salon", "#f6f6f1"], ["reviews", "#ffb9c6", "salon"], ["site", "#ff4d5e", "salon"], ["social", "#ffb9c6", "salon"],
  ["reports", "#d8ff00", "cafe"], ["leads", "#4a10e0", "other", "#f6f6f1"], ["docs", "#ffb9c6", "office"], ["content", "#ff4d5e", "salon"], ["assistant", "#d8ff00", "office"],
];
const $ = (s, r = document) => r.querySelector(s);
$("#chapters").innerHTML = CH.map((c) => `<section class="ch" style="--on:${c.on};--flood:${c.flood}"><div class="pin">
<div class="say before"><time data-t="${c.ta}"></time><h2 data-t="${c.a}"></h2></div>
<div class="say after"><time data-t="${c.tb}"></time><h2 data-t="${c.b}"></h2><div class="buy"><b><small data-t="${c.name}"></small> <span data-e="${c.price}"></span></b><a class="btn k" data-l="for/${c.link}" data-t="Посмотреть"></a></div></div></div></section>`).join("");
const SV = { bot: ["Чат-бот для записи", 79], mail: ["Напоминания", 19], reviews: ["Ответы на отзывы", 15], site: ["Google Карты или сайт", 29], social: ["Посты для соцсетей", 10, "в месяц"], reports: ["Отчёт за месяц", 19], leads: ["Все заявки в одном списке", 29], docs: ["Письма и документы", 19], content: ["Фото, видео и тексты", 1, "за фото"], assistant: ["Помощник для команды", 49], hiring: ["Поиск сотрудников", 15] };
$("#list").innerHTML = PRICES.map(([id, c, n, t]) => `<li><a style="--c:${c}${t ? ";--t:" + t : ""}" data-l="for/${n}/${id}"><span data-t="${SV[id][0]}"></span><b><i data-e="${SV[id][1]}"></i>${SV[id][2] ? ` <small data-t="${SV[id][2]}"></small>` : ""}</b></a></li>`).join("");

// ---- pictures on the wall ----
const SRC = Object.fromEntries(["candleA", "candleB", "cream", "french", "lips", "plant", "red"].map((k) => [k, `./home/${k}.webp`]));
const img = (k) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = SRC[k]; });
const F = 'Golos,"Segoe UI",sans-serif';
function sheet(draw) {
  const c = document.createElement("canvas"); c.width = 880; c.height = 1100;
  const g = c.getContext("2d"); g.textBaseline = "alphabetic"; draw(g); return c;
}
const txt = (g, s, x, y, size, col, w = 500, align = "left", max = 0) => { s = L(s); g.textAlign = align; g.fillStyle = col;
  const set = () => { g.font = `${w} ${size}px ${F}`; g.letterSpacing = `${-size * 0.025}px`; }; set(); const room = max || (align === "left" ? 836 - x : 836), wide = g.measureText(s).width; if (wide > room) { size *= room / wide; set(); } g.fillText(s, x, y); };
const box = (g, x, y, w, h, r, col) => { g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
function bubble(g, lines, y, mine, time, bg, fg) {
  g.font = `500 40px ${F}`; g.letterSpacing = "-1px";
  lines = lines.map(L); const w = Math.max(...lines.map((l) => g.measureText(l).width)) + 64, h = lines.length * 52 + 78, x = mine ? 824 - w : 56;
  box(g, x, y, w, h, 34, bg);
  lines.forEach((l, i) => txt(g, l, x + 32, y + 60 + i * 52, 40, fg));
  g.globalAlpha = 0.6; txt(g, time, x + w - 30, y + h - 20, 24, fg, 500, "right"); g.globalAlpha = 1;
  return y + h + 22;
}
const head2 = (g, bg, t, sub, c1, c2) => { g.fillStyle = bg; g.fillRect(0, 0, 880, 150); txt(g, t, 56, 78, 44, c1, 650); txt(g, sub, 56, 118, 28, c2); };
const fill = (g, c) => { g.fillStyle = c; g.fillRect(0, 0, 880, 1100); };
const pic = (g, im, x, y, w, h, rr = 0) => { const k = Math.max(w / im.width, h / im.height), sw = w / k, sh = h / k; g.save(); g.beginPath(); g.roundRect(x, y, w, h, rr); g.clip(); g.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, x, y, w, h); g.restore(); };
const star = (g, x, y, r1, col) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r1 * 0.45 : r1; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); };
const OLD = ["#dddcd6", "#3a3a37"];
const chatA = () => sheet((g) => { fill(g, "#c9c8c2"); head2(g, "#b9b8b1", "Салон Лина", "была в сети в 19:05", "#3a3a37", "#6b6a64"); let y = 215;
  y = bubble(g, ["Здравствуйте! Можно", "на маникюр в четверг?"], y, 0, "21:40", ...OLD);
  y = bubble(g, ["Вы работаете?"], y, 0, "22:15", ...OLD);
  bubble(g, ["Уже не нужно, нашла", "другой салон"], y + 60, 0, "23:02", ...OLD); });
const chatB = () => sheet((g) => { fill(g, "#f6f6f1"); head2(g, "#0a0a09", "Салон Лина", "отвечает сразу", "#f6f6f1", "#d8ff00"); let y = 182;
  y = bubble(g, ["Здравствуйте! Можно", "на маникюр в четверг?"], y, 0, "21:40", "#e2e2da", "#0a0a09");
  y = bubble(g, ["Да. Свободно в 11:00", "и в 14:00"], y, 1, "21:40", "#0a0a09", "#f6f6f1");
  y = bubble(g, ["Давайте в 14:00"], y, 0, "21:41", "#e2e2da", "#0a0a09");
  box(g, 56, 850, 768, 196, 40, "#d8ff00"); txt(g, "Анна, четверг, 14:00", 96, 932, 50, "#0a0a09", 650); txt(g, "Маникюр, 25 €. Записана.", 96, 996, 38, "#0a0a09"); });
const DAY = [["11:00", "Мария"], ["12:30", "Ирина"], ["14:00", "Анна"], ["15:30", "Юлия"]];
const dayA = () => sheet((g) => { fill(g, "#cfcec8"); txt(g, "Четверг", 56, 130, 76, "#3a3a37", 600);
  DAY.forEach(([t, n], i) => { const y = 200 + i * 212, no = i === 2; txt(g, t, 56, y + 104, 38, "#5c5b55");
    if (no) { g.strokeStyle = "#8a8982"; g.lineWidth = 4; g.setLineDash([16, 12]); g.beginPath(); g.roundRect(210, y, 614, 186, 30); g.stroke(); g.setLineDash([]); txt(g, "Анна не пришла", 250, y + 86, 48, "#3a3a37", 600); txt(g, "Пустой час, минус 25 €", 250, y + 138, 34, "#5c5b55"); }
    else { box(g, 210, y, 614, 186, 30, "#b7b6af"); txt(g, n, 250, y + 108, 48, "#55544f", 550); } }); });
const dayB = () => sheet((g) => { fill(g, "#f6f6f1"); txt(g, "Среда, напоминание", 56, 84, 34, "#5c5b55", 550); let y = 116;
  y = bubble(g, ["Анна, завтра в 14:00", "маникюр. Ждём вас?"], y, 1, "12:00", "#0a0a09", "#f6f6f1");
  y = bubble(g, ["Да, буду!"], y, 0, "12:04", "#e2e2da", "#0a0a09");
  txt(g, "Четверг", 56, 560, 60, "#0a0a09", 600);
  DAY.slice(1).forEach(([t, n], i) => { const h = i === 1 ? 190 : 110, y = [600, 726, 932][i]; txt(g, t, 56, y + h / 2 + 13, 36, "#5c5b55"); box(g, 210, y, 614, h, 28, i === 1 ? "#4a10e0" : "#e2e2da");
    if (i === 1) { txt(g, "Анна пришла", 250, y + 88, 54, "#f6f6f1", 650); txt(g, "Маникюр, 25 €", 250, y + 142, 36, "#f6f6f1"); } else txt(g, n, 250, y + 70, 44, "#0a0a09", 550); }); });
const revA = () => sheet((g) => { fill(g, "#cfcec8"); txt(g, "Салон Лина", 56, 130, 76, "#3a3a37", 600); txt(g, "3,9", 56, 330, 170, "#55544f", 600);
  for (let i = 0; i < 5; i++) star(g, 380 + i * 88, 270, 36, i < 4 ? "#85847d" : "#b7b6af"); txt(g, "6 отзывов", 344, 356, 34, "#5c5b55");
  box(g, 56, 440, 768, 270, 34, "#dddcd6"); txt(g, "Мария", 96, 510, 40, "#3a3a37", 600); star(g, 116, 560, 18, "#85847d"); txt(g, "Ждала 30 минут, никто", 96, 624, 38, "#3a3a37"); txt(g, "не извинился.", 96, 670, 38, "#3a3a37");
  txt(g, "Без ответа 8 месяцев", 56, 790, 38, "#5c5b55"); txt(g, "Новых отзывов нет", 56, 846, 38, "#5c5b55"); });
const revB = (P) => sheet((g) => { fill(g, "#fff"); txt(g, "Анна", 56, 108, 64, "#0a0a09", 650); for (let i = 0; i < 5; i++) star(g, 92 + i * 88, 180, 40, "#f5a800");
  ["Записалась вечером за минуту.", "Ногти супер, приду ещё!"].forEach((l, i) => txt(g, l, 56, 296 + i * 58, 46, "#0a0a09"));
  pic(g, P.red, 56, 398, 768, 430, 34); box(g, 56, 860, 768, 186, 34, "#ffb9c6"); txt(g, "Салон Лина", 96, 934, 38, "#0a0a09", 650); txt(g, "Анна, спасибо! Ждём вас снова.", 96, 996, 42, "#0a0a09"); });
function map(g, land, road, water) { fill(g, land); g.fillStyle = water; g.beginPath(); g.moveTo(560, 0); g.bezierCurveTo(500, 200, 720, 330, 880, 380); g.lineTo(880, 0); g.fill(); g.strokeStyle = road; g.lineCap = "round";
  [[0, 210, 880, 520, 34], [180, 0, 320, 700, 26], [0, 520, 880, 250, 20], [560, 120, 640, 700, 22], [0, 380, 420, 640, 16]].forEach(([a, b, c, d, w]) => { g.lineWidth = w; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }); }
const pin = (g, x, y, z, col, dot) => { g.fillStyle = col; g.beginPath(); g.arc(x, y - z * 1.5, z, Math.PI * 0.85, Math.PI * 0.15); g.lineTo(x, y); g.closePath(); g.fill(); g.fillStyle = dot; g.beginPath(); g.arc(x, y - z * 1.5, z * 0.38, 0, 7); g.fill(); };
const find = (g, bg, fg) => { box(g, 56, 56, 768, 104, 52, bg); txt(g, "маникюр рядом", 104, 122, 42, fg); };
const mapA = () => sheet((g) => { map(g, "#c4c3bc", "#d9d8d2", "#adaca5"); pin(g, 250, 400, 40, "#6b6a64", "#c4c3bc"); pin(g, 620, 520, 40, "#6b6a64", "#c4c3bc"); find(g, "#dddcd6", "#3a3a37");
  box(g, 0, 640, 880, 500, 44, "#dddcd6"); txt(g, "Салон Лина", 56, 742, 62, "#3a3a37", 600); ["Часы работы не указаны", "Цен нет", "Фото нет", "Телефона нет"].forEach((l, i) => txt(g, l, 56, 826 + i * 64, 42, "#5c5b55")); });
const mapB = (P) => sheet((g) => { map(g, "#dff0d2", "#fff", "#a9dcf5"); pin(g, 640, 520, 34, "#a6a6a0", "#fff"); pin(g, 290, 470, 74, "#ff4d5e", "#fff"); find(g, "#fff", "#0a0a09");
  box(g, 0, 560, 880, 580, 44, "#fff"); txt(g, "Салон Лина", 56, 660, 62, "#0a0a09", 650, "left", 420); txt(g, "Открыто до 19:00", 56, 728, 40, "#0a7d3c", 600, "left", 420); txt(g, "Маникюр 25 €", 56, 790, 40, "#0a0a09", 500, "left", 420);
  for (let i = 0; i < 5; i++) star(g, 78 + i * 52, 846, 22, "#f5a800"); pic(g, P.french, 500, 600, 324, 290, 28); box(g, 56, 926, 768, 118, 59, "#ff4d5e"); txt(g, "Позвонить", 440, 1000, 46, "#0a0a09", 650, "center"); });
const monA = () => sheet((g) => { fill(g, "#cbc9be"); g.strokeStyle = "#aeb0ae"; g.lineWidth = 2; for (let y = 90; y < 1100; y += 62) { g.beginPath(); g.moveTo(0, y); g.lineTo(880, y); g.stroke(); } g.strokeStyle = "#b99a94"; g.beginPath(); g.moveTo(110, 0); g.lineTo(110, 1100); g.stroke();
  const ROWS = ["Анна 25", "Мария 30 или 35 ?", "Ира 25 (должна)", "лак, пилки  -41", "вт  25+25+30+", "чт пусто", "Юля 40 карта", "аренда !!", "Оля 25", "сб  25 25 40 30", "итого ???", "спросить Лину", "Света 30", "??? 35"]; const X = [1, 4, 8];
  ROWS.forEach((l, i) => { l = L(l); g.save(); g.translate(140 + (i * 53) % 90, 78 + i * 62 + 62); g.rotate(((i * 7) % 5 - 2) * 0.012); g.font = `italic 500 ${44 + (i * 5) % 9}px "Segoe Print","Bradley Hand",cursive,Golos`; g.letterSpacing = "0px"; g.textAlign = "left"; g.fillStyle = "#4b4d5c"; g.fillText(l, 0, 0); if (X.includes(i)) g.fillRect(-10, -18, g.measureText(l).width + 20, 5); g.restore(); }); });
const monB = () => sheet((g) => { fill(g, "#0a0a09"); txt(g, "Декабрь", 56, 110, 44, "#f6f6f1", 550); txt(g, "5 300 €", 48, 290, 186, "#f6f6f1", 600); txt(g, "212 записей", 56, 370, 44, "#f6f6f1", 550);
  [["Пн", 0.34], ["Вт", 0.5], ["Ср", 0.44], ["Чт", 0.62], ["Пт", 0.8], ["Сб", 1]].forEach(([d, k], i) => { const h = 480 * k, x = 56 + i * 130; box(g, x, 960 - h, 118, h, 22, i === 5 ? "#d8ff00" : "#34342f"); txt(g, d, x + 59, 1026, 38, "#f6f6f1", 550, "center"); }); });
const post = (im, a, b, bg, fg) => sheet((g) => { fill(g, bg); pic(g, im, 0, 0, 880, 700); txt(g, a, 56, 850, 76, fg, 650); txt(g, b, 56, 936, 46, fg); });
const gridA = () => sheet((g) => { fill(g, "#cfcec8"); txt(g, "salon.lina", 56, 110, 50, "#3a3a37", 600); for (let i = 0; i < 6; i++) box(g, 56 + (i % 2) * 392, 170 + Math.floor(i / 2) * 270, 376, 254, 20, "#b7b6af"); txt(g, "Последний пост 14 марта", 56, 1046, 42, "#5c5b55"); });
const gridB = (P) => sheet((g) => { fill(g, "#fff"); txt(g, "salon.lina", 56, 110, 50, "#0a0a09", 650); [P.french, P.cream, P.lips, P.red, P.candleB, P.plant].forEach((m, i) => pic(g, m, 56 + (i % 2) * 392, 170 + Math.floor(i / 2) * 270, 376, 254, 20)); txt(g, "Новый пост вчера", 56, 1046, 42, "#0a0a09", 600); });
const week = (on) => sheet((g) => { fill(g, on ? "#4a10e0" : "#cfcec8"); const f = on ? "#f6f6f1" : "#3a3a37"; txt(g, "Неделя", 56, 130, 76, f, 600);
  ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб"].forEach((d, c) => { const x = 56 + c * 130; txt(g, d, x + 59, 224, 36, f, 550, "center"); for (let i = 0; i < 6; i++) { const full = on ? (c * 5 + i * 3) % 11 !== 4 : (c * 5 + i * 3) % 4 === 0; box(g, x, 256 + i * 132, 118, 118, 20, on ? (full ? (c === 5 ? "#d8ff00" : "#8f66ff") : "#5d2be6") : full ? "#9b9a93" : "#c0bfb8"); } }); });

// before and after of each service, the same pictures as on the wall; drawn when first asked for
const rows = (title, list, last, bg, fg, hot, hotText) => sheet((g) => { fill(g, bg); txt(g, title, 56, 130, 70, fg, 600); list.forEach(([a, b], i) => { const y = 190 + i * 168, on = hot && i === 0; box(g, 56, y, 768, 146, 28, on ? hot : fg === "#f6f6f1" ? "#ffffff1f" : "#00000012"); txt(g, a, 92, y + 64, 44, on ? hotText : fg, 600); txt(g, b, 92, y + 112, 32, on ? hotText : fg); }); if (last) txt(g, last, 56, 1046, 40, fg, 550); });
const team = (on) => sheet((g) => { fill(g, on ? "#f6f6f1" : "#c9c8c2"); head2(g, on ? "#0a0a09" : "#b9b8b1", on ? "Помощник" : "Вы", on ? "отвечает сразу" : "7 непрочитанных", on ? "#f6f6f1" : "#3a3a37", on ? "#d8ff00" : "#6b6a64"); let y = 200;
  if (on) { y = bubble(g, ["Сколько будет", "срочный заказ?"], y, 0, "10:02", "#e2e2da", "#0a0a09"); y = bubble(g, ["120 €. Готово", "за два дня."], y, 1, "10:02", "#0a0a09", "#f6f6f1"); bubble(g, ["Спасибо!"], y, 0, "10:03", "#e2e2da", "#0a0a09"); }
  else { y = bubble(g, ["Сколько будет", "срочный заказ?"], y, 0, "10:02", ...OLD); y = bubble(g, ["А где бланк?"], y, 0, "10:15", ...OLD); bubble(g, ["Клиент ждёт..."], y, 0, "10:40", ...OLD); } });
const G0 = ["#cfcec8", "#3a3a37"], G1 = ["#f6f6f1", "#0a0a09"];
const PAIR = {
  chat: [chatA, chatB], day: [dayA, dayB], rev: [revA, (P) => revB(P)], map: [mapA, (P) => mapB(P)], grid: [gridA, (P) => gridB(P)], mon: [monA, monB], team: [() => team(0), () => team(1)],
  leads: [() => rows("Где заявка?", [["Instagram", "14 непрочитанных"], ["Почта", "Письмо в спаме"], ["Telegram", "Ответить потом"], ["Сайт", "Никто не смотрел"]], "Чью забыли?", ...G0), () => rows("Заявки", [["Ольга", "Instagram, сейчас"], ["Павел", "Почта, 12 минут"], ["Нина", "Telegram, час назад"], ["Марк", "Сайт, утром"]], "Ни одна не потеряна", ...G1, "#4a10e0", "#f6f6f1")],
  docs: [() => rows("Счёт 37 копия", [["Имя клиента", "От прошлого заказа"], ["Сумма", "Посчитать вручную"], ["Дата", "Прошлый месяц"]], "40 минут на один счёт", ...G0), () => rows("Счёт № 38", [["Павел Орлов", "Клиент"], ["480 €", "Сумма посчитана"], ["PDF", "Готов к отправке"]], "Две минуты", ...G1, "#ffb9c6", "#0a0a09")],
  night: [() => rows("Утро, 8:00", [["47 писем", "Никто не разбирал"], ["Отчёт", "Ещё не начат"], ["Счета", "Кто заплатил, неясно"], ["Заказы", "Проверить вручную"]], "Рутина ждёт команду", ...G0), () => rows("Ночная смена", [["47 писем", "Разобраны по темам"], ["Отчёт за неделю", "Готов"], ["3 счёта", "Не оплачены, список готов"], ["2 ошибки", "Найдены в заказах"]], "Пример одной ночи", "#0a0a09", "#f6f6f1", "#d8ff00", "#0a0a09")],
  hire: [() => rows("Отклики", [["Привет, ещё актуально?", "Без имени"], ["Сколько платите?", "Без телефона"], ["+", "И всё"]], "Кто из них подходит?", ...G0), () => rows("Кандидаты", [["Марта", "Опыт 3 года, с понедельника"], ["Илья", "Опыт 1 год, вечера"], ["Софи", "Без опыта, выходные"]], "Все ответы в таблице", ...G1, "#d8ff00", "#0a0a09")],
  photo: [(P) => P.candleA, (P) => P.candleB],
};
let photos; const loadPhotos = () => photos ||= Promise.all(Object.keys(SRC).map(async (k) => [k, await img(k)])).then(Object.fromEntries);
async function pair(k) { const P = await loadPhotos(); return PAIR[k].map((f) => { const s = f(P); if (s.getContext) return s; const c = document.createElement("canvas"); c.width = s.width; c.height = s.height; c.getContext("2d").drawImage(s, 0, 0); return c; }); }

// ---- the stage: a wall of works and one glass orb that shows the finished side ----
const cv = $("#gl"), gl = cv.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
const VQ = `attribute vec2 p;uniform vec4 cam;uniform vec4 rect;uniform vec2 res,anc;varying vec2 uv;
void main(){uv=p*.5+.5;vec2 w=(rect.xy+p*.5*rect.zw-cam.xy)*cam.z;float c=cos(cam.w),s=sin(cam.w);w=mat2(c,s,-s,c)*w+anc;
gl_Position=vec4(w.x/res.x*2.-1.,1.-w.y/res.y*2.,0.,1.);}`;
const FQ = `precision highp float;varying vec2 uv;uniform sampler2D A,B;uniform float side,done,pair,op,dull,px;uniform vec3 bg;
void main(){vec2 u=uv;vec3 b=texture2D(B,u).rgb,a=pair>.5?texture2D(A,u).rgb:vec3(dot(b,vec3(.3,.59,.11)))*.62+.05;
float l=dot(a,vec3(.3,.59,.11));a=mix(a,(vec3(l)*.55+a*.45)*.62,dull);
vec3 c=mix(a,b,max(side,done));
vec2 q=abs(uv-.5)*vec2(.8,1.)-vec2(.4,.5)+.022;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.022;
gl_FragColor=vec4(c,op*(1.-smoothstep(-px,px*.2,d)));}`;
const VC = `attribute vec2 p;varying vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const FC = `precision highp float;varying vec2 uv;uniform sampler2D A,B;uniform vec2 res,o;uniform float r,t,film,scrim,big,tall,dpr,nav,flow,lvl,ring,dim;
// Random values come from a small picture, one texel holds the four corners of a cell. A formula gives
// slightly different numbers in neighbouring cells on phone chips, and that shows as seams on the orb.
uniform sampler2D N;
float n(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);vec4 c=texture2D(N,(i+.5)/128.);return mix(mix(c.r,c.g,f.x),mix(c.b,c.a,f.x),f.y);}
float fb(vec2 p){return n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+3.)*.15;}
void main(){vec2 P=vec2(uv.x,1.-uv.y)*res,v=P-o;float d=length(v);vec2 dir=v/max(d,.001);
float amp=min(r,190.*dpr)*.022*(1.+3.*big+3.2*lvl);
float R=r+(n(dir*(1.7+lvl*.5)+flow*.55)-.5)*amp*2.;float k=d/R;
vec3 a=texture2D(A,uv).rgb*(1.-.93*dim);
float sh=scrim*mix(smoothstep(.95,.1,uv.y),smoothstep(.75,.0,uv.y),tall);a*=1.-.9*sh;a*=1.-.8*nav*smoothstep(.84,1.,uv.y);
vec3 c=a;
if(k<1.){
 float z=sqrt(max(0.,1.-k*k)),edge=pow(k,7.)*(1.-big);
 vec2 off=-v*edge*.72;vec2 q=off*vec2(1.,-1.)/res;
 float ca=.05*edge+.006*(1.-big);vec2 e=v*ca*vec2(1.,-1.)/res;
 vec2 base=uv+q+(v*vec2(1.,-1.)/res)*.3*z*(1.-big);
 vec3 b=vec3(texture2D(B,base+e).r,texture2D(B,base).g,texture2D(B,base-e).b);
 b*=1.-.75*nav*big*smoothstep(.84,1.,uv.y);b*=1.-.72*sh*(1.-big);b*=1.-(.5*pow(k,5.)+.06)*(1.-big);
 // liquid light: only a thin film on the glass, all of the ball when the orb is itself again
 vec2 s=v/R/(.6+.4*z);float f=fb(s*1.7+vec2(flow*.16,-flow*.11)+fb(s*1.3-flow*.12)*1.6);
 float band=.5+.5*sin(f*15.-flow*.9);
 vec3 liq=mix(vec3(.01,.12,.09),vec3(.12,.8,.55),smoothstep(.25,.7,f));liq=mix(liq,vec3(.847,1.,0.),band*smoothstep(.32,.66,f));liq*=.45+.65*z;
 c=mix(b,liq,film);
 float w=(1.-big);
 c+=vec3(.847,1.,0.)*pow(1.-z,2.6)*(.55*w+.35*film)*(.5+.8*f);
 vec2 hl=v/R-vec2(-.38,-.46);c+=vec3(1.,1.,.94)*(exp(-dot(hl,hl)*34.)*.4+exp(-dot(hl-vec2(.86,1.02),hl-vec2(.86,1.02))*40.)*.18)*w;
 c=mix(c,a+vec3(.6,.95,.12)*(.34+.4*film)*(1.-.6*big),smoothstep(1.-1.6*dpr/R,1.,k));
}else{
 float g=(d-R)/(min(r,190.*dpr));c+=vec3(.6,.95,.12)*exp(-g*(5.-2.*lvl))*(.34+.4*film)*(1.-.6*big);
 c+=vec3(.55,.8,.05)*ring*exp(-g*2.4)*pow(.5+.5*sin(g*17.-t*5.),6.)*(1.-exp(-g*14.));
}
gl_FragColor=vec4(c,1.);}`;

const lerp = (a, b, k) => a + (b - a) * k, cl = (x) => Math.min(1, Math.max(0, x)), ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const TALL = "(max-width:760px),(max-width:1000px) and (max-aspect-ratio:1/1)";
const BG = hex("#0a0a09"), GX = 0.86, GY = 1.06;
const secs = [...document.querySelectorAll(".ch")], says = secs.map((s) => [$(".before", s), $(".after", s), s]);
const heroS = $(".hero"), heroH = $("h1 .before"), heroB = $("h1 .after"), doneS = $(".done"), priceS = $(".prices"), endS = $(".end"), head = $("header");
const coarse = matchMedia("(pointer:coarse)").matches, root = document.documentElement;
const cue = $("#cue"); let bar = [], spot = [0, 0, 0];
let W, H, HC, dpr, q = 1, tops = {}; // H: layout height, HC: canvas height (a little taller on touch, under the browser bar)
const lock = () => { if (coarse) root.style.setProperty("--h", innerHeight + "px"); }; lock();
const top = (e) => e.getBoundingClientRect().top + scrollY;
function measure() { tops = { ch: secs.map((s) => [top(s), s.offsetHeight]), done: [top(doneS), doneS.offsetHeight], price: [top(priceS), priceS.offsetHeight], end: top(endS) }; bar = [head.children[0], ...head.children[1].children].filter((x) => x.offsetWidth).map((x) => { const b = x.getBoundingClientRect(); return [x, b.left + b.width / 2]; }); }

// ---- talking with the orb ----
const OFFER = { salon: ["bot", "mail", "reviews", "social", "site", "content"], cafe: ["bot", "mail", "reviews", "reports", "social", "hiring", "site", "content"], shop: ["reviews", "site", "reports", "social", "hiring", "content", "bot"], trades: ["bot", "docs", "leads", "reviews", "site", "mail", "hiring", "reports"], fitness: ["bot", "mail", "leads", "social", "reviews", "content", "site", "hiring"], clinic: ["mail", "bot", "reviews", "hiring", "leads", "site"], cleaning: ["hiring", "bot", "leads", "mail", "reviews", "docs", "reports", "site", "assistant"], office: ["leads", "docs", "bot", "mail", "reports", "hiring", "assistant"], other: ["bot", "reviews", "leads", "mail", "social", "reports", "site", "hiring", "docs", "content"] };
const PAIN = [["Мало новых клиентов", "Новых клиентов приводят Google Карты, сайт и отзывы. Начните с карточки на картах и сайта.", ["site", "reviews"]], ["Пишут, а я не успеваю", "Чат-бот сразу отвечает в WhatsApp или Telegram, даже ночью, и сам записывает клиента на свободное время.", ["bot"]], ["Не приходят на запись", "Накануне клиент получает напоминание, а через месяц приглашение прийти снова. Пустых часов станет меньше.", ["mail"]], ["Заявки теряются", "Заявки из Instagram, Telegram, с сайта и почты попадают в один список. О новой сразу приходит сообщение.", ["leads"]], ["Нет времени на соцсети", "Каждую неделю готовые посты и короткие видео из ваших фото. Вам остаётся одобрить.", ["social"]]];
const HINT = [[2, /не при(ход|ш)|забыва|no.?show|miss|forget|vergess|erschein|не прийш|забува/i], [0, /мало|нов\S+ кли|нет кли|отзыв|карт|сайт|few|more cust|new cust|review|maps|website|wenig|neue kund|bewert|клієнтів нема|відгук/i], [3, /заявк|теря|lost|request|lead|anfrag|verlor|губл/i], [4, /пост|соц|инстаг|instagram|social|post|beitr/i], [1, /отве|пиш|сообщ|запис|whatsapp|telegram|чат|бот|repl|answer|messag|book|chat|bot|termin|nachricht|antwort|відпов|повідом/i]];
const talk = { on: false, mode: "idle", top: 0 }; // read by the orb on every frame
const tBox = $("#talk"), tQ = $("#t-say"), tYou = $("#t-you"), tGo = $("#t-go"), tChips = $("#t-chips"), tIn = $("#t-in"), tMic = $("#t-mic"), tSt = $("#t-state"), tSound = $("#t-sound");
let hist = [], turn = 0, back = null, sound = true, spoken = false, shown = null, heard = "", hush = 0, ctl = null, call = null;
const API = document.querySelector('meta[name="chat-api"]').content.replace(/\/+$/, "");
const SR = self.SpeechRecognition || self.webkitSpeechRecognition;
let liveOff = !self.RTCPeerConnection || !navigator.mediaDevices?.getUserMedia; // set for good once the Worker says that live voice is off
const mode = (m, label) => { talk.mode = m; tBox.dataset.mode = m; tSt.textContent = L(label ?? { idle: "", listen: "Слушаю", think: "Думаю", talk: "Отвечаю" }[m]); tMic.textContent = L(call ? "Закончить разговор" : m === "listen" ? "Готово" : "Сказать голосом"); };
const el = (tag, cls, text, on) => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = text; if (on) e.addEventListener("click", on); return e; };
const priceOf = (id) => euro(SV[id][1]) + (SV[id][2] ? " " + L(SV[id][2]) : "");
const hrefOf = (id, niche) => { const n = OFFER[niche]?.includes(id) ? niche : Object.keys(OFFER).reverse().find((k) => OFFER[k].includes(id)); return `for/${n}/${id}`; };
const mailTo = (text) => `https://t.me/onomamichail?text=${encodeURIComponent(text)}`;
const PAYPAL = "https://paypal.me/automationKostin", waTo = (text) => `https://wa.me/491709094298?text=${encodeURIComponent(text)}`;
const out = (a, href) => { a.href = href; a.target = "_blank"; a.rel = "noopener"; return a; };
const own = () => self.speechSynthesis?.getVoices().find((x) => x.lang.toLowerCase().startsWith(lang)); // the browser's own voice, used when live voice is off
const ASK = "Что сейчас больше всего мешает вашему бизнесу?";
function paint() { // one screen: the question or the answer, and what to do next
  tSound.hidden = !call && !(spoken && own()); const s = shown || { say: ASK, key: true, ids: [], start: true };
  tQ.textContent = nb(s.key ? L(s.say) : s.say); tQ.classList.toggle("long", tQ.textContent.length > 70); tYou.textContent = s.you ? (s.youKey ? L(s.you) : s.you) : "";
  tGo.replaceChildren(...s.ids.map((id, i) => { const a = el("a", "btn" + (i ? " w" : ""), ""); a.dataset.l = hrefOf(id, s.niche); a.href = "#/" + a.dataset.l; a.append(el("span", "", L(SV[id][0])), el("b", "", priceOf(id))); return a; }));
  if (s.niche && !s.ids.length) { const a = el("a", "btn", L(NICHE[s.niche])); a.dataset.l = "for/" + s.niche; a.href = "#/" + a.dataset.l; tGo.append(a); }
  if (!s.start) { const about = s.draft || L("Здравствуйте! Меня интересует: ") + (s.ids[0] ? L(SV[s.ids[0]][0]) : s.you || ""); tGo.append(out(el("a", "btn w", L("Написать Михаилу")), mailTo(about))); }
  tChips.classList.toggle("swipe", s.pain >= 0); // on a phone the reasons become one line to swipe, so the orb keeps its place
  // the reasons stay: the chosen one is lit, another tap changes the answer
  tChips.replaceChildren(...(s.start || s.none || s.pain >= 0 ? PAIN.map((p, i) => { const b = el("button", "chip", L(p[0]), () => pain(i)); b.setAttribute("aria-pressed", s.pain === i); return b; }) : call ? [] : [el("button", "chip", L("Другой вопрос"), () => { shown = null; quiet(); paint(); })]));
  const lit = tChips.querySelector("[aria-pressed=true]"); if (lit) tChips.scrollLeft = lit.offsetLeft - tChips.offsetLeft - 60;
}
function quiet() { turn++; endCall(); ctl?.abort(); self.speechSynthesis?.cancel(); if (talk.mode !== "listen") mode("idle"); }
function voice(text) { // a spoken question gets a spoken answer, a typed one stays silent
  const v = spoken && sound && talk.on && own(); if (!v) return mode("idle");
  const me = turn, done = () => { if (me === turn) mode("idle"); }, u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.onend = u.onerror = done; mode("talk"); speechSynthesis.speak(u);
}
function answer(s) { shown = s; paint(); tBox.querySelector(".t-scr").scrollTop = 0; hist.push({ role: "assistant", content: s.key ? L(s.say) : s.say }); voice(tQ.textContent); }
function pain(i) { quiet(); spoken = false; hist.push({ role: "user", content: L(PAIN[i][0]) }); answer({ pain: i, say: PAIN[i][1], key: true, ids: PAIN[i][2], niche: "" }); }
const context = () => [{ role: "assistant", content: L(ASK) }, ...hist.slice(-11)];
async function send(text, aloud = false) {
  text = text.trim().slice(0, 400); if (!text) return; quiet(); spoken = aloud; const me = turn; tIn.value = ""; tYou.textContent = text; hist.push({ role: "user", content: text });
  const local = () => { const h = HINT.find((x) => x[1].test(text)); if (h) { const p = PAIN[h[0]]; answer({ you: text, say: p[1], key: true, ids: p[2] }); } else answer({ you: text, say: "Не понял вас. Скажите другими словами или напишите Михаилу, он ответит сам.", key: true, ids: [], none: true, draft: text }); };
  mode("think"); tGo.replaceChildren(); tChips.replaceChildren(); ctl = new AbortController(); const mine = ctl, to = setTimeout(() => mine.abort(), 15000);
  try {
    const r = await fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, signal: mine.signal, body: JSON.stringify({ lang, messages: context() }) }); if (!r.ok) throw new Error(r.status);
    const j = await r.json(); if (me !== turn) return; if (typeof j?.reply !== "string" || !j.reply.trim() || j.reply.startsWith("[object ")) return local();
    // a model sometimes answers with a bare service id: show the service's own words instead
    const p = picked(j), words = j.reply.trim().replace(/['"`«](\w+)['"`»]/g, (m, k) => (Object.hasOwn(SV, k) ? `«${L(SV[k][0])}»` : m)), bare = p.ids[0] && words.split(/\s+/).length < 4;
    answer({ you: text, ...(bare ? { say: SVC[p.ids[0]][0], key: true } : { say: words }), ...p });
  } catch { if (me === turn) local(); } finally { clearTimeout(to); }
}
const picked = (j) => ({ ids: Object.hasOwn(SV, j?.service || "") ? [j.service] : [], niche: Object.hasOwn(OFFER, j?.niche || "") ? j.niche : "", draft: typeof j?.draft === "string" ? j.draft.replace(/[–—]/g, "-").slice(0, 800) : "" });

// live voice: OpenAI Realtime over WebRTC. The Worker opens the call with its own key and holds the limits, the page only sends its offer
function endCall() {
  if (!call) return; const c = call; call = null; clearTimeout(c.idle); clearTimeout(c.cap); clearTimeout(c.wrap);
  if (c.id) fetch(API + "/voice/end", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: c.id }) }).catch(() => {});
  try { c.dc?.close(); c.pc?.close(); } catch { /* already closed */ }
  c.mic?.getTracks().forEach((k) => k.stop()); if (c.audio) { c.audio.srcObject = null; c.audio.remove(); }
  mode("idle"); paint();
}
async function startCall() {
  quiet(); const c = call = {}, gone = () => call !== c, idle = () => { clearTimeout(c.idle); c.idle = setTimeout(() => { if (!gone()) endCall(); }, 45000); };
  mode("think", "Соединяю"); paint();
  try {
    // ask first whether live voice is on, so the microphone is not opened twice when it is off
    const p = await fetch(API + "/voice/call?probe=1", { method: "POST", signal: AbortSignal.timeout(8000) }); if (!p.ok || !(await p.json()).on) throw new Error("off"); if (gone()) return;
    const mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); if (gone()) return mic.getTracks().forEach((k) => k.stop()); c.mic = mic;
    const pc = c.pc = new RTCPeerConnection(); c.audio = document.createElement("audio"); c.audio.autoplay = true; c.audio.muted = !sound; c.audio.hidden = true; document.body.append(c.audio);
    pc.ontrack = (e) => { c.audio.srcObject = e.streams[0]; }; pc.addTrack(mic.getTracks()[0], mic);
    pc.onconnectionstatechange = () => { if (!gone() && pc.connectionState === "failed") { endCall(); tSt.textContent = L("Связь прервалась. Нажмите ещё раз или напишите текстом."); } };
    const dc = c.dc = pc.createDataChannel("oai-events"), tell = (o) => dc.readyState === "open" && dc.send(JSON.stringify(o)), item = (role, type, text) => tell({ type: "conversation.item.create", item: { type: "message", role, content: [{ type, text }] } });
    dc.onopen = () => { context().slice(-8).forEach((m) => item(m.role, m.role === "user" ? "input_text" : "output_text", m.content)); if (!gone()) mode("listen"); idle(); };
    dc.onmessage = (ev) => {
      let e; try { e = JSON.parse(ev.data); } catch { return; } if (gone()) return; const said = e.transcript?.trim();
      if (e.type === "input_audio_buffer.speech_started") { mode("listen"); idle(); }
      else if (e.type === "output_audio_buffer.started") { mode("talk"); idle(); }
      else if (e.type === "output_audio_buffer.stopped" || e.type === "output_audio_buffer.cleared") { mode("listen"); idle(); }
      else if (e.type === "conversation.item.input_audio_transcription.completed" && said) { hist.push({ role: "user", content: said.slice(0, 400) }); shown = { ids: [], say: ASK, key: true, ...shown, start: false, none: false, pain: -1, you: said, youKey: false }; paint(); }
      else if (e.type === "response.output_audio_transcript.done" && said) { hist.push({ role: "assistant", content: said.slice(0, 400) }); shown = { ids: [], ...shown, start: false, none: false, pain: -1, say: said, key: false }; paint(); }
      else if (e.type === "response.done") {
        const list = e.response?.output || [], calls = list.filter((x) => x.type === "function_call" && x.name === "show_solution");
        calls.forEach((x) => { let a = null; try { a = JSON.parse(x.arguments || "{}"); } catch { /* nothing to show */ } shown = { say: ASK, key: true, ...shown, ...picked(a), start: false }; paint(); tell({ type: "conversation.item.create", item: { type: "function_call_output", call_id: x.call_id, output: '{"shown":true}' } }); });
        if (calls.length && !list.some((x) => x.type === "message")) tell({ type: "response.create" }); // it showed something without a word: let it say one line
      }
    };
    const offer = await pc.createOffer(); await pc.setLocalDescription(offer);
    const r = await fetch(`${API}/voice/call?lang=${lang}`, { method: "POST", body: offer.sdp, headers: { "Content-Type": "application/sdp" } });
    if (/json/.test(r.headers.get("Content-Type") || "")) { const j = await r.json(); throw Object.assign(new Error("limit"), { limit: j.limit }); }
    if (!r.ok) throw new Error(r.status);
    c.id = r.headers.get("X-Call-Id") || ""; const max = (Number(r.headers.get("X-Call-Max")) || 420) * 1000, sdp = await r.text();
    if (gone()) { if (c.id) fetch(API + "/voice/end", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: c.id }) }).catch(() => {}); return; }
    // near the limit it says goodbye; the Worker hangs up at the limit anyway
    c.wrap = setTimeout(() => { item("system", "input_text", "Time is almost over. In one or two short sentences say a warm goodbye and suggest sending Mikhail a request with the button on the screen."); tell({ type: "response.create" }); }, Math.max(10000, max - 40000));
    c.cap = setTimeout(() => { if (gone()) return; endCall(); tSt.textContent = L("Время на разговор голосом закончилось. Напишите здесь или Михаилу."); }, max);
    await pc.setRemoteDescription({ type: "answer", sdp });
  } catch (e) {
    if (gone()) return; endCall();
    if (e.name === "NotAllowedError" || e.name === "SecurityError" || e.name === "NotFoundError") tSt.textContent = L("Микрофон недоступен. Напишите текстом.");
    else if (e.limit) tSt.textContent = L("Время на разговор голосом закончилось. Напишите здесь или Михаилу."); // no other voice around the limit
    else { liveOff = true; if (SR) listen(); else { tMic.hidden = true; tSt.textContent = L("Голос сейчас недоступен. Напишите текстом."); } }
  }
}
addEventListener("pagehide", endCall);
// without live voice: the browser writes down what it hears, a pause sends the words
let rec = null;
function listen() {
  if (call) return endCall(); if (talk.mode === "listen") return rec?.stop(); if (!liveOff) return startCall();
  quiet(); heard = ""; tYou.textContent = ""; let bad = ""; const r = rec = new SR(); r.lang = { ru: "ru-RU", en: "en-US", de: "de-DE", uk: "uk-UA" }[lang]; r.interimResults = true;
  r.onresult = (e) => { heard = [...e.results].map((x) => x[0].transcript).join(""); tYou.textContent = heard; };
  r.onerror = (e) => { bad = e.error; };
  r.onend = () => { if (rec !== r) return; rec = null; if (talk.mode !== "listen") return; mode("idle"); const s = heard; heard = ""; if (s.trim()) return send(s, true); tSt.textContent = L(["not-allowed", "service-not-allowed", "audio-capture"].includes(bad) ? "Микрофон недоступен. Напишите текстом." : "Ничего не услышал. Нажмите и скажите ещё раз."); };
  mode("listen"); try { r.start(); } catch { rec = null; mode("idle"); }
}
const deaf = () => { if (talk.mode === "listen" && !call) { const r = rec; rec = null; r?.abort(); heard = ""; mode("idle"); } };
tMic.hidden = liveOff && !SR;
function openTalk() { if (talk.on) return; back = document.activeElement; talk.on = true; root.classList.add("talking"); tBox.hidden = false; $("main").inert = head.inert = true; paint(); mode("idle"); (coarse ? $("#t-x") : tIn).focus({ preventScroll: true }); }
function closeTalk() { if (!talk.on) return; deaf(); quiet(); talk.on = false; root.classList.remove("talking"); tBox.hidden = true; $("main").inert = head.inert = false; back?.focus?.({ preventScroll: true }); }
$("#t-x").addEventListener("click", up); tMic.addEventListener("click", listen);
$("#t-form").addEventListener("submit", (e) => { e.preventDefault(); deaf(); send(tIn.value); });
tSound.addEventListener("click", () => { sound = !sound; if (call?.audio) call.audio.muted = !sound; else if (!sound && talk.mode === "talk") quiet(); soundLabel(); });
const soundLabel = () => { tSound.textContent = L(sound ? "Звук включён" : "Звук выключен"); tSound.setAttribute("aria-pressed", sound); };
addEventListener("keydown", (e) => { if (e.key !== "Escape") return; if (pages.length || talk.on) { e.preventDefault(); up(); } else if (root.classList.contains("menu")) { e.preventDefault(); menu(false); $("#m-btn").focus(); } });
document.addEventListener("click", (e) => { if (e.target.closest("[data-talk]")) to("talk"); });
tBox.addEventListener("wheel", (e) => { if (!e.target.closest(".t-scr")) e.preventDefault(); }, { passive: false });
tBox.addEventListener("touchmove", (e) => { if (!e.target.closest(".t-scr")) e.preventDefault(); }, { passive: false });
// the keyboard of a phone covers the page: keep the field above it
if (self.visualViewport) { const fit = () => { tBox.style.height = visualViewport.height + "px"; tBox.style.top = visualViewport.offsetTop + "px"; }; visualViewport.addEventListener("resize", fit); visualViewport.addEventListener("scroll", fit); }

// ---- a service or an industry opens here, on this page ----
const SVC = { // promise, what you send, what you get, colour, words on it, picture before and after
  bot: ["Клиент пишет хоть ночью и сразу получает ответ и ссылку на запись.", "Цены и часы работы", "Записи сами встают в ваш Google Календарь", "#d8ff00", "#0a0a09", "chat"],
  mail: ["Накануне клиент получает напоминание, и вы заранее знаете, кто придёт.", "Где вы сейчас ведёте записи, хоть в тетради", "Ответы клиентов приходят вам в WhatsApp", "#4a10e0", "#f6f6f1", "day"],
  reviews: ["Вежливый ответ на каждый отзыв и готовая просьба оставить новый.", "Доступ к вашему месту на Google Картах, без пароля", "Ответы на все отзывы и текст со ссылкой для клиентов", "#ffb9c6", "#0a0a09", "rev"],
  site: ["Вас находят на картах, видят часы, цены и фото и звонят одной кнопкой.", "Часы, цены, телефон и фото", "Заполненное место на Google Картах или простой сайт", "#ff4d5e", "#0a0a09", "map"],
  social: ["Каждую неделю новые посты, а писать их не нужно.", "Раз в неделю фото и свободные часы", "Посты выходят в оговорённые дни, вы сначала их видите", "#ffb9c6", "#0a0a09", "grid"],
  reports: ["Деньги и записи за месяц видны на одном экране.", "Списки или тетрадь, что и как считать", "Таблица Google, которая всё считает сама", "#f6f6f1", "#0a0a09", "mon"],
  leads: ["Заявки с сайта, почты и из чатов видны в одном списке.", "Видеозвонок, пароли вы вводите сами", "Сообщение о каждой новой заявке: кто написал и что хочет", "#4a10e0", "#f6f6f1", "leads"],
  docs: ["Счёт или предложение клиенту за две минуты.", "3–5 старых счетов или предложений", "Бланк, куда вы вписываете имя и сумму", "#ffb9c6", "#0a0a09", "docs"],
  content: ["Из обычных снимков с телефона светлые фото, ролики и подписи.", "10 фото или видео ваших работ", "Готовые фото и видео для карт, сайта и соцсетей", "#ff4d5e", "#0a0a09", "photo"],
  assistant: ["Сотрудники спрашивают помощника в телефоне, а не вас.", "Прайс, правила и частые вопросы", "Ссылка для сотрудников, ответы по вашим правилам", "#d8ff00", "#0a0a09", "team"],
  hiring: ["Понятная вакансия и короткая анкета по ссылке.", "Кто нужен, график и оплата", "Ответы кандидатов в одной таблице", "#4a10e0", "#f6f6f1", "hire"],
};
const NICHE = { salon: "Красота и массаж", cafe: "Кафе и рестораны", shop: "Магазины", trades: "Ремонт и мастера", fitness: "Спорт и фитнес", clinic: "Клиники и врачи", cleaning: "Уборка и клининг", office: "Офисы и услуги", other: "Другое" };
const sBox = $("#svc"), pages = []; let sBack = null;
// ---- works, companies: cards that move by themselves ----
const picOf = (name) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = "./home/" + name; });
const CREDIT = { "cafe-social": "Calliopejen1, CC BY-SA 3.0", "cafe-content": "Calliopejen1, CC BY-SA 3.0", "shop-social": "Garry Knight, CC BY 2.0", "shop-content": "Nicole Qowens, CC BY-SA 4.0", "fitness-social": "Nenad Stojkovic, CC BY 2.0", "fitness-content": "Nenad Stojkovic, CC BY 2.0", "other-social": "Kenneth C. Zirkel, CC BY-SA 4.0", "other-content": "anna Hanks, CC BY 2.0" };
const SHOT = { "cafe-social": "cafe-content", "fitness-content": "fitness-social" };
function card(title, sub, media, open) { const b = el("button", "card", "", open), m = el("span", "c-pic", ""), t = el("span", "c-cap", ""); m.append(...media); t.append(el("b", "", nb(L(title))), el("i", "", sub)); b.append(m, t); return b; }
const loopPair = (b, k) => pair(k).then((two) => { const m = b.querySelector(".c-pic"); m.classList.add("loop"); m.replaceChildren(...two); });
const photo = (name) => { const i = el("img", "", ""); i.alt = ""; i.loading = "lazy"; i.src = "./home/" + name; return i; };
const watch = new IntersectionObserver((es) => es.forEach((e) => { const v = e.target; if (e.isIntersecting && !reduce) v.play().catch(() => {}); else v.pause(); }), { threshold: 0.3 });
function film() { const v = document.createElement("video"); let n = 1; v.muted = v.playsInline = true; v.preload = "none"; v.poster = "./home/reel-1-poster.jpg"; v.src = "./home/reel-1.mp4"; v.setAttribute("aria-hidden", "true"); v.addEventListener("ended", () => { n = n % 3 + 1; v.poster = `./home/reel-${n}-poster.jpg`; v.src = `./home/reel-${n}.mp4`; v.play().catch(() => {}); }); watch.observe(v); return v; }
function worksPage(b) {
  const list = el("div", "cards", ""), sw = card("Фото товара", priceOf("content"), [photo("pair-sneaker-before.webp"), photo("pair-sneaker-after.webp")], () => to("for/shop/content")); sw.querySelector(".c-pic").classList.add("loop");
  const ads = card("Реклама и посты", priceOf("social"), ["07", "09", "08", "10"].map((n) => photo(`wall-${n}-${lang}.webp`)), () => to("for/shop/social")); ads.querySelector(".c-pic").classList.add("turn");
  const mail = card("Клиент не забыл прийти", priceOf("mail"), [], () => to("for/salon/mail")), docs = card("Счёт за две минуты", priceOf("docs"), [], () => to("for/office/docs")), mon = card("Весь месяц на одном экране", priceOf("reports"), [], () => to("for/cafe/reports"));
  loopPair(mail, "day"); loopPair(docs, "docs"); loopPair(mon, "mon");
  list.append(sw, card("Ролики о товаре", euro(8), [film()], () => to("for/shop/content")), ads, mail, docs, mon); b.append(el("h2", "", L("Работы")), el("p", "lead", L("Это примеры, не заказы клиентов. Ваши будут из ваших фото и данных.")), list);
}
function firmPage(b) {
  const one = el("div", "one", ""), left = el("div", "s-text", ""), row = el("div", "s-row", ""), dl = el("dl", "", ""), art = el("div", "s-art c-pic loop", "");
  row.append(out(el("a", "btn k", L("Обсудить задачи фирмы")), mailTo(L("Здравствуйте! Хочу обсудить задачи фирмы."))));
  [["Первый результат", "За 2 недели"], ["Данные", "Хранение в ЕС, договор о защите данных, удаление по запросу"], ["Решает", "Человек. Без вас ничего не отправляется"]].forEach(([t, d]) => dl.append(el("dt", "", L(t)), el("dd", "", nb(L(d)))));
  left.append(el("h2", "", L("Для фирмы")), el("p", "", nb(L("Нейросеть делает рутину команды ночью. Утром всё готово. Для команд от 5 человек."))), row, dl); one.append(left, art); pair("night").then((two) => art.replaceChildren(...two));
  const ul = el("ul", "", ""); [["Проба, один помощник", 49, ""], ["Настройка под несколько задач", 300, ""], ["Сопровождение", 99, "в месяц"]].forEach(([n, p, u]) => { const li = el("li", "", ""); li.append(el("span", "", L(n)), el("b", "", euro(p) + (u ? " " + L(u) : ""))); ul.append(li); });
  const list = el("div", "cards", ""), q = card("Вопрос сотрудника", priceOf("assistant"), [], () => to("for/office/assistant")), l = card("Новая заявка", priceOf("leads"), [], () => to("for/office/leads")), d = card("Счета за месяц", priceOf("docs"), [], () => to("for/office/docs"));
  loopPair(l, "leads"); loopPair(d, "docs"); loopPair(q, "team"); list.append(l, d, q);
  b.append(one, el("h3", "", L("Цены")), ul, el("p", "lead", nb(L("Сервер и подписка на нейросеть оплачиваются отдельно, подберу под задачи."))), el("h3", "", L("Что можно передать")), list);
}
// ---- try it: three small examples where the work does itself ----
const TRY = { mail: ["Запись отменили", "Нажмите на любую запись. Клиент её отменит, а место само найдёт нового.", tryDay], reports: ["Тетрадь за неделю", "Нажмите «Посчитать». Отчёт соберётся сам, а про запись без суммы спросит вас.", trySum], docs: ["Счёт сам", "Выберите клиента. Счёт заполнится сам.", tryBill] };
const nap = (ms) => new Promise((ok) => setTimeout(ok, reduce ? 0 : ms));
const line = (a, b, cls = "") => { const li = el("li", cls, ""); li.append(el("span", "", a), el("b", "", b)); return li; };
const cash = (n) => (lang === "en" ? `€${n}` : `${n}\u00a0€`);
function tryDay(box) {
  const wait = ["Ольга", "Софи", "Илья", "Павел"], ul = el("ul", "", ""), sum = el("p", "t-sum", "");
  const count = () => { sum.textContent = `${L("Пустых часов")}: ${ul.querySelectorAll(".off").length}`; };
  [["10:00", "Марта"], ["12:00", "Анна"], ["14:00", "Марк"], ["16:00", "Нина"]].forEach(([h, who]) => {
    const li = el("li", "", ""), b = el("button", "", ""), name = el("span", "", `${h}  ${L(who)}`), st = el("b", "", L("Придёт")); b.append(name, st); li.append(b); ul.append(li);
    b.addEventListener("click", async () => { if (!wait.length || li.className) return; const next = wait.shift(); li.className = "off"; st.textContent = L("Не сможет"); count(); await nap(1100); st.textContent = `${L("Предлагаем")}: ${L(next)}`; await nap(1300); li.className = "ok"; name.textContent = `${h}  ${L(next)}`; st.textContent = L("Место занято"); count(); });
  });
  count(); box.append(el("h3", "", L("Четверг")), ul, sum);
}
function trySum(box) {
  const data = [["Анна", 25], ["Ольга", 30], ["Крем", 12], ["Марта", 25], ["Нина", 0], ["Софи", 40]], ul = el("ul", "note", ""), sum = el("p", "t-sum", ""); data.forEach(([n, v]) => ul.append(line(L(n), v ? String(v) : "?")));
  const b = el("button", "btn k", L("Посчитать"), async () => {
    b.disabled = true; let all = 0; ul.className = "";
    for (const [i, [, v]] of data.entries()) { const li = ul.children[i]; await nap(330); all += v; li.className = v ? "ok" : "off"; li.lastChild.textContent = v ? cash(v) : L("Спросит вас: сколько?"); sum.textContent = `${L("Всего за неделю")}: ${cash(all)}`; }
    await nap(500); const no = ul.children[4], ask = el("button", "chip k", cash(35), () => { all += 35; no.className = "ok"; no.lastChild.textContent = cash(35); sum.textContent = `${L("Всего за неделю")}: ${cash(all)}`; }); no.lastChild.replaceChildren(L("Сколько?") + " ", ask); b.remove(); ask.focus({ preventScroll: true });
  });
  box.append(el("h3", "", L("Тетрадь")), ul, sum, b);
}
function tryBill(box) {
  const who = [["Павел Орлов", [["Полка на заказ", 360], ["Установка", 120]]], ["Кафе «Море»", [["Уборка зала", 640], ["Мытьё окон", 180]]], ["Нина", [["Ремонт двери", 95]]]], h = el("h3", "", `${L("Счёт")} № 38`), ul = el("ul", "", ""), sum = el("p", "t-sum", ""), pick = el("div", "t-pick", ""); let turn = 0;
  const fillIn = async ([name, list], b) => { const me = ++turn; pick.childNodes.forEach((x) => x.setAttribute("aria-pressed", x === b)); ul.replaceChildren(); sum.textContent = ""; const step = [[L("Клиент"), L(name)], ...list.map(([n, v]) => [L(n), cash(v)]), [L("Итого"), cash(list.reduce((s, x) => s + x[1], 0))]];
    for (const [i, x] of step.entries()) { await nap(i ? 380 : 120); if (me !== turn) return; ul.append(line(...x, i === step.length - 1 ? "ok" : "")); } await nap(300); if (me === turn) sum.textContent = L("PDF готов, вы проверяете и отправляете"); };
  who.forEach((w) => { const b = el("button", "chip k", L(w[0]), () => fillIn(w, b)); pick.append(b); }); ul.append(line(L("Клиент"), "…"), line(L("Итого"), "…")); box.append(pick, h, ul, sum);
}
function tryPage(b, id) {
  const [title, text, draw] = TRY[id], left = el("div", "s-text", ""), row = el("div", "s-row", ""), box = el("div", "s-try", ""); row.append(el("b", "", priceOf(id)), out(el("a", "btn k", L("Написать Михаилу")), mailTo(L("Здравствуйте! Меня интересует: ") + L(SV[id][0]))));
  left.append(el("h2", "", nb(L(title))), el("p", "", nb(L(text))), row, el("small", "", L("Имена и суммы придуманы для примера."))); draw(box); b.append(left, box);
}
// photos of the visitor's own trade for posts and photo work
async function nichePair(n, id) {
  const im = CREDIT[`${n}-${id}`] && await picOf(`post-${SHOT[`${n}-${id}`] || `${n}-${id}`}.webp`); if (!im) return pair(SVC[id][5]);
  if (id === "social") return [gridA(), post(im, "Новый пост", "Сегодня в 12:00", "#f6f6f1", "#0a0a09")];
  const cover = (bad) => sheet((g) => { if (bad) g.filter = "grayscale(.75) brightness(.62) contrast(.8)"; pic(g, im, bad ? -90 : 0, bad ? -60 : 0, bad ? 1060 : 880, bad ? 1220 : 1100); }); return [cover(1), cover(0)];
}
function drawPage() {
  const [n, id] = pages.at(-1), v = SVC[id], b = $("#s-body"), prev = history.state?.up || ""; sBox.style.background = v ? v[3] : "#f6f6f1"; sBox.style.setProperty("--sb", sBox.style.background); sBox.style.color = v ? v[4] : "#0a0a09"; sBox.scrollTop = 0; b.className = v ? "one" : "many"; b.replaceChildren(); $("#s-x").textContent = L($("#s-x").dataset.t = prev === "#/talk" ? "Назад к разговору" : prev.startsWith("#/") ? "Назад" : "Закрыть"); $("#svc").querySelectorAll("video").forEach((x) => watch.unobserve(x));
  if (n === "works" || n === "firm") { b.className = n; return n === "works" ? worksPage(b) : firmPage(b); }
  if (n === "try") { b.className = "one"; return tryPage(b, id); }
  if (!v) { const ul = el("ul", "", ""); OFFER[n].forEach((k) => { const li = el("li", "", ""), a = el("button", "", "", () => to(`for/${n}/${k}`)); a.style.setProperty("--c", SVC[k][3]); a.style.setProperty("--t", SVC[k][4]); a.append(el("span", "", L(SV[k][0])), el("b", "", priceOf(k))); li.append(a); ul.append(li); }); b.append(el("h2", "", L(NICHE[n])), ul); return; }
  const left = el("div", "s-text", ""), row = el("div", "s-row", ""), dl = el("dl", "", ""), art = el("button", "s-art", "", () => art.classList.toggle("off")); art.setAttribute("aria-label", L("Было и стало"));
  const about = `${L("Здравствуйте! Меня интересует: ")}${L(SV[id][0])}, ${L(NICHE[n])}`; row.append(el("b", "", priceOf(id)), out(el("a", "btn k", L("Написать в Telegram")), mailTo(about)), out(el("a", "btn o", "WhatsApp"), waTo(about))); if (TRY[id]) row.append(el("button", "btn o", L("Попробовать"), () => to("try/" + id)));
  [["От вас", v[1]], ["Вы получите", v[2]], ["Оплата", "Половина до начала, вторая после. Не понравится результат, верну деньги."]].forEach(([t, d]) => dl.append(el("dt", "", L(t)), el("dd", "", nb(L(d)))));
  // PayPal opens with half of the starting price filled in; a price per photo has no fixed half
  const half = id === "content" ? 0 : SV[id][1] / 2, sum = half % 1 ? half.toFixed(2).replace(".", lang === "en" ? "." : ",") : String(half);
  dl.lastChild.append(el("span", "pay", nb(L("PayPal, банковский перевод, наличные или крипто."))), out(el("a", "btn o", L("Оплатить через PayPal") + (half ? ` ${cash(sum)}` : "")), half ? `${PAYPAL}/${half.toFixed(2)}EUR` : PAYPAL), el("span", "pay", nb(L("Платите после того, как мы договоримся о деталях."))));
  left.append(el("h2", "", nb(L(SV[id][0]))), el("p", "", nb(L(v[0]))), row, dl); b.append(left, art); art.classList.add("off");
  const by = (id === "social" || id === "content") && CREDIT[`${n}-${id}`]; if (by) left.append(el("small", "", `${L("Фото")}: ${by}. ${L("Кадр обрезан.")}`));
  (id === "social" || id === "content" ? nichePair(n, id) : pair(v[5])).then((two) => { if (b.contains(art)) { art.replaceChildren(...two); setTimeout(() => art.classList.remove("off"), 700); } });
}
function showSheet(p) { if (!pages.length) sBack = document.activeElement; pages.splice(0, 1, p); $("main").inert = head.inert = tBox.inert = true; sBox.hidden = false; root.classList.add("sheet"); drawPage(); $("#s-x").focus({ preventScroll: true }); }
function hideSheet() { if (!pages.length) return; pages.length = 0; sBox.hidden = true; $("#s-body").replaceChildren(); root.classList.remove("sheet"); tBox.inert = false; $("main").inert = head.inert = talk.on; sBack?.focus?.({ preventScroll: true }); }

// ---- addresses: #/for/salon/bot, #/for/salon, #/works, #/firm, #/try/mail, #/talk; every address of the former site still opens its page ----
const FORMER = { work: "works", creatives: "content", data: "reports", translate: "docs" }, SPOT = { "#contact": "kontakt", "#services": "ceny" };
function address() {
  const m = /^#\/?(?:(for|try)\/)?(\w+)(?:\/(\w+))?\/?$/.exec(location.hash); if (!m) return null;
  const kind = m[1], n = m[2], a = FORMER[n] || n, id = FORMER[m[3]] || m[3], any = (x) => hrefOf(x).split("/").slice(1);
  if (kind === "try") return Object.hasOwn(TRY, a) ? ["try", a] : null;
  if (kind === "for" && Object.hasOwn(OFFER, n)) return !id ? [n] : OFFER[n].includes(id) ? [n, id] : Object.hasOwn(SVC, id) ? any(id) : [n];
  if (kind === "for") return Object.hasOwn(SVC, id || "") ? any(id) : null;
  return ["talk", "works", "firm"].includes(a) ? [a] : Object.hasOwn(SVC, a) ? any(a) : null;
}
let seen = null;
function route() {
  if (location.hash === seen) return; seen = location.hash; if (root.classList.contains("menu")) menu(false);
  const p = address(); named();
  if (!p) { hideSheet(); closeTalk(); if (SPOT[seen]) $("#" + SPOT[seen]).scrollIntoView(); }
  else if (p[0] === "talk") { hideSheet(); openTalk(); }
  else { deaf(); if (talk.on) quiet(); showSheet(p); }
}
function named() { const p = address(), page = p && ({ talk: "Поговорить с шаром", works: "Работы", firm: "Для фирмы" }[p[0]] || (p[0] === "try" ? TRY[p[1]][0] : p[1] ? SV[p[1]][0] : NICHE[p[0]])); document.title = page ? `${L(page)} | Kostin Automation` : `Kostin Automation | ${L("Ответы, запись, отзывы и сайт для малого бизнеса")}`; }
function to(path) { if (location.hash === "#/" + path) return; history.pushState({ d: (history.state?.d || 0) + 1, up: location.hash }, "", "#/" + path); route(); }
function up() { if (history.state?.d) return history.back(); history.replaceState(null, "", location.pathname + location.search); route(); }
addEventListener("popstate", route); addEventListener("hashchange", route);
$("#s-x").addEventListener("click", up);
document.addEventListener("click", (e) => { const a = e.target.closest("[data-l]"); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); to(a.dataset.l); });

// ---- menu and language ----
function menu(on) { root.classList.toggle("menu", on); $("#menu").hidden = !on; $("#m-btn").setAttribute("aria-expanded", on); $("#m-btn").textContent = L(on ? "Закрыть" : "Меню"); $("main").inert = on; if (on) $("#menu").scrollTop = 0; }
$("#m-btn").addEventListener("click", () => menu(!root.classList.contains("menu"))); $("#ind").addEventListener("click", () => menu(true));
$("#menu").addEventListener("click", (e) => { if (e.target.closest("a")) menu(false); });
function speakLang(l, first) {
  lang = l; root.lang = l; if (!first) { try { localStorage.setItem("lang", l); } catch (e) { /* not remembered */ } const u = new URL(location.href); if (l === "en") u.searchParams.delete("lang"); else u.searchParams.set("lang", l); history.replaceState(history.state, "", u); }
  document.querySelectorAll("[data-t]").forEach((e) => { e.textContent = nb(L(e.dataset.t)); });
  document.querySelectorAll("[data-aria]").forEach((e) => e.setAttribute("aria-label", L(e.dataset.aria)));
  document.querySelectorAll("[data-e]").forEach((e) => { e.textContent = euro(e.dataset.e); });
  document.querySelectorAll("[data-l]").forEach((e) => { e.href = "#/" + e.dataset.l; });
  document.querySelectorAll("[data-hello]").forEach((e) => { e.href = (e.dataset.hello === "wa" ? waTo : mailTo)(L("Здравствуйте! Хочу обсудить задачу.")); });
  document.querySelectorAll("[data-lang]").forEach((e) => e.setAttribute("aria-pressed", e.dataset.lang === l)); $("#lang").value = l; tIn.placeholder = lang === "ru" ? "Что мешает?" : L("Расскажите, что мешает");
  $("#m-btn").textContent = L(root.classList.contains("menu") ? "Закрыть" : "Меню"); soundLabel(); mode(talk.mode); paint(); if (pages.length) drawPage(); named(); if (!first) { hist = []; self.repaintWall?.(); measure(); }
}
document.querySelectorAll("[data-lang]").forEach((b) => b.addEventListener("click", () => speakLang(b.dataset.lang))); $("#lang").addEventListener("change", (e) => speakLang(e.target.value));
speakLang(lang, true); root.classList.remove("wait"); if (location.hash.length > 1) route();

async function stage() {
  const mk = (vs, fs) => { const pr = gl.createProgram(); [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([k, s]) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(pr, o); });
    gl.bindAttribLocation(pr, 0, "p"); gl.linkProgram(pr); const u = {}; for (let i = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(pr, i).name; u[n] = gl.getUniformLocation(pr, n); } return { pr, u }; };
  const Q = mk(VQ, FQ), C = mk(VC, FC);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tex = (src) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return x; };
  const keys = Object.keys(SRC), [pics] = await Promise.all([Promise.all(keys.map(img)), document.fonts.load(`600 40px Golos`, "Яaіґ"), document.fonts.load(`500 40px Golos`, "Яaіґ")]);
  const P = Object.fromEntries(keys.map((k, i) => [k, pics[i]])), T = {}; { const c = document.createElement("canvas"), im = P.lips; c.width = im.width; c.height = im.height; c.getContext("2d").drawImage(im, im.width * 0.51, im.height * 0.24, im.width * 0.49, im.height * 0.49, 0, 0, c.width, c.height); P.lips = c; } for (const k of keys) T[k] = tex(P[k]);
  const noise = gl.createTexture(); { const S = 128, v = Uint8Array.from({ length: S * S }, () => Math.random() * 256), d = new Uint8Array(S * S * 4), at = (x, y) => v[(x % S) + (y % S) * S];
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) d.set([at(x, y), at(x + 1, y), at(x, y + 1), at(x + 1, y + 1)], (x + y * S) * 4);
    gl.bindTexture(gl.TEXTURE_2D, noise); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, S, S, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); }
  const s = (B, A) => ({ A: A || null, B });
  // 5 columns x 3 rows, repeated so the wall never ends
  const words = [], dyn = (draw) => { const x = tex(draw()); words.push([x, draw]); return x; };
  const WALL = [
    s(dyn(() => post(P.french, "Френч за 35 €", "Запись в WhatsApp", "#d8ff00", "#0a0a09"))), s(dyn(() => revB(P)), dyn(() => revA())), s(dyn(() => gridB(P)), dyn(() => gridA())), s(T.lips), s(dyn(() => dayB()), dyn(() => dayA())),
    s(T.candleB, T.candleA), s(T.cream), s(dyn(() => chatB()), dyn(() => chatA())), s(dyn(() => week(1)), dyn(() => week(0))), s(dyn(() => post(P.red, "Пятница, 16:00", "Есть свободное окно", "#ff4d5e", "#0a0a09"))),
    s(dyn(() => monB()), dyn(() => monA())), s(T.plant), s(dyn(() => post(P.red, "Красный гель", "Держится до праздников", "#ffb9c6", "#0a0a09"))), s(dyn(() => mapB(P)), dyn(() => mapA())), s(T.cream)];
  self.repaintWall = async () => { const l = lang; for (const [x, draw] of words) { if (l !== lang) return; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, draw()); gl.generateMipmap(gl.TEXTURE_2D); if (!self.__hold) await new Promise(requestAnimationFrame); } };
  const fbo = [0, 1].map(() => ({ f: gl.createFramebuffer(), x: gl.createTexture() }));
  function size() {
    W = cv.clientWidth; H = heroS.offsetHeight; HC = coarse ? H + 140 : cv.clientHeight; if (coarse) cv.style.height = HC + "px"; dpr = Math.min(devicePixelRatio || 1, 1.75) * q; cv.width = Math.round(W * dpr); cv.height = Math.round(HC * dpr);
    for (const b of fbo) { gl.bindTexture(gl.TEXTURE_2D, b.x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, cv.width, cv.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, b.x, 0); }
    measure();
  }
  const pos = (c, r) => [c * GX, r * GY + (((c % 2) + 2) % 2) * 0.5];
  const keysAt = () => { // camera stops
    const tall = matchMedia(TALL).matches, hh = tall ? Math.min(H * 0.5, W * 0.86 / 0.8) : Math.min(H * 0.8, W * 0.42 / 0.8), ax = tall ? 0.5 : 0.74, ay = tall ? 0.09 + (0.5 * hh) / H : 0.52;
    const mid = pos(2, 1), wall = tall ? H * 0.34 : Math.min(H * 0.56, W * 0.36);
    return [{ x: mid[0] - 0.1, y: mid[1] + 0.05, z: wall, rot: -0.13, ax: tall ? 0.5 : 0.6, ay: tall ? 0.36 : 0.4, oth: 1, scrim: 1, flood: hex("#0a0a09") },
      ...CH.map((c) => { const p = pos(...c.cell); return { x: p[0], y: p[1], z: hh, rot: 0, ax, ay, oth: 0, scrim: 0, flood: hex(c.flood) }; }),
      { x: mid[0], y: mid[1], z: wall * (tall ? 0.72 : 0.62), rot: 0.1, ax: 0.5, ay: 0.5, oth: 1, scrim: 1, flood: BG },
      { x: mid[0], y: mid[1], z: wall * 0.5, rot: 0.1, ax: 0.5, ay: 0.5, oth: 0, scrim: 0, flood: BG }];
  };
  let sc = scrollY, ptr = { x: 0, y: 0, at: -1e9 }, orb = { x: 0, y: 0, vx: 0, vy: 0, on: 0 }, last = 0, t0 = 0, slow = 0, redo = false, tk = 0, lvl = 0, ring = 0, flow = 0;
  // Mouse: the orb follows the cursor. Finger: a vertical swipe only scrolls and never touches the orb;
  // a sideways drag moves the orb by the distance the finger travels, so it never jumps under the finger.
  addEventListener("pointermove", (e) => { if (e.pointerType === "mouse" && !coarse && (e.movementX || e.movementY)) ptr = { x: e.clientX, y: e.clientY, at: performance.now() }; }, { passive: true });
  cv.addEventListener("click", (e) => { if (spot[2] && Math.hypot(e.clientX - spot[0], e.clientY - spot[1]) < spot[2] * 1.15) openTalk(); });
  addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") cv.style.cursor = spot[2] && Math.hypot(e.clientX - spot[0], e.clientY - spot[1]) < spot[2] * 1.15 ? "pointer" : ""; }, { passive: true });
  let g0 = null;
  addEventListener("touchstart", (e) => { g0 = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, mode: "" } : null; }, { passive: true });
  addEventListener("touchmove", (e) => { if (!g0) return; const p = e.touches[0], dx = p.clientX - g0.x, dy = p.clientY - g0.y;
    if (!g0.mode && Math.hypot(dx, dy) > 8) { g0.mode = Math.abs(dx) > Math.abs(dy) * 1.2 ? "drag" : "scroll"; if (g0.mode === "drag") { g0.x = p.clientX; g0.y = p.clientY; g0.ox = orb.x; g0.oy = orb.y; } }
    if (g0.mode === "drag") ptr = { x: Math.min(W, Math.max(0, g0.ox + p.clientX - g0.x)), y: Math.min(H, Math.max(0, g0.oy + p.clientY - g0.y)), at: performance.now() }; }, { passive: true });
  const drop = () => { if (g0 && g0.mode === "drag") ptr.at = performance.now() - 1400; g0 = null; };
  addEventListener("touchend", drop, { passive: true }); addEventListener("touchcancel", drop, { passive: true });

  function frame(now, still) {
    if (redo) { redo = false; size(); } // resize right before drawing, so no empty frame is ever shown
    if (!t0) t0 = now; const dt = still ? 1 : Math.min(0.05, (now - last) / 1000 || 0.016); last = now; const t = reduce ? 4 : (now - t0) / 1000;
    sc = still || reduce ? scrollY : lerp(sc, scrollY, 1 - Math.exp(-dt * 11));
    const K = keysAt(), n = CH.length, tall = matchMedia(TALL).matches;
    // where on the timeline: stop i, travel k to the next stop, progress g inside a chapter
    let i = 0, k = 0, g = 0; const vh = tops.ch[0][0];
    if (sc < tops.ch[0][0]) k = sc / vh;
    else { for (i = 1; i <= n; i++) { const [y, h] = tops.ch[i - 1]; if (sc < y + h) { const pin = h - vh; g = cl((sc - y) / pin); k = cl((sc - y - pin) / vh); break; } }
      if (i > n) { i = n + 1; g = 1; k = 0; if (sc > tops.price[0]) { i = n + 2; } } }
    const a = K[i], b = K[Math.min(i + 1, K.length - 1)], e = reduce ? (k > 0.5 ? 1 : 0) : k * k * k * (k * (6 * k - 15) + 10);
    const hop = i >= 1 && i < n ? 1 - 0.42 * Math.sin(Math.PI * e) : 1, m = (f) => lerp(a[f], b[f], e);
    const cam = [m("x"), m("y"), Math.exp(lerp(Math.log(a.z), Math.log(b.z), e)) * hop, m("rot")];
    const free = i === 0 ? 1 - e : i === n && k > 0 ? e : i > n ? 1 : 0; // slow drift of the wall
    if (!reduce) { cam[0] += Math.sin(t * 0.11) * 0.14 * free; cam[1] += Math.cos(t * 0.09) * 0.1 * free; }
    const oth = lerp(a.oth, b.oth, i === 0 ? ss(0.35, 0.9, k) : i === n ? ss(0.15, 0.7, k) : e) + (hop < 1 ? 0.5 * Math.sin(Math.PI * e) : 0);
    const anc = [m("ax") * W, m("ay") * H];
    const mix = i >= 1 && i <= n ? ss(0.3, 0.7, k) : ss(0.2, 0.8, k), fl = a.flood.map((v, j) => lerp(v, b.flood[j], mix));
    // in a talk the orb leaves the wall, turns liquid and shows whether it listens, thinks or speaks
    const say = talk.mode, ease = still || reduce ? 1 : 1 - Math.exp(-dt * 7); tk = lerp(tk, talk.on ? 1 : 0, ease); if (tk < 0.002) tk = 0;
    const beat = say === "talk" ? 0.35 + 0.65 * Math.abs(Math.sin(t * 5.3) * Math.sin(t * 3.1 + 1) + 0.35 * Math.sin(t * 11)) : say === "listen" ? 0.22 : 0; lvl = lerp(lvl, talk.on ? Math.min(1, beat) : 0, still ? 1 : 1 - Math.exp(-dt * 12)); ring = lerp(ring, talk.on && say === "listen" ? 1 : 0, ease);
    flow = still ? t : flow + (reduce ? 0 : dt * (1 + lvl * 1.6 + (talk.on && say === "think" ? 4.5 : 0)));
    // the orb: roams, follows the pointer, then opens until the whole screen is the finished side
    const r0 = tall ? W * 0.235 : Math.min(H * 0.25, W * 0.17), far = Math.hypot(W, HC) * 1.12;
    const hold = i >= 1 && i <= n ? (k > 0 ? 1 - ss(0.13, 0.52, k) : ss(0.42, 0.9, g)) : 0;
    let open = i === n && k > 0 ? 1 : i === n + 1 ? 1 : hold;
    const last2 = i === n + 2, cta = last2 ? ss(tops.end - H, tops.end - H * 0.2, sc) : 0; if (last2) open = 0; open *= 1 - ss(0, 0.7, tk);
    const inCh = i === 0 ? ss(0.4, 1, k) : i <= n ? 1 : 0, th = cam[2];
    let tx = lerp(anc[0] + cam[2] * 0.12, anc[0], inCh), ty = lerp(anc[1] - cam[2] * 0.07, anc[1], inCh);
    const sx = lerp(W * (tall ? 0.2 : 0.13), th * (tall ? 0.24 : 0.17), inCh), sy = lerp(H * 0.08, th * 0.26, inCh);
    if (!reduce) { tx += Math.sin(t * 0.62) * sx; ty += Math.sin(t * 0.93 + 1) * sy; }
    const hr = heroH.getBoundingClientRect(), T = t % 14, sw = i === 0 && !reduce && !tk ? ss(0.9, 1.7, T) * (1 - ss(5.2, 6.6, T)) * (1 - ss(0.03, 0.15, k)) : 0;
    tx = lerp(tx, hr.left + lerp(r0 * 0.4, Math.min(hr.width * 0.8, H * 1.15), ss(1.3, 5.2, T)), sw); ty = lerp(ty, hr.top + hr.height * 0.72, sw);
    orb.on = lerp(orb.on, now - ptr.at < 2600 && !last2 && !talk.on ? 1 : 0, still ? 1 : 1 - Math.exp(-dt * 6));
    tx = lerp(tx, ptr.x, orb.on); ty = lerp(ty, ptr.y, orb.on);
    const pull = ss(0, 0.25, open); tx = lerp(tx, anc[0], pull); ty = lerp(ty, anc[1], pull);
    if (last2) { tx = W * (tall ? 0.5 : 0.76) ; ty = H * (tall ? 0.29 : 0.42) + (reduce ? 0 : Math.sin(t * 0.8) * 9); }
    if (tk) { const b = tBox.hidden ? 0 : tBox.querySelector(".t-in").getBoundingClientRect().top; if (b) talk.top = b; const roomy = !tall && W > H; tx = lerp(tx, roomy ? W * 0.235 : talk.top > 150 ? W / 2 : 46, tk); ty = lerp(ty, roomy ? H * 0.5 : talk.top > 150 ? (talk.top + 62) / 2 : 34, tk); }
    if (still || reduce || !orb.x) { orb.x = tx; orb.y = ty; } else { const ks = 60, kd = 15.5; orb.vx += ((tx - orb.x) * ks - orb.vx * kd) * dt; orb.vy += ((ty - orb.y) * ks - orb.vy * kd) * dt; orb.x += orb.vx * dt; orb.y += orb.vy * dt; }
    const born = reduce ? 1 : ss(0, 1.1, t), r1 = (last2 ? r0 * (tall ? 1.05 : 1.2) * cta : lerp(r0, far, open * open * open)) * lerp(0.2, 1, born), rr = tk ? lerp(r1, tall || W <= H ? (talk.top > 150 ? Math.min(W * 0.27, (talk.top - 62) * 0.4) : 22) : Math.min(H * 0.27, W * 0.165), tk) * (1 + lvl * 0.035) : r1, big = ss(r0 * 1.6, r0 * 3.6, rr);
    const film = Math.max(tk, last2 ? 1 : 1 - ss(0.3, 1.3, reduce ? 9 : t));
    const roof = last2 ? $(tall ? ".end h2" : ".end .acts").getBoundingClientRect().top : hr.top, under = orb.y + rr + 70 < roof, over = orb.y - rr - 62 > 78, inv = !talk.on && !tk && (under || over) && ((i === 0 && k < 0.12 && t > 1.4 && orb.on < 0.6 && orb.y < hr.top) || (last2 && cta > 0.9));
    cue.classList.toggle("on", inv); if (inv) cue.style.transform = `translate(${Math.min(W - 118, Math.max(118, orb.x)).toFixed(1)}px,${(under ? orb.y + rr + 16 : orb.y - rr - 62).toFixed(1)}px) translateX(-50%)`; spot = [orb.x, orb.y, big < 0.5 && rr > 20 ? rr : 0];
    if (self.__log) self.__log.push([now, orb.x, orb.y, rr, scrollY, W, H]);
    // words: outside the orb one line, inside it the other
    says.forEach(([A, B, S], j) => { const me = j + 1; let v = 0; if (i === me) v = 1 - ss(0.01, 0.12, k); else if (i === me - 1) v = ss(0.62, 0.9, k);
      S.style.visibility = v ? "visible" : "hidden"; if (!v) return;
      const box = A.getBoundingClientRect(), X = orb.x - box.left, Y = orb.y - box.top, full = big === 1 && rr > far * 0.92;
      A.style.opacity = B.style.opacity = v; A.style.visibility = full ? "hidden" : "inherit";
      A.style.maskImage = A.style.webkitMaskImage = `radial-gradient(circle at ${X.toFixed(1)}px ${Y.toFixed(1)}px,transparent ${(rr - 0.5).toFixed(1)}px,#000 ${(rr + 0.5).toFixed(1)}px)`;
      B.style.clipPath = full ? "none" : `circle(${rr.toFixed(1)}px at ${X.toFixed(1)}px ${Y.toFixed(1)}px)`; $("a", B).tabIndex = full ? 0 : -1; });
    if (i === 0) { const X = orb.x - hr.left, Y = orb.y - hr.top; heroH.style.maskImage = heroH.style.webkitMaskImage = `radial-gradient(circle at ${X.toFixed(1)}px ${Y.toFixed(1)}px,transparent ${(rr - 0.5).toFixed(1)}px,#000 ${(rr + 0.5).toFixed(1)}px)`; heroB.style.clipPath = `circle(${rr.toFixed(1)}px at ${X.toFixed(1)}px ${Y.toFixed(1)}px)`; }
    const onP = sc > tops.price[0] - 38 && sc < tops.end - 38; head.classList.toggle("solid", onP); { const w = $(".done h2").getBoundingClientRect(); $(".done > div").style.opacity = i === n + 1 && w.top < 150 ? ss(64, 150, w.top) : 1; } $(".hero").style.opacity = i ? 0 : 1 - ss(0.2, 0.5, k);
    const on = i >= 1 && i <= n && CH[i - 1].on === "#0a0a09" && k < 0.3; // each side of the header turns dark when the orb reaches it
    bar.forEach(([x, X]) => { const dd = Math.hypot(X - orb.x, 45 - orb.y); x.classList.toggle("dk", onP || (on && rr > r0 * 1.6 && dd < rr)); });
    if (!tk && sc > tops.price[0] + 10 && sc < tops.end - H - 10) return;

    const D = dpr; gl.viewport(0, 0, cv.width, cv.height);
    gl.useProgram(Q.pr); gl.uniform2f(Q.u.res, W, HC); gl.uniform2f(Q.u.anc, anc[0], anc[1]); gl.uniform4f(Q.u.cam, ...cam); gl.uniform1i(Q.u.A, 0); gl.uniform1i(Q.u.B, 1); gl.uniform1f(Q.u.px, 1.5 / (cam[2] * D));
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    const rad = Math.hypot(W, HC) * 0.5 / cam[2] + 1.2, ccx = cam[0] + (W / 2 - anc[0]) / cam[2], ccy = cam[1] + (HC / 2 - anc[1]) / cam[2];
    const c0 = Math.floor((ccx - rad) / GX), c1 = Math.ceil((ccx + rad) / GX), y0 = Math.floor((ccy - rad) / GY) - 1, y1 = Math.ceil((ccy + rad) / GY);
    for (let side = 0; side < 2; side++) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo[side].f); const bg = side ? fl : BG; gl.clearColor(bg[0], bg[1], bg[2], 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(Q.u.side, side);
      for (let c = c0; c <= c1; c++) for (let r = y0; r <= y1; r++) {
        const p = pos(c, r); if (Math.hypot(p[0] - ccx, p[1] - ccy) > rad) continue;
        const f = CH.findIndex((x) => x.cell[0] === c && x.cell[1] === r), me = f + 1, w = WALL[(((c % 5) + 5) % 5) + (((r % 3) + 3) % 3) * 5];
        let op = Math.min(1, oth); if (f >= 0) { if (i === me) op = Math.max(op, k > 0 && i === n ? 1 : 1 - ss(0.5, 1, k)); if (i === me - 1) op = Math.max(op, ss(0.1, 0.5, k)); }
        if (last2) op = 0; if (op < 0.01) continue;
        const isDone = i > n || (i === n && k > 0) ? 1 : f >= 0 && (me < i || (me === i && k > 0)) ? 1 : 0;
        const foc = f >= 0 ? (i === me ? 1 : i === me - 1 ? ss(0.2, 0.9, k) : 0) : 0;
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, w.A || w.B); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, w.B);
        gl.uniform4f(Q.u.rect, p[0], p[1], 0.8, 1); gl.uniform1f(Q.u.pair, w.A ? 1 : 0); gl.uniform1f(Q.u.op, op); gl.uniform1f(Q.u.done, isDone); gl.uniform1f(Q.u.dull, 1 - foc);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.BLEND); gl.useProgram(C.pr);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, fbo[0].x); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, fbo[1].x); gl.uniform1i(C.u.A, 0); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, noise); gl.uniform1i(C.u.N, 2); gl.uniform1i(C.u.B, 1);
    gl.uniform2f(C.u.res, W * D, HC * D); gl.uniform2f(C.u.o, orb.x * D, orb.y * D); gl.uniform1f(C.u.r, Math.max(0.5, rr) * D); gl.uniform1f(C.u.t, t); gl.uniform1f(C.u.flow, flow); gl.uniform1f(C.u.lvl, lvl); gl.uniform1f(C.u.ring, ring); gl.uniform1f(C.u.dim, tk); gl.uniform1f(C.u.film, film); gl.uniform1f(C.u.big, big); gl.uniform1f(C.u.dpr, D);
    gl.uniform1f(C.u.scrim, i === 0 ? (1 - ss(0.1, 0.6, k)) * (1 - tk) : 0); gl.uniform1f(C.u.tall, tall ? 1 : 0); gl.uniform1f(C.u.nav, Math.min(1, oth));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    // a slow device gets fewer pixels, not fewer frames
    if (!still) { slow = lerp(slow, dt > 0.024 ? 1 : 0, 0.04); if (slow > 0.7 && q > 0.55 && t > 2) { q *= 0.8; slow = 0; redo = true; } }
  }
  size(); let ro; addEventListener("resize", () => { clearTimeout(ro); ro = setTimeout(() => { if (cv.clientWidth !== W) { lock(); redo = true; } else if (!coarse && cv.clientHeight !== HC) redo = true; else measure(); }, 80); });
  document.fonts.ready.then(measure);
  if (self.__hold) { self.__frame = (ms) => { measure(); if (!t0) t0 = 1; ptr.at = -1e9; frame(ms, true); }; self.__aim = (x, y, ms) => { measure(); ptr = { x, y, at: ms }; frame(ms, true); }; return; }
  const loop = (now) => { if (!document.hidden) frame(now); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
}
const plain = (e) => { document.documentElement.classList.add("nogl"); if (e) console.warn("stage off:", e.message); };
if (gl) stage().catch(plain); else plain();
}
