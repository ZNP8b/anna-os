# Tasks

## Зависимости и границы этапов

- Выполнять блоки в указанном порядке; блоки 1 и 2 остаются самостоятельными относительно миграции маршрутов.
- Блоки 3 (Framework Migration) и 4 (Static Publishing) образуют один интеграционный шлюз: согласовать build command и upload directory существующего workflow, не отправлять их незавершённое или не способное корректно собраться/опубликоваться состояние в `main`; блок 4 завершает необходимую для статического host интеграцию блока 3.
- Блок 5 использует route modules, prerender paths и site/content config из блоков 3–4.
- Блок 6 зависит от завершённых маршрутов, crawler assets и политики метаданных блоков 3–5.
- Блок 7 начинается после статического ревью всех предыдущих блоков. Пользовательские commit/push, GitHub Actions build, Pages deploy и проверка production обязательны, но не выполняются агентом. Изменение остаётся не принятым до явного подтверждения пользователя.

## 1. Boot Sequence

- [x] 1.1 Зафиксировать один root route tree с семантическим root-контентом, Desktop Shell/Window Manager и intro overlay как постоянно смонтированными соседями; анимировать существующие desktop-компоненты без декоративных копий и статически сверить, что intro state не удаляет, не меняет key и не remount-ит Desktop Shell/Window Manager.
- [x] 1.2 Реализовать этап logo AnnaOS и/или mascot, затем анимированную декоративную полоску без fake percentage, `progressbar` или заявления о фактической загрузке; статически проверить текст/ARIA-представление полоски.
- [x] 1.3 Реализовать экран «Добро пожаловать!» после полоски и описать подзаголовок; сверить порядок и переход с этапами из `design.md`.
- [x] 1.4 Реализовать плавный одновременный handoff от читаемого welcome к fade-in существующих Desktop/System Bar, затем mascot, перекрывающийся stagger четырёх shortcuts (About, Works, Contacts, Resume) и Dock; сохранить суммарный ориентир около 4,5 s, использовать только существующую Motion и не менять фактическую геометрию workspace или измерения Window Manager ради анимации.
- [x] 1.5 Добавить всегда видимый во время клиентского вступления skip control, предсказуемый keyboard focus/activation и немедленное завершение/отмену всех активных и отложенных анимаций по skip; исключить визуально скрытый Desktop из Tab-порядка и accessibility tree; статически сверить semantic button, accessible name, focus indicator и восстановление фокуса без focus theft.
- [x] 1.6 Уважать `prefers-reduced-motion` через штатный Motion hook: сразу показывать доступный Desktop без искусственной задержки и без обязательного проигрывания stagger.
- [x] 1.7 Реализовать tab-only marker: безопасно читать/записывать `sessionStorage` в начале вступления, ловить недоступность storage и использовать in-memory fallback; статически проследить политику первой/новой вкладки, повторного root-входа и fallback без storage.
- [x] 1.8 Реализовать refresh policy: после обновления во время вступления с сохранённым marker открывается Desktop; если storage недоступен, повторное вступление после hard refresh допустимо и не вызывает исключение.
- [x] 1.9 Сверить root entry с переходом из standalone: первый root в текущей вкладке запускает Boot, уже просмотренный root открывает Desktop; отдельные standalone-маршруты не монтируют root/Boot.
- [x] 1.10 Подготовить root-компонент для prerender: заголовок/описание и рабочие ссылки About, Resume, Works, Contacts являются естественным видимым содержимым; начальные Motion opacity/transform не скрывают no-JS markup, crawler-only дубль не создаётся. Фактическое наличие prerendered HTML проверяется после SSG в блоках 3–4.
- [x] 1.11 Статически проверить одинаковую начальную структуру root React render и изоляцию browser-only state; раннее document mutation не требуется, `suppressHydrationWarning` не используется. Фактическая prerender/hydration-проверка остаётся после SSG.

## 2. Window Polish

- [x] 2.1 Поменять ориентиры `defaultSize` в единственном существующем источнике начальной геометрии registry (сейчас поле называется `initialBounds`): About 900×700, Works 1100×700, Contacts 650×480, Resume 1000×700 CSS px; не вводить вторую схему и не выносить размеры в компоненты приложений.
- [x] 2.2 Статически подтвердить reuse существующего workspace geometry bounds для окон, стартующих больше доступной области, сохраняя достижимые заголовок и controls.
- [x] 2.3 Подтвердить по Window Manager lifecycle, что drag, resize, maximize, minimize и restore продолжают работать, а открытый экземпляр сохраняет пользовательские normal bounds при активации/minimize/restore.
- [x] 2.4 Подтвердить, что maximize ограничен рабочей областью между системными зонами и не перекрывает Dock, а mobile full-screen presentation сохраняется и не затирает desktop geometry.
- [x] 2.5 Подтвердить независимость Window Manager от состава/реализации приложений и отсутствие изменений вне согласованных geometry defaults.

## 3. SSG & Routing — Framework Migration

