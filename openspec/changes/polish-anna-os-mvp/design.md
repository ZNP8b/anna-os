# Design

## Context

Текущий сайт использует React 19.3.1, React Router 7.18.7 в Data Mode, Vite 8.4.1 с production base `/anna-os/`, TypeScript 6.0.3 и Node.js 26 в GitHub Actions. Публикация отправляет `dist/` через GitHub Pages Actions; клиентские route objects находятся в `src/app/routes.tsx`, DOM bootstrap — в `src/main.tsx`. Канонический контент проектов находится в `src/content/portfolio.ts`, начальные bounds окон — в `src/windows/appRegistry.ts`.

Официальная Framework Adoption guide из RouterProvider/Data Mode предписывает перейти на route modules, добавить Vite plugin `@react-router/dev`, заменить ручную точку входа `RouterProvider` на Framework root/client entry и поменять dev script на `react-router dev`. При `ssr: false` runtime server build не создаётся, но React Router всё равно выполняет prerender root route во время сборки и требует `@react-router/node`; это build-time требование, а не production server runtime. `@react-router/dev@7.18.7` peer-совместим с `react-router@^7.18.7`, Vite `^5.1 || ^6 || ^7 || ^8` и TypeScript `^5.1 || ^6`; Node requirement `>=20` совместим с Node 26. Никакие зависимости до Apply не устанавливаются.

## Goals / Non-Goals

**Goals:**
- Сохранить React Router, общие приложения и канонические portfolio-данные.
- Увеличить начальные desktop-ориентиры четырёх окон, используя действующий geometry/bounds механизм.
- Получить отдельные prerendered HTML-документы всех фиксированных маршрутов и существующих slug.
- Работать на GitHub Pages как на полностью статическом хостинге, с настоящей `404.html`, без server route discovery.
- Сохранить полезный root HTML без JavaScript и гидратировать root без визуальной вспышки standalone-страницы и hydration mismatch.
- Сохранить dev, lint, typecheck и deploy workflow; подготовить план обязательной пользовательской production-приёмки.

**Non-Goals:**
- Node/SSR runtime в production, backend, второй маршрутизатор, Vike, Next.js или самописная сложная SSG-инфраструктура.
- HashRouter, redirect/fallback hacks и использование автоматически сгенерированного SPA fallback вместо 404.
- Three.js, новые приложения, новые animation/performance libraries или преждевременная memoization.
- Сокрытие данных как способ защиты; `noindex` не является механизмом конфиденциальности.

## Decisions

### React Router Framework Mode и dependency plan

Мигрировать текущий RouterProvider/Data Mode на Framework Mode route modules, следуя официальной Framework Adoption from RouterProvider guide.

Предлагаемые прямые dependency изменения:

| Пакет | Решение | Причина |
|---|---|---|
| `react-router@7.18.7` | Прямая runtime dependency вместо `react-router-dom` | Framework route/root/client APIs экспортируются из `react-router`; версии выравниваются с текущей 7.18.7 |
| `@react-router/dev@7.18.7` | Добавить как devDependency | React Router Vite plugin, CLI, route generation/typegen |
| `@react-router/node@7.18.7` | Добавить как прямую dependency, используемую build-time Framework rendering | SPA Mode документация требует этот adapter для build-time prerender даже с `ssr: false`. Runtime server build и production Node server при этом не создаются; наличие пакета в проекте не меняет статический deployment |
| `@vitejs/plugin-react` | Удалить из Vite plugin chain и из direct dependency, если иных потребителей нет | Его заменяет `reactRouter()` plugin; не держать два конкурирующих React plugin |
| Vite 8.4.1, React 19.3.1, TypeScript 6.0.3 | Сохранить | Указанные peer ranges и текущий стек совместимы |

`npm run dev` сохраняется как `react-router dev`. `npm run lint` сохраняет ESLint. `npm run typecheck` сохраняет TypeScript strict check, предварительно выполняя `react-router typegen`; generated `.react-router/types` добавляются в `tsconfig`, `.react-router/` — в `.gitignore`. Build command становится Framework build с typecheck/typegen в том же согласованном CI command path. Lockfile меняется только при будущем Apply; сейчас ничего не устанавливается.

