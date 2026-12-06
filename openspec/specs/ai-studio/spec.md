# ai-studio Specification

## Purpose

Определяет оконное AI Studio как статическую симуляцию диалога дизайнера с AI-чатом, которая воспроизводит заранее подготовленные промпты, ответы и локальные изображения без настоящей обработки запросов.

## Requirements

### Requirement: AI Studio is an explicitly scripted demonstration
AI Studio SHALL один раз постоянно и ненавязчиво сообщать, что чат является подготовленной интерактивной демонстрацией. Оно SHALL NOT представлять её как коммерческую работу Ани, отправлять или сохранять произвольный пользовательский текст, обращаться к AI, внешнему API, backend или аккаунту. Тексты ответов SHALL звучать естественно и не повторять пояснение в каждом сообщении или image caption.

#### Scenario: User sees the demonstration notice
- **WHEN** пользователь открывает AI Studio или начинает новый чат
- **THEN** одна постоянная видимая ненавязчивая отметка сообщает о подготовленной демонстрации без повторения disclaimer в ответах

#### Scenario: User enters arbitrary characters
- **WHEN** пользователь вводит произвольные символы в composer
- **THEN** приложение показывает только раскрываемый текст активного подготовленного промпта и не добавляет сами символы в историю или сетевой запрос

#### Scenario: Demo has no remote service
- **WHEN** пользователь проходит демонстрацию
- **THEN** ответы и изображения воспроизводятся из локальных декларативных данных без внешнего AI-сервиса, backend, аккаунта, API key или платной службы

### Requirement: Scripted Input reveals only the prepared prompt
В manual input mode composer SHALL отображать подготовленный промпт по мере scoped text actions пользователя. Локальная конфигурация AI Studio SHALL задавать размер ручного chunk, первоначально 4 Unicode code points на одно действие; он SHALL NOT менять скорость automatic reveal. Произвольное содержимое действия не становится значением сообщения. Automatic input mode SHALL запускать тот же типизированный action раскрытия без открытия экранной клавиатуры.

#### Scenario: Desktop text action reveals the next prompt segment
- **WHEN** пользователь выполняет обычный ввод в desktop input mode
- **THEN** composer раскрывает следующий сегмент заготовленного промпта в порядке исходного текста

#### Scenario: Desktop input action contains several characters
- **WHEN** одно desktop input action содержит несколько символов, например вставленный или IME-текст
- **THEN** отображается следующий сегмент подготовленного промпта заданного manual chunk size, а не содержимое ввода

#### Scenario: Prompt is fully revealed
- **WHEN** весь подготовленный промпт уже показан
- **THEN** последующий текстовый ввод не меняет composer и не добавляется к сообщению

#### Scenario: Backspace edits the revealed prompt
- **WHEN** пользователь нажимает или удерживает Backspace
- **THEN** уже раскрытая часть подготовленного промпта сокращается согласно стандартному удалению, без изменения скрытого остатка и без удаления произвольного текста

#### Scenario: Backspace returns a full prompt to partial or empty
- **WHEN** пользователь удаляет символы из полностью раскрытого prompt
- **THEN** `revealedCount` уменьшается, composer выходит из `promptReady` в partial state либо `initialEmpty` при достижении нуля

#### Scenario: Paste cannot replace the scripted prompt
- **WHEN** пользователь вставляет текст из буфера обмена
- **THEN** вставленное содержимое не появляется в composer и не подменяет подготовленный промпт; действие может раскрыть следующий сегмент тем же правилом, что и обычный ввод

#### Scenario: Desktop IME text is committed once
- **WHEN** пользователь вводит текст через IME в desktop mode и завершает composition
- **THEN** composer не сохраняет промежуточную или итоговую пользовательскую строку, а раскрывает следующий сегмент подготовленного промпта без нарушения состава IME

#### Scenario: Standard editing and navigation shortcuts
- **WHEN** пользователь использует scoped desktop composer navigation или стандартное сочетание клавиш, не предназначенное для отправки либо вставки
- **THEN** оно сохраняет ожидаемое поведение composer и не вводит произвольный текст в демонстрационные данные

