'use strict';
// KeeleSepp lesson transcriber: runs on the school Mac, free (whisper.cpp), no audio leaves our own Firebase.
// Loop: hand over forgotten recordings → transcribe "uploaded" ones → delete audio older than 60 days (short learner
// clips stay up to CLIP_KEEP_DAYS, retention.js).
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFile, spawn } = require('node:child_process');
const { promisify } = require('node:util');
const admin = require('firebase-admin');
const { reviewPrompt, parseReview, applyReview, dismissedPairs, isDismissed, learnerSpeech, ekiEvaluate, summarizeEvaluation, sentencesOf, ekiGrammar, loadDidactics, wordLevel, hardWords, wordsOf, readingPrompt, parseReading, simplifyPrompt, petLessonStats, sentencesPrompt, parseSentences, withoutGap, lessonParts, joinedTranscript, partsFinished, ANALYSIS_VERSION, learnerSentences, recastHolds, isCorrection, judgeCorrection, teacherRecasts, errorTopics, withFocus, GEC_PROMPT, summaryPrompt, askSummary, jsonOf, jsonRequest, needsAnalysis, failedAnalysisUpdate } = require('./analysis');
const { applyCorrections } = require('./accuracy');
const { RU_SURE, RU_CONF, isBrokenAudio, parseHoursWindow, inHoursWindow, mergeDialogue, isAbandoned, isStaleTranscribing, pickModel, workerId, heartbeat, parseVadSegments, groupChunks, STUDENT_CHUNKS, withParts, normWord, flatIntervals, fitWordTimes, parseWhisperJson, isEnglishNoise } = require('./lib');
const { transcribeChunks } = require('./asrPipeline');
const { createMonologueWorker } = require('./monologue');
const { speechProfile } = require('./speechProfile');
const { lessonSources } = require('./lessonSources');
const writingProfiles = require('./writing_profiles');
const { postJson } = require('./httpJson');
const { readMatcher } = require('./readAloud');
const { gecGuard } = require('./gecGuard');
const { gecNoise } = require('./gecNoise');
const { asrGate } = require('./asrGate');
const audioCheck = require('./audioCheck');
const diarize = require('./diarize');
const { teacherProfile } = require('./teacherVoice');
const studentClip = require('./studentClip');
const { createLiveWorker, mergeLines, LINES_FILE, ARCHIVE_FILE, linesFiles, createSaver, chunkName } = require('./liveTranscript');
const { liveTranscribe } = require('./liveAsr');
const { createWhisperServer } = require('./whisperServer');
const { activeLessons, createLessonGuard, fileFlag } = require('./lessonGuard');
const teacherReview = require('./teacherReview');
const studentLocal = require('./studentLocal');
const { clipKeepDays, isKeptClip, retentionStep, keptFiles, strippedLines, analysisMarks, CLIP_KEEP_DAYS_DEFAULT } = require('./retention');

const run = promisify(execFile);
const env = (k, d) => process.env[k] || d;
const BUCKET = env('FIREBASE_STORAGE_BUCKET', 'keelesepp-5136b.firebasestorage.app');
const WHISPER = env('WHISPER_BIN', '/opt/homebrew/bin/whisper-cli');
const VAD_BIN = env('WHISPER_VAD_BIN', path.join(path.dirname(WHISPER), 'whisper-vad-speech-segments'));
const MODEL = env('WHISPER_MODEL', path.join(os.homedir(), 'KeeleSeppTranscriber', 'models', 'ggml-large-v3-turbo.bin'));
// TalTechNLP/whisper-large-v3-turbo-et-verbatim-2604 (MIT), ggml file from its Hugging Face repo
const MODEL_ET = env('WHISPER_MODEL_ET', path.join(path.dirname(MODEL), 'ggml-taltech-et-verbatim-2604.bin'));
const modelFor = (lang) => pickModel(lang, { et: MODEL_ET, general: MODEL }, fs.existsSync);
const VAD_MODEL = env('WHISPER_VAD_MODEL', path.join(path.dirname(MODEL), 'ggml-silero-v5.1.2.bin'));
const FFMPEG = env('FFMPEG_BIN', fs.existsSync('/opt/homebrew/bin/ffmpeg') ? '/opt/homebrew/bin/ffmpeg' : '/opt/homebrew/opt/ffmpeg-full/bin/ffmpeg');
const THREADS = env('WHISPER_THREADS', String(Math.max(2, os.cpus().length - 2)));
const EVERY_MS = Number(env('POLL_SECONDS', '60')) * 1000;
// during a lesson the new 5-min files (and „Tekst kohe”) are looked for this often
const LIVE_MS = Number(env('LIVE_POLL_SECONDS', '15')) * 1000;
// lessons, monologues and analysis only inside this local-time window (e.g. "02-07"); AI text requests from the site
// (answerAiRequests) and the heartbeat run all day. Unset = always (lib.js parseHoursWindow).
const WORK_HOURS = parseHoursWindow(env('TRANSCRIBE_HOURS', ''));
const log = (...a) => console.log(new Date().toISOString(), ...a);
// ASR audit fixes (owner 2026-12-18), each can be switched off in the plist: the learner's looser grouping, the second
// pass that marks words two runs heard differently, the Estonian part of mixed phrases (README „Weak learners”)
const STUDENT_GROUPING = env('ASR_STUDENT_GROUPING', 'on') !== 'off';
const SECOND_PASS = env('ASR_SECOND_PASS', 'on') !== 'off';
const MIXED = env('ASR_MIXED', 'on') !== 'off';
const asrStats = {};
// „Õpilase oma heli” (2026-12-22, studentLocal.js): the learner's own 1-minute files replace the incoming `student`
// audio where they match; a `student` segment waits this long after its end for them (live pass, and a finished lesson
// is claimed only this long after its end when the learner recorded locally). ASR_STUDENT_LOCAL=off → incoming only.
const STUDENT_LOCAL = env('ASR_STUDENT_LOCAL', 'on') !== 'off';
const STUDENT_LOCAL_WAIT_MS = Number(env('STUDENT_LOCAL_WAIT_SECONDS', '150')) * 1000;
// Kakskeelne tuvastus (2026-12-21, asrPipeline.js): the learner's Russian threshold at night and the optional reading check
const NIGHT_RU_SURE = Number(env('NIGHT_RU_SURE', '0.8'));
const NIGHT_RU_CONF = env('NIGHT_RU_CONF', '') === '' ? NaN : Number(env('NIGHT_RU_CONF', ''));
// Estonian word forms (the level lists A1–C1, didactics): the dictionary for the Estonian part of a mixed phrase
let etWords = null;
async function estonianWords() {
  if (etWords) return etWords;
  const forms = (await loadDidactics().catch(() => null))?.forms;
  if (!forms) return null;
  const all = new Set();
  for (const set of Object.values(forms)) for (const w of set) if (w) all.add(normWord(w));
  etWords = (w) => all.has(w);
  return etWords;
}
const HOST = os.hostname().replace(/\.local$/, '');
const STARTED_AT = new Date().toISOString();
// the teachers' voice profiles for „kontaktitund” (teacherVoice.js): numbers only, never audio
const VOICES_DIR = env('VOICES_DIR', path.join(os.homedir(), 'KeeleSeppTranscriber', 'voices'));

admin.initializeApp({ storageBucket: BUCKET }); // credentials: GOOGLE_APPLICATION_CREDENTIALS
const db = admin.firestore();
const bucket = admin.storage().bucket();

async function claim() {
  const snap = await db.collection('lessonRecordings').where('status', '==', 'uploaded').limit(3).get();
  const mine = [];
  for (const d of snap.docs) {
    // the learner's last own file may still be on its way (studentLocal.js): taken at the next poll after the wait
    if (STUDENT_LOCAL && studentLocal.shouldWaitToClaim({ pieces: await localPiecesOf(d.id, d.data().endedAt), endedAt: d.data().endedAt, waitMs: STUDENT_LOCAL_WAIT_MS })) continue;
    const ok = await db.runTransaction(async (tx) => {
      const fresh = await tx.get(d.ref);
      if (fresh.data()?.status !== 'uploaded') return false;
      tx.update(d.ref, { status: 'transcribing', transcribeStartedAt: new Date().toISOString(), transcriber: os.hostname() });
      return true;
    });
    if (ok) mine.push({ id: d.id, ref: d.ref, ...d.data() });
  }
  return mine;
}

// a Storage file → 16 kHz mono WAV in `dir` (a file already converted in this `dir` is used again)
async function toWav(storagePath, dir) {
  const src = path.join(dir, path.basename(storagePath));
  const wav = `${src}.wav`;
  if (fs.existsSync(wav)) return wav;
  await bucket.file(storagePath).download({ destination: src });
  const part = `${src}.part.wav`;
  await run(FFMPEG, ['-y', '-loglevel', 'error', '-i', src, '-ar', '16000', '-ac', '1', '-c:a', 'pcm_s16le', part]);
  fs.renameSync(part, wav);
  return wav;
}

// ── „Õpilase oma heli” (studentLocal.js) ──
// The learner's own files of a recording, listed at most every 20 s per recording (a finished lesson: only while its
// end is recent — the claim's wait needs nothing older).
const localLists = new Map();
async function localPiecesOf(recordingId, endedAt = '') {
  if (!STUDENT_LOCAL) return [];
  const end = Date.parse(endedAt || '');
  if (Number.isFinite(end) && Date.now() > end + STUDENT_LOCAL_WAIT_MS) return [];
  const known = localLists.get(recordingId);
  if (known && Date.now() - known.at < 20 * 1000) return known.pieces;
  const [files] = await bucket.getFiles({ prefix: `lessonRecordings/${recordingId}/studentLocal_` });
  const pieces = studentLocal.localPieces(files);
  localLists.set(recordingId, { at: Date.now(), pieces });
  if (localLists.size > 50) localLists.delete(localLists.keys().next().value);
  return pieces;
}

