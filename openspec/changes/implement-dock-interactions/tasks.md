# Tasks

Зависимости и границы Apply: блоки реализации 1, 3, 4, 5 и 6 выполняются в отдельных Apply-сессиях строго по порядку. Блок 2 — обязательный пользовательский gate, не Apply. Блок 3 начинается только после успешной промежуточной визуальной приёмки блока 1; блок 4 — после Window Manager integration блока 3.

## 1. Dock Magnification Effect — отдельный Apply

- [x] 1.1 Разделить Dock на неподвижные layout slots с неизменными измеряемыми размерами/положением и трансформируемые кнопки/hit targets; сохранить базовые размеры, порядок, позицию и границы внешней панели. Все видимые и интерактивные части элемента должны следовать одному transform. Статически проверить, что magnification не меняет измеряемые узлы Desktop/workspace.
- [x] 1.2 Добавить Motion Values координат точного указателя и distance falloff для всех шести placeholders. Сглаживать размеры и вычислять смещения соседей из текущих сглаженных размеров, сохраняя зазоры и нижнюю линию на каждом кадре без собственного animation loop, React state/store для pointermove или изменения tracks.
- [x] 1.3 Поддержать общую interaction region Dock и трансформированных кнопок, включая визуальные выступы; избежать сброса при переходах между иконками. Обработать фактический выход из общей области, `pointercancel`, потерю pointer/interactivity и inert переход безопасным плавным сбросом.
- [x] 1.4 Настроить локальные параметры базового размера, peak scale, радиуса и spring из `design.md`; проверить стабильную layout-геометрию и отсутствие новой зависимости статическим review.

## 2. Intermediate Visual Acceptance — обязательный пользовательский gate

- [x] 2.1 Остановиться после блока 1 и предоставить Dock для промежуточной пользовательской визуальной приёмки: magnification/falloff, hit target на увеличенной области, раздвижение без скачков, pointer transitions, зазоры, нижняя линия и отсутствие сдвига workspace/окон.
- [x] 2.2 Не начинать Window Manager integration до пользовательского подтверждения визуальной приёмки; согласованные поправки к magnification выполнить отдельным Apply и повторно предъявить на review.

## 3. Window Manager Integration — отдельный Apply после gate 2

- [x] 3.1 Представить Dock как отдельный типизированный список отображения с необязательной ссылкой на `AppId`; разрешать метаданные только через `appRegistry`, не создавать вторичный реестр окон. Сохранить текущие шесть placeholders, их порядок и доступные информационные имена; не сопоставлять их с About/Works/Contacts/Resume.
- [x] 3.2 Подключить зарегистрированный Dock item к существующему публичному `open` (или эквивалентному публичному action) и читать состояние из узкого Zustand selector. Статическим review подтвердить singleton open, activate, restore и отсутствие Dock store/геометрических actions.
- [x] 3.3 Оставить незарегистрированные приложения не запускающими окна и не показывающими running state; не регистрировать фиктивные приложения для проверки. Убедиться, что интеграция готова к явной привязке реального будущего AppDefinition к соответствующему slot.

## 4. Dependent Visual Interaction Polish — отдельный Apply после блока 3

- [x] 4.1 Добавить информационные tooltip для всех шести Dock items, включая placeholders; зарегистрированное имя разрешать из `appRegistry`. Tooltip и focus indicator должны следовать за трансформированной кнопкой и безопасно позиционироваться внутри viewport.
- [x] 4.2 Добавить pressed feedback и производное состояние open/active/minimized для связанного зарегистрированного приложения с running indicator, привязанным к визуальному слою. Для placeholders не показывать ложный индикатор.
- [x] 4.3 Добавить короткий bounce только при фактическом открытии закрытого зарегистрированного приложения; исключить placeholders, повторную активацию и восстановление из bounce. Статически проверить условия перехода lifecycle.
- [x] 4.4 Зафиксировать, что пользовательская проверка запуска, активации, восстановления, running indicator и bounce будет возможна после подключения первого функционального Dock-приложения. Не добавлять фиктивные приложения ради этого review.

## 5. Accessibility & Compatibility — отдельный Apply после блока 4

- [ ] 5.1 Обеспечить семантические кнопки, понятные доступные имена и keyboard activation для функциональных items, доступные информационные имена placeholders, keyboard-focus tooltip и touch feedback. Проверить семантику, focus, inert/disabled поведение и Enter/Space статическим review; доступность не зависит от tooltip.
- [ ] 5.2 Отключить magnification и bounce для coarse/touch pointer и при `prefers-reduced-motion`, оставив функциональность и различимые немоциональные состояния. Проверить pointerType/capability и reduced-motion условия статическим review.
- [ ] 5.3 Синхронизировать интерактивность и `inert`/ARIA Dock с существующим Boot state, сохранив `data-boot-part="dock"` и появление Dock. Проверить детерминированные initial values, SSR-safe event-only DOM access и отсутствие изменений React-дерева до hydration статическим review.
- [ ] 5.4 Сохранить скрытие Dock в Mobile App Mode и ограничивать magnification/tooltip, когда эффект не помещается в viewport. Статически проверить, что Dock остаётся вне `.workspace`/`react-use-measure`, не меняет window bounds, maximize, SystemBar, mobile geometry или горизонтальный overflow.

## 6. Final Review — отдельный Apply

- [ ] 6.1 Выполнить разрешённые проверки `npm run lint`, `npm run typecheck`, `openspec validate implement-dock-interactions` и `git diff --check`; зафиксировать результаты. Не запускать тесты, сборки, Playwright, браузерную автоматизацию или deployment.
- [ ] 6.2 Подготовить чек-лист финальной пользовательской визуальной и функциональной приёмки: magnification/hit targets, workspace и максимизированные окна, tooltips и состояния Dock, keyboard/touch/reduced motion, мобильный режим, Boot Sequence, а для первого функционального приложения — запуск/активация/восстановление/running indicator/bounce. Пользовательская приёмка обязательна; после неё остановить change и не архивировать без отдельного запроса.
