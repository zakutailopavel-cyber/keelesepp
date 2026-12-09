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

  /* booking form */
  var form = document.getElementById('lead-form');
  if (form) {
    var chips = form.querySelectorAll('.chips span[data-a]');
    var pick = function (chip) {
      chips.forEach(function (c) { var on = c === chip; c.classList.toggle('on', on); c.setAttribute('aria-checked', on ? 'true' : 'false'); });
    };
    chips.forEach(function (c) {
      c.addEventListener('click', function () { pick(c); });
      c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(c); } });
    });
    var aine = new URLSearchParams(location.search).get('aine');
    if (aine && SUBJECTS[aine]) chips.forEach(function (c) { if (c.dataset.a === aine) pick(c); });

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
