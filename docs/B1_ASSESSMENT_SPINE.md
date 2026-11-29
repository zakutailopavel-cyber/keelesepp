# B1 assessment spine: one blueprint for the controls, three real mocks, rubric levels, samples, Harno-format oral sets

Course `b1` (A2 → B1, lessons `a2b1-001…090`, supplement `a2b1-s01…s10`). Written 2026-11-29 by the `metodist` role on
`origin/main` 0b59df2. **Plan only: no lesson is changed by this document.**

Why: the B1 audit (2026-11-29, 6.2/10; office log `audit-b1/report.md`, item 6 „Оценивание — 5/10”) found that the
module controls are not comparable (each tests 2–3 of the 4 skills), the first full mock is lesson 080, the mocks are
easier than Harno (own module topics, alternating true/false keys, an answer printed in another task), raw points are
summed instead of weighted 4 × 25, the rubrics have one line per criterion and no samples, and the oral sheets s01–s10
train a B2 opinion monologue, not the Harno B1 speaking part. Owner 2026-11-29: „делаем то, что методист предложил” —
the audit's ideas **А** (assessment spine) and **И** (oral sheets).

Who uses this file: the Estonian teacher role (`opetaja-eesti`) writes the content batch by batch (§7); `kontrollija`
reviews each batch against §8.

**Normative order.** For B1 controls and mocks this file replaces:
- `METHODOLOGY_V6.md` §2 g, row „B1” („2 skills alternating R+W / L+S”). Every B1 control now has all four skills.
- `A2B1_COURSE_BLUEPRINT.md` §5.2, table „A / B / C” and the line „Checks 020 and 040 stay A2 form”. §1 below is the
  new module check.

Everything else stays: the Harno facts (`HARNO_LEVEL_REQUIREMENTS.md`, verified 2026-11-03), the format ids W1a … S2 and
the format schedule (`COURSE_FINAL_SHAPE_B1.md` §2.2, §6.3), the owner's thresholds (`A2B1_COURSE_BLUEPRINT.md` §2.1), v6
as the only methodology (frozen 2026-11-29). No new gate is added. G20 and G21 already check what §1 needs.

**Owner rules that apply to every batch**
- No dictation in B1 (2026-11-04).
- Texts are adapted to the level and written by us. Facts need not be checked (2026-11-25). Do not copy Harno or other
  published exam texts.
- A lesson takes at most 90 minutes. A new element replaces an old one; it is never only added.
- Speaking is done in the lesson, in pairs. One to one, the teacher is the partner. Voice recording is for home.
- Republish a changed lesson as a new version only after merge and only on the owner's word. A learner who started the
  old version keeps it (`course-full-compliance`).

---

## 1. The module control blueprint (lessons 005, 010 … 075)

### 1.1 Shape

A control has **four parts**, always in this order: Lugemine, Kuulamine, Kirjutamine, Rääkimine. Each part is short,
and each uses one or two Harno task formats. It takes **45 minutes**. With feedback, the control lesson takes **60
minutes**, so it stays under the 90-minute cap.

There are two time variants. A control uses W1 (8 p) or W2 (12 p), never both.

| Minute | Variant „W1” (short writing) | Variant „W2” (long writing) |
|---|---|---|
| 0–2 | intro: rules, „no part may be 0” | intro |
| 2–14 / 2–10 | **Lugemine** 12 min, 9–11 items | **Lugemine** 8 min, 6–8 items |
| 14–24 / 10–18 | **Kuulamine** 10 min, 7–8 items, each text twice | **Kuulamine** 8 min, 6 items, each text twice |
| 24–36 / 18–38 | **Kirjutamine** 12 min, W1 (≈ 50 words or a 10-question form) | **Kirjutamine** 20 min, W2 (≈ 100 words) |
| 36–45 / 38–45 | **Rääkimine** 8–9 min, 2 tasks | **Rääkimine** 7 min, 2 tasks |
| 45–60 | feedback (§1.6) | feedback |

**Group lessons.** Pairs speak with the teacher while the others do the writing part. The writing time on the sheet
stays the same.

### 1.2 Points and scoring

| Part | Raw points | Rubric on the sheet |
|---|---|---|
| R | 1 per closed item (9–11, or 6–8 in the W2 variant) | key |
| L | 1 per closed item (7–8, or 6) | key |
| W | W1 = **8** (`B.rubricW1`) or W2 = **12** (`B.rubricW2`) | levels §4.1 / §4.2 / §4.3 |
| S | **20** (`B.rubricSpeaking`, 4 × 0–5), short or long speaking alike | levels §4.4 |

- Each part becomes a percentage. The result block shows the four percentages **and** the weighted points
  `raw / max × 25` (one decimal), with the total out of 100. That is Harno's scale, so a control and the exam read the
  same. There is no raw total: the old raw sum gave the easy closed items most of the weight.
