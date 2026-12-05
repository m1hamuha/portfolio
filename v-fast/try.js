/* try.js: "Try it yourself" on every service page (#/for/<niche>/<service>).
   One small hands-on widget per kind of service, filled with the same business's example
   (names, prices, messages come from content.js through window.VF.content). Nothing is sent
   anywhere: every widget is local and says it is an example. Text is always set with textContent. */
(function () {
  "use strict";
  if (window.__vfTry) return;
  window.__vfTry = true;

  var S = {
    en: {
      h: "Try it yourself", ex: "Example. Nothing is sent anywhere.", own: "For your business I set it up the same way, with your names and prices.",
      big: "Open the full demo",
      "bot.s": "Write to the business like a customer would. The answer comes in a second, day or night.",
      "assistant.s": "Ask like a new employee would. The answers come from your own rules.",
      ph: "Type a message…", send: "Send", sec: "answered in 1 sec",
      "bot.q2": "How late are you open today?", "bot.a2": "Today until 19:00. You can book a time here: booking link",
      "bot.q3": "How much does it cost?", "bot.a3": "Prices are in the list here: link. Tell me what you need and the owner confirms in the morning.",
      "bot.any": "Thanks for writing! Prices and free times are here: booking link. The owner will reply personally in the morning.",
      "as.q2": "Where are the spare keys?", "as.a2": "In the small safe by the entrance. The code is with the manager.",
      "as.q3": "A customer is unhappy, what do I do?", "as.a3": "Apologise, write the complaint in the table and message the owner. Do not promise refunds yourself.",
      "as.any": "That is not in the rules yet. I passed your question to the owner.",
      "mail.s": "Tomorrow has three bookings. Send the reminders and see what happens to the empty hour.",
      "mail.go": "Send reminders", "mail.sent": "Reminder sent", "mail.yes": "Will come", "mail.no": "Can't come", "mail.free": "Free now", "mail.fill": "Offer to the waiting list", "mail.filled": "Booked from the waiting list",
      "mail.empty": "Empty hours tomorrow", "mail.again": "Start over",
      "rev.s": "Pick the tone of the reply and publish it. New customers read the answer too.",
      "rev.t1": "Calm", "rev.t2": "Apologise", "rev.t3": "With a gift",
      "rev.r1": "{n}, thank you for writing. We looked into it and fixed it. We will be glad to see you again.",
      "rev.r2": "{n}, we are sorry, this was our mistake. Message us and we will put it right personally.",
      "rev.r3": "{n}, we are sorry about this. Next time 20% off is on us, just show this reply.",
      "rev.pub": "Publish the reply", "rev.owner": "Reply from the owner", "rev.done": "Every new customer now sees that you answer.",
      "site.s": "Switch on what is missing in your map listing and watch how likely people are to call.",
      "site.hours": "Opening hours", "site.price": "Prices", "site.photo": "Photos", "site.phone": "Phone and Call button",
      "site.open": "Open until 19:00", "site.noh": "Hours not listed", "site.pr": "Prices on the page", "site.nopr": "No prices", "site.ph": "8 photos", "site.noph": "No photos", "site.call": "Call", "site.nocall": "No phone",
      "site.m": "Chance that a passer-by calls", "site.lo": "low", "site.hi": "high",
      "ct.s": "Drag the line: the same phone photo before and after editing. Pick another photo below.",
      "ct.b": "Your photo", "ct.a": "After editing",
      "rep.s": "Change the numbers of a week. The table counts what is left for you.",
      "rep.in": "Takings this week", "rep.e1": "Goods and supplies", "rep.e2": "Wages", "rep.e3": "Rent and bills", "rep.left": "Left for you", "rep.loss": "You are losing money this week",
      "ld.s": "Messages from customers are in three places. Gather them into one list.",
      "ld.go": "Gather into one list", "ld.wait": "Waiting for an answer", "ld.done": "Answered", "ld.mark": "Mark as answered",
      "hr.s": "Fill in three lines and see the job ad that people answer.",
      "hr.role": "Who you need", "hr.hours": "Days and hours", "hr.pay": "Pay", "hr.old": "Your ad now", "hr.oldt": "Staff needed. Call us.", "hr.new": "The ad after", "hr.form": "Apply: a short form, 3 questions, 2 minutes", "hr.m": "How clear the ad is",
      "hr.d.role": "Shop assistant", "hr.d.hours": "Tue to Sat, 10:00 to 18:00", "hr.d.pay": "€15 an hour",
      "dc.s": "Change the amounts. The quote is counted and ready to send as a PDF.",
      "dc.q": "Quote", "dc.client": "Client", "dc.cn": "Ms Lang", "dc.total": "Total", "dc.pdf": "Make the PDF", "dc.ready": "The PDF is ready to send on WhatsApp or by email.", "dc.qty": "qty", "dc.extra": "Visit and consultation",
      "rep.s": "This is what piles up in a week. Press the button and see the table gather it by itself.",
      "rep.go": "The week is over: build the report", "rep.when": "Sunday, 20:00 · to your WhatsApp", "rep.sum": "Your week is ready:", "rep.more": "Everything else is in the table.", "rep.done": "You counted nothing and copied nothing.",
      "hr.s": "The ad is up with a short form. Answers come in and the table sorts them by your rules.",
      "hr.live": "Your ad, online", "hr.rule": "Your rules: at least a year of experience · can work Saturdays · can start within 2 weeks",
      "hr.go": "A week passes: answers come in", "hr.call": "Call", "hr.got": "Forms received", "hr.tocall": "worth a call",
      "hr.c": [["Lena", "3 years · Saturdays yes · starts now", 1], ["Peter", "no experience · weekdays only", 0, "No Saturdays"], ["Irina", "1 year · Saturdays yes · in a week", 1], ["Mark", "5 years · starts in 2 months", 0, "Too late"], ["Anya", "no experience · Saturdays yes", 0, "No experience"]],
      "dc.s": "This is the note you have. One press, and it becomes a tidy quote ready to send.",
      "dc.have": "What you have", "dc.make": "Make the quote", "dc.terms": "Payment within 14 days · bank transfer or PayPal · valid for 30 days", "dc.ready": "Ready in a few seconds: the PDF goes to the client on WhatsApp or by email."
    },
    de: {
      h: "Probier es selbst", ex: "Beispiel. Nichts wird irgendwohin gesendet.", own: "Für dein Geschäft richte ich es genauso ein, mit deinen Namen und Preisen.",
      big: "Volle Demo öffnen",
      "bot.s": "Schreib dem Geschäft wie ein Kunde. Die Antwort kommt in einer Sekunde, Tag und Nacht.",
      "assistant.s": "Frag wie ein neuer Mitarbeiter. Die Antworten kommen aus deinen eigenen Regeln.",
      ph: "Nachricht schreiben…", send: "Senden", sec: "Antwort in 1 Sek.",
      "bot.q2": "Bis wann habt ihr heute offen?", "bot.a2": "Heute bis 19:00. Einen Termin buchst du hier: Buchungslink",
      "bot.q3": "Was kostet das?", "bot.a3": "Die Preise stehen in der Liste: Link. Schreib, was du brauchst, morgens bestätigt der Inhaber.",
      "bot.any": "Danke für deine Nachricht! Preise und freie Zeiten findest du hier: Buchungslink. Der Inhaber antwortet morgens persönlich.",
      "as.q2": "Wo sind die Ersatzschlüssel?", "as.a2": "Im kleinen Safe am Eingang. Den Code hat die Leitung.",
      "as.q3": "Ein Kunde ist unzufrieden, was tun?", "as.a3": "Entschuldige dich, trag die Beschwerde in die Tabelle ein und schreib dem Inhaber. Versprich selbst keine Erstattung.",
      "as.any": "Das steht noch nicht in den Regeln. Ich habe die Frage an den Inhaber weitergegeben.",
      "mail.s": "Morgen gibt es drei Termine. Schick die Erinnerungen und sieh, was mit der leeren Stunde passiert.",
      "mail.go": "Erinnerungen senden", "mail.sent": "Erinnerung gesendet", "mail.yes": "Kommt", "mail.no": "Kann nicht", "mail.free": "Jetzt frei", "mail.fill": "Der Warteliste anbieten", "mail.filled": "Von der Warteliste gebucht",
      "mail.empty": "Leere Stunden morgen", "mail.again": "Neu starten",
      "rev.s": "Wähl den Ton der Antwort und veröffentliche sie. Neue Kunden lesen die Antwort mit.",
      "rev.t1": "Ruhig", "rev.t2": "Entschuldigung", "rev.t3": "Mit Geschenk",
      "rev.r1": "{n}, danke für die Nachricht. Wir haben es geprüft und behoben. Wir freuen uns auf deinen nächsten Besuch.",
      "rev.r2": "{n}, das tut uns leid, das war unser Fehler. Schreib uns, wir bringen es persönlich in Ordnung.",
      "rev.r3": "{n}, das tut uns leid. Beim nächsten Mal gibt es 20 % Rabatt von uns, zeig einfach diese Antwort.",
      "rev.pub": "Antwort veröffentlichen", "rev.owner": "Antwort des Inhabers", "rev.done": "Jeder neue Kunde sieht jetzt, dass du antwortest.",
      "site.s": "Schalte ein, was in deinem Karteneintrag fehlt, und sieh, wie wahrscheinlich ein Anruf wird.",
      "site.hours": "Öffnungszeiten", "site.price": "Preise", "site.photo": "Fotos", "site.phone": "Telefon und Anruf-Knopf",
      "site.open": "Geöffnet bis 19:00", "site.noh": "Keine Öffnungszeiten", "site.pr": "Preise auf der Seite", "site.nopr": "Keine Preise", "site.ph": "8 Fotos", "site.noph": "Keine Fotos", "site.call": "Anrufen", "site.nocall": "Kein Telefon",
      "site.m": "Chance, dass jemand anruft", "site.lo": "gering", "site.hi": "hoch",
      "ct.s": "Zieh die Linie: dasselbe Handyfoto vor und nach der Bearbeitung. Unten ein anderes Foto wählen.",
      "ct.b": "Dein Foto", "ct.a": "Nach der Bearbeitung",
      "rep.s": "Ändere die Zahlen einer Woche. Die Tabelle rechnet aus, was dir bleibt.",
      "rep.in": "Einnahmen diese Woche", "rep.e1": "Ware und Material", "rep.e2": "Löhne", "rep.e3": "Miete und Rechnungen", "rep.left": "Bleibt dir", "rep.loss": "Diese Woche machst du Verlust",
      "ld.s": "Kundennachrichten liegen an drei Orten. Sammle sie in einer Liste.",
      "ld.go": "In einer Liste sammeln", "ld.wait": "Warten auf Antwort", "ld.done": "Beantwortet", "ld.mark": "Als beantwortet markieren",
      "hr.s": "Füll drei Zeilen aus und sieh die Stellenanzeige, auf die Leute antworten.",
      "hr.role": "Wen du suchst", "hr.hours": "Tage und Zeiten", "hr.pay": "Bezahlung", "hr.old": "Deine Anzeige jetzt", "hr.oldt": "Mitarbeiter gesucht. Ruf an.", "hr.new": "Die Anzeige danach", "hr.form": "Bewerben: kurzes Formular, 3 Fragen, 2 Minuten", "hr.m": "Wie klar die Anzeige ist",
      "hr.d.role": "Verkäufer im Laden", "hr.d.hours": "Di bis Sa, 10:00 bis 18:00", "hr.d.pay": "15 € pro Stunde",
      "dc.s": "Ändere die Beträge. Das Angebot rechnet sich selbst und ist als PDF bereit.",
      "dc.q": "Angebot", "dc.client": "Kunde", "dc.cn": "Frau Lang", "dc.total": "Summe", "dc.pdf": "PDF erstellen", "dc.ready": "Das PDF ist bereit für WhatsApp oder E-Mail.", "dc.qty": "Menge", "dc.extra": "Anfahrt und Beratung",
      "rep.s": "Das sammelt sich in einer Woche an. Drück den Knopf und sieh, wie die Tabelle es selbst zusammenträgt.",
      "rep.go": "Die Woche ist vorbei: Bericht erstellen", "rep.when": "Sonntag, 20:00 · in dein WhatsApp", "rep.sum": "Deine Woche ist fertig:", "rep.more": "Alles andere steht in der Tabelle.", "rep.done": "Du hast nichts gerechnet und nichts abgeschrieben.",
      "hr.s": "Die Anzeige ist online, mit kurzem Formular. Antworten kommen rein und die Tabelle sortiert sie nach deinen Regeln.",
      "hr.live": "Deine Anzeige, online", "hr.rule": "Deine Regeln: mindestens ein Jahr Erfahrung · samstags möglich · Start in 2 Wochen",
      "hr.go": "Eine Woche vergeht: Antworten kommen", "hr.call": "Anrufen", "hr.got": "Formulare", "hr.tocall": "lohnt ein Anruf",
      "hr.c": [["Lena", "3 Jahre · samstags ja · sofort", 1], ["Peter", "keine Erfahrung · nur werktags", 0, "Kein Samstag"], ["Irina", "1 Jahr · samstags ja · in einer Woche", 1], ["Mark", "5 Jahre · Start in 2 Monaten", 0, "Zu spät"], ["Anja", "keine Erfahrung · samstags ja", 0, "Keine Erfahrung"]],
      "dc.s": "Das ist deine Notiz. Ein Klick, und daraus wird ein sauberes Angebot zum Versenden.",
      "dc.have": "Was du hast", "dc.make": "Angebot erstellen", "dc.terms": "Zahlung in 14 Tagen · Überweisung oder PayPal · gültig 30 Tage", "dc.ready": "In Sekunden fertig: das PDF geht per WhatsApp oder E-Mail an den Kunden."
    },
    uk: {
      h: "Спробуй сам", ex: "Приклад. Нічого нікуди не надсилається.", own: "Для твого бізнесу налаштую так само, з твоїми іменами й цінами.",
      big: "Відкрити повне демо",
      "bot.s": "Напиши бізнесу як клієнт. Відповідь приходить за секунду, вдень і вночі.",
      "assistant.s": "Спитай як новий працівник. Відповіді беруться з твоїх правил.",
      ph: "Напиши повідомлення…", send: "Надіслати", sec: "відповідь за 1 сек",
      "bot.q2": "До котрої ви сьогодні працюєте?", "bot.a2": "Сьогодні до 19:00. Записатися можна тут: посилання на запис",
      "bot.q3": "Скільки це коштує?", "bot.a3": "Ціни в списку тут: посилання. Напишіть, що потрібно, вранці власник підтвердить.",
      "bot.any": "Дякуємо, що написали! Ціни й вільний час тут: посилання на запис. Власник відповість особисто вранці.",
      "as.q2": "Де запасні ключі?", "as.a2": "У маленькому сейфі біля входу. Код у адміністратора.",
      "as.q3": "Клієнт незадоволений, що робити?", "as.a3": "Вибачся, запиши скаргу в таблицю й напиши власнику. Сам гроші не обіцяй.",
      "as.any": "Цього ще немає в правилах. Я передав питання власнику.",
      "mail.s": "Завтра три записи. Надішли нагадування й подивись, що стане з порожньою годиною.",
      "mail.go": "Надіслати нагадування", "mail.sent": "Нагадування надіслано", "mail.yes": "Прийде", "mail.no": "Не зможе", "mail.free": "Тепер вільно", "mail.fill": "Запропонувати з листа очікування", "mail.filled": "Записано з листа очікування",
      "mail.empty": "Порожніх годин завтра", "mail.again": "Почати знову",
      "rev.s": "Обери тон відповіді й опублікуй її. Нові клієнти теж читають відповідь.",
      "rev.t1": "Спокійно", "rev.t2": "З вибаченням", "rev.t3": "З подарунком",
      "rev.r1": "{n}, дякуємо, що написали. Ми розібралися й виправили. Будемо раді бачити вас знову.",
      "rev.r2": "{n}, вибачте, це наша помилка. Напишіть нам, і ми все виправимо особисто.",
      "rev.r3": "{n}, вибачте за це. Наступного разу знижка 20% від нас, просто покажіть цю відповідь.",
      "rev.pub": "Опублікувати відповідь", "rev.owner": "Відповідь власника", "rev.done": "Тепер кожен новий клієнт бачить, що ти відповідаєш.",
      "site.s": "Увімкни те, чого бракує в твоїй картці на мапі, і подивись, чи подзвонять.",
      "site.hours": "Години роботи", "site.price": "Ціни", "site.photo": "Фото", "site.phone": "Телефон і кнопка «Подзвонити»",
      "site.open": "Відчинено до 19:00", "site.noh": "Години не вказані", "site.pr": "Ціни на сторінці", "site.nopr": "Цін немає", "site.ph": "8 фото", "site.noph": "Фото немає", "site.call": "Подзвонити", "site.nocall": "Телефону немає",
      "site.m": "Шанс, що людина подзвонить", "site.lo": "низький", "site.hi": "високий",
      "ct.s": "Потягни лінію: те саме фото з телефона до й після обробки. Нижче можна обрати інше фото.",
      "ct.b": "Твоє фото", "ct.a": "Після обробки",
      "rep.s": "Зміни цифри тижня. Таблиця рахує, що лишається тобі.",
      "rep.in": "Виторг за тиждень", "rep.e1": "Товар і матеріали", "rep.e2": "Зарплати", "rep.e3": "Оренда й рахунки", "rep.left": "Лишається тобі", "rep.loss": "Цього тижня ти в мінусі",
      "ld.s": "Повідомлення клієнтів лежать у трьох місцях. Збери їх в один список.",
      "ld.go": "Зібрати в один список", "ld.wait": "Чекають відповіді", "ld.done": "Відповів", "ld.mark": "Позначити як відповів",
      "hr.s": "Заповни три рядки й подивись на оголошення, на яке відповідають.",
      "hr.role": "Кого шукаєш", "hr.hours": "Дні й години", "hr.pay": "Оплата", "hr.old": "Твоє оголошення зараз", "hr.oldt": "Потрібен працівник. Дзвоніть.", "hr.new": "Оголошення після", "hr.form": "Відгукнутися: коротка анкета, 3 питання, 2 хвилини", "hr.m": "Наскільки зрозуміле оголошення",
      "hr.d.role": "Продавець у магазин", "hr.d.hours": "Вт–Сб, з 10:00 до 18:00", "hr.d.pay": "15 € на годину",
      "dc.s": "Зміни суми. Кошторис рахується сам і готовий до відправки у PDF.",
      "dc.q": "Кошторис", "dc.client": "Клієнт", "dc.cn": "пані Ланг", "dc.total": "Разом", "dc.pdf": "Зробити PDF", "dc.ready": "PDF готовий до відправки у WhatsApp чи поштою.", "dc.qty": "к-сть", "dc.extra": "Виїзд і консультація",
      "rep.s": "Ось що збирається за тиждень. Натисни кнопку й подивись, як таблиця сама все збере.",
      "rep.go": "Тиждень минув: зібрати звіт", "rep.when": "Неділя, 20:00 · тобі у WhatsApp", "rep.sum": "Тиждень готовий:", "rep.more": "Решта в таблиці.", "rep.done": "Ти нічого не рахував і не переписував.",
      "hr.s": "Оголошення висить із короткою анкетою. Відповіді приходять, а таблиця сама сортує їх за твоїми правилами.",
      "hr.live": "Твоє оголошення онлайн", "hr.rule": "Твої правила: досвід від року · може в суботу · вийде протягом 2 тижнів",
      "hr.go": "Минув тиждень: прийшли анкети", "hr.call": "Дзвонити", "hr.got": "Анкет", "hr.tocall": "варто подзвонити",
      "hr.c": [["Олена", "3 роки · субота так · одразу", 1], ["Петро", "без досвіду · лише будні", 0, "Без субот"], ["Ірина", "1 рік · субота так · за тиждень", 1], ["Марко", "5 років · вийде за 2 місяці", 0, "Запізно"], ["Аня", "без досвіду · субота так", 0, "Немає досвіду"]],
      "dc.s": "Ось твоя записка. Одне натискання, і з неї виходить акуратний кошторис для відправки.",
      "dc.have": "Що в тебе є", "dc.make": "Зробити кошторис", "dc.terms": "Оплата протягом 14 днів · переказ або PayPal · діє 30 днів", "dc.ready": "Готово за кілька секунд: PDF іде клієнту у WhatsApp чи поштою."
    },
    ru: {
      h: "Попробуй сам", ex: "Пример. Ничего никуда не отправляется.", own: "Для твоего бизнеса настрою так же, с твоими именами и ценами.",
      big: "Открыть полное демо",
      "bot.s": "Напиши бизнесу как клиент. Ответ приходит за секунду, днём и ночью.",
      "assistant.s": "Спроси как новый сотрудник. Ответы берутся из твоих правил.",
      ph: "Напиши сообщение…", send: "Отправить", sec: "ответ за 1 сек",
      "bot.q2": "До скольки вы сегодня работаете?", "bot.a2": "Сегодня до 19:00. Записаться можно тут: ссылка на запись",
      "bot.q3": "Сколько это стоит?", "bot.a3": "Цены в списке тут: ссылка. Напишите, что нужно, утром владелец подтвердит.",
      "bot.any": "Спасибо, что написали! Цены и свободное время тут: ссылка на запись. Владелец ответит лично утром.",
      "as.q2": "Где запасные ключи?", "as.a2": "В маленьком сейфе у входа. Код у администратора.",
      "as.q3": "Клиент недоволен, что делать?", "as.a3": "Извинись, запиши жалобу в таблицу и напиши владельцу. Сам деньги не обещай.",
      "as.any": "Этого ещё нет в правилах. Я передал вопрос владельцу.",
      "mail.s": "Завтра три записи. Отправь напоминания и посмотри, что станет с пустым часом.",
      "mail.go": "Отправить напоминания", "mail.sent": "Напоминание отправлено", "mail.yes": "Придёт", "mail.no": "Не сможет", "mail.free": "Теперь свободно", "mail.fill": "Предложить из листа ожидания", "mail.filled": "Записан из листа ожидания",
      "mail.empty": "Пустых часов завтра", "mail.again": "Начать заново",
      "rev.s": "Выбери тон ответа и опубликуй его. Новые клиенты тоже читают ответ.",
      "rev.t1": "Спокойно", "rev.t2": "С извинением", "rev.t3": "С подарком",
      "rev.r1": "{n}, спасибо, что написали. Мы разобрались и исправили. Будем рады видеть вас снова.",
      "rev.r2": "{n}, простите, это наша ошибка. Напишите нам, и мы всё исправим лично.",
      "rev.r3": "{n}, простите за это. В следующий раз скидка 20% от нас, просто покажите этот ответ.",
      "rev.pub": "Опубликовать ответ", "rev.owner": "Ответ владельца", "rev.done": "Теперь каждый новый клиент видит, что ты отвечаешь.",
      "site.s": "Включи то, чего не хватает в твоей карточке на карте, и посмотри, позвонят ли.",
      "site.hours": "Часы работы", "site.price": "Цены", "site.photo": "Фото", "site.phone": "Телефон и кнопка «Позвонить»",
      "site.open": "Открыто до 19:00", "site.noh": "Часы не указаны", "site.pr": "Цены на странице", "site.nopr": "Цен нет", "site.ph": "8 фото", "site.noph": "Фото нет", "site.call": "Позвонить", "site.nocall": "Телефона нет",
      "site.m": "Шанс, что человек позвонит", "site.lo": "низкий", "site.hi": "высокий",
      "ct.s": "Потяни линию: то же фото с телефона до и после обработки. Ниже можно выбрать другое фото.",
      "ct.b": "Твоё фото", "ct.a": "После обработки",
      "rep.s": "Поменяй цифры недели. Таблица считает, что остаётся тебе.",
      "rep.in": "Выручка за неделю", "rep.e1": "Товар и материалы", "rep.e2": "Зарплаты", "rep.e3": "Аренда и счета", "rep.left": "Остаётся тебе", "rep.loss": "На этой неделе ты в минусе",
      "ld.s": "Сообщения клиентов лежат в трёх местах. Собери их в один список.",
      "ld.go": "Собрать в один список", "ld.wait": "Ждут ответа", "ld.done": "Ответил", "ld.mark": "Отметить, что ответил",
      "hr.s": "Заполни три строки и посмотри на объявление, на которое отвечают.",
      "hr.role": "Кого ищешь", "hr.hours": "Дни и часы", "hr.pay": "Оплата", "hr.old": "Твоё объявление сейчас", "hr.oldt": "Нужен сотрудник. Звоните.", "hr.new": "Объявление после", "hr.form": "Откликнуться: короткая анкета, 3 вопроса, 2 минуты", "hr.m": "Насколько понятно объявление",
      "hr.d.role": "Продавец в магазин", "hr.d.hours": "Вт–Сб, с 10:00 до 18:00", "hr.d.pay": "15 € в час",
      "dc.s": "Поменяй суммы. Смета считается сама и готова к отправке в PDF.",
      "dc.q": "Смета", "dc.client": "Клиент", "dc.cn": "г-жа Ланг", "dc.total": "Итого", "dc.pdf": "Сделать PDF", "dc.ready": "PDF готов к отправке в WhatsApp или по почте.", "dc.qty": "кол-во", "dc.extra": "Выезд и консультация",
      "rep.s": "Вот что копится за неделю. Нажми кнопку и посмотри, как таблица сама всё соберёт.",
      "rep.go": "Неделя прошла: собрать отчёт", "rep.when": "Воскресенье, 20:00 · тебе в WhatsApp", "rep.sum": "Неделя готова:", "rep.more": "Остальное в таблице.", "rep.done": "Ты ничего не считал и не переписывал.",
      "hr.s": "Объявление висит с короткой анкетой. Ответы приходят, а таблица сама сортирует их по твоим правилам.",
      "hr.live": "Твоё объявление онлайн", "hr.rule": "Твои правила: опыт от года · может по субботам · выйдет в течение 2 недель",
      "hr.go": "Прошла неделя: пришли анкеты", "hr.call": "Звонить", "hr.got": "Анкет", "hr.tocall": "стоит позвонить",
      "hr.c": [["Лена", "3 года · суббота да · сразу", 1], ["Пётр", "без опыта · только будни", 0, "Без суббот"], ["Ирина", "1 год · суббота да · через неделю", 1], ["Марк", "5 лет · выйдет через 2 месяца", 0, "Поздно"], ["Аня", "без опыта · суббота да", 0, "Нет опыта"]],
      "dc.s": "Вот твоя записка. Одно нажатие, и из неё получается аккуратная смета для отправки.",
      "dc.have": "Что у тебя есть", "dc.make": "Сделать смету", "dc.terms": "Оплата в течение 14 дней · перевод или PayPal · действует 30 дней", "dc.ready": "Готово за пару секунд: PDF уходит клиенту в WhatsApp или на почту."
    }
  };
  var BIG = { mail: "../slotsaver/", docs: "../invoice-autopilot/", reports: "../marginpulse/" };
  /* starting numbers of a week for the report table, by business */

  var root = null, cur = null;
  function lang() { return (window.VF && window.VF.lang && window.VF.lang()) || "en"; }
  function T(k) { var L = S[lang()] || S.en; return L[k] != null ? L[k] : (S.en[k] != null ? S.en[k] : ""); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function add(p) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) p.appendChild(arguments[i]); return p; }
  function btn(text, cls, fn) { var b = el("button", "btn " + (cls || ""), text); b.type = "button"; b.addEventListener("click", fn); return b; }
  function v(n, sid) { var c = window.VF && window.VF.content ? window.VF.content(n, sid) : null; return (c && c.v) || {}; }
  function first(s) { return String(s || "").split(/\s*·\s*/); }
  function eur(n) { return (n < 0 ? "−" : "") + Math.abs(Math.round(n)).toLocaleString(lang() === "en" ? "en-GB" : lang()) + " €"; }
  function nameOf(who) { var p = first(who); return (p.length > 1 ? p[1] : p[0]).trim(); }

  /* ---------- chat: bot and staff assistant ---------- */
  function chat(n, sid) {
    var d = v(n, sid), staff = sid === "assistant", box = el("div", "try__chat"), log = el("div", "try__log");
    var Q = [[d.b1 || d.a1, d.a2], [T(staff ? "as.q2" : "bot.q2"), T(staff ? "as.a2" : "bot.a2")], [T(staff ? "as.q3" : "bot.q3"), T(staff ? "as.a3" : "bot.a3")]].filter(function (q) { return q[0] && q[1]; });
    function say(text, mine) { var b = el("div", "try__msg " + (mine ? "me" : "it"), text); log.appendChild(b); log.scrollTop = log.scrollHeight; return b; }
    function ask(text) {
      text = String(text || "").trim(); if (!text) return;
      say(text, true);
      var hit = null, low = text.toLowerCase();
      Q.forEach(function (q) { if (q[0].toLowerCase() === low) hit = q[1]; });
      var dots = add(el("div", "try__msg it dots"), el("i"), el("i"), el("i")); log.appendChild(dots); log.scrollTop = log.scrollHeight;
      setTimeout(function () { dots.remove(); var m = say(hit || T(staff ? "as.any" : "bot.any"), false); add(m, el("small", "", T("sec"))); }, 700);
    }
    var chips = el("div", "try__chips");
    Q.forEach(function (q) { chips.appendChild(btn(q[0], "try__chip", function () { ask(q[0]); })); });
    var form = el("form", "try__form"), inp = el("input"); inp.placeholder = T("ph"); inp.maxLength = 200; inp.setAttribute("aria-label", T("ph"));
    add(form, inp, add(el("button", "btn btn--ink", T("send")), null));
    form.addEventListener("submit", function (e) { e.preventDefault(); ask(inp.value); inp.value = ""; });
    return add(box, log, chips, form);
  }

  /* ---------- reminders: three bookings for tomorrow ---------- */
  function reminders(n) {
    var d = v(n, "mail"), p = first(d.who), w = el("div", "try__rem");
    var time = (p[0] || "10:00").replace(/^\D+/, "") || "10:00", nm = (p[1] || "Anna").trim();
    var names = { en: ["Maria", "Olga", "Sofia"], de: ["Maria", "Olga", "Sofia"], uk: ["Марія", "Ольга", "Софія"], ru: ["Мария", "Ольга", "София"] }[lang()] || ["Maria", "Olga", "Sofia"];
    var rows = [[addHour(time, -1), names[0], "yes"], [time, nm, "no"], [addHour(time, 2), names[2], "yes"]];
    var list = el("div", "try__rows"), meter = el("p", "try__meter"), go;
    function addHour(t, h) { var m = /(\d{1,2}):(\d{2})/.exec(t); if (!m) return t; return Math.max(7, Math.min(21, +m[1] + h)) + ":" + m[2]; }
    function count() { return $$(".try__row.free", list).length; }
    function paint() { meter.textContent = T("mail.empty") + ": " + count(); meter.classList.toggle("good", count() === 0); }
    rows.forEach(function (r) {
      var row = add(el("div", "try__row"), el("b", "", r[0]), el("span", "", r[1]), el("em", "try__st", ""));
      row.dataset.k = r[2]; list.appendChild(row);
    });
    go = btn(T("mail.go"), "btn--ink", function () {
      go.disabled = true;
      $$(".try__row", list).forEach(function (row, i) {
        var st = $(".try__st", row);
        setTimeout(function () { st.textContent = T("mail.sent"); row.classList.add("sent"); }, 250 + i * 250);
        setTimeout(function () {
          if (row.dataset.k === "yes") { st.textContent = T("mail.yes"); row.classList.add("ok"); }
          else {
            st.textContent = T("mail.no"); row.classList.add("free"); $("span", row).textContent = T("mail.free"); paint();
            var f = btn(T("mail.fill"), "try__chip", function () { f.remove(); row.classList.remove("free"); row.classList.add("ok"); $("span", row).textContent = names[1]; st.textContent = T("mail.filled"); paint(); again.hidden = false; });
            row.appendChild(f);
          }
        }, 1300 + i * 450);
      });
    });
    var again = btn(T("mail.again"), "try__chip", function () { render(true); }); again.hidden = true;
    meter.textContent = T("mail.empty") + ": ?";
    return add(w, list, meter, add(el("div", "try__act"), go, again));
  }

  /* ---------- reviews: pick a tone, publish ---------- */
  function reviews(n) {
    var d = v(n, "reviews"), who = d.who || "Anna", w = el("div", "try__rev");
    var stars = Math.max(1, Math.min(5, Math.round(d.stars || 2)));
    var card = add(el("div", "try__card"), add(el("div", "try__rhead"), el("i", "try__ava", who.charAt(0)), el("b", "", who), el("span", "try__stars", "★★★★★".slice(0, stars) + "☆☆☆☆☆".slice(0, 5 - stars))), el("p", "", d.a1 || d.b1 || ""));
    var draft = el("p", "try__draft"), tones = el("div", "try__chips"), tone = 1, pub, done = el("p", "try__meter good", T("rev.done")); done.hidden = true;
    function set(k) { tone = k; draft.textContent = T("rev.r" + k).replace("{n}", who); $$(".try__chip", tones).forEach(function (b, i) { b.setAttribute("aria-pressed", String(i + 1 === k)); }); }
    [1, 2, 3].forEach(function (k) { tones.appendChild(btn(T("rev.t" + k), "try__chip", function () { set(k); })); });
    pub = btn(T("rev.pub"), "btn--ink", function () {
      var old = $(".try__reply", card); if (old) old.remove();
      card.appendChild(add(el("div", "try__reply"), el("small", "", T("rev.owner")), el("p", "", draft.textContent)));
      done.hidden = false;
    });
    set(1);
    return add(w, card, tones, draft, add(el("div", "try__act"), pub), done);
  }

  /* ---------- map listing: switch on what is missing ---------- */
  function listing(n) {
    var d = v(n, "site"), w = el("div", "try__site"), on = { h: false, p: false, f: false, c: false };
    var card = el("div", "try__card try__map"), bar = el("div", "try__bar"), fill = el("i"); bar.appendChild(fill);
    var sw = el("div", "try__sw");
    [["h", "site.hours"], ["p", "site.price"], ["f", "site.photo"], ["c", "site.phone"]].forEach(function (x) {
      var lab = el("label", "try__tg"), cb = el("input"); cb.type = "checkbox";
      cb.addEventListener("change", function () { on[x[0]] = cb.checked; paint(); });
      add(sw, add(lab, cb, el("span", "", T(x[1]))));
    });
    function paint() {
      card.innerHTML = "";
      var ph = el("div", "try__pics" + (on.f ? "" : " none")); if (on.f) for (var i = 1; i <= 3; i++) { var im = el("img"); im.src = "./img/pair-" + ["candle", "can", "sneaker"][i - 1] + "-after.webp"; im.alt = ""; im.loading = "lazy"; ph.appendChild(im); }
      add(card, ph, el("b", "try__title", d.who || "Your business"),
        el("p", on.h ? "good" : "bad", T(on.h ? "site.open" : "site.noh")),
        el("p", on.p ? "good" : "bad", T(on.p ? "site.pr" : "site.nopr")),
        on.f ? null : el("p", "bad", T("site.noph")),
        on.c ? el("span", "try__call", T("site.call")) : el("p", "bad", T("site.nocall")));
      var k = (on.h ? 1 : 0) + (on.p ? 1 : 0) + (on.f ? 1 : 0) + (on.c ? 1 : 0);
      fill.style.width = (12 + k * 22) + "%"; bar.classList.toggle("good", k >= 3);
    }
    paint();
    return add(w, sw, card, add(el("div", "try__m"), el("span", "", T("site.m")), bar, add(el("span", "try__lohi"), el("small", "", T("site.lo")), el("small", "", T("site.hi")))));
  }

  /* ---------- photos: before and after, draggable line ---------- */
  function photos() {
    var w = el("div", "try__ct"), cmp = el("div", "try__cmp"), a = el("img"), b = el("img"), r = el("input"), lb = el("span", "try__lb b", T("ct.b")), la = el("span", "try__lb a", T("ct.a"));
    a.alt = T("ct.a"); b.alt = T("ct.b"); r.type = "range"; r.min = 0; r.max = 100; r.value = 50; r.setAttribute("aria-label", T("ct.s"));
    function pick(k) { a.src = "./img/pair-" + k + "-after.webp"; b.src = "./img/pair-" + k + "-before.webp"; }
    function pos() { cmp.style.setProperty("--x", r.value + "%"); }
    r.addEventListener("input", pos); pick("can"); pos();
    var th = el("div", "try__chips");
    ["can", "sneaker", "candle"].forEach(function (k) { var t = el("button", "try__thumb"); t.type = "button"; var i = el("img"); i.src = "./img/pair-" + k + "-before.webp"; i.alt = ""; t.appendChild(i); t.addEventListener("click", function () { pick(k); }); th.appendChild(t); });
    return add(w, add(cmp, a, add(el("div", "try__clip"), b), lb, la, r), th);
  }

  /* ---------- weekly report: scattered notes become one table and a message ---------- */
  function report(n) {
    var d = v(n, "reports"), w = el("div", "try__rp"), src = el("div", "try__scraps"), out = el("div", "try__tb"), done = el("p", "try__meter good", T("rep.done")); done.hidden = true;
    [d.b1, d.b2, d.b3].forEach(function (x, i) { if (x) src.appendChild(el("div", "try__scrap s" + i, x)); });
    var go = btn(T("rep.go"), "btn--ink", function () {
      go.hidden = true;
      $$(".try__scrap", src).forEach(function (sc, i) { setTimeout(function () { sc.classList.add("away"); }, i * 220); });
      setTimeout(function () {
        src.hidden = true; add(out, el("b", "try__ttl", d.who || ""));
        [d.a1, d.a2, d.a3].forEach(function (x, i) { if (!x) return; var c = first(x), r = el("div", "try__tr"); r.style.animationDelay = (i * 0.15) + "s"; add(r, el("b", "", c[0]), el("span", "", c.slice(1).join(" · "))); out.appendChild(r); });
        setTimeout(function () {
          var c = first(d.a1 || "");
          w.insertBefore(add(el("div", "try__wa"), el("small", "", T("rep.when")), el("p", "", T("rep.sum") + " " + c.join(" · ") + ". " + T("rep.more"))), done);
          done.hidden = false;
        }, 900);
      }, 800);
    });
    return add(w, src, out, add(el("div", "try__act"), go), done);
  }

  /* ---------- leads: three inboxes into one list ---------- */
  function leads(n) {
    var d = v(n, "leads"), w = el("div", "try__ld"), src = el("div", "try__src"), meter = el("p", "try__meter");
    [d.b1, d.b2, d.b3].forEach(function (x) { if (!x) return; var m = /^([^:]{2,20}):\s*(.*)$/.exec(x); add(src, add(el("div", "try__inbox"), el("small", "", m ? m[1] : ""), el("p", "", m ? m[2] : x))); });
    var go = btn(T("ld.go"), "btn--ink", function () {
      go.remove(); src.classList.add("gone");
      var tb = el("div", "try__tb"), rows = [d.a1, d.a2, d.a3].filter(Boolean);
      rows.forEach(function (x) {
        var c = first(x), r = add(el("div", "try__tr"), el("b", "", c[0]), el("span", "", c.slice(1).join(" · ")));
        var mk = btn(T("ld.mark"), "try__chip", function () { r.classList.add("ok"); mk.replaceWith(el("em", "", T("ld.done"))); paint(); });
        r.appendChild(mk); tb.appendChild(r);
      });
      w.insertBefore(tb, meter); paint();
      function paint() { var k = rows.length - $$(".try__tr.ok", tb).length; meter.textContent = T("ld.wait") + ": " + k; meter.classList.toggle("good", k === 0); }
    });
    return add(w, src, go, meter);
  }

  /* ---------- hiring: answers come in through the form and sort themselves ---------- */
  function hiring(n) {
    var d = v(n, "hiring"), w = el("div", "try__hr"), meter = el("p", "try__meter");
    var ad = add(el("div", "try__card try__ad"), el("small", "", T("hr.live")));
    [d.a1, d.a2].forEach(function (x, i) { if (x) ad.appendChild(el(i ? "p" : "b", "", x)); });
    ad.appendChild(el("span", "try__call", T("hr.form")));
    var rule = el("p", "try__rule", T("hr.rule")), tb = el("div", "try__tb");
    var C = (S[lang()] || S.en)["hr.c"] || S.en["hr.c"];
    var go = btn(T("hr.go"), "btn--ink", function () {
      go.hidden = true; var k = 0;
      C.forEach(function (c, i) {
        setTimeout(function () {
          var fit = c[2] === 1, r = add(el("div", "try__tr" + (fit ? " ok" : " no")), el("b", "", c[0]), el("span", "", c[1]), el("em", "", fit ? T("hr.call") : c[3]));
          if (fit) { tb.insertBefore(r, tb.firstChild); k++; } else tb.appendChild(r);
          meter.textContent = T("hr.got") + ": " + (i + 1) + " · " + T("hr.tocall") + ": " + k; meter.classList.add("good");
        }, 300 + i * 450);
      });
    });
    return add(w, ad, rule, tb, add(el("div", "try__act"), go), meter);
  }

  /* ---------- documents: a scribbled note becomes a finished quote ---------- */
  function docs(n) {
    var d = v(n, "docs"), w = el("div", "try__dc"), ok = el("p", "try__meter good", T("dc.ready")); ok.hidden = true;
    var note = add(el("div", "try__scrap s1"), el("small", "", T("dc.have")), el("p", "", d.b1 || ""));
    var sheet = el("div", "try__card try__sheet pdf"); sheet.hidden = true;
    var go = btn(T("dc.make"), "btn--ink", function () {
      go.hidden = true; sheet.hidden = false;
      var today = new Date().toLocaleDateString(lang() === "en" ? "en-GB" : lang());
      var parts = [add(el("div", "try__shead"), el("b", "", T("dc.q") + " № 14"), el("small", "", today))];
      [d.a1, d.a2].forEach(function (x) { if (!x) return; var c = first(x); parts.push(add(el("div", "try__dline"), el("span", "", c[0]), el("b", "", c.slice(1).join(" · ")))); });
      if (d.a3) parts.push(add(el("div", "try__dtot"), el("b", "", d.a3)));
      parts.push(el("small", "try__terms", T("dc.terms")));
      parts.forEach(function (p, i) { p.style.opacity = 0; sheet.appendChild(p); setTimeout(function () { p.style.transition = "opacity .3s"; p.style.opacity = 1; }, 150 + i * 260); });
      setTimeout(function () { ok.hidden = false; }, 300 + parts.length * 260);
    });
    return add(w, note, add(el("div", "try__act"), go), sheet, ok);
  }

  var MAKE = { bot: chat, assistant: chat, mail: reminders, reviews: reviews, site: listing, content: photos, reports: report, leads: leads, hiring: hiring, docs: docs };
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }

  function render() {
    root = root || document.getElementById("try");
    if (!root) return;
    root.innerHTML = "";
    var make = cur && MAKE[cur.task];
    root.hidden = !make;
    if (!make) return;
    var body;
    try { body = make(cur.niche, cur.task); } catch (e) { root.hidden = true; return; }
    var head = add(el("div", "try__head"), el("h3", "try__h", T("h")), el("span", "scr__ex", T("ex").split(".")[0]));
    add(root, head, el("p", "try__s", T(cur.task + ".s") || T((cur.task === "content" ? "ct" : cur.task === "reports" ? "rep" : cur.task === "reviews" ? "rev" : cur.task === "leads" ? "ld" : cur.task === "hiring" ? "hr" : cur.task === "docs" ? "dc" : cur.task) + ".s")), body);
    var foot = add(el("p", "try__foot"), el("span", "", T("ex") + " " + T("own")));
    if (BIG[cur.task]) { var a = el("a", "try__big", T("big") + " →"); a.href = BIG[cur.task]; a.target = "_blank"; a.rel = "noopener"; foot.appendChild(a); }
    root.appendChild(foot);
  }

  window.addEventListener("vf:scene", function (e) { var d = e.detail || {}; cur = d.niche && d.task ? { niche: d.niche, task: d.task } : null; render(); });
  window.addEventListener("vf:lang", function () { if (cur) render(); });
  /* the task page may have been drawn before this file loaded */
  (function boot() { var c = window.PH && window.PH.ctx && window.PH.ctx(); if (c && c[0] && c[1] && /^#\/for\//.test(location.hash)) { cur = { niche: c[0], task: c[1] }; render(); } })();
  window.addEventListener("hashchange", function () { if (!/^#\/for\/[^/]+\/[^/]+/.test(location.hash)) { cur = null; if (root) { root.hidden = true; root.innerHTML = ""; } } });
})();
