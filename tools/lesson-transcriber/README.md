# KeeleSepp lesson transcriber (free, runs on the school Mac)

Live Classroom records a web lesson as two audio tracks (teacher, student; a classroom lesson as one track `room`, see „Kontaktitund” below) in 5-minute files in Firebase Storage
`lessonRecordings/{recordingId}/`. This worker turns them into a dialogue with timestamps, for free, with
whisper.cpp on the Mac. No audio goes to any other service. The full lesson audio is deleted after 60 days; short name-free learner clips
with a flagged error or a teacher action are kept up to `CLIP_KEEP_DAYS` (default 1825 = 5 years, see
„Retention” below); the text stays on
`lessonRecordings/{recordingId}.transcript = [{ speaker: teacher|student, startMs, endMs, text }]`.

## Retention (owner 2026-12-20)

| Files in `lessonRecordings/{id}/` | Kept |
| --- | --- |
| 5-minute parts and every other file | 60 days after the lesson (`audioDeletedAt`) |
| `live-{seq}-{startMs}.webm` / `student-clip.m4a` holding a flagged error or a teacher action (live line `errors`, analysis error, `lessonMoments.atMs`, `transcriptCorrections.startMs`) | up to `CLIP_KEEP_DAYS` days (env, default 1825 = 5 years, never below 60) → `clipsDeletedAt` |
| other `live-*` files | 60 days |
| `live-lines.json` | at 60 days only the kept files' lines remain |

Recording is on by the service contract. A card with `recordingConsent === false` loses its short files at the next
hourly run (full audio at 60 days); an orphan (no `studentId`, card gone) keeps nothing past 60 days. Folders already
deleted whole before 2026-12-20 are left alone. Code: `retention.js` (`retentionStep`, `keptFiles`, `strippedLines`,
`analysisMarks`), tests `retention.test.js`; `isAudioExpired` in `lib.js` is no longer used by the worker.

## Quick setup (recommended)

1. Save the service account key as `~/KeeleSeppTranscriber/service-account.json` (step 1 below; it is a secret, never commit it or paste it into a chat).
2. On the Mac, in the repository: `tools/lesson-transcriber/install-mac.sh`

The script installs whisper-cpp/ffmpeg/node (Homebrew) if missing, downloads the models, runs `npm install` and
registers the launchd agent. From then on the transcriber **starts by itself when the Mac user logs in**, restarts if it
stops, and waits quietly; there is nothing to start before a lesson. It writes a heartbeat to
`transcriberStatus/{host}` every minute, and the teacher sees in the Live Classroom recording panel
„Transkribeerija töötab” (or „Mac ei transkribeeri” next to „Salvestan” when it is not running). While a lesson is being
transcribed it keeps the Mac awake (`caffeinate`). Re-run the script after `git pull` to restart with new code.

## One-time setup (manual, same steps as the script)

1. **Service account key** (owner, Firebase console → Project settings → Service accounts → Generate new private key).
   Save it as `~/KeeleSeppTranscriber/service-account.json`. It is a secret: never commit it.
2. **Whisper model** (≈1.6 GB) and the **voice activity model** (≈0.9 MB, gives exact phrase times and stops
   invented text on silence), once:
   ```bash
   mkdir -p ~/KeeleSeppTranscriber/models
   curl -L -o ~/KeeleSeppTranscriber/models/ggml-large-v3-turbo.bin https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-large-v3-turbo.bin
   curl -L -o ~/KeeleSeppTranscriber/models/ggml-silero-v5.1.2.bin https://huggingface.co/ggml-org/whisper-vad/resolve/main/ggml-silero-v5.1.2.bin
   # Estonian lessons: TalTech's Estonian verbatim model (MIT, TalTechNLP/whisper-large-v3-turbo-et-verbatim-2604).
   # On the Etteütlus 2024 sample it made 1 error where large-v3-turbo made ~20. Used automatically when present.
   curl -L -o ~/KeeleSeppTranscriber/models/ggml-taltech-et-verbatim-2604.bin https://huggingface.co/TalTechNLP/whisper-large-v3-turbo-et-verbatim-2604/resolve/main/ggml/ggml-model.bin
   ```