// A `student` segment's WAV, replaced by the learner's own audio where it matches (else the incoming WAV as it is).
// What was used is noted on the recording (`studentAudio.<file>`: src local|incoming, lagMs, r, cover, reason) so the
// effect can be checked lesson by lesson; a failed note or any error here never stops the transcription.
async function studentWav(seg, rec, dir, incomingWav) {
  if (!STUDENT_LOCAL || seg.track !== 'student' || !rec?.id) return incomingWav;
  let note = null;
  let out = incomingWav;
  try {
    localLists.delete(rec.id); // fresh list: the files that came while waiting count
    const pieces = await localPiecesOf(rec.id);
    if (!pieces.length) return incomingWav;
    const incoming = studentLocal.wavSamples(fs.readFileSync(incomingWav));
    const lengthMs = Math.round((incoming.length / studentLocal.RATE) * 1000);
    const from = (Number(seg.startMs) || 0) - studentLocal.MAX_SHIFT_MS;
    const wideMs = lengthMs + 2 * studentLocal.MAX_SHIFT_MS;
    const parts = [];
    for (const piece of studentLocal.windowPlan(pieces, from, from + wideMs)) {
      const all = studentLocal.wavSamples(fs.readFileSync(await toWav(piece.path, dir)));
      const a = Math.max(0, Math.round(piece.fromSec * studentLocal.RATE));
      const b = Math.min(all.length, Math.round(piece.toSec * studentLocal.RATE));
      if (b > a) parts.push({ atMs: piece.atMs, samples: all.subarray(a, b) });
    }
    if (!parts.length) note = { src: 'incoming', reason: 'no files' };
    else {
      const { wide, filled } = studentLocal.layPieces(parts, wideMs);
      const r = studentLocal.substitute({ incoming, wide, filled });
      note = { src: r.use ? 'local' : 'incoming', reason: r.reason, ...(Number.isFinite(r.lagMs) ? { lagMs: r.lagMs } : {}), ...(Number.isFinite(r.r) ? { r: r.r } : {}), ...(Number.isFinite(r.cover) ? { cover: r.cover } : {}) };
      if (r.use) {
        out = path.join(dir, `${path.basename(seg.path)}.local.wav`);
        fs.writeFileSync(out, studentLocal.wavFile(r.samples));
      }
    }
  } catch (err) {
    log('student local audio error', rec.id, seg.path, err.message);
    note = { src: 'incoming', reason: 'error' };
    out = incomingWav;
  }
  asrStats[note.src === 'local' ? 'localUsed' : 'localFallback'] = (asrStats[note.src === 'local' ? 'localUsed' : 'localFallback'] || 0) + 1;
  const key = path.basename(seg.path).replace(/\.[a-z0-9]+$/i, '').replace(/[^A-Za-z0-9_]/g, '_');
  await rec.ref?.update({ [`studentAudio.${key}`]: { ...note, at: new Date().toISOString() } }).catch(() => {});
  log('student audio', rec.id, seg.path, note.src, note.reason, note.lagMs ?? '', note.r ?? '');
  return out;
}

// ── „kontaktitund”: one `room` track, voices separated on the Mac (diarize.js, teacherVoice.js) ──
// The teacher's profile per teacherUid; „none” is remembered for 6 h so a teacher without web lessons is not looked up
// for every 5-min file.
const profiles = new Map();
async function profileFor(rec) {
  const uid = rec?.teacherUid;
  if (!uid) return null;
  const known = profiles.get(uid);
  if (known && Date.now() - known.at < 6 * 60 * 60 * 1000) return known.profile;
  let profile = null;
  try {
    profile = await teacherProfile({
      teacherUid: uid, cacheDir: VOICES_DIR, model: diarize.embeddingModelName(), exclude: [rec.id], log,
      listRecordings: async () => (await db.collection('lessonRecordings').where('teacherUid', '==', uid)
        .select('status', 'mode', 'segments', 'startedAt', 'audioDeletedAt').get()).docs.map((d) => ({ id: d.id, ...d.data() })),
      voiceOf: async (storagePath) => {
        const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ks-voice-'));
        try {
          const r = diarize.diarizeWav(await toWav(storagePath, dir));
          return r.clusters.find((c) => r.speakers[c.cluster] === 'teacher')?.embedding || null;
        } finally { fs.rmSync(dir, { recursive: true, force: true }); }
      },
      mean: diarize.meanVector,
    });
  } catch (err) { log('voice profile error', err.message); }
  profiles.set(uid, { at: Date.now(), profile });
  return profile;
}
// without a profile the teacher's voice learned from the first parts of this recording carries over to the next ones
const learnedVoices = new Map();

// the room's speech as chunks of one speaker each (+ a note for the recording's `diarization`); models missing or an
// error → the plain VAD chunks with speaker 'room' (shown as text, never counted as the learner's speech)
async function roomChunks(wav, totalMs, seg, rec, vadChunks) {
  const base = { path: seg.path, startMs: seg.startMs || 0 };
  if (!diarize.diarizationAvailable()) return { chunks: vadChunks.map((c) => ({ ...c, speaker: 'room' })), note: { ...base, method: 'none', speakerConfidence: 'none' } };
  try {
    const profile = await profileFor(rec);
    const learned = learnedVoices.get(rec?.id) || null;
    const r = diarize.diarizeWav(wav, { teacherProfile: profile?.embedding || learned, profileSource: profile ? 'profile' : 'recording', numSpeakers: Number(rec?.speakerCount) || 0 });
    if (!profile && rec?.id) {
      const voice = r.clusters.filter((c) => r.speakers[c.cluster] === 'teacher' && c.embedding?.length).map((c) => c.embedding);
      if (voice.length) learnedVoices.set(rec.id, diarize.meanVector([...(learned ? [learned] : []), ...voice]));
    }
    const chunks = diarize.speakerChunks(r.turns, r.speakers, { totalMs });
    // the separation heard nobody but the VAD did (very quiet speech): kept as undivided room speech, not lost
    if (!chunks.length && vadChunks.length) return { chunks: vadChunks.map((c) => ({ ...c, speaker: 'room' })), note: { ...base, method: 'empty', speakerConfidence: 'none' } };
    return { chunks, note: { ...base, ...diarize.partNote(r, chunks) } };
  } catch (err) {
    log('diarization error', seg.path, err.message);
    return { chunks: vadChunks.map((c) => ({ ...c, speaker: 'room' })), note: { ...base, method: 'error', speakerConfidence: 'none' } };
  }
}

// One track segment (5 min of one speaker; a `room` track: the whole classroom): speech is cut into chunks (VAD, or
// the voice separation for `room`), the language of each chunk is detected (Estonian → TalTech's Estonian model,
// Russian / English → the general model) and every chunk is transcribed on its own without carrying text from the
// previous one (-mc 0), which stops whisper's repetition loops. `notes` collects the room's diarization notes.
// `vad` (optional array): the learner's raw VAD speech intervals of this segment are added to it as a flat list in lesson
// ms (MEASURES_SPEC F3, saved as `studentVad` on the recording)
async function transcribeSegment(seg, lessonLang, dir, { rec = null, notes = null, vad = null } = {}) {
  const wav = await studentWav(seg, rec, dir, await toWav(seg.path, dir));
  const totalMs = Math.round(((fs.statSync(wav).size - 44) / 32000) * 1000);
  let chunks = [{ startMs: 0, endMs: totalMs }];
  if (fs.existsSync(VAD_BIN) && fs.existsSync(VAD_MODEL)) {
    const { stdout } = await run(VAD_BIN, ['-vm', VAD_MODEL, '-f', wav], { maxBuffer: 16 * 1024 * 1024 });
    if (vad && seg.track === 'student') vad.push(...flatIntervals(parseVadSegments(stdout), seg.startMs || 0));
    // the learner's slow speech is not cut into 1–2 s scraps (lib.js STUDENT_CHUNKS, ASR audit 2026-12-18)
    const speech = parseVadSegments(stdout);
    chunks = seg.track === 'student' && STUDENT_GROUPING
      ? withParts(groupChunks(speech, { totalMs, ...STUDENT_CHUNKS }), groupChunks(speech, { totalMs }))
      : groupChunks(speech, { totalMs });
  }
  if (seg.track === 'room') {
    const room = await roomChunks(wav, totalMs, seg, rec, chunks);
    chunks = room.chunks;
    notes?.push(room.note);
  }
  return transcribeChunks(wav, chunks, { speaker: seg.track, lessonLang, offsetMs: seg.startMs || 0, onChunk: progress }, {
    run, whisper: WHISPER, ffmpeg: FFMPEG, threads: THREADS, generalModel: MODEL, modelFor,
    secondPass: SECOND_PASS, mixed: MIXED, isKnownEt: await estonianWords(), stats: asrStats,
    // the learner's Russian at night: the detector rule (0.8); NIGHT_RU_CONF switches on the live rule's reading check
    ruSure: NIGHT_RU_SURE, ...(Number.isFinite(NIGHT_RU_CONF) ? { ruConf: NIGHT_RU_CONF } : {}),
  });
}

// heartbeat for the lesson room („Transkribeerija töötab”); a failed write never stops the work
let current = { state: 'idle', recordingId: '' };
async function beat() {
  try {
    await db.collection('transcriberStatus').doc(workerId(HOST)).set(heartbeat({ host: HOST, startedAt: STARTED_AT, hours: WORK_HOURS ? `${String(WORK_HOURS.from).padStart(2, '0')}-${String(WORK_HOURS.to).padStart(2, '0')}` : '', windowOpen: inHoursWindow(new Date(), WORK_HOURS), live: liveBeat(), ...current }));
  } catch (err) { log('heartbeat error', err.message); }
}

// keep the Mac awake while a lesson is being transcribed (macOS caffeinate; ignored elsewhere)
function stayAwake() {
  if (process.platform !== 'darwin') return () => {};
  try {
    const child = spawn('/usr/bin/caffeinate', ['-i', '-w', String(process.pid)], { stdio: 'ignore' });
    child.on('error', () => {});
    return () => child.kill();
  } catch { return () => {}; }
}

// Segments already turned into text during the lesson (`doneSegments`, raw lines in `rawLines`) are not done again.
const segmentsLeft = (rec) => [...(rec.segments || [])]
  .filter((seg) => !(rec.doneSegments || []).includes(seg.path))
  .sort((a, b) => a.startMs - b.startMs);

