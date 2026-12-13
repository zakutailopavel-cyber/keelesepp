// Visual briefs of English B2 module 03 „Living with nature” (en/b2/module03.js); images, when made, go to
// crm-v2/public/textbook-art/<level>/<lessonId>/<id>.webp per docs/TEXTBOOK_ART_BIBLE.md (black line, white, one blue
// accent; owner 2026-11-28). No image files yet: artLevel() in ../textbookArt.js has no folder for en-b2-* lessons, so
// these briefs are not placed on the sheets until the art pipeline gets an English level (an `arendaja` change).
// English course: no recurring cast (docs/EN_V6_PLAN.md §3), so `cast` is empty and the prompts are English.
export default [
  {
    id: "en-b2-011-kasuta-1",
    phase: "transfer",
    format: "scene",
    cast: [],
    scene: "A kitchen table seen from above, split down the middle. On the left, a teenager's side: a second-hand denim jacket with a price tag, a bus card, a bicycle helmet, a bowl of lentils. On the right, a parent's side: four labelled recycling bins, a thermostat turned down, a utility bill. Between them, two simple pie charts drawn on paper, slightly different in shape.",
    accent: "the two pie charts on the table, in the one blue accent",
    text: ["Chart 1", "Chart 2"],
    learningJob: "see at a glance that two generations go green in different ways and find the two biggest differences to report on",
    alt: "A kitchen table: a teenager's green habits on one side, a parent's on the other, two pie charts between them.",
    caption: "Picture 1. Same goal, different habits: what does each generation do most?",
    prompts: ["Which objects belong to the teenager and which to the parent?", "Which two differences between the sides would you put in your report first?", "If your family drew this table, what would be on your side?"],
  },
  {
    id: "en-b2-014-avasta-1",
    phase: "discover",
    format: "scene",
    cast: [],
    scene: "A school corridor in the evening: through open doors, lights still burn in empty classrooms; outside the window, bikes stand in the rain at an uncovered rack; in the canteen at the end of the corridor, a large bin is full of bread. Three pupils with clipboards and a kitchen scale count and note the problems.",
    accent: "the pupils' clipboards with the audit numbers, in the one blue accent",
    text: ["40 kg", "14 / 30"],
    learningJob: "connect the audit's numbers to what pupils can see in their own school and choose which problem to fix first",
    alt: "Three pupils audit their school in the evening: lights on in empty rooms, wet bikes outside, a full food bin.",
    caption: "Picture 1. A green audit: count first, then decide.",
    prompts: ["Which three problems from the audit can you see in the picture?", "Which one would you fix first with a small budget, and why?", "What do you wish were different in your own school building?"],
  },
];
