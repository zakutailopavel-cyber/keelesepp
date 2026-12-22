"""Tests for asr_eval.py and finetune.py helpers (no models, no audio):
    python -m unittest discover -s tools/lesson-transcriber/asr-eval -p 'test_*.py'"""
import os
import sys
import tempfile
import time
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import asr_eval as ae  # noqa: E402  (it drops its own folder from sys.path: profile.py next door hides torch's)
sys.path.insert(0, HERE)
import finetune as ft  # noqa: E402


def w(text):
    return ae.et_norm(text)


class Norm(unittest.TestCase):
    def test_case_punctuation_fillers(self):
        self.assertEqual(w('Ee, ma… LÄHEN   koju!'), ['ma', 'lähen', 'koju'])
        self.assertEqual(w('Mhm. Öö, see-on „hea”'), ['see', 'on', 'hea'])
        self.assertEqual(w('ma’i tea'), ['mai', 'tea'])
        self.assertEqual(ae.et_norm('eee', drop_fillers=False), ['eee'])
        self.assertEqual(w('ema ja isa'), ['ema', 'ja', 'isa'])  # words that start like fillers stay

    def test_wer_cer(self):
        r = ae.corpus_rates([(w('ma lähen koju'), w('ma läksin koju')), (w('tere'), w('tere'))])
        self.assertEqual(r['words'], 4)
        self.assertEqual(r['wordErrors'], 1)
        self.assertEqual(r['wer'], 25.0)
        self.assertEqual(ae.corpus_rates([])['wer'], None)
        self.assertEqual(ae.distance(['a', 'b'], ['a', 'c', 'b']), 1)

    def test_bootstrap(self):
        pairs = [(w('üks kaks'), w('üks kaks'))] * 5 + [(w('kolm neli'), w('kolm'))] * 5
        lo, hi = ae.bootstrap_ci(pairs)
        self.assertTrue(0 <= lo <= 25 <= hi <= 60)
        better = [(r, r) for r, _ in pairs]
        self.assertGreater(ae.paired_better(pairs, better), 0.9)


class Draft(unittest.TestCase):
    def test_majority_and_disputed(self):
        hyps = {'taltech': w('ma lähen homme kooli'), 'turbo': w('ma lähen hommel kooli'), 'xlsr': w('ma lähen homme koli')}
        words, disputed, agreed = ae.draft_reference(hyps)
        self.assertEqual(words, ['ma', 'lähen', 'homme', 'kooli'])
        self.assertFalse(agreed)
        self.assertEqual(disputed, [3])          # xlsr (strong) heard „koli” there

    def test_agreed(self):
        hyps = {'taltech': w('Tere hommikust.'), 'turbo': w('tere hommikus'), 'xlsr': w('tere hommikust')}
        words, disputed, agreed = ae.draft_reference(hyps)
        self.assertTrue(agreed)
        self.assertEqual(disputed, [])
        self.assertEqual(ae.clip_status(hyps), 'agreed')

    def test_unclear(self):
        hyps = {'taltech': w('Et kuidas sa seda teed'), 'turbo': w('kõik da'), 'xlsr': w('nu vot tak')}
        self.assertEqual(ae.clip_status(hyps), 'unclear')
        self.assertEqual(ae.clip_status({'taltech': w('ma tulen'), 'xlsr': w('ma tulin')}), 'disputed')


class Train(unittest.TestCase):
    def test_rows(self):
        rows = [
            {'id': 'a', 'audio': 'clips/a.flac', 'night': 'x'},
            {'id': 'b', 'audio': 'clips/b.flac'},
            {'id': 'c', 'audio': 'clips/c.flac', 'corrected': 'Õpetaja parandus.'},
            {'id': 'd', 'audio': 'clips/d.flac'},
        ]
        hy = {'taltech': {'a': {'text': 'Ma lähen koju.', 'segs': [[0, 900, 'Ma lähen koju.']]},
                          'b': {'text': 'Ma lähen koju.'}, 'd': {'text': 'Jah.'}},
              'xlsr': {'a': {'text': 'ma lähen koju'}, 'b': {'text': 'tšau pakaa'}, 'd': {'text': 'jah'}}}
        out, why = ae.train_rows(rows, hy)
        self.assertEqual([o['id'] for o in out], ['a', 'c'])
        self.assertEqual(out[0]['text'], 'Ma lähen koju.')
        self.assertEqual(out[0]['segs'], [[0, 900, 'Ma lähen koju.']])
        self.assertEqual(out[1]['source'], 'teacher')
        self.assertEqual(why, {'agree': 1, 'readers differ': 1, 'teacher': 1, 'short': 1})


