// Estonian → English for picture search (owner 2026-12-04: „картинки всегда должны подходить”). The open picture
// sources search English tags; a machine translator turns single school words into the wrong sense too often
// („tuba” → „tube”, „kool” → „cool”). This short list covers the picturable words of the A2–B1 courses (things,
// places, people, actions, weather, food, hobbies). A word not here goes to the translator (searchQuery.js).
// Keys: lower-case base forms; a phrase key wins over its words.
export const IMAGE_WORDS = Object.freeze({
  // people and family
  inimene: 'person', mees: 'man', naine: 'woman', poiss: 'boy', tüdruk: 'girl', laps: 'child', lapsed: 'children',
  beebi: 'baby', ema: 'mother', isa: 'father', vanaema: 'grandmother', vanaisa: 'grandfather', vend: 'brother',
  õde: 'sister', perekond: 'family', pere: 'family', sõber: 'friend', sõbrad: 'friends', naaber: 'neighbour',
  õpilane: 'student', õpetaja: 'teacher', noored: 'teenagers', teismeline: 'teenager', klassikaaslane: 'classmate',
  // jobs
  arst: 'doctor', kokk: 'chef', müüja: 'shop assistant', politseinik: 'police officer',
  tuletõrjuja: 'firefighter', juuksur: 'hairdresser', autojuht: 'driver', bussijuht: 'bus driver', ehitaja: 'builder',
  kunstnik: 'artist', muusik: 'musician', laulja: 'singer', sportlane: 'athlete', kirjanik: 'writer', näitleja: 'actor',
  teadlane: 'scientist', fotograaf: 'photographer', programmeerija: 'programmer', ettekandja: 'waiter',
  kontor: 'office', töökoht: 'workplace', töö: 'work', koosolek: 'meeting',
  // body and looks
  pea: 'head', käsi: 'hand', jalg: 'leg', silmad: 'eyes', silm: 'eye', juuksed: 'hair', nina: 'nose', suu: 'mouth',
  kõrv: 'ear', hambad: 'teeth', habe: 'beard', prillid: 'glasses', 'pikad juuksed': 'long hair',
  'lühikesed juuksed': 'short hair', 'lokkis juuksed': 'curly hair', 'blondid juuksed': 'blonde hair',
  naeratus: 'smile', tugev: 'strong man', pikk: 'tall person', väsinud: 'tired person', rõõmus: 'happy person',
  kurb: 'sad person', vihane: 'angry person', haige: 'sick person',
  // home
  kodu: 'home', maja: 'house', korter: 'apartment', tuba: 'room', köök: 'kitchen', elutuba: 'living room',
  magamistuba: 'bedroom', vannituba: 'bathroom', tualett: 'toilet', esik: 'hallway', rõdu: 'balcony', aed: 'garden',
  garaaž: 'garage', pööning: 'attic', kelder: 'basement', aken: 'window', uks: 'door', laud: 'table', tool: 'chair',
  diivan: 'sofa', voodi: 'bed', kapp: 'cupboard', riiul: 'shelf', lamp: 'lamp', vaip: 'carpet', peegel: 'mirror',
  külmkapp: 'fridge', pliit: 'stove', ahi: 'oven', pesumasin: 'washing machine', televiisor: 'television',
  arvuti: 'computer', telefon: 'phone', nutitelefon: 'smartphone', võti: 'key', kardinad: 'curtains', dušš: 'shower',
  vann: 'bathtub', kraanikauss: 'sink', taim: 'house plant', lill: 'flower', lilled: 'flowers',
  // town and places
  linn: 'city', küla: 'village', tänav: 'street', pood: 'shop', kauplus: 'store', turg: 'market', pank: 'bank',
  postkontor: 'post office', apteek: 'pharmacy', haigla: 'hospital', kool: 'school', ülikool: 'university',
  lasteaed: 'kindergarten', raamatukogu: 'library', muuseum: 'museum', teater: 'theatre', kino: 'cinema',
  kohvik: 'cafe', restoran: 'restaurant', baar: 'bar', hotell: 'hotel', park: 'park', väljak: 'town square',
  kirik: 'church', jaam: 'station', bussipeatus: 'bus stop', lennujaam: 'airport', sadam: 'harbour', sild: 'bridge',
  staadion: 'stadium', ujula: 'swimming pool', spordisaal: 'gym', jõusaal: 'gym', kaubanduskeskus: 'shopping mall',
  supermarket: 'supermarket', parkla: 'parking lot', ristmik: 'crossroads', vanalinn: 'old town',
  // nature and weather
  loodus: 'nature', mets: 'forest', meri: 'sea', rand: 'beach', järv: 'lake', jõgi: 'river', mägi: 'mountain',
  mäed: 'mountains', saar: 'island', põld: 'field', puu: 'tree', puud: 'trees', päike: 'sun', vihm: 'rain',
  lumi: 'snow', tuul: 'wind', pilv: 'cloud', pilved: 'clouds', torm: 'storm', udu: 'fog', jää: 'ice',
  vikerkaar: 'rainbow', taevas: 'sky', täht: 'star', kuu: 'moon', ilm: 'weather', kevad: 'spring', suvi: 'summer',
  sügis: 'autumn', talv: 'winter', hommik: 'morning', õhtu: 'evening', öö: 'night', päikeseloojang: 'sunset',
  // animals
  loom: 'animal', koer: 'dog', kass: 'cat', hobune: 'horse', lehm: 'cow', siga: 'pig', lammas: 'sheep',
  kana: 'chicken', lind: 'bird', kala: 'fish', karu: 'bear', hunt: 'wolf', rebane: 'fox', jänes: 'rabbit',
  põder: 'moose', orav: 'squirrel', hiir: 'mouse', konn: 'frog', liblikas: 'butterfly', mesilane: 'bee',
  // food and drink
  toit: 'food', hommikusöök: 'breakfast', lõuna: 'lunch', lõunasöök: 'lunch', õhtusöök: 'dinner', leib: 'bread',
  sai: 'white bread', või: 'butter', juust: 'cheese', vorst: 'sausage', liha: 'meat', kartul: 'potato',
  kartulid: 'potatoes', riis: 'rice', makaronid: 'pasta', supp: 'soup', salat: 'salad', muna: 'egg', munad: 'eggs',
  piim: 'milk', vesi: 'water', mahl: 'juice', kohv: 'coffee', tee: 'tea', õun: 'apple', banaan: 'banana',
  apelsin: 'orange', maasikas: 'strawberry', tomat: 'tomato', kurk: 'cucumber', porgand: 'carrot', sibul: 'onion',
  kook: 'cake', tort: 'birthday cake', šokolaad: 'chocolate', jäätis: 'ice cream', pitsa: 'pizza', kommid: 'sweets',
  suhkur: 'sugar', sool: 'salt', pannkoogid: 'pancakes', puder: 'porridge', jogurt: 'yogurt',
  // clothes
  riided: 'clothes', särk: 'shirt', pluus: 'blouse', kleit: 'dress', seelik: 'skirt', püksid: 'trousers',
  teksad: 'jeans', jope: 'jacket', mantel: 'coat', kampsun: 'sweater', müts: 'hat', sall: 'scarf', kindad: 'gloves',
  kingad: 'shoes', saapad: 'boots', tossud: 'sneakers', sokid: 'socks', kott: 'bag', seljakott: 'backpack',
  vihmavari: 'umbrella', kell: 'clock', käekell: 'wristwatch', ülikond: 'suit', lips: 'tie',
  // school and things
  raamat: 'book', vihik: 'notebook', pliiats: 'pencil', pastakas: 'pen', kustukumm: 'eraser', joonlaud: 'ruler',
  tahvel: 'blackboard', klass: 'classroom', tund: 'lesson', eksam: 'exam', test: 'test', kodutöö: 'homework',
  kiri: 'letter', ümbrik: 'envelope', ankeet: 'form', dokument: 'document', pass: 'passport', pilet: 'ticket',
  raha: 'money', rahakott: 'wallet', kaart: 'map', ajaleht: 'newspaper', ajakiri: 'magazine', foto: 'photo',
  kingitus: 'gift', mänguasi: 'toy', pall: 'ball', kitarr: 'guitar', klaver: 'piano', viiul: 'violin',
  trumm: 'drum', kaamera: 'camera', kõrvaklapid: 'headphones', tahvelarvuti: 'tablet computer',
  // transport and travel
  auto: 'car', buss: 'bus', tramm: 'tram', troll: 'trolleybus', rong: 'train', lennuk: 'airplane', laev: 'ship',
  paat: 'boat', jalgratas: 'bicycle', ratas: 'bicycle', takso: 'taxi', mootorratas: 'motorcycle', tõukeratas: 'scooter',
  reis: 'travel', reisimine: 'travelling', puhkus: 'holiday', kohver: 'suitcase', telk: 'tent', matk: 'hiking',
  // free time and sport
  hobi: 'hobby', harrastus: 'hobby', sport: 'sport', jalgpall: 'football', korvpall: 'basketball',
  võrkpall: 'volleyball', tennis: 'tennis', ujumine: 'swimming', suusatamine: 'skiing', uisutamine: 'ice skating',
  jooksmine: 'running', jooga: 'yoga', tantsimine: 'dancing', muusika: 'music', kontsert: 'concert', film: 'movie',
  mäng: 'game', arvutimäng: 'video game', sünnipäev: 'birthday party', pidu: 'party', jõulud: 'christmas',
  jaanipäev: 'midsummer bonfire', piknik: 'picnic',
  // actions (infinitive)
  lugema: 'reading', kirjutama: 'writing', joonistama: 'drawing', maalima: 'painting', laulma: 'singing',
  tantsima: 'dancing', mängima: 'playing', ujuma: 'swimming', jooksma: 'running', kõndima: 'walking',
  sportima: 'doing sport', kokkama: 'cooking', küpsetama: 'baking', sööma: 'eating', jooma: 'drinking',
  magama: 'sleeping', ärkama: 'waking up', pesema: 'washing', koristama: 'cleaning', ostma: 'shopping',
  ostlema: 'shopping', töötama: 'working', õppima: 'studying', õpetama: 'teaching', rääkima: 'talking',
  kuulama: 'listening', vaatama: 'watching', helistama: 'phone call', reisima: 'travelling', sõitma: 'driving',
  'rattaga sõitma': 'riding a bicycle', 'mängima pilli': 'playing an instrument', 'kuulama muusikat': 'listening to music',
  'vaatama filme': 'watching a movie', 'tegema fotosid': 'taking photos', 'kohtuma sõpradega': 'friends meeting',
  'aiandusega tegelema': 'gardening', aiandus: 'gardening', kalastama: 'fishing', kalapüük: 'fishing',
  matkama: 'hiking', puhkama: 'relaxing', ootama: 'waiting', aitama: 'helping', naerma: 'laughing', nutma: 'crying',
  arutama: 'discussion', kohtuma: 'meeting', tervitama: 'greeting', kallistama: 'hugging',
  // media and society
  uudised: 'news', meedia: 'media', internet: 'internet', veebileht: 'website', sotsiaalmeedia: 'social media',
  reklaam: 'advertisement', valimised: 'election', keskkond: 'environment', prügi: 'garbage', taaskasutus: 'recycling',
  tervis: 'health', ravim: 'medicine', apteeker: 'pharmacist', hambaarst: 'dentist',
});

// the English words for a short Estonian phrase from the list, or '' when a word is missing
export function lookupImageWords(text, words = IMAGE_WORDS) {
  const clean = String(text || '').toLocaleLowerCase('et').replace(/[„“”"«»().,!?;:]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  if (words[clean]) return words[clean];
  const parts = clean.split(' ');
  if (parts.length > 4) return '';
  const english = parts.map((part) => words[part]);
  return english.every(Boolean) ? english.join(' ') : '';
}