- [x] 3.1 Перевести текущие Data Mode route objects в React Router 7 Framework route modules для `/`, `/about`, `/resume`, `/works`, `/works/:slug`, `/contacts` и not-found; сохранить существующие компоненты и не вводить второй router/HashRouter.
- [x] 3.2 Подключить согласованный прямой dependency `react-router@7.18.7` вместо `react-router-dom`, devDependency `@react-router/dev@7.18.7` и прямую `@react-router/node@7.18.7`, требуемую Framework build-time prerender при `ssr:false`; это не добавляет production server runtime. Удалить React Vite plugin только если иных потребителей нет; lockfile обновлять только при Apply.
- [x] 3.3 Заменить `@vitejs/plugin-react` на `reactRouter()` в Vite plugin chain и перенести document shell/providers в Framework root; добавить Framework client entry с `HydratedRouter`/`hydrateRoot`.
- [x] 3.4 Перенести route config в `src/routes.ts`, добавить route modules и соблюдать официальную миграцию RouterProvider; сохранить URL, standalone layout и portfolio-компоненты.
- [x] 3.5 Настроить generated route types: `.react-router/types` в TypeScript config, `.react-router/` в gitignore и команду typegen перед `tsc --noEmit`.
- [x] 3.6 Сохранить команды `npm run dev`, `npm run lint`, `npm run typecheck`; `dev` запускает Framework CLI, lint остаётся ESLint, typecheck остаётся TypeScript strict после typegen; согласовать build command существующего workflow с Framework build в рамках шлюза блоков 3+4, не удаляя существующие checks.
- [x] 3.7 Статически сверить peer/engine compatibility с фактическими React Router 7.18.7, Vite 8.4.1, TypeScript 6.0.3, React 19.3.1 и Node.js 26; не устанавливать пакеты до Apply.
- [x] 3.8 Просмотреть SSR/hydration paths для `motion`, `react-rnd`, `react-use-measure`, Lightbox, SystemBar/browser clocks, print action и остальных browser API; определить одинаковый первый render и вынести browser-only доступ за render без отключения содержимого.

## 4. SSG & Routing — Static Publishing

- [x] 4.1 Явно настроить `ssr: false`, полный prerender всех фиксированных публичных URL плюс существующих slug из канонического portfolio source; неизвестные slug не включать в список.
- [x] 4.2 Настроить `routeDiscovery: { mode: "initial" }`, чтобы клиент не зависел от недоступного `/__manifest` endpoint статического хоста.
- [x] 4.3 Согласовать один deployment config для Vite asset base `/anna-os/`, Router basename `/anna-os` и development root `/`; внутренние ссылки и ресурсы не дублируют и не теряют base path.
- [x] 4.4 Сохранять в output все необходимые prerendered HTML, assets и генерируемые Framework `.data` файлы; не публиковать server build и не настраивать rewrite всех URL на SPA fallback.
- [x] 4.5 Обнаружить/учесть автоматически генерируемый React Router SPA fallback; учесть физический basename-префикс prerender output, сохранить HTML и `.data` по URL-путям artifact и подготовить отдельный `404.html` только из собственного `/404/index.html`, завершив build ошибкой при его отсутствии; не переименовывать SPA fallback и не использовать redirect/hash workaround.
- [x] 4.6 До публикации в `main` согласовать build command и upload directory существующего GitHub Pages workflow с Framework output; не откладывать эти интеграционные изменения до остальных задач блока 6. Реальный build/output/status подтверждается только пользователем в GitHub Actions/Pages.

## 5. SEO & AI Crawlers

- [x] 5.1 Добавить единую конфигурацию публичного origin/base, canonical policy без завершающего слеша для непустых путей (root `/`) и абсолютных production URL; формировать route metadata из канонического содержимого.
- [x] 5.2 Добавить route-specific title/description, Open Graph, Twitter Cards и корректный HTML `lang`; использовать общий favicon и общий OG image, только если реальные материалы подготовлены; project OG image указывать только при наличии соответствующего материала.
- [x] 5.3 Проверить семантический документ: landmarks, один видимый `h1`, корректная иерархия заголовков, meaningful alt для содержательных изображений и пустой alt для декоративных.
- [x] 5.4 Формировать Schema.org JSON-LD только из подтверждённых видимых фактов, без demo-сущностей или ручного дублирования profile fields.
- [x] 5.5 Документировать простой переход demo-записи в подтверждённую публичную: проверка точности/прав публикации, изменение канонического status и подтверждённых полей; metadata, JSON-LD, noindex и sitemap вычисляются автоматически.
- [x] 5.6 Применить route-level mixed content policy: при любом видимом demo на маршруте — `noindex`, исключить весь URL из sitemap; отдельный подтверждённый маршрут рассчитывается независимо.
- [x] 5.7 Сформировать sitemap из существующих разрешённых canonical URLs; `llms.txt` оставить необязательным обзором без обещаний стандарта/доступности. Не считать `noindex` механизмом приватности или запретом всех ИИ-краулеров, не полагаться на подкаталожный `robots.txt`.

