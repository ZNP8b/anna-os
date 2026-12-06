# window-manager Specification

## Purpose

Определяет единую модель экземпляров четырёх приложений AnnaOS и её desktop/mobile представления, включая оконную геометрию, жизненный цикл, доступность и переходы без потери локального состояния.

## Requirements

### Requirement: One application instance has one persistent React identity
Window Manager SHALL support any application registered in `appRegistry`, with at most one open instance per registered `AppId`. An instance SHALL preserve its local React state and scroll position across viewport changes and desktop/mobile presentation until the user closes it. Component, title, `contentLayout`, initial bounds and minimum size are supplied by that application's `AppDefinition`, not enumerated in the generic lifecycle contract.

#### Scenario: Open an application once
- **WHEN** пользователь открывает приложение с его доступного launcher
- **THEN** отображается зарегистрированное приложение с названием и persistent identity

#### Scenario: Reopen an existing instance
- **WHEN** пользователь повторно активирует уже открытое приложение, в том числе свёрнутое
- **THEN** активируется или восстанавливается тот же экземпляр, без второго экземпляра

#### Scenario: Preserve application state across layout changes
- **WHEN** размеры рабочей области переключают приложение между desktop и mobile presentation
- **THEN** локальное состояние React-содержимого и его scroll сохраняются без перемонтирования приложения

#### Scenario: Close releases the application instance
- **WHEN** пользователь начинает закрытие приложения и exit-анимация завершается без повторного открытия
- **THEN** экземпляр немедленно становится inert и прекращает принимать действия, после exit он удаляется, а его локальное состояние освобождается

#### Scenario: Reopen during close exit
- **WHEN** приложение повторно запускается до завершения close exit-анимации
- **THEN** Window Manager lifecycle revision отменяет устаревшее закрытие и восстанавливает тот же mounted instance; старый exit callback не удаляет его, а актуальный lifecycle signal вновь допускает действия без возобновления отменённых app-owned jobs

### Requirement: Window lifecycle and focus remain predictable
Открытые окна SHALL поддерживать активацию, порядок наложения, закрытие, сворачивание, восстановление, drag и resize. Пользовательское состояние maximize SHALL быть отдельным от принудительного mobile full-area presentation. При отсутствии видимого приложения фокус SHALL возвращаться к подходящей плитке рабочего стола или следующему видимому окну. Начальные desktop-ориентиры `defaultSize` SHALL составлять 900×700 CSS px для About, 1100×700 для Works, 650×480 для Contacts и 1000×700 для Resume. Фактические bounds SHALL ограничиваться доступной рабочей областью без перекрытия системной панели и Dock. Пользовательская геометрия открытого экземпляра SHALL сохраняться при активации, сворачивании и восстановлении; mobile presentation SHALL занимать полноэкранную область между системными зонами и SHALL NOT менять normal desktop bounds.

#### Scenario: Open and cascade desktop windows
- **WHEN** пользователь открывает разные приложения в Desktop Window Mode
- **THEN** каждое занимает отдельное окно с ориентиром About 900×700, Works 1100×700, Contacts 650×480 или Resume 1000×700 CSS px, ограниченным доступной рабочей областью, и предсказуемым каскадным смещением; последнее открытое окно активно и выше по порядку наложения

#### Scenario: Activate a background window
- **WHEN** пользователь активирует видимое окно на заднем плане
- **THEN** оно получает активность и поднимается выше остальных видимых окон

#### Scenario: Minimize an active desktop window
- **WHEN** пользователь сворачивает активное окно Desktop Window Mode
- **THEN** оно скрывается, сохраняя экземпляр, локальное состояние, scroll и геометрию; соответствующая desktop tile показывает ненавязчивый индикатор свёрнутого экземпляра, а фокус переходит к верхнему оставшемуся видимому окну или desktop tile

#### Scenario: Restore a minimized window
- **WHEN** пользователь запускает плитку свёрнутого приложения
- **THEN** исходный экземпляр становится видимым и активным с сохранением пользовательских normal bounds и состояния maximize, а индикатор свёрнутого состояния исчезает

#### Scenario: Maximize and restore
- **WHEN** пользователь максимизирует окно, а затем выбирает восстановление
- **THEN** окно занимает доступную область между системными зонами без перекрытия Dock, затем возвращается к сохранённым пользовательским normal bounds; maximize flag не заменяет normal bounds