async function transcribe(rec) {
  current = { state: 'transcribing', recordingId: rec.id };
  await beat();
  const awake = stayAwake();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `ks-rec-${rec.id}-`));
  const started = Date.now();
  for (const k of Object.keys(asrStats)) delete asrStats[k];
  try {
    const lines = [...(rec.rawLines || [])];
    const left = segmentsLeft(rec);
    const total = (rec.segments || []).length || left.length;
    const notes = [];
    const skipped = [];
    const vad = [...(Array.isArray(rec.studentVad) ? rec.studentVad : [])];
    for (const [index, seg] of left.entries()) {
      // „Tunni kaitse”: a lesson began while the night batch ran — what is done is saved and the rest waits (the
      // recording goes back to „uploaded”; the next run starts after the saved segments, like liveWork's text)
      if (lessonGuard.check()) {
        lessonGuard.held('transcribe');
        const voicesSoFar = notes.length ? diarize.diarizationSummary(rec.diarization, notes, diarize.embeddingModelName()) : null;
        const fitted = fitWordTimes(lines, null, { log: (m) => log(m, rec.id) });
        await rec.ref.update({
          ...(voicesSoFar ? { diarization: voicesSoFar, speakerConfidence: voicesSoFar.speakerConfidence } : {}),
          rawLines: fitted.rawLines,
          ...(index ? { doneSegments: admin.firestore.FieldValue.arrayUnion(...left.slice(0, index).map((x) => x.path)) } : {}),
          ...(vad.length ? { studentVad: vad } : {}),
          ...(skipped.length ? { skippedSegments: admin.firestore.FieldValue.arrayUnion(...skipped) } : {}),
          status: 'uploaded', pausedForLessonAt: new Date().toISOString(),
        });
        log('paused for a lesson', rec.id, `${index}/${left.length} segments done`);
        return;
      }
      current = { state: 'transcribing', recordingId: rec.id, progress: { done: total - left.length + index, total } };
      await beat();
      try {
        lines.push(...await transcribeSegment(seg, rec.language || 'et', dir, { rec, notes, vad }));
      } catch (err) {
        if (!isBrokenAudio(err)) throw err;
        skipped.push(seg.path);
        log('broken audio skipped', rec.id, seg.path);
      }
    }
    // every file broken (now or already during the lesson): nothing to show, fail as before
    const allSkipped = new Set([...(rec.skippedSegments || []), ...skipped]);
    if (allSkipped.size && !lines.length && allSkipped.size >= (rec.segments || []).length) throw new Error(`all ${allSkipped.size} audio files broken`);
    // the document must stay under Firestore's 1 MB: word times are dropped first from rawLines, then from the transcript
    const fitted = fitWordTimes(lines, mergeDialogue(lines), { log: (m) => log(m, rec.id) });
    lines.splice(0, lines.length, ...fitted.rawLines);
    const transcript = fitted.transcript;
    // a classroom lesson: how its voices were told apart (speakerConfidence 'low' = no teacher profile, check by ear)
    const voices = notes.length ? diarize.diarizationSummary(rec.diarization, notes, diarize.embeddingModelName()) : null;
    learnedVoices.delete(rec.id);
    await rec.ref.update({
      ...(voices ? { diarization: voices, speakerConfidence: voices.speakerConfidence } : {}),
      rawLines: lines, doneSegments: (rec.segments || []).map((seg) => seg.path),
      ...(vad.length ? { studentVad: vad } : {}),
      ...(skipped.length ? { skippedSegments: admin.firestore.FieldValue.arrayUnion(...skipped) } : {}),
      status: 'done', transcript, transcribedAt: new Date().toISOString(),
      // the learner's ASR checks (2026-12-18): chunks run twice, mixed phrases tried / with Estonian kept (numbers only)
      asrChecks: { version: 1, grouping: STUDENT_GROUPING, secondPass: asrStats.secondPass || 0, secondPassCut: asrStats.secondPassCut || 0, mixedTried: asrStats.mixedTried || 0, mixedLines: asrStats.mixedLines || 0, mixedWords: asrStats.mixedWords || 0, chunks: asrStats.chunks || 0, ruChunks: asrStats.ruChunks || 0, langUnsure: asrStats.langUnsure || 0, localUsed: asrStats.localUsed || 0, localFallback: asrStats.localFallback || 0 },
      transcriptModel: path.basename(modelFor(rec.language || 'et')), transcribeSeconds: Math.round((Date.now() - started) / 1000), error: admin.firestore.FieldValue.delete(),
    });
    log('done', rec.id, `${transcript.length} lines`);
  } catch (err) {
    await rec.ref.update({ status: 'failed', error: String(err.message || err).slice(0, 500), failedAt: new Date().toISOString() });
    log('failed', rec.id, err.message);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
    awake();
    current = { state: 'idle', recordingId: '' };
    await beat();
  }
}

async function handOverAbandoned() {
  const snap = await db.collection('lessonRecordings').where('status', '==', 'recording').get();
  for (const d of snap.docs) {
    if (isAbandoned(d.data())) { await d.ref.update({ status: 'uploaded', endedAt: d.data().updatedAt || new Date().toISOString(), abandoned: true }); log('handed over', d.id); }
  }
  // work a dead transcriber had taken (this Mac restarted, or the claim is hours old) goes back to the queue
  const stuck = await db.collection('lessonRecordings').where('status', '==', 'transcribing').get();
  for (const d of stuck.docs) {
    if (isStaleTranscribing(d.data(), { host: os.hostname(), startedAt: STARTED_AT })) { await d.ref.update({ status: 'uploaded', requeuedAt: new Date().toISOString() }); log('requeued', d.id); }
  }
}

// Watchdog: after a network outage a Firestore call may hang forever (seen 2026-10-09). Without progress for this
// long the program exits and launchd (KeepAlive) starts it again.
const STALL_MS = 30 * 60 * 1000;
let lastProgress = Date.now();
const progress = () => { lastProgress = Date.now(); };
function watchdog() {
  if (Date.now() - lastProgress > STALL_MS) { log('no progress for 30 min, restarting'); process.exit(1); }
}

// Full lesson audio goes after 60 days; only the short name-free learner files that are training data (a flagged error
// or a teacher's action inside them) stay up to CLIP_KEEP_DAYS (retention.js, docs/LESSON_RECORDING.md „Säilitamine”).
// A card with recordingConsent === false loses its short files at the next run; an orphan recording keeps nothing long.
const CLIP_KEEP_DAYS = clipKeepDays(env('CLIP_KEEP_DAYS', String(CLIP_KEEP_DAYS_DEFAULT)));
async function deleteOldAudio() {
  const consentOf = new Map(); // studentId → recordingConsent (undefined: unset; null: no card)
  const consent = async (studentId) => {
    if (!studentId) return null;
    if (!consentOf.has(studentId)) {
      const card = await db.collection('students').doc(studentId).get();
      consentOf.set(studentId, card.exists ? card.get('recordingConsent') : null);
    }
    return consentOf.get(studentId);
  };
  const folder = (id) => `lessonRecordings/${id}/`;
  const shortFiles = async (id) => (await bucket.getFiles({ prefix: folder(id) }))[0].filter((f) => isKeptClip(f.name));
  for (const status of ['done', 'failed']) {
    const snap = await db.collection('lessonRecordings').where('status', '==', status)
      .select('startedAt', 'endedAt', 'audioDeletedAt', 'studentId', 'clipsKept', 'clipsDeletedAt').get();
    for (const d of snap.docs) {
      const r = d.data();
      const step = retentionStep(r, { consent: await consent(r.studentId), clipDays: CLIP_KEEP_DAYS });
      if (step === 'none') continue;
      const at = new Date().toISOString();
      if (step === 'audio') {
        const [files] = await bucket.getFiles({ prefix: folder(d.id) });
        const full = (await d.ref.get()).data() || {};
        // Abiline v2: a long lesson's older live lines sit in live-lines-archive.json; both are read, one is written back
        let lines = [];
        for (const name of [ARCHIVE_FILE, LINES_FILE]) {
          const [buf] = await bucket.file(`${folder(d.id)}${name}`).download().catch(() => [null]);
          let more = [];
          try { more = buf ? JSON.parse(buf.toString('utf8')).lines || [] : []; } catch { more = []; }
          for (const l of more) lines = mergeLines(lines, l);
        }
        const marksMs = [...analysisMarks(full)];
        const moments = await db.collection('lessonMoments').where('recordingId', '==', d.id).get();
        for (const m of moments.docs) marksMs.push(m.get('atMs'));
        const fixes = await db.collection('transcriptCorrections').where('recordingId', '==', d.id).get();
        for (const c of fixes.docs) marksMs.push(c.get('startMs'));
        const keep = keptFiles({ files: files.map((f) => f.name), lines, marksMs, clip: full.studentClip });
        for (const f of files) {
          const name = path.basename(f.name);
          if (name !== LINES_FILE && name !== ARCHIVE_FILE && keep.has(name)) continue;
          await f.delete({ ignoreNotFound: true });
        }
        const kept = strippedLines(lines, keep);
        if (kept.length) {
          await bucket.file(`${folder(d.id)}${LINES_FILE}`).save(JSON.stringify({ v: 1, updatedAt: at, lines: kept }), { resumable: false, contentType: 'application/json', metadata: { cacheControl: 'private, no-store' } });
        }
        await d.ref.update({ audioDeletedAt: at, clipsKept: keep.size > 0 });
        log('audio deleted', d.id, keep.size ? `(${keep.size} short files with errors kept)` : '');
      } else if (step === 'clipsNow') {
        for (const f of await shortFiles(d.id)) await f.delete({ ignoreNotFound: true });
        await d.ref.update({ clipsKept: false, clipsDeletedAt: at });
        log('short files deleted („Ei salvesta”)', d.id);
      } else {
        // 'all' / 'clips'
        await bucket.deleteFiles({ prefix: folder(d.id) });
        await d.ref.update(step === 'all' ? { audioDeletedAt: at, clipsKept: false, ...(r.clipsDeletedAt ? {} : { clipsDeletedAt: at }) } : { clipsKept: false, clipsDeletedAt: at });
        log(step === 'all' ? 'audio deleted' : 'short files deleted', d.id);
      }
    }
  }
}

// ── „▶ Kuula viimast katset (20 s)” on the handover card (studentClip.js, docs/HANDOVER_CARD.md „Heli asendajale”) ──
// For each learner's newest transcribed lessons without a clip: the learner's last ~20 s of speech, learner's voice
// only, cut into `lessonRecordings/{id}/student-clip.m4a` (kept past 60 days only with an error inside, retention.js). A few
// short fields are read for the scan; the full document only for the lessons cut. At most 3 per run.
let clipScanDue = true;
async function clipWork() {
  const snap = await db.collection('lessonRecordings').where('status', '==', 'done')
    .select('status', 'studentId', 'startedAt', 'endedAt', 'audioDeletedAt', 'clipsDeletedAt', 'studentClip').get();
  const byStudent = new Map();
  for (const d of snap.docs) {
    const r = { id: d.id, ref: d.ref, ...d.data() };
    if (!r.studentId) continue;
    if (!byStudent.has(r.studentId)) byStudent.set(r.studentId, []);
    byStudent.get(r.studentId).push(r);
  }
  const todo = [];
  for (const list of byStudent.values()) {
    list.sort((a, b) => String(b.startedAt || '').localeCompare(String(a.startedAt || '')));
    // only lessons newer than the learner's newest clip matter
    for (const r of list) { if (r.studentClip?.path) break; if (studentClip.needsClip(r)) todo.push(r); }
  }
  todo.sort((a, b) => String(b.startedAt || '').localeCompare(String(a.startedAt || '')));
  for (const r of todo.slice(0, 3)) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), `ks-clip-${r.id}-`));
    try {
      const full = (await r.ref.get()).data() || {};
      const plan = studentClip.planStudentClip(full);
      if (!plan) { await r.ref.update({ studentClip: { none: true, at: new Date().toISOString() } }); log('clip: no learner speech', r.id); continue; }
      const sources = {};
      const parts = [];
      for (const [i, piece] of plan.pieces.entries()) {
        if (!sources[piece.path]) {
          sources[piece.path] = path.join(dir, `src-${Object.keys(sources).length}${path.extname(piece.path) || '.webm'}`);
          await bucket.file(piece.path).download({ destination: sources[piece.path] });
        }
        const out = path.join(dir, `piece-${i}.wav`);
        await run(FFMPEG, ['-y', '-loglevel', 'error', '-ss', piece.fromSec.toFixed(3), '-i', sources[piece.path], '-t', (piece.toSec - piece.fromSec).toFixed(3), '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', out]);
        parts.push(out);
      }
      const clip = path.join(dir, 'clip.m4a');
      await run(FFMPEG, studentClip.concatArgs(parts, clip));
      const dest = `lessonRecordings/${r.id}/${studentClip.CLIP_PATH}`;
      await bucket.upload(clip, { destination: dest, metadata: { contentType: 'audio/mp4', cacheControl: 'private, max-age=0' } });
      await r.ref.update({ studentClip: { path: dest, ms: plan.ms, fromMs: plan.fromMs, toMs: plan.toMs, pieces: plan.pieces.length, at: new Date().toISOString(), version: 1 } });
      log('clip cut', r.id, `${Math.round(plan.ms / 1000)} s`);
    } catch (err) {
      log('clip error', r.id, err.message);
      await r.ref.update({ studentClip: { none: true, error: String(err.message || err).slice(0, 200), at: new Date().toISOString() } }).catch(() => {});
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
}

