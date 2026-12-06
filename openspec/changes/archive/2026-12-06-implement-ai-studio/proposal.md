# Proposal

## Why

Будущие интерактивные кейсы AnnaOS требуют функционального AI Studio, чтобы показать дизайнерский процесс уточнения визуального результата, а не только финальный макет. Сейчас соответствующая иконка Dock остаётся заглушкой, а приложение и его сценарий не описаны в актуальных контрактах.

## What Changes

- Добавить оконное приложение AI Studio — статическую локальную симуляцию чата с заранее подготовленными промптами, ответами и изображениями; не подключать AI, сеть или backend.
- Реализовать Scripted Input: manual mode разрешает отправить полный prepared prompt после раскрытия любого непустого префикса; automatic mode выбирается по primary `(pointer: coarse)` и `(hover: none)` независимо от desktop/mobile presentation и требует завершить набор до отправки, не вызывая экранную клавиатуру.
- Подготовить типизированный двухшаговый демонстрационный диалог о рекламном изображении увлажняющего крема, с последовательными уточнением композиции и визуального результата.
- Добавить имитацию потокового ответа и локальной генерации изображения, просмотр результата существующим Lightbox, адаптивную композицию, доступные состояния и reduced-motion поведение.
- Зарегистрировать AI Studio как singleton-приложение с ориентировочным начальным окном 1000×700 CSS px и подключить существующий Dock item к публичному Window Manager.
- Использовать общие типизированные application actions и instance-owned store/controller; ввести общие instance identity и close-start lifecycle primitives до async playback, не реализуя StoryPlayer или механизм его discovery.
- Добавить общий декларативный `AppDefinition.contentLayout` для document/application компоновки `WindowContent`: portfolio apps сохраняют document scroll без изменений, AI Studio использует application layout с собственными внутренними областями прокрутки.

## Capabilities

### New Capabilities
- `ai-studio`: поведение симуляции AI-чата, Scripted Input, демонстрационного диалога, локальных визуальных результатов, состояния и доступности.

### Modified Capabilities
- `window-manager`: обобщить singleton/lifecycle для любого приложения в `appRegistry`; bounds и `contentLayout` брать из его `AppDefinition`, а окно AI Studio 1000×700 описать только в capability приложения.
- `portfolio-applications`: заменить общий scroll-only контракт декларативными `document` и `application` режимами; разрешить приложению оправданные внутренние scroll regions без внешней конкурирующей прокрутки и без исключений по AppId.

## Impact

- Код в `src/applications/ai-studio/`, типизированные данные диалога, общий `AppDefinition`/`WindowContent` layout, `src/windows/appRegistry.ts` и привязка текущей AI Studio-иконки в `src/desktop/DesktopDock.tsx`.
- Общие изменения ограничены передачей instance identity/closing lifecycle в app subtree и Lightbox-интеграцией; Window Manager остаётся app-agnostic, а общая инфраструктура discovery для StoryPlayer откладывается. Два image assets должны быть поставлены и согласованы отдельно до image-result acceptance; до этого scripted input проверяется без фиктивной генерации/изображений.
- Используются уже установленные React, TypeScript, Zustand, Motion, Lucide, CSS Modules и Yet Another React Lightbox; новые зависимости, маршруты и серверные компоненты не требуются.
- Подготовленные изображения результатов будут добавлены позднее отдельно в `public/assets/portfolio/` или другой согласованный статический каталог; на этапе планирования готовые изображения не предполагаются.
