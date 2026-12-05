# Design

## Context

`Desktop` компонует `SystemBar` и `.workspace` с grid-строками плиток, свободной областью с маскотом и Dock. `DesktopIcons` сейчас представлены неинтерактивными `div`; слоя окон нет. Рабочая область использует динамический viewport, safe-area и shell breakpoints 900/560px. Стек приложения — React 19.3.1, TypeScript 6.0.3, Vite 8.4.1. См. `proposal.md` и delta-specs.

Утверждённый стек окна уже установлен: Zustand 5.1.0, react-rnd 10.5.3, Motion 15.0.1, react-use-measure 2.1.7, usehooks-ts 3.1.1, lucide-react 1.88.0 и clsx 2.1.1. Текущая сессия использует Node 24.13.1, в то время как `.nvmrc` и package `engines` требуют Node 26; npm завершил установку без обхода ограничений, выдав engine warnings. Перед Apply использовать Node 26.

## Goals / Non-Goals

**Goals**
- Минимизировать собственные механизмы низкого уровня, делегируя общие задачи выбранным библиотекам.
- Дать одному приложению стабильную идентичность и модель состояния во всех размерах экрана.
- Сохранить утверждённую композицию Desktop Shell, четыре основных плитки и шесть Dock-заглушек.
- Открыть Window Manager будущему StoryPlayer через публичные действия Zustand без event bus.

**Non-Goals**
- Реальные данные/функции портфолио, URL-синхронизация окон, persistence, дополнительная панель задач, snap layouts.
- WinBox, Three.js, GSAP, backend, виртуальная FS, сценарный движок, система плагинов.

## Decisions

### Zustand store — единая модель жизненного цикла

Использовать типизированный Zustand store (`create` API) с `AppId = about | works | contacts | resume`; store не зависит от React-компонентного дерева и доступен через hook/selectors в React и `getState()` вне React. Состояние содержит данные экземпляров (какие приложения открыты, `activeAppId`, стабильный порядок наложения, normal desktop bounds, minimize/maximize) и последний измеренный `workspaceSize`, необходимый как вход store-действий для cascade/clamp и adaptive transitions. Layout mode выводится из размеров селектором и не дублируется отдельным флагом. Значения вроде активной CSS-классификации, видимости Dock в mobile mode и фактического mobile frame rect вычисляются presentation-логикой, а не копируются как независимые данные.

Store-действия: `open`, `activate`, `close`, `minimize`, `restore`, `toggleMaximize`, `move`, `resize`, `setWorkspaceSize` и mobile `returnToDesktop`. Повторный `open` фокусирует имеющийся экземпляр и снимает minimize; duplicate instance не создаётся. При изменении `workspaceSize` store корректирует bounds и, если режим пересёк порог, выполняет явный переход между active/home состояниями без изменения normal geometry/maximize. При закрытии/сворачивании активного окна desktop выбирает верхнее видимое по z-order; без видимых окон `activeAppId` становится `null`. В mobile `returnToDesktop` сворачивает foreground app и переводит presentation на домашний экран, не открывая следующее скрытое приложение автоматически. `close` освобождает приложение и выбирает следующую foreground app только по правилам текущего режима. Публичные действия доступны, например, как `useWindowStore.getState().open(appId)`. Persistence middleware не добавлять.

Открытые экземпляры представлены данными и keyed React-деревьями отдельно: store не содержит JSX, компонентов, refs или DOM-элементов. Компоненты подписываются на минимальные селекторы (`activeAppId`, один конкретный instance, z-order); не подписывать каждое окно на весь store. Для стабильно вычисляемых коллекций использовать selector equality/`useShallow` по необходимости, а не строить общую selector-абстракцию заранее.

Свёрнутые окна и неактивные приложения в Mobile App Mode сохраняют смонтированный host, но становятся inert/недоступными. Фоновые desktop-окна остаются видимыми, могут принимать pointer activation и входят в предсказуемый keyboard/focus порядок.

### react-rnd отвечает за desktop механику и controlled geometry

