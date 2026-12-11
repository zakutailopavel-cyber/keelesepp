'use strict';
// „Kontaktitund” (owner 2026-12-11): a lesson in the classroom is recorded as ONE track `room` (lessonRecordings
// mode 'classroom', tracks ['room']). Its voices are separated here on the Mac — fully local and free: sherpa-onnx
// (Apache-2.0) with the pyannote segmentation 3.0 model and a speaker-embedding model, both from k2-fsa's GitHub
// releases (models/download.sh). No account, no token, no audio leaves the Mac.
//
// Who is the teacher: the clusters are compared with the teacher's voice profile (teacherVoice.js, made from the
// `teacher` track of his web lessons). Matching clusters → 'teacher', the rest → 'student'. Without a profile the
// cluster that talks most is the teacher and the result is marked speakerConfidence 'low'.
//
// The pure parts (turns, labels, chunks) are tested in diarize.test.js; the sherpa-onnx part is loaded lazily, so
// tests and two-track web lessons never need it.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

// ── vectors ────────────────────────────────────────────────────
function normalize(v) {
  const list = Array.from(v || []);
  const n = Math.sqrt(list.reduce((s, x) => s + x * x, 0));
  return n > 0 ? list.map((x) => x / n) : list;
}
function cosine(a, b) {
  if (!a?.length || !b?.length || a.length !== b.length) return 0;
  let dot = 0; let na = 0; let nb = 0;
  for (let i = 0; i < a.length; i += 1) { dot += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
  return na > 0 && nb > 0 ? dot / Math.sqrt(na * nb) : 0;
}
// the mean of unit vectors (each embedding counts once, whatever its length), as a unit vector
function meanVector(list) {
  const vs = (list || []).filter((v) => v?.length).map(normalize);
  if (!vs.length) return null;
  const sum = new Array(vs[0].length).fill(0);
  for (const v of vs) for (let i = 0; i < sum.length; i += 1) sum[i] += v[i];
  return normalize(sum);
}

// ── turns ──────────────────────────────────────────────────────
// sherpa-onnx segments ({ start, end, speaker } in seconds) → turns in ms; one speaker's pieces closer than `joinGapMs`
// become one turn
function turnsFromDiarization(segments, { joinGapMs = 300 } = {}) {
  const sorted = (segments || [])
    .map((s) => ({ startMs: Math.round(Number(s.start) * 1000), endMs: Math.round(Number(s.end) * 1000), cluster: Number(s.speaker) }))
    .filter((t) => Number.isFinite(t.startMs) && t.endMs > t.startMs && Number.isInteger(t.cluster))
    .sort((a, b) => a.startMs - b.startMs);
  const out = [];
  for (const t of sorted) {
    const last = out[out.length - 1];
    if (last && last.cluster === t.cluster && t.startMs - last.endMs <= joinGapMs) last.endMs = Math.max(last.endMs, t.endMs);
    else out.push({ ...t });
  }
  return out;
}
// talk time of each cluster in ms
function talkTime(turns) {
  const out = {};
  for (const t of turns || []) out[t.cluster] = (out[t.cluster] || 0) + (t.endMs - t.startMs);
  return out;
}

// ── who is the teacher ─────────────────────────────────────────
// Cosine similarity of a cluster's voice to the teacher's profile. Calibrated on the simulation of 2026-12-11
// (README „Täpsus”): the teacher's own clusters ≈ 0.6–0.9, the learner's ≈ 0.0–0.4 with the default model.
const MATCH = { min: 0.45, high: 0.55, margin: 0.15 };

/**
 * Two voices are known in a room: the teacher's (his profile) and the learner's — the cluster least like the teacher
 * among those that talk at least `anchorMs`. Every cluster goes to the voice it is closer to.
 * @param {object} p
 * @param {Array<{cluster:number, embedding?:number[]|null, talkMs:number}>} p.clusters
 * @param {number[]|null} p.teacherProfile  unit vector or null
 * @param {'profile'|'recording'} [p.profileSource]  where the profile came from: the teacher's web lessons, or learned
 *   from earlier parts of this same recording (then confidence stays 'low')
 * @returns {{ speakers: Record<number,'teacher'|'student'>, speakerConfidence: 'high'|'low', method: string, scores: Record<number,number> }}
 */
function labelClusters({ clusters, teacherProfile = null, profileSource = 'profile', match = MATCH, anchorMs = 5000 }) {
  const list = (clusters || []).filter((c) => c && Number.isInteger(c.cluster));
  const speakers = {};
  const scores = {};
  if (!list.length) return { speakers, speakerConfidence: 'low', method: 'none', scores };
  const round = (x) => Math.round(x * 1000) / 1000;
  if (teacherProfile?.length) {
    const voiced = list.filter((c) => c.embedding?.length);
    for (const c of voiced) scores[c.cluster] = round(cosine(c.embedding, teacherProfile));
    const best = [...voiced].sort((a, b) => scores[b.cluster] - scores[a.cluster])[0];
    if (best && scores[best.cluster] >= match.min) {
      const learnerPool = voiced.filter((c) => c !== best && scores[c.cluster] < match.min);
      const talkers = learnerPool.filter((c) => (c.talkMs || 0) >= anchorMs);
      const learner = [...(talkers.length ? talkers : learnerPool)].sort((a, b) => scores[a.cluster] - scores[b.cluster])[0] || null;
      for (const c of list) {
        if (!c.embedding?.length) { speakers[c.cluster] = 'student'; continue; } // too short to tell; see speakerChunks
        const toTeacher = scores[c.cluster];
        const toLearner = learner ? cosine(c.embedding, learner.embedding) : -1;
        speakers[c.cluster] = c === best || (learner ? toTeacher > toLearner && toTeacher >= match.min - match.margin : toTeacher >= match.min) ? 'teacher' : 'student';
      }
      const studentScores = voiced.filter((c) => speakers[c.cluster] === 'student').map((c) => scores[c.cluster]);
      const sure = scores[best.cluster] >= match.high && (!studentScores.length || scores[best.cluster] - Math.max(...studentScores) >= match.margin);
      return { speakers, speakerConfidence: sure && profileSource === 'profile' ? 'high' : 'low', method: profileSource, scores };
    }
  }
  // no profile, or nobody sounds like the teacher: the one who talks most is the teacher, and clusters whose voice is
  // closer to him than to the second talker are his too
  const ranked = [...list].sort((a, b) => (b.talkMs || 0) - (a.talkMs || 0));
  const most = ranked[0];
  const second = ranked.find((c) => c !== most && c.embedding?.length);
  for (const c of list) {
    const near = most.embedding?.length && second && c.embedding?.length && c !== second
      && cosine(c.embedding, most.embedding) > cosine(c.embedding, second.embedding);
    speakers[c.cluster] = c === most || near ? 'teacher' : 'student';
  }
  return { speakers, speakerConfidence: 'low', method: 'talkTime', scores };
}

// ── chunks for whisper ─────────────────────────────────────────
// Turns with their speaker → pieces of one speaker each (as groupChunks in lib.js: close speech joined, at most
// `maxMs`), so every whisper line has exactly one speaker and its time stays the time in the recording.
// Overlapping speech: a turn that starts inside the previous one of another speaker begins where that one ends.
function speakerChunks(turns, speakers, { maxGapMs = 1200, maxMs = 25000, padMs = 150, totalMs = Infinity, minMs = 300 } = {}) {
  const labelled = (turns || []).map((t) => ({ ...t, speaker: speakers?.[t.cluster] || 'student' })).sort((a, b) => a.startMs - b.startMs);
  const chunks = [];
  for (const t of labelled) {
    const last = chunks[chunks.length - 1];
    if (last && last.speaker === t.speaker && t.startMs - last.endMs <= maxGapMs && t.endMs - last.startMs <= maxMs) {
      last.endMs = Math.max(last.endMs, t.endMs);
      continue;
    }
    const startMs = last && last.speaker !== t.speaker ? Math.max(t.startMs, Math.min(last.endMs, t.endMs)) : t.startMs;
    if (t.endMs - startMs < minMs) continue;
    chunks.push({ startMs, endMs: t.endMs, speaker: t.speaker });
  }
  return chunks.map((c, i) => {
    const prev = chunks[i - 1]; const next = chunks[i + 1];
    // padding never reaches into another speaker's chunk
    const lo = prev && prev.speaker !== c.speaker ? prev.endMs : 0;
    const hi = next && next.speaker !== c.speaker ? next.startMs : totalMs;
    return { speaker: c.speaker, startMs: Math.max(lo, c.startMs - padMs, 0), endMs: Math.min(hi, c.endMs + padMs, totalMs) };
  }).filter((c) => c.endMs - c.startMs >= minMs);
}

// pieces of one cluster to compute its voice from: the longest turns first, at most `maxMs` in all
function clusterSamplePieces(turns, cluster, { minMs = 800, maxMs = 60000 } = {}) {
  const all = (turns || []).filter((t) => t.cluster === cluster).sort((a, b) => (b.endMs - b.startMs) - (a.endMs - a.startMs));
  const long = all.filter((t) => t.endMs - t.startMs >= minMs);
  // only short turns: all of them together, if they make at least `minMs`
  const own = long.length ? long : all.reduce((s, t) => s + t.endMs - t.startMs, 0) >= minMs ? all : [];
  const out = [];
  let total = 0;
  for (const t of own) {
    if (total >= maxMs) break;
    out.push(t);
    total += t.endMs - t.startMs;
  }
  return out;
}

// the worst confidence wins: a recording is 'none' / 'low' when any part was
const RANK = { high: 0, low: 1, none: 2 };
const worseConfidence = (a, b) => (!a ? b : !b ? a : (RANK[b] ?? 2) > (RANK[a] ?? 2) ? b : a);

// what one 5-min part says about its voices (saved on the recording; numbers only)
function partNote(result, chunks) {
  const ms = (who) => (chunks || []).filter((c) => c.speaker === who).reduce((s, c) => s + c.endMs - c.startMs, 0);
  const scores = Object.values(result.scores || {});
  return {
    method: result.method, speakerConfidence: result.speakerConfidence, clusters: (result.clusters || []).length,
    teacherMs: ms('teacher'), studentMs: ms('student'),
    ...(scores.length ? { bestScore: Math.max(...scores) } : {}),
  };
}
// the recording's `diarization`: its parts (one per 5-min file, a part done again replaces its note) and the worst
// confidence of them → also top-level `speakerConfidence` ('high' | 'low' | 'none')
function diarizationSummary(previous, notes, model) {
  const byPath = new Map((previous?.parts || []).map((p) => [p.path, p]));
  for (const n of notes || []) byPath.set(n.path, n);
  const parts = [...byPath.values()].sort((a, b) => (a.startMs || 0) - (b.startMs || 0));
  return { model, parts, speakerConfidence: parts.reduce((w, p) => worseConfidence(w, p.speakerConfidence), null) || 'none' };
}

// ── sherpa-onnx (lazy) ─────────────────────────────────────────
const MODELS_DIR = process.env.DIARIZATION_MODELS || path.join(__dirname, 'models');
const SEGMENTATION = () => process.env.DIARIZATION_SEGMENTATION || path.join(MODELS_DIR, 'sherpa-onnx-pyannote-segmentation-3-0', 'model.onnx');
const EMBEDDING = () => process.env.DIARIZATION_EMBEDDING || path.join(MODELS_DIR, 'wespeaker_en_voxceleb_resnet34_LM.onnx');

function diarizationAvailable(exists = fs.existsSync) {
  try { require.resolve('sherpa-onnx-node'); } catch { return false; }
  return exists(SEGMENTATION()) && exists(EMBEDDING());
}
const embeddingModelName = () => path.basename(EMBEDDING());

let engine = null;
function sherpa() {
  return require('sherpa-onnx-node');
}
function getEngine({ threads = Math.max(1, Math.min(4, os.cpus().length - 2)) } = {}) {
  if (engine) return engine;
  const s = sherpa();
  const embedding = { model: EMBEDDING(), numThreads: threads, debug: 0, provider: 'cpu' };
  engine = {
    s,
    extractor: new s.SpeakerEmbeddingExtractor(embedding),
    make: (numClusters) => new s.OfflineSpeakerDiarization({
      segmentation: { pyannote: { model: SEGMENTATION() }, numThreads: threads, debug: 0, provider: 'cpu' },
      embedding,
      // numClusters > 0 forces the count; otherwise threshold (bigger = fewer speakers)
      clustering: { numClusters: numClusters > 0 ? numClusters : -1, threshold: Number(process.env.DIARIZATION_THRESHOLD || 0.9) },
      minDurationOn: 0.2,
      minDurationOff: 0.5,
    }),
  };
  return engine;
}

// samples of a 16 kHz mono wav (the transcriber makes these with ffmpeg)
function readWav(file) {
  const wave = sherpa().readWave(file);
  if (wave.sampleRate !== 16000) throw new Error(`diarization needs 16 kHz audio, got ${wave.sampleRate}`);
  return wave.samples;
}
// one embedding from pieces of the samples (ms ranges), as a plain array
function embedPieces(samples, pieces, { sampleRate = 16000 } = {}) {
  const { extractor } = getEngine();
  const parts = pieces.map((p) => samples.subarray(Math.floor((p.startMs * sampleRate) / 1000), Math.floor((p.endMs * sampleRate) / 1000))).filter((x) => x.length);
  if (!parts.length) return null;
  const stream = extractor.createStream();
  for (const part of parts) stream.acceptWaveform({ sampleRate, samples: part });
  stream.inputFinished();
  if (!extractor.isReady(stream)) return null;
  return normalize(extractor.compute(stream, false));
}

/**
 * The voices of one `room` wav: turns, the clusters' voices and their labels.
 * @param {string} wav  16 kHz mono wav
 * @param {{ teacherProfile?: number[]|null, profileSource?: string, numSpeakers?: number }} options
 */
function diarizeWav(wav, { teacherProfile = null, profileSource = 'profile', numSpeakers = 0 } = {}) {
  const samples = readWav(wav);
  const sd = getEngine().make(numSpeakers);
  const turns = turnsFromDiarization(sd.process(samples));
  const talk = talkTime(turns);
  const clusters = Object.keys(talk).map(Number).map((cluster) => ({
    cluster, talkMs: talk[cluster], embedding: embedPieces(samples, clusterSamplePieces(turns, cluster)),
  }));
  const labels = labelClusters({ clusters, teacherProfile, profileSource });
  return { turns, clusters, ...labels, totalMs: Math.round((samples.length / 16000) * 1000) };
}

module.exports = {
  normalize, cosine, meanVector, turnsFromDiarization, talkTime, labelClusters, speakerChunks, clusterSamplePieces,
  worseConfidence, partNote, diarizationSummary, MATCH, diarizationAvailable, embeddingModelName, readWav, embedPieces, diarizeWav,
  SEGMENTATION, EMBEDDING, MODELS_DIR,
};
