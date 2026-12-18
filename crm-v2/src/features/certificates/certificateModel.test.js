import { describe, expect, it } from 'vitest';
import { cardSummary, filterRows, isCertificate, isRequest, looksLikeIdCode, maskName, maskNumber, missingCertificates, normalizeCertificate, recordOf, requestMessage, resultFigures, resultRows, totalOf, validateCertificate, validatePdf, yearLevelCounts } from './certificateModel.js';
import { buildExport, buildReportPdf, exportable } from './certificateReport.js';
import { createPdf, winAnsi } from './simplePdf.js';
import { crc32, createZip } from './simpleZip.js';

const file = { path: 'student-certificates/s1/c1-1.pdf', name: 'tunnistus.pdf', size: 2000, uploadedAt: '2026-12-02T10:00:00Z' };
const cert = (patch = {}) => normalizeCertificate(patch.id || 'c1', {
  studentId: 's1', studentName: 'Õppija Üks', exam: 'harno', level: 'B1', levelBefore: 'A2', examDate: '2026-11-14',
  scores: { listening: 19, reading: 21, writing: 16, speaking: 18 }, certificateNo: 'B1-2026-000041', verified: true,
  consent: { given: true, date: '2026-12-03', source: 'email' }, file, ...patch,
});
const course = { id: 'k1', title: 'A2→B1 õhtune rühm', curriculum: 'B1', status: 'finished', startDate: '2026-02-01', endDate: '2026-06-20', participants: [{ studentId: 's1', name: 'Õppija Üks' }, { studentId: 's2', name: 'Õppija Kaks' }] };
const lessons = [
  { studentId: 's1', date: '2026-03-01', status: 'Toimunud', duration: 90 },
  { studentId: 's1', date: '2026-03-08', status: 'Toimunud', duration: 90 },
  { studentId: 's1', date: '2026-03-15', status: 'Puudus_eta', duration: 90 },
  { studentId: 's1', date: '2026-12-01', status: 'Toimunud', duration: 90 },
];

describe('certificate model', () => {
  it('normalizes a record, adds up the four skills and keeps no unknown fields', () => {
    const item = cert({ personalCode: '39001010000', extra: 1 });
    expect(totalOf(item)).toBe(74);
    expect(recordOf(item)).not.toHaveProperty('personalCode');
    expect(recordOf(item)).not.toHaveProperty('id');
    expect(recordOf(item).total).toBe(74);
    expect(normalizeCertificate('x', { scores: { listening: 30 }, level: 'C2', exam: 'nope' })).toMatchObject({ exam: 'harno', level: '', scores: { listening: -1 } });
  });

  it('validates the record: date, level, points, consent and never a personal identification code', () => {
    const base = { ...cert(), scores: { listening: '19', reading: '21', writing: '16', speaking: '18' } };
    expect(validateCertificate(base)).toBe('');
    expect(validateCertificate({ ...base, file: null })).toBe('Lisa tunnistuse PDF-fail.');
    expect(validateCertificate({ ...base, file: null }, { hasFile: true })).toBe('');
    expect(validateCertificate({ ...base, examDate: '' })).toBe('Vali eksami kuupäev.');
    expect(validateCertificate({ ...base, scores: { ...base.scores, reading: '31' } })).toMatch(/0–25/);
    expect(validateCertificate({ ...base, certificateNo: '49001010000' })).toMatch(/Isikukoodi/);
    expect(validateCertificate({ ...base, consent: { given: true, date: '', source: 'email' } })).toMatch(/Nõusoleku/);
    expect(looksLikeIdCode('B1-2026-000041')).toBe(false);
    expect(looksLikeIdCode('isikukood 38001010000')).toBe(true);
  });

  it('takes a PDF only, up to 10 MB', () => {
    expect(validatePdf({ name: 'a.pdf', type: 'application/pdf', size: 10 })).toBe('');
    expect(validatePdf({ name: 'a.jpg', type: 'image/jpeg', size: 10 })).toMatch(/Ainult PDF/);
    expect(validatePdf({ name: 'a.pdf', type: 'application/pdf', size: 11 * 1024 * 1024 })).toMatch(/10 MB/);
    expect(validatePdf({ name: 'a.pdf', type: 'application/pdf', size: 10 }, 'GIF89')).toMatch(/ei ole PDF/);
  });

  it('masks names and numbers on screen', () => {
    expect(maskName('Anna Maria Kask')).toBe('Anna K.');
    expect(maskName('Anna')).toBe('Anna');
    expect(maskNumber('B1-2026-000041')).toBe('B1-2026-••••41');
  });

  it('tells a request record from a certificate and sums up the card', () => {
    const request = normalizeCertificate('r1', { studentId: 's1', requestedAt: '2026-12-18T10:00:00Z' });
    expect(isRequest(request)).toBe(true);
    expect(isCertificate(request)).toBe(false);
    expect(cardSummary([cert(), cert({ id: 'c2', level: 'A2', consent: {} }), request])).toEqual({ count: 2, highest: 'B1', consentDate: '2026-12-03', consent: true });
  });

  it('builds result rows with the course and the hours before the exam, filters and counts per year × level', () => {
    const rows = resultRows([cert(), cert({ id: 'c2', studentId: 's3', exam: 'grade9', level: 'B1', examDate: '2025-06-01', verified: false, consent: {} })], { courses: [course], lessons, students: [{ id: 's1', name: 'Õppija Üks' }] });
    expect(rows[0]).toMatchObject({ name: 'Õppija Üks', courseTitle: 'A2→B1 õhtune rühm', hours: 4, total: 74 });
    expect(filterRows(rows, { year: '2026', level: '', course: '', verified: '' })).toHaveLength(1);
    expect(filterRows(rows, { year: '', level: '', course: 'none', verified: '' })).toHaveLength(1);
    expect(filterRows(rows, { year: '', level: '', course: '', verified: 'no' })[0].certificate.id).toBe('c2');
    expect(yearLevelCounts(rows)).toEqual([{ year: '2026', A2: 0, B1: 1, B2: 0, C1: 0, school: 0, total: 1 }, { year: '2025', A2: 0, B1: 1, B2: 0, C1: 0, school: 1, total: 1 }]);
    expect(resultFigures(rows)).toEqual({ passed: 2, verified: 1, consent: 1, hours: 4 });
  });

  it('lists who finished a course or left with a level goal and has no certificate, with the pending request', () => {
    const request = normalizeCertificate('r2', { studentId: 's2', requestedAt: '2026-12-10T10:00:00Z' });
    const students = [
      { id: 's2', name: 'Õppija Kaks', active: true },
      { id: 's4', name: 'Õppija Neli', active: false, targetLevel: 'B2', archivedAt: '2026-05-02T10:00:00Z' },
      { id: 's5', name: 'Õppija Viis', active: false, targetLevel: 'B2', archivedAt: '2022-05-02T10:00:00Z' },
      { id: 's6', name: 'Õppija Kuus', active: false, targetLevel: '' , archivedAt: '2026-05-02T10:00:00Z' },
    ];
    const missing = missingCertificates({ certificates: [cert(), request], courses: [course], students, today: '2026-12-18' });
    expect(missing.map((item) => item.studentId)).toEqual(['s2', 's4']);
    expect(missing[0]).toMatchObject({ level: 'B1', line: 'A2→B1 õhtune rühm · lõpetas 06.2026' });
    expect(missing[0].request.id).toBe('r2');
    expect(missing[1].line).toBe('lahkus 05.2026 · sihttase B2');
  });

  it('the request message asks for a PDF in Estonian and Russian with the school contacts and the consent word', () => {
    const { et, ru, text } = requestMessage({ name: 'Õppija Kaks', level: 'B1' });
    expect(et).toMatch(/^Tere, Õppija!/);
    expect(et).toContain('PDF-failina (mitte foto)');
    expect(et).toContain('eis.ekk.edu.ee');
    expect(et).toContain('„Nõustun”');
    expect(ru).toContain('в формате PDF (не фото)');
    expect(ru).toContain('«Согласен»');
    expect(text).toContain('info@epkoolitus.ee');
    expect(text).toContain('+372 5434 4155');
  });
});

