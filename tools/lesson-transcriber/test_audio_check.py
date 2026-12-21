"""Tests of audio_check.py's text helpers (no torch, no model needed); fictional words only.

    python3 -m pytest tools/lesson-transcriber/test_audio_check.py
"""
import importlib.util
import wave
from pathlib import Path

import pytest

HERE = Path(__file__).resolve().parent
_spec = importlib.util.spec_from_file_location('audio_check', HERE / 'audio_check.py')
ac = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(ac)


def test_norm_text():
    assert ac.norm_text('Ma läksin  kooli!') == 'ma läksin kooli'
    assert ac.norm_text('Tere-tere, „Õpetaja”.') == 'tere tere õpetaja'
    assert ac.words_of('') == []


def test_heard_ratio():
    heard = ac.words_of('ma läksin kool')
    assert ac.heard_ratio('kool', heard) == 1.0
    assert 0.8 <= ac.heard_ratio('kooli', heard) < 1.0
    assert ac.heard_ratio('vend', heard) < 0.5
    assert ac.heard_ratio('vend', []) == 0.0


def test_text_ids():
    vocab = {'|': 4, 'm': 5, 'a': 6, 'k': 7, 'o': 8, 'l': 9}
    assert ac.text_ids('Ma kool.', vocab, 4) == [5, 6, 4, 7, 8, 8, 9]
    # characters outside the model's alphabet are left out, no space at the ends
    assert ac.text_ids(' ma 3 ', vocab, 4) == [5, 6]


def test_read_wav_wants_16k_mono(tmp_path):
    np = pytest.importorskip('numpy')
    p = tmp_path / 'a.wav'
    with wave.open(str(p), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(16000)
        w.writeframes(np.zeros(1600, dtype='<i2').tobytes())
    assert len(ac.read_wav(str(p))) == 1600
    q = tmp_path / 'b.wav'
    with wave.open(str(q), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(44100)
        w.writeframes(np.zeros(100, dtype='<i2').tobytes())
    with pytest.raises(ValueError):
        ac.read_wav(str(q))
