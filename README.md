# Chainso

Local MVP of the couple page experience built with Next.js.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Current architecture

- Next.js app with a small `/api/music` metadata endpoint
- All user data stored locally in `localStorage`
- No account backend or database; music metadata is fetched from fixed public provider APIs
- If lookup is unavailable, song details can be entered manually

## Goal

Stabilize the local MVP UX first, then design a cleaner backend later if needed.

## Checks

```bash
npm run lint
npm test
npm run build
```

## Демо LOVE

Откройте `/demo` для пары Иван и Ксения, `/demo/mikhail-yulia` для пары Михаил и Юлия и `/demo/kids` для отдельного профиля Веры. Демо использует вымышленные фотографии и записи из репозитория. Маршрут `/` продолжает читать личные настройки из браузера.

GitHub Pages публикует только вымышленные профили и их альбомы. `npm run build:pages` экспортирует статическую версию в `out/love-pages`. По умолчанию используется префикс `/chainso`. Для репозитория с другим префиксом можно задать `PAGES_BASE_PATH`. Workflow берёт префикс из настроек GitHub Pages.

Демонстрационные изображения хранятся в `public/demo-love/`. Портреты Ивана, Ксении, Михаила, Юлии и Веры и фотография торта созданы встроенным ImageGen.

<details>
<summary>Промпт генерации</summary>

Use case: photorealistic-natural. Asset type: a single 3-column by 2-row portrait contact sheet for a fictional family album demo, 3:2 landscape, exact six edge-to-edge equal square tiles with no visible gutters or text. All subjects completely fictional and invented. Each face is safely centered in its own tile for circular avatar crops. Top row left: Ivan, 31-year-old brown-haired man, clean shaven, navy knit, cool daylight by a window. Top row middle: Ksenia, 30-year-old woman with chestnut wavy hair, sandy scarf, soft smile in winter daylight. Top row right: Mikhail, 34-year-old dark-haired man with a short beard, olive jacket, down-to-earth smile in warm daylight. Bottom row left: Yulia, 33-year-old woman with straight dark blond hair cut at shoulder length, deep blue sweater, shaded lakeside light. Bottom row middle: their five-year-old daughter Vera, brown bob and red raincoat, a natural candid grin in a spring garden; age-appropriate family snapshot. Bottom row right: a blackberry birthday cake with five small candles on a family picnic table, no people. Contemporary analogue family photography, human expressions, modest everyday clothing, soft film grain, realistic natural complexion, no text, no marks, no watermarks, faces distinct and centered.

</details>
