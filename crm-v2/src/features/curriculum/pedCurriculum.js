// Õppevara records of the course „Õpetaja pedagoogika” (owner 2026-12-20, course key `ped`,
// worksheet-generator/admin/course/ped/, docs/PEDAGOOGIKA_KURSUS.md): an MA-level course in Estonian for the teacher of
// Estonian as a second language. Records go to curriculumLessons/{id} (Õppevara: Eesti keel → level „Õpetaja
// pedagoogika” → its modules); each lesson has the three sheets 1 Teooria / 2 Harjutused / 3 Praktika, published from
// „Kursuse tootmine”. Nothing is assigned by these records. The course is private (self-study/selfStudyModel.js
// PRIVATE_COURSES): a card sees it in „Minu kursus” only when the card names it in `extraCourses`. Creating the records
// in production is the owner's step (a create-only script, like tools/kaanded-publish); they are built from the modules.

export const PED_CURRICULUM_ID = 'ks-opetaja-pedagoogika-v1';
export const PED_CURRICULUM_TITLE = 'KeeleSepp: Õpetaja pedagoogika (eesti keel teise keelena, magistritase)';
export const PED_LEVEL = 'Õpetaja pedagoogika';
export const PED_VERSION = '2026-12-20.1';
// one lesson = lecture (≈ 60 min) + practice (≈ 60 min); the two-week practice part is counted in the module's ECTS
export const PED_MINUTES = 120;

const pad = (n, size = 2) => String(n).padStart(size, '0');
const numberOf = (id) => Number(String(id).split('-').pop());

// the plan in the CRM (Estonian, like the course)
function lessonPlan(mod, lesson, number) {
  const exam = number % 7 === 0;
  return [
    `Kursus: „Õpetaja pedagoogika” — magistritaseme kursus eesti keele kui teise keele õpetajale. Moodul ${mod.MODULE.id.split('-').pop().replace(/^0/, '')}: ${mod.MODULE.title}.`,
    `${exam ? 'Mooduli eksam' : `Tund ${number}`}: ${lesson.title}.`,
    `Õpiväljund: ${lesson.canDo}`,
    '',
    exam
      ? 'Eksam: 1) juhend ja juhtum, 2) automaatselt kontrollitav test (lävend 70 %), 3) analüüsiv essee rubriigiga.'
      : 'Tunni käik: 1) Teooria — loeng (umbes 60 min), põhimõisted, skeem, kirjandus; 2) Harjutused — automaatse kontrolliga ülesanded (umbes 60 min); 3) Praktika — kahe nädala ülesanne oma tundides, protokoll, refleksioon ja enesehindamine.',
  ].join('\n');
}

// modules: courseModules.ped.js MODULES
export function pedCurriculumRecords(modules) {
  return modules.flatMap((mod, m) => Object.entries(mod.LESSONS).map(([id, lesson]) => {
    const number = numberOf(id);
    const exam = number % 7 === 0;
    return {
      id,
      type: 'lesson',
      title: lesson.title,
      description: lessonPlan(mod, lesson, number),
      descriptionSource: 'lesson-plan-v1',
      subject: 'Eesti keel',
      level: PED_LEVEL,
      levelStage: mod.MODULE.level,
      topic: `${pad(number)}. ${lesson.title}`,
      order: number,
      curriculumId: PED_CURRICULUM_ID,
      curriculumTitle: PED_CURRICULUM_TITLE,
      roadmapLessonId: id,
      roadmapLessonNumber: number,
      roadmapModuleId: mod.MODULE.id,
      // the module's own number (ped-module-03 → 3), not its place in MODULES: modules may land out of order
      roadmapModuleNumber: Number(mod.MODULE.id.split('-').pop()) || m + 1,
      roadmapModuleTitle: mod.MODULE.title,
      roadmapModuleGoal: mod.MODULE.goal || '',
      roadmapKind: exam ? 'check' : 'theme',
      roadmapTag: exam ? 'Eksam' : 'Teema',
      lessonTypeLabel: exam ? 'Mooduli eksam' : 'Loeng, harjutused ja praktika',
      languageFocus: lesson.canDo,
      goal: lesson.canDo,
      contactMinutes: PED_MINUTES,
      roadmapVersion: PED_VERSION,
      roadmapManaged: true,
    };
  }));
}