- Bands per part (blueprint §5.2): **≥ 70 % „oskan”**, 50–69 % „harjutan”, < 50 % „kordame”. If a part is 0 points, the
  control is not passed (G21, Harno's second condition).
- Below 50 % in a part: one catch-up task for that skill at home (Harjuta or a sheet of that module), plus the weak
  final task as the first station of the next lesson. No module is repeated.
- G20 must stay green. Each R / L `examPart` has `points` equal to its item count. The W and S `examPart` points equal
  the rubric maxima (W 8 or 12, S 20).

### 1.3 The 20 % review rule

- At least **⌈20 % of the closed items⌉** test the grammar, vocabulary or topic of **earlier** modules: 2–4 modules back,
  the modules named in §2. Examples: 4 of 18, 3 of 12.
- In the R3 / R4 / A2-cloze tasks, the review gaps test grammar from the earlier modules. In R1 / L1, a review item is
  a situation or clip on an earlier module's topic.
- One S1a question comes from an earlier module's topic.
- **Mark each review item** in its `explain` line with „(kordamine: moodul N)". On the teacher page, add the line
  „Kordamine: küsimused … (moodulid N–M)”. The item statistics (audit idea З) can then count review items.

### 1.4 Labels: A2 form or B1 form

The B1 formats are taught in modules 4–11 (`COURSE_FINAL_SHAPE_B1.md` §6.3). A control may use a format only after the
module that teaches it. So the early controls are honestly in **Harno A2 form**:

- 005–015: every part `exam: 'A2'`, with the heading „Harno A2 eksami vormis”. This is comparable with the entry test 001.
- 020–025: the parts whose B1 format is already taught are `exam: 'B1'`. The others stay `exam: 'A2'`. The label is per
  part, not per sheet.
- From 030: all parts `exam: 'B1'`, with the heading „Harno B1 eksami vormis, lühendatud”.

This removes the audit's contradiction: „Harno A2 vormis” on the sheet while every part carried B1 thresholds.

### 1.5 Item-writing rules (each control and each mock)

1. **Distractors live in the text.** Each wrong option of a multiple-choice item is mentioned in the text or script, or
   is a close paraphrase of something in it. No absurd options.
2. **Understanding, not word-spotting.** In R2 at least 2 of the 6 items, and in L2 / L4 at least 1, ask for the main
   idea, the speaker's attitude or a conclusion. A key that copies a whole sentence of the text is allowed at most twice
   in a task.
3. **R1 needs near-misses.** At least 4 situations have a second ad that fits one of their two conditions but not both.
   At least one ad fits two situations. No ad can be matched by one keyword alone.
4. **True / false keys are mixed.** At most 3 of the same answer in a row, and 4 or 5 of 9 are „õige”. A strict
   alternation (Õ-V-Õ-V…) is not allowed.
5. **No answer leaks** from one task into another on the same sheet or in the same mock.
6. **Short-answer keys accept every right form.** Numbers in digits and words, the base form and the case form („Pärnu”,
   „Pärnusse”), synonyms the text supports („pool tundi” / „30 minutit”). They never accept a wrong form that the module
   teaches.
7. **Length by stage.** The longest R text: modules 1–4 ≤ 150 words; modules 5–8 150–200; modules 9–12 200–250;
   modules 13–18 250–300. The longest recording: modules 1–4 1–1.5 min; modules 5–8 ≤ 2 min; modules 9–18 2–3 min.
8. **Audio.** Dialogues use two voices. A speaker's name is never inside the synthesised line. Stage 3–4 recordings may
   have light background noise (audit idea Д; only if the TTS pipeline already supports it, otherwise no).
9. **No course characters** (`COURSE_CAST.md`: Sofia, Maret, Viktor, Ruslan and the others) in the mocks or the final.
   In the controls they may appear in at most one task.
10. **No dictation, no translation tasks** in controls or mocks.

### 1.6 Feedback (minutes 45–60) and the teacher page

On the transfer sheet, after the parts:
- the result block (§1.2): four parts, % and weighted points, band, the „no 0” line;
- **one** self-check (`B.selfcheck`, three lines). This replaces the old „Minu tulemus” table and any second rubric;
- one „Paranda kolm viga” line: the learner corrects three errors the teacher underlines in W.

Teacher page (`teach(...)` notes, Estonian):
- the review items (§1.3) and the module's emphasis format;
- the W and S level descriptors (§4), short;
- the borderline sample for the W task type (§5), as one line with its scores;
- the catch-up rule (§1.2).

---

## 2. Control by control

Format ids are from `COURSE_FINAL_SHAPE_B1.md` §2.2. „A2-T*n*” means a task of the Harno A2 exam (`HARNO_LEVEL_REQUIREMENTS.md`
A2 §1). „Now” is the current sheet (audit dump, 2026-11-29).

| Ctrl | Mod | Var. | Lugemine (items) | Kuulamine (items) | Kirjutamine | Rääkimine (20 p) | Review from | Now → what changes |
|---|---|---|---|---|---|---|---|---|
| **005** | 1 | W1 · A2 | A2-T1 everyday replies 5 MC + A2-T4 text 120–150 w, 5 MC (**10**) | A2-T1 4 clips 20–30 s, 3-option MC + A2-T3 monologue ≈ 1 min, 4 short answers (**8**) | A2-T2 message 35–50 w, 4 points (8 p) | S0 + A2-T1 picture + 3 questions | entry 001 (A2 base): 4 items | R + W only, two W tasks → add L and S, one W task |
| **010** | 2 | W1 · A2 | A2-T3 5 notices ↔ info + A2-T5 letter ≈ 100 w, 6 gaps × 3 options (**11**) | A2-T2 dialogue 1.5 min, 6 T/F + A2-T1 2 clips (**8**) | A2-T2 invitation 35–50 w (8 p) | S0 + A2-T2 idea card: the learner asks, then answers | M1: 4 | L + S + W → add R |
| **015** | 3 | W1 · A2 | A2-T3 6 signs / ads ↔ needs (R1 preparation) + A2-T4 text 150 w, 5 MC (**11**) | A2-T3 monologue 1–1.5 min, 6 short answers + A2-T1 2 clips (**8**) | A2-T2 message to the landlord 35–50 w (8 p) | A2-T1 two flat pictures + questions; 2-min phone call: report a fault | M1–2: 4 | no R → add R |
| **020** | 4 | W1 · A2 R/L, B1 W/S | A2-T4 text 150 w, 5 MC + A2-T5 letter, 6 gaps (**11**) | A2-T1 4 clips + A2-T2 dialogue, 4 T/F (**8**) | **W1b** note ≈ 50 w: why absent, when, who replaces you, how to contact (8 p) | S0 + **S2** phone: move an appointment | M2–3: 4 | no L → add L |
| **025** | 5 | W2 · A2 R, B1 L/W/S | A2-T2 3 short texts ≈ 60 w ↔ 6 sentences (**6**) | **L1** 6 clips, 3-option MC (**6**) | **W2a** story on a title, 70–90 w (12 p) | S0 + S2: a lost item | M3–4: 3 | no R → add R |
| **030** | 6 | W1 · B1 | **R1** 9 situations ↔ 6 ads, full Harno size (**9**) | **L1** 7 clips, full size (**7**) | W1b note: a follow-up to an order (8 p) | **S1a** 3 questions + S2: call a café or shop | M4–5: 4 | no L → add L |
| **035** | 7 | W1 · B1 | R1 6 situations ↔ 4 ads + text 160 w, 4 MC (**10**) | **L3a** dialogue 2–2.5 min, 8 short answers (**8**) | **W1a** questionnaire, 10 questions, ≥ 3 „Miks?” (8 p) | S1a 3 + S2: the family doctor centre | M5–6: 4 | no R → add R |
| **040** | 8 | W1 · B1 | **R2** article 200 w, 6 MC (≥ 2 main idea / inference) + R1 4 situations ↔ 3 ads (**10**) | **L2** radio monologue ≈ 2 min, 6 MC + L1 2 clips (**8**) | W1b message to the class teacher (8 p) | S1a 3 + S2: a school or hobby group | M6–7: 4 | no L → add L |
| **045** | 9 | W1 · B1 | **R3a** connected text 180–200 w, 10 gaps × 3 options, one word each (**10**) | L1 4 clips + L3a 4 short answers (**8**) | W1b note to colleagues (8 p) | S1a 2 + **S1b** agreement with an idea card: a team plan | M7–8: 4 (2 of them R3a gaps) | no R → add R |
| **050** | 10 | W2 · B1 | **R4** text 130–150 w, 8 gaps, bank of 10 phrases / clause parts (**8**) | **L4** interview ≈ 2 min, 6 T/F (**6**) | **W2b** personal letter 90–100 w, 4–5 bullets (12 p) | S0 + S2: a cancelled train | M8–9: 3 | no L → add L, W 8 → 12 |
| **055** | 11 | W1 · B1 | **R3b** connected text, 10 gaps, bank of 12 words (**10**) | **L3b** 8 gapped sentences, a word or a number (**8**) | W1b complaint note to an e-shop (8 p) | S1a 2 + S2: an e-service or e-shop | M9–10: 4 | no R → add R |
| 060 | 12 | — | **Mock 1** — §3.2 | | | | | |
| **065** | 13 | W1 · B1 | R2 article 250 w, 6 MC + R3b 5 gaps (**11**) | L2 6 MC + L1 2 clips (**8**) | W1a questionnaire of the ühistu (8 p) | S1a 2 + **S2** an institution (ühistu or linnavalitsus) | M11–12: 4 | no W → add W |
| **070** | 14 | W2 · B1 | R3a narrative text ≤ 180 w, 8 gaps × 3 options (**8**) | L4 interview, 6 T/F (**6**) | **W2b** letter about an experience, 90–110 w (12 p) | S0 + S1a 2 (a life story) + S1b short | M12–13: 3 | no L, no S → add both |
| **075** | 15 | W1 · B1 | R4 text 140 w, 8 gaps, bank of 10 (**8**) | **L3b** 6 gapped sentences + **L1** 2 clips (**8**) | W1b note to a Töötukassa counsellor (8 p) | S1a 2 + S1b: plan A or B | M13–14: 4 | no R, no W → add both |
| 080 | 16 | — | **Mock 2** — §3.3 | | | | | |
| **085** | 17 | exception | full R 50 min (R1 9, R2 6, **R3b as a connected text**, R4 8 = 33) | — | full W 35 min (W1a + W2b = 20) | — | M13–16 inside the R3b / R4 gaps | see below |
| 089 / 090 | 18 | — | **Mock 3, Final** — §3.4, §3.5 | | | | | |

**085 is the one exception to four skills.** Module 17's job is the timed written part (blueprint §3.1). R 50 + W 35 =
85 minutes, so it fits one lesson. Listening and speaking are measured four lessons later in 089. Changes:
- R3 becomes a connected text with a word bank (Harno R3b), not 10 separate sentences.
- The non-exam blocks of the discover sheet (vocab, quiz, transformation, errorfix, warm-up) move out of the lesson and
  become optional home review („enne kontrolli kodus”).
- The second writing („Kiri uuesti”) moves to the next lesson's home task.
- The result block is weighted R /33 → 25 and W /20 → 25.

**Format count in exam lessons up to 089** (controls + 060 + 080 + 085 + 089):

| Format | Count |
|---|---|
| R1 | 7 |
| R2 | 6 |
| R3a / R3b | 4 / 4 |
| R4 | 6 |
| L1 | 8 |
| L2 | 5 |
| L3a / L3b | 4 / 3 |
| L4 | 5 |
| W1a / W1b | 4 / 8 |
| W2a / W2b | 3 / 4 |
| S1b | 6 |
| S2 | 11 |

L2 and L4 stay at 5, one short of the minimum 6 in `COURSE_FINAL_SHAPE_B1.md` §6.4. With four skills in 45 minutes
there is no room for more. The sixth comes from the exam corners: module 16's L4 corner (078) and module 12's L2 emphasis
lessons. Say so in the batch PR. Do not add a fifth part.

---

## 3. The mocks (060, 080, 089) and the final (090)

### 3.1 Rules for all four

- **Full Harno B1 size.**
  - W 35 min: W1 8 + W2 12 = 20.
  - L 30–35 min: 7 + 6 + 8 + 9 = 30, each text twice.
  - R 50 min: 9 + 6 + 10 + 8 = 33.
  - S ≈ 15 min: S0, S1a, S1b, S2 = 20.
  - Item-writing rules §1.5 apply in full.
- **Unfamiliar material.** A task is allowed only if all of these hold:
  - its topic is **not** the topic of the mock's own module or of the two modules before it (the topics in
    `A2B1_COURSE_BLUEPRINT.md` §3.1);
  - its text was never used in a lesson;
  - no course character appears (§1.5 rule 9);
  - at most 5 % of the words are above the course stage, with no glosses (exam conditions).