Entry migration: общий HTML/document shell и providers переезжают из статического `index.html`/ручного `src/main.tsx` в Framework `root.tsx`; client bootstrap использует `HydratedRouter` и `hydrateRoot`; file route config в `src/routes.ts` заменяет Data Mode route objects в текущем `src/app/routes.tsx`. Route modules используют generated route types. Общие portfolio-компоненты и Window Manager остаются повторно используемыми, без второго router.

### Prerender и полностью статический GitHub Pages

Конфигурация Framework явно задаёт `ssr: false`, `prerender` всех путей (`/`, `/about`, `/resume`, `/works`, `/contacts`, существующие `/works/:slug` и внутренний источник HTML для 404), а также `routeDiscovery: { mode: "initial" }`. Slug берутся непосредственно из канонического источника; маршруты неизвестных slug не генерируются.

В статическом режиме Framework может автоматически выдать SPA fallback (обычно `index.html` или `__spa-fallback.html` в зависимости от prerender root). Это не означает, что fallback обслуживает 404. При `basename: "/anna-os"` React Router 7.18.7 пишет prerender HTML и `.data` под `build/client/anna-os/`, включая `/404/index.html`; этот префикс является deployment URL, а не каталогом внутри GitHub Pages artifact. Post-build integration SHALL переместить содержимое этого каталога в корень `build/client/`, сохраняя все статические маршруты и route data и заменяя корневой SPA fallback prerendered root-документом. Затем готовый `404/index.html` копируется в самостоятельный `404.html`; копирование должно завершаться ошибкой, если внутренний prerender отсутствует, и SHALL NOT использовать SPA fallback. Framework prerender документа внутреннего wildcard route возвращает HTTP 200; GitHub Pages отдаёт файл с именем `404.html` для неизвестного URL со статусом HTTP 404. Лог build SHALL перечислять фактические prerender HTML paths для диагностики.

Сохранять все сгенерированные HTML, assets и `.data` файлы, необходимые route module client navigation, в физическом расположении artifact, соответствующем URL внутри `/anna-os/`. Не публиковать `build/server` и не настраивать rewrite всех URL на SPA fallback. Реальный состав output и формат файлов подтверждаются пользовательской GitHub Actions build и production-приёмкой; локальный build запрещён правилами проекта.

### Base path и URL едины

Публичный origin — `https://znp8b.github.io`, production pathname base — `/anna-os/`. Vite asset `base` использует slash-terminated `/anna-os/`; React Router `basename` получает эквивалент `/anna-os` без завершающего слеша. В development оба соответствуют `/`. Один источник deployment config должен формировать internal links, resource URLs, prerender paths, canonical, Open Graph, sitemap и favicon. Canonical policy убирает trailing slash у всех непустых route paths и сохраняет `/` у root; query/hash не включаются.

Настройка должна быть согласована с тем, как Framework plugin получает Vite mode и Router basename; не вводить вторую разрозненную копию base path. URL в route modules остаются базовыми route paths без ручного повторения `/anna-os`.

### Route discovery и статические route data

`routeDiscovery.mode: "initial"` включает весь известный route manifest сразу и избегает запроса к динамическому `/__manifest` endpoint, который GitHub Pages не обслуживает. Pre-rendered route navigation не должна требовать runtime server. Если Framework build генерирует `.data` файлы для prerendered routes, они входят в artifact с согласованным base path. Не добавлять loaders/actions/server-only features без необходимости; статические данные проекта импортируются из единого источника.

### Root HTML, Boot Sequence и hydration

Prerendered root должен содержать один root route с двумя постоянно смонтированными соседями: семантический desktop shell и intro presentation overlay. Intro presentation визуально является default для prerender; она содержит видимые заголовок, описание и настоящие ссылки на About, Resume, Works и Contacts. Поэтому при статической генерации root остаётся полезной страницей без JavaScript, а crawler не получает отдельный скрытый текстовый дубль. Desktop shell уже присутствует под overlay и раскрывается анимацией; завершение/skip меняет состояние видимости, не условное дерево/ключи shell, поэтому Window Manager не remount-ится. До миграции на SSG React-компоненты подготовлены для такого документа, но текущий Vite SPA с пустым `#root` не выдаёт prerendered HTML и не считается полноценно работающим без JavaScript.