#### Scenario: Viewport limits an initial size
- **WHEN** ориентир начального размера превышает доступную рабочую область либо viewport уменьшается после открытия
- **THEN** существующий механизм geometry bounds ограничивает окно доступной областью, сохраняя достижимые заголовок и controls, и не меняет desktop `defaultSize`

#### Scenario: User geometry survives window lifecycle
- **WHEN** пользователь перетаскивает или изменяет размер открытого desktop-окна, затем сворачивает и восстанавливает его
- **THEN** восстанавливается последнее пользовательское normal bounds, кроме ограничений актуальной рабочей области

#### Scenario: Close or minimize the active window
- **WHEN** активное окно закрывается или сворачивается в Desktop Window Mode
- **THEN** следующим активным становится верхнее оставшееся видимое окно, либо фокус переходит к соответствующей плитке, если видимых окон нет

#### Scenario: No automatic close on mobile home
- **WHEN** пользователь выбирает «На рабочий стол» в Mobile App Mode
- **THEN** активное приложение сворачивается, его экземпляр и состояние сохраняются, Dock снова показывается, приложение можно восстановить с плитки, а desktop normal geometry не изменяется

#### Scenario: Close is distinct from mobile home
- **WHEN** пользователь выбирает «Закрыть» вместо «На рабочий стол» в Mobile App Mode
- **THEN** экземпляр приложения закрывается, содержимое освобождается после exit-анимации, а пользователь возвращается на рабочий стол без автоматической активации другого фонового приложения

### Requirement: Desktop windows support bounded drag and user resizing
В Desktop Window Mode открытые окна SHALL поддерживать перемещение указателем или касанием только за заголовочную зону и изменение размера указателем или касанием через увеличенные resize handles по краям и углам окна. Размер и положение SHALL соблюдать доступные границы и минимальный размер, сохраняя достижимыми заголовок и системные controls. Resize handles SHALL иметь hit area не менее 24px на краях и 32px по углам, а при наведении SHALL показывать соответствующий направлению системный resize cursor. Специальный курсор для drag не задаётся. Перемещение и изменение размера с клавиатуры не предоставляются.

#### Scenario: Drag by the window header
- **WHEN** пользователь перемещает окно мышью или касанием за область заголовка
- **THEN** окно перемещается в пределах оконной области; нажатия на системные кнопки и интерактивное содержимое не начинают drag

#### Scenario: Resize a window
- **WHEN** пользователь изменяет размер окна через доступный resize handle
- **THEN** размеры и позиция обновляются, не выходят за доступную рабочую область и не становятся меньше минимально поддерживаемых

#### Scenario: Resize handles are easy to target
- **WHEN** пользователь наводит указатель на край или угол окна либо касается resize-зоны
- **THEN** увеличенная зона захвата начинает resize, а для указателя отображается курсор, соответствующий направлению изменения размера

#### Scenario: Resize while maximized
- **WHEN** окно максимизировано
- **THEN** пользовательские resize handles не отображаются и изменение размера мышью недоступно до возврата к normal bounds

#### Scenario: Change workspace dimensions
- **WHEN** размеры viewport, safe-area или динамическая высота браузера изменяют фактическую рабочую область
- **THEN** normal bounds корректируются к новой области, экземпляры и их состояние сохраняются, а окна остаются достижимыми

#### Scenario: Programmatically change geometry
- **WHEN** публичное действие Window Manager программно задаёт позицию или размер приложения
- **THEN** его отображаемая геометрия обновляется, а размер/позиция ограничиваются правилами текущей рабочей области

#### Scenario: Viewport changes during pointer interaction
- **WHEN** размер workspace меняется во время drag или resize
- **THEN** устаревшая временная interaction geometry отменяется, окно ограничивается по новой области, а поздний stop callback не перезаписывает новые bounds

#### Scenario: Programmatic geometry changes during pointer interaction
- **WHEN** публичное действие меняет геометрию окна во время drag или resize
- **THEN** актуальная программная геометрия сохраняется, а запоздалое завершение старого жеста игнорируется

### Requirement: Desktop and mobile presentation use measured available space
Режим SHALL определяться измеренной шириной и высотой стабильного внешнего контейнера workspace, который не зависит от текущего presentation mode, оконного содержимого и видимости Dock. Desktop Window Mode SHALL включаться при ширине не менее 700 CSS px И высоте не менее 480 CSS px; иначе SHALL включаться Mobile App Mode. Эти предварительные значения задаются как порог доступной области, не меняя существующие shell breakpoints.

