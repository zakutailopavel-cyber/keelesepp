import { isGroupPackage, subjectBalance, tokenSubjectKey, TOKENS_LOW } from '../../services/firebase/lessonTokens.js';
import { formatsFor, subjectFormatLabel } from './directionFormat.js';
import { tracksOf } from './subjects.js';
import { isPendingTokenInvoice, packageSubjects, tokenInvoiceLines } from '../finance/packageBilling.js';

// „Tunnipaketid” on Õpilased (owner 2026-12-03, mockup 1): every card on lesson packages, one row per subject (and per
// direction when the subject is split individual / group): who pays, the teacher, lessons bought / left / held, and
// whether it needs an invoice. Admin only (the parents and students never see lessons left — owner 2026-11-02).

const COUNTED = new Set(['active', 'depleted']);
const num = (value) => Number(value) || 0;

export const PACKAGE_STATUS = {
  empty: { label: 'Otsas', tone: 'danger' },
  low: { label: 'Hakkab lõppema', tone: 'warning' },
  unpaid: { label: 'Arve tasumata', tone: 'info' },
  ok: { label: 'Korras', tone: 'success' },
};

export function packageOverviewRows({ students = [], plans = [], packages = [], owed = [], invoices = [] } = {}) {
  const planOf = new Map(plans.map((plan) => [plan.studentId || plan.id, plan]));
  const pending = invoices.filter(isPendingTokenInvoice).flatMap((invoice) => tokenInvoiceLines(invoice).map((line) => ({ ...line, invoice })));
  const rows = [];
  students.filter((student) => student.active !== false && !student.convertedToParent && !student.mergedIntoStudentId).forEach((student) => {
    const plan = planOf.get(student.id) || null;
    const subjects = packageSubjects(student, plan);
    if (!subjects.length) return;
    const own = packages.filter((item) => item.studentId === student.id && COUNTED.has(item.status));
    const owedCount = owed.filter((item) => item.studentId === student.id && item.status !== 'cleared' && item.status !== 'consumed')
      .reduce((sum, item) => sum + (num(item.credits) || 1), 0);
    const tracks = tracksOf(student);
    subjects.forEach((subject, subjectIndex) => {
      const formats = subject ? formatsFor(student, plan, subject) : ['individual'];
      formats.forEach((format, formatIndex) => {
        const group = formats.length > 1 && format === 'group' ? 'group' : '';
        const key = tokenSubjectKey(subject);
        const mine = own.filter((item) => (!key || !tokenSubjectKey(item.tokenSubject) || tokenSubjectKey(item.tokenSubject) === key) && (group ? isGroupPackage(item) : !isGroupPackage(item)));
        const bought = mine.reduce((sum, item) => sum + num(item.grantedCredits), 0);
        const used = mine.reduce((sum, item) => sum + num(item.consumedCredits), 0);
        const left = subjectBalance(own, subject, group);
        const unpaid = pending.filter((line) => line.studentId === student.id && (!key || !line.subjectKey || line.subjectKey === key) && line.format === group);
        // owed lessons (held without credits) belong to the card: shown on its first line
        const owedHere = subjectIndex === 0 && formatIndex === 0 ? owedCount : 0;
        let status = 'ok';
        if (owedHere > 0 || left <= 0) status = unpaid.length ? 'unpaid' : 'empty';
        else if (left <= TOKENS_LOW) status = unpaid.length ? 'unpaid' : 'low';
        const track = tracks.find((item) => item.subject === subject) || tracks[0] || {};
        rows.push({
          key: `${student.id}|${subject}|${group}`,
          student,
          payer: String(student.parentName || student.payerName || '').trim(),
          label: subject ? subjectFormatLabel(subject, group) : 'Tunnipakett',
          subject,
          format: group || 'individual',
          teacher: track.teacher || student.teacher || '',
          bought,
          used,
          left,
          owed: owedHere,
          unpaid: unpaid.map((line) => ({ num: line.invoice.num || '', credits: line.credits })),
          status,
        });
      });
    });
  });
  const order = { empty: 0, low: 1, unpaid: 2, ok: 3 };
  return rows.sort((a, b) => order[a.status] - order[b.status] || String(a.payer || a.student.name).localeCompare(String(b.payer || b.student.name), 'et'));
}

export function packageOverviewCounts(rows = []) {
  return {
    all: rows.length,
    low: rows.filter((row) => row.status === 'low').length,
    empty: rows.filter((row) => row.status === 'empty').length,
    unpaid: rows.filter((row) => row.status === 'unpaid').length,
  };
}

export function filterPackageRows(rows = [], { status = '', query = '', format = '', subject = '' } = {}) {
  const needle = query.trim().toLocaleLowerCase('et');
  return rows.filter((row) => (!status || row.status === status)
    && (!format || row.format === format)
    && (!subject || row.subject === subject)
    && (!needle || `${row.student.name} ${row.payer} ${row.teacher}`.toLocaleLowerCase('et').includes(needle)));
}
