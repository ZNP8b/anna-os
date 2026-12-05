# Tasks

## 1. Безопасный scaffold и runtime

- [x] 1.1 Добавить Vite scaffold на React + TypeScript strict, не запуская очистку или перезапись файлов в корне; сохранить существующие документы, `AGENTS.md`, `openspec/` и `.opencode/`, проверив их состояние в `git diff`.
- [x] 1.2 Зафиксировать Node.js 26 LTS в `.nvmrc` и `engines.node` (`>=26 <27`), настроить npm scripts и `package-lock.json`; проверить `node --version`, `npm ci` и `npm run build`.
- [x] 1.3 Настроить ESLint для TypeScript и React, Vitest с Testing Library, команды `lint`, `typecheck`, `test` (однократный запуск) и `test:watch`; проверить `npm run lint`, `npm run typecheck`, `npm test` и отдельный запуск `npm run test:watch` с корректным завершением.

## 2. Точка входа AnnaOS и маршруты

- [x] 2.1 Создать минимальные модули приложения, Intro-placeholder и страницу AnnaOS без desktop-функций; автоматическим тестом проверить немедленный рендер `/` и отсутствие элементов будущего desktop.
- [x] 2.2 Добавить `/resume` и `/works` с явно обозначенными заглушками и страницу 404 со ссылкой на `/`; автоматическими тестами проверить рендеринг этих маршрутов, неизвестный путь и browser history.
- [x] 2.3 Добавить минимальные CSS Modules и CSS variables; вручную проверить прямое открытие и обновление `/`, `/resume`, `/works` через Vite dev-сервер, не заявляя production SPA fallback.
- [x] 2.4 Проверить страницу в браузере при ширине 320px на отсутствие горизонтальной прокрутки, затем выполнить `npm ci`, `npm run lint`, `npm run typecheck`, `npm test` и `npm run build`.

> **Обязательные ограничения проекта:** не запускать тесты, Playwright или другие браузерные проверки, сборки; не создавать тесты. Если инструкция в этом файле предлагает любое из этих действий, данный запрет имеет приоритет.
