# Proposal

## Why

Dock AnnaOS пока состоит из декоративных `span`-заглушек: он не даёт непрерывного отклика на точный указатель и не связан с жизненным циклом приложений. После технического MVP можно оживить эту заметную часть desktop, не меняя измеряемую рабочую область и не создавая параллельное состояние окон.

## What Changes

- Добавить непрерывное расстояние-зависимое увеличение иконок на устройствах с точным hover-указателем, используя установленную Motion.
- Сохранить фиксированную геометрию layout slots и Dock; расширение, масштабирование и раздвижение выполнять на независимом визуальном слое, не влияя на workspace/window bounds.
- Добавить скромные названия при hover/focus, feedback нажатия, bounce только для реального запуска и индикаторы состояния зарегистрированных приложений.
- Подготовить Dock item к связи с типизированным `AppId` и использовать публичные действия существующего Zustand Window Manager. Не добавлять приложения в реестр ради проверки.
- Оставить существующий ряд из шести placeholders и его порядок. Пока Photoshop, Illustrator, InDesign, Figma, AI Studio и PDF Reader не зарегистрированы, они остаются доступными для восприятия как inert placeholders, не открывают пустые окна и не показывают запущенное состояние.
- Сохранять Dock видимым в отдельной системной строке и на mobile home, и при открытом приложении в Mobile App Mode; magnification в Mobile App Mode остаётся выключенным. Окно приложения по-прежнему ограничено `.workspace`, Dock не перекрывает контент и не меняет измеряемую геометрию.
- Не менять существующие контракты Boot Sequence и prerender/hydration; отдельная доработка keyboard/touch accessibility и reduced-motion не входит в этот change.
- Не добавлять зависимости, не реализовывать новые приложения и не перестраивать Window Manager.

## Capabilities

### New Capabilities

### Modified Capabilities
- `desktop-shell`: изменить контракт Dock с исключительно декоративных заглушек на стабильный layout с pointer magnification, запуском зарегистрированных приложений и инертными placeholders.

## Impact

- Код в будущем Apply: `src/desktop/DesktopDock.tsx`, `DesktopDock.module.css` и при необходимости небольшой адаптер/тип рядом с Dock; использовать `src/windows/appRegistry.ts` и публичные actions из `src/windows/windowStore.ts`.
- Геометрия `Desktop.workspace`, `react-use-measure`, Zustand geometry, `WindowManager` и `IntroPage` остаётся неизменной; меняется только visibility Dock в `Desktop` Mobile App Mode.
- Используется уже установленная `motion` (`motion/react`); новые зависимости не требуются.
- Крупные направления после MVP фиксируются отдельно в `PLAN.md`; они не входят в этот change.
