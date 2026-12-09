/* KeeleSepp public site: "Broneeri esimene tund" and the level-test result go to websiteLeadApi
   (functions/website-lead-core.js). The server needs a valid e-mail and language "Eesti keel" | "Inglise keel". */
(function () {
  'use strict';
  var LEAD_URL = 'https://us-central1-keelesepp-5136b.cloudfunctions.net/websiteLeadApi';
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  // chip → what the school receives; maths and kids go as "Eesti keel" with the subject in the message
  var SUBJECTS = {
    eesti: { language: 'Eesti keel', label: 'Eesti keel' },
    inglise: { language: 'Inglise keel', label: 'Inglise keel' },
    eksam9: { language: 'Eesti keel', label: '9. klassi eesti keele eksam' },
    mata: { language: 'Eesti keel', label: 'Matemaatika 10–12' },
    lapsed: { language: 'Eesti keel', label: 'Laste vestlusklubi' }
  };
  // page language picks the visitor texts (ru/lasteklubi.html has lang="ru"); what the school receives stays Estonian
  var TEXT = document.documentElement.lang === 'ru' ? {
    required: 'Пожалуйста, напишите имя и e-mail.',
    email: 'Пожалуйста, проверьте адрес e-mail.',
    sending: 'Отправляем…',
    failed: 'Не удалось отправить. Попробуйте ещё раз или напишите нам напрямую: ',
    tooMany: 'Слишком много заявок. Попробуйте через час или напишите нам напрямую: '
  } : {
    required: 'Palun kirjuta oma nimi ja e-post.',
    email: 'Palun kontrolli e-posti aadressi.',
    sending: 'Saadan…',
    failed: 'Saatmine ebaõnnestus. Proovi uuesti või kirjuta meile otse: ',
    tooMany: 'Liiga palju päringuid. Proovi tunni aja pärast või kirjuta meile otse: '
  };

  function post(data) {
    return fetch(LEAD_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  }
  function mailLink(subject, body) {
    var a = document.createElement('a');
    a.href = 'mailto:info@epkoolitus.ee?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    a.textContent = 'info@epkoolitus.ee';
    return a;
  }

  /* the picture next to the booking form follows the chosen subject (owner 2026-12-09).
     Files: site-art/form/<file>.webp, 960×640, ≤ 120 KB. A subject without its own picture shows "default". */
  var PICS = {
    eesti: { file: 'eesti', et: 'Kaks inimest räägivad eesti keeles: „Mis su nimi on?” „Kust sa pärit oled?”', ru: 'Двое разговаривают по-эстонски: «Mis su nimi on?» «Kust sa pärit oled?»' },
    inglise: { file: 'inglise', et: 'Õppija ja õpetaja inglise keele tunnis, raamat „English”', ru: 'Ученица и преподаватель на уроке английского, книга «English»' },
    mata: { file: 'mata', et: 'Gümnaasiumiõpilane lahendab matemaatikaülesannet, tahvlil parabool', ru: 'Гимназист решает задачу по математике, на доске парабола' },
    lapsed: { file: 'lapsed', et: 'Lapsed räägivad laua taga pildikaartidega, õpetaja on nendega', ru: 'Дети разговаривают за столом с карточками, с ними учительница' },
    eksam9: { file: 'eksam9', et: 'Õpilane lahendab koos õpetajaga eksamiülesandeid', ru: 'Ученица решает экзаменационные задания вместе с преподавателем' },
    default: { file: 'default', et: 'Õpilane broneerib telefoni teel aja', ru: 'Ученик записывается на занятие по телефону' }
  };
  var picUrl = function (key) { return '/site-art/form/' + (PICS[key] || PICS.default).file + '.webp'; };

  /* booking form */
  var form = document.getElementById('lead-form');
  if (form) {
    var book = form.closest('.book');
    var img = book ? book.querySelector('img') : null;
    var picKey = null, picTimer = 0;
    var setAlt = function () {
      if (img && picKey) img.alt = (PICS[picKey] || PICS.default)[document.documentElement.lang === 'ru' ? 'ru' : 'et'];
    };
    var showPic = function (key, instant) {
      if (!img || key === picKey) return;
      var url = picUrl(key), same = img.getAttribute('src') === url;
      picKey = key;
      clearTimeout(picTimer);
      if (instant || same) { img.src = url; img.classList.remove('swap'); setAlt(); return; }
      img.classList.add('swap'); // fade out 200 ms (site.css), swap, fade back in once loaded
      picTimer = setTimeout(function () {
        var done = function () { img.classList.remove('swap'); };
        img.onload = done; img.onerror = done;
        img.src = url; setAlt();
        if (img.complete) done();
      }, 200);
    };
    var chips = form.querySelectorAll('.chips span[data-a]');
    var pick = function (chip, instant) {
      chips.forEach(function (c) { var on = c === chip; c.classList.toggle('on', on); c.setAttribute('aria-checked', on ? 'true' : 'false'); });
      showPic(chip.dataset.a, instant);
    };
    chips.forEach(function (c) {
      c.addEventListener('click', function () { pick(c); });
      c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(c); } });
    });
    var aine = new URLSearchParams(location.search).get('aine');
    var first = form.querySelector('.chips span.on');
    if (aine && SUBJECTS[aine]) chips.forEach(function (c) { if (c.dataset.a === aine) first = c; });
    if (first) pick(first, true);
    if (img) {
      // the in-page RU/ET switch changes <html lang>: the alt text follows it
      new MutationObserver(setAlt).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
      // after the page has drawn, fetch the other pictures so the first click swaps at once
      var preload = function () { Object.keys(PICS).forEach(function (k) { new Image().src = picUrl(k); }); };
      var later = function () { (window.requestIdleCallback || function (f) { setTimeout(f, 300); })(preload); };
      if (document.readyState === 'complete') later(); else window.addEventListener('load', later);
    }

    var $ = function (id) { return document.getElementById(id); };
    var ok = $('lf-ok'), err = $('lf-err'), btn = $('lf-send'), btnText = btn.textContent;
    var showErr = function (text, data) {
      err.textContent = text;
      if (data) {
        err.appendChild(mailLink('Päring kodulehelt: ' + data.language + ' — ' + data.name,
          'Nimi: ' + data.name + '\nE-post: ' + data.email + '\nTelefon: ' + (data.phone || '—') + '\n' + data.message));
      }
      err.hidden = false;
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      ok.hidden = true; err.hidden = true;
      var v = function (id) { return ($(id).value || '').trim(); };
      var chip = form.querySelector('.chips span.on');
      var subject = SUBJECTS[chip ? chip.dataset.a : 'eesti'] || SUBJECTS.eesti;
      var data = {
        name: v('lf-name'),
        email: v('lf-email'),
        phone: v('lf-phone'),
        language: subject.language,
        level: 'Määramata',
        message: 'Soovin õppida: ' + subject.label + '\nVeebis või klassis: ' + v('lf-format'),
        website: v('lf-website'),
        locale: document.documentElement.lang === 'ru' ? 'ru' : 'et',
        page: location.pathname,
        source: 'website-registration'
      };
      if (data.name.length < 2 || !data.email) { showErr(TEXT.required); return; }
      if (!EMAIL_RE.test(data.email)) { showErr(TEXT.email); return; }
      btn.disabled = true; btn.textContent = TEXT.sending;
      post(data).then(function (r) {
        if (r.ok) {
          ok.hidden = false;
          ['lf-name', 'lf-email', 'lf-phone'].forEach(function (id) { $(id).value = ''; });
          return;
        }
        showErr(r.status === 429 ? TEXT.tooMany : TEXT.failed, data);
      }).catch(function () { showErr(TEXT.failed, data); })
        .then(function () { btn.disabled = false; btn.textContent = btnText; });
    });
  }

  /* level test: send the result (source "level-test"), called by tasemetest.html */
  window.ksSendLevelResult = function (box, result) {
    var f = box.querySelector('form');
    if (!f) return;
    var msg = box.querySelector('.form-msg');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (f.elements.name.value || '').trim(), email = (f.elements.email.value || '').trim();
      msg.className = 'form-msg err'; msg.hidden = true;
      if (name.length < 2 || !email) { msg.textContent = TEXT.required; msg.hidden = false; return; }
      if (!EMAIL_RE.test(email)) { msg.textContent = TEXT.email; msg.hidden = false; return; }
      var data = {
        name: name, email: email, language: 'Eesti keel', level: result.level,
        message: (f.elements.message.value || '').trim(), website: (f.elements.website.value || '').trim(),
        locale: 'et', page: location.pathname, source: 'level-test',
        assessment: { diagnosticId: result.id, score: result.score, answered: result.answered, skills: { grammar: result.score } }
      };
      var b = f.querySelector('button'); b.disabled = true; b.textContent = TEXT.sending;
      post(data).then(function (r) {
        if (!r.ok) throw r;
        f.remove(); msg.className = 'form-msg ok'; msg.textContent = 'Tulemus on saadetud. Võtame ühendust ühe tööpäeva jooksul.'; msg.hidden = false;
      }).catch(function (r) {
        b.disabled = false; b.textContent = 'Saada tulemus';
        msg.textContent = (r && r.status === 429) ? TEXT.tooMany : TEXT.failed;
        msg.appendChild(mailLink('Tasemetest: ' + result.level + ' — ' + name, 'Nimi: ' + name + '\nE-post: ' + email + '\nTase: ' + result.level + ' (' + result.score + '%)'));
        msg.hidden = false;
      });
    });
  };
})();