Desktop renderer использует `<Rnd>` с controlled `position` и `size`, `bounds="parent"`/границей контейнера, заголовком через `dragHandleClassName`, `cancel` для кнопок/интерактивных элементов, `minWidth/minHeight`, размерами не более доступного контейнера и отключёнными drag/resize в mobile mode. Параметры React RND управляют pointer/touch drag, resize handles и границами; собственные Pointer Events, pointer capture и вычисления смещения не писать. Поскольку общий слой окон пропускает указательные события (`pointer-events: none`), resize handles обязаны явно переопределять это значение на `auto`, иначе указатель проходит сквозь handles.

Store обновляется на завершении drag (`onDragStop`) и resize (`onResizeStop`), а не на каждом кадре. Поскольку `Rnd` controlled-компоненту нужно получать промежуточную позицию/размер в ходе указательного жеста, адаптер окна держит краткоживущую interaction geometry локально и передаёт её в `Rnd` до завершения действия. При stop итоговый bounds фиксируется одним действием Zustand, после чего локальное переопределение очищается. Это ограничивает высокочастотные обновления одной оболочкой окна. Программные `move`/`resize` меняют store и сразу отражаются на controlled props; не создавать отдельный синхронизирующий DOM-механизм.

Начальная desktop-геометрия каскадируется по порядку открытия и ограничивается текущей измеренной областью; размеры по умолчанию увеличены: «Обо мне» 600×480, «Работы» 720×560, «Контакты» 540×440, «Резюме» 660×560 CSS px. При ограниченной рабочей области bounds зажимаются так, чтобы окно и заголовок оставались достижимыми. После изменения области нормальные bounds корректируются, не теряя заголовок/контролы. При maximize normal bounds остаются в store отдельно от временного frame на весь контейнер. Пользовательские resize handles выключены, пока окно maximized; пользователь сначала восстанавливает normal geometry. Программные `resize` обновляют normal bounds, сохраняя user-maximize flag, поэтому новое значение применяется после restore. Resize callback возвращает итоговые размеры и позицию; фиксировать обе величины атомарно.

Каждое открытие экземпляра получает уникальный `instanceId`; завершения Motion exit/minimize применяются только если instanceId и ожидаемая lifecycle revision всё ещё совпадают с текущей записью. Повторное открытие того же `AppId` во время close-exit отменяет закрытие и восстанавливает существующий экземпляр, не создавая дубль; уже запланированный callback старого exit не удаляет восстановленный экземпляр. Повторные close/minimize/restore/open во время анимации приводятся к последнему состоянию store; устаревшие завершения не меняют visibility, focus, z-order или состояние более новой операции. При закрытии мобильного приложения возвращать на home; не активировать автоматически другое приложение из фона.

В начале drag/resize окно запоминает `geometryRevision` текущего экземпляра. Пока жест активен, локальная interaction geometry используется только для визуального controlled значения и не записывается в store. Изменение workspace size либо программный move/resize/maximize/restore увеличивает revision и инвалидирует локальную геометрию; Rnd interaction отменяется/перемонтируется по revision, а старые stop callbacks игнорируются при несовпадении revision. Так изменение viewport или актуальная программная geometry не могут быть перезаписаны запоздалым stop callback.

**React 19 / StrictMode / refs:** `react-rnd@10.5.3` имеет peer support React/ReactDOM 16.3+; в lockfile выбраны `react-draggable@4.7.2` и `re-resizable@6.11.2`. React Draggable changelog 4.6.0 явно добавляет поддержку React 19 и nodeRef browser tests. React RND передаёт собственный ref в `react-draggable`; поэтому путь использования не должен требовать `findDOMNode`. В поставляемом `react-draggable` остаётся legacy fallback, который пытается обратиться к `ReactDOM.findDOMNode` только если `nodeRef` отсутствует (а в React 19 затем выбрасывает диагностическую ошибку). Статический просмотр установленного кода подтверждает передачу nodeRef из RND и отсутствие `findDOMNode` в runtime-файлах RND/re-resizable; совпадения в re-resizable относятся к его тестовому файлу. Это не заменяет будущую проверку интеракций в StrictMode, запрещённую на данном этапе.

### Один стабильный host содержимого, два визуальных режима