- **Two sittings, each ≤ 90 minutes.** The full exam is 135 minutes.
  - **Sitting 1, in the lesson:** W 35 → L 35 → S 15 (pair or teacher, §3.6) = 85 minutes.
  - **Sitting 2, at home:** R 50 minutes, within 3 days and before the next lesson. Timed, no dictionary. The heading
    says „Kodus, 50 minutit, ilma sõnaraamatuta”, and the closed items are scored automatically. Writing and listening
    stay in the lesson because a translator and replaying distort them most.
  - The discover sheet keeps only the sitting-1 parts. All non-exam blocks (vocab, quiz, transformation, errorfix,
    stories, warm-up) leave the exam lesson. They become optional home review before the mock („Enne proovieksamit”).
- **Scoring 4 × 25.** The result block prints the conversion and the thresholds (§3.7). The total is out of 100. Pass
  is ≥ 60 with no part at 0. There is no raw total of 103.
- **What the score means** (owner decision 1, 2026-11-10):
  - **≥ 70 % in every part of any mock → register for Harno.**
  - **≥ 80 % in every part of 090 → course certificate.**
  - The checkpoints 060 ≥ 60 %, 080 ≥ 75 % and 089 ≥ 80 % per part (`COURSE_FINAL_SHAPE_B1.md` §6.5) show whether the
    learner is on track. Below the checkpoint → that skill's catch-up plan.
- **Second phone card set.** S2 has two different situations: A, where the learner calls, and B, where the learner is
  the employee and the teacher calls. Never „swap cards” on the same situation.
- **Rubric lines fit the task.** The W1a questionnaire rubric has no „pöördumine ja allkiri” line (§4.2).

### 3.2 Mock 1 — lesson 060 (rebuilt; today a 45-minute control)

Today 060 is one sheet: R 8, L 8, W 8, S 10. Rebuild it as a full mock on module 12's slot. Module 12's own teaching
stays in 056–059.

| Part | Tasks |
|---|---|
| W | **W1b** note ≈ 50 w + **W2a** story on a title ≈ 100 w |
| L | **L1** 7 clips · **L2** radio monologue 2–3 min, 6 MC · **L3a** dialogue 3 min, 8 short answers · **L4** interview 2.5–3 min, 9 T/F |
| R | **R1** 9 ↔ 6 · **R2** 220–260 w, 6 MC · **R3b** connected text ≤ 200 w, 10 gaps, bank of 12 · **R4** 130–150 w, 8 gaps, bank of 10 |
| S | S0 · S1a (6 questions, the teacher asks 4) · S1b idea card · S2 sets A + B |

