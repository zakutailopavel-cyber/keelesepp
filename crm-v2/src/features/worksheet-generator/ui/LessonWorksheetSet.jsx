import { ArrowLeft, BarChart3, Database, FilePenLine, PackagePlus, RefreshCw, Sparkles, Target } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../../app/AuthContext.jsx';
import { Badge, Button, Card, ErrorState, LoadingState, PageHeader } from '../../../components/ui/index.js';
import { askConfirm } from '../../../components/ui/ConfirmHost.jsx';
import { useAsyncData } from '../../../hooks/useAsyncData.js';
import { lessonWorksheetsService } from '../../../services/firebase/lessonWorksheets.js';
import { levelVocabularyService } from '../../../services/firebase/levelVocabulary.js';
import { FOCUS_PHASES, focusWorksheetId } from '../engine/focusWorksheet.js';
import { CORE_SHEETS, generateCoreSheets, generateFocusSheet } from './lessonGeneration.js';
import { canCreateContentPackDraft, createContentPackDraft } from '../factory/factory.js';
import { generatorProfileForLesson, profileDraftForLesson, resolveGeneratorProfile } from '../profiles/index.js';
import ContentPackFactoryPanel from './ContentPackFactoryPanel.jsx';
import GeneratorProfileEditor from './GeneratorProfileEditor.jsx';
import '../generator.css';

const CORE = CORE_SHEETS;

const shortDate = (value) => value ? new Intl.DateTimeFormat('et-EE', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)) : '—';

