# Spec Delta

## MODIFIED Requirements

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
Открытые зарегистрированные приложения SHALL поддерживать активацию, порядок наложения, закрытие, сворачивание, восстановление, drag и resize. Пользовательское состояние maximize SHALL быть отдельным от принудительного mobile full-area presentation. При отсутствии видимого приложения фокус SHALL возвращаться к подходящему существующему launcher приложения либо следующему видимому окну. Normal bounds и minimum size SHALL определяться соответствующим `AppDefinition`; фактические bounds SHALL ограничиваться доступной рабочей областью без перекрытия системных зон. Пользовательская геометрия открытого экземпляра SHALL сохраняться при активации, сворачивании и восстановлении; mobile presentation SHALL занимать полноэкранную область между системными зонами и SHALL NOT менять normal desktop bounds. Оконная рамка и lifecycle одинаковы для приложений с desktop tile и без неё.

#### Scenario: Open and cascade desktop windows
- **WHEN** пользователь открывает разные зарегистрированные приложения в Desktop Window Mode
- **THEN** каждое занимает отдельное окно с initial bounds и minimum size из своего `AppDefinition`, ограниченными доступной рабочей областью, и предсказуемым каскадным смещением; последнее открытое окно активно и выше по порядку наложения

#### Scenario: Activate a background window
- **WHEN** пользователь активирует видимое окно на заднем плане
- **THEN** оно получает активность и поднимается выше остальных видимых окон

#### Scenario: Minimize an active desktop window
- **WHEN** пользователь сворачивает активное окно Desktop Window Mode
- **THEN** оно скрывается, сохраняя экземпляр, локальное состояние, scroll и геометрию; его существующий launcher показывает состояние свёрнутого экземпляра, а фокус переходит к верхнему оставшемуся видимому окну или подходящему launcher

#### Scenario: Restore a minimized window
- **WHEN** пользователь запускает существующий launcher свёрнутого приложения, будь то desktop tile или Dock item
- **THEN** исходный экземпляр становится видимым и активным с сохранением пользовательских normal bounds и состояния maximize, а minimized state исчезает из launcher

#### Scenario: Maximize and restore
- **WHEN** пользователь максимизирует окно, а затем выбирает восстановление
- **THEN** окно занимает доступную область между системными зонами, затем возвращается к сохранённым пользовательским normal bounds; maximize flag не заменяет normal bounds

#### Scenario: Viewport limits an initial size
- **WHEN** initial bounds приложения превышают доступную рабочую область либо viewport уменьшается после открытия
- **THEN** существующий механизм geometry bounds ограничивает окно доступной областью, сохраняя достижимые заголовок и controls, и не изменяет `AppDefinition`

#### Scenario: User geometry survives window lifecycle
- **WHEN** пользователь перетаскивает или изменяет размер открытого desktop-окна, затем сворачивает и восстанавливает его
- **THEN** восстанавливается последнее пользовательское normal bounds, кроме ограничений актуальной рабочей области

#### Scenario: Close or minimize the active window
- **WHEN** активное окно закрывается или сворачивается в Desktop Window Mode
- **THEN** следующим активным становится верхнее оставшееся видимое окно, либо фокус переходит к существующему launcher соответствующего приложения, если видимых окон нет

#### Scenario: No automatic close on mobile home
- **WHEN** пользователь выбирает «На рабочий стол» в Mobile App Mode
- **THEN** активное приложение сворачивается, его экземпляр и состояние сохраняются, уже видимый Dock остаётся на месте, desktop normal geometry не изменяется и приложение можно восстановить с соответствующего launcher

#### Scenario: Close is distinct from mobile home
- **WHEN** пользователь выбирает «Закрыть» вместо «На рабочий стол» в Mobile App Mode
- **THEN** экземпляр немедленно становится inert и прекращает app-owned work, освобождается после exit-анимации, а пользователь возвращается на рабочий стол без автоматической активации другого фонового приложения

#### Scenario: Application without a desktop tile uses the same lifecycle
- **WHEN** приложение зарегистрировано в `appRegistry` и имеет Dock item, но не имеет desktop tile
- **THEN** тот же общий singleton, activation, minimize, restore, focus return и close lifecycle доступны через Dock item без отдельного оконного ветвления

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