## 6. Performance & Deployment

- [x] 6.1 Выполнить ограниченный статический аудит eager/lazy imports и route/component splitting; указать потенциально тяжёлые зависимости и их фактические границы импорта, не заявляя непроверенные bundle-size результаты.
- [x] 6.2 Проверить импорт Yet Another React Lightbox, Captions/Zoom plugins и CSS: не загружается ли Lightbox в root/обычных маршрутах до взаимодействия; предлагать lazy loading только при конкретном подтверждённом улучшении без усложнения архитектуры.
- [x] 6.3 Просмотреть реальные изображения: lazy loading ниже первого экрана, существующие форматы и размеры, meaningful alt, width/height либо aspect-ratio; не выдумывать media metadata и не менять ресурсы без обоснования.
- [x] 6.4 Статически сверить загрузку web fonts и fallback, повторные рендеры на очевидных горячих путях и доступность Boot (skip, keyboard, reduced motion, длительность, отсутствие блокировки); не добавлять memoization без конкретной причины.
- [x] 6.5 Обновить GitHub Actions build/upload интеграцию под статический Framework output, сохранив push в `main`, `workflow_dispatch`, Node.js 26, `npm ci`, pinned Action SHA и официальные Pages Actions.
- [x] 6.6 Обновить только затронутую техническую документацию и инструкции по запуску/typegen/deploy; сверить их с scripts/config без запуска запрещённых локальных проверок.

## 7. Final Review и пользовательская приёмка

### Агентское статическое завершение

- [x] 7.1 Статически сверить итоговый diff с proposal, design и всеми delta-specs; проверить отсутствие лишних зависимостей, тестовых файлов, fabricated personal claims, случайных workflow изменений и нарушения scope.
- [x] 7.2 Выполнить OpenSpec validation и статические проверки diff, разрешённые `AGENTS.md`; записать команды/результаты. Агент не запускает сборки, tests, browser automation или deployment.
- [x] 7.3 Передать пользователю список незавершённых рисков/интеграционных условий; не отмечать change принятым и не архивировать.

### Обязательная пользовательская production-приёмка

- [ ] 7.4 Пользователь выполняет commit и push завершённого интеграционного результата в `main`; агент не выполняет commit/push.
- [ ] 7.5 Пользователь подтверждает успешную сборку GitHub Actions и отсутствие ошибок Framework prerender/typegen.
- [ ] 7.6 Пользователь подтверждает успешную публикацию GitHub Pages и доступность production URL; агент не запускает deployment.
- [ ] 7.7 Пользователь проверяет Boot: полную последовательность и ориентировочные тайминги, skip мышью/клавиатурой, восстановление фокуса после skip/завершения, повторный вход в той же вкладке, новую вкладку, refresh во время вступления, поведение при недоступном sessionStorage и reduced motion.
- [ ] 7.8 Пользователь проверяет начальные размеры About 900×700, Works 1100×700, Contacts 650×480, Resume 1000×700 на desktop и адаптацию к меньшей workspace.
- [ ] 7.9 Пользователь проверяет отсутствие регрессий Window Manager: drag, resize, maximize, minimize, restore, user geometry, focus/lifecycle, отсутствие перекрытия Dock/system bar и полноэкранный mobile mode.
- [ ] 7.10 Пользователь проверяет прокрутку длинного содержимого, адаптивность узких/коротких viewport и работу всех четырёх приложений.
- [ ] 7.11 Пользователь напрямую открывает и обновляет все публичные URL (`/`, `/about`, `/resume`, `/works`, `/contacts`, все project links), использует browser back/forward и проверяет неизвестный URL/slug: отдельная 404 page и фактический HTTP 404 status.
- [ ] 7.12 Пользователь подтверждает загрузку всех JS/CSS/media/font ресурсов под `/anna-os/` base path и отсутствие broken links.
- [ ] 7.13 Пользователь отключает JavaScript и проверяет исходный HTML/видимый контент root и всех standalone-разделов (`/about`, `/resume`, `/works`, `/contacts`), каждого существующего project case и 404; полезные описания, навигация и содержимое страниц не скрыты и доступны без клиентского JavaScript.
- [ ] 7.14 Пользователь проверяет route metadata, абсолютные canonical URL/trailing slash policy, Open Graph/Twitter Cards, JSON-LD, robots meta и sitemap на опубликованной версии.
- [ ] 7.15 Пользователь проверяет browser console/страницы на отсутствие hydration errors и визуальных вспышек standalone content при root Boot.
- [ ] 7.16 Пользователь отдельно проверяет доступность клавиатурной навигации после завершения вступления, открытие Lightbox и сохранение scroll position при навигации/возврате.
- [ ] 7.17 Пользователь подтверждает окончательную приёмку MVP. Только после этого подтверждения обновить статус этапа 05 в `PLAN.md`; до этого change остаётся не принятым и не архивируется, а этап 05 остаётся запланированным.
