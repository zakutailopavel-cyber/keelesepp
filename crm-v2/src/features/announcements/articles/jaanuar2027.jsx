import { useEffect, useState } from 'react';
import { LESSONS_PER_MONTH, familyTotal } from './familyDiscount.js';
import { loadNewsFonts } from './newsFonts.js';
import './newsArticle.css';

// „Mis muutub jaanuarist 2027” (owner 2026-12-13, mock-up A): the January 2027 news for parents and students, ET + RU.
// The Russian text is the administrator's digest with the owner's corrections; the Estonian one is its translation.
// Owner: paying after every lesson (cash) is NOT announced — only the monthly package, the invoice to the parent's
// e-mail and the 10th as the due day. Owner 2026-12-13 also decided the four open questions of the digest: the trial
// lesson is free only when the student did not like it and does not continue; A1–A2 is 25 € (not „from 25 €”); the
// personal prices used so far end on 1.01.2027 (replaced by the multi-course discount — no amounts named here, other
// families' prices are not theirs to read); the teacher writes a note after every lesson.

const PRICES = [
  { key: 'a', level: 'A1 · A2', price: 25 },
  { key: 'b', level: 'B1 · B2', price: 30, dark: true },
  { key: 'c', level: 'C1 · emakeel', price: 35 },
];
const TEXT = {
  ru: {
    kicker: 'Новости школы',
    h1: ['Что меняется', 'с января.'],
    lead: 'Новые цены и скидки, оплата и пропуски, учебная система, новый преподаватель и набор групп.',
    hand: 'прочитайте — 3 минуты ↓',
    artAlt: 'Ученица знакомится с администратором школы у стойки',
    s1: {
      ey: '01 · Цены с 1 января', h: 'Новые цены за 60 минут',
      sub: 'С 1 января 2027 года мы повышаем стоимость индивидуальных занятий. Новые тарифы действуют для всех учеников, включая тех, кто уже занимается у нас. Это стоимость 60 минут, выделенных на ученика в расписании; сам урок обычно длится 50–55 минут. Цены групп — в объявлении о наборе.',
      per: '/ 60 мин', c1: 'C1 и эстонский как родной язык',
      old: 'Индивидуальные льготные цены, которые действовали до сих пор, заканчиваются 31 декабря 2026 года — с 1 января их заменяет скидка за несколько курсов.',
    },
    s2: {
      ey: '02 · Скидки', h: 'Несколько курсов — дешевле',
      sub: 'Если один плательщик оплачивает два курса — скидка 10 % на оба курса, три и более — 20 % на все его курсы. Например, один ребёнок на двух курсах или двое детей.',
      pick: 'Отметьте курсы семьи', course: 'Курс', level: 'Уровень курса',
      lessons: `${LESSONS_PER_MONTH} урока в месяц на каждый курс`, discount: 'скидка', none: 'без скидки',
      saved: (sum) => `экономия ${sum} € в месяц`, hint: 'отметьте 2 курса — будет скидка',
      note: 'Пример. Сумма в счёте зависит от числа уроков в месяце.',
    },
    s3: {
      ey: '03 · Оплата и пропуски', h: 'Пакет на месяц. Деньги не пропадают.',
      sub: 'Счёт за уроки месяца приходит на почту родителя в начале месяца, срок оплаты — до 10-го числа.',
      trial: 'Пробный урок: если ученику не понравилось и он не продолжает — урок бесплатный; если продолжает — оплачивается по полной стоимости.',
      pick: 'Что случилось? Нажмите:', todo: 'Что делать',
      cases: [
        { icon: '📅', h: 'Предупредили за 24 часа', p: 'Не оплачивается. Сумма остаётся на балансе и переходит на следующий месяц.', todo: 'Нажмите «Ei saa tulla?» рядом с уроком в кабинете или напишите Алексею — не позже чем за 24 часа до урока.' },
        { icon: '🤒', h: 'Внезапная болезнь или форс-мажор', p: 'Не оплачивается. Напишите Алексею, как только сможете.', todo: 'Напишите Алексею, как только сможете, — урок не будет оплачен.' },
        { icon: '🚫', h: 'Не предупредили или поздно', p: 'Оплачивается как проведённый урок — списывается с баланса.', todo: 'Урок оплачивается. В следующий раз предупредите за 24 часа — и деньги останутся на балансе.', dark: true },
      ],
      hand: 'Предупредить — Алексею или кнопкой «Ei saa tulla?» в кабинете',
    },
    s4: {
      ey: '04 · Учебная система', h: 'Урок заканчивается. Учёба — нет.',
      sub: 'Наша учебная система готова к запуску: онлайн-уроки, домашние задания и тесты — для занятий и самостоятельной практики. Всё об учёбе — в одном кабинете.',
      note: 'После каждого урока учитель отмечает тему и оставляет короткий комментарий — его видно в кабинете родителя.',
      where: 'Где найти',
      cards: [
        { icon: '🎥', h: 'Онлайн-урок с доской', p: 'Прямо в браузере — без программ и ссылок в мессенджерах.', where: 'Когда урок начинается, приглашение появляется в кабинете.' },
        { icon: '📝', h: 'Задания и тесты', p: 'Лист к каждому уроку, учитель проверяет онлайн.', where: 'Меню → «Ülesanded».' },
        { icon: '🔁', h: 'Harjuta · 10 минут в день', p: 'Повторение слов и грамматики пройденных уроков. Бесплатно весь период обучения.', where: 'Кабинет ученика → «Harjuta».' },
        { icon: '🐾', h: 'Кабинет ученика', p: 'Задания, тесты, ежедневная тренировка и питомец, которого ученик растит своими занятиями.', where: 'Ученик входит со своим аккаунтом. Маленький ребёнок может заниматься вместе с родителем.' },
        { icon: '👨‍👩‍👧', h: 'Кабинет родителя', p: 'Расписание и уроки ребёнка, темы и заметки учителя, доски с уроков, выученные слова и счета.', where: 'Меню → «Minu pere».' },
        { icon: '🕒', h: 'Удобное время', p: 'Отмечаете свободные часы — подбираем расписание с учётом ваших возможностей.', where: 'Школа попросит отметить часы в кабинете.' },
      ],
    },
    s5: {
      ey: '05 · Что ещё нового', h: 'Команда растёт',
      items: [
        { when: 'Январь', h: 'Новый преподаватель', p: 'Онлайн-уроки C1 и emakeel — эстонский как родной язык.' },
        { when: 'Конец янв. — февр.', h: 'Набор новых групп', p: 'Направления, уровни и цены сообщим отдельно.' },
        { when: 'Январь', h: 'Инструкция по кабинету', p: 'Пришлём отдельно.' },
      ],
    },
    contact: {
      h: 'Вопросы? Алексей поможет.', topics: 'Оплата и счета, скидки, расписание, запись, пропуски',
      ways: 'Telegram, WhatsApp или звонок', initial: 'А',
    },
    read: 'Прочитано', readAt: (date) => `Прочитано ${date}`, retry: 'Не удалось отметить — нажмите ещё раз', preview: 'Предпросмотр',
    previewNote: 'Предпросмотр для сотрудников: так новость увидят ученики и родители, которым она отправлена.',
  },
  et: {
    kicker: 'Kooli uudised',
    h1: ['Mis muutub', 'jaanuarist.'],
    lead: 'Uued hinnad ja soodustused, maksmine ja puudumised, õppesüsteem, uus õpetaja ja uued rühmad.',
    hand: 'lugemiseks 3 minutit ↓',
    artAlt: 'Õpilane tutvub kooli administraatoriga leti juures',
    s1: {
      ey: '01 · Hinnad alates 1. jaanuarist', h: 'Uued hinnad 60 minuti eest',
      sub: 'Alates 1. jaanuarist 2027 muutuvad individuaaltundide hinnad. Uued hinnad kehtivad kõigile õpilastele, ka neile, kes juba meil õpivad. Hind on 60 minuti eest, mis on õpilasele tunniplaanis broneeritud; tund ise kestab tavaliselt 50–55 minutit. Rühmade hinnad on rühmade kuulutuses.',
      per: '/ 60 min', c1: 'C1 ja eesti keel emakeelena',
      old: 'Senised isiklikud soodushinnad kehtivad kuni 31. detsembrini 2026 — alates 1. jaanuarist asendab need mitme kursuse soodustus.',
    },
    s2: {
      ey: '02 · Soodustused', h: 'Mitu kursust — soodsam',
      sub: 'Kui üks maksja maksab kahe kursuse eest, on soodustus 10 % mõlemalt kursuselt, kolme või enama kursuse eest 20 % kõigilt kursustelt. Näiteks üks laps kahel kursusel või kaks last.',
      pick: 'Märkige pere kursused', course: 'Kursus', level: 'Kursuse tase',
      lessons: `${LESSONS_PER_MONTH} tundi kuus iga kursuse kohta`, discount: 'soodustus', none: 'soodustuseta',
      saved: (sum) => `säästate ${sum} € kuus`, hint: 'märkige 2 kursust — tuleb soodustus',
      note: 'Näide. Arve summa sõltub kuu tundide arvust.',
    },
    s3: {
      ey: '03 · Maksmine ja puudumised', h: 'Kuupakett. Raha ei kao.',
      sub: 'Kuu tundide arve tuleb lapsevanema e-postile kuu alguses, maksetähtaeg on kuu 10. kuupäev.',
      trial: 'Proovitund: kui õpilasele ei meeldinud ja ta ei jätka, on tund tasuta; kui ta jätkab, makstakse proovitunni eest täishind.',
      pick: 'Mis juhtus? Vajutage:', todo: 'Mida teha',
      cases: [
        { icon: '📅', h: 'Teatasite 24 tundi ette', p: 'Maksta ei ole vaja. Summa jääb saldole ja läheb järgmisse kuusse.', todo: 'Vajutage kabinetis tunni juures „Ei saa tulla?” või kirjutage Alekseile — hiljemalt 24 tundi enne tundi.' },
        { icon: '🤒', h: 'Äkiline haigus või vääramatu jõud', p: 'Maksta ei ole vaja. Kirjutage Alekseile niipea, kui saate.', todo: 'Kirjutage Alekseile niipea, kui saate — tunni eest ei maksa.' },
        { icon: '🚫', h: 'Ei teatanud või teatasite hilja', p: 'Tund loetakse toimunuks ja arvestatakse saldost maha.', todo: 'Tund on tasuline. Järgmisel korral teatage 24 tundi ette — siis jääb raha saldole.', dark: true },
      ],
      hand: 'Teatage Alekseile või nupuga „Ei saa tulla?” kabinetis',
    },
    s4: {
      ey: '04 · Õppesüsteem', h: 'Tund lõpeb. Õppimine — mitte.',
      sub: 'Meie õppesüsteem on valmis: veebitunnid, kodutööd ja testid — tundideks ja iseseisvaks harjutamiseks. Kõik õppimisest ühes kabinetis.',
      note: 'Pärast iga tundi märgib õpetaja teema ja kirjutab lühikese kommentaari — see on näha lapsevanema kabinetis.',
      where: 'Kust leida',
      cards: [
        { icon: '🎥', h: 'Veebitund tahvliga', p: 'Otse brauseris — ilma programmide ja messengeri linkideta.', where: 'Kui tund algab, ilmub kutse kabinetti.' },
        { icon: '📝', h: 'Ülesanded ja testid', p: 'Leht igaks tunniks, õpetaja kontrollib veebis.', where: 'Menüü → „Ülesanded”.' },
        { icon: '🔁', h: 'Harjuta · 10 minutit päevas', p: 'Läbitud tundide sõnade ja grammatika kordamine. Tasuta kogu õppimise aja.', where: 'Õpilase kabinet → „Harjuta”.' },
        { icon: '🐾', h: 'Õpilase kabinet', p: 'Ülesanded, testid, igapäevane harjutus ja lemmik, keda õpilane oma õppimisega kasvatab.', where: 'Õpilane logib sisse oma kontoga. Väike laps võib õppida koos vanemaga.' },
        { icon: '👨‍👩‍👧', h: 'Lapsevanema kabinet', p: 'Lapse tunniplaan ja tunnid, õpetaja teemad ja märkmed, tundide tahvlid, õpitud sõnad ja arved.', where: 'Menüü → „Minu pere”.' },
        { icon: '🕒', h: 'Sobivad ajad', p: 'Märgite vabad tunnid — teeme tunniplaani nende järgi.', where: 'Kool palub ajad kabinetis märkida.' },
      ],
    },
    s5: {
      ey: '05 · Mis veel uut', h: 'Meeskond kasvab',
      items: [
        { when: 'Jaanuar', h: 'Uus õpetaja', p: 'Veebitunnid C1 ja emakeel — eesti keel emakeelena.' },
        { when: 'Jaan. lõpp — veebr.', h: 'Uued rühmad', p: 'Suunad, tasemed ja hinnad teatame eraldi.' },
        { when: 'Jaanuar', h: 'Kabineti juhend', p: 'Saadame eraldi.' },
      ],
    },
    contact: {
      h: 'Küsimusi? Aleksei aitab.', topics: 'Maksed ja arved, soodustused, tunniplaan, registreerimine, puudumised',
      ways: 'Telegram, WhatsApp või kõne', initial: 'A',
    },
    read: 'Loetud', readAt: (date) => `Loetud ${date}`, retry: 'Märkimine ei õnnestunud — vajutage uuesti', preview: 'Eelvaade',
    previewNote: 'Eelvaade töötajale: nii näevad uudist õpilased ja vanemad, kellele see on saadetud.',
  },
};