- Topics may not be weather, nature or the environment (module 12), work (module 9) or travel (module 10). Use housing,
  shopping, free time, health, school, people, services or language.
- Checkpoint 60 % per part.
- Sheets: discover = sitting 1 (W, L, S, result), practice = sitting 2 (R at home). There is no transfer sheet for
  teaching.

### 3.3 Mock 2 — lesson 080 (keep the structure, change the content)

The structure 7+6+8+9 / 9+6+10+8, the minutes and the points already match Harno. Changes:
1. **Unfamiliar material.** Every R / L / W task whose topic belongs to modules 14–16 gets a new text on another Harno
   topic: the life story, plans and courses, news, a school without phones, the courtyard, remote work. Tasks on other
   topics stay, after the fix-errors PR has corrected their language.
2. L4: mix the key (§1.5 rule 4), if the fix-errors PR has not done it already.
3. S2: a second card set with a different institution replaces „vahetage kaardid” (`080_t_s2`).
4. Scoring: 4 × 25 instead of the raw 103. The teacher-page line „Proovieksam kokku 103 punkti …” is rewritten. The
   checkpoint becomes 75 % per part.
5. `080_t_rw1`: the questionnaire rubric without the letter line (§4.2).
6. Sittings: the discover sheet (W + L) and the transfer sheet (S) are sitting 1 = 85 minutes. The practice sheet (R)
   is sitting 2 at home. `080_p_talk` and `080_p_rcheck` leave the exam: the talk moves to the next lesson's warm-up, and
   the check is the result block's self-check.

### 3.4 Mock 3 — lesson 089

1. Remove the discover sheet from the exam lesson (9 non-exam blocks). It becomes „Enne proovieksamit” home review, or
   is dropped. The lesson then has about 25 exam blocks instead of 37.
2. **R3 in Harno form:** a connected text ≤ 200 words, 10 gaps × 3 options (R3a, `B.cloze`). Not 10 separate sentences.
3. L4: mix the key.
4. W2: a new W2b letter task. `089_t_w2` must not repeat `085_t_w2`: use a different addressee, purpose and bullets.
5. Topics: no holiday or national-day texts in R / L (module 18) and no module 16–17 topics.
6. Check that no speaker name is inside a synthesised line (§1.5 rule 8). Regenerate the audio after the change.
7. Scoring 4 × 25. Checkpoint 80 % per part. Exam-ready at ≥ 70 % in every part.

### 3.5 Final — lesson 090

1. **No course storyline.**
   - `090_d_jaan` („Kuidas kõik lõppes”, Sofia) and the other discover blocks leave the exam. They become an optional
     closing reading after the course.
   - R / L / W / S use no course characters, and no answer can be known from the course story.
2. R4 must not print the answer to L2 item 6 (§1.5 rule 5).
3. R3: a connected text ≤ 200 words, R3a (3 options).
4. The key and language fixes (`090_d_fix`, `090_p_r4`, `090_p_r3v` …) come from the fix-errors PR. Do not touch them
   twice.
5. The result block:
   - 4 × 25;
   - the certificate rule: ≥ 80 % in every part;
   - the floor: ≥ 60 % in every part = „would pass Harno”;
   - below → a repeat plan per skill. This is the existing `090_t_need` / `090_t_plan`, made shorter.

### 3.6 Speaking in a mock (≈ 15 min, rated on the 20-point rubric)

| Step | Minutes | One to one | In a pair |
|---|---|---|---|
| S0 | 1–2 | the teacher asks 3 intro questions | the same |
| S1a | 3–4 | 4 of 6 topic questions; follow-up „Miks?” | in turns |
| S1b | 3–4 | the teacher is the partner with a **hidden card**: 2 wishes + 1 limit, never stated at once, so the learner has to ask and negotiate. Done only with an explicit agreement. | the two learners agree; the teacher only times them |
| S2 | 4–5 | set A: the learner calls and the teacher answers from the answer card; set B: the teacher calls and the learner answers from the learner's answer card | A and B in turns |

- Record the speaking (`lessonRecordings`) for calibration. Once a month, a second teacher or the owner re-rates one
  mock recording against the samples (§5).
- If the two raters differ by more than 2 points, they talk it through with the samples. This is a habit, not a gate.

### 3.7 Conversion table for the result blocks (raw → weighted /25, one decimal, `harnoWeighted`)

| Part (max) | 60 % | 70 % | 75 % | 80 % | Full row |
|---|---|---|---|---|---|
| R (33) | 20 → 15,2 | 24 → 18,2 | 25 → 18,9 | 27 → 20,5 | 33→25 · 30→22,7 · 27→20,5 · 24→18,2 · 20→15,2 · 17→12,9 · 13→9,8 · 10→7,6 · 7→5,3 · 3→2,3 |
| L (30) | 18 → 15 | 21 → 17,5 | 23 → 19,2 | 24 → 20 | 30→25 · 27→22,5 · 24→20 · 21→17,5 · 18→15 · 15→12,5 · 12→10 · 9→7,5 · 6→5 · 3→2,5 |
| W, S (20) | 12 → 15 | 14 → 17,5 | 15 → 18,8 | 16 → 20 | 20→25 · 18→22,5 · 16→20 · 14→17,5 · 12→15 · 10→12,5 · 8→10 · 6→7,5 · 4→5 · 2→2,5 |

In a control, use the same formula with the control's own maxima (e.g. R 10 → 7 correct = 17,5).

A screen that adds these up for the learner („итоговый лист”, audit ideas А and К) is UI work for `arendaja`, mockup
first. Until then the printed table is enough.

---

## 4. Rubric level descriptors (Estonian, for the sheets and teacher pages)

Harno does not publish the internal split of B1 points. These descriptors are ours [INF]. They keep Harno's totals
(W1 8, W2 12, S 20) and the criteria of `RUBRIC_SCALES` (`harnoScales.js`).

**Where they live.**
- Batch 1 (§7) puts them in one file, `admin/course/b1/assessmentKit.js`, and the teacher pages quote them.
- Showing the levels inside the rubric block on the sheet changes `RUBRIC_SCALES` / the renderer. That is engine and UI
  work for `arendaja`: mockup first, separate PR. It does not block the content batches.

### 4.1 W1b — teade / sõnum (8 p)

| Criterion | Points |
|---|---|
| Sisupunkt 1–4 | **1** = the point is there and clear enough to act on (the reader knows *why / when / who / how*). **0** = missing, or not understandable. |
| Keel ja vorm (0–4) | **4** = right addressee and register (sina / teie); greeting and closing fit; errors rare and never disturb; 40–60 words. **3** = register and frame right; some errors, none disturb; length ±20 %. **2** = errors frequent but the message is clear, **or** length outside ±20 %, **or** sina / teie mixed. **1** = many errors, the reader has to guess; no greeting or closing. **0** = not understandable. |