#### Scenario: Duplicate browser input events reveal one segment
- **WHEN** один пользовательский ввод, paste или IME composition порождает связанные `beforeinput`, `onChange`, `paste` и composition events
- **THEN** deduplication раскрывает не более одного предусмотренного сегмента за одну завершённую пользовательскую операцию, не читает и не сохраняет вставленный или композиционный текст

### Requirement: Mobile input reveals the prepared prompt automatically
При primary `(pointer: coarse)` и `(hover: none)` AI Studio SHALL предоставлять доступное действие «Ввести промпт», автоматически раскрывающее текущий prepared prompt; правило действует независимо от Window Manager presentation. Во всех остальных primary input capabilities используется manual input. Режим SHALL NOT зависеть от ширины или user-agent. Automatic input SHALL NOT фокусировать редактируемый textarea или открывать экранную клавиатуру.

#### Scenario: Mobile composer begins visually restrained
- **WHEN** AI Studio открыт с primary coarse pointer и без hover в любом presentation mode
- **THEN** composer показывает визуально приглушённый подготовленный prompt, скрытый от screen reader как декоративный текст, и семантическую кнопку «Ввести промпт» с подходящей Lucide icon

#### Scenario: Start automatic prompt input
- **WHEN** пользователь активирует «Ввести промпт»
- **THEN** визуальное ограничение composer плавно снимается и тот же общий action постепенно раскрывает prepared prompt без фокуса textarea и без вызова экранной клавиатуры

#### Scenario: Finish automatic prompt input
- **WHEN** автоматическое раскрытие достигает конца prepared prompt
- **THEN** набор завершается, становится доступна кнопка отправки, и пользователь сам отправляет сообщение

#### Scenario: Prevent duplicate automatic input
- **WHEN** автоматическое раскрытие уже выполняется и пользователь повторно активирует control либо меняются presentation/capabilities
- **THEN** параллельный набор не начинается, а существующее раскрытие и composer state сохраняются

#### Scenario: Reduced motion completes automatic input immediately
- **WHEN** `prefers-reduced-motion` активно до или во время автоматического раскрытия
- **THEN** оставшаяся часть prepared prompt раскрывается немедленно без декоративного blur/fade ожидания, и отправка остаётся явным действием пользователя

#### Scenario: Reset or close cancels automatic input
- **WHEN** пользователь сбрасывает диалог либо начинается фактическое закрытие AI Studio
- **THEN** автоматический набор отменяется и его устаревшие callbacks не меняют новый или закрываемый экземпляр

#### Scenario: Choose input mode on hybrid and resized layouts
- **WHEN** меняются ширина окна, Window Manager presentation или primary input capabilities, включая hybrid device
- **THEN** Container Queries и Window Manager меняют только визуальную композицию; input mode определяется primary `(pointer: coarse)` плюс `(hover: none)`, composer progress и React identity сохраняются без автоматического повторного запуска

#### Scenario: Touch-first input in desktop presentation
- **WHEN** устройство имеет primary coarse pointer и no-hover, а AI Studio открыт в Desktop Window Mode
- **THEN** доступен automatic input без фокуса textarea или вызова экранной клавиатуры

#### Scenario: Manual input on other primary capabilities
- **WHEN** primary pointer не coarse либо primary input поддерживает hover
- **THEN** доступен manual Scripted Input независимо от ширины и desktop/mobile presentation

#### Scenario: Capability change during automatic reveal
- **WHEN** capabilities переключаются в manual во время automatic reveal
- **THEN** уже запущенный reveal остаётся единственной активной playback job, ручные edits и повторный запуск заблокированы до его завершения или явной отмены, а partial prompt сохраняется

### Requirement: Prepared turns are sent in sequence
AI Studio SHALL предоставлять только следующий доступный turn демонстрационного диалога. Manual submit доступен после раскрытия любого непустого префикса, automatic submit — после завершения набора; пустой composer не отправляется.

#### Scenario: Submit the prepared turn once
- **WHEN** пользователь активирует Enter или кнопку отправки при допустимом composer
- **THEN** полный prepared prompt активного turn фиксируется один раз, а empty composer не меняет состояние

#### Scenario: Submit from the keyboard or button
- **WHEN** пользователь нажимает Enter вне IME composition либо активирует доступную кнопку отправки
- **THEN** текущий turn отправляется один раз, а Enter во время незавершённой composition не отправляет сообщение

