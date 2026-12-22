"""Learner-speech metrics beyond WER (second-opinion review 2026-12-22): a recogniser that silently „corrects” a
learner is worse for us even when its WER drops. All on normalised words (asr_eval.et_norm) of a reference and a
hypothesis; Estonian morphology by Vabamorf (EstNLTK, in the transcriber's venv), no network.

- endings: reference nominal words (noun, adjective, pronoun, numeral …) whose aligned hypothesis word has the same
  lemma: correct when the word is the same, an ending error when only the form differs („koolis” → „kooli”).
- preservation: the learner's own errors (the lesson analysis' said → corrected pairs on that line) that the reference
  still has: kept (the hypothesis has the learner's words), corrected (it has the fix's words instead — a silent
  correction), other.
- invented: hypothesis words not in the reference at that place and unknown to Vabamorf (no analysis without guessing)
  per 100 hypothesis words.
- foreign: on clips a person marked „not Estonian” (or the draft marks unclear), the share where the reader writes 3+
  words that all look Estonian — fluent invented Estonian over Russian speech.
"""
import functools

ae = None  # set by asr_eval (avoids a circular import)

NOMINAL = set('SAPNCOUHY')  # Vabamorf parts of speech that inflect in case (H = proper noun, Y = abbreviation)


@functools.lru_cache(maxsize=1)
def _vm():
    try:
        from estnltk.vabamorf.morf import Vabamorf
        return Vabamorf.instance()
    except Exception:  # noqa: BLE001 — no EstNLTK: the morphology metrics are left out, nothing breaks
        return None


@functools.lru_cache(maxsize=200000)
def analyses(word):
    """→ tuple of (lemma, pos, form) or () for an unknown word; None when Vabamorf is not there"""
    vm = _vm()
    if vm is None:
        return None
    res = vm.analyze([word], guess=False, propername=False, disambiguate=False)
    return tuple((a['lemma'], a['partofspeech'], a['form']) for a in res[0]['analysis'])


def known(word):
    a = analyses(word)
    return None if a is None else bool(a) or word.isdigit()


def ending_counts(ref, hyp):
    c = {'correct': 0, 'ending': 0}
    if _vm() is None:
        return None
    for op, i, j in ae.edit_ops(ref, hyp):
        if op not in ('=', 'S'):
            continue
        ra = analyses(ref[i])
        if not ra or not any(p in NOMINAL for _, p, _ in ra):
            continue
        if op == '=':
            c['correct'] += 1
            continue
        ha = analyses(hyp[j]) or ()
        if {lm for lm, _, _ in ra} & {lm for lm, _, _ in ha}:
            c['ending'] += 1
    return c


def changed_words(said, corrected):
    """words of `said` that the fix changes, and the fix's own new words (word diff by alignment)"""
    s, c = ae.et_norm(said), ae.et_norm(corrected)
    learner, fix = [], []
    for op, i, j in ae.edit_ops(s, c):
        if op in ('S', 'D'):
            learner.append(s[i])
        if op in ('S', 'I'):
            fix.append(c[j])
    return learner, fix


def contains(words, part):
    """are all words of `part` in `words` (as a bag)?"""
    bag = {}
    for w in words:
        bag[w] = bag.get(w, 0) + 1
    for w in part:
        if bag.get(w, 0) <= 0:
            return False
        bag[w] -= 1
    return True


def preservation(ref, hyp, errors):
    """errors [{said, corrected}] of the clip's line → counts kept / corrected / other over the errors the reference
    really holds (the learner's words are in the reference: a person heard them)"""
    c = {'spots': 0, 'kept': 0, 'corrected': 0, 'other': 0}
    for e in errors or []:
        learner, fix = changed_words(e.get('said', ''), e.get('corrected', ''))
        if not learner or not contains(ref, learner):
            continue
        c['spots'] += 1
        if contains(hyp, learner):
            c['kept'] += 1
        elif fix and contains(hyp, fix):
            c['corrected'] += 1
        else:
            c['other'] += 1
    return c


def invented(ref, hyp):
    """(invented, hypothesis words) — new non-words the reader put in"""
    if _vm() is None:
        return None
    n = 0
    for op, _i, j in ae.edit_ops(ref, hyp):
        if op in ('S', 'I') and known(hyp[j]) is False:
            n += 1
    return n, len(hyp)


def looks_estonian(words):
    return len(words) >= 3 and _vm() is not None and all(known(w) for w in words)


def learner_metrics(items):
    """items [{ref, hyp, errors}] (normalised word lists) → the summary for one reader"""
    end = {'correct': 0, 'ending': 0}
    pres = {'spots': 0, 'kept': 0, 'corrected': 0, 'other': 0}
    inv = [0, 0]
    for it in items:
        e = ending_counts(it['ref'], it['hyp'])
        if e:
            for k in end:
                end[k] += e[k]
        p = preservation(it['ref'], it['hyp'], it.get('errors'))
        for k in pres:
            pres[k] += p[k]
        v = invented(it['ref'], it['hyp'])
        if v:
            inv[0] += v[0]
            inv[1] += v[1]
    tot = end['correct'] + end['ending']
    return {
        'endingAccuracy': round(100.0 * end['correct'] / tot, 1) if tot else None, 'endingErrors': end['ending'],
        'endingWords': tot,
        'errorSpots': pres['spots'],
        'errorsKept': round(100.0 * pres['kept'] / pres['spots'], 1) if pres['spots'] else None,
        'errorsSilentlyCorrected': round(100.0 * pres['corrected'] / pres['spots'], 1) if pres['spots'] else None,
        'inventedPer100': round(100.0 * inv[0] / inv[1], 2) if inv[1] else None,
        'morphology': _vm() is not None,
    }


def foreign_invention(hyps_by_clip):
    """hyps_by_clip [word list] of clips that are not Estonian → % where the reader wrote fluent-looking Estonian"""
    if not hyps_by_clip or _vm() is None:
        return None
    return round(100.0 * sum(1 for h in hyps_by_clip if looks_estonian(h)) / len(hyps_by_clip), 1)
