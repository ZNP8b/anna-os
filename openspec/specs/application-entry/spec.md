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
