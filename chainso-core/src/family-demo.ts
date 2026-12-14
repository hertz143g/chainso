import { DEFAULT_LOVE_URL, image, type Demo, type Memory, type Space } from "./model.ts";

export const familyDemoLinks = {
  love: { people: ["sonya", "misha"], url: new URL("demo/ivan-ksenia", DEFAULT_LOVE_URL).href },
  "love-mikhail-yulia": { people: ["mikhail", "yulia"], url: new URL("demo/mikhail-yulia", DEFAULT_LOVE_URL).href },
  kids: { people: ["vera"], url: new URL("demo/kids", DEFAULT_LOVE_URL).href },
} as const;

export const familyDemoSpaces = ["love", "love-mikhail-yulia", "kids"] as const;

const secondPair: Space = {
  id: "love-mikhail-yulia", kind: "love", title: "Михаил и Юлия",
  subtitle: "Вместе с 2 июня 2018", image: image("story-family"), access: "private",
};

const oldChildDates = new Map([
  ["first", ["2023-02-14", "2021-06-06"]],
  ["birka", ["2023-02-14", "2021-06-06"]],
  ["tooth", ["2023-08-17", "2022-01-03"]],
  ["word", ["2023-12-09", "2022-07-02"]],
  ["step", ["2024-03-08", "2022-08-21"]],
  ["growth", ["2026-02-14", "2024-06-06"]],
  ["winter", ["2019-12-17", "2021-12-17"]],
]);

// Keep stable stored IDs so user-created records and references survive the fixture update.
export function refreshFamilyDemo(data: Demo): Demo {
  if (data.familyDemoReady) return data;

  const ownerId = data.account.personId;
  const hasKids = data.spaces.some(s => s.id === "kids") && data.people.some(p => p.id === "vera");
  const pairMemories = [
    { id: "family-holiday", title: "Лето на даче", date: "2024-07-21", place: "Вуокса", body: "Первый отпуск втроём у озера.", photo: "story-family" },
    { id: "vera-turns-five", title: "Вере пять", date: "2026-06-06", place: "", body: "Вера сама украсила торт ягодами и задула все пять свечей.", photo: "birthday" },
  ];
  const photos = pairMemories.map(m => ({ id: m.id + "-image", url: image(m.photo), kind: "photo" as const, name: m.title }));
  const newMemories: Memory[] = pairMemories.map(({ photo: _photo, ...m }) => ({
    ...m, kind: "photo", authorId: "yulia", favorite: false, access: "space",
    personIds: ["mikhail", "yulia", ...(hasKids ? ["vera"] : [])],
    spaceIds: [secondPair.id, ...(hasKids ? ["kids"] : [])], mediaId: m.id + "-image",
  }));
  const eventDates = new Map<string,string>();
  const memories = data.memories.map(memory => {
    const dates = oldChildDates.get(memory.id);
    let next = memory;
    if (dates?.[0] === memory.date) {
      next = { ...memory, date: dates[1] };
      if (memory.eventId) eventDates.set(memory.eventId, dates[1]);
    }
    if (memory.id === "dock" && memory.body.startsWith("Вера впервые дошла до конца причала. Миша держал её за руку")) {
      next = { ...next, body: "Вера впервые дошла до конца причала. Михаил держал её за руку, Юлия фотографировала. Вечером мы долго сидели на этих досках и слушали воду.", personIds: [...new Set([...next.personIds, "mikhail", "yulia"])] };
    }
    if (hasKids && ["first", "birka", "step"].includes(memory.id) && dates?.[0] === memory.date) {
      next = { ...next, personIds: [...new Set(next.personIds.map(p => p === "sonya" ? "mikhail" : p === "misha" ? "yulia" : p))] };
    }
    return next;
  });

  return {
    ...data,
    familyDemoReady: true,
    people: [
      ...data.people.map(person => {
        if (person.id === "sonya" && person.name === "Соня") return { ...person, name: "Иван", image: person.image === image("return-journal") ? image("ivan") : person.image };
        if (person.id === "misha" && person.name === "Миша") return { ...person, name: "Ксения", image: person.image === image("couple") ? image("ksenia") : person.image };
        if (person.id === "vera" && person.birth === "2023-02-14") return { ...person, birth: "2021-06-06", relation: person.relation === "Дочь" ? "Племянница" : person.relation, image: person.image === image("first") ? image("vera") : person.image };
        if (person.id === "olga" && person.bio.startsWith("Мама Сони.")) return { ...person, bio: person.bio.replace("Мама Сони.", "Мама Ивана и Михаила.") };
        if (person.id === "nina" && person.bio.includes("бабушка Сони.")) return { ...person, bio: person.bio.replace("бабушка Сони.", "бабушка Ивана и Михаила.") };
        if (person.id === "dima" && person.bio.startsWith("Папа Сони.")) return { ...person, bio: person.bio.replace("Папа Сони.", "Папа Ивана и Михаила.") };
        return person;
      }),
      { id: "mikhail", name: "Михаил", generation: 2, relation: "Брат", bio: "Брат Ивана, муж Юлии и папа Веры.", image: image("mikhail") },
      { id: "yulia", name: "Юлия", generation: 2, relation: "Жена брата", bio: "Жена Михаила и мама Веры. Ведёт её фотоальбом.", image: image("yulia") },
    ],
    spaces: [
      ...data.spaces.map(space => {
        if (space.id === "love") return { ...space,
          title: space.title === "Вдвоём" ? "Иван и Ксения" : space.title,
          subtitle: space.subtitle === "Соня и Миша вместе с 17 декабря 2019" ? "Вместе с 17 декабря 2021" : space.subtitle,
        };
        if (space.id === "road" && space.subtitle === "Соня, Аня и Саша") return { ...space, subtitle: "Иван, Аня и Саша" };
        if (space.id === "kids" && space.image === image("first")) return { ...space, image: image("vera") };
        return space;
      }),
      secondPair,
    ],
    memberships: [
      ...data.memberships.filter(m => !hasKids || m.spaceId !== "kids" || m.personId !== "misha" || m.role !== "editor" || data.invitations.some(i => i.spaceId === "kids" && i.personId === "misha" && i.status === "accepted")),
      { spaceId: secondPair.id, personId: ownerId, role: "viewer", confirmed: true },
      { spaceId: secondPair.id, personId: "mikhail", role: "owner", confirmed: true },
      { spaceId: secondPair.id, personId: "yulia", role: "editor", confirmed: true },
      ...(hasKids ? ["mikhail", "yulia"].map(personId => ({ spaceId: "kids", personId, role: "editor" as const, confirmed: true })) : []),
    ],
    relationships: [
      ...data.relationships.filter(r => !(hasKids && (r.id === "rel-7" || r.id === "rel-8") && r.to === "vera" && r.kind === "Родитель" && ["sonya", "misha"].includes(r.from))),
      { id: "family-brother", from: ownerId, to: "mikhail", kind: "Брат / сестра" },
      { id: "family-couple", from: "mikhail", to: "yulia", kind: "Партнёр" },
      ...(hasKids ? ["mikhail", "yulia"].map(from => ({ id: "vera-parent-" + from, from, to: "vera", kind: "Родитель" })) : []),
    ],
    memories: [...memories, ...newMemories],
    events: data.events.map(e => eventDates.has(e.id) ? { ...e, date: eventDates.get(e.id)! } : e),
    media: [...data.media, ...photos],
    capsules: data.capsules.map(c => c.id === "vera-18" && c.opensOn === "2041-02-14" ? { ...c, opensOn: "2039-06-06" } : c),
  };
}