#### Scenario: Empty composer is submitted
- **WHEN** подготовленный текст ещё не раскрыт и пользователь отправляет composer
- **THEN** сообщение не создаётся и состояние диалога не изменяется

#### Scenario: Turn is sent once
- **WHEN** активный turn уже отправлен либо приложение воспроизводит его ответ
- **THEN** повторная отправка и переход к следующему turn недоступны до окончания текущего turn

#### Scenario: Automatic prompt must finish before submit
- **WHEN** automatic prompt reveal ещё выполняется и пользователь активирует отправку
- **THEN** отправка не происходит до окончания automatic reveal; после его завершения пользователь может явно отправить полный prompt

#### Scenario: Continue a prepared conversation automatically
- **WHEN** текущий ответ завершён и в диалоге есть следующий turn
- **THEN** следующий turn без дополнительного действия активируется с пустым доступным composer и `revealedCount = 0`, а предшествующие сообщения остаются в истории

#### Scenario: Text-only intermediate state advances after the prepared answer
- **WHEN** отправленный turn получает мгновенный подготовленный текстовый ответ до реализации блока 3
- **THEN** следующий turn автоматически становится доступен после фиксации ответа, независимо от декоративной Motion-анимации сообщений

#### Scenario: Conversation is complete
- **WHEN** завершён последний подготовленный turn
- **THEN** диалог естественно завершается без кнопки продолжения сценария, а новый проход доступен через «Новый чат»

#### Scenario: Submitted messages appear in history
- **WHEN** отправка фиксирует prepared user message и локальный ответ
- **THEN** новые сообщения плавно появляются в истории; анимация не управляет переходом turn и отключается при `prefers-reduced-motion`

### Requirement: Partial prompt completion is bounded and cancellable
При отправке partial prompt AI Studio SHALL завершить его непосредственно в composer до фиксации сообщения. Допечатывание имеет настраиваемую ограниченную длительность (начально 600ms), блокирует конфликтующие действия и поддерживает отмену reset/close-start с защитой stale callbacks. Reduced motion пропускает ожидание.

#### Scenario: Finish a partial prompt before submission
- **WHEN** пользователь отправляет частично раскрытый prompt
- **THEN** остаток быстро и плавно допечатывается в composer перед фиксацией полного сообщения

#### Scenario: Fully revealed prompt submits without delay
- **WHEN** пользователь отправляет полностью раскрытый prompt
- **THEN** он фиксируется без дополнительной задержки

#### Scenario: Reduced motion skips completion animation
- **WHEN** пользователь отправляет partial prompt при `prefers-reduced-motion`
- **THEN** остаток раскрывается сразу и отправка завершается без анимационного ожидания

#### Scenario: Pending completion blocks conflicts and rejects stale work
- **WHEN** prompt допечатывается перед отправкой
- **THEN** повторная отправка, ручной ввод и параллельный reveal заблокированы; reset/close-start отменяет scheduler, а stale callback не изменяет актуальное состояние

### Requirement: The demonstration follows deterministic response and image states
Каждый отправленный turn SHALL воспроизводить его статически заданный ответ с поэтапным отображением текста и, когда предусмотрено данными, последовательность локальной имитации генерации и появления подготовленного изображения.

#### Scenario: Assistant response streams
- **WHEN** отправленный turn переходит к ответу AI
- **THEN** отображается заданный в диалоге текст, который постепенно раскрывается без динамической генерации нового содержания

#### Scenario: Prepared image enters generation state
- **WHEN** сценарий ответа достигает этапа изображения
- **THEN** приложение показывает недвусмысленно обозначенное состояние «Создаю изображение…» и локальный placeholder без фиктивного процента вычислений

#### Scenario: Prepared image is ready
- **WHEN** имитация генерации завершена и локальный ресурс загружен
- **THEN** placeholder сменяется компактным превью соответствующего заранее подготовленного изображения с исходными пропорциями; без reduced-motion предпочтения превью плавно становится чётким, а при reduced motion показывается сразу

#### Scenario: Image resource fails
- **WHEN** локальное изображение отсутствует или не загружается
- **THEN** сообщение сохраняет подпись и доступное состояние ошибки ресурса, а диалог не остаётся заблокированным

