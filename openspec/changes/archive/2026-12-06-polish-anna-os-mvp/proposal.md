# Proposal

## Why

Технический MVP уже включает рабочий Desktop Shell, Window Manager, четыре portfolio-приложения и GitHub Pages workflow. Root-вход пока не имеет согласованного визуального boot sequence, начальные окна меньше желаемых для комфортного просмотра, а вложенные URL не представлены полными статическими документами. Это мешает первой сессии, прямым переходам по проектам и доступу краулеров к содержимому. Этап 05 устраняет эти пробелы без начала будущих функций AnnaOS.

## What Changes

- Добавить root-only вступление AnnaOS с обязательной последовательностью: знак/маскот, декоративная анимированная полоска, приветствие, плавное появление Desktop и системной панели, stagger-появление четырёх ярлыков, затем маскота и Dock. Целевая длительность 2,5–4 секунды; skip, keyboard access, reduced motion и однократный показ в пределах вкладки обязательны.
- Увеличить desktop-ориентиры `defaultSize`: About 900×700, Works 1100×700, Contacts 650×480, Resume 1000×700 CSS px. Сохранять существующие механизмы bounds, drag, resize, maximize/minimize/restore и пользовательскую геометрию; мобильное представление остаётся полноэкранным между системными зонами.
- Перевести текущий React Router Data Mode на React Router 7 Framework Mode и route modules, включить статическую генерацию всех публичных маршрутов и slug проектов, согласовать Vite base `/anna-os/`, Router basename `/anna-os` и публичные URL. Настроить `ssr: false`, статические данные для навигации и отдельную настоящую `404.html`; не использовать автоматически создаваемый SPA fallback как 404.
- Сохранить полезный семантический root HTML без JavaScript и гидратировать согласованный root-вариант Boot/Desktop без вспышки standalone-страницы, потери навигации или повторного монтирования Desktop Shell/Window Manager.
- Добавить маршрутные metadata, Open Graph/Twitter Cards, доступные favicon/OG images при наличии материалов, JSON-LD, sitemap и необязательный `llms.txt` из общей конфигурации и канонического контента. Использовать корректные language/heading/alt semantics, абсолютные canonical URL с одной политикой завершающего слеша, per-page demo-status и исключение demo URL из sitemap.
- Добавить ограниченный статический performance-аудит, не проводя преждевременную оптимизацию и не вводя зависимости без обоснования.
- Сохранить существующий GitHub Actions workflow и добавить обязательные этапы пользовательского commit/push, успешной CI-сборки и публикации, пользовательской проверки production URL и окончательной приёмки. Агент не запускает deployment.

## Capabilities

### New Capabilities
- `boot-sequence`: конкретное, доступное и пропускаемое вступление при входе на корневой маршрут.
- `search-discovery`: достоверные metadata, structured data и crawler-представления с безопасной политикой demo-контента.

### Modified Capabilities
- `application-entry`: Framework Mode, статические документы, прямые URL, root hydration и настоящая 404.
- `window-manager`: увеличенные desktop-ориентиры начальной геометрии при сохранении lifecycle и ограничений рабочей области.
- `portfolio-content`: общий источник данных и статусов для страниц, metadata, JSON-LD и sitemap, включая документированное подтверждение demo-записей.

## Impact

- Затрагиваются React Router entry points/route modules, Window Manager registry, portfolio views/content, document metadata, Vite/React Router configuration, `package.json`/lockfile и существующий `.github/workflows/deploy.yml`.
- Предлагаемый dependency change: прямой `react-router@7.18.7` вместо `react-router-dom`; `@react-router/dev@7.18.7` как devDependency и Vite plugin; добавить прямую `@react-router/node@7.18.7`, необходимую для build-time prerender даже при `ssr: false`. Эта build-time зависимость не означает production server runtime и не меняет статический GitHub Pages deployment. Сохранять Vite 8, React 19 и Node.js 26; до Apply зависимости не устанавливать.
- Сохранить `npm run dev`, `npm run lint` и `npm run typecheck`; typecheck должен предварительно генерировать Framework route types.
- Deployment остаётся статическим на GitHub Pages. Подкаталог GitHub Pages не даёт проекту владения `robots.txt` в корне `znp8b.github.io`; demo-индексация ограничивается HTML robots meta. `noindex` не является конфиденциальностью или гарантированным запретом всех краулеров; `llms.txt` не является обязательным стандартом или гарантией доступности сайта для ИИ.