describe('report files', () => {
  it('writes a valid PDF with Estonian letters in WinAnsi', () => {
    expect(winAnsi('õäöüšž→')).toBe('\u00f5\u00e4\u00f6\u00fc\u009a\u009e->');
    const bytes = createPdf({ title: 'Proov' }).addPage().text(40, 40, 'Tere (õpilane)').bytes();
    const text = String.fromCharCode(...bytes);
    expect(text.startsWith('%PDF-1.4')).toBe(true);
    expect(text).toContain('(Tere \\(\u00f5pilane\\)) Tj');
    expect(text.trimEnd().endsWith('%%EOF')).toBe(true);
    const xref = Number(text.match(/startxref\n(\d+)/)[1]);
    expect(text.slice(xref, xref + 4)).toBe('xref');
  });

  it('writes a stored ZIP with the right checksums', () => {
    expect(crc32(new globalThis.TextEncoder().encode('123456789'))).toBe(0xcbf43926);
    const zip = createZip([{ name: 'a.pdf', bytes: new Uint8Array([1, 2, 3]) }]);
    expect([...zip.slice(0, 4)]).toEqual([0x50, 0x4b, 0x03, 0x04]);
    expect([...zip.slice(-22, -18)]).toEqual([0x50, 0x4b, 0x05, 0x06]);
  });

  it('exports only certificates with consent and a file; Töötukassa has the full name, the licence appendix the masked one', async () => {
    const rows = resultRows([cert(), cert({ id: 'c2', studentId: 's3', studentName: 'Õppija Kolm', consent: {} })], { courses: [course], lessons });
    expect(exportable(rows)).toHaveLength(1);
    const full = String.fromCharCode(...buildReportPdf('tootukassa', exportable(rows), { today: '2026-12-18' }));
    expect(full).toContain(winAnsi('Õppija Üks'));
    const masked = String.fromCharCode(...buildReportPdf('tegevusluba', exportable(rows), { today: '2026-12-18' }));
    expect(masked).toContain(winAnsi('Õppija Ü.'));
    expect(masked).not.toContain(winAnsi('Õppija Üks'));
    const readFile = async () => new Uint8Array([37, 80, 68, 70]);
    const result = await buildExport('tootukassa', rows, { readFile, today: '2026-12-18', year: '2026' });
    expect(result.count).toBe(1);
    expect(result.failed).toEqual([]);
    const names = String.fromCharCode(...result.zip);
    expect(names).toContain('00_Tootukassa_2026_2026-12-18.pdf');
    expect(names).toContain('01_Oppija_Uks_B1_2026-11-14.pdf');
  });
});
