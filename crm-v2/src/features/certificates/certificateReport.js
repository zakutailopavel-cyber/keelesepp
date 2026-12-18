import { EXAM_SHORT, asciiName, dateEt, maskName, resultFigures, yearLevelCounts } from './certificateModel.js';
import { PAGE, createPdf, fit } from './simplePdf.js';
import { createZip } from './simpleZip.js';

// The two exports of „Tulemused” (docs/STUDENT_CERTIFICATES.md): a one-table PDF summary and a ZIP with the
// certificate PDFs. Only certificates with the learner's consent AND a file go in. Töötukassa gets the full name,
// the licence appendix the masked one („Anna K.”).
export const EXPORTS = {
  tootukassa: { title: 'Sooritatud riigieksamid — aruanne Töötukassale', file: 'Tootukassa', fullName: true },
  tegevusluba: { title: 'Sooritatud riigieksamid — tegevusloa taotluse lisa', file: 'Tegevusloa_lisa', fullName: false },
};
export const SCHOOL = 'E&P Koolituskeskus OÜ (KeeleSepp)';
const BLUE = '#1f4fe0';
const INK = '#111111';
const MUTED = '#5b6270';
const LINE = '#d7dbe3';

export const exportable = (rows) => rows.filter((row) => row.certificate.consent.given && row.certificate.file);

const COLUMNS = [
  ['Nr', 22], ['Õppija', 92], ['Meie kursus', 98], ['Ak t', 30], ['Tase', 50], ['Eksam', 56], ['Punktid', 44], ['Kuupäev', 52], ['Tunnistuse nr', 70],
];

export function buildReportPdf(kind, rows, { filtersLine = '', today = '' } = {}) {
  const spec = EXPORTS[kind];
  const pdf = createPdf({ title: spec.title });
  const margin = 40;
  const figures = resultFigures(rows);
  let y = 0;
  const header = (first) => {
    pdf.addPage();
    pdf.rect(0, 0, PAGE.width, 6, { fill: BLUE });
    y = 44;
    if (first) {
      pdf.text(margin, y, SCHOOL, { size: 9, bold: true, color: BLUE }); y += 22;
      pdf.text(margin, y, spec.title, { size: 16, bold: true, color: INK }); y += 18;
      pdf.text(margin, y, `${filtersLine}${filtersLine ? ' · ' : ''}koostatud ${dateEt(today)}`, { size: 9, color: MUTED }); y += 26;
      const boxes = [['Sooritatud eksameid', figures.passed], ['Kontrollitud Harno registrist', figures.verified], ['Õppetunde meie juures (ak t)', figures.hours]];
      const width = (PAGE.width - margin * 2 - 20) / 3;
      boxes.forEach(([label, value], index) => {
        const x = margin + index * (width + 10);
        pdf.rect(x, y, width, 46, { fill: '#eef2fd' });
        pdf.text(x + 10, y + 16, label, { size: 8, color: MUTED });
        pdf.text(x + 10, y + 36, String(value), { size: 16, bold: true, color: INK });
      });
      y += 66;
      const counts = yearLevelCounts(rows);
      if (counts.length) {
        pdf.text(margin, y, 'Aasta ja tase', { size: 10, bold: true }); y += 14;
        const cols = [['Aasta', 60], ['A2', 50], ['B1', 50], ['B2', 50], ['C1', 50], ['neist kooli eksam', 100], ['Kokku', 50]];
        let x = margin;
        cols.forEach(([label, w]) => { pdf.text(x, y, label, { size: 8, bold: true, color: MUTED }); x += w; });
        y += 6; pdf.line(margin, y, margin + 410, y, { color: LINE }); y += 12;
        counts.forEach((row) => {
          x = margin;
          [row.year, row.A2, row.B1, row.B2, row.C1, row.school, row.total].forEach((value, index) => { pdf.text(x, y, String(value), { size: 9, bold: index === 6 }); x += cols[index][1]; });
          y += 14;
        });
        y += 12;
      }
    } else {
      pdf.text(margin, y, `${spec.title} (järg)`, { size: 9, color: MUTED }); y += 20;
    }
    let x = margin;
    COLUMNS.forEach(([label, w]) => { pdf.text(x, y, label, { size: 8, bold: true, color: MUTED }); x += w; });
    y += 6; pdf.line(margin, y, PAGE.width - margin, y, { color: INK, width: 0.8 }); y += 13;
  };
  header(true);
  if (!rows.length) { pdf.text(margin, y + 4, 'Valitud tingimustel nõusolekuga tunnistusi ei ole.', { size: 10, color: MUTED }); }
  rows.forEach((row, index) => {
    if (y > PAGE.height - 70) header(false);
    const item = row.certificate;
    const cells = [
      String(index + 1),
      spec.fullName ? row.name : maskName(row.name),
      row.courseTitle || '—',
      row.hours ? String(row.hours) : '—',
      `${item.levelBefore || '?'} → ${item.level || '?'}`,
      EXAM_SHORT[item.exam],
      row.total >= 0 ? `${row.total}/${item.maxTotal}` : '—',
      dateEt(item.examDate),
      item.certificateNo || '—',
    ];
    let x = margin;
    cells.forEach((value, at) => { pdf.text(x, y, fit(value, COLUMNS[at][1] - 4, 8.5), { size: 8.5, bold: at === 1 }); x += COLUMNS[at][1]; });
    y += 5; pdf.line(margin, y, PAGE.width - margin, y, { color: LINE }); y += 12;
  });
  y += 10;
  if (y > PAGE.height - 70) header(false);
  const note = [
    `Kontrollitud Harno registrist: ${figures.verified} / ${figures.passed}. Kõigil õppijatel on kirjalik nõusolek tunnistuse kasutamiseks (e-post, WhatsApp või allkiri).`,
    'Tunnistuste koopiad (PDF) on kaasas ZIP-failis. Isikukoodi aruandes ei ole.',
  ];
  note.forEach((line) => { pdf.text(margin, y, fit(line, PAGE.width - margin * 2, 8), { size: 8, color: MUTED }); y += 12; });
  return pdf.bytes();
}

export const reportFileName = (kind, year, today) => `${EXPORTS[kind].file}_${year || 'koik'}_${today}.pdf`;
export const certificateFileName = (row, index) => `${String(index + 1).padStart(2, '0')}_${asciiName(row.name)}_${row.certificate.level || 'muu'}_${row.certificate.examDate}.pdf`;

// rows → { pdf, zip } (Uint8Arrays); readFile(certificate) → Uint8Array of its PDF
export async function buildExport(kind, rows, { readFile, filtersLine = '', today = '', year = '' }) {
  const chosen = exportable(rows);
  const pdf = buildReportPdf(kind, chosen, { filtersLine, today });
  const files = [{ name: `00_${reportFileName(kind, year, today)}`, bytes: pdf }];
  const failed = [];
  for (const [index, row] of chosen.entries()) {
    try { files.push({ name: certificateFileName(row, index), bytes: await readFile(row.certificate) }); } catch { failed.push(row.name); }
  }
  return { pdf, zip: createZip(files), count: chosen.length, failed };
}