// the administrator's contacts for questions (owner 2026-12-13: shown only inside this article)
const PHONE = '+372 5434 4155';
const PHONE_LINK = 'tel:+37254344155';
const EMAIL = 'oleksiy@epkoolitus.ee';

const shortDate = (value) => {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? date.toLocaleDateString('et-EE', { day: '2-digit', month: '2-digit' }) : '';
};
const longDate = (iso) => (iso ? iso.slice(0, 10).split('-').reverse().join('.') : '');
const euro = (value) => `${String(value).replace('.', ',')} €`;

function Calculator({ t }) {
  const [courses, setCourses] = useState([
    { id: 1, on: true, price: 30 },
    { id: 2, on: true, price: 25 },
    { id: 3, on: false, price: 25 },
    { id: 4, on: false, price: 35 },
  ]);
  const result = familyTotal(courses);
  const set = (id, patch) => setCourses((list) => list.map((course) => (course.id === id ? { ...course, ...patch } : course)));
  return (
    <div className="na-calc">
      <div className="na-calc__pick">
        <p className="na-calc__title">{t.s2.pick}</p>
        {courses.map((course) => (
          <div key={course.id} className={`na-opt ${course.on ? 'is-on' : ''}`}>
            <label className="na-opt__check">
              <input type="checkbox" checked={course.on} onChange={(event) => set(course.id, { on: event.target.checked })} />
              <span>{t.s2.course} {course.id}</span>
            </label>
            <select aria-label={`${t.s2.level} ${course.id}`} value={course.price} onChange={(event) => set(course.id, { price: Number(event.target.value) })}>
              {PRICES.map((row) => <option key={row.key} value={row.price}>{row.level} · {row.price} €</option>)}
            </select>
          </div>
        ))}
      </div>
      <div className="na-calc__result" aria-live="polite">
        <p className="na-calc__lessons">{t.s2.lessons}</p>
        <div className="na-big">{euro(result.total)}</div>
        <p>{result.discount ? <><s>{euro(result.full)}</s> · {t.s2.discount} −{result.discount} %</> : t.s2.none}</p>
        <p className="na-hand na-hand--light">{result.discount ? t.s2.saved(String(result.saved).replace('.', ',')) : t.s2.hint}</p>
        <p className="na-calc__note">{t.s2.note}</p>
      </div>
    </div>
  );
}