#### Scenario: Desktop or capable tablet
- **WHEN** фактическая область workspace достигает 700×480 CSS px или больше
- **THEN** несколько окон могут быть видимы одновременно и поддерживают drag, resize, maximize и stacking; SystemBar и Dock доступны

#### Scenario: Compact tablet in portrait or landscape
- **WHEN** хотя бы одна сторона доступной области меньше 700px по ширине или 480px по высоте независимо от марки устройства и ориентации
- **THEN** отображается Mobile App Mode с одним активным приложением

#### Scenario: Capable portrait tablet
- **WHEN** планшет, включая portrait, имеет область workspace не менее 700×480 CSS px
- **THEN** используется Desktop Window Mode, а не принудительное mobile представление только из-за portrait ориентации

#### Scenario: Hiding Dock does not change the selected mode
- **WHEN** Dock скрывается или снова появляется при смене между mobile app и home
- **THEN** измеряемый workspace border-box остаётся независимым от Dock visibility и выбранный режим не переключается циклически

#### Scenario: Initial workspace measurement is zero
- **WHEN** измеритель ещё не получил первое ненулевое значение
- **THEN** интерфейс не создаёт нулевую геометрию окна и не использует это значение для циклической смены режима

#### Scenario: Mobile app presentation
- **WHEN** открыто приложение в Mobile App Mode
- **THEN** оно занимает доступную область workspace с учетом safe-area и динамической высоты, имеет компактный заголовок и отдельные действия возврата на desktop и закрытия; содержимое прокручивается независимо

#### Scenario: Mobile home and Dock
- **WHEN** пользователь вернулся с мобильного приложения на рабочий стол
- **THEN** Dock снова виден, а остальные плитки доступны для запуска/восстановления без закрытия экземпляров

#### Scenario: Restore desktop presentation
- **WHEN** рабочая область снова достигает условий оконного режима
- **THEN** приложения возвращаются к сохранённым desktop normal bounds с коррекцией границ; mobile full-area размер не затирает bounds и не меняет пользовательский maximize

### Requirement: Hidden application instances do not accept interaction
Свёрнутые и неактивные в Mobile App Mode приложения SHALL сохраняться смонтированными для удержания локального состояния, но SHALL быть исключены из клавиатурной навигации и не принимать pointer, keyboard или assistive-technology interaction. Закрытое приложение освобождается.

#### Scenario: Minimized instance is inert
- **WHEN** приложение свёрнуто
- **THEN** оно не отображается, не принимает ввод и не содержит доступных для Tab-фокуса элементов, сохраняя React state и scroll

#### Scenario: Background mobile instances are inert
- **WHEN** в Mobile App Mode открыто другое активное приложение
- **THEN** прочие экземпляры не отображаются, не принимают ввод и не входят в accessibility tree, но сохраняют локальное состояние

### Requirement: Window management is accessible by keyboard and touch
Плитки и оконные controls SHALL быть семантическими кнопками с видимым фокусом, локализованными именами и достаточными touch targets; их обычные действия SHALL быть доступны клавиатурной активацией. Desktop controls SHALL включать только close, minimize и maximize/restore с понятными пиктограммами справа в заголовке; отдельные controls для move и resize отсутствуют. Пиктограммы SHALL быть постоянно видимы. Mobile controls SHALL включать возврат на рабочий стол и close. Обычные окна не являются модальными диалогами.

#### Scenario: Launch and focus an application by keyboard
- **WHEN** пользователь запускает приложение клавиатурой
- **THEN** оно активируется, а фокус перемещается на понятную точку окна; при закрытии/сворачивании фокус попадает к следующему видимому окну или доступной плитке

#### Scenario: Accessible window controls
- **WHEN** вспомогательная технология читает controls окна
- **THEN** desktop-кнопки close, minimize и maximize/restore справа в заголовке, а также mobile-кнопки возврата на рабочий стол и close имеют понятные локализованные имена и постоянно видимые пиктограммы; состояние maximize/restore сообщается

#### Scenario: Focus and hidden state during viewport switch
- **WHEN** смена режима скрывает окно, содержащее текущий фокус
- **THEN** фокус переводится в показанное приложение или безопасную control/плитку desktop, скрытое окно не остаётся сфокусированным