Измерять через `react-use-measure` внешний стабильный border-box `.workspace`, расположенный между системными зонами; не измерять окно приложения, содержимое workspace, Dock или flex/grid track, чьи размеры задаются текущим presentation mode. Размер `.workspace` задаётся shell grid независимо от содержимого и видимости Dock: мобильное приложение перекрывает/заполняет область как presentation, но не меняет измеряемый shell box и его строки. Поэтому смена режима или скрытие Dock не может изменить входные размеры и запустить обратное переключение. Окно и Dock не должны участвовать в sizing измеряемого контейнера. `react-use-measure` использует ResizeObserver и отдаёт размер после первого измерения (до него значения нулевые); не рассчитывать геометрию только от `window.innerWidth` и не создавать собственный ResizeObserver. Учитывать safe-area и динамическую высоту viewport через фактические размеры самого стабильного контейнера.

Режим выбирать по доступной ширине И высоте: предварительный ориентир Desktop Window Mode — измеряемая область не меньше 700×480 CSS px по обеим осям; если хотя бы одна ось меньше, использовать Mobile App Mode. Значение — рабочая точка для нескольких окон с минимальным размером около 360×280px и доступным заголовком, подлежащая ручной UX-приёмке; это не device classifier и не изменение shell CSS breakpoints 900/560px. Планшет, включая portrait, использует оконный режим, когда фактическая область достигает обоих порогов; компактный landscape viewport — mobile mode. Размер окна приложения не влияет на решение о режиме. При нулевом первом измерении безопасно показывать desktop home без оконной геометрии, не классифицируя это как измеренный mobile viewport; до валидного размера не создавать нулевые bounds. `usehooks-ts` предоставляет стандартные media-query hooks там, где поведение действительно описывается media capability; стабильное измерение workspace является источником истины для layout mode, user-agent не использовать.

Не переключать JSX приложения между `<DesktopWindow><App/></DesktopWindow>` и отдельным `<MobileWindow><App/></MobileWindow>` деревьями. Держать для каждого открытого `AppId` один keyed instance в стабильном window host и одну копию содержимого; сохранять тот же React RND host на обоих режимах, меняя лишь его controlled presentation geometry/props, CSS-класс, chrome и input capabilities. Одни и те же React parent/type/key для содержимого сохраняются; свёрнутые окна и неактивные приложения в Mobile App Mode остаются смонтированными, но получают `inert`, `aria-hidden` и исключение из Tab-порядка (или эквивалентное семантическое скрытие), чтобы сохранять локальное состояние и scroll без приёма ввода. Фоновые desktop-окна остаются видимыми и активируемыми. Закрываемое приложение удаляется только после короткой exit-анимации; до завершения выхода оно немедленно становится inert и теряет focus/доступность.

**Desktop Window Mode:** несколько окон одновременно видимы, перемещаются и ресайзятся, имеют focus/z-order, minimize/restore, пользовательский maximize и каскадные bounds. SystemBar и Dock постоянно доступны.

**Mobile App Mode:** отображается только активное приложение на доступной области `.workspace`; одно общее окно получает компактный header, действие «На рабочий стол» (minimize, сохранить экземпляр) и отдельное «Закрыть» (освободить экземпляр). Drag/resize/maximize недоступны; Dock скрыт до возврата на home. Home доступен и без закрытия приложения; плитки снова позволяют восстановить любое окно. Safe-area уже заложена в shell frame, dynamic viewport — в высоте workspace. Другие экземпляры не монтируются заново и не принимают ввод.

При смене layout mode не переписывать нормальные desktop bounds на mobile full-area rect. На входе в mobile renderer выдаёт override `{x:0,y:0,width:workspaceWidth,height:workspaceHeight}` только как presentation props. При возврате в desktop mode normal bounds ограничиваются новым рабочим прямоугольником, сохраняя максимально возможную позицию/размер. `isMaximized` — пользовательское состояние и сохраняется отдельно; mobile fullscreen — вынужденный режим представления и не включает/не сбрасывает maximize. Desktop restore возвращает normal bounds, mobile не показывает maximize control.

### Motion анимирует внутренний визуальный слой