function Situations({ t }) {
  const [open, setOpen] = useState(0);
  const chosen = t.s3.cases[open];
  return (
    <>
      <p className="na-pick">{t.s3.pick}</p>
      <div className="na-steps" role="group" aria-label={t.s3.pick}>
        {t.s3.cases.map((item, index) => (
          <button key={item.h} type="button" aria-pressed={open === index} className={open === index ? 'is-on' : ''} onClick={() => setOpen(index)}>
            <span className="na-steps__icon" aria-hidden="true">{item.icon}</span>
            <strong>{item.h}</strong>
            <span>{item.p}</span>
          </button>
        ))}
      </div>
      <p className={`na-todo ${chosen.dark ? 'is-dark' : ''}`} aria-live="polite"><strong>{t.s3.todo}:</strong> {chosen.todo}</p>
    </>
  );
}

function SystemCards({ t }) {
  const [open, setOpen] = useState(-1);
  return (
    <div className="na-fe">
      {t.s4.cards.map((card, index) => (
        <button key={card.h} type="button" aria-expanded={open === index} className={open === index ? 'is-on' : ''} onClick={() => setOpen(open === index ? -1 : index)}>
          <i aria-hidden="true">{card.icon}</i>
          <strong>{card.h}</strong>
          <span>{card.p}</span>
          {open === index ? <em>{t.s4.where}: {card.where}</em> : <small>{t.s4.where} ›</small>}
        </button>
      ))}
    </div>
  );
}

