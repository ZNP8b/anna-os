# Spec Delta

## MODIFIED Requirements

### Requirement: Dock displays six non-functional visual placeholders
Нижний Dock SHALL показывать компактную светлую панель со стилизованными иконками Photoshop, Illustrator, InDesign, Figma, AI Studio и PDF Reader без постоянных текстовых подписей и с сохранением их текущего порядка. Оформление SHALL соответствовать AnnaOS; desktop размеры иконок SHALL сохранять базовый масштаб около 63–65px, mobile-размеры SHALL изолироваться responsive breakpoint, а иконки SHALL выглядеть скруглёнными квадратами, не кругами. Dock SHALL оставаться доступным в desktop presentation и на mobile home, но SHALL быть скрытым при открытом приложении в Mobile App Mode. Элемент, связанный с зарегистрированным приложением, SHALL запускать или активировать его через Window Manager; незарегистрированные приложения остаются inert placeholders.

#### Scenario: Dock placeholder icons
- **WHEN** пользователь просматривает рабочий стол
- **THEN** Dock содержит шесть различимых стилизованных placeholders в установленном порядке на компактной панели без постоянных подписей; незарегистрированные приложения не выполняют действие

#### Scenario: Desktop Dock geometry
- **WHEN** Dock отображается на desktop
- **THEN** базовый layout сохраняет фиксированные треки около 63–65px, колонки не схлопываются до intrinsic-ширины текста, а панель остаётся по содержимому и не превышает примерно 580px

#### Scenario: Dock icon shape
- **WHEN** иконка Dock отображается как квадрат
- **THEN** её радиус сохраняет квадратный силуэт со скруглёнными углами, а не круглую форму

#### Scenario: Hide Dock in mobile app mode
- **WHEN** мобильное приложение занимает рабочую область
- **THEN** Dock скрыт, не перекрывает контент и не участвует в клавиатурной навигации; при возврате на mobile home он снова доступен

#### Scenario: Unregistered application remains a placeholder
- **WHEN** пользователь активирует Dock item, для которого нет зарегистрированного приложения
- **THEN** AnnaOS не открывает пустое окно, не создаёт экземпляр и не показывает ложное состояние запущенного приложения

#### Scenario: Dock item represents a registered application
- **WHEN** Dock item связан с приложением из единого реестра приложений
- **THEN** его название и доступное имя соответствуют зарегистрированному приложению, а активация выполняется через публичное действие Window Manager

## ADDED Requirements

### Requirement: Dock magnification follows pointer distance continuously
На устройствах с точным hover-указателем Dock SHALL плавно увеличивать иконки в зависимости от расстояния от указателя до их центров. Влияние SHALL плавно ослабевать для соседних иконок и исчезать за пределами заданного радиуса. Магнификация и информационная tooltip SHALL работать для всех шести placeholders независимо от наличия зарегистрированного приложения.

#### Scenario: Pointer approaches the Dock
- **WHEN** точный указатель приближается к Dock
- **THEN** ближайшая иконка увеличивается сильнее соседних в соответствии с их фактическим расстоянием до указателя

#### Scenario: Pointer moves along the Dock
- **WHEN** указатель непрерывно перемещается вдоль Dock
- **THEN** максимум magnification плавно следует за ним, а влияние непрерывно распространяется между соседними приложениями без скачков и мерцания

#### Scenario: Pointer moves onto a magnified part outside the Dock panel
- **WHEN** указатель переходит с панели Dock на выступающую увеличенную часть иконки
- **THEN** magnification остаётся активной, интерактивная область кнопки следует за визуальной иконкой, а tooltip и pointer feedback остаются привязаны к ней

#### Scenario: Pointer moves between magnified icons
- **WHEN** указатель проходит между визуально увеличенными или смещёнными иконками
- **THEN** общая область взаимодействия сохраняет непрерывный отклик без раннего сброса, мерцания или hover feedback loop

#### Scenario: Pointer leaves or interaction is cancelled
- **WHEN** точный указатель покидает общую область Dock и всех трансформированных кнопок, получает `pointercancel` или Dock теряет интерактивность
- **THEN** magnification мягко возвращается к базовым значениям, а после cancel/loss/inert-перехода не остаётся активного pointer state

### Requirement: Dock visual magnification does not change measured layout geometry
Magnification SHALL NOT изменять измеряемые размеры или положение layout slots, стабильные границы Dock, workspace или доступной Window Manager области. При этом интерактивная область кнопки SHALL следовать за фактически увеличенной и смещённой иконкой; focus indicator, tooltip, pressed feedback и running indicator SHALL следовать за тем же визуальным слоем. Выход увеличенных иконок за исходную область Dock SHALL NOT вызывать повторные измерения, пересчёт оконных bounds, сдвиг системных зон или горизонтальную прокрутку страницы. Смещения соседей SHALL соответствовать текущим сглаженным размерам на протяжении всей анимации.

#### Scenario: Magnification while a window is open
- **WHEN** указатель magnifies Dock рядом с обычным или максимизированным окном
- **THEN** размер workspace, геометрия и максимизированные bounds окна, System Bar и положение Dock остаются неизменными

