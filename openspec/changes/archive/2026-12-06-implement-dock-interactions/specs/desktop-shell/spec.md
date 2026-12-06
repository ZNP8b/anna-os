# Spec Delta

## REMOVED Requirements

### Requirement: Dock displays six non-functional visual placeholders
**Reason**: Исходный контракт о декоративном Dock и его скрытии при открытом приложении заменяется контрактом с зарегистрированными действиями и постоянно видимым Dock в отдельной системной строке.
**Migration**: Сохранить шесть иконок, их порядок и размеры; связать только явно зарегистрированные приложения, оставляя остальные placeholders инертными. Dock остаётся вне `.workspace` и видим в Mobile App Mode.

#### Scenario: Dock placeholder icons
- **WHEN** пользователь просматривает рабочий стол
- **THEN** Dock содержит шесть различимых стилизованных иконок в указанном порядке на компактной панели без постоянных подписей и не выполняет действие при взаимодействии

#### Scenario: Desktop Dock geometry
- **WHEN** Dock отображается на desktop
- **THEN** каждая иконка занимает фиксированный desktop-трек около 63–65px, колонки не схлопываются до intrinsic-ширины текста, а панель остаётся по содержимому и не превышает примерно 580px

#### Scenario: Dock icon shape
- **WHEN** иконка Dock отображается как квадрат
- **THEN** её радиус достаточно мал, чтобы сохранялся квадратный силуэт со скруглёнными углами, а не круглая форма

#### Scenario: Hide Dock in mobile app mode
- **WHEN** мобильное приложение занимает рабочую область
- **THEN** Dock скрыт, не перекрывает контент и не участвует в клавиатурной навигации; при возврате на mobile home он снова доступен

## ADDED Requirements

### Requirement: Dock stays visible beside the Mobile App Mode workspace
Нижний Dock SHALL показывать компактную светлую панель со стилизованными иконками Photoshop, Illustrator, InDesign, Figma, AI Studio и PDF Reader без постоянных текстовых подписей и с сохранением их текущего порядка. Оформление SHALL соответствовать AnnaOS; desktop размеры иконок SHALL сохранять базовый масштаб около 63–65px, mobile-размеры SHALL изолироваться responsive breakpoint, а иконки SHALL выглядеть скруглёнными квадратами, не кругами. Dock SHALL оставаться видимым в отдельной системной строке в desktop presentation, на mobile home и при открытом приложении в Mobile App Mode. В Mobile App Mode Dock SHALL оставаться вне `.workspace` и SHALL NOT перекрывать содержимое приложения; magnification в этом режиме выключен. Элемент, связанный с зарегистрированным приложением, SHALL запускать или активировать его через Window Manager; незарегистрированные приложения остаются inert placeholders.

#### Scenario: Dock placeholder icons
- **WHEN** пользователь просматривает рабочий стол
- **THEN** Dock содержит шесть различимых стилизованных placeholders в установленном порядке на компактной панели без постоянных подписей; незарегистрированные приложения не выполняют действие

#### Scenario: Desktop Dock geometry
- **WHEN** Dock отображается на desktop
- **THEN** базовый layout сохраняет фиксированные треки около 63–65px, колонки не схлопываются до intrinsic-ширины текста, а панель остаётся по содержимому и не превышает примерно 580px

#### Scenario: Dock icon shape
- **WHEN** иконка Dock отображается как квадрат
- **THEN** её радиус сохраняет квадратный силуэт со скруглёнными углами, а не круглую форму

#### Scenario: Dock remains visible in mobile app mode
- **WHEN** мобильное приложение занимает рабочую область
- **THEN** Dock остаётся видимым в своей системной строке, не перекрывает приложение и не меняет размеры измеряемого `.workspace`; magnification выключен, а при возврате на mobile home Dock остаётся видимым

#### Scenario: Unregistered application remains a placeholder
- **WHEN** пользователь активирует Dock item, для которого нет зарегистрированного приложения
- **THEN** AnnaOS не открывает пустое окно, не создаёт экземпляр и не показывает ложное состояние запущенного приложения

#### Scenario: Dock item represents a registered application
- **WHEN** Dock item связан с приложением из единого реестра приложений
- **THEN** его название соответствует зарегистрированному приложению, а активация выполняется через публичное действие Window Manager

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