export default function Jaanuar2027({ lang = 'ru', preview = false, date = '2026-12-13', read = {}, onRead, extra = null }) {
  useEffect(() => { loadNewsFonts(); }, []);
  const t = TEXT[lang] || TEXT.ru;
  const readDate = shortDate(read.at);
  return (
    <article className="na" lang={lang}>
      {preview ? <p className="na-preview-note">{t.previewNote}</p> : null}
      <section className="na-hero">
        <div className="na-w na-hero__grid">
          <div>
            <span className="na-kick"><i aria-hidden="true">✦</i>{t.kicker} · {longDate(date)}</span>
            <h1 className="na-d">{t.h1[0]} <em>{t.h1[1]}</em></h1>
            <p className="na-lead">{t.lead}</p>
            <p className="na-hand na-hand--big">{t.hand}</p>
          </div>
          <div className="na-art"><img src="/news-art/jaanuar-2027.webp" alt={t.artAlt} width="1600" height="1067" /><span className="na-art__tag">2027 · KeeleSepp</span></div>
        </div>
      </section>

      <section className="na-sec">
        <div className="na-w">
          <span className="na-ey">{t.s1.ey}</span>
          <h2 className="na-d">{t.s1.h}</h2>
          <p className="na-sub">{t.s1.sub}</p>
          <div className="na-pr">
            {PRICES.map((row) => (
              <div key={row.key} className={`na-pc ${row.dark ? 'is-dark' : ''}`}>
                <span className="na-ey na-ey--inherit">{row.level}</span>
                <b>{row.price} €<small> {t.s1.per}</small></b>
                {row.key === 'c' ? <span className="na-pc__note">{t.s1.c1}</span> : null}
              </div>
            ))}
          </div>
          <p className="na-sub na-sub--after">{t.s1.old}</p>
        </div>
      </section>

      <section className="na-sec na-sec--tight">
        <div className="na-w">
          <span className="na-ey">{t.s2.ey}</span>
          <h2 className="na-d">{t.s2.h}</h2>
          <p className="na-sub">{t.s2.sub}</p>
          <Calculator t={t} />
        </div>
      </section>

      <section className="na-sec na-sec--soft">
        <div className="na-w">
          <span className="na-ey">{t.s3.ey}</span>
          <h2 className="na-d">{t.s3.h}</h2>
          <p className="na-sub">{t.s3.sub}</p>
          <p className="na-sub">{t.s3.trial}</p>
          <Situations t={t} />
          <p className="na-hand na-hand--mid">{t.s3.hand}</p>
        </div>
      </section>

      <section className="na-dark">
        <div className="na-w">
          <span className="na-ey">{t.s4.ey}</span>
          <h2 className="na-d">{t.s4.h}</h2>
          <p className="na-sub">{t.s4.sub}</p>
          <p className="na-sub">{t.s4.note}</p>
          <SystemCards t={t} />
        </div>
      </section>

      <section className="na-sec">
        <div className="na-w">
          <span className="na-ey">{t.s5.ey}</span>
          <h2 className="na-d">{t.s5.h}</h2>
          <div className="na-tl">
            {t.s5.items.map((item) => (
              <div key={item.h}><span className="na-ey">{item.when}</span><h3>{item.h}</h3><p>{item.p}</p></div>
            ))}
          </div>
        </div>
      </section>

      <div className="na-w na-end">
        {extra}
        <div className="na-cta">
          <div className="na-av" aria-hidden="true">{t.contact.initial}</div>
          <div>
            <h2 className="na-d">{t.contact.h}</h2>
            <p>{t.contact.topics}</p>
            <p className="na-cta__ways"><a href={PHONE_LINK}>{PHONE}</a> · {t.contact.ways} · <a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
          </div>
          {read.consent ? null : preview ? <span className="na-btn na-btn--light is-done">{t.preview}</span> : (
            <button type="button" className={`na-btn na-btn--light ${read.done ? 'is-done' : ''}`} disabled={read.done || read.busy || !read.available} onClick={onRead}>
              ✓ {read.done ? (readDate ? t.readAt(readDate) : t.read) : t.read}
            </button>
          )}
        </div>
        {read.failed && !read.done ? <p className="na-retry" role="alert">{t.retry}</p> : null}
      </div>
    </article>
  );
}
