// Sub-goals per English B2 lesson (docs/COURSE_FINAL_SHAPE_EN_B2.md §6; the same contract as the Estonian courses,
// docs/LESSON_QUALITY_CONTRACT.md A2–A4): four sub-goals per lesson (three for grammar lessons and module checks), shared
// by the three sheets, and the lesson's success criterion for the teacher. Written in English, as the sheets are. Filled
// module by module with the lessons (en-b2-001…050). An entry:
//   'en-b2-001': { goals: { g_vocab: 'The learner …', g_read: '…', g_notice: '…', g_use: '…' }, tags: { blockId: 'g_vocab' },
//     success: 'The learner writes a 120-word letter that …' },
export const EN_B2_LESSON_GOALS = {
  // module 1 „Who we are” (en/b2/module01.js)
  // methodology v6 (docs/EN_V6_PLAN.md): one input a lesson, so the words of the lesson sit in g_read (001) and the
  // sub-goals are carried by the tasks the v6 lesson keeps (`tags` re-point a kept block to the sub-goal it now serves)
  'en-b2-001': {
    goals: {
      g_read: 'The learner understands an article about generation labels, explains why a label can mislead (age, period, size) and uses its words (stereotype, life expectancy, to take for granted) and related forms (expect → expectancy).',
      g_notice: 'The learner chooses between the present perfect simple (result, number, state) and continuous (activity, how long) and keeps state verbs simple.',
      g_use: 'The learner speaks for two minutes on a statement without help (cold task), presents a three-minute podcast segment comparing two generations and writes the episode web page.',
    },
    tags: { en_b2_001_d_vocab: 'g_read', en_b2_001_p_forms: 'g_read', en_b2_001_t_exit: 'g_notice' },
    success: 'The learner speaks for three minutes comparing their generation with their parents\', gives reasons and uses the present perfect simple and continuous correctly at least four times.',
  },
  'en-b2-002': {
    goals: {
      g_read: 'The learner understands a memoir of 20 June 1992, follows the order of events and uses the past tenses of a text in an exam-style language task.',
      g_notice: 'The learner tells apart the past simple (events), past continuous (background) and past perfect simple and continuous (earlier events and long actions) and uses time words (by the time, while, as soon as).',
      g_use: 'The learner revises the episode page, tells a story about a day that changed things and writes it as a 140–160-word story with all four past tenses.',
    },
    tags: { en_b2_002_p_text: 'g_read', en_b2_002_t_exit: 'g_notice' },
    success: 'The learner tells and then writes a 140–160-word story with a clear turning moment in which the past perfect shows what had happened earlier.',
  },
  'en-b2-003': {
    goals: {
      g_read: 'The learner understands a podcast about turning points (heard twice) and uses its key facts (how long, what had happened before) in an oral-history interview.',
      g_notice: 'The learner chooses between the past perfect simple and continuous (how long before a past moment, a visible result) in situations and in key-word transformations.',
      g_use: 'The learner revises the story, writes a 120-word semi-formal letter (state exam writing task EW1) to a museum project in class and records the family story at home.',
    },
    success: 'The learner writes a semi-formal letter of about 120 words that covers all four points, has the right opening and closing and uses the past perfect continuous at least once.',
  },
  'en-b2-004': {
    goals: {
      g_read: 'The learner understands a chart and a 490-word article with Eurostat data on leaving home (state exam reading task ER2) and uses one of its facts to explain a choice.',
      g_notice: 'The learner forms question tags after all the module\'s tenses (didn\'t you, hasn\'t she, aren\'t I, shall we, have they) and checks facts with them in a role play.',
      g_use: 'The learner revises the letter, compares two photos for at least 1 minute 45 seconds (state exam speaking task ES1) and writes an opinion piece at home.',
    },
    tags: { en_b2_004_t_exit: 'g_read', en_b2_004_p_street: 'g_notice' },
    success: 'The learner compares two photos for at least 1 minute 45 seconds, gives reasons for a choice and checks facts with correct question tags.',
  },
  'en-b2-005': {
    goals: {
      g_read: 'The learner does one listening part (EL3, heard twice) and one reading part (ER3) of the state exam in the given time.',
      g_notice: 'The learner shows control of the module\'s tenses and question tags in the parts\' language items.',
      g_use: 'The learner writes a 120-word letter (EW1), speaks on a topic card (ES2) and repeats the two cold tasks of lesson 001 on a new topic, so the teacher can compare.',
    },
    success: 'The teacher places the learner on the B1/B2 line in every part of the exam (no part scores 0 points) and names the two weakest skills for the next modules.',
  },
  // module 2 „Learning and work” (en/b2/module02.js), written new under methodology v6
  'en-b2-006': {
    goals: {
      g_read: 'The learner understands a topic page about school systems and roads into work and a podcast heard once (state exam listening task 1), and uses their words (apprenticeship, vocational school, qualification).',
      g_notice: 'The learner chooses between the future continuous (in progress at a future time), the future perfect (finished by a time) and be about to in situations.',
      g_use: 'The learner speaks for two minutes on a statement without help (cold task) and answers at least six questions in an interview for a summer programme.',
    },
    tags: { en_b2_006_d_vocab: 'g_read', en_b2_006_t_exit: 'g_notice' },
    success: 'The learner answers six interview questions with reasons and uses will be + -ing and will have + past participle correctly at least three times.',
  },
  'en-b2-007': {
    goals: {
      g_read: 'The learner understands a radio interview about applications (heard twice) and fills a one-word open cloze in the exam\'s form (ER4).',
      g_notice: 'The learner tells apart stop, remember and try + -ing and + to by meaning and uses look forward to + -ing.',
      g_use: 'The learner plans and writes in class an application of about 120 words (state exam writing task EW1) that covers every point.',
    },
    tags: { en_b2_007_d_vocab: 'g_read', en_b2_007_t_exit: 'g_use' },
    success: 'The learner writes an application of about 120 words with all four points, a polite opening and closing and two polite questions.',
  },
  'en-b2-008': {
    goals: {
      g_read: 'The learner understands a 470-word article on automation and lifelong learning, infers the writer\'s attitude and forms job words (ER6).',
      g_notice: 'The learner uses the complex object: want / expect / ask / allow someone to do and let / make someone do, never „want that”.',
      g_use: 'The learner revises the application and speaks for at least 1 minute 45 seconds on a topic card about work in the future (state exam speaking task ES2).',
    },
    tags: { en_b2_008_d_vocab: 'g_read', en_b2_008_t_exit: 'g_notice' },
    success: 'The learner talks for at least 1 minute 45 seconds, answers every question on the card with reasons and uses the complex object correctly at least three times.',
  },
  'en-b2-009': {
    goals: {
      g_read: 'The learner understands an interview on work experience week (state exam listening task 3, heard twice) and a formal school notice.',
      g_notice: 'The learner rewrites formal phrases simply and uses the module\'s forms (will be doing, remember to, they want you to) in one role.',
      g_use: 'The learner explains the notice to a younger pupil for two minutes (mediation) and answers the listener\'s questions.',
    },
    tags: { en_b2_009_d_vocab: 'g_read', en_b2_009_t_exit: 'g_use' },
    success: 'The younger pupil can say what, when, what to bring and what is expected after the explanation, and the learner used simple words instead of the notice\'s formal ones.',
  },
  'en-b2-010': {
    goals: {
      g_read: 'The learner does one listening part (EL1, heard once) and one reading part (ER4) of the state exam in the given time.',
      g_notice: 'The learner shows control of the module\'s forms and of module 1\'s past perfect in the parts\' language items.',
      g_use: 'The learner writes a 120-word letter (EW1), speaks on a topic card (ES2) and repeats the cold tasks of lesson 006 on a new topic, so the teacher can compare.',
    },
    success: 'The learner reaches at least 80 % in every part (the exam\'s B2 line is 75 %) and no part scores 0 points; the teacher compares the cold-task parallel with lesson 006.',
  },
  // module 3 „Living with nature” (en/b2/module03.js), written new under methodology v6
  'en-b2-011': {
    goals: {
      g_read: 'The learner understands a topic page about nature, climate and energy and a short talk on a bog heard twice (state exam listening task 5), and uses their words (wetland, carbon footprint, renewable energy).',
      g_notice: 'The learner chooses between the zero, first, second and third conditional in situations and puts no will or would after if.',
      g_use: 'The learner speaks for two minutes on a statement without help (cold task) and drafts in class a report of about 200 words on two pie charts (state exam writing task 2, report).',
    },
    tags: { en_b2_011_d_vocab: 'g_read', en_b2_011_t_exit: 'g_use' },
    success: 'The learner\'s report has the header Subject / From / To / Date, compares the two age groups with numbers and explains the two biggest differences.',
  },
  'en-b2-012': {
    goals: {
      g_read: 'The learner understands a 480-word article on the forest debate, infers the writer\'s attitude and matches words in bold with their meanings (ER5b).',
      g_notice: 'The learner uses mixed conditionals: a past condition with a present result and a present condition with a past result.',
      g_use: 'The learner revises the report, gives an opening statement of at least 1 minute 45 seconds and takes part in a debate on clear-cutting.',
    },
    tags: { en_b2_012_d_vocab: 'g_read', en_b2_012_t_exit: 'g_use' },
    success: 'The learner gives a view with two reasons, answers an argument of the other side and uses a mixed conditional correctly at least twice.',
  },
  'en-b2-013': {
    goals: {
      g_read: 'The learner understands a radio interview on a year of buying nothing new (heard twice) and completes a multiple-choice cloze in the exam\'s form (ER1).',
      g_notice: 'The learner sets conditions with unless, provided and as long as and uses the present after them.',
      g_use: 'The learner agrees with a partner on the three best ways for a family to cut its waste and drafts a post for the school eco-blog.',
    },
    tags: { en_b2_013_d_vocab: 'g_read', en_b2_013_t_exit: 'g_notice' },
    success: 'The pair agrees on three ideas with reasons, and the learner gives each idea a condition with unless, provided or as long as in the present.',
  },
  'en-b2-014': {
    goals: {
      g_read: 'The learner understands a school green audit, finds its numbers and infers what the writers mean.',
      g_notice: 'The learner uses wish and if only about the present and the past, wish + would and would rather.',
      g_use: 'The learner compares two photos (state exam speaking task 1) and presents a school eco-plan with the group to the class council.',
    },
    tags: { en_b2_014_d_vocab: 'g_read', en_b2_014_t_exit: 'g_notice' },
    success: 'The group\'s plan has four actions with a cost and a target, and the learner answers a council question and uses wish, if only or would rather correctly at least twice.',
  },
  'en-b2-015': {
    goals: {
      g_read: 'The learner does one listening part (EL5, heard twice) and one reading part (ER5b) of the state exam in the given time.',
      g_notice: 'The learner shows control of the module\'s words and of words from module 2 in context.',
      g_use: 'The learner writes a short report on data (EW2), compares two photos (ES1) and repeats the cold tasks of lesson 011 on a new topic, so the teacher can compare.',
    },
    success: 'The learner reaches at least 80 % in every part (the exam\'s B2 line is 75 %) and no part scores 0 points; the teacher compares the cold-task parallel with lesson 011.',
  },
};
