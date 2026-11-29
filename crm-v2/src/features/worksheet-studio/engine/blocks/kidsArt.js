// Word pictures of the children's sheets (public/kids-art). Owner 2026-11-28/29: the code-drawn SVG pictures are
// redrawn as line-art WebP (black line, white, one blue accent, pale blue blob; docs/TEXTBOOK_ART_BIBLE.md) and placed
// on the sheets batch by batch. A picture listed here has its new WebP; the others keep the old SVG until their WebP
// is approved (bread, house). The colouring pictures (COLORING_PICTURES, „Värvi numbrite järgi”) stay vector and do
// not use these files. The old SVG files stay in public/kids-art: published sheets in Firestore may still point at them.
export const KIDS_WEBP = new Set([
  'apple', 'baby', 'backpack', 'ball', 'balloons', 'banana', 'bear', 'bed', 'bird', 'blocks', 'book', 'boots', 'boy',
  'butterfly', 'cake', 'car', 'carrot', 'cat', 'chair', 'cheese', 'child', 'christmastree', 'clock', 'cookie', 'dog',
  'doll', 'dress', 'egg', 'father', 'film', 'fish', 'flower', 'gift', 'girl', 'glasses', 'grandfather', 'grandmother',
  'hat', 'heart', 'hen', 'jacket', 'kriksu-happy', 'kriksu-oops', 'kriksu-think', 'kriksu-wave', 'milk', 'mittens',
  'money', 'mother', 'mouse', 'newspaper', 'notebook', 'pear', 'pencil', 'pig', 'rabbit', 'rain', 'school',
  'scissors', 'shirt', 'snowflake', 'snowman', 'sock', 'star', 'strawberry', 'sun', 'table', 'teddy', 'toothbrush',
  'train', 'tree', 'trousers', 'umbrella',
]);

// pictures that have a drawn file but no colouring picture (owner 2026-11-28: the toy „kaisukaru” is not the forest „karu”)
export const KIDS_ART_ONLY = new Set(['teddy']);

export const kidsArtSrc = (id) => `/kids-art/${id}.${KIDS_WEBP.has(id) ? 'webp' : 'svg'}`;
