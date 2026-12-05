# application-entry Specification

## Purpose

Определяет начальную точку входа AnnaOS и поведение базовых маршрутов, чтобы приложение запускалось как доступная веб-страница до реализации desktop и приложений.

## Requirements

### Requirement: Root route opens AnnaOS immediately
При открытии корневого маршрута приложение SHALL показывать минимальную страницу AnnaOS без искусственной задержки и без обязательного прохождения анимации вступления.

#### Scenario: First visit to root
- **WHEN** пользователь открывает `/`
- **THEN** он сразу видит минимальную страницу AnnaOS с названием проекта

#### Scenario: Intro placeholder
- **WHEN** приложение показывает точку входа Intro на этом этапе
- **THEN** Intro является немедленной заглушкой и передаёт пользователя к минимальной странице без загрузки WebGL-сцены

### Requirement: Minimal AnnaOS page excludes future desktop features
Страница bootstrap SHALL содержать только минимальное представление AnnaOS и SHALL NOT изображать реализованными рабочий стол, менеджер окон, приложения или интерактивные кейсы.

#### Scenario: Bootstrap scope
- **WHEN** пользователь открывает страницу AnnaOS на этапе bootstrap
- **THEN** страница не предлагает не реализованные действия рабочего стола, окон, приложений или кейсов

### Requirement: Basic portfolio routes support direct navigation
Приложение SHALL обрабатывать маршруты `/`, `/resume` и `/works` при прямом открытии и обновлении страницы; маршруты `/resume` и `/works` на этапе bootstrap SHALL показывать явные заглушки вместо незаявленной функциональности.

#### Scenario: Direct visit to reserved route
- **WHEN** пользователь напрямую открывает или обновляет `/resume` либо `/works`
- **THEN** приложение показывает соответствующую заглушку, а не пустую страницу или ошибку загрузки приложения

#### Scenario: Browser history navigation
- **WHEN** пользователь переходит между базовыми маршрутами и использует навигацию назад или вперёд браузера
- **THEN** отображаемое содержимое соответствует текущему URL

### Requirement: Unknown routes show a not-found page
Для неизвестного маршрута приложение SHALL показывать страницу 404 с доступной ссылкой на главную страницу.

#### Scenario: Open an unknown route
- **WHEN** пользователь открывает маршрут, отличный от `/`, `/resume` и `/works`
- **THEN** приложение показывает страницу 404 и ссылку, ведущую на `/`

### Requirement: Entry page remains usable on narrow screens
Минимальная страница AnnaOS SHALL оставаться читаемой на узком мобильном viewport без горизонтальной прокрутки.

#### Scenario: Narrow viewport
- **WHEN** пользователь открывает страницу при ширине viewport 320 CSS-пикселей
- **THEN** основное содержимое остаётся доступным без горизонтальной прокрутки