### 4.2 W1a — küsimustik (8 p)

| Criterion | Points |
|---|---|
| Sisu (0–4) | **4** = all 10 answered and each „Miks?” has a reason. **3** = 9–10 answered, one reason missing. **2** = 7–8 answered, or two reasons missing. **1** = 5–6 answered. **0** = fewer than 5. |
| Keel ja vorm (0–4) | **4** = each answer fits the question's form (a number, a choice, a sentence where a sentence is asked); errors rare. **3** = some errors, none disturb. **2** = frequent errors, or one-word answers where a reason is asked. **1** = many answers hard to understand. **0** = not understandable. (No greeting / signature line: a questionnaire has none.) |

### 4.3 W2a / W2b — jutt või isiklik kiri (12 p, 4 × 0–3)

| Criterion | 3 | 2 | 1 | 0 |
|---|---|---|---|---|
| **Ülesande täitmine ja sisu** | All bullets there and developed (a detail or a reason each). Story: has a beginning, a turn and an end. Letter: greeting and closing. 90–120 words. | All bullets there but 1–2 only named, **or** one bullet missing, **or** 70–89 words. | Two or more bullets missing, **or** partly off topic, **or** under 70 words. | Does not answer the task, or under 30 words (then the whole task = 0). |
| **Ülesehitus ja sidusus** | Clear beginning, middle and end; paragraphs; ≥ 5 different linking words (sest, kuna, aga, et, kui, siis, pärast seda, lõpuks …); the thought moves logically. | Logical order and paragraphs; 3–4 linking words, or the same ones repeated (ja, aga, sest). | Separate sentences; the reader has to work out the order; links missing or confusing. | No whole text. |
| **Sõnavara** | Fits the topic and is precise; few repeats; some B1 phrases (*olin täiesti läbi, kõik on paigas, külla kutsuma*). | Enough for the message but simple and repeated (*hea, väga, teha*); a wrong word here and there does not disturb. | So limited that a thought stays unclear; Russian or English words. | The words do not carry a message. |
| **Grammatika ja õigekiri** | Simple structures almost error-free; errors only in longer sentences (clauses, government); spelling correct. | Errors (case, object, word order) that do not block meaning; ≤ 2 meaning-blocking errors per 100 words. | Many errors; the reader sometimes has to guess; a sentence without a verb; 3–5 meaning-blocking errors. | Errors block meaning in most of the text. |

### 4.4 Rääkimine (20 p, 4 × 0–5; 4 = between 5 and 3, 2 = between 3 and 1)

| Criterion | 5 | 3 | 1 | 0 |
|---|---|---|---|---|
| **Ülesande täitmine ja suhtlus** | Develops every answer (a reason or an example in ≥ 3 of 4 S1a answers). S1b: proposes, reacts to the partner, asks about the partner's wishes, reaches an **explicit agreement**. S2: asks for and gives every card item, opens and closes the call politely. | Answers mostly in 1–2 sentences, a reason sometimes missing. S1b: an agreement, but the teacher has to steer. S2: one card item missing. | Answers in a word or a phrase. S1b: no agreement. S2: most card items not exchanged. | Does not do the task. |
| **Sujuvus ja sidusus** | Fairly fluent; pauses are for thinking, not for searching for words; a 60-s answer without a breakdown; links ideas (sest, aga, kui, siis, seepärast). | Frequent pauses, but the talk goes on; links mainly with ja / aga / sest. | Long pauses, broken sentences; the teacher must help often. | Cannot speak. |
| **Sõnavara** | Enough for the topic in every task; says it another way when a word is missing. | Enough for a simple message; repeats itself; a few wrong or Russian words. | Very limited; the message is often unclear. | — |
| **Grammatika ja hääldus** | Basic structures mostly right (past, cases, verb second); errors do not disturb; clear pronunciation (length sometimes wrong). | Many errors but the meaning is clear; pronunciation sometimes disturbs. | Errors often block meaning. | — |

**S1b with no explicit agreement → „Ülesande täitmine” at most 2.** This is already used in 075 / 080. Keep it.

---

## 5. Sample performances („näidistööd”)

### 5.1 What every sample set must have

Every W / S task type needs a set of **three** samples: **piiril**, **kindel** and **väga hea**.

| Sample | Target score | What it is |
|---|---|---|
| **Piiril** | ≈ 60 %: W1 5/8, W2 7/12, S 12/20 | the lowest work we still call „harjutan → almost there”; it shows what is missing for a pass |
| **Kindel** | ≈ 75 %: W1 6/8, W2 9/12, S 15/20 | safe pass; errors are there but do not block |
| **Väga hea** | ≥ 90 %: W1 8/8, W2 11–12/12, S 18–19/20 | the course goal (≥ 80 %) clearly reached |

Rules:
- All three samples answer **the same task** as written on the sheet, so the teacher compares like with like.
- Each sample has:
  - the score for every criterion;
  - one Estonian line per criterion saying why;
  - the list of its deliberate errors, as wrong → right.
- The errors are typical errors of Russian-speaking learners: cases after numbers and verbs, the object case, the
  illative of place names, the verb in second place, a missing verb, sina / teie mixed. The piiril sample also misses
  one content point.
- Length:
  - W1: piiril 30–40 words, kindel and väga hea 45–60;
  - W2: piiril 65–75, kindel 85–100, väga hea 95–115;
  - S: a transcript of ≈ 2 minutes (one S1a answer + an S1b excerpt of 6–8 turns).
- A native-speaker editor checks the **correct** parts and the corrections before the samples ship (audit idea Б;
  still an owner decision).

### 5.2 Which sample sets are needed (batch 1)

| Set | Task | Used on |
|---|---|---|
| W1b | the 020 note (absent, why, who replaces you, contact) | 020, 030, 040, 045, 055, 075, 060, 089 |
| W1a | the 080 questionnaire | 035, 065, 080, 085, 090 |
| W2a | the 060 story (a new title, written with the 060 batch; the 025 story uses the same set) | 025, 060, 080, 090 |
| W2b | **reference set §5.3 — finished here** | 050, 070, 085, 089 |
| S | an S1a answer + an S1b excerpt on the 060 S1b card | every control and mock |
| A2 W (005–015) | none; one A2-message sample at piiril level is enough | 005–015 |

### 5.3 Reference set — W2b „Kiri sõbrale” (finished; the model for the other sets)

