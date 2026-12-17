/* Design 2.0 prototype: the hero demo gets a second, B1 step (ASTRA Design 2.0 §3.5).
   Two lessons (Tue 18.00 / Sat 11.00) → the chosen one is moved → the visitor writes which time suits now and why.
   Nothing leaves the page: the text is not sent anywhere and not "understood" automatically — the visitor compares it
   with the self-check and the example. An empty answer does not count. */
(function () {
  'use strict';
  var RU = location.pathname.indexOf('/ru') === 0;
  var T = RU ? {
    start: 'Уровень выше? Задание B1 →', book: 'Записаться на первый урок →',
    pickHint: 'Выберите занятие', write: 'Напишите 1–2 предложения: какое время теперь подходит и почему.',
    ph: 'Mulle sobib …, sest …', send: 'Готово', empty: 'Ответ пустой — напишите хотя бы одно предложение.',
    check: 'Проверьте себя', crit: ['назвал(а) день и время', 'объяснил(а) почему: «sest …»', 'вежливо спросил(а): «Kas … sobiks?»'],
    ex: 'Пример', note: 'Мы не оцениваем текст автоматически: сравните сами. Ваш ответ никуда не отправляется.',
    again: 'Ещё раз', tue: 'вторник 18.00', sat: 'суббота 11.00'
  } : {
    start: 'Kõrgem tase? B1 ülesanne →', book: 'Broneeri esimene tund →',
    pickHint: 'Vali tund', write: 'Kirjuta 1–2 lauset: mis aeg sulle nüüd sobib ja miks.',
    ph: 'Mulle sobib …, sest …', send: 'Valmis', empty: 'Vastus on tühi — kirjuta vähemalt üks lause.',
    check: 'Kontrolli ise', crit: ['nimetasin päeva ja kellaaja', 'ütlesin, miks: „sest …”', 'küsisin viisakalt: „Kas … sobiks?”'],
    ex: 'Näide', note: 'Me ei hinda teksti automaatselt: võrdle ise. Sinu vastust ei saadeta kuhugi.',
    again: 'Proovi uuesti', tue: 'teisipäev 18.00', sat: 'laupäev 11.00'
  };
  var el = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  window.ksDemoEnd = function (rep, add) {
    rep.innerHTML = '';
    var go = el('button', 'b1go', T.start);
    var book = el('a', null, T.book); book.href = '#broneeri';
    rep.appendChild(go); rep.appendChild(book);
    go.onclick = function () { b1(rep, add); };
  };

  function b1(rep, add) {
    rep.innerHTML = '';
    var lvl = document.querySelector('.chat .top span:last-child'); if (lvl) lvl.textContent = RU ? 'B1 · 3 мин' : 'B1 · 3 min';
    add('Sel nädalal on kaks tundi: teisipäeval kell 18.00 ja laupäeval kell 11.00. Kumma valid?', 'them',
      RU ? 'На этой неделе два занятия: во вторник в 18.00 и в субботу в 11.00. Какое выберете?' : null);
    var row = el('div', 'b1pick'); row.setAttribute('role', 'group'); row.setAttribute('aria-label', T.pickHint);
    [['Teisipäeval kell 18.00', 'teisipäeva', 'Kas laupäeval kell 11.00 sobiks? Teisipäeval ei saa, sest töötan õhtul hilja. Laupäeva hommikul olen vaba.'],
     ['Laupäeval kell 11.00', 'laupäeva', 'Kas teisipäeval kell 18.00 sobiks? Laupäeval ei saa, sest sõidan maale. Teisipäeval lõpeb mu töö kell viis.']].forEach(function (o) {
      var b = el('button', null, o[0]);
      b.onclick = function () {
        add(o[0] + '.', 'me'); rep.innerHTML = '';
        setTimeout(function () {
          add('Kahjuks jääb ' + o[1] + ' tund ära — õpetaja on haige. Mis aeg sulle nüüd sobib ja miks?', 'them',
            RU ? 'К сожалению, занятие отменяется — преподаватель заболел. Какое время теперь подходит и почему?' : null);
          write(rep, add, o[2]);
        }, 450);
      };
      row.appendChild(b);
    });
    rep.appendChild(row);
  }

  function write(rep, add, example) {
    var f = el('form', 'b1write'); f.noValidate = true;
    var lab = el('label', null, T.write);
    var ta = el('textarea'); ta.rows = 3; ta.maxLength = 400; ta.placeholder = T.ph; ta.setAttribute('aria-describedby', 'b1err');
    lab.appendChild(ta);
    var err = el('p', 'b1err'); err.id = 'b1err'; err.setAttribute('role', 'alert'); err.hidden = true;
    var btn = el('button', null, T.send); btn.type = 'submit';
    f.appendChild(lab); f.appendChild(err); f.appendChild(btn);
    rep.innerHTML = ''; rep.appendChild(f); ta.focus({ preventScroll: true });
    f.onsubmit = function (e) {
      e.preventDefault();
      var v = ta.value.trim();
      if (!v) { err.textContent = T.empty; err.hidden = false; ta.focus(); return; }
      add(v, 'me'); rep.innerHTML = '';
      var box = el('div', 'b1check');
      box.appendChild(el('b', null, T.check));
      var ul = el('ul'); T.crit.forEach(function (c) { var li = el('li'); var cb = el('input'); cb.type = 'checkbox'; var l = el('label'); l.appendChild(cb); l.appendChild(document.createTextNode(' ' + c)); li.appendChild(l); ul.appendChild(li); });
      box.appendChild(ul);
      box.appendChild(el('b', null, T.ex));
      box.appendChild(el('p', 'b1ex', example));
      box.appendChild(el('small', null, T.note));
      var acts = el('div', 'b1acts');
      var again = el('button', null, T.again); again.onclick = function () { b1(rep, add); };
      var book = el('a', null, T.book); book.href = '#broneeri';
      book.onclick = function () { var c = document.querySelector('#lead-form .chips span[data-a="eesti"]'); if (c) c.click(); };
      acts.appendChild(again); acts.appendChild(book); box.appendChild(acts);
      rep.appendChild(box);
    };
  }

  /* the conversation scrolls inside its box: keep the newest line in view */
  var box = document.getElementById('msgs');
  if (box && window.MutationObserver) new MutationObserver(function () { box.scrollTop = box.scrollHeight; }).observe(box, { childList: true });

  /* phone: hide the sticky booking bar while a field has focus (keyboard open) */
  document.addEventListener('focusin', function (e) { if (e.target.matches('input,textarea,select')) document.body.classList.add('typing'); });
  document.addEventListener('focusout', function () { document.body.classList.remove('typing'); });
})();

// Design 2.0 „C”: the 30-second B1 task right under the first screen (no scoring, no data sent anywhere)
(function () {
  var box = document.querySelector('.hc-try'); if (!box) return;
  var say = box.querySelector('.hc-try__say');
  box.querySelectorAll('.hc-opt').forEach(function (btn) {
    btn.addEventListener('click', function () {
      box.querySelectorAll('.hc-opt').forEach(function (b) { b.classList.remove('is-ok', 'is-no'); b.removeAttribute('aria-pressed'); });
      btn.classList.add(btn.dataset.ok === '1' ? 'is-ok' : 'is-no'); btn.setAttribute('aria-pressed', 'true');
      say.textContent = btn.dataset.say || '';
    });
  });
})();