// While a lesson is still being recorded: every new 5-min file (or the one closed by „Tekst kohe”) becomes text right
// away, so the teacher sees it in the room. A „Tekst kohe” request goes first.
async function liveWork() {
  const snap = await db.collection('lessonRecordings').where('status', '==', 'recording').get();
  const live = snap.docs.map((d) => ({ id: d.id, ref: d.ref, ...d.data() }))
    .filter((rec) => segmentsLeft(rec).length)
    .sort((a, b) => String(b.textRequestedAt || '').localeCompare(String(a.textRequestedAt || '')));
  for (const rec of live) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), `ks-live-${rec.id}-`));
    current = { state: 'transcribing', recordingId: rec.id };
    try {
      for (const seg of segmentsLeft(rec)) {
        // the learner's own files for this part may still come (studentLocal.js): it is taken at a later poll
        if (seg.track === 'student' && STUDENT_LOCAL && studentLocal.shouldWait({ pieces: await localPiecesOf(rec.id), seg, startedAt: rec.startedAt, textRequestedAt: rec.textRequestedAt, waitMs: STUDENT_LOCAL_WAIT_MS })) continue;
        const notes = [];
        const vad = [];
        let lines;
        try {
          lines = await transcribeSegment(seg, rec.language || 'et', dir, { rec, notes, vad });
        } catch (err) {
          if (!isBrokenAudio(err)) throw err;
          // a broken file is never tried again (it would hold up every later file of the lesson)
          await rec.ref.update({ doneSegments: admin.firestore.FieldValue.arrayUnion(seg.path), skippedSegments: admin.firestore.FieldValue.arrayUnion(seg.path) });
          log('broken audio skipped', rec.id, seg.path);
          continue;
        }
        // read again: other segments may have been added meanwhile; only this segment's text is appended
        const fresh = (await rec.ref.get()).data() || {};
        const fitted = fitWordTimes([...(fresh.rawLines || []), ...lines], null, { log: (m) => log(m, rec.id) });
        const voices = notes.length ? diarize.diarizationSummary(fresh.diarization, notes, diarize.embeddingModelName()) : null;
        await rec.ref.update({
          ...(voices ? { diarization: voices, speakerConfidence: voices.speakerConfidence } : {}),
          // a flat list: appended, never arrayUnion (that would drop equal numbers)
          ...(vad.length ? { studentVad: [...(Array.isArray(fresh.studentVad) ? fresh.studentVad : []), ...vad] } : {}),
          rawLines: fitted.rawLines, transcript: fitted.transcript,
          doneSegments: admin.firestore.FieldValue.arrayUnion(seg.path), textDoneAt: new Date().toISOString(),
        });
        log('live', rec.id, seg.path, `${lines.length} lines`);
      }
    } catch (err) {
      log('live error', rec.id, err.message);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
      current = { state: 'idle', recordingId: '' };
    }
  }
}

// ── „Õpilane räägib · otse” (liveTranscript.js, owner 2026-12-20) ──
// Runs at any hour, beside the night window: the teacher's browser uploads the learner's track in short files
// (lessonRecordings/{id}/live-*.webm) while a lesson is recorded; each becomes a line with the learner's errors in
// lessonRecordings/{id}/live-lines.json within seconds (Storage: no Firestore rule, the learner cannot read it). Late files (> LIVE_MAX_LAG_SECONDS) are skipped, at most
// LIVE_MAX_LESSONS lessons at once. LIVE_TRANSCRIPT=off switches it off (the heartbeat then says live: false and the
// browsers stop cutting files).
const LIVE_TRANSCRIPT = env('LIVE_TRANSCRIPT', 'on') !== 'off';
// beam 5 measured as fast as 1 on 5-s files (≈1 s whisper on the M5 Pro, 2026-12-20) and reads better
const LIVE_BEAM = env('LIVE_BEAM', '5');
// Kakskeelne tuvastus (liveAsr.js): LIVE_LID=off → no language detection (the old Estonian-only live text);
// LIVE_RU_SURE / LIVE_RU_CONF: the detector's and the Russian reading's certainty for a Russian line (lib.js
// russianVerdict, measured on the kept files of 3 lessons of 21.12.2026, see the doc)
const LIVE_LID = env('LIVE_LID', 'on') !== 'off';
const LIVE_RU_SURE = Number(env('LIVE_RU_SURE', String(RU_SURE)));
const LIVE_RU_CONF = Number(env('LIVE_RU_CONF', String(RU_CONF)));
// warm models (whisperServer.js): LIVE_WHISPER_SERVER=off → whisper-cli per file as before (and no detection)
const LIVE_SERVERS = env('LIVE_WHISPER_SERVER', 'on') !== 'off';
const SERVER_BIN = env('WHISPER_SERVER_BIN', path.join(path.dirname(WHISPER), 'whisper-server'));
const SERVER_IDLE_MS = Number(env('LIVE_SERVER_IDLE_MIN', '10')) * 60 * 1000;
const liveServers = { et: null, lid: null };
if (LIVE_TRANSCRIPT && LIVE_SERVERS && fs.existsSync(SERVER_BIN)) {
  const vadArgs = fs.existsSync(VAD_MODEL) ? ['--vad', '-vm', VAD_MODEL] : [];
  liveServers.et = createWhisperServer({ bin: SERVER_BIN, model: modelFor('et'), port: Number(env('LIVE_ET_PORT', '18431')), spawn, log,
    args: ['-t', THREADS, '-l', 'et', '-mc', '0', '-sns', '-nlp', '-bs', LIVE_BEAM, '-bo', LIVE_BEAM, ...vadArgs] });
  liveServers.lid = createWhisperServer({ bin: SERVER_BIN, model: MODEL, port: Number(env('LIVE_LID_PORT', '18432')), spawn, log,
    args: ['-t', THREADS, '-mc', '0', '-sns'] });
}
const servers = () => [liveServers.et, liveServers.lid].filter(Boolean);
// started when a web lesson starts recording (the first file does not wait for the model), stopped after
// LIVE_SERVER_IDLE_MIN without one (the night's Ollama models need the memory); killed with the worker
function warmServers() { for (const sv of servers()) sv.ensure().catch((err) => log('whisper-server start failed', err.message)); }
function coolServers() { for (const sv of servers()) if (sv.running && Date.now() - sv.lastUsed > SERVER_IDLE_MS) sv.stop(); }
for (const sig of ['exit', 'SIGTERM', 'SIGINT']) {
  process.on(sig, () => { for (const sv of servers()) sv.stop(); if (sig !== 'exit') process.exit(0); });
}
let liveLessons = new Map();
// every lesson being recorded (also classroom lessons and English): the lesson guard („Tunni kaitse”, lessonGuard.js)
let recordingNow = [];
const LESSON_GUARD = env('LESSON_GUARD', 'on') !== 'off';
const lessonGuard = createLessonGuard({
  enabled: LESSON_GUARD, log,
  lessons: () => activeLessons(recordingNow),
  flag: fileFlag(env('LESSON_GUARD_FLAG', path.join(os.homedir(), 'KeeleSeppTranscriber', 'lesson-active.json'))),
});
let liveStats = { lessons: 0, lastLagMs: 0 };
const liveBeat = () => ({ on: LIVE_TRANSCRIPT, lessons: liveStats.lessons || 0, lagMs: Math.round(liveStats.lastLagMs || 0) });
let liveGec = { at: 0, ok: false };
let liveForms;
async function liveKnown() {
  if (liveForms === undefined) liveForms = (await loadDidactics().catch(() => null))?.forms || null;
  return liveForms ? (w) => Boolean(wordLevel(w, liveForms)) : null;
}
const liveLineLists = new Map(); // recordingId → ALL its lines (live-lines.json + live-lines-archive.json)
const liveArchived = new Map(); // recordingId → the newest seq already in live-lines-archive.json
// The short files are kept (owner 2026-12-20: audio + ASR text + the teacher's confirmed error = training data); they
// outlive the lesson's audio only when they hold an error or a teacher's mark (retention.js keptFiles), up to
// CLIP_KEEP_DAYS; the rest goes at 60 days.
async function readLinesFile(name) {
  const [buf] = await bucket.file(name).download().catch(() => [null]);
  try { return buf ? JSON.parse(buf.toString('utf8')) : null; } catch { return null; }
}
async function liveLinesOf(recordingId) {
  if (!liveLineLists.has(recordingId)) {
    // the Mac restarted mid-lesson: carry on with the lines already there (both files, Abiline v2)
    const live = await readLinesFile(`lessonRecordings/${recordingId}/${LINES_FILE}`);
    const archive = await readLinesFile(`lessonRecordings/${recordingId}/${ARCHIVE_FILE}`);
    let lines = [];
    for (const l of [...(archive?.lines || []), ...(live?.lines || [])]) lines = mergeLines(lines, l);
    liveLineLists.set(recordingId, lines);
    liveArchived.set(recordingId, Number.isFinite(live?.archivedUpTo) ? live.archivedUpTo : Math.max(-1, ...(archive?.lines || []).map((l) => Number(l.seq)).filter(Number.isFinite)));
  }
  return liveLineLists.get(recordingId);
}
const saveJson = (name, data) => bucket.file(name).save(JSON.stringify(data), { resumable: false, contentType: 'application/json', metadata: { cacheControl: 'private, no-store' } });
// one save of a lesson's files with its newest lines (createSaver: at most one per 1.5 s, the rest coalesced)
const liveSaver = createSaver(async (recordingId) => {
  if (!liveLineLists.has(recordingId)) return; // the lesson ended and was forgotten: never save an empty list
  const files = linesFiles(liveLineLists.get(recordingId) || [], { archivedUpTo: liveArchived.get(recordingId) ?? -1, lagMs: liveWorker.stats.lastLagMs, waiting: liveWorker.stats.waiting });
  // the archive first: a line is always in one of the two files (a reader merges them by seq)
  if (files.archive) await saveJson(`lessonRecordings/${recordingId}/${ARCHIVE_FILE}`, { v: 2, updatedAt: files.live.updatedAt, lines: files.archive });
  liveArchived.set(recordingId, files.archivedUpTo);
  await saveJson(`lessonRecordings/${recordingId}/${LINES_FILE}`, files.live);
}, { log });
// Abiline v2: the lesson's worksheet texts (lessonSources.js, the same as the night analysis) → a line read aloud from
// them is not checked. Read in the background, again every 3 min (a sheet may be opened mid-lesson); until then null.
const liveSheets = new Map(); // recordingId → { at, isRead, loading }
function liveIsRead(recordingId) {
  const lesson = liveLessons.get(recordingId);
  const have = liveSheets.get(recordingId) || { at: 0, isRead: null, loading: false };
  if (lesson && !have.loading && Date.now() - have.at > 3 * 60 * 1000) {
    have.loading = true;
    liveSheets.set(recordingId, have);
    lessonSources(db, lesson, { log }).then((sources) => {
      liveSheets.set(recordingId, { at: Date.now(), isRead: sources.length ? readMatcher(sources) : null, loading: false });
    }).catch(() => liveSheets.set(recordingId, { ...have, at: Date.now(), loading: false }));
  }
  return have.isRead;
}
const liveIo = {
  log,
  load: () => os.loadavg()[0],
  isRead: liveIsRead,
  listLessons: async () => [...liveLessons.values()],
  // the kept files stay in the folder: list from near the newest handled one (names sort by their 6-digit seq)
  listFiles: async (recordingId, { fromSeq = 0 } = {}) => {
    const [files] = await bucket.getFiles({ prefix: `lessonRecordings/${recordingId}/live-`, startOffset: `lessonRecordings/${recordingId}/${chunkName(fromSeq, 0).replace(/-0\.webm$/, '-')}`, autoPaginate: false, maxResults: 100 });
    return files.map((f) => ({ name: path.basename(f.name), createdMs: Date.parse(f.metadata?.timeCreated || '') || Date.now() }));
  },
  // Kakskeelne tuvastus (2026-12-21, liveAsr.js): language detection (large-v3-turbo) → Russian lines in Cyrillic
  // (never checked), Estonian ones with TalTech's model; both models kept warm in whisper servers, whisper-cli when a
  // server is not there
  transcribe: async (item) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ks-live-chunk-'));
    try {
      const wav = await toWav(`lessonRecordings/${item.recordingId}/${item.name}`, dir);
      const cli = async (file) => {
        const out = path.join(dir, 'out');
        const vad = fs.existsSync(VAD_MODEL) ? ['--vad', '-vm', VAD_MODEL] : [];
        await run(WHISPER, ['-m', modelFor('et'), '-l', 'et', '-t', THREADS, '-f', file, '-ojf', '-of', out, '-np', '-mc', '0', '-sns', '-bs', LIVE_BEAM, '-bo', LIVE_BEAM, ...vad], { maxBuffer: 16 * 1024 * 1024, timeout: 60 * 1000 });
        const json = JSON.parse(fs.readFileSync(`${out}.json`, 'utf8'));
        return parseWhisperJson(json, { speaker: 'student', offsetMs: item.startMs }).filter((l) => !isEnglishNoise(l.text, 'et'));
      };
      return await liveTranscribe(wav, {
        startMs: item.startMs, cli, beam: LIVE_BEAM, ruSure: LIVE_RU_SURE, ruConf: LIVE_RU_CONF, log,
        lid: LIVE_LID && liveServers.lid ? liveServers.lid : null,
        et: liveServers.et,
      });
    } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  },
  gec: async (sentence) => {
    if (Date.now() - liveGec.at > 5 * 60 * 1000) liveGec = { at: Date.now(), ok: env('ANALYSIS', 'on') !== 'off' && (await ollamaModels()).includes(GEC_MODEL) };
    if (!liveGec.ok) return '';
    return ollama({ model: GEC_MODEL, prompt: GEC_PROMPT(sentence), raw: true, keep_alive: '15m', options: { temperature: 0, num_predict: 200, stop: ['\n', '###'] } }, 15 * 1000);
  },
  // all lines of a lesson in Storage files the recording's teacher reads (storage.rules, lessonRecordings/{id}/*)
  handledSeqs: async (recordingId) => (await liveLinesOf(recordingId)).map((l) => Number(l.seq)).filter(Number.isFinite),
  writeLine: async (recordingId, seq, data) => {
    liveLineLists.set(recordingId, mergeLines(await liveLinesOf(recordingId), data));
    liveSaver.schedule(recordingId);
  },
};
const liveWorker = createLiveWorker(liveIo);
function watchLiveLessons() {
  db.collection('lessonRecordings').where('status', '==', 'recording').onSnapshot((snap) => {
    const next = new Map();
    recordingNow = snap.docs.map((d) => ({ id: d.id, status: 'recording', updatedAt: d.data().updatedAt || '', startedAt: d.data().startedAt || '' }));
    for (const d of snap.docs) {
      const r = d.data();
      if (r.mode === 'classroom') continue;
      next.set(d.id, { id: d.id, teacherUid: r.teacherUid || '', language: r.language || 'et', startedAt: r.startedAt || '', studentId: r.studentId || '', invitationId: r.invitationId || '' });
    }
    // a lesson that stopped recording: its lines are forgotten here once the last save ran; its short files stay (retention.js)
    for (const id of liveLessons.keys()) {
      if (next.has(id)) continue;
      setTimeout(() => { if (!liveLessons.has(id)) { liveLineLists.delete(id); liveArchived.delete(id); liveSheets.delete(id); liveSaver.forget(id); } }, 10 * 1000);
    }
    if (next.size && !liveLessons.size && LIVE_TRANSCRIPT) warmServers();
    liveLessons = next;
  }, (err) => { log('live watch error', err.message); setTimeout(watchLiveLessons, 60 * 1000); });
}
async function liveLoop() {
  // the EKI level vocabularies: a line of mostly unknown words is misheard / not Estonian (liveHints.js isForeign)
  liveKnown().then((known) => { liveIo.known = known; }).catch(() => {});
  for (;;) {
    let busy = false;
    if (liveLessons.size) {
      try {
        const r = await liveWorker.step();
        liveStats = r;
        busy = r.busy;
      } catch (err) { log('live loop error', err.message); }
      progress();
    } else { liveStats = { lessons: 0, lastLagMs: 0 }; coolServers(); }
    await new Promise((r) => setTimeout(r, busy ? 500 : liveLessons.size ? 1000 : 3000));
  }
}

