import { getDefaultSettings, type RelationshipSettings, type RelationshipWidget } from "@/lib/relationship";

export const demoAsset = (path: string) => (process.env.NEXT_PUBLIC_CHAINSO_BASE_PATH ?? "") + path;
export const loveDemoImage = (name: string) => demoAsset(`/demo-love/${name}.webp`);

function photoWidget(
  id: string, type: "event" | "memory", title: string, dateISO: string,
  text: string, photo: string, accentColor: string,
): RelationshipWidget {
  const base = { id, title, dateISO, createdAtISO: dateISO, imageDataUrl: loveDemoImage(photo), accentColor, colorMode: "solid" as const };
  return type === "event" ? { ...base, type, subtitle: text } : { ...base, type, note: text };
}

type DemoPhoto = { photo: string; caption: string };
export type DemoCouple = {
  slug: string;
  title: string;
  settings: RelationshipSettings;
  photos: DemoPhoto[];
  hasChildProfile?: boolean;
};

export const demoCouples: DemoCouple[] = [
  {
    slug: "ivan-ksenia",
    title: "Иван и Ксения",
    settings: {
      ...getDefaultSettings(),
      name1: "Иван",
      name2: "Ксения",
      photo1DataUrl: loveDemoImage("ivan"),
      photo2DataUrl: loveDemoImage("ksenia"),
      startDateISO: "2021-12-17",
      theme: "sun-cycle",
      widgets: [
        photoWidget("first-trip", "event", "Первая поездка", "2022-05-07", "Приозерск", "life-train", "#75a7df"),
        photoWidget("at-the-lake", "event", "Выходные у воды", "2025-07-12", "Вуокса", "shore", "#9aa9db"),
        photoWidget("lake-memory", "memory", "Вечер на причале", "2025-07-12", "Досмотрели закат и остались пить чай на причале.", "story-dock", "#86acda"),
      ],
    },
    photos: [
      { photo: "story-dock", caption: "На даче у озера" },
      { photo: "life-train", caption: "По дороге в Приозерск" },
      { photo: "shore", caption: "Вечер у воды" },
    ],
  },
  {
    slug: "mikhail-yulia",
    title: "Михаил и Юлия",
    hasChildProfile: true,
    settings: {
      ...getDefaultSettings(),
      name1: "Михаил",
      name2: "Юлия",
      photo1DataUrl: loveDemoImage("mikhail"),
      photo2DataUrl: loveDemoImage("yulia"),
      startDateISO: "2018-06-02",
      theme: "dark",
      accentColor: "#b1a3ff",
      timeDisplayStyle: "orbits",
      widgets: [
        photoWidget("family-trip", "event", "Лето на даче", "2024-07-21", "Первый отпуск втроём", "story-family", "#a3acdf"),
        photoWidget("lake-breakfast", "event", "Завтрак у озера", "2025-06-14", "Собрались всей семьёй", "reel-table", "#d0a68d"),
        photoWidget("vera-birthday", "memory", "Вере пять", "2026-06-06", "Пять свечек и первый торт, который Вера украсила сама.", "birthday", "#c4a0d9"),
      ],
    },
    photos: [
      { photo: "birthday", caption: "Верин день рождения" },
      { photo: "story-family", caption: "Первое лето на даче" },
      { photo: "ending-bike", caption: "Велосипед у крыльца" },
    ],
  },
];

export const childDemo = {
  name: "Вера",
  birth: "2021-06-06",
  photo: "vera",
  parents: "Михаил и Юлия",
  memories: [
    { date: "2022-08-21", title: "Первые шаги", text: "От дивана до папы. Три шага без руки." },
    { date: "2024-07-21", title: "Первое лето на даче", text: "С утра поливала цветы и искала лягушек у воды.", photo: "story-family" },
    { date: "2025-07-12", title: "Научилась кататься", text: "Под конец прогулки уже попросила папу не держать велосипед.", photo: "ending-bike" },
    { date: "2026-06-06", title: "Пятый день рождения", text: "Сама разложила ягоды и задула все свечи разом.", photo: "birthday" },
  ],
};
