# application-entry Specification

## Purpose

Определяет начальную точку входа AnnaOS и поведение базовых маршрутов, чтобы приложение запускалось как доступная веб-страница до реализации desktop и приложений.

## Requirements

### Requirement: Root route opens AnnaOS immediately
При открытии корневого маршрута приложение SHALL показывать prerendered root-вариант Boot Sequence или Desktop согласно политике вкладки, без промежуточной вспышки standalone-страницы. Начальный HTML SHALL содержать видимый заголовок, полезное описание и работающие ссылки на статические разделы; это содержимое не должно быть скрытым текстом только для crawler. При отключённом JavaScript полезное описание и навигация остаются доступными. Boot/Desktop presentation SHALL переключаться без размонтирования и повторного монтирования Desktop Shell или Window Manager. Intro SHALL оставаться местом подключения возможного будущего 3D-вступления; Three.js на этом этапе SHALL NOT загружаться.

#### Scenario: First visit to root
- **WHEN** пользователь впервые открывает `/` в текущей вкладке
- **THEN** начальный HTML содержит название AnnaOS, полезное описание и рабочую навигацию, а клиент показывает согласованное вступление до существующего Desktop без вспышки standalone page

#### Scenario: Intro placeholder
- **WHEN** приложение показывает точку входа Intro на этом этапе
- **THEN** Intro остаётся местом будущего 3D-вступления, не загружает WebGL-сцену, гидратирует согласованную структуру и после завершения или пропуска открывает тот же экземпляр Desktop Shell и Window Manager

### Requirement: Basic portfolio routes support direct navigation
Приложение SHALL обрабатывать маршруты `/`, `/about`, `/resume`, `/works`, `/works/:slug` и `/contacts` при прямом открытии, обновлении страницы и переходах назад/вперёд. Каждый известный публичный маршрут SHALL быть представлен самостоятельным статическим HTML-документом с содержимым до выполнения клиентского JavaScript. Portfolio-маршруты SHALL показывать содержимое тех же portfolio-компонентов и данных, что используются в AnnaOS, без запуска оконного экземпляра; URL SHALL соответствовать текущему разделу или проекту. Публикация под base path SHALL сохранять корректность маршрутов, ресурсов и внутренних ссылок.

#### Scenario: Direct visit to portfolio route
- **WHEN** посетитель напрямую открывает или обновляет `/about`, `/resume`, `/works` либо `/contacts`
- **THEN** хостинг возвращает самостоятельный статический документ, а содержимое соответствующего приложения отображается как страница с доступной навигацией

#### Scenario: Direct visit to reserved route
- **WHEN** пользователь напрямую открывает или обновляет `/resume` либо `/works`
- **THEN** приложение показывает соответствующее содержимое резюме или каталога работ, а не заглушку, пустую страницу или ошибку загрузки

#### Scenario: Direct visit to project case
- **WHEN** посетитель напрямую открывает `/works/:slug` для существующего проекта
- **THEN** статический документ содержит соответствующий кейс проекта с переходом обратно к каталогу

#### Scenario: Unknown project slug
- **WHEN** посетитель открывает `/works/:slug`, для которого нет проекта в источнике контента
- **THEN** отображается доступная not-found страница с переходом к каталогу работ

#### Scenario: Browser history navigation
- **WHEN** посетитель переходит между portfolio-маршрутами и использует навигацию назад или вперёд браузера
- **THEN** отображаемое содержимое соответствует текущему URL

### Requirement: Unknown routes show a not-found page
Для неизвестного маршрута, включая маршрут неизвестного проекта, приложение SHALL показывать страницу 404 с доступной ссылкой на главную страницу или каталог работ; deployment SHALL возвращать отдельный статический `404.html` с этой страницей.

#### Scenario: Open an unknown route
- **WHEN** пользователь открывает маршрут, отличный от поддерживаемых portfolio-маршрутов
- **THEN** приложение показывает 404 с доступной ссылкой на `/` и, для ошибочного адреса проекта, на `/works`

### Requirement: Framework Mode works on a fully static host
Маршруты SHALL использовать React Router 7 Framework Mode route modules. Для статической публикации SHALL быть явно задано `ssr: false`, prerender SHALL охватывать все фиксированные публичные URL и существующие slug из канонического источника, а route discovery SHALL использовать initial manifest, не требующий endpoint сервера. Все созданные Framework статические route data files, необходимые для клиентской навигации, SHALL публиковаться вместе с HTML и ресурсами под deployment base path.

#### Scenario: Prerender all public URLs
- **WHEN** создаётся статическая публикация сайта
- **THEN** HTML генерируется для `/`, `/about`, `/resume`, `/works`, `/contacts` и каждого существующего `/works/:slug`, но не для отсутствующего проекта

#### Scenario: Static route discovery and data
- **WHEN** посетитель перемещается между статическими маршрутами на GitHub Pages
- **THEN** route discovery не требует серверного manifest endpoint, а необходимые HTML/data/assets находятся по URL, согласованным с `/anna-os/`

### Requirement: Unknown routes are served from a true static 404 document
Публикация SHALL содержать самостоятельный `404.html` из prerendered not-found document. При basename `/anna-os` HTML и route data SHALL располагаться относительно корня GitHub Pages artifact, без дополнительного физического каталога `anna-os/`. Отсутствие источника SHALL прерывать build. `404.html` SHALL NOT быть SPA fallback; GitHub Pages SHALL отвечать HTTP 404 без redirect/hash workaround.

#### Scenario: Open an unknown static URL
- **WHEN** пользователь открывает неизвестный URL на GitHub Pages
- **THEN** хостинг возвращает отдельный `404.html` с переходом на `/` и/или `/works`, сохраняя HTTP 404 status

### Requirement: Standalone portfolio routes share a minimal AnnaOS layout
Standalone portfolio-страницы SHALL использовать общий минималистичный layout с идентичностью AnnaOS, навигацией между portfolio-разделами и доступным переходом к `/` для возвращения в интерактивную ОС.

#### Scenario: Navigate from a standalone page
- **WHEN** посетитель находится на standalone portfolio-странице
- **THEN** он может перейти к другим разделам портфолио или вернуться по ссылке в интерактивную AnnaOS

#### Scenario: Share a project link
- **WHEN** посетитель открывает или передаёт ссылку `/works/:slug`
- **THEN** адрес однозначно открывает соответствующий кейс в standalone layout

### Requirement: Application registration remains extensible
Регистрация оконных приложений SHALL иметь единую типизированную точку для ID, оконных метаданных и компонента приложения.

#### Scenario: Register a future application
- **WHEN** в AnnaOS добавляется новое оконное приложение
- **THEN** его ID, оконные метаданные и компонент добавляются в единую регистрацию без изменения Window Manager

### Requirement: Window Manager stays application-agnostic
Window Manager SHALL использовать зарегистрированный AppId через существующий API и управлять жизненным циклом/представлением окна без знания внутреннего содержимого приложения или ветвлений по конкретным приложениям.

#### Scenario: Programmatically open a registered application
- **WHEN** код AnnaOS открывает зарегистрированное приложение программно
- **THEN** он использует публичное Zustand-действие Window Manager API и не зависит от внутреннего содержимого приложения

### Requirement: Future applications have no portfolio routing obligation
Приложения, не являющиеся частью портфолио, SHALL NOT быть обязаны иметь прямой URL, использовать portfolio data или отображаться как desktop tile.

#### Scenario: Add an application outside the portfolio
- **WHEN** в AnnaOS добавляется редактор, файловое или другое непрямое portfolio-приложение
- **THEN** оно может работать как оконное приложение без добавления portfolio-маршрута или portfolio-модели