// ── didactic analysis (local Ollama; skipped quietly when Ollama is not running) ──
const OLLAMA = env('OLLAMA_URL', 'http://127.0.0.1:11434');
const GEC_MODEL = env('GEC_MODEL', 'llammas-gec');
// the lesson summary; gemma3:12b still works (SUMMARY_MODEL=gemma3:12b),
// gemma4 answers in a ```json fence and is asked without format (analysis.js jsonRequest / jsonOf)
const SUMMARY_MODEL = env('SUMMARY_MODEL', 'gemma4:26b-a4b');
// the CRM's reading texts and gap sentences („Paku laused”): the summary model unless set apart
const WRITE_MODEL = env('WRITE_MODEL', SUMMARY_MODEL);
// the second look at the GEC corrections (analysis.js reviewPrompt); none installed → the step is skipped
const REVIEW_MODEL = env('REVIEW_MODEL', 'gemma4:26b-a4b');
// Ollama answers 500 now and then while it swaps models in memory (GEC ↔ gemma3, 2026-10-11): tried again twice
async function ollama(body, timeoutMs = 10 * 60 * 1000) {
  for (let attempt = 0; ; attempt += 1) {
    // node:http, not fetch: fetch (undici) drops an answer whose headers take over 300 s (httpJson.js), and with
    // stream: false a loading model sends them only at the end — the second look failed so on 2026-12-10
    const res = await postJson(`${OLLAMA}/api/generate`, { stream: false, ...body }, { timeoutMs });
    if (res.ok) return (await res.json()).response || '';
    if (res.status < 500 || attempt >= 2) throw new Error(`Ollama ${res.status}`);
    await new Promise((resolve) => setTimeout(resolve, (attempt + 1) * 20000));
  }
}
async function ollamaModels() {
  try {
    const res = await fetch(`${OLLAMA}/api/tags`, { signal: AbortSignal.timeout(5000) });
    return res.ok ? ((await res.json()).models || []).map((m) => m.name.replace(/:latest$/, '')) : [];
  } catch { return []; }
}

// the learner's pet gets the lesson's simple numbers and his own corrected sentences (petLessonStats/{first part});
// the first part carries the teacher's „Pole viga” marks (errorReview) and teacherUid. Merged, not replaced: a field
// the CRM adds later (the teacher's switch `hidden`, Harjuta PR 3) stays when a lesson is analysed again.
async function writePetStats(parts, transcript, errors, lang) {
  const stats = petLessonStats({ parts, transcript, errors, lang });
  if (!stats) return;
  await db.collection('petLessonStats').doc(parts[0].id).set({ ...stats, updatedAt: new Date().toISOString() }, { merge: true });
}
// A finished recording holds its whole transcript and analysis (often 100 KB or more). Reading every finished one each
// minute cost about 5 GB of Firestore download a day (Oct 2026), so the loops look at these few fields and load a
// full document only when there is work to do.
const SCAN_FIELDS = ['status', 'invitationId', 'startedAt', 'endedAt', 'language', 'analysis.version', 'analysis.error', 'analysis.attempts', 'analysis.parts', 'analysis.petStatsAt', 'analysis.retry'];
const scanDone = async () => (await db.collection('lessonRecordings').where('status', '==', 'done').select(...SCAN_FIELDS).get())
  .docs.map((d) => ({ id: d.id, ref: d.ref, ...d.data() }));
const fullRecording = async (ref) => { const s = await ref.get(); return s.exists ? { id: s.id, ref: s.ref, ...s.data() } : null; };
// without the transcript needsAnalysis cannot decide; this keeps every recording it could still say yes to
const mayNeedAnalysis = (rec) => !(rec.analysis?.version >= ANALYSIS_VERSION) || Boolean(rec.analysis?.error);
// the finished list is looked through at most this often while it holds nothing to analyse
const ANALYSIS_SCAN_MS = Number(env('ANALYSIS_SCAN_SECONDS', '300')) * 1000;
let analysisScanAt = 0;