3. **Dependencies:** `npm install` in this folder. `whisper-cli` (Homebrew `whisper-cpp`) and `ffmpeg` must be installed.
4. **Try once:** `GOOGLE_APPLICATION_CREDENTIALS=~/KeeleSeppTranscriber/service-account.json npm run once`
5. **Start at login** (launchd):
   ```bash
   sed -e "s#__REPO__#$(git rev-parse --show-toplevel)#" -e "s#__HOME__#$HOME#g" -e "s#__NODE__#$(which node)#" \
     -e "s#__WHISPER__#$(which whisper-cli)#" -e "s#__FFMPEG__#$(which ffmpeg)#" \
     ee.keelesepp.transcriber.plist > ~/Library/LaunchAgents/ee.keelesepp.transcriber.plist
   launchctl load ~/Library/LaunchAgents/ee.keelesepp.transcriber.plist
   ```
   Log: `~/KeeleSeppTranscriber/transcriber.log`.

## Live text during a lesson („Õpilane räägib · otse”, 2026-12-20)

Beside everything below, at any hour: while a web lesson is recorded, the teacher's browser uploads the learner's track in
short files (`lessonRecordings/{id}/live-*.webm`); `liveTranscript.js` turns each into a line with the learner's errors
in `lessonRecordings/{id}/live-lines.json` within seconds (whisper with TalTech's model, beam `LIVE_BEAM`=5, + the GEC
model). At most 3 lessons, files older than 30 s are skipped (marked `skipped`, not transcribed).

**The short files are kept** (owner 2026-12-20): the learner's real audio next to each error is the only way to make the
system more exact over time — (audio, ASR text, teacher-confirmed error) pairs. Each line names its file (`audio:
'live-000012-63500.webm'`) and where the speech starts in it (`audioOffsetMs`); the teacher plays it with ▶ in the room.
Late (skipped) files and files left when the lesson stops recording are kept too. Lifecycle: up to `CLIP_KEEP_DAYS`
(5 years), the full audio goes at 60 days — see „Retention”. Because the files stay in the folder, the worker lists from near the newest handled seq
(`listFiles(id, { fromSeq })` → GCS `startOffset`, `LIST_BACK` = 10) and, after a Mac restart, skips the seqs already in
`live-lines.json` (`handledSeqs`). A teacher-confirmed error („✓ Vigade hulka” → `lessonMoments`, `atMs = line.startMs`)
joins to its line and file by `recordingId` + `atMs` == the line's `startMs` (the moment's fields are fixed by the
Firestore rules, so no extra fields are written there). The heartbeat says
`live.on`; the browser cuts files only then. Off: `LIVE_TRANSCRIPT=off`. Details: `docs/LESSON_RECORDING.md` „Otse
transkriptsioon (live)”.

**Two languages + warm models (2026-12-21, `liveAsr.js`, `whisperServer.js`).** Each live file first goes to
large-v3-turbo's language detection; when it says Russian with p ≥ 0.95, turbo also reads the file in Russian and the
line is Russian (Cyrillic, `lang: 'ru'`, never checked, „RU” in the card) only when that reading is sure (mean word
probability ≥ 0.85; 0.75–0.85 → Estonian but `langUnsure`, not checked) — lib.js `russianVerdict`. Both models stay
loaded in two `whisper-server` processes (ports `LIVE_ET_PORT` 18431 / `LIVE_LID_PORT` 18432, 127.0.0.1 only, ≈ 2 GB
each) from the start of a recorded web lesson until `LIVE_SERVER_IDLE_MIN` (10) minutes after the last one; without
them the old whisper-cli path runs. Switches: `LIVE_LID=off` (no detection), `LIVE_WHISPER_SERVER=off` (whisper-cli per
file as before), `LIVE_RU_SURE` / `LIVE_RU_CONF` (0.95 / 0.85). The night uses the same rule for the learner's chunks.

**Lesson guard („Tunni kaitse”, `lessonGuard.js`).** While a lesson is being recorded (a `recording` document updated in
the last 20 min) the worker's heavy jobs wait: the night batch (a running one saves what it did and goes back to
„uploaded”), the 5-min files, analysis + audio check + teacher review, monologues, clips, pet stats, writing profiles,
audio deletion. The site's AI text requests still run. Logged as `lesson guard on/off …` and `lesson guard: waits <job>`.
Jobs outside the worker: `lesson-guard.sh <command>` waits while `~/KeeleSeppTranscriber/lesson-active.json` is fresh
(rewritten every ~15 s during a lesson, max wait `LESSON_GUARD_MAX_WAIT` = 4 h). Off: `LESSON_GUARD=off`.