#### Scenario: User requests reduced motion
- **WHEN** пользователь предпочитает уменьшение движения
- **THEN** необязательные печать и shimmer сокращаются или пропускаются, а готовое сообщение и результат становятся доступны без обязательного ожидания анимации

### Requirement: Prepared images have meaningful metadata and local delivery
Изображения диалога SHALL задаваться как типизированные локальные статические ресурсы со stable ID, содержательным alt text, фактическими размерами, происхождением и корректным deployment base path. Превью SHALL быть компактным, сохранять исходные пропорции и адаптироваться к ширине приложения; появление SHALL учитывать reduced-motion preference. Один общий demo notice не дублируется в каждой подписи.

#### Scenario: Display a prepared result
- **WHEN** изображение turn доступно
- **THEN** оно отображается внутри сообщения без искажения исходных пропорций и переполнения ширины окна, со stable image identity, meaningful alt и обычной подписью без повторного disclaimer

#### Scenario: Open a result in the lightbox
- **WHEN** пользователь активирует доступное действие просмотра изображения
- **THEN** результат открывается увеличенно через существующий Lightbox с сохранением lazy-loading кода просмотрщика и возвратом к контексту сообщения

#### Scenario: Save an available result
- **WHEN** пользователь выбирает сохранение готового изображения
- **THEN** приложение предлагает загрузить тот же локальный статический ресурс без обращения к внешнему сервису; если надёжное скачивание невозможно, действие не отображается

#### Scenario: Static asset uses deployment base
- **WHEN** AI Studio загружает изображение на корневой странице GitHub Pages под `/anna-os/`
- **THEN** URL ресурса включает deployment base path и не предполагает наличие standalone route AI Studio

### Requirement: AI Studio retains local state through window presentation changes
Состояние диалога, раскрытие composer, текущий turn, выполняемая симуляция и история SHALL принадлежать экземпляру AI Studio и сохраняться при minimize, restore и переключении desktop/mobile presentation. Reset отменяет активную работу; начало close немедленно блокирует actions и отменяет playback, а после exit Window Manager освобождает экземпляр без stale updates.

#### Scenario: Minimize during a response
- **WHEN** пользователь сворачивает AI Studio во время печати ответа или имитации изображения
- **THEN** та же симуляция продолжается без сброса и показывает актуальное состояние после восстановления окна

#### Scenario: Restore preserves composer and conversation
- **WHEN** пользователь восстанавливает или повторно активирует AI Studio
- **THEN** видны прежний выбранный диалог, история, composer, turn и корректная позиция переписки

#### Scenario: Start a new chat
- **WHEN** пользователь активирует «Новый чат»
- **THEN** текущие таймеры и незавершённое воспроизведение отменяются, состояние выбранного диалога сбрасывается, а интерфейс возвращается к предусмотренному началу демонстрации

#### Scenario: Close and reopen AI Studio
- **WHEN** пользователь закрывает окно и затем снова запускает AI Studio через Dock
- **THEN** playback прекращается при начале close, старый экземпляр не получает поздних обновлений после exit, а новый экземпляр начинает новую демонстрацию

#### Scenario: Reopen during the close exit animation
- **WHEN** приложение повторно активируется до завершения общей close exit-анимации
- **THEN** Window Manager применяет свой lifecycle revision contract: если тот же mounted instance восстанавливается, controller снова принимает actions по актуальному lifecycle signal, но прежние async callbacks остаются stale; если close завершился, новый instance получает новый store и handle

#### Scenario: Minimize does not cancel or duplicate work
- **WHEN** окно скрыто через minimize или mobile home во время активного turn
- **THEN** текущая последовательность не дублируется и продолжается однократно до актуального результата

### Requirement: AI Studio supports shared manual and future programmatic actions
Интерактивный UI и typed application actions SHALL использовать один instance-owned state и общие actions; программное управление SHALL NOT требовать DOM-кликов, querySelector или искусственной отправки клавиатурных событий.

#### Scenario: Select a prepared conversation
- **WHEN** внешний типизированный вызывающий код выбирает зарегистрированный диалог
- **THEN** тот же экземпляр AI Studio показывает выбранный диалог посредством общего состояния приложения

