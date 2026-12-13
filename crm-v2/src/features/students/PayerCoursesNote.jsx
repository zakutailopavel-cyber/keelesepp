import { billedSubjectPrice, hourlyCentsFromLesson, rateLabel } from '../finance/priceTerms.js';
import { discountCents, multiCoursePercent, payerCourses, payerIdOf, planAt, planDiscountable, priceListAt } from '../finance/priceList.js';
import { displayDate } from '../finance/finance.js';
import { mainSubject } from './subjects.js';

const today = () => new Date().toLocaleDateString('sv-SE');

// „Mitme kursuse soodustus” on the student card (Hinnakiri 2027, owner 2026-12-13): the courses of the card's payer
// (the linked parent account; a learner without one pays alone), the discount they give and every course's hourly price
// before and after it. Shown only to the administrator and the bookkeeper (inside „Arveldus”). The invoice carries the
// discount as one line of its own, rounded once — the „after” column here is the hourly price for orientation.
// payer: { cards: [{ id, name, … }], plans: [{ studentId, … }] } — the cards of the same parent account and their plans.
export default function PayerCoursesNote({ student, plan, payer, priceList }) {
  // the discount in force now, or (before the list's first day) the one that starts with the list
  const date = today() >= priceList.validFrom ? today() : priceList.validFrom;
  const list = priceListAt(priceList, date);
  const own = { ...student, id: student.id };
  const cards = [own, ...(payer?.cards || []).filter((card) => card.id !== student.id)];
  const courses = payerCourses([own], payer?.cards || []);
  const percent = list ? multiCoursePercent(list, courses.length) : 0;
  if (!list || courses.length < 2 || !percent) return null;
  const planOf = (studentId) => (studentId === student.id ? plan : (payer?.plans || []).find((item) => (item.studentId || item.id) === studentId)) || null;
  const rows = courses.map((course) => {
    const card = cards.find((item) => item.id === course.studentId) || {};
    const dated = planAt(planOf(course.studentId), date);
    const billed = dated ? billedSubjectPrice(dated, course.subject, mainSubject(card)) : null;
    const hourly = billed?.lessonPriceCents ? hourlyCentsFromLesson(billed.lessonPriceCents, billed.lessonMinutes) : 0;
    return { ...course, own: course.studentId === student.id, hourly, discounted: planDiscountable(dated), after: hourly - discountCents(hourly, percent) };
  });
  const payerName = String(student.parentName || student.payerName || student.guardianName || '').trim();
  const firstName = (name) => String(name || '').trim().split(/\s+/)[0] || 'Õpilane';
  return (
    <section className="payer-courses" aria-label="Mitme kursuse soodustus" data-payer-courses>
      <p className="payer-courses__title">Mitme kursuse soodustus −{percent} %{today() < priceList.validFrom ? ` · alates ${displayDate(priceList.validFrom)}` : ''}</p>
      <p className="payer-courses__who">Maksja: <strong>{payerIdOf(student) ? payerName || 'lapsevanem' : 'õpilane ise'}</strong> · {courses.length} kursust</p>
      <table className="payer-courses__table">
        <thead><tr><th scope="col">Kursus</th><th scope="col">Hind</th><th scope="col">Pärast soodustust</th></tr></thead>
        <tbody>
          {rows.map((row) => <tr key={`${row.studentId}|${row.subject}`} className={row.own ? 'is-own' : ''}>
            <td>{firstName(row.studentName)} · {row.subject}</td>
            <td>{row.hourly ? rateLabel(row.hourly) : <span className="payer-courses__muted">hind puudub</span>}</td>
            <td>{!row.hourly ? '—' : row.discounted ? rateLabel(row.after) : <span className="payer-courses__muted">erihind — soodustus ei lisandu</span>}</td>
          </tr>)}
        </tbody>
      </table>
      <p className="payer-courses__note">Soodustus arvutatakse ise maksja kõigi kursuste järgi ja on arvel eraldi real. Kursus = õpilane × aine; pausil või lõpetatud suund ei loe.</p>
    </section>
  );
}