// lessons analysed before the pet got its numbers: written once, no model needed
async function backfillPetStats() {
  for (const d of await scanDone()) {
    const a = d.analysis;
    if (!Array.isArray(a?.parts) || a.parts[0] !== d.id || a.petStatsAt) continue;
    const first = await fullRecording(d.ref);
    if (!first) continue;
    const parts = (await Promise.all(a.parts.map((id) => db.collection('lessonRecordings').doc(id).get())))
      .filter((x) => x.exists).map((x) => ({ id: x.id, ref: x.ref, ...x.data() }))
      .sort((x, y) => String(x.startedAt).localeCompare(String(y.startedAt)));
    await writePetStats(parts, joinedTranscript(parts), first.analysis?.errors || [], first.language || 'et');
    await d.ref.update({ 'analysis.petStatsAt': new Date().toISOString() });
    log('pet stats', d.id);
  }
}

// Teachers' corrected transcript lines of one lesson (transcriptCorrections, ≤ 30 parts per `in` query). Read only when
// a lesson is really analysed; a failed read analyses the recogniser's text as before.
async function lessonCorrections(ids = []) {
  if (!ids.length) return [];
  try {
    const snap = await db.collection('transcriptCorrections').where('recordingId', 'in', ids.slice(0, 30)).get();
    return snap.docs.map((d) => d.data());
  } catch (err) {
    log('transcript corrections error', err.message);
    return [];
  }
}

// Teachers' „Pole viga” marks (analyzerFeedback): read in one query only when a lesson is really analysed, then kept
// for an hour — never on the idle minute loop (reads cost money). A failed read analyses without the filter.
const FEEDBACK_TTL_MS = 60 * 60 * 1000;
let feedbackCache = { at: 0, pairs: new Set() };
async function dismissedFeedback() {
  if (feedbackCache.at && Date.now() - feedbackCache.at < FEEDBACK_TTL_MS) return feedbackCache.pairs;
  try {
    const snap = await db.collection('analyzerFeedback').select('said', 'corrected', 'recordingId').get();
    feedbackCache = { at: Date.now(), pairs: dismissedPairs(snap.docs.map((d) => d.data())) };
  } catch (err) {
    log('analyzer feedback error', err.message);
    feedbackCache = { ...feedbackCache, at: Date.now() };
  }
  return feedbackCache.pairs;
}

// one finished recording per tick: the learner's errors (GEC) and the summary for the teacher, saved as `analysis`
async function analyzeNext() {
  if (env('ANALYSIS', 'on') === 'off') return;
  const models = await ollamaModels();
  const hasGec = models.includes(GEC_MODEL);
  const hasSummary = models.includes(SUMMARY_MODEL);
  if (!hasGec && !hasSummary) return;
  if (Date.now() - analysisScanAt < ANALYSIS_SCAN_MS) return;
  analysisScanAt = Date.now();
  const maybe = (await scanDone()).filter(mayNeedAnalysis);
  const done = (await Promise.all(maybe.map((rec) => fullRecording(rec.ref)))).filter((rec) => rec && needsAnalysis(rec))
    .sort((a, b) => String(b.endedAt || b.startedAt || '').localeCompare(String(a.endedAt || a.startedAt || '')));
  // one lesson = all parts of its invitation that day (a reload starts a new recording); wait until all are finished
  let rec = null;
  let parts = [];
  for (const candidate of done) {
    const sameInvitation = candidate.invitationId
      ? (await db.collection('lessonRecordings').where('invitationId', '==', candidate.invitationId).get()).docs.map((d) => ({ id: d.id, ref: d.ref, ...d.data() }))
      : [candidate];
    const group = lessonParts(candidate, sameInvitation);
    if (partsFinished(group)) { rec = candidate; parts = group; break; }
  }
  if (!rec) return;
  // the teachers' line corrections (transcriptCorrections, accuracy.js): their text is ground truth for the analysis
  const corrections = await lessonCorrections(parts.map((p) => p.id));
  const transcript = joinedTranscript(corrections.length ? parts.map((p) => ({ ...p, transcript: applyCorrections(p.id, p.transcript || [], corrections) })) : parts);
  const ids = parts.map((p) => p.id);
  current = { state: 'analyzing', recordingId: rec.id, recordingIds: ids, detail: 'alustan' };
  await beat();
  const started = Date.now();
  try {
    // the teacher's recasts first (the most reliable errors); their sentences are not sent to the GEC model
    const forms = (await loadDidactics().catch(() => null))?.forms || null;
    const dismissed = await dismissedFeedback();
    let recasts = teacherRecasts(transcript, rec.language || 'et', forms);
    // a recast holds only when GEC keeps the teacher's changed words (analysis.js recastHolds, 18.12.2026)
    const recastDropped = [];
    if (hasGec) {
      const held = [];
      for (const e of recasts) {
        const out = (await ollama({ model: GEC_MODEL, prompt: GEC_PROMPT(e.corrected), raw: true, options: { temperature: 0, num_predict: 200, stop: ['\n', '###'] } }, 60 * 1000).catch(() => '')).trim();
        if (recastHolds(e, out)) held.push(e); else recastDropped.push({ said: e.said, corrected: e.corrected, source: 'teacher', why: `õpetaja „parandus” ei pea GEC-is: ${out}`.slice(0, 200) });
      }
      recasts = held;
    }
    const recast = new Set(recasts.map((e) => e.said));
    const errors = recasts.filter((e) => !isDismissed(dismissed, e.said, e.corrected));
    // the lesson's worksheet texts (profile v2) — also for GEC: a sentence read aloud from them is not the learner's error
    const sources = (rec.language || 'et') === 'et' ? await lessonSources(db, parts[0], { log }) : [];
    const sentences = learnerSentences(transcript, rec.language || 'et', forms, { isRead: readMatcher(sources) }).filter((s) => !recast.has(s.text));
    if (hasGec) {
      for (const [i, s] of sentences.entries()) {
        if (i % 8 === 0) { current = { ...current, detail: `vead ${i}/${sentences.length}` }; await beat(); }
        const corrected = (await ollama({ model: GEC_MODEL, prompt: GEC_PROMPT(s.text), raw: true, options: { temperature: 0, num_predict: 200, stop: ['\n', '###'] } }, 60 * 1000)).trim();
        const judged = judgeCorrection(s.text, corrected);
        if (judged && !isDismissed(dismissed, s.text, corrected)) errors.push({ startMs: s.startMs, said: s.text, corrected, kind: judged.kind, ...(s.unsure ? { unsure: true } : {}) });
        progress();
      }
    }
    // noise filter (owner 2026-12-11, gecNoise.js): a „correction” that is another sentence (misheard speech, the
    // teacher's next line taken as a recast, an interjection) is not the learner's error and is not counted anywhere
    const cleaned = gecNoise(errors, { known: forms ? (w) => Boolean(wordLevel(w, forms)) : null });
    errors.splice(0, errors.length, ...cleaned.errors);
    const noise = { ...cleaned.noise, dropped: [...recastDropped, ...cleaned.noise.dropped] };
    // level gate (2026-12-18, asrGate.js): a weak learner's error counts only when both ASR readings agree; a word-order
    // error with a lost word and an ending-only error the readings disagree on → „kontrolli” at every level
    const level = parts[0].studentId ? (await db.collection('students').doc(parts[0].studentId).get().catch(() => null))?.data()?.level || '' : '';
    const gated = (rec.language || 'et') === 'et' ? asrGate(errors, transcript, { level }) : null;
    if (gated) errors.splice(0, errors.length, ...gated.errors);
    // audio cross-check (2026-12-20, audioCheck.js): a second recogniser (xls-r, CTC) listens to the learner's audio around
    // each error; not heard or not clearly better than the correction → „kontrolli”; an asrGate „kontrolli” it confirms
    // counts again. AUDIO_CHECK=off (default) or no model → unchanged.
    const audio = gated ? await audioCheckWork(parts, transcript, errors) : null;
    if (audio) errors.splice(0, errors.length, ...audio.errors);
    // GEC guard (2026-12-10): corrections that teach something wrong out, doubtful ones „kontrolli”, worksheet words kept
    let guard = null;
    if (hasGec) {
      current = { ...current, detail: 'vigade kontroll' };
      await beat();
      const guarded = await gecGuard(errors, { log, sources });
      errors.splice(0, errors.length, ...guarded.errors);
      guard = guarded.guard;
    }
    // second look: recogniser garbage out of the errors, doubtful corrections marked unsure (owner 2026-12-03)
    let review = null;
    const toReview = errors.filter((e) => e.source !== 'teacher');
    if (models.includes(REVIEW_MODEL) && toReview.length) {
      current = { ...current, detail: 'teine pilk' };
      await beat();
      try {
        const verdicts = parseReview(await ollama({ model: REVIEW_MODEL, prompt: reviewPrompt(toReview), think: false, options: { temperature: 0.1, num_ctx: 16384 } }, 8 * 60 * 1000), toReview.length);
        const applied = applyReview(errors, toReview, verdicts);
        errors.splice(0, errors.length, ...applied.errors);
        review = { model: REVIEW_MODEL, checked: toReview.length, answered: verdicts.size, dropped: applied.dropped, doubtful: applied.doubtful };
      } catch (err) { review = { model: REVIEW_MODEL, error: String(err.message || err).slice(0, 200) }; }
      progress();
    }
    let summary = null;
    if (hasSummary) {
      current = { ...current, detail: 'kokkuvõte' };
      await beat();
      const prompt = summaryPrompt(transcript, errorTopics(errors));
      // the second try a little warmer, so that it does not stop at the same place again
      summary = withFocus(await askSummary((attempt) => ollama(jsonRequest(SUMMARY_MODEL, { prompt, options: { temperature: attempt ? 0.4 : 0.2, num_ctx: 32768 } }))), errorTopics(errors));
      progress();
    }
    // „Kuidas õpilane räägib”: the learner's constructions without AI (EstNLTK/Vabamorf); missing → skipped, never fatal
    current = { ...current, detail: 'kõneprofiil' };
    await beat();
    // profile v2: the same worksheet texts (read above), so that reading them aloud is not counted as the learner's speech
    const profile = await speechProfile(transcript, rec.language || 'et', { log, sources });
    progress();
    // the whole lesson's analysis goes on its first part; the other parts only point to it
    const analyzedAt = new Date().toISOString();
    const [first, ...rest] = parts;
    await first.ref.update({ analysis: {
      version: ANALYSIS_VERSION, parts: parts.map((p) => p.id), errors, ...(summary ? { summary } : {}), ...(review ? { review } : {}), ...(guard ? { guard } : {}), ...(noise.checked ? { noise } : {}), ...(gated?.gate.checked ? { asrGate: gated.gate } : {}), ...(audio?.stats ? { audioCheck: audio.stats } : {}), ...(profile ? { profile } : {}),
      // „учебная точка” (2026-12-10): the learner kept trying forms of one word — for the teacher, no weight anywhere
      ...(profile && Array.isArray(profile.learningPoints) && profile.learningPoints.length ? { learningPoints: profile.learningPoints } : {}),
      focus: errorTopics(errors).map(({ key, topic, count, teacher, examples }) => ({ key, topic, count, teacher, examples })),
      // what the CRM's „Rääkimine” counts: the sentences that were checked and the learner's (Estonian) words
      checked: (hasGec ? sentences.length : 0) + recast.size, speech: learnerSpeech(transcript, rec.language || 'et'),
      models: { ...(hasGec ? { gec: GEC_MODEL } : {}), ...(hasSummary ? { summary: SUMMARY_MODEL } : {}), ...(review && !review.error ? { review: REVIEW_MODEL } : {}) },
      analyzedAt, petStatsAt: analyzedAt, seconds: Math.round((Date.now() - started) / 1000),
    } });
    for (const part of rest) await part.ref.update({ analysis: { version: ANALYSIS_VERSION, partOf: first.id, analyzedAt } });
    await writePetStats(parts, transcript, errors, rec.language || 'et');
    // „Tunni tagasiside õpetajale” (owner 2026-12-20): the teacher's review of a fresh lesson; never fails the analysis
    await teacherReviewWork(parts, transcript, { errors, focus: errorTopics(errors), summary }, { models });
    log('analyzed', first.id, `${parts.length} part(s)`, `${errors.length} errors`, summary ? 'summary' : 'no summary');
  } catch (err) {
    // saved so a broken recording is not tried again every minute; a new ANALYSIS_VERSION retries all
    // a passing failure (Ollama busy, a timeout) is tried again on a later tick, at most three times; an earlier analysis
    // of the recording is kept and the failure goes next to it (failedAnalysisUpdate, SYSTEM_MAP fix 9)
    await rec.ref.update(failedAnalysisUpdate(rec.analysis, err));
    log('analysis failed', rec.id, err.message);
  } finally {
    current = { state: 'idle', recordingId: '' };
    analysisScanAt = 0; // another lesson may be waiting: look again on the next tick
  }
}