class Promote(unittest.TestCase):
    def report(self, base, cand):
        lvl = lambda v: {'A2': {'wer': v, 'words': 100}}  # noqa: E731
        return {'systems': {'base': {'wer': base, 'cer': base / 2, 'byLevel': lvl(base)},
                            'cand': {'wer': cand, 'cer': cand / 2, 'byLevel': lvl(cand)}}}

    def test_draft_refs_never_promote(self):
        pairs = [(w('a b c d'), w('a b x d'))] * 20
        good = [(r, r) for r, _ in pairs]
        v = ae.promote_verdict(self.report(25, 0), {'base': pairs, 'cand': good}, 'base', 'cand', human_share=0.5)
        self.assertFalse(v['promote'])
        v = ae.promote_verdict(self.report(25, 0), {'base': pairs, 'cand': good}, 'base', 'cand', human_share=1.0)
        self.assertTrue(v['promote'], v)
        v = ae.promote_verdict(self.report(25, 30), {'base': good, 'cand': pairs}, 'base', 'cand', human_share=1.0)
        self.assertFalse(v['promote'])


class FakeTok:
    eos_token_id = 50257
    ids = {'<|0.00|>': 50365, '<|startoftranscript|>': 50258, '<|et|>': 50307, '<|transcribe|>': 50360}

    def convert_tokens_to_ids(self, t):
        return self.ids[t]

    def encode(self, text, add_special_tokens=False):
        return [len(x) for x in text.split()]


class Finetune(unittest.TestCase):
    def test_window(self):
        self.assertTrue(ft.in_window('', time.time()))
        t = time.mktime((2026, 12, 22, 23, 30, 0, 0, 0, -1))
        self.assertTrue(ft.in_window('22-02', t))
        self.assertFalse(ft.in_window('22-02', time.mktime((2026, 12, 22, 12, 0, 0, 0, 0, -1))))
        self.assertTrue(ft.in_window('01-05', time.mktime((2026, 12, 22, 3, 0, 0, 0, 0, -1))))

    def test_lesson_flag(self):
        with tempfile.NamedTemporaryFile() as f:
            old = ft.FLAG
            ft.FLAG = f.name
            try:
                self.assertTrue(ft.lesson_active())
                os.utime(f.name, (time.time() - 600, time.time() - 600))
                self.assertFalse(ft.lesson_active())
            finally:
                ft.FLAG = old

    def test_labels_have_timestamps(self):
        ids = ft.label_ids(FakeTok(), {'segs': [[340, 7560, 'See oli']], 'text': 'See oli'}, 8000)
        self.assertEqual(ids[:2], [50307, 50360])
        self.assertEqual(ids[2], 50365 + 17)      # 0.34 s
        self.assertEqual(ids[-2], 50365 + 378)    # 7.56 s
        self.assertEqual(ids[-1], 50257)
        one = ft.label_ids(FakeTok(), {'text': 'Õpetaja parandus.'}, 3000)
        self.assertEqual(one[2], 50365)
        self.assertEqual(one[-2], 50365 + 150)

    def test_pack(self):
        rows = [{'durMs': 9000}, {'durMs': 9000}, {'durMs': 9000}, {'durMs': 20000}, {'durMs': 3000}]
        groups = ft.pack(rows, [0, 1, 2, 3, 4])
        self.assertEqual(groups, [[0, 1, 2], [3, 4]])
        for g in groups:
            self.assertLessEqual(sum(rows[i]['durMs'] for i in g) + ft.GAP_MS * (len(g) - 1), ft.PACK_MS)


if __name__ == '__main__':
    unittest.main()
