# KeeleSepp Product Roadmap

Last reconciled: 2026-12-05 (owner approved this order on 2026-12-05).
Authoritative main at reconciliation: `d43c294`.
The previous roadmap (2026-09-14, teacher workspace and Lesson Builder) is in git history; its P0 items are done.

## Product outcome

A learner can study a whole course with a teacher **or alone** (course, Harjuta, module check), a teacher prepares
and marks a lesson in seconds, and the owner sees the school's money and learning on one screen each. Growth comes
from courses and self-study that do not need more teacher hours.

## How to use this file

- Work top to bottom. Each stage has at most four goals; a stage is done when its goals are done, not when time runs out.
- Anything not listed here needs the owner's OK before work starts (write it in the PR, do not build it).
- UI work: show a mockup first and get the owner's OK. Course content: `docs/METHODOLOGY_V6.md` and its gates.
- Current state of each item is in `docs/PROJECT_STATE.md`; this file only says *what* and *in what order*.

## Stage 1 — December 2026: finish what is started, nothing new

1. **Courses to methodology v6, one module at a time** (merge + republish in Õppevara after every module):
   A2 (modules 9→20, then 1–4) → B1→B2 → C1. All lessons pass the gates, including over manual edits.
2. **Harjuta as a habit**: Harjuta repeats only held lessons' words and grammar (mostly grammar), never ahead;
   Harjuta in A2/B1 = a situation + the module's construction (gate G26, PR 1555). Pre-generated Neurokõne audio
   for words and sentences (stored once in Storage, no live calls).
3. **Money, first full cycle**: the owner uploads the LHV statements (firm + personal), „Kontrolli” lines get
   categories; then a „bank vs estimate” view (mockup first): what should have come in vs what came in.
4. **Technical health**: free Firestore rules size (limit 256 000 B, PR 1377 and its follow-ups); major dependency
   upgrades (vite 8, firebase-admin 14, googleapis) one per PR; make the repository private (owner action).

## Stage 2 — January–February 2027: the learner studies alone

1. **Student cabinet**: first screen = one next step + one pet request; streak and XP feed the pet; remove overload.
2. **Self-study course without a teacher**: course path, Harjuta and module check work on their own (no certificate
   for self-study); this is the base for selling courses without teacher hours.
3. **Parent report** with one admin button: what was covered, what goes well, what to repeat.
4. **Lesson marked in 10 seconds**, from the calendar and from Telegram (Toimus / Teatas / Puudus).

## Stage 3 — spring 2027: new products

1. **9th-grade Estonian L2 exam**: mock exams in the EIS e-exam format and a course towards it.
2. **English B2** (50 lessons; Harno + IELTS/TOEFL/Cambridge B2 First) and **mathematics 10–12** towards the
   riigieksam.
3. **Õpik editor and textbooks**: teachers save, the admin publishes; textbooks published chapter by chapter.
4. **Kids speaking club**: 5 modules × 4 meetings, one Sunday = one lesson.

## Not now

- a new teacher home page (the current one stays; the „Täna” redesign was rejected);
- live AI voice in lessons; automatic messages or e-mails to clients (a human always sends);
- finance changes inside the teaching flow; broad Firestore schema migrations.

## Paspartu (the Telegram assistant)

Paspartu lives outside this repository (on the office Mac) and reads the CRM through the CRM's own modules.
Order: (1) **reliability** — tell the owner when the bot or the Mac was silent, keep its copy of the CRM code fresh;
(2) **teachers** — a short card before each lesson for the teacher's own learners (last lesson, homework, typical
mistakes), voice marking; never money; (3) **owner** — questions about numbers answered with the CRM's formulas,
a weekly „at risk of leaving” list; (4) **admin** — reply and reminder drafts in one place. Paspartu never writes to
clients itself.

## Delivery rule

One bounded goal per PR, `agent/<name>` branch, tests green, `docs/PROJECT_STATE.md` entry. Production data writes,
rules/functions deploys and paid external calls need the owner's explicit OK.
