# application-entry Specification

## Purpose

Определяет начальную точку входа AnnaOS и поведение базовых маршрутов, чтобы приложение запускалось как доступная веб-страница до реализации desktop и приложений.

## Requirements

### Requirement: Root route opens AnnaOS immediately
При открытии корневого маршрута приложение SHALL сохранять `IntroPage` точкой входа и SHALL немедленно показывать через неё рабочий стол AnnaOS без искусственной задержки, дополнительных экранов и анимаций. `IntroPage` SHALL оставаться архитектурным местом подключения будущего Three.js-вступления; Three.js на этом этапе SHALL NOT загружаться.

#### Scenario: First visit to root
- **WHEN** пользователь открывает `/`
- **THEN** `IntroPage` сразу рендерит рабочий стол AnnaOS с названием проекта

#### Scenario: Intro placeholder
- **WHEN** приложение показывает точку входа Intro на этом этапе
- **THEN** IntroPage остаётся точкой входа, немедленно рендерит desktop без перехода на дополнительный экран и без загрузки WebGL-сцены

### Requirement: Basic portfolio routes support direct navigation
Приложение SHALL обрабатывать маршруты `/`, `/about`, `/resume`, `/works`, `/works/:slug` и `/contacts` при прямом открытии и обновлении страницы. Portfolio-маршруты SHALL показывать содержимое тех же portfolio-компонентов и данных, что используются в AnnaOS, без запуска оконного экземпляра; URL SHALL соответствовать текущему разделу или проекту.

#### Scenario: Direct visit to portfolio route
- **WHEN** посетитель напрямую открывает или обновляет `/about`, `/resume`, `/works` либо `/contacts`
- **THEN** соответствующее содержимое приложения отображается как самостоятельная страница с доступной навигацией

#### Scenario: Direct visit to reserved route
- **WHEN** пользователь напрямую открывает или обновляет `/resume` либо `/works`
- **THEN** приложение показывает соответствующее содержимое резюме или каталога работ, а не заглушку, пустую страницу или ошибку загрузки

#### Scenario: Direct visit to project case
- **WHEN** посетитель напрямую открывает `/works/:slug` для существующего проекта
- **THEN** отображается соответствующий кейс проекта с переходом обратно к каталогу

#### Scenario: Unknown project slug
- **WHEN** посетитель открывает `/works/:slug`, для которого нет проекта в источнике контента
- **THEN** отображается доступная страница 404 с переходом к каталогу работ

#### Scenario: Browser history navigation
- **WHEN** посетитель переходит между portfolio-маршрутами и использует навигацию назад или вперёд браузера
- **THEN** отображаемое содержимое соответствует текущему URL

### Requirement: Unknown routes show a not-found page
Для неизвестного маршрута, включая маршрут неизвестного проекта, приложение SHALL показывать страницу 404 с доступной ссылкой на главную страницу или каталог работ.

#### Scenario: Open an unknown route
- **WHEN** пользователь открывает маршрут, отличный от поддерживаемых portfolio-маршрутов
- **THEN** приложение показывает 404 с доступной ссылкой на `/` и, для ошибочного адреса проекта, на `/works`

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