#### Scenario: Reveal and submit through application actions
- **WHEN** внешний вызывающий код последовательно раскрывает prompt и отправляет его
- **THEN** применяются те же ограничения Scripted Input, turn sequencing и состояния ответа, что и при ручном взаимодействии

#### Scenario: Read readiness and reset
- **WHEN** вызывающий код читает состояние или сбрасывает диалог
- **THEN** он получает типизированное состояние текущего turn/readiness либо запускает общий сброс с отменой его отложенных действий

### Requirement: AI Studio adapts its chat composition to its window container
AI Studio SHALL быть зарегистрирован в `appRegistry` с `contentLayout: "application"` и ориентиром initial desktop bounds 1000×700 CSS px, задаваемыми через его AppDefinition. Композиция SHALL зависеть от фактической ширины и высоты контейнера приложения. На широком контейнере показывается компактная боковая панель и основная переписка; в узком контейнере панель сворачивается, а действие нового чата остаётся доступным. История прокручивается независимо от закреплённого снизу composer.

#### Scenario: Wide application window
- **WHEN** AI Studio отображается в широком или максимизированном окне
- **THEN** боковая панель диалога, основная история и composer размещаются без горизонтальной прокрутки

#### Scenario: Narrow or mobile application window
- **WHEN** ширина контейнера мала, включая Mobile App Mode
- **THEN** боковая панель не занимает постоянную колонку, действие нового чата остаётся доступным, сообщения и изображения помещаются в ширину, а общий Dock не перекрывает приложение

#### Scenario: Scroll history during streaming
- **WHEN** ответ постепенно раскрывается, а пользователь уже прокрутил историю вверх
- **THEN** новые символы не принуждают прокрутку вниз; автопрокрутка применяется только когда пользователь находится у конца истории

#### Scenario: Viewport changes without a mobile keyboard
- **WHEN** доступная высота окна меняется при resize или переходе presentation без вызова экранной клавиатуры
- **THEN** composer остаётся доступным у нижнего края приложения, область сообщений сохраняет прокрутку, а горизонтального переполнения не возникает

#### Scenario: Multiline prompt remains readable while it is revealed
- **WHEN** prepared prompt раскрывается и занимает несколько строк
- **THEN** поле composer растёт по содержимому до разумной высоты, а при превышении этого предела прокручивается к последним символам, сохраняя их видимыми

### Requirement: AI Studio is accessible and safe to render statically
AI Studio SHALL использовать семантический composer и элементы управления с видимым фокусом и доступными названиями; статус генерации SHALL быть доступен без объявления каждого потокового символа. Начальный render SHALL быть детерминированным и безопасным для статического prerender и гидратации.

#### Scenario: Navigate and submit with keyboard
- **WHEN** пользователь управляет AI Studio клавиатурой
- **THEN** фокус проходит по доступным действиям в логичном порядке, отправка и просмотр изображения доступны клавиатурой, а focus indicator видим

#### Scenario: Announce generation without character spam
- **WHEN** меняются состояния печати ответа или генерации изображения
- **THEN** доступное статусное сообщение сообщает переход состояния, но screen reader не объявляет каждый отдельно добавленный символ

#### Scenario: Initial render is static and deterministic
- **WHEN** приложение включено в начальную статическую разметку AnnaOS
- **THEN** начальное состояние AI Studio не зависит от browser-only API, внешних запросов или случайных значений и гидратируется без расхождения

### Requirement: AI Studio uses one instance-owned Zustand state and shared actions
Каждый mounted AI Studio instance SHALL владеть отдельным SSR-safe vanilla Zustand store. UI и typed actions используют этот store; частые updates остаются внутри подписчиков AI Studio. Minimize сохраняет store, reset/close отменяют работу, close освобождает store. Cross-instance discovery не добавляется.

#### Scenario: Actions read and update the same instance state
- **WHEN** UI или держатель typed actions раскрывает prompt, запускает automatic input, отправляет turn или сбрасывает диалог
- **THEN** изменяется один instance-owned store с общей валидацией и без DOM interaction

#### Scenario: State does not leak between application instances
- **WHEN** экземпляр закрывается и позже создаётся заново
- **THEN** новый instance получает новый initial state, а не сообщения, таймеры или action handle предыдущего

