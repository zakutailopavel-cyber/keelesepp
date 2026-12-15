// „Uudised” (owner 2026-12-13): the long news articles live in the CRM code, not in Firestore — an announcement stores
// only `articleId`. Each article downloads when opened (its own chunk); it is shown only inside the cabinet
// (/uudised/<announcementId>) to the learners and parents the announcement reaches, plus a staff preview.
export const ARTICLES = Object.freeze({
  'jaanuar-2027': Object.freeze({
    id: 'jaanuar-2027',
    title: Object.freeze({ et: 'Mis muutub jaanuarist 2027', ru: 'Что меняется с января 2027' }),
    date: '2026-12-13',
    // „Tingimused 2027”: the staff preview shows the payer's agreement box (whether it is asked is set on the announcement)
    consent: true,
    load: () => import('./jaanuar2027.jsx'),
  }),
});

export const articleOf = (id) => (Object.hasOwn(ARTICLES, id || '') ? ARTICLES[id] : null);
export const articleList = () => Object.values(ARTICLES);
