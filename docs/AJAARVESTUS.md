# Ajaarvestus — time and independence in written homework

Owner's mockup approved 2026-12-10 (`~/.keelesepp-helpers/office/shared/mock/maket.html`, `ajaarvestus-390.png`).
Branch `agent/ajaarvestus`.

## What it does

**Learner** (her own homework sheet with a written task — block `writing`, `guidedletter`, `examwriting` or `email`):

- a card „Kirjalik töö · ajaarvestus” with „Alusta”; the first typed text also starts the clock;
- the black clock (sticky): current task `mm:ss` of its suggested time (block field „Soovituslik aeg, min”), a bar,
  and „Kokku” of the sheet's suggested time (`doc.meta.minutes`, else the sum of the tasks');
- the clock runs only while the tab is visible and she was active (key, click, scroll, touch) in the last 2 minutes;
  coming back, it goes on from where it stood (also after a reload or on another day);
- paste and drop into any field of the sheet are stopped: „Kleepimine on välja lülitatud”, a short note on a try.

Off: staff, a parent's read-only look, a submitted sheet, the Live lesson (board / inline room), guest links
(`/leht/…`, `/sheet-link/…` — not signed-in learners), sheets without a written task, the old non-Studio player.

**Teacher / admin** (the submitted work, `SubmissionReviewModal`, right column, staff only): active time, pauses,
per written task minutes and words, typing speed (words / active minute in written tasks), paste tries, „suur tekst
korraga”, leaves of the page (count and minutes), sittings, the time line (kirjutab / paus · mujal / suur tekst
korraga) and one line: „✓ … tõenäoliselt iseseisev” or „Kontrolli: …”.

„Kontrolli” when any of: a large text appeared at once (> 40 characters within 2 s without keys — dictation, an
extension, a drop that slipped past), a paste was tried, more than 40 characters of the final text are not explained by
tracked typing (written before the clock or elsewhere), or the speed is over 30 words/min. Nothing is decided for the
teacher: it is a hint for the conversation, not a grade.

## Data

One bookkeeping value in the assignment's `answers` (`worksheetAssignments/{id}.answers["sheet:$time"]`), saved by the
existing autosave / Salvesta / Esita. Its item starts with `$`, so `metaKeys.isMetaKey()` keeps it out of the score,
progress, „answered”, item statistics and the learner's activity feed. **No firestore.rules or functions change**: the
learner may already write `answers`.

```
{ v: 1, startedAt, lastAt, t: [blockId…], w: "i,a,b,f i,a,b,f …",
  leaves, leaveSec, pastes, jumps, typed, jumped }
```

`w` = 10-second windows with activity or an event only: `i` window number since the start, `a` active seconds (0–10),
`b` index in `t`, `f` flags (`p` paste stopped, `j` large text at once, `h` page left). Up to 1500 windows (~4 h,
~25 kB); later only the counters grow. Never single keystrokes or text.

## Code

- `crm-v2/src/features/worksheet-studio/engine/timeLog.js` — pure: tracker (`startTracker`, `tick`, `activity`, `input`,
  `blocked`, `visibility`, `snapshot`, `clock`) and the report (`timeReport`). Tests `timeLog.test.js`.
- `worksheet-studio/useTimeTracking.js` — browser events → tracker; the log goes into the answers via `setMeta` (it
  never starts an exam part's clock).
- `worksheet-studio/TimeTracker.jsx` (learner), `homework/TimeReport.jsx` (teacher), `worksheet-studio/timeTracking.css`.
- Sheet lab: `/sheet-lab.html?set=kirjand` (learner), `&review=1` (teacher), `&review=1&check=1` (a case to check).

## Limits

- A determined learner can still type a text copied from another window by hand, or use a second device: the report
  shows time and how text came in, it cannot prove authorship.
- Reading the task counts as active time (activity = any key, click, scroll); only 2 minutes without any activity pause.
- Text written before this feature has no log: the teacher sees no Ajaarvestus block.
