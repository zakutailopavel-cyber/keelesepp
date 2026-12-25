import { BarChart3, BookCopy, BookOpen, ChevronDown, ClipboardCheck, ClipboardList, Dumbbell, Eye, FilePenLine, House, LayoutTemplate, Library, Paperclip, Plus, Presentation, Replace, Search, Send, SlidersHorizontal, Sparkles, Star, Wrench, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../app/AuthContext.jsx';
import { Badge, Button, Card, EmptyState, ErrorState, Input, LoadingState, Modal, PageHeader, PageSkeleton, Select } from '../../components/ui/index.js';
import { askConfirm } from '../../components/ui/ConfirmHost.jsx';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { curriculumInstallerService } from '../../services/firebase/curriculumInstaller.js';
import { groupsService } from '../../services/firebase/groups.js';
import { lessonWorksheetsService } from '../../services/firebase/lessonWorksheets.js';
import { libraryService } from '../../services/firebase/library.js';
import { studentsService } from '../../services/firebase/students.js';
import { lessonSheetChoices } from '../../services/firebase/library.js';
import RepeatAssignmentChoice from '../homework/RepeatAssignmentChoice.jsx';
import { REPEAT_CHOICE } from '../homework/assignmentRepeats.js';
import { studentAccess } from '../../services/firebase/students.js';
import { ROLES } from '../../utils/roles.js';
import { A2_LESSON_COUNT, a2InstalledCount } from '../curriculum/a2Curriculum.js';
import {
  buildLibraryItems,
  isUnpublishedWorksheet,
  LIBRARY_TYPES,
  matchesPhaseFilter,
  modulePhaseProgress,
  lessonPhaseLabel,
  PHASE_FILTERS,
  levelFacets,
  moduleFacets,
  searchLibrary,
  moduleChange,
  sectionsByModule,
  sectionsByRecentModule,
  sortLibrary,
  typeFacets,
  subjectFacets,
  subjectOfItem,
} from './libraryModel.js';
import { courseBuilderService } from '../../services/firebase/courseBuilder.js';
import { courseForLevelKey, courseLink } from '../course-builder/courseModel.js';
import NewCourseDialog from '../course-builder/NewCourseDialog.jsx';
import { pendingTextbookChanges, publishedPhaseDoc } from '../worksheet-studio/bookProgram.js';
import MaterialPreview from './MaterialPreview.jsx';
import { grammarTopics } from './grammarIndex.js';
import MaterialEditor from './MaterialEditor.jsx';
import ExerciseEditor from './ExerciseEditor.jsx';
import './libraryWorkspace.css';
import { looksLikeTest } from './assignAsTest.js';

const typeIcons = {
  lesson: Presentation,
  worksheet: FilePenLine,
  exercise: Dumbbell,
  test: ClipboardCheck,
  homework: House,
  material: BookOpen,
};

const SUBJECT_STORE = 'keelesepp.library.subject';
const storedSubject = () => { try { return globalThis.localStorage?.getItem(SUBJECT_STORE) || ''; } catch { return ''; } };
const rememberSubject = (key) => { try { globalThis.localStorage?.setItem(SUBJECT_STORE, key); } catch { /* private mode */ } };
const defaultRepository = libraryService;
const defaultStudentRepository = studentsService;
const defaultGroupRepository = groupsService;
const defaultCurriculumInstaller = curriculumInstallerService;
const defaultCourseRepository = courseBuilderService;
const PAGE = 80;
const SORTS = { toc: 'Õppekava järjekord', relevance: 'Asjakohasus', recent: 'Viimati muudetud', title: 'Pealkiri A–Z' };

// Favourites are a per-teacher convenience on this device.
const favKey = (uid) => `keelesepp.library.favorites.${uid || 'anon'}`;
function loadFavorites(uid) {
  try { return new Set(JSON.parse(globalThis.localStorage?.getItem(favKey(uid)) || '[]')); } catch { return new Set(); }
}
function saveFavorites(uid, set) {
  try { globalThis.localStorage?.setItem(favKey(uid), JSON.stringify([...set])); } catch { /* storage unavailable */ }
}
const shortDate = (iso) => (iso && /^\d{4}-\d{2}-\d{2}/.test(iso) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : '');
const hasStudioDoc = (item) => item.kind !== 'exercise' && (item.source?.worksheetDoc?.blocks?.length || item.source?.worksheetData?.blocks?.length);
// a roadmap lesson keeps its Avasta / Harjuta / Kasuta chips even when an older single worksheet was saved on it
const usesLessonEngine = (item) => item?.kind === 'curriculum' && item?.source?.roadmapManaged === true && (!hasStudioDoc(item) || Boolean(item?.source?.worksheetPhases));

const SHEET_LABEL = { discover: 'Avasta', practice: 'Harjuta', transfer: 'Kasuta', opik: 'Õpik' };
// one published sheet of a lesson (Avasta / Harjuta / Kasuta) as an assignable worksheet: the student gets the sheet,
// not the teacher's lesson plan
export function phaseSheetItem(item, sheetId, doc) {
  const label = lessonPhaseLabel(item.source, sheetId, SHEET_LABEL[sheetId]);
  return {
    // the sheet's own level (a2b1 control lessons are A2 sheets in the B1 course)
    ...item, type: 'worksheet', phase: sheetId, title: `${item.title} · ${label}`, level: doc.meta?.level || item.level,
    source: { ...item.source, worksheetData: null, worksheetDoc: doc, publishedWorksheetDoc: doc, worksheetDocStatus: 'published' },
  };
}

// one task of a published sheet (owner 2026-10-21): the student gets a worksheet with only that block
export function singleTaskItem(item, blockId) {
  const doc = item.source?.publishedWorksheetDoc || item.source?.worksheetDoc;
  const block = doc?.blocks?.find((entry) => entry.id === blockId);
  if (!block) return null;
  const one = { ...doc, blocks: [block] };
  const name = String(block.data?.title || '').trim() || 'ülesanne';
  return {
    ...item, type: 'worksheet', block: blockId, title: `${item.title} · ${name}`,
    source: { ...item.source, worksheetData: null, worksheetDoc: one, publishedWorksheetDoc: one, worksheetDocStatus: 'published' },
  };
}

function AssignmentModal({ item, user, repository, studentRepository, groupRepository, onClose, onAssigned }) {
  const [query, setQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  // a lesson sheet some chosen students still have open (assignmentRepeats.js): the teacher answers before anything is written
  const [repeat, setRepeat] = useState(null);
  const [repeatBusy, setRepeatBusy] = useState('');
  // a test or exam opens at once for the learner, outside his queue (assignAsTest.js)
  const [asTest, setAsTest] = useState(() => looksLikeTest(item));
  const unpublished = isUnpublishedWorksheet(item.source);
  // a course lesson: the student gets its published Avasta / Harjuta / Kasuta sheets, the teacher picks which
  const sheetChoices = lessonSheetChoices(item);
  const lessonWithoutSheets = item.kind === 'curriculum' && item.source?.roadmapManaged === true && !item.phase && !sheetChoices.length
    && !item.source?.worksheetDoc?.blocks?.length && !item.source?.worksheetData?.blocks?.length;
  // the textbook sheet („Õpik”) is offered but not ticked: the lesson's own three sheets are the default
  const [sheets, setSheets] = useState(() => sheetChoices.map((choice) => choice.id).filter((id) => id !== 'opik'));
  const toggleSheet = (id) => setSheets((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  const teacherOnly = user.roles.includes(ROLES.TEACHER) && !user.roles.includes(ROLES.ADMIN);
  const state = useAsyncData(async () => {
    const [studentResult, groups] = await Promise.all([
      studentRepository.list({ status: 'active', pageSize: 500, exhaustive: true, ...(teacherOnly ? { scopeTeacherUid: user.uid } : {}) }),
      groupRepository.list(teacherOnly ? { teacherUid: user.uid, teacherName: user.displayName } : {}),
    ]);
    return { students: studentResult.items, groups };
  }, [groupRepository, studentRepository, teacherOnly, user.displayName, user.uid]);
  const students = state.data?.students?.filter((student) => student.active && !student.convertedToParent) || [];
  const studentGroups = state.data?.groups || [];
  const visibleStudents = students.filter((student) => `${student.name} ${student.subject} ${student.level} ${student.group || ''}`.toLocaleLowerCase('et').includes(query.toLocaleLowerCase('et')));
  const toggle = (studentId) => setSelectedIds((current) => current.includes(studentId) ? current.filter((id) => id !== studentId) : [...current, studentId]);
  const selectVisible = () => {
    const visibleIds = visibleStudents.map((student) => student.id);
    const allSelected = visibleIds.length && visibleIds.every((id) => selectedIds.includes(id));
    setSelectedIds((current) => allSelected ? current.filter((id) => !visibleIds.includes(id)) : [...new Set([...current, ...visibleIds])]);
  };
  const selectGroup = (groupId) => {
    setSelectedGroup(groupId);
    const group = studentGroups.find((item) => item.id === groupId);
    if (group) {
      const visibleStudentIds = new Set(students.map((student) => student.id));
      setSelectedIds((group.students || []).filter((studentId) => visibleStudentIds.has(studentId)));
    }
  };
  const assign = async (repeats = REPEAT_CHOICE.ASK) => {
    if (!selectedIds.length) return;
    setSaving(true);
    setError('');
    if (repeats !== REPEAT_CHOICE.ASK) setRepeatBusy(repeats);
    try {
      const selectedStudents = students.filter((student) => selectedIds.includes(student.id));
      const result = await repository.assign({ item, students: selectedStudents, dueDate, note: note.trim(), user, repeats, ...(sheetChoices.length ? { sheets } : {}), ...(asTest ? { alwaysOpen: true } : {}) });
      setRepeat(null);
      onAssigned(result);
    } catch (assignmentError) {
      if (assignmentError?.code === 'assignment/repeat') setRepeat(assignmentError);
      else setError(assignmentError.message || 'Materjali määramine ebaõnnestus.');
    } finally {
      setSaving(false);
      setRepeatBusy('');
    }
  };

  return (
    <Modal
      open
      title={`Määra: ${item.title}`}
      onClose={onClose}
      footer={<><Button variant="secondary" disabled={saving} onClick={onClose}>Tühista</Button>{unpublished ? <Link className="button button--primary" to={`/library/worksheets/${item.sourceId}`}>Ava konstruktoris ja avalda</Link> : <Button loading={saving} disabled={!selectedIds.length || lessonWithoutSheets || (sheetChoices.length > 0 && !sheets.length) || Boolean(repeat)} onClick={() => assign()}>Määra {selectedIds.length || ''} õpilasele</Button>}</>}
    >
      <div className="assignment-form">
        <p className="form-hint">{item.type === 'worksheet' || sheetChoices.length ? 'Tööleht ilmub õpilase kabinetti ja tulemus salvestatakse õpetajale.' : 'Materjal lisatakse õpilase kodutööde hulka.'}</p>
        {sheetChoices.length ? <fieldset className="assignment-sheets"><legend>Töölehed</legend>{sheetChoices.map((choice) => <label key={choice.id}><input type="checkbox" checked={sheets.includes(choice.id)} onChange={() => toggleSheet(choice.id)} /> {choice.label}</label>)}<small>Iga valitud leht on õpilasel eraldi töö.</small></fieldset> : null}
        {item.type === 'worksheet' || sheetChoices.length || item.source?.worksheetDoc?.blocks?.length ? <label className="assignment-test"><input type="checkbox" checked={asTest} onChange={(event) => setAsTest(event.target.checked)} /> <span><strong>Kontrolltöö / eksam — avaneb õpilasel kohe</strong><small>Ei oota järjekorras „Järgmisena”, isegi kui õpilasel on teisi lahtisi lehti.</small></span></label> : null}
        {lessonWithoutSheets ? <p role="status">Sellel tunnil pole veel avaldatud töölehti (Avasta, Harjuta, Kasuta). Avalda leht enne õpilasele määramist.</p> : null}
        {error ? <div className="action-error" role="alert">{error}</div> : null}
        {repeat ? <RepeatAssignmentChoice message={repeat.message} repeats={repeat.repeats} busy={repeatBusy}
          onContinue={() => assign(REPEAT_CHOICE.CONTINUE)} onNew={() => assign(REPEAT_CHOICE.NEW)} onCancel={() => setRepeat(null)} /> : null}
        {unpublished ? <p role="status">See tööleht on mustand ja sellel pole avaldatud versiooni. Avalda see konstruktoris enne õpilasele määramist.</p> : null}
        {state.loading ? <LoadingState label="Laen õpilasi…" /> : state.error ? <ErrorState message={state.error.message} onRetry={state.reload} /> : (
          <>
            <div className="assignment-list-head"><strong>Õpilased ({selectedIds.length} valitud)</strong><Button variant="secondary" onClick={selectVisible}>{visibleStudents.length && visibleStudents.every((student) => selectedIds.includes(student.id)) ? 'Tühista nähtavad' : 'Vali nähtavad'}</Button></div>
            {studentGroups.length ? <Select id="assignment-group" label="Vali terve grupp" value={selectedGroup} onChange={(event) => selectGroup(event.target.value)}><option value="">Vali õpilased eraldi</option>{studentGroups.map((group) => <option value={group.id} key={group.id}>{group.name} · {(group.students || []).length} õpilast</option>)}</Select> : null}
            <div className="search-field"><Search size={17} /><input aria-label="Otsi õpilast määramiseks" placeholder="Otsi nime, aine või taseme järgi" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
            <div className="assignment-students">
              {visibleStudents.map((student) => (
                <label className={selectedIds.includes(student.id) ? 'is-selected' : ''} key={student.id}>
                  <input type="checkbox" checked={selectedIds.includes(student.id)} onChange={() => toggle(student.id)} />
                  <span><strong>{student.name}</strong><small>{[student.subject, student.level, student.group, student.teacher].filter(Boolean).join(' · ') || 'Õppeinfo puudub'}</small>
                    {studentAccess(student) === 'none' ? <small className="assignment-noaccount">⚠ Kontot pole — õpilane ei näe tööd</small> : studentAccess(student) === 'parent' ? <small className="assignment-noaccount is-parent">Näeb ainult lapsevanema konto</small> : null}</span>
                </label>
              ))}
              {!visibleStudents.length ? <EmptyState title="Õpilasi ei leitud" description="Muuda otsingut või kontrolli õpetaja seost." /> : null}
            </div>
            {selectedIds.some((id) => studentAccess(students.find((student) => student.id === id)) === 'none') ? (
              <p className="action-error" role="alert">Valitud õpilastest {selectedIds.filter((id) => studentAccess(students.find((student) => student.id === id)) === 'none').map((id) => students.find((student) => student.id === id)?.name).join(', ')} pole kontoga seotud: nad ei näe tööd. Seo konto õpilase kaardil või vali õige kaart (sama nimega kaarte võib olla mitu).</p>
            ) : null}
            <div className="assignment-options"><Input id="assignment-due" label="Tähtaeg" type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} /><Input id="assignment-note" label="Märkus õpilasele" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Näiteks: tee enne järgmist tundi" /></div>
          </>
        )}
      </div>
    </Modal>
  );
}

// „Muudetud 19.11.2026” on the module row; the tooltip names the lessons changed that day
function ModuleChanged({ results }) {
  const change = moduleChange(results);
  if (!change.day) return null;
  const shown = change.lessons.slice(0, 12);
  const more = change.lessons.length - shown.length;
  const title = `${shortDate(change.day)} muudeti: ${shown.join('; ')}${more > 0 ? ` ja veel ${more}` : ''}`;
  return <time className="lib2-module-changed" dateTime={change.at} title={title}>Muudetud {shortDate(change.day)}</time>;
}

export default function LibraryPage({ repository = defaultRepository, studentRepository = defaultStudentRepository, groupRepository = defaultGroupRepository, curriculumInstaller = defaultCurriculumInstaller, worksheetRepository = lessonWorksheetsService, courseRepository = defaultCourseRepository }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selected, setSelected] = useState(null);
  // Tüüp, Töölehed and Järjestus are used seldom: behind „Filtrid” (open when one of them is set)
  const [moreFilters, setMoreFilters] = useState(() => Boolean(searchParams.get('tyyp') || searchParams.get('lehed') || searchParams.get('jarjestus')));
  const [assigning, setAssigning] = useState(null);
  const [previewing, setPreviewing] = useState(null);
  const [editing, setEditing] = useState(undefined);
  const [exerciseEditing, setExerciseEditing] = useState(undefined);
  const [creatingCourse, setCreatingCourse] = useState(false);
  const [success, setSuccess] = useState('');
  const [installingA2, setInstallingA2] = useState(false);
  const [refreshingPlans, setRefreshingPlans] = useState(false);
  const [syncingPhases, setSyncingPhases] = useState(false);
  const [moduleDrafts, setModuleDrafts] = useState({ key: '', text: '' });
  const [installError, setInstallError] = useState('');
  const [limit, setLimit] = useState(PAGE);
  const [favorites, setFavorites] = useState(() => loadFavorites(user?.uid));
  const searchRef = useRef(null);
  const state = useAsyncData(() => repository.list(), [repository], { cacheKey: `library:${user?.uid || ''}` });
  const a2Count = a2InstalledCount(state.data?.curriculumLessons || []);
  const a2Complete = a2Count >= A2_LESSON_COUNT;

  const q = searchParams.get('q') || '';
  // a subject and a level are always chosen (owner 2026-10-28: „слишком много всего”): no params = the last subject
  // (or Eesti keel) and its first level; „Kõik” is tase=all; a search with no subject looks through every subject
  const levelParam = searchParams.get('tase') || '';
  const subjectParam = searchParams.get('aine') || '';
  const module = searchParams.get('moodul') || '';
  const type = searchParams.get('tyyp') || '';
  const onlyFav = searchParams.get('lemmikud') === '1';
  const onlyMine = searchParams.get('minu') === '1';
  const sort = searchParams.get('jarjestus') || (q.trim() ? 'relevance' : 'toc');
  const phaseFilter = PHASE_FILTERS[searchParams.get('lehed')] ? searchParams.get('lehed') : '';

  const setParam = (changes, { replace = false } = {}) => {
    const next = new globalThis.URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value); else next.delete(key);
    }
    setSearchParams(next, { replace });
    setLimit(PAGE);
  };

  // "/" jumps to the search field from anywhere on the page
  useEffect(() => {
    const onKey = (event) => {
      const tag = event.target?.tagName;
      if (event.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(tag) && !event.target?.isContentEditable) {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    globalThis.addEventListener('keydown', onKey);
    return () => globalThis.removeEventListener('keydown', onKey);
  }, []);

  const items = useMemo(() => state.data ? buildLibraryItems(state.data.curriculumLessons, state.data.exercises).map((item) => ({ ...item, withPhases: usesLessonEngine(item) })) : [], [state.data]);
  // „Määra õpilastele” in the worksheet constructor opens Õppevara with ?assign=<lesson id>
  // (&leht=<discover|practice|transfer>: that published sheet of the lesson, not the lesson plan)
  const assignId = searchParams.get('assign') || '';
  const assignSheet = searchParams.get('leht') || '';
  const assignBlock = searchParams.get('plokk') || '';
  useEffect(() => {
    if (!assignId || !items.length) return;
    const item = items.find((entry) => entry.sourceId === assignId && entry.kind !== 'exercise');
    const next = new globalThis.URLSearchParams(searchParams);
    next.delete('assign');
    next.delete('leht');
    next.delete('plokk');
    setSearchParams(next, { replace: true });
    if (!item) return;
    const open = (sheetItem) => {
      if (!assignBlock) { setAssigning(sheetItem); return; }
      const task = singleTaskItem(sheetItem, assignBlock);
      if (task) setAssigning(task);
      else setInstallError('Seda ülesannet pole avaldatud lehel: avalda leht uuesti ja proovi siis.');
    };
    if (!assignSheet) { open(item); return; }
    Promise.resolve().then(() => worksheetRepository.list(assignId)).then((records) => {
      const doc = publishedPhaseDoc((records || []).find((record) => (record.worksheetId || record.id) === assignSheet));
      if (!doc) { setInstallError('Sellel töölehel pole avaldatud versiooni: avalda see enne õpilasele määramist.'); return; }
      open(phaseSheetItem(item, assignSheet, doc));
    }).catch((error) => setInstallError(error.message || 'Töölehte ei saanud laadida.'));
  }, [assignBlock, assignId, assignSheet, items, searchParams, setSearchParams, worksheetRepository]);
  const favFilter = onlyFav ? favorites : null;
  const mineUid = onlyMine ? user?.uid || '' : '';
  // the subject tab narrows everything below it (levels, modules, types, results)
  const subjects = useMemo(() => subjectFacets(searchLibrary(items, { query: q, type, favorites: favFilter, mineUid }).map((r) => r.item)), [items, q, type, favFilter, mineUid]);
  const subject = subjectParam || (q.trim() ? '' : (subjects.find((facet) => facet.key === storedSubject())?.key || subjects[0]?.key || ''));
  const subjectItems = useMemo(() => (subject ? items.filter((item) => subjectOfItem(item) === subject) : items), [items, subject]);
  const levels = useMemo(() => levelFacets(searchLibrary(subjectItems, { query: q, type, favorites: favFilter, mineUid }).map((r) => r.item)), [subjectItems, q, type, favFilter, mineUid]);
  const level = levelParam === 'all' ? '' : levelParam || (subject && !q.trim() && levels.length > 1 ? levels[0].key : '');
  const modules = useMemo(() => moduleFacets(searchLibrary(subjectItems, { query: q, level, type, favorites: favFilter, mineUid }).map((r) => r.item)), [subjectItems, q, level, type, favFilter, mineUid]);
  const types = useMemo(() => typeFacets(searchLibrary(subjectItems, { query: q, level, module, favorites: favFilter, mineUid }).map((r) => r.item)), [subjectItems, q, level, module, favFilter, mineUid]);
  const results = useMemo(() => sortLibrary(searchLibrary(subjectItems, { query: q, level, module, type, favorites: favFilter, mineUid })
    .filter(({ item }) => !phaseFilter || (item.withPhases && matchesPhaseFilter(item.phases, phaseFilter))), sort), [subjectItems, q, level, module, type, sort, favFilter, mineUid, phaseFilter]);
  // the courses made on the website (course-builder): the level chip of a course links to its page
  const courses = state.data?.courses || [];
  const levelCourse = courseForLevelKey(courses, level);
  // a new course has no lessons yet, so no level chip either: its link stays reachable here
  // (an empty course shows under every subject: its own subject tab may not exist yet)
  const subjectCourses = courses.filter((course) => !subject || course.subject === subject || !items.some((item) => item.curriculumId === course.id));
  const moduleProgress = useMemo(() => {
    const byModule = new Map();
    for (const { item } of results) byModule.set(item.moduleKey, [...(byModule.get(item.moduleKey) || []), item]);
    return new Map([...byModule].map(([key, list]) => [key, modulePhaseProgress(list)]));
  }, [results]);

  // only the first load shows placeholders; a later reload keeps the page (and the place in the list) on screen
  if (state.loading && !state.data) return <PageSkeleton label="Laen õppevara…" kpis={0} />;
  if (state.error) return <ErrorState message={state.error.message} onRetry={state.reload} />;

  const installA2Curriculum = async () => {
    setInstallingA2(true);
    setInstallError('');
    try {
      const result = await curriculumInstaller.installA2({ user });
      setSuccess(`A2 õppekava paigaldati: ${result.count} tundi.`);
      state.reload();
    } catch (error) {
      setInstallError(error?.message || 'A2 õppekava paigaldamine ebaõnnestus.');
    } finally {
      setInstallingA2(false);
    }
  };

  // admin: write the lesson plan into every installed curriculum lesson that does not have one yet
  const isAdmin = user.roles.includes(ROLES.ADMIN);
  const textbookWaiting = isAdmin ? pendingTextbookChanges(state.data?.curriculumLessons || []).length : 0;
  const plansMissing = (state.data?.curriculumLessons || []).filter((lesson) => /^(a2|a2b1|b1b2)-\d{3}$|^est-c1-\d{3}$/.test(String(lesson.id || '')) && lesson.descriptionSource !== 'lesson-plan-v1').length;
  const refreshLessonPlans = async () => {
    setRefreshingPlans(true);
    setInstallError('');
    try {
      const result = await curriculumInstaller.refreshLessonPlans({ user });
      setSuccess(`Tunniplaanid lisati ${result.updated} tunnile${result.kept ? `; ${result.kept} õpetaja kirjutatud kirjeldust jäi alles` : ''}.`);
      state.reload();
    } catch (error) {
      setInstallError(error?.message || 'Tunniplaanide lisamine ebaõnnestus.');
    } finally {
      setRefreshingPlans(false);
    }
  };

  // admin: sheets saved before the lesson kept the Avasta / Harjuta / Kasuta summary
  const syncPhases = async () => {
    setSyncingPhases(true);
    setInstallError('');
    try {
      const lessons = (state.data?.curriculumLessons || []).filter((lesson) => lesson.roadmapManaged === true);
      const result = await worksheetRepository.syncPhases(lessons);
      setSuccess(result.updated ? `Töölehtede olek uuendati ${result.updated} tunnil.` : 'Töölehtede olek oli juba ajakohane.');
      if (result.updated) state.reload();
    } catch (error) {
      setInstallError(error?.message || 'Töölehtede olekut ei saanud uuendada.');
    } finally {
      setSyncingPhases(false);
    }
  };

  // admin, one click per module: missing Avasta / Harjuta / Kasuta drafts, textbook pictures, and publishing of the
  // sheets that pass the quality check (the generator loads only when used)
  const prepareModuleSheets = async (section) => {
    const lessons = items.filter((item) => item.withPhases && item.moduleKey === section.key).map((item) => ({ ...item.source, id: item.sourceId }));
    if (!(await askConfirm(`Valmistan mooduli „${section.label}” ette: loon puuduvad Avasta / Harjuta / Kasuta lehed, lisan tunni pildid ja avaldan lehed, mille kvaliteedikontrollis vigu ei ole. Olemasolevat sisu ei kustutata. Jätkata?`, { confirmLabel: 'Valmista ette' }))) return;
    setInstallError('');
    setModuleDrafts({ key: section.key, text: 'Laen generaatorit…' });
    try {
      const { prepareModule } = await import('../worksheet-generator/ui/moduleDrafts.js');
      const result = await prepareModule({ lessons, user, onProgress: (step, done, total) => setModuleDrafts({ key: section.key, text: done < total ? `${step === 'drafts' ? 'Loon lehti' : 'Avaldan'}… ${done + 1}/${total}` : 'Lõpetan…' }) });
      const made = result.drafts.created.length + result.drafts.completed.length;
      setSuccess(`Moodul „${section.label}”: ${made ? `lehed loodi ${made} tunnile; ` : ''}avaldati ${result.published.length} lehte${result.pictured.length ? `, pilt lisati ${result.pictured.length} avaldatud lehele` : ''}${result.notReady.length ? `; ${result.notReady.length} lehte jäi kvaliteedivigade tõttu mustandiks` : ''}${result.drafts.noProfile.length ? `; ${result.drafts.noProfile.length} tunnil generaator pole valmis` : ''}.`);
      const failed = [...result.drafts.failed, ...result.failed];
      if (failed.length) setInstallError(`Ei õnnestunud: ${failed.map((item) => `${item.id} (${item.message})`).join(', ')}`);
      state.reload();
    } catch (error) {
      setInstallError(error?.message || 'Moodulit ei saanud ette valmistada.');
    } finally {
      setModuleDrafts({ key: '', text: '' });
    }
  };

  const toggleFavorite = (item) => {
    const next = new Set(favorites);
    if (next.has(item.key)) next.delete(item.key); else next.add(item.key);
    setFavorites(next);
    saveFavorites(user?.uid, next);
  };
  // a header menu closes after a choice
  const closeMenu = (event) => event.currentTarget.closest('details')?.removeAttribute('open');
  const open = (item) => {
    if (item.kind === 'exercise') { setSelected(item); return; }
    setPreviewing(item);
  };
  // Worksheets (structured or old image/PDF ones) are edited in the worksheet builder, other materials in the editor.
  const edit = (item) => {
    if (item.kind === 'exercise') { setExerciseEditing(item); return; }
    if ((item.type === 'worksheet' || item.source?.type === 'worksheet' || hasStudioDoc(item)) && item.sourceId) { navigate(`/library/worksheets/${encodeURIComponent(item.sourceId)}`); return; }
    setEditing(item);
  };
  const openWorksheet = (item) => navigate(usesLessonEngine(item)
    ? `/library/lessons/${encodeURIComponent(item.sourceId)}/worksheets/discover`
    : `/library/worksheets/${encodeURIComponent(item.sourceId)}`);
  const openPhase = (item, phaseId) => navigate(`/library/lessons/${encodeURIComponent(item.sourceId)}/worksheets/${phaseId}`);
  const shown = results.slice(0, limit);
  const sections = sort === 'toc' ? sectionsByModule(shown) : sort === 'recent' ? sectionsByRecentModule(shown) : [{ key: 'all', label: '', results: shown }];
  const filtersOn = Boolean(q || module || module || type || onlyFav || onlyMine || phaseFilter);
  // „Grammatika” first in a level (owner 2026-10-21): the level's grammar topics with their lessons and Õpik sheets
  const grammar = level && !q && !module && !onlyFav && !onlyMine && !phaseFilter ? grammarTopics(level, items) : [];

  const row = ({ item, snippet }) => {
    const Icon = typeIcons[item.type] || BookOpen;
    const meta = LIBRARY_TYPES[item.type] || LIBRARY_TYPES.material;
    const fav = favorites.has(item.key);
    return (
      <li className="lib2-row" key={item.key} data-entity="library-item" data-lesson-id={item.sourceId || item.id || undefined} data-entity-title={item.title}>
        <button type="button" data-entity-action="favorite" className={`lib2-star ${fav ? 'is-on' : ''}`} aria-pressed={fav} aria-label={fav ? `Eemalda lemmikutest: ${item.title}` : `Lisa lemmikutesse: ${item.title}`} onClick={() => toggleFavorite(item)}><Star size={17} /></button>
        <i className={`lib2-icon tone-${meta.tone}`} aria-hidden="true"><Icon size={18} /></i>
        <button type="button" className="lib2-main" data-entity-action="details" onClick={() => setSelected(item)}>
          <strong>{item.lessonNumber && item.kind !== 'exercise' ? <span className="lib2-num">{item.lessonNumber}.</span> : null}{item.title}</strong>
          <small>{[meta.label, item.level || item.ageGroup, sort !== 'toc' ? item.moduleTitle : '', item.languageFocus].filter(Boolean).join(' · ')}</small>
          {snippet ? <em className="lib2-snippet"><b>{snippet.label}:</b> {snippet.text}</em> : null}
        </button>
        <span className="lib2-meta">{item.fileCount ? <span title={`${item.fileCount} faili`}><Paperclip size={14} />{item.fileCount}</span> : null}{shortDate(item.updatedAt) ? <time dateTime={item.updatedAt}>{shortDate(item.updatedAt)}</time> : null}</span>
        <span className="lib2-actions">
          <button type="button" className="lib2-act" data-entity-action="view" aria-label={`Vaata: ${item.title}`} title="Vaata" onClick={() => open(item)}><Eye size={16} /></button>
          <button type="button" className="lib2-act" data-entity-action="edit" aria-label={`Muuda: ${item.title}`} title="Muuda" onClick={() => edit(item)}><FilePenLine size={16} /></button>
          <button type="button" className="lib2-act lib2-act--assign" data-entity-action="assign" title="Määra õpilastele" onClick={() => setAssigning(item)}><Send size={15} /> Määra</button>
        </span>
      </li>
    );
  };

  return (
    <div className="page-content library-page lib2">
      <PageHeader
        compact
        eyebrow="Õppetöö"
        title="Õppevara"
        actions={<>
          {/* admin: the Õpik pages teachers changed wait for „Avalda” (owner 2026-11-11) — the list is in the book */}
          <Button variant="secondary" onClick={() => navigate('/library/worksheets/book')} title={isAdmin && textbookWaiting ? `${textbookWaiting} õpiku muudatust ootab avaldamist` : undefined}><BookCopy size={17} /> Õpik{isAdmin && textbookWaiting ? <span className="badge badge--danger" aria-label={`${textbookWaiting} ootab avaldamist`}>{textbookWaiting}</span> : null}</Button>
          <Button variant="secondary" onClick={() => navigate('/library/raamatukogu')}><Library size={17} /> Raamatukogu</Button>
          <details className="lib2-menu">
            <summary className="button button--primary"><Plus size={17} /> Loo uus <ChevronDown size={15} /></summary>
            <div className="lib2-menu__list">
              <button type="button" className="lib2-menu__course" onClick={(event) => { closeMenu(event); setCreatingCourse(true); }}><span aria-hidden="true">🎓</span><span>Kursus<small>moodulid → tunnid → 3 lehte</small></span></button>
              <button type="button" onClick={(event) => { closeMenu(event); navigate('/library/worksheets/new'); }}><LayoutTemplate size={16} /> Töölehe konstruktor</button>
              <button type="button" onClick={(event) => { closeMenu(event); setEditing(null); }}><Sparkles size={16} /> Lisa materjal</button>
            </div>
          </details>
          {isAdmin || !a2Complete ? (
            <details className="lib2-menu">
              <summary className="button button--secondary"><Wrench size={16} /> Tööriistad <ChevronDown size={15} /></summary>
              <div className="lib2-menu__list">
                {isAdmin ? <button type="button" disabled={syncingPhases} onClick={(event) => { closeMenu(event); syncPhases(); }} title="Loeb iga tunni Avasta / Harjuta / Kasuta lehed ja kirjutab nende oleku tunnile">{syncingPhases ? 'Uuendan…' : 'Uuenda töölehtede olek'}</button> : null}
                {isAdmin && plansMissing ? <button type="button" disabled={refreshingPlans} onClick={(event) => { closeMenu(event); refreshLessonPlans(); }}><ClipboardList size={16} /> Lisa tunniplaanid ({plansMissing})</button> : null}
                {!a2Complete ? <button type="button" disabled={installingA2} onClick={(event) => { closeMenu(event); installA2Curriculum(); }}><BookOpen size={16} /> Paigalda A2 õppekava</button> : null}
                {isAdmin ? <button type="button" onClick={(event) => { closeMenu(event); navigate('/library/worksheet-generator/avasta-module-1'); }}>Avasta 001–050 kvaliteet</button> : null}
                {isAdmin ? <button type="button" onClick={(event) => { closeMenu(event); navigate('/library/worksheet-generator/course'); }}>Kursuse tootmine (B1, B2)</button> : null}
                {isAdmin ? <button type="button" onClick={(event) => { closeMenu(event); navigate('/library/worksheet-generator/health'); }}>Kursuste tervis</button> : null}
                {isAdmin ? <button type="button" onClick={(event) => { closeMenu(event); navigate('/library/worksheet-generator'); }}><BarChart3 size={16} /> Generaatori katvus ja kalibreerimine</button> : null}
                <button type="button" onClick={(event) => { closeMenu(event); navigate('/library/worksheets/convert'); }}><Replace size={16} /> Üleviimine</button>
              </div>
            </details>
          ) : <Button variant="secondary" onClick={() => navigate('/library/worksheets/convert')}><Replace size={17} /> Üleviimine</Button>}
        </>}
      />
      {success ? <div className="success-notice" role="status">{success}<button aria-label="Sulge teade" onClick={() => setSuccess('')}>×</button></div> : null}
      {installError ? <div className="action-error" role="alert">{installError}</div> : null}
      {!a2Complete ? <div className="form-hint">A2 õppekava: {a2Count}/{A2_LESSON_COUNT} tundi paigaldatud. Paigaldus kasutab stabiilseid tunni-ID-sid ega loo duplikaate.</div> : null}

      <div className="lib2-search">
        <Search size={20} aria-hidden="true" />
        <input ref={searchRef} type="search" aria-label="Otsi õppevara" placeholder="Otsi: partitiiv, tööintervjuu, kirjutamine B1…" value={q} onChange={(event) => setParam({ q: event.target.value, jarjestus: '' }, { replace: true })} />
        {q ? <button type="button" className="lib2-clear" aria-label="Tühjenda otsing" onClick={() => setParam({ q: '' })}><X size={16} /></button> : <kbd aria-hidden="true">/</kbd>}
      </div>

      {subjects.length > 1 ? (
        <div className="lib2-subjects" role="tablist" aria-label="Aine">
          {subjects.map((facet) => <button type="button" role="tab" key={facet.key} aria-selected={subject === facet.key} className={subject === facet.key ? 'is-active' : ''} onClick={() => { rememberSubject(facet.key); setParam({ aine: facet.key, tase: '', moodul: '' }); }}>{facet.label} <span>{facet.count}</span></button>)}
        </div>
      ) : null}
      {levels.length > 1 ? (
        <div className="lib2-levels" role="group" aria-label="Tase">
          {levels.map((facet) => <button type="button" key={facet.key} title={facet.title} className={level === facet.key ? 'is-active' : ''} aria-pressed={level === facet.key} onClick={() => setParam({ tase: facet.key, moodul: '' })}>{facet.label} <span>{facet.count}</span></button>)}
          <button type="button" className={!level ? 'is-active' : ''} aria-pressed={!level} onClick={() => setParam({ tase: 'all', moodul: '' })}>Kõik tasemed</button>
        </div>
      ) : null}

      {subjectCourses.length ? (
        <nav className="lib2-course-link" aria-label="Veebis loodud kursused">
          <span>🎓 {levelCourse ? <><b>{levelCourse.title}</b> on veebis loodud kursus: moodulid ja tunnid muudad kursuse lehel.</> : 'Veebis loodud kursused:'}</span>
          <span className="lib2-course-links">{(levelCourse ? [levelCourse] : subjectCourses).map((course) => <Link key={course.id} to={courseLink(course.id)}>{levelCourse ? 'Ava kursuse leht →' : course.title}</Link>)}</span>
        </nav>
      ) : null}

      <div className="lib2-body">
        <aside className="lib2-toc" aria-label="Moodulid">
          <label className="lib2-toc-select"><span>Moodul</span>
            <select value={module} onChange={(event) => setParam({ moodul: event.target.value })}>
              <option value="">Kõik moodulid</option>
              {modules.map((facet) => <option value={facet.key} key={facet.key}>{level ? '' : `${facet.level} · `}{facet.label} ({facet.count})</option>)}
            </select>
          </label>
          <ul>
            <li><button type="button" className={!module ? 'is-active' : ''} onClick={() => setParam({ moodul: '' })}>Kõik moodulid</button></li>
            {modules.map((facet) => <li key={facet.key}><button type="button" className={module === facet.key ? 'is-active' : ''} onClick={() => setParam({ moodul: module === facet.key ? '' : facet.key })}>{!level ? <b>{facet.level}</b> : null}<span>{facet.label}</span><small>{facet.count}</small></button></li>)}
          </ul>
        </aside>

        <section className="lib2-results" aria-label="Õppematerjalid">
          <div className="lib2-filters">
            <div className="lib2-chips" role="group" aria-label="Minu valik">
              <button type="button" className={onlyFav ? 'is-active' : ''} aria-pressed={onlyFav} onClick={() => setParam({ lemmikud: onlyFav ? '' : '1' })}><Star size={14} /> Lemmikud</button>
              <button type="button" className={onlyMine ? 'is-active' : ''} aria-pressed={onlyMine} onClick={() => setParam({ minu: onlyMine ? '' : '1' })}>Minu loodud</button>
              <button type="button" className={moreFilters ? 'is-active' : ''} aria-expanded={moreFilters} onClick={() => setMoreFilters(!moreFilters)}><SlidersHorizontal size={14} /> Filtrid{type || phaseFilter ? ' •' : ''}</button>
            </div>
            {moreFilters ? <>
            <label className="lib2-sort"><span>Tüüp</span>
              <select aria-label="Materjali tüüp" value={type} onChange={(event) => setParam({ tyyp: event.target.value })}>
                <option value="">Kõik tüübid</option>
                {types.map((facet) => <option value={facet.key} key={facet.key}>{facet.label} ({facet.count})</option>)}
              </select>
            </label>
            <label className="lib2-sort"><span>Töölehed</span>
              <select aria-label="Töölehtede olek" value={phaseFilter} onChange={(event) => setParam({ lehed: event.target.value })}>
                <option value="">Kõik</option>
                {Object.entries(PHASE_FILTERS).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
              </select>
            </label>
            <label className="lib2-sort"><span>Järjestus</span>
              <select value={sort} onChange={(event) => setParam({ jarjestus: event.target.value })}>
                {Object.entries(SORTS).filter(([key]) => key !== 'relevance' || q.trim()).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
              </select>
            </label>
            </> : null}
          </div>
          <p className="lib2-count" aria-live="polite">{results.length} materjali{filtersOn ? <> · <button type="button" onClick={() => setSearchParams(new globalThis.URLSearchParams())}>Tühjenda filtrid</button></> : null}</p>

          {grammar.length ? (
            // „Grammatika” looks like a module section (owner 2026-10-21: the first version was a ragged list): one row a
            // topic with its lesson, the Õpik sheet and the same actions column as the lessons below
            <div className="lib2-section lib2-grammar">
              <h3><span>{level}</span>Grammatikateemad<small>{grammar.length} {grammar.length === 1 ? 'teema' : 'teemat'}</small></h3>
              <ul className="lib2-list">{grammar.flatMap(({ topic, lessons }, index) => lessons.map((item, li) => {
                const opik = item.phases?.find((phase) => phase.id === 'opik' && phase.state === 'published');
                return (
                  <li className="lib2-row lib2-grammar-row" key={`${topic}-${item.key}`} data-entity="library-item" data-lesson-id={item.sourceId || item.id || undefined} data-entity-title={`${topic} · ${item.title}`}>
                    <span className="lib2-grammar-num" aria-hidden="true">{li === 0 ? `${index + 1}.` : ''}</span>
                    <i className="lib2-icon tone-grammar" aria-hidden="true"><BookOpen size={18} /></i>
                    <button type="button" className="lib2-main" data-entity-action="details" onClick={() => setSelected(item)}>
                      <strong>{topic}</strong>
                      <small>{[`Tund ${item.lessonNumber || item.sourceId.replace(/^est-/, '')}`, item.title, item.moduleTitle].filter(Boolean).join(' · ')}</small>
                    </button>
                    <span className="lib2-meta">{opik ? <button type="button" className="lib2-phase is-published" data-entity-action="opik" onClick={() => openPhase(item, 'opik')} title="Õpiku reegel ja harjutused">Õpik</button> : null}</span>
                    <span className="lib2-actions">
                      <button type="button" className="lib2-act" data-entity-action="view" aria-label={`Vaata: ${item.title}`} title="Vaata" onClick={() => open(item)}><Eye size={16} /></button>
                      <button type="button" className="lib2-act lib2-act--assign" data-entity-action="assign" title="Määra õpilastele" onClick={() => setAssigning(item)}><Send size={15} /> Määra</button>
                    </span>
                  </li>
                );
              }))}</ul>
            </div>
          ) : null}
          {results.length ? sections.map((section) => (
            <div className="lib2-section" key={section.key}>
              {section.label ? <h3>{section.level ? <span>{section.level}</span> : null}{section.label}<small>{section.results.length}</small>{moduleProgress.get(section.key) ? <em className="lib2-module-progress">{moduleProgress.get(section.key)}</em> : null}<ModuleChanged results={section.results} />{isAdmin && moduleProgress.get(section.key) && !courseForLevelKey(courses, section.level) ? <button type="button" className="lib2-module-drafts" disabled={Boolean(moduleDrafts.key)} onClick={() => prepareModuleSheets(section)} title="Loob puuduvad lehed, lisab tunni pildid ja avaldab kvaliteedikontrolli läbinud lehed">{moduleDrafts.key === section.key ? moduleDrafts.text || 'Töötan…' : 'Valmista moodul ette'}</button> : null}</h3> : null}
              <ul className="lib2-list">{section.results.map(row)}</ul>
            </div>
          )) : <Card><EmptyState title="Midagi ei leitud" description={onlyFav ? 'Lemmikuid pole veel — märgi materjal tärniga.' : 'Proovi teist sõna või tühjenda filtrid.'} /></Card>}
          {results.length > limit ? <div className="lib2-more"><Button variant="secondary" onClick={() => setLimit(limit + PAGE)}>Näita veel ({results.length - limit})</Button></div> : null}
        </section>
      </div>

      <Modal
        open={Boolean(selected)}
        title={selected?.title || 'Õppematerjal'}
        onClose={() => setSelected(null)}
        footer={<>{selected?.kind !== 'exercise' && selected?.sourceId ? <Button variant="secondary" onClick={() => navigate(`/library/lessons/${encodeURIComponent(selected.sourceId)}/worksheets/discover`)}><Sparkles size={16} /> Tunni töölehed</Button> : null}{selected?.kind !== 'exercise' && selected?.sourceId && (!usesLessonEngine(selected) || hasStudioDoc(selected)) ? <Button variant="secondary" onClick={() => navigate(`/library/worksheets/${encodeURIComponent(selected.sourceId)}`)}>{hasStudioDoc(selected) ? 'Muuda töölehte' : 'Loo tööleht'}</Button> : null}<Button variant="secondary" onClick={() => { if (selected?.kind === 'exercise') setExerciseEditing(selected); else setEditing(selected); setSelected(null); }}>Muuda</Button><Button variant="secondary" onClick={() => { setPreviewing(selected); setSelected(null); }}>Eelvaade</Button><Button onClick={() => { setAssigning(selected); setSelected(null); }}>Määra õpilastele</Button></>}
      >
        {selected ? <div className="library-detail"><Badge tone={LIBRARY_TYPES[selected.type]?.tone}>{selected.typeLabel}</Badge><p className="library-detail__plan">{selected.description || 'Materjalil ei ole kirjeldust.'}</p><dl><div><dt>Tase</dt><dd>{selected.level || selected.ageGroup || '—'}</dd></div><div><dt>Moodul</dt><dd>{selected.moduleTitle || selected.curriculum || selected.topic || '—'}</dd></div>{selected.languageFocus ? <div><dt>Keelefookus</dt><dd>{selected.languageFocus}</dd></div> : null}{selected.source?.goal ? <div><dt>Eesmärk</dt><dd>{selected.source.goal}</dd></div> : null}<div><dt>Failid</dt><dd>{selected.fileCount || '—'}</dd></div><div><dt>Muudetud</dt><dd>{shortDate(selected.updatedAt) || '—'}{selected.authorName ? ` · ${selected.authorName}` : ''}</dd></div></dl></div> : null}
      </Modal>
      {previewing ? <MaterialPreview item={previewing} worksheetRepository={worksheetRepository} onOpenPhase={openPhase} onClose={() => setPreviewing(null)} onEditWorksheet={previewing.sourceId ? openWorksheet : undefined} /> : null}
      {editing !== undefined ? <MaterialEditor item={editing} repository={repository} user={user} onOpenWorksheet={openWorksheet} onOpenPhase={openPhase} onPreview={(item) => { setEditing(undefined); setPreviewing(item); }} onClose={() => setEditing(undefined)} onSaved={(result) => { setEditing(undefined); setSuccess(`„${result.title}” ${result.created ? 'loodi' : 'salvestati'}.`); state.reload(); }} /> : null}
      {exerciseEditing !== undefined ? <ExerciseEditor item={exerciseEditing} repository={repository} user={user} onClose={() => setExerciseEditing(undefined)} onSaved={(result) => { setExerciseEditing(undefined); setSuccess(`Harjutus „${result.title}” ${result.created ? 'loodi' : 'salvestati'}.`); state.reload(); }} /> : null}
      {creatingCourse ? <NewCourseDialog repository={courseRepository} user={user} takenTitles={[...new Set(items.map((item) => item.level).filter(Boolean)), ...courses.map((course) => course.title)]} onClose={() => setCreatingCourse(false)} onCreated={(course) => { setCreatingCourse(false); navigate(courseLink(course.id)); }} /> : null}
      {assigning ? <AssignmentModal item={assigning} user={user} repository={repository} studentRepository={studentRepository} groupRepository={groupRepository} onClose={() => setAssigning(null)} onAssigned={(result) => {
        const live = assigning.source?.worksheetDoc?.blocks?.length || result.sheets?.length ? (result.assignments || []).slice(0, 6) : [];
        setAssigning(null);
        // „Jätka olemasolevat”: no new sheet for those students, they go on with the open one
        const given = result.continued ? `: uusi töid ${result.created || 0}, olemasolevat jätkatakse ${result.continued}` : ` määrati ${result.count} õpilasele`;
        setSuccess(<>„{assigning.title}”{result.sheets?.length ? ` (${result.sheets.join(', ')})` : ''}{given}.{live.length ? <span className="assign-live-links"> Jälgi tunnis otse: {live.map((a) => <Link key={a.id} to={`/library/worksheets/live/${a.id}`}>{a.studentName || 'õpilane'}</Link>)}</span> : null}</>);
      }} /> : null}
    </div>
  );
}