## Teacher's lesson review („Tunni tagasiside õpetajale”, 2026-12-20)

Right after a lesson's analysis (fresh lessons only, `REVIEW_MAX_AGE_DAYS`=3, once per lesson) `teacherReview.js` writes a
short Estonian review for the lesson's TEACHER: numbers from the transcript (learner's speech in the lesson language vs the
goal ≥ 20 min per hour, talk time, teacher's share in the lesson language, longest learner turn, a language bar), 3 „Mis oli
hea” + 3 „Mida järgmine kord teisiti” with times (the local gemma via Ollama answers strict JSON; checked: Estonian only, no
grades, known words; else rule items from the numbers) and „Järgmiseks tunniks”. Storage only:
`lessonRecordings/{firstPartId}/teacher-review.json` (custom metadata `teacherUid`), `teacherReviews/{teacherUid}/index.json`,
`teacherReviews/index.json` (owner). storage.rules let only the lesson's teacher and the owner read them — **deploy the
storage rules before this worker version runs** (the old folder rule lets every admin read files there). Off:
`TEACHER_REVIEW=off`; model: `TEACHER_REVIEW_MODEL`. One lesson by hand (dry run, then `--write` on the owner's yes):
`GOOGLE_APPLICATION_CREDENTIALS=… node teacher-review-backfill.js <invitationId|recordingId> [--write] [--force] [--no-llm]`.
Details: `docs/TEACHER_LESSON_REVIEW.md`.

## Audio cross-check („heli kontroll”, 2026-12-20, off until deployed)

**Why.** A benchmark of flagged learner errors (16 errors, 6 lessons, 20.12.2026) showed that many are Whisper
mishearings, and Whisper's own word confidence does not show it (0.76–1.0 on misheard words). A second, independent
Estonian recogniser listening to the same audio separated them on that sample.

**What.** During the night analysis only (never live), after the level gate (`asrGate.js`) and before the GEC guard,
`audioCheck.js` cuts the learner's audio around every checkable error (the sentence's word times ± 250 ms, 0.4–15 s, the
learner's `student` file or the classroom `room` file; ffmpeg, as for the handover clip) and sends all pieces of the lesson
in one batch to `audio_check.py`, which runs **TalTechNLP/xls-r-300m-et** (wav2vec2 XLS-R, CTC) on the CPU. Per error:

- `heard` — how well the second recogniser hears the words the error is about (the changed words; difflib ratio, worst word);
- `scoreAsr` / `scoreFix` — CTC log-likelihood of the sentence as transcribed / as corrected on that audio (higher = fits better).

An error stays **counted** only if `heard ≥ 0.8` (`AUDIO_CHECK_MIN_HEARD`) **and** `scoreAsr − scoreFix ≥ 2`
(`AUDIO_CHECK_MIN_MARGIN`, nats). Otherwise it becomes `unsure: true` + `asrGate: "heli: …"` („kontrolli” in the CRM,
as before: not counted, not in homework, Harjuta, the pet or the profile). An error the level gate had marked
„kontrolli” that the audio **confirms** is counted again (`asrGateWas` keeps the old reason). Every checked error gets
`audioCheck: { heard, scoreAsr, scoreFix, margin, verdict: 'kinnitatud'|'kontrolli', why?, text, model }` (`text` = what
xls-r heard); the analysis gets `analysis.audioCheck: { model, checked, confirmed, doubted, restored, failed, skipped?,
minHeard, minMargin, seconds }`. Not checked: the teacher's recasts, lines the teacher corrected in the CRM, errors
already unsure for another reason, deleted audio. Nothing is dropped. The thresholds are a first guess from 31 errors
and must be calibrated on the gold set (`docs/LESSON_RECORDING.md` „Audio cross-check”).

**Cost.** 0.1–0.8 s per piece on the CPU (dry run 20.12: 15 pieces of 1.3–7 s in 4.8 s total), ~1.3 GB RAM while
loaded. The model is loaded once (1.8 s from the cache) by a long-lived `audio_check.py --serve` and stopped after
`AUDIO_CHECK_IDLE_MINUTES` (20) without work, so it stays up for the night's lessons and is gone in the day. At most
`AUDIO_CHECK_MAX_PIECES` (60) pieces per lesson. Audio pieces live in a temp folder that is deleted right away.

**Fallback.** `AUDIO_CHECK=off` (the default) → nothing changes. `AUDIO_CHECK=on` but no torch / transformers / model
(or a crash, a 10-min timeout) → one log line `audio check off: …`, the errors stay as the level gate left them; tried
again after 6 h. The model is read from the local cache only (no network at night).

**Licence / attribution.** Model: [TalTechNLP/xls-r-300m-et](https://huggingface.co/TalTechNLP/xls-r-300m-et) by
TalTech's Laboratory of Language Technology, **CC-BY-4.0** (fine-tuned from Meta's XLS-R 300M). We only run it; nothing
is redistributed in this repository. Code: `torch` (BSD-3), `transformers` (Apache-2.0).

**Deploy on the Mac** (owner's yes; **not 02–07**, one heavy job at a time):

```sh
# 1. code: the transcriber folder updated as usual (repo pull / copy to ~/KeeleSeppTranscriber/app)
# 2. Python packages into the transcriber's venv (~0.9 GB; versions tested with Python 3.14.8, no conflict with EstNLTK)
~/KeeleSeppTranscriber/venv/bin/python -m pip install -r <transcriber folder>/requirements-audio-check.txt
# 3. the model, once (~1.3 GB download into ~/KeeleSeppTranscriber/models/hf, ~25 s on a fast line)
~/KeeleSeppTranscriber/venv/bin/python <transcriber folder>/audio_check.py --download
# 4. switch on: in ~/Library/LaunchAgents/ee.keelesepp.transcriber.plist set <key>AUDIO_CHECK</key><string>on</string>
#    (the env needs a reload, kickstart is not enough; install-mac.sh rewrites that file from the template, where it is off)
launchctl unload ~/Library/LaunchAgents/ee.keelesepp.transcriber.plist && launchctl load ~/Library/LaunchAgents/ee.keelesepp.transcriber.plist
# 5. after the next night: log lines `audio check ready …` and `audio check N checked, M kontrolli, K restored`
```

Other settings: `AUDIO_CHECK_PYTHON` (default `PROFILE_PYTHON`), `AUDIO_CHECK_MODEL` (repo id or a local folder),
`AUDIO_CHECK_CACHE`, `AUDIO_CHECK_THREADS` (4). Rollback: `AUDIO_CHECK=off` + reload. Tests: `npm test` (mocked Python),
`python3 -m pytest test_audio_check.py`; with the model: `AUDIO_CHECK_IT=1 AUDIO_CHECK_PYTHON=<venv python> node --test
audioCheck.test.js`.

## What it does every minute

- A recording left in `recording` for more than 3 hours (teacher closed the tab) is handed over as `uploaded`.
- `uploaded` recordings are claimed (`transcribing`), each segment is converted to 16 kHz WAV and transcribed in the
  lesson language (`et`, or `en` for English learners); both tracks are merged into one dialogue → `done`.
  Errors → `failed` with the message.
- About once an hour (`deleteOldAudio`, plan in `retention.js`): 60 days after a `done`/`failed` lesson its full audio
  is deleted (`audioDeletedAt`), the short clips stay (`clipsKept: true`); after `CLIP_KEEP_DAYS` they go too
  (`clipsDeletedAt`). See „Retention”.
- After a transcription and about once an hour: the learner's last ~20 s of speech (learner's voice only) is cut into
  `lessonRecordings/{id}/student-clip.m4a` + `studentClip` on the recording, for the handover card
  (`studentClip.js`, docs/HANDOVER_CARD.md „Heli asendajale”); kept as a short clip up to `CLIP_KEEP_DAYS` (not played after 60 days).
- Finished recordings are looked through for the lesson analysis at most every 5 minutes (`ANALYSIS_SCAN_SECONDS`,
  right away after a transcription or an analysis), and only a few short fields are read; a full document (with its
  transcript) is loaded only for a recording that still needs work. Pet numbers for old lessons are backfilled at start
  and hourly. Reading every finished recording in full each minute cost about 5 GB of Firestore download a day in
  October 2026 (Google Cloud bill 18,19 €).

- **The learner's own audio (`studentLocal.js`, 2026-12-22).** While a Live lesson is recorded, the learner's browser
  also uploads its own microphone in 1-minute files `studentLocal_{startMs 8 digits}.{webm|m4a|ogg}` (64 kbit/s, before
  the network). For each `student` segment the Mac lays them on one buffer, finds their offset to the teacher's timeline
  by correlating loudness with the segment's own incoming audio (± 8 s) and transcribes the learner's audio instead;
  frames without a file keep the incoming audio, no match → the incoming file as before. The choice per file is noted
  on the recording (`studentAudio.<file>` = `{ src: local|incoming, reason, lagMs, r, cover }`, totals in
  `asrChecks.localUsed / localFallback`). A `student` segment waits up to `STUDENT_LOCAL_WAIT_SECONDS` (150) after its
  end for those files in the live pass (not after „Tekst kohe”), and a finished lesson with such files is claimed only
  that long after its end. `ASR_STUDENT_LOCAL=off` in the plist → incoming audio only, no waiting. Details:
  `docs/LESSON_RECORDING.md` „Õpilase oma heli”.

- **Weak learners (ASR audit fixes, owner 2026-12-18; `asrPipeline.js`, `lib.js`).** Only the learner's track in an
  Estonian lesson; the teacher's track is unchanged. Each part can be switched off in the plist (`ASR_STUDENT_GROUPING`,
  `ASR_SECOND_PASS`, `ASR_MIXED` = `off`). Details, numbers before/after and rollback: `docs/LESSON_RECORDING.md`
  „Weak learners”.
  1. *Grouping:* the learner's VAD segments are joined across pauses up to 2 s into chunks up to 28 s
     (`STUDENT_CHUNKS`; the teacher keeps 1.2 s / 25 s), so slow A1/A2 speech is not cut into 1–2 s scraps.
  2. *Second pass:* every Estonian chunk of the learner is decoded again cut differently (its finer 1.2 s parts one by
     one; a single-part chunk with beam 8); words the two runs
     heard differently are added to the line's `unsure` (and counted in `asrCheck`). An error in a sentence with an unsure
     word is „kontrolli salvestisest” (not counted, not in homework / Harjuta / the pet); `profile.py` (revision 3) leaves
     an error whose evidence has an unsure word out of `errors` / `errorsPer100` and counts it in `asrDoubt`.
  3. *Mixed phrases:* a learner's chunk that went to the Russian model with doubt (p < 0.95 or Latin letters) is also
     decoded by TalTech's Estonian model; runs of 3+ words with 2+ known Estonian words of 3+ letters (the level word lists A1–C1) are saved as an extra Estonian line `mixed: true` right after the
     Russian line. Its errors are always „kontrolli”; it adds to the Estonian words, not again to all words. A long English
     sentence (5+ words, mostly English) in an Estonian line gets all its words `unsure` (`english: true`).
  4. *Fluency data (MEASURES_SPEC §7):* learner lines get `wordMs` (flat word times from the line start) and `repeats`;
     the recording gets `studentVad` (flat VAD intervals); word times are dropped if the document would pass 700 KB.
  The recording gets `asrChecks: { version, grouping, secondPass, mixedTried, mixedLines, mixedWords }` (numbers only).