### Requirement: Window animations respect lifecycle and reduced motion
Появление, закрытие, сворачивание, восстановление и смена presentation SHALL иметь ненавязчивую визуальную обратную связь длительностью 150–250ms. Анимации SHALL уважать `prefers-reduced-motion`, не управлять геометрическим drag/resize и не задерживать фокус, блокировать контент или принимать ввод скрытого/закрывающегося окна. Завершение анимации SHALL менять состояние только при совпадении идентичности экземпляра и актуальной ревизии его lifecycle.

#### Scenario: Open and restore feedback
- **WHEN** приложение открывается, восстанавливается или меняет desktop/mobile presentation
- **THEN** короткая визуальная анимация не меняет нормальную геометрию, React identity, z-order или результат действия

#### Scenario: Minimize preserves the running instance
- **WHEN** приложение сворачивается с визуальным переходом
- **THEN** взаимодействие и фокус отключаются немедленно, а после transition окно визуально скрыто, но React-содержимое и scroll сохраняются

#### Scenario: Reopen during close exit
- **WHEN** пользователь повторно открывает приложение до завершения его close exit-анимации
- **THEN** закрытие отменяется и восстанавливается тот же единственный экземпляр; устаревшее завершение exit не удаляет его

#### Scenario: Rapid lifecycle commands
- **WHEN** пользователь быстро открывает, закрывает, сворачивает или восстанавливает окно во время Motion transition
- **THEN** отображается последнее состояние store без дублирования экземпляров и без применения устаревшего callback к более новой операции

#### Scenario: Reduced motion preference
- **WHEN** пользователь предпочитает уменьшение движения
- **THEN** крупные перемещения и scale transitions отключены или заменены минимальным переходом, а операции состояния выполняются немедленно

#### Scenario: Exit animation does not retain interaction
- **WHEN** приложение закрывается с визуальной exit-анимацией
- **THEN** оно сразу становится inert и теряет пользовательский фокус/ввод, а анимация задерживает только физическое удаление содержимого

### Requirement: Window manager actions are callable by application services
Операции открытия, активации, закрытия, сворачивания, восстановления, перемещения и изменения размера SHALL быть доступны как публичные типизированные действия вне React-компонентов, чтобы будущие интерактивные сценарии могли управлять теми же экземплярами без отдельной командной шины.

#### Scenario: External caller opens an application
- **WHEN** приложение или будущий StoryPlayer программно вызывает действие открытия Window Manager
- **THEN** соответствующий существующий либо новый экземпляр открывается/активируется с теми же правилами singleton, bounds и z-order, что и при запуске с плитки

#### Scenario: External caller changes geometry
- **WHEN** программный вызывающий код задаёт окну новую позицию или размер
- **THEN** отображаемое окно использует обновлённые bounds с применением текущих ограничений, не требуя отдельного React-local вызова

### Requirement: Maximized windows and Dock do not overlap
В Desktop Window Mode максимизированное окно SHALL занимать всю доступную оконную область, оставляя Dock видимым и доступным с небольшим визуальным зазором; Dock и содержимое окна SHALL не перекрывать друг друга. В Mobile App Mode Dock SHALL оставаться видимым в отдельной системной строке вне workspace как при открытом приложении, так и на mobile home.

#### Scenario: Maximize a desktop window while Dock is visible
- **WHEN** пользователь максимизирует окно в Desktop Window Mode
- **THEN** окно занимает доступную рабочую область, его содержимое не уходит под Dock, а между оконной рамкой и Dock остаётся небольшой зазор

#### Scenario: Restore normal window bounds
- **WHEN** пользователь восстанавливает ранее максимизированное окно
- **THEN** оно возвращается к сохранённым normal bounds с допустимой коррекцией границ, а доступность Dock сохраняется

#### Scenario: Mobile full-screen presentation
- **WHEN** приложение открыто в Mobile App Mode
- **THEN** оно занимает доступную workspace область, а Dock остаётся видимым вне неё и не перекрывает содержимое

#### Scenario: Window interactions remain available
- **WHEN** пользователь перемещает, изменяет размер, сворачивает или восстанавливает обычное desktop-окно рядом с Dock
- **THEN** drag, resize, minimize и восстановление работают в доступных границах без скрытия заголовка или потери нормальной геометрии