Использовать `motion/react` и `AnimatePresence` для появления/исчезновения окна и коротких изменений состояния длительностью 150–250ms; внешний keyed Motion wrapper вокруг Rnd может анимировать opacity при mount/exit, а внутренний visual layer — небольшое оформление. Для minimize состояние/inert/focus меняются немедленно; только после opacity transition presentation host получает `hidden`, сохраняя React subtree смонтированным. Для restore host становится видимым до входного transition; Motion не определяет store lifecycle. `MotionConfig reducedMotion="user"` уважает системное предпочтение. Для reduced motion отключать крупные перемещения/scale и оставлять мгновенную смену либо ненавязчивую opacity. Hover/tap применяются к настоящим интерактивным плиткам/кнопкам, не к неинтерактивной области.

Внешний `<Rnd>` владеет только transform позиции/размера. Motion не применяется к самому Rnd-элементу и не управляет drag; Motion drag выключен. Motion wrapper вокруг Rnd меняет только opacity, не transform. Внутренний visual layer анимирует opacity (при необходимости маленький scale), не x/y position. Пока идёт выход, lifecycle/store и focus обновляются сразу; уходящий слой inert и не участвует в hit testing. При возвращении из mobile home анимация не меняет размеры/позицию либо stacking order. Анимации не блокируют команды, ввод или содержимое.

### Библиотеки и границы собственного кода

- Zustand: открытые экземпляры, активность, порядок, geometry, minimize/maximize, переходы и публичные программные действия.
- react-rnd (транзитивно react-draggable и re-resizable): pointer/touch drag, resize, handles/cancel, bounds, controlled geometry и min/max; не реализовывать эти низкоуровневые механизмы повторно.
- Motion: появление/выход/визуальные переходы и reduced motion; не реализовывать animation engine и не дублировать drag.
- react-use-measure: измерение доступной области; не писать собственный ResizeObserver.
- usehooks-ts: только подходящие стандартные hooks (включая media-query); не оборачивать всю библиотеку в собственный универсальный hook layer.
- lucide-react: tree-shakable системные SVG-иконки; авторский mascot и desktop SVG tiles остаются как есть.
- clsx: композиция условных CSS Module классов.

Самостоятельно реализовать только доменную логику AnnaOS (единичные экземпляры, z-order, lifecycle/focus, каскадная initial geometry и breakpoint correction), композицию стабильного содержимого, стили/адаптивный frame, fallback поведения при нулевом размере и демонстрационные представления без выдуманных персональных данных. Перемещение доступно указателем/касанием только за заголовок; resize — указателем/касанием через расширенные handles: не менее 24px по краям и 32px по углам, с контекстными системными resize cursors при наведении. Не добавлять клавиатурные режимы геометрии или отдельные move/resize controls. Не строить универсальные обёртки/плагины.

### Доступность не делегируется оконной библиотеке

Плитки и controls — настоящие `<button>` с видимым focus, localized accessible names и target минимум 44px. Lucide SVG обычно декоративны; доступное имя размещать на кнопке, а не дублировать на пиктограмме. Стандартная клавиатурная навигация и активация кнопок поддерживаются; отдельные клавиатурные режимы перемещения/изменения размера не реализуются. Desktop controls — три кнопки справа в заголовке: close, minimize и maximize/restore с постоянно видимыми понятными Lucide-пиктограммами. Mobile controls остаются отдельными действиями возврата на рабочий стол и close. Drag начинается только в заголовочной зоне, resize выполняется указателем/касанием через расширенные handles с контекстными resize cursors; отдельные controls move/resize не добавляются. Контролы окна доступны и в ограниченном viewport; скрытое окно не принимает focus/ввод. Окно не `dialog` и не trap-focus modal. При открытии фокус переносится в предсказуемое содержимое/заголовок; minimize/close возвращают на следующую видимую foreground app либо соответствующую плитку/home, с отдельной логикой desktop/mobile.

Свёрнутое приложение отмечается небольшим визуальным маркером на его desktop tile/home tile. Кнопка плитки остаётся единственным способом восстановить его; её локализованное accessible name сообщает, что экземпляр свёрнут. Dock остаётся полностью инертным.

### Текущие маршруты и shell сохраняются

`/` продолжает входить через `IntroPage`; `/resume`, `/works` и 404 остаются с текущим назначением. Оконное открытие не синхронизируется с history. Четыре плитки становятся кнопками; Dock сохраняет шесть текущих иконок-заглушек и только временно скрывается в Mobile App Mode. Авторские SVG плиток и mascot сохраняются.

## Risks / Trade-offs

