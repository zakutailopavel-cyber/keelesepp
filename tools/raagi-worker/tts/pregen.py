#!/usr/bin/env python3
"""Liis' voice bank (docs/RAAGI_APP.md „Hääl”): every fixed tutor line → one .m4a, made ONCE on the school Mac with
the open OmniVoice model (k2-fsa, Apache-2.0, runs offline on Apple Silicon). Each take is checked by listening back
with the Estonian whisper model; a take whose words do not match is made again (other seed), at most --tries times.

  python3 pregen.py --lines lines.json --out ../../../crm-v2/public/raagi/voice [--ref liis-ref.wav --ref-text "…"]

lines.json = [{ "key": "<8 hex>", "text": "…" }] (node lines.mjs). Lines already in the index are skipped, so it can
be stopped and run again. Never runs during a recorded lesson: it waits while the lesson guard flag is fresh.
"""
import argparse, json, os, re, subprocess, sys, tempfile, time, unicodedata

WHISPER = os.environ.get("WHISPER_BIN", "/opt/homebrew/bin/whisper-cli")
MODEL_ET = os.environ.get("WHISPER_MODEL_ET", os.path.expanduser("~/KeeleSeppTranscriber/models/ggml-taltech-et-verbatim-2604.bin"))
FFMPEG = os.environ.get("FFMPEG_BIN", "/opt/homebrew/bin/ffmpeg")
GUARD = os.environ.get("LESSON_GUARD_FLAG", os.path.expanduser("~/KeeleSeppTranscriber/lesson-active.json"))


def words(s):
    s = unicodedata.normalize("NFC", s).lower()
    return re.findall(r"[a-zäöüõšž]+", s)


def match_score(target, heard):
    """share of the target's words heard in order at the start of the take (whisper may add noise at the end)"""
    t, h = words(target), words(heard)[: len(words(target)) + 3]
    hits, j = 0, 0
    for w in t:
        for k in range(j, len(h)):
            if h[k] == w or (len(w) > 3 and (h[k].startswith(w[:-1]) or w.startswith(h[k][:-1] if len(h[k]) > 3 else h[k] + "#"))):
                hits, j = hits + 1, k + 1
                break
    return hits / max(1, len(t))


def lesson_running(max_age=120):
    try:
        return time.time() - os.stat(GUARD).st_mtime <= max_age
    except OSError:
        return False


HEAVY_FROM = os.environ.get("RAAGI_HEAVY_FROM", "")  # optional: e.g. 20 = heavy work only 20:00–06:00 (Tallinn)


def too_early():
    """only when RAAGI_HEAVY_FROM is set: wait for the evening (Europe/Tallinn) — by default the lesson guard alone"""
    if not HEAVY_FROM:
        return False
    from datetime import datetime
    from zoneinfo import ZoneInfo
    h = datetime.now(ZoneInfo("Europe/Tallinn")).hour
    return 6 <= h < int(HEAVY_FROM)


def listen(wav16):
    out = subprocess.run([WHISPER, "-m", MODEL_ET, "-l", "et", "-nt", "-np", "-mc", "0", "-f", wav16], capture_output=True)
    # whisper may cut a multi-byte letter (seen 22.12.2026 on „Pere” lines) — never crash the run on it
    return out.stdout.decode("utf-8", errors="replace").strip()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--lines", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--ref")
    ap.add_argument("--ref-text")
    ap.add_argument("--instruct", default="female, middle-aged")
    ap.add_argument("--tries", type=int, default=4)
    ap.add_argument("--steps", type=int, default=32)
    ap.add_argument("--min-score", type=float, default=0.8)
    ap.add_argument("--device", default="mps")
    a = ap.parse_args()

    while lesson_running() or too_early():  # never load the model during lesson hours or a recorded lesson
        print("lesson hours or lesson running — waiting", flush=True)
        time.sleep(60)
    import torch, soundfile as sf
    from omnivoice import OmniVoice
    from omnivoice.models.omnivoice import OmniVoiceGenerationConfig

    os.makedirs(a.out, exist_ok=True)
    index_path = os.path.join(a.out, "index.json")
    index = json.load(open(index_path)) if os.path.exists(index_path) else {}
    lines = json.load(open(a.lines))
    dtype = torch.float16 if a.device == "mps" else torch.float32
    model = OmniVoice.from_pretrained("k2-fsa/OmniVoice", device_map=a.device, dtype=dtype)
    prompt = model.create_voice_clone_prompt(ref_audio=a.ref, ref_text=a.ref_text) if a.ref else None
    cfg = OmniVoiceGenerationConfig(num_step=a.steps)
    tmp = tempfile.mkdtemp(prefix="liis-")
    for item in lines:
        key, text = item["key"], item["text"]
        if key in index and index[key].get("text") == text and os.path.exists(os.path.join(a.out, f"{key}.m4a")):
            continue
        while lesson_running():
            print("lesson running — waiting", flush=True)
            time.sleep(60)
        best = None
        for t in range(a.tries):
            torch.manual_seed(1000 + t)
            started = time.time()
            kw = {"voice_clone_prompt": prompt} if prompt else {"instruct": a.instruct}
            try:
                audio = model.generate(text=text, language="et", generation_config=cfg, **kw)[0]
            except Exception as err:  # an empty take (seen 22.12.2026) → next seed
                print(f"{key} try {t + 1}: failed ({err})", flush=True)
                continue
            seconds = len(audio) / 24000
            wav = os.path.join(tmp, f"{key}.wav")
            wav16 = os.path.join(tmp, f"{key}.16k.wav")
            sf.write(wav, audio, 24000)
            subprocess.run([FFMPEG, "-loglevel", "error", "-y", "-i", wav, "-ar", "16000", "-ac", "1", wav16], check=True)
            heard = listen(wav16)
            score = match_score(text, heard)
            if seconds > 0.12 * len(text) + 1.5:  # much longer than the line: extra speech the check would not see
                score = min(score, 0.5)
            print(f"{key} try {t + 1}: {score:.2f} {time.time() - started:.1f}s „{text}” → „{heard[:80]}”", flush=True)
            if not best or score > best[0]:
                best = (score, wav, heard, t + 1, round(seconds, 2))
                subprocess.run(["cp", wav, os.path.join(tmp, f"{key}.best.wav")], check=True)
            if score >= a.min_score:
                break
        if not best:
            print(f"{key}: no usable take — skipped (device voice / captions in the app)", flush=True)
            continue
        dest = os.path.join(a.out, f"{key}.m4a")
        # trim the silence at both ends, loudness to speech level, AAC mono 48 kbit/s
        subprocess.run([FFMPEG, "-loglevel", "error", "-y", "-i", os.path.join(tmp, f"{key}.best.wav"), "-af",
                        "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-18:TP=-2",
                        "-ac", "1", "-ar", "24000", "-c:a", "aac", "-b:a", "48k", dest], check=True)
        index[key] = {"text": text, "score": round(best[0], 2), "tries": best[3], "seconds": best[4], "heard": best[2][:120]}
        json.dump(index, open(index_path, "w"), ensure_ascii=False, indent=1, sort_keys=True)
    missing = [i["text"] for i in lines if i["key"] not in index]
    bad = [v["text"] for v in index.values() if v["score"] < a.min_score] + missing
    print(f"done: {len(index)} lines, {len(bad)} below {a.min_score}: {bad}", flush=True)


if __name__ == "__main__":
    sys.exit(main())