- Noise filter for the learner's errors (`gecNoise.js`, owner 2026-12-11, no AI): every correction (GEC and the
  teacher's recasts) must look like a small repair of what the learner said, or it is left out of `analysis.errors`, the
  topics and their „— N раз”. Dropped: interjections (≤ 3 words, mostly „no nii”, „okei”, „enne vaid”), more than half
  of the words changed, length changed by more than a third, a ≤ 3-word fragment with a word added or swapped, a word
  swapped for an unrelated one in a short sentence or a grammar word swapped for a content word („see” → „selge”).
  Word order alone, forms of one word (keskusse → keskusesse) and known pairs (seda/see, ma/mina, saad/võid, kus/kui,
  koju/kodus) are fine; a sound-alike word („uja” → „tuju”) or one unrelated content word in a long sentence is kept
  with `unsure: true`. The dropped ones are saved in `analysis.noise.dropped` for checking.
  Since 2026-12-22 (`acceptedVariants`, docs/LESSON_RECORDING.md „Täpsus 2”) changes that are accepted variants or
  meaning changes (free order, ega + ei, mood / tense, modal swap, plural total object, a cut end, the learner's own
  repair) are put back: nothing left → dropped, else the error shows the cleaned correction (`reverted`). The steps
  from the transcript to the summary are one module, `errorPipeline.js`; `reanalyze.js <recordingId>… [--write]`
  re-runs them for chosen lessons (dry run + backup of `analysis` first; writing needs the owner's yes).
- „Kuidas õpilane räägib”: with each lesson analysis also the learner's speech profile without AI
  (`profile.py`, EstNLTK 1.7.5 in `~/KeeleSeppTranscriber/venv`, made by `install-mac.sh`) → `analysis.profile`;
  missing EstNLTK only logs „speech profile skipped”. Version 2 leaves out what the learner read aloud from the lesson's
  worksheets (`lessonSources.js`) or repeated after the teacher; old lessons: `node profile-backfill.js` (dry run, then
  `--write` on the owner's yes). Tests: `python3 -m pytest test_profile.py`. Details:
  `docs/LESSON_RECORDING.md`.

- „Kuu monoloog”: students' monthly monologues (`studentMonologues`) with audio and no text for the current take
  are transcribed after the lessons (recent months every 5 min, all months at start and hourly) → `transcript`,
  `words`, `wpm` on the monologue; with the GEC model also the staff-only error check
  `studentMonologueAnalysis/{id}`. Details: `docs/LESSON_RECORDING.md` „Kuu monoloog on the same Mac”.

- **„Kontaktitund”: one `room` track, voices separated on the Mac** (owner 2026-12-11; `diarize.js`, `teacherVoice.js`).
  A classroom lesson is recorded as ONE track `room` (`mode: 'classroom'`, `tracks: ['room']`). Its voices are separated
  fully locally and free with [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) (npm `sherpa-onnx-node` 2.0.3,
  Apache-2.0): pyannote segmentation 3.0 + the WeSpeaker ResNet34-LM speaker embedding, both from k2-fsa's official GitHub
  releases. No account, no Hugging Face token, no audio leaves the Mac. Models (~33 MB, SHA-256 checked) once:
  `npm run models` (= `sh models/download.sh`, also run by `install-mac.sh`); they live in `models/` (git-ignored;
  another folder: `DIARIZATION_MODELS`).
  - **Who is the teacher.** His voice profile is one speaker embedding made from the `teacher` track of his web lessons
    (`lessonRecordings` with the same `teacherUid`, newest 3 finished ones with audio, 2 files each from the middle;
    in each file the cluster that talks most, so the learner leaking into his microphone does not count). Cached as
    numbers only in `~/KeeleSeppTranscriber/voices/<teacherUid>.json` (`VOICES_DIR`), remade after 30 days or with
    another embedding model. In a room file the cluster closest to the profile is the teacher, the cluster least like him
    (with ≥ 5 s of talk) is the learner, and every other cluster goes to the voice it sounds closer to.
  - **No profile** (a teacher without web lessons): the cluster that talks most is the teacher; his voice is then
    carried to the next 5-min files of the same recording. Marked `speakerConfidence: 'low'`.
  - **Models missing or an error**: the plain VAD chunks with speaker `room` (shown as text, the summary calls it
    „Klass”, never counted as the learner's speech or errors), `speakerConfidence: 'none'`.
  - The rest is the same pipe: every chunk has one speaker, so whisper lines keep their real time in the recording
    (`seg.startMs + chunk.startMs`, ▶ Kuula), and the analysis takes errors only from `student` lines.
  - Saved on the recording (numbers only): `speakerConfidence` (`high` | `low` | `none`, the worst part wins) and
    `diarization: { model, speakerConfidence, parts: [{ path, startMs, method, speakerConfidence, clusters, teacherMs,
    studentMs, bestScore }] }`.
  - Settings: `DIARIZATION_THRESHOLD` (clustering, default 0.9; bigger = fewer voices), `speakerCount` on the recording
    (if the site sets it) forces the number of voices.
  - **Accuracy check, read-only** (`diarize-eval.js`): a web lesson's teacher and student tracks are mixed into one
    (what a classroom sounds like) and the separation is compared with the separate tracks; prints numbers only, the
    audio is downloaded to a temp folder and deleted. `GOOGLE_APPLICATION_CREDENTIALS=… node diarize-eval.js <recordingId> --segments=3 [--no-profile]`.
    Results: `docs/LESSON_RECORDING.md` „Kontaktitund”.

If the Mac is off, recordings wait and are processed when it is back. On an M-series Mac one hour of lesson takes a
few minutes (a 15-second two-track test took about 2 seconds). Tests: `npm test`.
