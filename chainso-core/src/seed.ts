import { DEFAULT_LOVE_URL, image, spaceNames, type Demo, type Memory, type Space, type Person } from "./model.ts";

export function createDemo(loveUrl = DEFAULT_LOVE_URL): Demo {
  const people: Person[] = [
    { id: "sonya", name: "Софья Лебедева", birth: "1998-06-22", bio: "Живу в Петербурге. Собираю семейные фото, люблю электрички и дачу у озера.", relation: "Это вы", generation: 2, image: image("return-journal") },
    { id: "misha", name: "Миша Лебедев", birth: "1997-12-27", bio: "Мы познакомились на вокзале. С тех пор поездки всегда общие.", relation: "Партнёр", generation: 2, image: image("couple") },
    { id: "vera", name: "Вера Лебедева", birth: "2023-02-14", bio: "Любит птиц, красные сапоги и истории про озеро.", relation: "Дочь", generation: 3, image: image("first") },
    { id: "olga", name: "Ольга Морозова", birth: "1974-01-19", bio: "Мама Сони. Хранит старый альбом и знает, кто на каждой фотографии.", relation: "Мама", generation: 1, image: image("ending-tree") },
    { id: "nina", name: "Нина Морозова", birth: "1948-04-04", died: "2022-10-19", bio: "Учительница музыки, мама Ольги, бабушка Сони. Каждое лето собирала семью на даче.", relation: "Бабушка", generation: 0, image: image("story-cake") },
    { id: "lev", name: "Лев Морозов", birth: "1946-08-21", bio: "Построил причал у дачи и мастерил полки для семейных альбомов.", relation: "Дедушка", generation: 0 },
    { id: "dima", name: "Дмитрий Морозов", birth: "1973-05-26", bio: "Папа Сони. Возил нас к озеру даже в самую дождливую погоду.", relation: "Папа", generation: 1 },
    { id: "anya", name: "Аня Орлова", birth: "1998-12-27", bio: "Подруга со школы. Мы до сих пор пишем друг другу бумажные открытки.", relation: "Подруга", generation: 2, image: image("reel-friends") },
    { id: "sasha", name: "Саша Ким", birth: "1999-03-16", bio: "Друг из нашей компании. Всегда берёт плёночную камеру.", relation: "Друг", generation: 2, image: image("reel-prints") },
  ];
  const spaces: Space[] = [
    { id: "family", kind: "family", title: "Семья Лебедевых", subtitle: "Наши воскресенья, поездки и истории", image: image("story-family"), access: "space" },
    { id: "love", kind: "love", title: "Соня и Миша", subtitle: "С 17 декабря 2019 года", image: image("couple"), subjectId: "misha", access: "private" },
    { id: "kids", kind: "kids", title: "Детство Веры", subtitle: "Первые открытия Веры", image: image("first"), subjectId: "vera", access: "private" },
    { id: "frnds", kind: "frnds", title: "Соня и Аня", subtitle: "Со школьного двора", image: image("reel-friends"), subjectId: "anya", access: "space" },
    { id: "road", kind: "frnds", title: "Клуб электричек", subtitle: "Истории нашей компании", image: image("life-train"), access: "space" },
    { id: "drevo", kind: "drevo", title: "Семейное древо", subtitle: "Четыре поколения одной семьи", image: image("ending-tree"), access: "private" },
    { id: "pets", kind: "pets", title: "Плут", subtitle: "Наш пёс и вечный спутник", image: image("shore"), access: "private" },
    { id: "thanx", kind: "thanx", title: "Письма близким", subtitle: "Слова, которые хочется сохранить", image: image("story-postcard"), access: "private" },
    { id: "memo", kind: "memo", title: "Память о Нине", subtitle: "Нина Морозова · 1948–2022", image: image("ending-table"), subjectId: "nina", access: "private" },
  ];
  const media: Demo["media"] = [];
  const events: Demo["events"] = [];
  const memories: Memory[] = [];
  function add(mid: string, title: string, date: string, body: string, spaceIds: string[], personIds: string[], photo?: string, extra: Partial<Memory> = {}) {
    const mediaId = photo ? mid + "-image" : undefined;
    if (photo && mediaId) media.push({ id: mediaId, url: image(photo), name: title, kind: "photo" });
    if (extra.kind === "event") events.push({ id: mid + "-event", date, place: extra.place ?? "", annual: ["anniversary", "birthday", "tradition"].includes(mid) });
    memories.push({ id: mid, title, body, date, place: "", spaceIds, personIds, kind: photo ? "photo" : "text",
      authorId: "sonya", access: "space", favorite: false, mediaId, eventId: extra.kind === "event" ? mid + "-event" : undefined, ...extra });
  }
  add("dock", "Лето у озера", "2024-07-14", "Вера впервые дошла до конца причала. Миша держал её за руку, мама махала с веранды. Вечером мы долго сидели на этих досках, слушали воду и никуда не спешили.", ["family","love","kids"], ["sonya","misha","vera","olga"], "story-dock", { place: "Вуокса", favorite: true, kind: "event" });
  add("cake", "Бабушкин торт", "2014-06-22", "Бабушка Нина испекла земляничный торт. На веранде пахло сосной, и свечи всё никак не удавалось задуть.", ["family","drevo","memo"], ["sonya","nina","olga"], "story-cake", { place: "Дача у Вуоксы", favorite: true });
  add("snow", "По снежному городу", "2021-12-14", "После школы встретились на старой улице. Аня принесла снимки из детства, а мы так и не дошли до музея.", ["frnds"], ["sonya","anya"], "reel-friends", { place: "Петербург" });
  add("first", "Первое фото Веры", "2023-02-14", "Вся её ладошка помещалась в моей руке.", ["kids","family"], ["vera","sonya","misha"], "first");
  add("step", "Первые шаги", "2024-03-08", "Три шага из кухни в коридор. Красные сапоги ещё велики.", ["kids","family"], ["vera","sonya"], "life-boots", { kind: "event" });
  add("word", "Первое слово", "2023-12-09", "Вера увидела утку и очень уверенно сказала «кря».", ["kids"], ["vera"], undefined, { kind: "event" });
  add("tooth", "Первый зуб", "2023-08-17", "Заметили на даче за завтраком. Вера улыбалась, пока мы искали фотоаппарат.", ["kids"], ["vera"], undefined, { kind: "event" });
  add("growth", "Вере три года", "2026-02-14", "На кухонном косяке появляется новая отметка карандашом.", ["kids","family"], ["vera"], "ending-bike", { kind: "event" });
  add("anniversary", "Годовщина Сони и Миши", "2026-12-17", "Пойдём туда, где в первый раз встретились после поезда.", ["love"], ["sonya","misha"], "couple", { kind: "event", place: "Петербург" });
  add("birthday", "День рождения Ани", "2026-12-27", "Забрать фотографии для открытки.", ["frnds"], ["anya"], undefined, { kind: "event" });
  add("tradition", "Семейный завтрак", "2027-01-10", "Раз в январе готовим сырники по записке бабушки Нины.", ["family"], ["sonya","olga","vera","nina"], "life-kitchen", { kind: "event" });
  add("rail", "Последняя электричка", "2022-08-29", "Ехали втроём, купались до темноты и едва успели на поезд.", ["road"], ["sonya","anya","sasha"], "life-train", { place: "Приозерск" });
  add("meet", "Первая парта", "2005-09-01", "Аня подвинула пенал и предложила сесть ближе к окну.", ["frnds"], ["sonya","anya"], "moment-school", { kind: "event" });
  add("road-photos", "Снимки из рюкзака", "2023-09-24", "Саша проявил эту плёнку уже осенью. На одном кадре — мы все.", ["road"], ["sonya","anya","sasha"], "reel-prints");
  add("album", "Старый семейный альбом", "2018-03-11", "Мама и бабушка подписали незнакомые лица на оборотах снимков.", ["family","drevo","memo"], ["nina","olga","sonya","lev"], "ending-table");
  add("nina", "Нинины воскресенья", "2016-09-18", "Бабушка целиком учила нас слушать любой рассказ. По воскресеньям у неё всегда был лишний стул.", ["memo","family","drevo"], ["nina","olga","sonya"], "letters");
  add("pet", "Плут нашёл нас", "2021-04-18", "Подбежал на берегу с сосновой шишкой. Домой поехали уже втроём.", ["pets","family"], ["sonya","misha"], "shore", { kind: "event", place: "Вуокса" });
  add("pet-funny", "Первый снег Плута", "2021-11-30", "Плут полчаса ловил снежинки и принёс домой полный снега нос.", ["pets"], ["sonya","misha"]);
  add("thanx", "Мама, спасибо за это лето", "2026-12-01", "Спасибо, что научила замечать тихие дни. Вера уже знает дорогу к нашему причалу.", ["thanx","family"], ["sonya","olga"], "story-postcard", { kind: "letter", access: "private", opensOn: "2027-01-19" });
  add("self", "Письмо себе после переезда", "2019-08-31", "Оставь время для озера и приезжай домой чаще.", [], ["sonya"], "return-journal", { kind: "letter", access: "private", favorite: true });
  add("birka", "Бирка из роддома", "2023-02-14", "Мы положили бирку в первый конверт Веры.", ["kids"], ["vera","sonya","misha"], "first", { access: "private" });
  add("winter", "Вечер на вокзале", "2019-12-17", "Первый поезд уже ушёл. Мы поделили горячий чай и дождались следующего.", ["love"], ["sonya","misha"], "couple", { place: "Петербург" });
  for (const [key, milestone, growth] of [["step", "Первые шаги", 77], ["word", "Первое слово", 72], ["tooth", "Первый зуб", 66], ["growth", "День рождения", 96]] as const) {
    const event = events.find(e => e.id === key + "-event");
    if (event) Object.assign(event, { milestone, growth });
  }
  const participant: Record<string, string[]> = { family: ["misha","olga"], love: ["misha"], kids: ["misha"], frnds: ["anya"], road: ["anya","sasha"], memo: ["olga"] };
  const relationships = [
    ["nina","olga","Родитель"],["lev","olga","Родитель"],["nina","lev","Партнёр"],
    ["olga","sonya","Родитель"],["dima","sonya","Родитель"],["olga","dima","Партнёр"],
    ["sonya","misha","Партнёр"],["sonya","vera","Родитель"],["misha","vera","Родитель"],
    ["sonya","anya","Друг"],["sonya","sasha","Друг"],
  ].map(([from,to,kind], index) => ({ id: "rel-" + index, from, to, kind }));
  return {
    version: 1, account: { id: "demo-account", personId: "sonya" }, people, spaces, memories, events, media,
    memberships: spaces.flatMap(s => [{ spaceId: s.id, personId: "sonya", role: "owner" as const, confirmed: true },
      ...(participant[s.id] ?? []).map(personId => ({ spaceId: s.id, personId, role: "editor" as const, confirmed: true }))]),
    relationships, families: [{ id: "lebedevs", spaceId: "family" }],
    pets: [{ id: "plut", name: "Плут", spaceId: "pets", birth: "2021-04-18", bio: "Пёс, которого мы встретили на берегу. Теперь он первым занимает место у окна в каждой поездке.", memorial: false }],
    invitations: [],
    capsules: [
      { id: "vera-18", title: "Вере, в восемнадцать", body: "Ты научила нас радоваться маленькому. Вот озеро, у которого ты сделала первый семейный снимок.", opensOn: "2041-02-14", recipientId: "vera", spaceId: "kids", mediaId: "dock-image", opened: false },
      { id: "for-anya", title: "Нам через десять лет", body: "Если ты это читаешь, пора снова ехать последней электричкой.", opensOn: "2032-08-29", recipientId: "anya", spaceId: "frnds", opened: false },
      { id: "for-self", title: "На память о первом доме", body: "Лампа с кухни теперь переедет с тобой. И чайник тоже.", opensOn: "2024-08-31", recipientId: "sonya", opened: true },
    ],
    artifacts: [
      { id: "token", title: "Парные брелоки", code: "CORE-2048", kind: "NFC-брелок", image: image("love"), active: false },
      { id: "card", title: "Открытка с Вуоксы", code: "CORE-1190", kind: "NFC-открытка", image: image("tap-postcard"), active: true, spaceId: "thanx", memoryId: "thanx" },
      { id: "birth-tag", title: "Бирка из роддома", code: "CORE-3010", kind: "Бирка", active: true, box: true, spaceId: "kids", memoryId: "birka" },
      { id: "drawing", title: "Первые рисунки", code: "CORE-3011", kind: "Рисунок", active: true, box: true, spaceId: "kids", memoryId: "step" },
      { id: "photo", title: "Первая фотография", code: "CORE-3012", kind: "Фото", active: true, box: true, spaceId: "kids", memoryId: "first" },
      { id: "book", title: "Семейный альбом", code: "CORE-3013", kind: "Альбом", image: image("ending-book"), active: true, spaceId: "family", memoryId: "album" },
    ],
    loveUrl, loveUrlCustom: false,
  };
}

export const themes: Record<Space["kind"], { name: string; description: string; cover: string; color: string }> = {
  love: { name: spaceNames.love, description: "История двоих", cover: "couple", color: "#e9a29a" },
  frnds: { name: spaceNames.frnds, description: "Истории дружбы", cover: "reel-friends", color: "#a9c5e0" },
  kids: { name: spaceNames.kids, description: "Детство в деталях", cover: "kids", color: "#ebbd90" },
  family: { name: spaceNames.family, description: "Семейный альбом", cover: "story-family", color: "#bdcb9e" },
  drevo: { name: spaceNames.drevo, description: "История поколений", cover: "ending-tree", color: "#c5d3b1" },
  pets: { name: spaceNames.pets, description: "Домашние истории", cover: "shore", color: "#e5bf86" },
  thanx: { name: spaceNames.thanx, description: "Личная переписка", cover: "story-postcard", color: "#e2b590" },
  memo: { name: spaceNames.memo, description: "Память о близких", cover: "ending-table", color: "#a8bdc7" },
};
