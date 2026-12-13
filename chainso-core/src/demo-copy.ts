import type { Demo } from "./model.ts";

type CopyChange = readonly [id: string, previous: string, current: string];
const personNames: readonly CopyChange[] = [
  ["sonya", "Софья Лебедева", "Соня"], ["misha", "Миша Лебедев", "Миша"],
  ["vera", "Вера Лебедева", "Вера"], ["olga", "Ольга Морозова", "Ольга"],
  ["nina", "Нина Морозова", "Нина"], ["lev", "Лев Морозов", "Лев"],
  ["dima", "Дмитрий Морозов", "Дима"], ["anya", "Аня Орлова", "Аня"], ["sasha", "Саша Ким", "Саша"],
];
const spaceTitles: readonly CopyChange[] = [
  ["family", "Семья Лебедевых", "Семейный альбом"],
  ["love", "Соня и Миша", "Вдвоём"],
  ["frnds", "Соня и Аня", "Дружба с Аней"],
  ["road", "Клуб электричек", "Поездки с друзьями"],
  ["pets", "Плут", "Наш пёс"],
];
const spaceSubtitles: readonly CopyChange[] = [
  ["family", "Наши воскресенья, поездки и истории", "Семейные фото и события"],
  ["love", "С 17 декабря 2019 года", "Соня и Миша вместе с 17 декабря 2019"],
  ["kids", "Первые открытия Веры", "Фото, первые слова и шаги"],
  ["frnds", "Со школьного двора", "Знакомы со школы"],
  ["road", "Истории нашей компании", "Соня, Аня и Саша"],
  ["drevo", "Четыре поколения одной семьи", "Четыре поколения"],
  ["pets", "Наш пёс и вечный спутник", "Прогулки, фото и истории"],
  ["thanx", "Слова, которые хочется сохранить", "Послания с датой открытия"],
  ["memo", "Нина Морозова · 1948–2022", "Бабушка Нина, 1948–2022"],
];
const memoryTitles: readonly CopyChange[] = [
  ["anniversary", "Годовщина Сони и Миши", "Наша годовщина"],
  ["nina", "Нинины воскресенья", "Воскресенья у бабушки"],
  ["pet", "Плут нашёл нас", "Как мы взяли собаку"],
  ["pet-funny", "Первый снег Плута", "Первая прогулка по снегу"],
  ["road-photos", "Снимки из рюкзака", "Фото из поездки"],
  ["thanx", "Мама, спасибо за это лето", "Письмо маме"],
];

function replace(changes: readonly CopyChange[], id: string, text: string) {
  return changes.find(([key, old]) => key === id && old === text)?.[2] ?? text;
}

export function refreshDemoCopy(data: Demo): Demo {
  return {
    ...data,
    people: data.people.map(p => ({ ...p, name: replace(personNames, p.id, p.name) })),
    spaces: data.spaces.map(s => ({ ...s, title: replace(spaceTitles, s.id, s.title), subtitle: replace(spaceSubtitles, s.id, s.subtitle) })),
    memories: data.memories.map(m => ({ ...m, title: replace(memoryTitles, m.id, m.title) })),
  };
}