**Task (as on the sheet).** *Sinu sõber Marta elab Tartus. Sa kolisid kuu aega tagasi teise linna. Kirjuta Martale
isiklik kiri (umbes 100 sõna). Kirjuta:*
- *miks sa kolisid;*
- *milline on uus korter ja ümbrus;*
- *mis oli kolimisel kõige raskem;*
- *mida sa uues kohas juba teinud oled;*
- *kutsu Marta külla ja paku aega.*

#### Sample A — „väga hea” (12/12, 107 words)

> Tere, Marta!
>
> Vabandust, et ma nii kaua ei kirjutanud. Kuu aega tagasi kolisin Pärnusse, sest leidsin siin uue töö haiglas.
>
> Minu uus korter on väike, aga väga hele. Akendest näen parki ja mereni on ainult kümme minutit jalgsi. Kõige raskem
> oli kolimise päev: lift oli katki ja me pidime kõik kastid viiendale korrusele tassima. Õhtuks olin täiesti läbi!
>
> Nüüd on kõik paigas. Olen juba käinud rannas jooksmas ja leidsin maja lähedalt hea kohviku, kus müüakse värsket
> leiba. Naabrid tundusid ka sõbralikud.
>
> Kas sa tahaksid mulle külla tulla? Mulle sobiks juuni esimene nädalavahetus. Siis saaksime koos mere ääres jalutada.
> Kirjuta, kas sul on siis aega!
>
> Soojade tervitustega
> Olga

| Criterion | Points | Why (teacher line) |
|---|---|---|
| Ülesande täitmine ja sisu | 3 | Kõik viis punkti on olemas ja arendatud (töö haiglas; hele korter, park, meri; katkine lift; rand ja kohvik; kutse koos ajaga). Pöördumine ja lõpetus sobivad. 107 sõna. |
| Ülesehitus ja sidusus | 3 | Neli lõiku, selge algus ja lõpp; sidesõnad: *et, sest, aga, ja, kus, nüüd, siis* (≥ 5 eri sidesõna). |
| Sõnavara | 3 | Täpne ja vaheldusrikas: *tassima, olin täiesti läbi, kõik on paigas, mere ääres jalutada*. |
| Grammatika ja õigekiri | 3 | Vigu pole: *viiendale korrusele, leidsin … kohviku, Olen … käinud jooksmas, Mulle sobiks*. |

#### Sample B — „kindel” (9/12, 97 words)

> Tere, Marta!
>
> Kuidas sul läheb? Mul on uudis: ma kolisin Pärnusse, sest mul on siin uus töö.
>
> Minu uus korter on väike, aga ilus ja hele. Maja lähedal on park ja meri ei ole kaugel. Kolimine oli raske, sest lift
> ei töötanud ja me kandsime kõik asjad viiendal korrusele. Ma olin väga väsinud.
>
> Nüüd on kõik hästi. Ma käisin juba rannas ja ma leidsin hea kohvik maja lähedal. Seal on väga maitsev kook ja kohv on
> ka väga hea.
>
> Tule mulle külla! Kas sul on aega juuni alguses? Siis me saame koos rannas jalutada.
>
> Kirjuta mulle!
> Olga

| Criterion | Points | Why |
|---|---|---|
| Ülesande täitmine ja sisu | 3 | Kõik viis punkti on olemas, igaühe juures üks detail; kutse koos ajaga (*juuni alguses*). 97 sõna. |
| Ülesehitus ja sidusus | 2 | Lõigud ja loogiline järjekord, aga sidesõnu vähe ja need korduvad (*sest* ×2, *ja*, *aga*, *siis*). |
| Sõnavara | 2 | Piisav, aga lihtne ja kordub (*väga* ×3, *hea* ×2). |
| Grammatika ja õigekiri | 2 | Kaks viga, mis ei sega mõistmist; korduv *ma … ja ma*. |

Deliberate errors:
- *viiendal korrusele* → **viiendale korrusele** (the adjective agrees with the noun: allative);
- *leidsin hea kohvik* → **leidsin hea kohviku** (whole object → genitive);
- *ma käisin … ja ma leidsin* → *käisin … ja leidsin* (style, not counted as an error).

#### Sample C — „piiril” (7/12, 72 words)

> Tere Marta!
>
> Ma kolisin Pärnu, sest uus töö. Minu korter on väike aga hea. Seal on üks tuba ja köök. Park on lähedal, meri ka.
>
> Kolimine oli väga raske. Lift ei töötanud. Me kandsime kastid viis korrus. Ma olin väga väsinud ja mul oli selg valus.
>
> Pärnu on ilus linn. Mulle meeldib siin elada. Ilm on parem kui Tartus. Inimesed on ka head.
>
> Tule mulle külla juunis! Siis on soe.
>
> Tervitustega
> Olga

| Criterion | Points | Why |
|---|---|---|
| Ülesande täitmine ja sisu | 2 | Neli punkti viiest: puudub „mida sa uues kohas juba teinud oled” (kolmas lõik on üldine arvamus linnast). 72 sõna. |
| Ülesehitus ja sidusus | 2 | Lõigud ja järjekord on loogilised, aga laused on eraldi (*Kolimine oli väga raske. Lift ei töötanud.*); sidesõnad ainult *sest, ja, siis*. |
| Sõnavara | 2 | Piisav sõnumiks, aga väga lihtne (*hea, head, väga* ×2). |
| Grammatika ja õigekiri | 1 | Kolm viga umbes 60 sõna kohta, üks lause ilma tegusõnata; lugeja peab vahel oletama. |

Deliberate errors:
- *kolisin Pärnu* → **kolisin Pärnusse** (illative: where to);
- *sest uus töö* → **sest mul on uus töö** (the clause needs a verb);
- *kastid viis korrus* → **kastid viiendale korrusele** (ordinal + allative);
- *Tere Marta!*, *väike aga hea* → **Tere, Marta!**, **väike, aga hea** (commas; minor, the score does not drop for
  these alone).

**What lifts C to a pass.** Add the missing point („Käisin juba rannas ja leidsin hea kohviku”) and join two sentence
pairs with *sest / aga*. Then content is 3 and structure stays 2 → 8/12 = 67 %. The same sentence goes on the teacher
page.

**Teacher-page line (for 050, 070, 085, 089):** „Piiripealne näide (7/12): üks punkt puudub (2), laused eraldi, vähe
sidesõnu (2), lihtne sõnavara (2), kolm viga, üks lause ilma verbita (1). Kindel (9/12): kõik punktid, aga sidesõnad
korduvad (2), *väga, hea* korduvad (2), kaks käändeviga (2).”

---

## 6. Oral sets s01–s10 in Harno B1 format (audit idea И)

### 6.1 Why they change