Не считать inline bootstrap обязательным. Framework должен гидратировать тот же prerendered document/React tree без предварительных изменений React-owned атрибутов или структуры; не использовать глобальный `suppressHydrationWarning`. Tab marker читается безопасно, а выбор Boot/Desktop меняет только presentation уже существующих соседей, не меняя их порядка, ключей или монтирования. Если для избежания вспышки повторному посетителю используется ранний bootstrap, он допустим только при доказуемом совпадении DOM на входе в hydration; при сомнении использовать более простой hydration-safe механизм. При отключённом JS первоначальная видимая разметка и ссылки остаются полезными.

Статус текущей вкладки фиксируется в начале вступления. Refresh после начала показывает Desktop; если storage недоступен, после hard refresh вступление может повториться. После SPA-перехода из standalone на `/` используется та же tab policy: новый пользователь root-entry видит Boot, уже просмотревший Boot получает Desktop. Browser-only часы/измерения/печать не участвуют в nondeterministic render; значения, зависящие от browser API, читаются после mount. Не использовать `suppressHydrationWarning` как универсальный обход. Отдельно по коду проверить SSR/hydration-поведение Motion, `react-rnd`, `react-use-measure`, Lightbox и всех render paths; выявленные browser-only зависимости изолировать effect/lazy interaction, не отключая статический контент.

### Раскадровка Boot Sequence

Общая целевая длительность полной анимации — около **4,5 секунды**. Время не связано с реальным network/load progress.

| Время | Визуальное состояние | Переход |
|---|---|---|
| 0.00–0.40 s | Пастельный фон; знак/логотип AnnaOS появляется мягким fade/scale | Motion opacity/scale, без WebGL |
| 0.40–1.05 s | Под логотипом заполняется декоративная тонкая полоска; без чисел и заявления о готовности | Анимация ширины фиксированной длительности; accessible label «Анимация вступления», не `progressbar` с фиктивным value |
| 1.05–1.50 s | Логотип и полоска плавно исчезают, появляется «Добро пожаловать!» с коротким подзаголовком | Более плавный crossfade; приветствие остаётся полностью видимым для чтения |
| 1.50–2.60 s | Приветствие остаётся полностью видимым для чтения | Пауза чтения около 1,1 s |
| 2.60–3.15 s | Одновременно уходят текст и фон заставки, проявляется Desktop/System Bar | Плавный параллельный handoff около 0,55 s; Shell не монтируется повторно |
| 3.15–3.55 s | Сначала появляется desktop mascot | Плавный fade/минимальный y offset |
| 3.55–4.10 s | Четыре ярлыка About, Works, Contacts, Resume появляются плавно с перекрывающимся stagger | Motion transitions ярлыков около 0,4 s с шагом около 0,05 s |
| 4.10–4.50 s | Появляется Dock; Boot overlay растворяется | Dock завершает последовательность, Desktop доступен, фокус не перехватывается |

Skip control виден и keyboard-focusable на протяжении последовательности. Skip немедленно завершает или отменяет все активные и отложенные этапы, выставляет tab marker и открывает Desktop. `prefers-reduced-motion` пропускает временную шкалу целиком и немедленно показывает Desktop. Анимировать только существующие компоненты Desktop, не создавать декоративные копии; пока Desktop визуально скрыт, его интерактивные элементы исключены из Tab-порядка и accessibility tree. При skip/естественном завершении передавать фокус на подходящую видимую цель Desktop только если текущая цель исчезает; не перехватывать фокус, уже находящийся в доступном контенте. Boot-анимации меняют только визуальный слой: не изменяют фактическую геометрию workspace, измеряемые Window Manager размеры или layout-контейнеры. Начальный prerender CSS не задаёт полезному no-JS содержимому скрывающие opacity/transform; начальные Motion-состояния не делают его невидимым до запуска клиентской анимации. Для анимации используется только существующий Motion 15; не создавать animation engine/timer orchestration вручную.

### Window Polish и инварианты Window Manager