// ── audio cross-check (audioCheck.js, audio_check.py, README „Audio cross-check”) ──
// Night analysis only (never live). The learner's audio around each checkable error is cut here (ffmpeg, as for the
// handover clip), all pieces of a lesson go to audio_check.py in one batch; the model stays loaded between lessons and
// is stopped after AUDIO_CHECK_IDLE_MINUTES without work. Audio lives in a temp folder and is deleted right after.
const AUDIO_CHECK = env('AUDIO_CHECK', 'off') === 'on';
const AUDIO_CHECK_OPTS = {
  minHeard: Number(env('AUDIO_CHECK_MIN_HEARD', String(audioCheck.DEFAULTS.minHeard))),
  minMargin: Number(env('AUDIO_CHECK_MIN_MARGIN', String(audioCheck.DEFAULTS.minMargin))),
};
const AUDIO_CHECK_MAX = Number(env('AUDIO_CHECK_MAX_PIECES', '60'));
let audioChecker = null;
async function audioCheckWork(parts, transcript, errors) {
  if (!AUDIO_CHECK) return null;
  const plan = audioCheck.planAudioCheck(errors, transcript, parts);
  if (!plan.pieces.length) return null;
  audioChecker = audioChecker || audioCheck.createAudioChecker({
    python: env('AUDIO_CHECK_PYTHON', env('PROFILE_PYTHON', 'python3')), log,
    idleMs: Number(env('AUDIO_CHECK_IDLE_MINUTES', '20')) * 60 * 1000,
  });
  if (!audioChecker.canTry()) return null;
  current = { ...current, detail: `heli kontroll ${plan.pieces.length}` };
  await beat();
  const started = Date.now();
  const pieces = plan.pieces.slice(0, AUDIO_CHECK_MAX);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ks-audiocheck-'));
  try {
    const sources = {};
    const items = [];
    for (const piece of pieces) {
      try {
        if (!sources[piece.path]) {
          sources[piece.path] = path.join(dir, `src-${Object.keys(sources).length}${path.extname(piece.path) || '.webm'}`);
          await bucket.file(piece.path).download({ destination: sources[piece.path] });
        }
        const wav = path.join(dir, `${piece.id}.wav`);
        await run(FFMPEG, ['-y', '-loglevel', 'error', '-ss', piece.fromSec.toFixed(3), '-i', sources[piece.path], '-t', (piece.toSec - piece.fromSec).toFixed(3), '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', wav]);
        items.push({ id: piece.id, wav, said: piece.said, corrected: piece.corrected, words: piece.words });
      } catch (err) { log('audio check cut error', piece.path, String(err.message || err).slice(0, 200)); }
    }
    const results = await audioChecker.check(items);
    if (!results) return null;
    const applied = audioCheck.applyAudioCheck(errors, pieces, results, AUDIO_CHECK_OPTS);
    const skipped = { ...plan.skipped, ...(plan.pieces.length > pieces.length ? { 'üle piiri': plan.pieces.length - pieces.length } : {}) };
    const stats = { model: audioCheck.MODEL_NAME, ...applied.stats, ...(Object.keys(skipped).length ? { skipped } : {}), ...AUDIO_CHECK_OPTS, seconds: Math.round((Date.now() - started) / 1000) };
    log('audio check', `${stats.checked} checked`, `${stats.doubted} kontrolli`, `${stats.restored} restored`, `${stats.seconds} s`);
    return { errors: applied.errors, stats };
  } catch (err) {
    log('audio check error', String(err.message || err).slice(0, 200));
    return null;
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

// „Tunni tagasiside õpetajale” (owner 2026-12-20, teacherReview.js, docs/TEACHER_LESSON_REVIEW.md): right after a
// lesson's analysis, one Estonian review for the lesson's teacher → Storage JSON (teacher + owner only, storage.rules).
// Only lessons from the last REVIEW_MAX_AGE_DAYS (an ANALYSIS_VERSION bump re-analyses old lessons), once per lesson
// (an existing file is kept; teacher-review-backfill.js --force makes it again). Off: TEACHER_REVIEW=off.
const TEACHER_REVIEW = env('TEACHER_REVIEW', 'on') !== 'off';
const REVIEW_MAX_AGE_DAYS = Number(env('REVIEW_MAX_AGE_DAYS', '3'));
const TEACHER_REVIEW_MODEL = env('TEACHER_REVIEW_MODEL', SUMMARY_MODEL);
const reviewIo = {
  readJson: async (p) => {
    try { const [buf] = await bucket.file(p).download(); return JSON.parse(buf.toString('utf8')); } catch (err) { if (err?.code === 404) return null; throw err; }
  },
  // custom metadata teacherUid: storage.rules let only that teacher (and the owner) read the file
  saveJson: (p, data, { teacherUid } = {}) => bucket.file(p).save(JSON.stringify(data), { resumable: false, contentType: 'application/json', metadata: { cacheControl: 'private, no-store', ...(teacherUid ? { metadata: { teacherUid } } : {}) } }),
};
async function teacherReviewWork(parts, transcript, analysis, { models = null, force = false } = {}) {
  const first = parts[0];
  if (!TEACHER_REVIEW || !first?.teacherUid) return null;
  if (!force && !teacherReview.isFresh(first.startedAt, Date.now(), REVIEW_MAX_AGE_DAYS)) return null;
  try {
    if (!force && (await bucket.file(teacherReview.reviewPath(first.id)).exists())[0]) return null;
    const list = models || await ollamaModels();
    const ask = list.includes(TEACHER_REVIEW_MODEL)
      ? (prompt, attempt) => ollama(jsonRequest(TEACHER_REVIEW_MODEL, { prompt, options: { temperature: attempt ? 0.4 : 0.2, num_ctx: 32768 } }), 6 * 60 * 1000)
      : null;
    current = { ...current, detail: 'õpetaja tagasiside' };
    await beat();
    const forms = (await loadDidactics().catch(() => null))?.forms || null;
    const known = teacherReview.knownFrom(forms);
    const review = await teacherReview.makeReview({ parts, transcript, analysis, ask, known, model: TEACHER_REVIEW_MODEL, log });
    await teacherReview.writeTeacherReview(reviewIo, review);
    log('teacher review', first.id, review.source, review.light);
    return review;
  } catch (err) {
    log('teacher review failed', first.id, String(err?.message || err).slice(0, 200));
    return null;
  }
}

// „Paku laused” from the constructor: answered right away (checked every loop, before transcription waits)
async function answerAiRequests() {
  const snap = await db.collection('aiRequests').where('status', '==', 'new').limit(3).get();
  if (snap.empty) return;
  const models = await ollamaModels();
  for (const d of snap.docs) {
    // writing needs WRITE_MODEL; the EKI evaluation needs nothing local; a learner text uses the GEC model when it is there
    if (['sentences', 'reading'].includes(d.data().kind) && !models.includes(WRITE_MODEL)) continue;
    const claimed = await db.runTransaction(async (tx) => {
      const fresh = await tx.get(d.ref);
      if (fresh.data()?.status !== 'new') return false;
      tx.update(d.ref, { status: 'working', startedAt: new Date().toISOString() });
      return true;
    });
    if (!claimed) continue;
    const req = d.data();
    try {
      const did = await loadDidactics();
      const key = did ? did.levelKey(req.level) : 'A2';
      const norm = did?.LEVELS?.[key] || null;
      // what the learner already knows: EKI's grammar profile (the levels before), else levels.js GRAMMAR
      const eki = did?.grammarProfile ? ekiGrammar(did.grammarProfile, key) : null;
      const grammarList = eki ? [...eki.known.slice(-6), ...eki.targets.slice(0, 6)] : did ? did.LEVEL_ORDER.slice(0, did.LEVEL_ORDER.indexOf(key) + 1).flatMap((l) => did.GRAMMAR[l] || []) : [];
      const gec = async (sentence) => {
        if (!models.includes(GEC_MODEL)) return '';
        const corrected = (await ollama({ model: GEC_MODEL, prompt: GEC_PROMPT(sentence), raw: true, options: { temperature: 0, num_predict: 200, stop: ['\n', '###'] } }, 60 * 1000)).trim();
        return isCorrection(sentence, corrected) ? corrected : '';
      };
      if (req.kind === 'evaluate') {
        const result = summarizeEvaluation(await ekiEvaluate(req.text), req.level);
        await d.ref.update({ status: 'done', result, doneAt: new Date().toISOString() });
        log('ai evaluate', d.id, `${result.words} words`);
        continue;
      }
      if (req.kind === 'learnerText') {
        // a learner's written answer: TartuNLP corrections per sentence + the EKI levels of what he used
        const corrections = [];
        const sentences = sentencesOf(req.text).slice(0, 40);
        for (const sentence of sentences) {
          const corrected = await gec(sentence);
          if (corrected) corrections.push({ said: sentence, corrected });
          progress();
        }
        const evaluation = await ekiEvaluate(req.text).then((data) => summarizeEvaluation(data, req.level)).catch(() => null);
        const result = { sentences: sentences.length, corrections, ...(evaluation ? { evaluation } : {}) };
        await d.ref.update({ status: 'done', result, doneAt: new Date().toISOString(), models: { ...(models.includes(GEC_MODEL) ? { check: GEC_MODEL } : {}), ...(evaluation ? { levels: 'EKI etLex' } : {}) } });
        log('ai learner text', d.id, `${sentences.length} sentences`, `${corrections.length} corrections`);
        continue;
      }
      if (req.kind === 'reading') {
        let reading = parseReading(await ollama(jsonRequest(WRITE_MODEL, { prompt: readingPrompt({ ...req, norm }), options: { temperature: 0.6, num_ctx: 8192 } }), 4 * 60 * 1000));
        if (!reading) throw new Error('Mudel ei kirjutanud sobivat teksti. Proovi uuesti.');
        let hard = hardWords(reading.passage, key, did?.forms);
        // too many words above the level: one simplification round
        if (hard.length > wordsOf(reading.passage) * 0.08) {
          const simpler = await ollama(jsonRequest(WRITE_MODEL, { prompt: simplifyPrompt(reading.passage, hard, norm?.label || key), options: { temperature: 0.3, num_ctx: 8192 } }), 4 * 60 * 1000).catch(() => '');
          try { const text = String(jsonOf(simpler)?.tekst || '').trim(); if (wordsOf(text) >= wordsOf(reading.passage) * 0.6) { reading = { ...reading, passage: text }; hard = hardWords(text, key, did?.forms); } } catch { /* keep the first text */ }
        }
        const flagged = [];
        for (const sentence of reading.passage.split(/(?<=[.!?…])\s+/).filter((x) => wordsOf(x) >= 3).slice(0, 30)) {
          const suggestion = await gec(sentence);
          if (suggestion) flagged.push({ sentence, suggestion });
          progress();
        }
        const result = { ...reading, words: wordsOf(reading.passage), hard: hard.slice(0, 30), flagged, level: norm?.label || key };
        await d.ref.update({ status: 'done', result, doneAt: new Date().toISOString(), models: { write: WRITE_MODEL, ...(models.includes(GEC_MODEL) ? { check: GEC_MODEL } : {}) } });
        log('ai reading', d.id, `${result.words} words`, `${hard.length} hard`, `${flagged.length} flagged`);
        continue;
      }
      const count = Math.max(1, Math.min(12, Number(req.count) || 8));
      // twice as many as asked: what is too long or above the level is dropped. num_predict: 20 sentences are ~500
      // tokens; gemma4 likes to add a note and a second list after the JSON, which only cost time (jsonOf takes the first);
      // num_ctx as for the reading text, so that Ollama does not load the model again between the two
      const candidates = parseSentences(await ollama(jsonRequest(WRITE_MODEL, { prompt: sentencesPrompt({ ...req, count: Math.min(20, count * 2), norm, grammarList }), options: { temperature: 0.5, num_predict: 1000, num_ctx: 8192 } }), 3 * 60 * 1000), 20);
      const result = [];
      for (const text of candidates) {
        if (result.filter((r) => r.ok).length >= count) break;
        const plain = withoutGap(text);
        if (norm && wordsOf(plain) > norm.sentence.max) continue;
        const gapWord = (text.match(/\[([^\]]+)\]/) || [])[1] || '';
        const hard = hardWords(plain, key, did?.forms).filter((w) => !gapWord.toLocaleLowerCase('et').split(/\s+/).includes(w));
        if (hard.length > 1) continue;
        const suggestion = await gec(plain);
        result.push({ text, ok: !suggestion && !hard.length, ...(suggestion ? { suggestion } : {}), ...(hard.length ? { hard } : {}) });
        progress();
      }
      result.sort((a, b) => Number(b.ok) - Number(a.ok));
      result.splice(count);
      await d.ref.update({ status: 'done', result, doneAt: new Date().toISOString(), models: { write: WRITE_MODEL, ...(models.includes(GEC_MODEL) ? { check: GEC_MODEL } : {}) } });
      log('ai sentences', d.id, `${candidates.length} written`, `${result.length} kept`, `${result.filter((r) => !r.ok).length} flagged`);
    } catch (err) {
      await d.ref.update({ status: 'failed', error: String(err.message || err).slice(0, 300), doneAt: new Date().toISOString() });
      log('ai sentences failed', d.id, err.message);
    }
  }
}
async function deleteOldAiRequests() {
  const old = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const snap = await db.collection('aiRequests').where('createdAt', '<', old).limit(200).get();
  for (const d of snap.docs) await d.ref.delete();
}

// ── „Kuu monoloog” (studentMonologues): the student's monthly monologue → text, words/min and the error check ──
// Looked for every MONOLOGUE_SCAN_SECONDS in recent months, in all months at start and hourly; lessons go first.
const MONOLOGUE_SCAN_MS = Number(env('MONOLOGUE_SCAN_SECONDS', '300')) * 1000;
let monologueScanAt = 0;
let monologueFullScanDone = false;
const monologues = createMonologueWorker({
  db, host: os.hostname(), model: path.basename(modelFor('et')), gecModel: GEC_MODEL, log,
  deleteField: () => admin.firestore.FieldValue.delete(),
  forms: async () => (await loadDidactics().catch(() => null))?.forms || null,
  dismissed: () => dismissedFeedback(),
  // one track, the student's: the same VAD + language detection + TalTech Estonian model as a lesson's student track
  transcribe: async (audioPath) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ks-mono-'));
    // the student reads this text: a mixed phrase's second (Estonian) reading is not shown next to its Russian line
    try { return (await transcribeSegment({ path: audioPath, track: 'student', startMs: 0 }, 'et', dir)).filter((l) => !l.mixed); }
    finally { fs.rmSync(dir, { recursive: true, force: true }); }
  },
});
async function monologueWork(hourly) {
  if (env('MONOLOGUES', 'on') === 'off') return;
  const all = hourly || !monologueFullScanDone;
  if (!all && Date.now() - monologueScanAt < MONOLOGUE_SCAN_MS) return;
  monologueScanAt = Date.now();
  const hasGec = env('ANALYSIS', 'on') !== 'off' && (await ollamaModels()).includes(GEC_MODEL);
  const gec = hasGec
    ? async (sentence) => (await ollama({ model: GEC_MODEL, prompt: GEC_PROMPT(sentence), raw: true, options: { temperature: 0, num_predict: 200, stop: ['\n', '###'] } }, 60 * 1000)).trim()
    : null;
  current = { state: 'monologue', recordingId: '', detail: 'monoloog' };
  try {
    const n = await monologues.work({ all, gec });
    monologueFullScanDone = true;
    if (n) monologueScanAt = 0; // more may wait: look again on the next tick
  } finally {
    current = { state: 'idle', recordingId: '' };
  }
}