- **React RND controlled interaction:** controlled position/size требуют корректного текущего значения во время жеста; локальная ephemeral geometry предотвращает глобальные set-вызовы на кадрах, но должна быть тщательно очищена/сведена в stop callbacks.
- **Resize ограничений:** resize слева/сверху одновременно сдвигает координаты. `onResizeStop` должен сохранить обе конечные координаты и размеры; bounds window/parent и пользовательские min/max не должны вытолкнуть заголовок из области.
- **Переключение адаптивного режима при resize окна:** изменяемые размеры window могут влиять на измеренный workspace только если меняется layout; не допускать циклов mode/geometry. Порог зависит от workspace, а не от окна.
- **Motion exit задерживает физическое unmount:** сразу сделать уходящее окно inert, убрать focus и отключить ввод; только DOM cleanup ждёт анимацию, а при reduced motion удаление почти немедленное.
- **Сохранение локального состояния требует сохранять экземпляры смонтированными:** скрывать неактивное содержимое семантически и визуально, а не conditionally unmount; исключить скрытые окна из accessibility tree.
- **Порог 700×480 является предварительной оценкой:** окончательная эргономика требует будущей ручной приёмки на viewport matrix; не классифицировать portrait планшеты автоматически как mobile.
- **Node environment mismatch resolved:** установка зависимостей первоначально выполнялась при Node 24.13.1 и вывела engine warnings; перед Apply сессия переключена на установленный Node 26.14.0, соответствующий `.nvmrc` и `engines`.
- **Доступность resize/drag:** React RND даёт pointer/touch механику; доступность обеспечивается клавиатурно-доступными оконными кнопками, видимым фокусом и touch targets. Перемещение и изменение размера с клавиатуры сознательно не входят в поведение.

## Dependencies and compatibility research

На дату подготовки установлены согласованные последние версии, exact-pinned в `package.json`. Peer ranges всех React UI-зависимостей допускают React 19. Vite 8.4.1 и `@vitejs/plugin-react` 6.3.1 требуют Node `^20.19.0 || >=22.12.0`; фактический Node 24.13.1 удовлетворяет Vite, но не package `engines` проекта и не jsdom 31 (который требует Node `^22.22.2 || ^24.15.0 || >=26.0.0`).

Официальные источники:
- [Zustand React store API](https://zustand.docs.pmnd.rs/reference/apis/create) и [selectors/useShallow](https://zustand.docs.pmnd.rs/learn/guides/prevent-rerenders-with-use-shallow).
- [react-rnd README/API](https://github.com/bokuweb/react-rnd#readme), [react-draggable README/nodeRef](https://github.com/react-grid-layout/react-draggable#readme), [react-draggable changelog](https://github.com/react-grid-layout/react-draggable/blob/master/CHANGELOG.md), [re-resizable API](https://github.com/bokuweb/re-resizable#readme).
- [Motion React AnimatePresence](https://motion.dev/docs/react-animate-presence), [Motion accessibility/reduced motion](https://motion.dev/docs/react-accessibility), [Motion component API](https://motion.dev/docs/react-motion-component).
- [react-use-measure README/API](https://github.com/pmndrs/react-use-measure#readme), [usehooks-ts useMediaQuery](https://usehooks-ts.com/react-hook/use-media-query).
- [Lucide React](https://lucide.dev/guide/packages/lucide-react), [Lucide accessibility](https://lucide.dev/guide/react/advanced/accessibility), [clsx README/API](https://github.com/lukeed/clsx#readme).

No WinBox, alternative drag library, overrides, `--force` or `--legacy-peer-deps` used.

## Migration Plan

Нет миграции данных и новых маршрутов. На Apply реализовать сначала store/types и общую геометрию; затем стабильный host и адаптивный frame на `react-rnd`; затем lifecycle/focus и Motion; интегрировать плитки/Dock и четыре демонстрационных содержимых; завершить статическим ревью. Внешний Desktop Shell не перепроектировать.

## Open Questions

Нет блокирующих продуктовых решений. Перед Apply нужна только штатная среда Node 26 (установка зависимостей была выполнена под Node 24.13.1 с engine warnings). Конкретные app demo layouts остаются деталями реализации в пределах этого контракта, не меняющими архитектуру.