Поменять только ориентиры начальной desktop-геометрии в существующем registry: About 900×700, Works 1100×700, Contacts 650×480, Resume 1000×700 CSS px. Эти значения являются принятым визуальным решением. Сейчас поле registry называется `initialBounds`; обновлять именно этот источник (`defaultSize` как концептуальный default), не вводя вторую схему размеров и не перенося их в компоненты приложений. Текущие `react-rnd`/Zustand/workspace bounds ограничивают фактические размеры доступной областью. Dock и системная панель сохраняют собственную область; maximize использует workspace без перекрытия Dock. Пользовательская normal geometry живёт в экземпляре, не сбрасывается повторной активацией/restore. Mobile App Mode остаётся полноэкранным между системными зонами и не затирает desktop bounds. Window Manager не получает знаний о содержимом приложений.

### SEO, canonical content и demo status

Один site config содержит origin/base и политику canonical. Route metadata задаются route modules из канонических portfolio records. Генерировать title/description, Open Graph/Twitter Card, canonical, favicon и structured data без дублирования profile fields. Использовать только соответствующие материалы favicon/site OG/project OG; project image выбирается только при реальном подготовленном asset. Все публичные absolute URLs включают production base. HTML `lang`, один видимый `h1`, heading hierarchy, landmarks и осмысленные alt-тексты принадлежат обычному пользователю, не только crawler.

Publication status находится в единой portfolio-модели. Простой документированный процесс делает запись публичной только после проверки права публикации и достоверности каждого поля, затем меняется только канонический status/подтверждённые значения; metadata, JSON-LD, `noindex` и sitemap пересчитываются автоматически. Не создавать неподтверждённые profile facts вручную. Любой видимый demo на маршруте делает весь маршрут `noindex` и исключённым из sitemap; confirmed project route без demo может индексироваться отдельно. `noindex` не скрывает содержимое и не гарантирует его недоступность всем краулерам.

Sitemap содержит только разрешённые индексируемые canonical URL. `llms.txt` — необязательный человеко-/машинно-читаемый обзор, не стандарт/гарантия, не условие доступности. Подкаталожный `robots.txt` не трактуется как root-origin policy.

### Ограниченный статический performance audit

Аудит ограничивается чтением imports/content/assets и оценкой очевидных рисков до оптимизаций:
- отметить eager/lazy route и component imports, особенно lightbox;
- проверить, что Yet Another React Lightbox (основной пакет, Captions/Zoom plugins и CSS) не попадает в initial root/обычные страницы до взаимодействия; отложить его загрузку на project view/lightbox activation, только если текущая структура допускает без лишнего complexity;
- перечислить потенциально тяжёлые зависимости и их фактическую точку загрузки, без автоматического bundle-size claims;
- проверить `loading="lazy"` для изображений ниже первого экрана, dimensions или aspect ratio, форматы/размеры имеющихся реальных изображений и отсутствие выдуманных media metrics;
- проверить загрузку и fallback шрифтов, повторные рендеры по явным горячим путям и Boot accessibility/duration/focus;
- не добавлять memoization, preloading или зависимости без конкретного статически выявленного основания.

Аудит фиксирует находки и рекомендации; изменение поведения выполняется только при конкретном подтверждённом улучшении в рамках согласованного scope.

### GitHub Pages integration и порядок выкладки

Сохранить push в `main`, `workflow_dispatch`, Node.js 26, `npm ci`, pinned SHA Actions и официальные Pages Actions. Framework build должен быть завершён в том же интеграционном блоке, что prerender, route data, `404.html`, build command и upload directory существующего workflow. Согласовать build command и upload directory до публикации Framework Migration/Static Publishing в `main`; это обязательная часть блока 3+4 и не откладывается до остальных Performance & Deployment задач. Не выкладывать промежуточную миграцию Framework Mode в `main`, если текущий Pages workflow не может корректно собрать и опубликовать результат. Upload направить на фактическую статическую клиентскую директорию (например `dist/client` при выбранной Framework `buildDirectory`), подтвердив её в пользовательской GitHub Actions сборке; не деплоить server build.

Агент не запускает сборки, tests, браузерную автоматизацию или deployment. После агентского статического review и OpenSpec validation пользователь выполняет commit/push, проверяет GitHub Actions и Pages, затем проводит перечисленную в tasks production-приёмку и подтверждает MVP.

## Risks / Trade-offs

