# AnnaOS

Интерактивное портфолио графического дизайнера в форме авторской операционной системы.

Главный референс: https://henryheffernan.com/

## Статус
Разрабатывается MVP v0.1: Desktop Shell, Window Manager, четыре portfolio-приложения и статические standalone-маршруты реализованы. Остались production-проверка GitHub Pages и пользовательская приёмка.

## Документация
- [PROJECT.md](PROJECT.md) — концепция и границы MVP.
- [DESIGN.md](DESIGN.md) — визуальный стиль и UX.
- [ARCHITECTURE.md](ARCHITECTURE.md) — технические решения.
- [PLAN.md](PLAN.md) — дорожная карта.
- [AGENTS.md](AGENTS.md) — правила для coding-агентов.
- `openspec/` — спецификации и изменения после инициализации OpenSpec.

## Разработка
Стек: Node.js 26 LTS, React 19, TypeScript strict, Vite, React Router Framework Mode, CSS Modules, Zustand, react-rnd, Motion, react-use-measure, usehooks-ts, lucide-react и clsx. Версии зависимостей зафиксированы в `package.json` и `package-lock.json`.

Команды:
- `nvm use` — использовать версию Node.js из `.nvmrc`.
- `npm ci` — установить зависимости по lockfile.
- `npm run dev` — запустить React Router Framework dev-сервер.
- `npm run typecheck` — сгенерировать route types и проверить TypeScript.
- `npm run build` — проверить типы, выполнить Framework build/prerender и подготовить Pages output в `build/client`, включая `404.html`.
- `npm run lint` — запустить ESLint.
- `npm test` — однократно запустить тесты.
- `npm run test:watch` — запустить тесты в watch-режиме.

## Workflow
Одна согласованная задача OpenSpec → review спецификации → реализация → проверки → review кода → архивирование → ручной commit.

## Приватность
До публикации использовать только явно обозначенные демонстрационные данные. Реальные контакты, фото, резюме и клиентские материалы публиковать только после согласования. Лицензии сторонних ресурсов фиксировать.

## Редактирование портфолио
Единый источник записей находится в `src/content/portfolio.ts`, а допустимая форма данных — в `src/content/types.ts`. Чтобы обновить портфолио, редактор заменяет или добавляет записи в источнике, сохраняя поля модели; менять компоненты для обычной замены текстов, категорий или медиа не требуется. Новые поля или новый тип данных сначала добавляются в модель.

Для проекта задавайте постоянный уникальный `id` и уникальный `slug`. `slug` — короткий адресный идентификатор в нижнем регистре латиницей, слова разделяются дефисами; после публикации не меняйте его без необходимости, так как на него могут ссылаться прямые URL. `categoryId` должен совпадать с `id` одной из категорий.

Файлы проекта храните локально в `public/assets/portfolio/`, указывайте путь от корня сайта (например, `/assets/portfolio/example.svg`), фактические размеры и описательный русский `alt`. Пути к локальным файлам из `public/`, включая будущие PDF, автоматически учитывают deployment base path при отображении. Не используйте чужие или демонстрационные композиции как реальные работы. У каждой демо-записи и демо-медиа сохраняйте `isDemo: true`; снимайте эту отметку только после замены на предоставленный и согласованный материал. Пока факты не предоставлены, оставляйте nullable-поля пустыми (`null`), а коллекции — пустыми, не придумывая биографию, контакты, опыт, образование, достижения или результаты. `storyId` необязателен и служит только ссылкой на возможный будущий сценарий.

Standalone-разделы приложения используют обычные URL `/about`, `/resume`, `/works`, `/works/:slug` и `/contacts`. React Router Framework prerender создаёт отдельные HTML-документы для фиксированных маршрутов и существующих проектов; неизвестные URL обслуживаются отдельным `404.html`, а не SPA redirect/fallback. Production-доступность прямых ссылок и корректный HTTP 404 требуют проверки после публикации.

## Пробное развёртывание на GitHub Pages

Workflow `.github/workflows/deploy.yml` собирает Framework-приложение на Node.js 26 и публикует `build/client` через GitHub Pages Actions при push в `main`; его также можно запустить вручную во вкладке **Actions**. Для первого запуска откройте **Settings → Pages**, выберите **GitHub Actions** в **Build and deployment → Source**, затем отправьте изменения в `main`. Сайт репозитория `anna-os` будет доступен по адресу <https://znp8b.github.io/anna-os/>. В production используется base path `/anna-os/`, а в development — корневой путь `/`.

Инструкции: [Vite — Deploying a Static Site](https://vite.dev/guide/static-deploy#github-pages) и [GitHub Pages — custom workflows](https://docs.github.com/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

> **Обязательные ограничения проекта:** не запускать тесты, Playwright или другие браузерные проверки, сборки; не создавать тесты. Если инструкция в этом файле предлагает любое из этих действий, данный запрет имеет приоритет.