// „Kirjutamise tase” (docs/KEELEPROFIIL.md): once a day the handed-in free texts get their writingProfile. Off until the
// owner's yes: WRITING_PROFILES=on in the launchd environment (a dry run first: node writing_profiles.js).
const WRITING_EVERY_MS = 24 * 60 * 60 * 1000;
let writingAt = 0;
async function writingWork() {
  if (env('WRITING_PROFILES', 'off') !== 'on' || Date.now() - writingAt < WRITING_EVERY_MS) return;
  writingAt = Date.now();
  current = { state: 'writing', recordingId: '', detail: 'kirjutamise profiil' };
  try {
    const done = await writingProfiles.work(db, { write: true, log });
    const written = done.filter((r) => r.result === 'written').length;
    if (written) log('writing profiles written', written);
  } finally {
    current = { state: 'idle', recordingId: '' };
  }
}

async function tick() {
  await handOverAbandoned();
  // „Tunni kaitse”: a lesson that starts during the tick stops the rest of it (a claimed recording pauses itself)
  const lesson = (job) => { const on = lessonGuard.check(); if (on) lessonGuard.held(job); return on; };
  for (const rec of await claim()) { await transcribe(rec); analysisScanAt = 0; clipScanDue = true; }
  if (lesson('monologues')) return;
  try { await monologueWork(new Date().getMinutes() < 2); } catch (err) { log('monologue tick error', err.message); }
  // only when no lesson waits for its text: one analysis per tick
  if (lesson('analysis')) return;
  try { await analyzeNext(); } catch (err) { log('analysis tick error', err.message); }
  if (lesson('clips, pet stats, writing profiles')) return;
  const hourly = new Date().getMinutes() < 2;
  if (hourly || clipScanDue) {
    clipScanDue = false;
    try { await clipWork(); } catch (err) { log('clip tick error', err.message); }
  }
  if (hourly || !petStatsChecked) {
    petStatsChecked = true;
    try { await backfillPetStats(); } catch (err) { log('pet stats error', err.message); }
  }
  try { await writingWork(); } catch (err) { log('writing profiles error', err.message); }
  if (hourly) { await deleteOldAudio(); await deleteOldAiRequests().catch(() => {}); } // about once an hour
}
let petStatsChecked = false;

async function main() {
  if (!fs.existsSync(MODEL)) throw new Error(`Whisper model not found: ${MODEL}`);
  log('lesson transcriber started', { hours: WORK_HOURS ? `${WORK_HOURS.from}-${WORK_HOURS.to}` : 'always', bucket: BUCKET, model: path.basename(MODEL), modelEt: path.basename(modelFor('et')), vad: fs.existsSync(VAD_MODEL), diarization: diarize.diarizationAvailable() });
  if (process.argv.includes('--once')) { await tick(); await deleteOldAudio(); return; }
  await beat();
  setInterval(beat, 60 * 1000).unref?.();
  setInterval(watchdog, 60 * 1000).unref?.();
  // the lessons being recorded: the live text and the lesson guard („Tunni kaitse”)
  if (LIVE_TRANSCRIPT || LESSON_GUARD) watchLiveLessons();
  // the live text runs beside everything else, at any hour (its whisper runs are short)
  if (LIVE_TRANSCRIPT) liveLoop().catch((err) => log('live loop stopped', err.message));
  let lastTick = 0;
  let windowOpen = null;
  for (;;) {
    const open = inHoursWindow(new Date(), WORK_HOURS);
    if (open !== windowOpen) { windowOpen = open; log(open ? 'work window open' : `work window closed until ${String(WORK_HOURS.from).padStart(2, '0')}:00`); }
    // „Tunni kaitse”: while a lesson is recorded the heavy jobs wait (the site's AI text requests do not)
    const guarded = lessonGuard.check();
    if (open && !guarded) { try { await liveWork(); } catch (err) { log('live tick error', err.message); } }
    try { await answerAiRequests(); } catch (err) { log('ai requests error', err.message); }
    if (open && Date.now() - lastTick >= EVERY_MS) {
      if (guarded) {
        lessonGuard.held('night jobs');
        // a tab closed mid-lesson must still be handed over (it would hold the guard)
        try { await handOverAbandoned(); } catch (err) { log('tick error', err.message); }
      } else {
        try { await tick(); } catch (err) { log('tick error', err.message); }
      }
      lastTick = Date.now();
    }
    progress();
    await new Promise((r) => setTimeout(r, LIVE_MS));
  }
}

main().catch((err) => { log(err.message); process.exit(1); });