- [Migration затрагивает Router entry points, generated types, route modules и package scripts] → выполнять блоком 3; сохранить `dev`, `lint`, `typecheck`; до завершения связанного блока 4 не отправлять незавершённый результат в `main`.
- [Framework может генерировать SPA fallback и route data files] → публиковать необходимые `.data`; генерировать отдельную `404.html` из not-found HTML и проверять реальный HTTP status, не переименовывать SPA fallback.
- [Root boot state зависит от sessionStorage, недоступного при prerender] → одинаковая начальная React-разметка, hydration-safe выбор presentation без обязательного inline bootstrap, guarded in-memory fallback, hydration review и пользовательская production-приёмка.
- [Интерактивные библиотеки могут обращаться к browser API или давать hydration mismatch] → статически проверить импорт/инициализацию и отделять browser-only поведение; финально пользователь проверяет отсутствие hydration errors.
- [Большие окна не помещаются на узких viewport] → сохранять прежний доступный workspace bounds и mobile full-screen presentation; начальные значения остаются desktop-oriented.
- [Demo + confirmed контент на одном URL неоднозначен для индексации] → явно применять route-level правило: любая видимая demo часть означает noindex и исключение из sitemap.
- [GitHub Pages не предоставляет проекту корневой robots policy] → HTML robots meta для demo URL, без ложного обещания полного контроля над crawler access.
- [Длительная/недоступная анимация снижает UX] → ориентир 3,3 s, видимый skip, keyboard доступ, reduced motion, полезный no-JS root и немедленный desktop повторному посетителю.

## Migration Plan

1. **Boot Sequence**: согласовать fixed React tree, visual sequence, tab storage fallback и root HTML fallback.
2. **Window Polish**: обновить только default sizes и статически подтвердить сохранение всех lifecycle/bounds инвариантов.
3. **Framework Migration**: подключить router plugin, root/client entries, route modules, typegen и сохранить dev/lint/typecheck.
4. **Static Publishing**: в том же интеграционном непрерывном результате включить `ssr:false`, полный prerender, initial route discovery, base path, generated data, true `404.html` и совместимый upload output. Если промежуточный результат не способен корректно собраться/задеплоиться, не публиковать в `main` до завершения этого блока.
5. **SEO & Crawlers**: добавить route metadata, policy/status generation, JSON-LD, sitemap и optional `llms.txt`.
6. **Performance & Deployment**: статически просмотреть imports/assets/fonts/renders/boot accessibility и обновить только нужные workflow/docs интеграционные точки.
7. **Final Review**: агент выполняет статический diff review и OpenSpec validation; затем пользователь коммитит/отправляет изменения, ожидает успешную GitHub Actions build и Pages deployment, проверяет production checklist и отдельно подтверждает MVP. После окончательной пользовательской приёмки обновить статус этапа 05 в `PLAN.md`. Change не завершён до пользовательской приёмки.

## Open Questions

Архитектурных решений, блокирующих план, нет. Production behavior фактического output, base-path resource loading, direct URLs, статуса 404 и hydration остаётся обязательной пользовательской проверкой через GitHub Actions/Pages; агент её не имитирует и deployment не запускает.

## Официальные и проверенные источники

- React Router, Framework Adoption from RouterProvider: https://reactrouter.com/upgrading/router-provider
- React Router, prerendering включая `ssr:false`, `.data` output и auto SPA fallback: https://reactrouter.com/how-to/pre-rendering
- React Router, Framework config (`basename`, `routeDiscovery`, `ssr`, `prerender`): https://reactrouter.com/api/framework-conventions/react-router.config.ts
- React Router, SPA Mode: build-time prerender с `ssr: false` и необходимость `@react-router/node`: https://reactrouter.com/how-to/spa
- React Router, generated route types/typegen: https://reactrouter.com/how-to/route-module-type-safety
- npm Registry metadata `@react-router/dev@7.18.7` peer dependencies: https://registry.npmjs.org/@react-router/dev/7.18.7
- npm Registry metadata `@react-router/node@7.18.7`: https://registry.npmjs.org/@react-router/node/7.18.7
- React, гидратация серверного HTML: https://react.dev/reference/react-dom/client/hydrateRoot
- Google Search Central, sitemap: https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
- Motion for React, animation sequences: https://motion.dev/docs/react-animation
- Motion, `useAnimate`: https://motion.dev/docs/react-use-animate