#### Scenario: Interaction and feedback follow transformed icons
- **WHEN** кнопка визуально увеличена или смещена
- **THEN** её hit target и связанная визуальная обратная связь совпадают с текущей видимой позицией иконки, не оставаясь в исходном slot

#### Scenario: Neighbor spacing follows the animated size
- **WHEN** иконки увеличиваются, уменьшаются или меняют смещение в ходе spring-анимации
- **THEN** визуальные промежутки между ними соответствуют их текущим сглаженным размерам, нижняя оптическая линия сохраняется, а измеряемые slots остаются неподвижными

#### Scenario: Magnification near viewport edges
- **WHEN** увеличенная иконка или её tooltip приближается к краю viewport
- **THEN** визуальное содержимое остаётся доступным в viewport и не создаёт горизонтальную прокрутку страницы

#### Scenario: Magnification and information for placeholders
- **WHEN** пользователь наводит точный указатель на любой из шести Dock placeholders
- **THEN** placeholder участвует в magnification и показывает информационную tooltip со своим названием, но не открывает окно, не показывает running indicator и не запускает launch bounce

### Requirement: Dock launch actions mirror Window Manager state
Dock SHALL отображать производное состояние экземпляров из единого Window Manager и SHALL NOT хранить или менять оконную геометрию самостоятельно. Активация зарегистрированного Dock item SHALL соблюдать singleton lifecycle существующего приложения.

Фактическая пользовательская проверка запуска, активации, восстановления, running indicator и launch bounce SHALL выполняться после подключения первого функционального Dock-приложения. До этого SHALL NOT добавляться фиктивные приложения или окна ради проверки.

#### Scenario: Launch a closed registered application
- **WHEN** пользователь активирует Dock item зарегистрированного закрытого приложения
- **THEN** открывается один экземпляр приложения посредством публичного Window Manager action

#### Scenario: Activate an open application
- **WHEN** пользователь активирует Dock item приложения с уже открытым экземпляром
- **THEN** существующий экземпляр становится активным без создания дубликата

#### Scenario: Restore a minimized application
- **WHEN** пользователь активирует Dock item свёрнутого приложения
- **THEN** тот же экземпляр восстанавливается и становится активным с сохранением его состояния и геометрии

#### Scenario: Reflect changes made outside the Dock
- **WHEN** приложение открывается, сворачивается, восстанавливается или закрывается через другое публичное действие Window Manager
- **THEN** соответствующий Dock item автоматически показывает актуальное производное состояние; после закрытия индикатор запущенного приложения исчезает

#### Scenario: Functional acceptance waits for a real Dock application
- **WHEN** в Dock ещё нет ни одного реально зарегистрированного приложения
- **THEN** запуск, активация, восстановление, running indicator и bounce остаются непроверенными пользовательски до подключения первого функционального приложения; фиктивное окно не создаётся

### Requirement: Dock interaction supports keyboard and touch without relying on pointer effects
Каждый Dock item SHALL иметь семантику доступной кнопки и понятное информационное имя; зарегистрированный item дополнительно SHALL активироваться клавишами Enter/Space. Tooltip SHALL быть дополнением, а не единственным источником названия. На сенсорном вводе magnification SHALL быть отключён, при этом tap feedback и доступная информация сохраняются; на гибридных устройствах magnification доступен только для точного hover-указателя.

#### Scenario: Keyboard focus and activation
- **WHEN** пользователь перемещает клавиатурный фокус на Dock item
- **THEN** focus indicator и доступное имя видимы без необходимости показывать tooltip; зарегистрированный item активируется Enter или Space, а placeholder не обещает и не выполняет запуск приложения

#### Scenario: Touch and hybrid pointer input
- **WHEN** пользователь взаимодействует с Dock касанием либо гибридным устройством с coarse pointer
- **THEN** tap не запускает hover magnification, остаётся предсказуемая обратная связь нажатия, а точный указатель при его использовании может включить magnification

#### Scenario: Reduced motion is preferred
- **WHEN** включено `prefers-reduced-motion`
- **THEN** Dock отключает magnification и bounce, сохраняет немоциональные визуальные состояния и полностью сохраняет действия приложений

### Requirement: Dock interactions respect Boot Sequence and static rendering
Документ Dock SHALL иметь детерминированную SSR-разметку и SHALL NOT обращаться к `window` или `document` во время server render. Dock SHALL принимать pointer/keyboard activation только когда существующая Boot-архитектура считает его интерактивным; его appearance-анимация SHALL оставаться частью текущего Boot Sequence.

#### Scenario: Server render and hydration
- **WHEN** Dock prerendered и затем гидратируется
- **THEN** начальная структура и атрибуты доступности совпадают, а измерение указателя не запускается до пользовательского pointer event

#### Scenario: Dock has not appeared in Boot Sequence
- **WHEN** Boot Sequence ещё не открыл Dock для взаимодействия
- **THEN** Dock не принимает pointer или keyboard activation и не создаёт окна

#### Scenario: Dock appears during Boot Sequence
- **WHEN** существующая последовательность показывает Dock
- **THEN** она сохраняет текущую анимацию появления, после предусмотренного Boot момента Dock становится интерактивным, не изменяя геометрию workspace
