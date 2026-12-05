# Spec Delta

## MODIFIED Requirements

### Requirement: Root route opens AnnaOS immediately
При открытии корневого маршрута приложение SHALL сохранять `IntroPage` точкой входа и SHALL немедленно показывать через неё рабочий стол AnnaOS без искусственной задержки, дополнительных экранов и анимаций. `IntroPage` SHALL оставаться архитектурным местом подключения будущего Three.js-вступления; Three.js на этом этапе SHALL NOT загружаться.

#### Scenario: First visit to root
- **WHEN** пользователь открывает `/`
- **THEN** `IntroPage` сразу рендерит рабочий стол AnnaOS с названием проекта

#### Scenario: Intro placeholder
- **WHEN** приложение показывает точку входа Intro на этом этапе
- **THEN** IntroPage остаётся точкой входа, немедленно рендерит desktop без перехода на дополнительный экран и без загрузки WebGL-сцены

## REMOVED Requirements

### Requirement: Minimal AnnaOS page excludes future desktop features
**Reason**: Содержимое bootstrap-заглушки заменяется согласованным визуальным рабочим столом; IntroPage сохраняется как его точка входа и будущая точка интеграции Three.js.
**Migration**: Сохранить IntroPage на `/` и рендерить desktop немедленно, сохраняя отсутствие менеджера окон, содержимого приложений и интерактивных кейсов.

### Requirement: Entry page remains usable on narrow screens
**Reason**: Требование привязано к минимальной bootstrap-странице, которой больше нет на корневом маршруте.
**Migration**: Использовать новое требование `desktop-shell` об адаптации рабочего стола для ширины 390px и 320px.