export default function LessonWorksheetSet({ repository = lessonWorksheetsService, vocabularyRepository = levelVocabularyService }) {
  const { lessonId } = useParams();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const [busy, setBusy] = useState(false);
  const [focusBusy, setFocusBusy] = useState(false);
  const [profileBusy, setProfileBusy] = useState(false);
  const [profileEditing, setProfileEditing] = useState(false);
  const [factoryDraft, setFactoryDraft] = useState(null);
  const factoryQueryHandled = useRef(false);
  const [notice, setNotice] = useState('');
  const [difficulty, setDifficulty] = useState('core');
  const [focusId, setFocusId] = useState('');
  const [focusPhase, setFocusPhase] = useState('full');
  const [error, setError] = useState('');
  const state = useAsyncData(async () => {
    const [lesson, sheets] = await Promise.all([
      repository.loadLesson(lessonId),
      repository.list(lessonId),
    ]);
    return { lesson, sheets };
  }, [lessonId, repository]);
  const vocabularyState = useAsyncData(async () => vocabularyRepository.load().catch((loadError) => ({
    lexicon: [],
    source: '',
    wordCount: 0,
    error: loadError?.message || 'Tasemesõnastikku ei saanud laadida.',
  })), [vocabularyRepository]);

  useEffect(() => {
    const lesson = state.data?.lesson;
    if (!lesson || factoryQueryHandled.current || searchParams.get('factory') !== '1') return;
    factoryQueryHandled.current = true;
    setFactoryDraft(createContentPackDraft(lesson));
    setProfileEditing(false);
  }, [searchParams, state.data?.lesson]);

  if (state.loading) return <LoadingState label="Laen tunni töölehti…" />;
  if (state.error) return <ErrorState message={state.error.message} onRetry={state.reload} />;

  const lesson = state.data.lesson;
  const sheets = state.data.sheets;
  const byId = new Map(sheets.map((sheet) => [sheet.worksheetId || sheet.id, sheet]));
  const resolvedProfile = resolveGeneratorProfile(lessonId, lesson);
  const profile = generatorProfileForLesson(lessonId, lesson);
  const profileDraft = profileDraftForLesson(lessonId, lesson);
  const levelVocabulary = vocabularyState.data || { lexicon: [], source: '', wordCount: 0 };
  const coreSheets = CORE.map(({ id }) => byId.get(id)).filter(Boolean);
  const focusSheets = sheets.filter((sheet) => sheet.role === 'focus');
  const selectedFocusId = focusId || profile?.focuses?.[0]?.id || '';
  const anyBusy = busy || focusBusy || profileBusy;

  const startFactory = () => {
    setFactoryDraft(createContentPackDraft(lesson));
    setProfileEditing(false);
  };


  const saveProfile = async (nextProfile, readiness) => {
    setProfileBusy(true); setError(''); setNotice('');
    try {
      await repository.saveGeneratorProfile({
        lessonId,
        profile: nextProfile,
        user,
        baseUpdatedAt: lesson.generatorProfileUpdatedAt || '',
      });
      setNotice(readiness.ready
        ? 'Generaatori sisupakett salvestati ja on genereerimiseks valmis.'
        : 'Generaatori sisupaketi mustand salvestati. Täida readiness nõuded enne genereerimist.');
      setProfileEditing(false);
      setFactoryDraft(null);
      state.reload();
    } catch (profileError) {
      setError(profileError.message || 'Generaatori sisupaketi salvestamine ebaõnnestus.');
    } finally {
      setProfileBusy(false);
    }
  };

  const generate = async () => {
    const existing = coreSheets;
    if (existing.length && !(await askConfirm(`Tunnil on juba ${existing.length} põhitöölehte. Genereerimine loob neist uue mustandiversiooni; avaldatud versioon jääb alles. Jätkata?`, { confirmLabel: 'Genereeri' }))) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const { variant } = await generateCoreSheets({ repository, lessonId, lesson, profile, sheets, levelVocabulary, difficulty, user });
      setNotice(`Kolm erinevat töölehte salvestati mustandina (variant ${variant}). Ava need kontrollimiseks ja avalda ükshaaval.`);
      state.reload();
    } catch (generationError) {
      setError(generationError.message || 'Töölehtede genereerimine ebaõnnestus.');
    } finally {
      setBusy(false);
    }
  };

  const generateFocus = async () => {
    if (!profile || !selectedFocusId) return;
    const focus = (profile.focuses || []).find((item) => item.id === selectedFocusId);
    if (!focus) {
      setError('Valitud fookust ei leitud.');
      return;
    }
    const worksheetId = focusWorksheetId({ focusIds: [selectedFocusId], phase: focusPhase });
    const current = byId.get(worksheetId);
    if (current && !(await askConfirm(`Fookuse tööleht „${current.displayLabel || current.title}” on juba olemas. Loon sellest uue mustandiversiooni; avaldatud versioon jääb alles. Jätkata?`, { confirmLabel: 'Genereeri' }))) return;

    setFocusBusy(true); setError(''); setNotice('');
    try {
      const { displayLabel, variant } = await generateFocusSheet({ repository, lessonId, lesson, profile, sheets, levelVocabulary, difficulty, focusId: selectedFocusId, phase: focusPhase, user });
      setNotice(`Fookuse tööleht „${displayLabel}” salvestati mustandina (variant ${variant}).`);
      state.reload();
    } catch (generationError) {
      setError(generationError.message || 'Fookuse töölehe genereerimine ebaõnnestus.');
    } finally {
      setFocusBusy(false);
    }
  };

  return (
    <div className="page-content generator-set-page" data-theme-scope="light">
      <Link className="generator-back" to="/library"><ArrowLeft size={16} /> Õppevara</Link>
      <PageHeader
        eyebrow="Tunni töölehed"
        title={lesson.title || 'Õppetund'}
        description="Avasta loob konteksti, Harjuta kinnistab täpsust ja Kasuta viib õpitu rääkimisse või kirjutamisse."
        actions={(
          <div className="generator-actions">
            <Link className="button button--secondary" to="/library/worksheet-generator"><BarChart3 size={17} /> Katvus</Link>
            {!lesson.generatorProfile && canCreateContentPackDraft(lesson) ? <Button variant="secondary" onClick={startFactory} disabled={anyBusy}><PackagePlus size={17} /> Loo sisupaketi mustand</Button> : null}
            <Button variant="secondary" onClick={() => setProfileEditing((value) => !value)} disabled={anyBusy}><Database size={17} /> Generaatori sisu</Button>
            <label className="generator-difficulty"><span>Raskus</span><select aria-label="Töölehtede raskus" value={difficulty} onChange={(event) => setDifficulty(event.target.value)} disabled={anyBusy}><option value="support">Support</option><option value="core">Core</option><option value="challenge">Challenge</option></select></label>
            <Button onClick={generate} loading={busy} disabled={!profile || focusBusy || profileBusy}><Sparkles size={17} /> {coreSheets.length ? 'Genereeri uus variant' : 'Genereeri 3 töölehte'}</Button>
          </div>
        )}
      />
      {!profile ? <div className="generator-message" role="status">Generaator pole selle tunni jaoks veel valmis. Ava „Generaatori sisu” ja täida sisupaketi readiness nõuded.</div> : null}
      {resolvedProfile.fallback && resolvedProfile.embeddedDraft ? <div className="generator-message is-warning" role="status">Õppetunni sisupaketi mustand pole veel valmis; genereerimine kasutab seni kontrollitud Git fallback’i.</div> : null}
      {levelVocabulary.error ? <div className="generator-message is-warning" role="status">Tasemesõnastik: {levelVocabulary.error} Tunni temaatiline sõnavara jääb kasutusse, kuid CEFR-audit on piiratud.</div> : null}
      {error ? <div className="generator-message is-error" role="alert">{error}</div> : null}
      {notice ? <div className="generator-message is-ok" role="status">{notice}</div> : null}


      {factoryDraft && !profileEditing ? <ContentPackFactoryPanel draft={factoryDraft} onEdit={() => setProfileEditing(true)} onCancel={() => setFactoryDraft(null)} /> : null}

      {profileEditing ? (
        <GeneratorProfileEditor
          key={factoryDraft ? `factory-${lessonId}` : lesson.generatorProfileUpdatedAt || profileDraft.source || 'new'}
          lesson={lesson}
          initialProfile={factoryDraft?.profile || profileDraft.profile}
          source={factoryDraft ? 'factory' : profileDraft.source}
          updatedAt={lesson.generatorProfileUpdatedAt || ''}
          onSave={saveProfile}
          saving={profileBusy}
          onCancel={() => setProfileEditing(false)}
        />
      ) : null}

      <div className="generator-sheet-grid">
        {CORE.map((meta) => {
          const sheet = byId.get(meta.id);
          return (
            <Card key={meta.id} className="generator-sheet-card">
              <div className="generator-sheet-head"><span>{meta.slot}</span><div><h2>{meta.label.replace(/^\d\s*/, '')}</h2><p>{meta.id === 'discover' ? 'Märka ja saa aru' : meta.id === 'practice' ? 'Harjuta täpsust' : 'Kasuta iseseisvalt'}</p></div></div>
              {sheet ? <><div className="generator-sheet-meta"><Badge tone={sheet.worksheetDocStatus === 'published' ? 'green' : 'yellow'}>{sheet.worksheetDocStatus === 'published' ? 'Avaldatud' : 'Mustand'}</Badge><span>{sheet.worksheetDoc?.blocks?.length || 0} plokki</span><span>v{sheet.worksheetDocVersion}</span></div><p className="generator-updated">Muudetud {shortDate(sheet.worksheetDocUpdatedAt)}</p><Link className="button button--primary" to={`/library/lessons/${encodeURIComponent(lessonId)}/worksheets/${meta.id}`}><FilePenLine size={16} /> Ava konstruktoris</Link></> : <><div className="generator-empty"><RefreshCw size={20} /><p>Mustandit pole veel loodud.</p></div><Link className="button button--secondary" to={`/library/lessons/${encodeURIComponent(lessonId)}/worksheets/${meta.id}`}><FilePenLine size={16} /> Loo tühi leht konstruktoris</Link></>}
            </Card>
          );
        })}
      </div>

      {profile && (
        <section className="generator-focus-section" aria-labelledby="focus-generator-title">
          <div className="generator-focus-heading">
            <div><Target size={20} aria-hidden="true" /><div><h2 id="focus-generator-title">Tööleht konkreetse fookuse järgi</h2><p>Loo eraldi leht ühe tunni fookuse harjutamiseks, ilma kolme põhitöölehte muutmata.</p></div></div>
          </div>
          <Card className="generator-focus-builder">
            <label><span>Fookus</span><select aria-label="Töölehe fookus" value={selectedFocusId} onChange={(event) => setFocusId(event.target.value)} disabled={anyBusy}>{(profile.focuses || []).map((focus) => <option value={focus.id} key={focus.id}>{focus.label}</option>)}</select></label>
            <label><span>Etapp</span><select aria-label="Fookuse töölehe etapp" value={focusPhase} onChange={(event) => setFocusPhase(event.target.value)} disabled={anyBusy}>{FOCUS_PHASES.map((phase) => <option value={phase.id} key={phase.id}>{phase.label}</option>)}</select></label>
            <Button onClick={generateFocus} loading={focusBusy} disabled={!selectedFocusId || busy}><Target size={16} /> Genereeri fookuse tööleht</Button>
          </Card>

          {focusSheets.length > 0 ? (
            <div className="generator-focus-grid">
              {focusSheets.map((sheet) => {
                const worksheetId = sheet.worksheetId || sheet.id;
                return (
                  <Card key={worksheetId} className="generator-focus-card">
                    <div><h3>{sheet.displayLabel || sheet.title}</h3><p>{sheet.generation?.difficulty || 'core'} · variant {sheet.generation?.variant || sheet.worksheetDocVersion || 1}</p></div>
                    <div className="generator-sheet-meta"><Badge tone={sheet.worksheetDocStatus === 'published' ? 'green' : 'yellow'}>{sheet.worksheetDocStatus === 'published' ? 'Avaldatud' : 'Mustand'}</Badge><span>{sheet.worksheetDoc?.blocks?.length || 0} plokki</span><span>v{sheet.worksheetDocVersion}</span></div>
                    <Link className="button button--primary" to={`/library/lessons/${encodeURIComponent(lessonId)}/worksheets/${encodeURIComponent(worksheetId)}`}><FilePenLine size={16} /> Ava konstruktoris</Link>
                  </Card>
                );
              })}
            </div>
          ) : <p className="generator-focus-empty">Eraldi fookuse töölehti pole veel loodud.</p>}
        </section>
      )}
    </div>
  );
}