Today each set has five 2-minute opinion monologues on a claim („Neljapäevane töönädal teeks inimesed
õnnelikumaks”), built with the claim → explanation → example → conclusion scheme. That is the B2 speaking format and
B2 thinking. The Harno B1 speaking part is different:
- an intro;
- topic questions, answered with a reason;
- an **agreement** with an idea card;
- a **phone call** with question and answer cards.

The old content stays in the version history and is not deleted. The B2 course has its own oral sets.

### 6.2 One set (45 minutes, in the lesson, with the teacher or a partner)

| # | Block (existing builder) | Minutes | Content |
|---|---|---|---|
| 1 | `B.notice` „Eksami suuline osa” | 2 | the 4 steps, the time, „kokkulepe peab olema selge” |
| 2 | phrase bank (`B.notice`, 3 columns) | 3 | **Ettepanek**: Mis sa arvad, kui …? Võiksime … · **Nõus / ei ole nõus**: Jah, see sobib, sest … / Ma ei ole päris kindel, sest … · **Telefon**: Tere, mina olen … Ma helistan, sest … · Kas te saaksite öelda …? · Aitäh, head päeva! |
| 3 | S0 `B.speaking` | 2 | 4 intro questions (name, work or school, why Estonian, free time) |
| 4 | S1a `B.speaking`, examiner sheet | 8 | **8 topic questions**; the teacher picks 4; „Miks?” / „Too näide” as follow-ups; answers 30–60 s |
| 5 | S1b `B.ideaCard` | 8 | the situation + **6 options** (pictures or keywords) + the teacher's hidden card (2 wishes + 1 limit, `teach` note); done when the agreement is said aloud |
| 6 | S2 `B.phoneCards` pair 1 | 5 | the learner **calls**: question card with 4 items / the teacher's answer card |
| 7 | S2 `B.phoneCards` pair 2 | 5 | the learner **answers** as the employee: the learner's answer card / the teacher's question card with 4 items |
| 8 | `B.rubricSpeaking` + levels §4.4 | 5 | the teacher rates, says one strength and one thing to change |
| 9 | `B.selfcheck` (3 lines) + home task | 2 | home: record 2 S1a questions not used in the lesson, 60–90 s each (voice at home) |

About 40 minutes, plus a 5-minute buffer.

**One to one:** the teacher is the S1b partner with the hidden card, and the second party in S2. **In a group:** pairs
work, and the teacher listens to one pair at a time.

### 6.3 Ten sets: topics and situations (Estonian titles; the teacher writes the questions and cards from these)

| Set | Title / Harno topic | Use after | S1b — agreement (6 options · hidden card) | S2 pair 1 — learner calls | S2 pair 2 — learner answers as … |
|---|---|---|---|---|---|
| s01 | Töö (töö) | M9 | Kolleegid valivad suvepeo: grill rannas, laevasõit, keegel, matk rabas, restoran, katuseterrass · *eelarve 25 € inimese kohta; üks kolleeg ei saa kaua kõndida* | firma, kus on vaba töökoht: tööaeg, palk, keelenõue, millal alustada | keelekooli administraator: kursuse ajad, hind, tasemetest, registreerimine |
| s02 | Õppimine ja keel (haridus, keel) | M8 | Sõbraga valite eesti keele õppimise viisi: õhtukursus, veebikursus, keelekohvik, eraõpetaja, keelelaager, kursus töökohal · *sõber töötab vahetustega; raha on vähe* | rahvaülikool: kursuse algus, hind, tase, kas on tasuta | kooli sekretär: koolilõuna, huviringid, õppekäik, puudumisest teatamine |
| s03 | Tervis (tervis) | M7 | Pere valib sportliku nädalavahetuse: ujula, matk, rattasõit, jooga, uisutamine, tennis · *vanaema põlv valutab; noorim laps on 6-aastane* | perearstikeskus: vaba aeg, mida kaasa võtta, analüüsid, töövõimetusleht | apteegi infotelefon: kas ravim on olemas, hind, retsept, lahtiolekuaeg |
| s04 | Kodu ümbrus ja ilm (ümbruskond, ilm) | M12 | Majaelanikud valivad hoovi uuenduse: pingid, mänguväljak, peenrad, rattakuur, valgustus, grillikoht · *raha jätkub kaheks asjaks; eakad naabrid tahavad vaikust* | linnavalitsus: suurjäätmete äravedu (millal, kuhu, hind, registreerimine) | puhkemaja administraator: ilmateade nädalavahetuseks, toad, hinnad, mida teha vihmaga |
| s05 | Teenused ja e-teenused (teenused) | M11 | Aitate eakal sugulasel e-teenuseid õppida: kursus raamatukogus, lapselaps õpetab, videoõpetused, pangakontor, infotelefon, raamat · *ta kuuleb halvasti; elab maal* | mobiilsideoperaator: telefon on katki (garantii, asendustelefon, kui kaua) | raamatukogu töötaja: arvutikursus eakatele (aeg, hind, registreerimine, mida kaasa võtta) |
| s06 | Ostud ja raha (sisseostud) | M6 / M11 | Kingitus kolleegile, kes läheb pensionile (60 €): raamat, taim, kontserdipilet, restoranikink, pildialbum, tööriist · *ta ei joo alkoholi; tal on suur aed* | e-pood: pakk ei tulnud või suurus on vale (tagastamine, raha tagasi, millal) | mööblipoe töötaja: kohaletoomine, kokkupanek, hind, ajad |
| s07 | Reisimine (reisimine, kohad) | M10 | Sõpradega 3-päevane reis Eestis: Saaremaa, Tartu, Lahemaa, Pärnu, Setomaa, Hiiumaa · *autot ei ole; üks sõber ei taha laevaga sõita* | bussifirma: buss jäi ära (järgmine buss, pilet, raha tagasi) | turismiinfo töötaja: ekskursioonid, ajad, hinnad, keel |
| s08 | Pere ja suhted (suhted) | M2 / M13 | Pere planeerib vanaema 70. sünnipäeva: kodus, restoranis, maakodus, laeval, kohvikus, piknik · *vanaema ei taha suurt pidu; külalisi on 20* | lasteaed: koha saamine (järjekord, dokumendid, tähtaeg) | huviringi juhendaja: tunniplaan, vanus, hind, proovitund |
| s09 | Elu Eestis (kohad, teenused) | M17 | Uus naaber tuli Eestisse; valite 3 esimest sammu: keelekursus, ID-kaart, perearst, Töötukassa, kohalik selts, pangakonto · *ta ei räägi veel eesti keelt; tal on kooliealine laps* | Politsei- ja Piirivalveamet: ID-kaardi taotlus (dokumendid, aeg, koht, hind) | korteriühistu esimees: prügi, parkimine, koosolek, remont trepikojas |
| s10 | Vaba aeg ja sport (vaba aeg) | M18 | Kursus valib lõpuõhtu: kino, keelekohvik, bowling, söögikoht, matk, karaoke · *üks inimene ei taha laulda; eelarve 15 €* | spordiklubi: proovitrenn, hind, ajad, mida kaasa võtta | kino kassapidaja: piletid, seansid, sooduspilet, subtiitrid |