#### Scenario: Lifecycle-bound actions do not outlive their instance revision
- **WHEN** action handle используется после close-start, lifecycle revision change или окончательного unmount
- **THEN** action не изменяет закрытый либо другой экземпляр; если общий Window Manager отменил close для того же mounted instance, actions разрешаются только через актуальный lifecycle context

#### Scenario: Frequent playback updates remain local
- **WHEN** автоматическое раскрытие или response streaming часто обновляет store
- **THEN** обновляются только подписчики AI Studio, без подписки Window Manager/Desktop на сообщение по символам

### Requirement: AI Studio playback follows explicit guarded state transitions
Runtime SHALL различать input, response, generation, image loading и turn completion. Submit соблюдает mode-specific guards. Один instance controller владеет async work и допускает одну playback job; обоснованные операции могут иметь отдельные timer handles. Reset/close-start отменяет работу; callbacks проверяют instance/revision/turn/image. Minimize сохраняет операции, motion не определяет business completion.

#### Scenario: Prompt input transitions
- **WHEN** desktop user action или mobile automatic action раскрывает prompt
- **THEN** состояние проходит из initial/partial в соответствующую input activity; manual submit атомарно отправляет полный prepared prompt при `revealedCount > 0`, automatic submit ждёт окончания набора, а Backspace может вернуть полный prompt в partial/empty

#### Scenario: Turn progresses through response and image
- **WHEN** prepared prompt отправлен
- **THEN** guarded transitions идут через response streaming, при наличии изображения — generation simulation и независимый local resource loading, затем завершают turn после окончания simulation и load success/error

#### Scenario: Resource error is recoverable
- **WHEN** локальное изображение не загружается либо истекает ограниченное ожидание загрузки
- **THEN** turn становится завершённым с видимым восстанавливаемым error status и не блокирует следующий turn или reset

#### Scenario: Cancel automatic reveal
- **WHEN** пользователь явно отменяет active automatic reveal
- **THEN** доступное cancel action останавливает набор на сохранённом prefix с canceled status; reset и новый явный start с текущей позиции доступны, а resume/pause semantics не вводятся

#### Scenario: Cancel response streaming
- **WHEN** пользователь явно отменяет response streaming
- **THEN** доступное cancel action останавливает playback, видимый partial response получает canceled status и доступен reset; повторная отправка этого turn запрещена

#### Scenario: Cancel generation simulation
- **WHEN** пользователь явно отменяет generation simulation
- **THEN** доступное cancel action останавливает simulation, image получает recoverable canceled status, а turn завершается и разрешает следующий turn либо reset

#### Scenario: Reduced motion changes during active playback
- **WHEN** preference меняется на reduced motion в ходе automatic input, response streaming или generation simulation
- **THEN** текущая операция немедленно достигает своего логического конца, активный scheduler очищается, повторный response/turn не создаётся

#### Scenario: Reset and close reject stale updates
- **WHEN** reset, conversation selection или начало close инвалидирует текущую operation revision
- **THEN** ранее запущенные timer/image callbacks игнорируются и не меняют текущий store

### Requirement: AI Studio exposes typed turn-level application actions
Instance actions SHALL предоставлять select, manual/automatic reveal, submit, snapshot, cancel и reset вне DOM. Snapshot SHALL различать phase, turn/revision, prompt progress, response completion и status конкретного image id. Handle относится к одному mounted instance; общий discovery и StoryPlayer отложены.

#### Scenario: Read a precise snapshot
- **WHEN** внешний typed caller читает snapshot текущего instance
- **THEN** он различает composer readiness, response completion, turn completion и фактический load/error конкретного stable image id

#### Scenario: Wait for a specific result
- **WHEN** внешний typed caller ожидает завершения конкретного turn или image id через vanilla store subscription
- **THEN** ожидание завершается только при совпадающем instance/run/turn и готовом либо восстановимо ошибочном результате, а не по общему флагу

#### Scenario: Cancel or reset an operation
- **WHEN** внешний typed caller отменяет текущую playback операцию либо сбрасывает диалог
- **THEN** тот же scheduler отменяется, поздние callbacks игнорируются и actions соблюдают общие guards состояния