- S1a: 8 questions per set on the set's topic. At least 2 ask about the past, 2 ask for a comparison („Mis on parem
  …?”), and 1 asks „Mida sa teeksid, kui …?”. The last one is used only from module 13 (rule V16).
- Each phone card has 4 items. The answer card has one detail the caller did not ask about („Lisaks: …”), so the call
  is not a pure read-aloud.
- Ids stay `a2b1-s01…s10`, titles as in the table.
- Pictures for the idea cards: 6 per set, blue style (`art-style-blue-new`), with a brief per picture in
  `art/visuals/*`. Until the pictures exist, the card shows keywords. That is allowed and does not block the batch.

### 6.4 Code (for the teacher role)

- Today `b1/suuline.js` calls the shared `oralLesson` from `admin/course/suuline.js`, which a2 / b2 also use. **Do not
  change the shared builder.** Add a B1 builder `oralHarnoLesson` inside `b1/suuline.js`, from existing blocks only
  (`B.notice`, `B.speaking`, `B.ideaCard`, `B.phoneCards`, `B.rubricSpeaking`, `B.selfcheck`, `B.writing` for the
  home recording note). Then rewrite the 10 sets as data.
- The lesson is `oral: true` and takes 45 minutes in the time model. The rubric points are 20.

---

## 7. Work order: batches (one PR each, at most 2–3 open at once)

**Conflict rule.** The fix-errors PR `agent/b1-fix-errors` touches nearly every B1 module file (`b1/module01.js`
… `module18.js`), `b1/suuline.js` (s05 teacher line) and `b1/eeksam*.js`. A batch that touches one of those files starts
**only after that PR is merged**. It then branches from fresh `main`, and no fix is made twice.

| # | Batch | Files | Starts | In parallel with | Done when |
|---|---|---|---|---|---|
| 0 | this document | `docs/B1_ASSESSMENT_SPINE.md`, `docs/PROJECT_STATE.md` | now | everything | `kontrollija` OK |
| 1 | **Assessment kit**: level descriptors §4 + sample sets §5.2. W2b is copied from §5.3; W1a, W1b, W2a and S are written new. | new `admin/course/b1/assessmentKit.js` + `assessmentKit.test.js` (each sample's criterion points add up to its total; word counts within §5.1) | **now**: new files, no overlap with fix-errors | fix-errors, batch 7 | test green; native check of the samples requested |
| 2 | **Mocks 080, 089, final 090** (§3.3–3.5) | `b1/module16.js` (080 only), `b1/module18.js` (089, 090 only) | after fix-errors merges | batch 7 | §8 checks; listening audio regenerated for changed scripts |
| 3 | **Mock 1 — 060** rebuilt (§3.2) | `b1/module12.js` (060 only) | after batch 2 merges (same patterns) | batch 4 | §8 |
| 4 | **Controls 005–025** (§2) | `b1/module01.js` … `module05.js` (lesson 5 only) | after fix-errors | batch 3 | §8 |
| 5 | **Controls 030–055** | `b1/module06.js` … `module11.js` (lesson 5 only) | after batch 4 merges | batch 6 | §8 |
| 6 | **Controls 065, 070, 075 + check 085** | `b1/module13.js`, `module14.js`, `module15.js`, `module17.js` (lesson 5 only) | after fix-errors | batch 5 | §8 |
| 7 | **Oral sets s01–s10** (§6) | `b1/suuline.js` (+ `art/visuals/*` briefs if pictures) | after fix-errors (it edits s05) | batch 1, then 2 | §8 + one set tried in a real lesson |

**Order and why.**
- Batch 1 is first: it costs nothing to run in parallel, and every later batch quotes it.
- Batch 2 is next: 089 / 090 decide „register for the exam” and the certificate, and learners near the end of the
  course use them now.
- Batches 3–6 follow. Batch 7 can run beside batch 2: different files, the same teacher role.

**With other planned work.**
- The later v6 rewrite of modules 17–18 (audit step 3) and the comprehension ladder for modules 1–13 (audit idea Г) must
  not rewrite the controls or mocks again. They take lessons 1–4 of a module only.
- If such a rewrite and a spine batch would touch the same module file at the same time, the spine batch goes first.

**Not in these batches** (separate owner decisions or separate roles):
- the native-speaker editor (idea Б);
- the result screen and the score curve (idea К, mockup first);
- showing the levels inside the rubric block (`arendaja`, mockup first);
- the 9th-grade e-exam conversion 35 → 20 / 65 → 40 (`a2b1-ee1`, its own small task);
- item statistics (idea З).

---

## 8. Checks for every batch (kontrollija uses this list)

1. `cd crm-v2 && npx vitest run src/features/worksheet-generator`: 0 failures.
2. `node tools/course-audit/method-v6.mjs --course b1 --module <n>` for each changed module:
   - **G20 and G21 = 0** for the control or mock;
   - the module's total does not rise. Give the before → after numbers in the PR.
3. `node tools/course-audit/final-shape.mjs`: no new problem against the baseline. The baseline may only go down.
4. Sheet lab: render every changed sheet, check that no page is empty or overfull, and put the screenshots in the PR.
5. **Time.**
   - Controls: the part minutes add up to 45, plus 15 feedback = 60.
   - Mocks: sitting 1 ≤ 90, sitting 2 R = 50.
   - Oral sets: ≤ 45.
6. **Content checklist.** The PR answers each line yes or no, with the item ids:
   - all four parts, in the order of §1.1 (085 excepted)?
   - the formats as in the §2 row?
   - review items ≥ 20 % and marked „(kordamine: moodul N)”?
   - §1.5 rules 1–10?
   - mocks: every task passes the unfamiliar-material test (§3.1)?
   - rubric points = part points; level lines on the teacher page?
   - can it be done one to one (the hidden card in S1b, two different S2 sets)?
   - is there anything left to remove?
7. No dictation, no copied exam text, no course character in the mocks.
8. A `docs/PROJECT_STATE.md` entry. Publishing to production happens only after merge and on the owner's words, as a
   new version; old versions are kept.

## 9. Open points (for the owner; the batches do not wait for them)

- **Reading at home in the mocks (§3.1).** This is the default because a 135-minute exam does not fit one 90-minute
  lesson. The alternative is two lesson slots for each mock, which changes the lesson count and the price. Owner can
  choose.
- **Native-speaker editor for the samples.** Without one, the samples ship after the teacher role's own check, marked
  „ootab keeletoimetaja kontrolli” on the teacher page.
