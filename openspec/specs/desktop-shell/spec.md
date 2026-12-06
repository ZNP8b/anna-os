# desktop-shell Specification

## Purpose

Определяет визуальную и адаптивную оболочку рабочего стола AnnaOS: системную панель, пастельную рабочую область, маскота, основные плитки и Dock. Оболочка предшествует менеджеру окон и не приписывает плиткам функциональность приложений.

## Requirements

### Requirement: Desktop shell fills the available viewport
Рабочий стол AnnaOS SHALL занимать доступную область viewport и SHALL сохранять композицию референса `design-reference.svg`: верхняя системная панель, свободная рабочая область и нижний компактный Dock. При нехватке высоты содержимое SHALL оставаться доступным посредством вертикальной прокрутки, а не обрезаться.

#### Scenario: Desktop viewport
- **WHEN** пользователь открывает AnnaOS при viewport 1440×900 или 1024×768
- **THEN** рабочая область занимает экран, основные зоны остаются различимыми, а рабочий стол не требует горизонтальной прокрутки

#### Scenario: Short viewport and dynamic browser height
- **WHEN** доступная высота мала или меняется при показе панелей мобильного браузера
- **THEN** декоративные отступы и маскот уменьшаются прежде текста, содержимое не обрезается, а при необходимости доступна вертикальная прокрутка

### Requirement: System bar displays AnnaOS and local date and time
Системная панель SHALL отображать название AnnaOS и актуальные дату и время по локальным часам устройства.

#### Scenario: Current local time
- **WHEN** пользователь просматривает рабочий стол
- **THEN** панель показывает AnnaOS и дату/время, соответствующие текущему локальному времени

#### Scenario: Consistent system bar typography
- **WHEN** системная панель отображается на desktop, tablet или mobile
- **THEN** название сохраняет размер 20px и насыщенность 600, а дата/время — 16px и насыщенность 400 без масштабирования через viewport units

### Requirement: Desktop shows four primary visual tiles
Рабочий стол SHALL показывать четыре подписанные плитки-приложения «Обо мне», «Работы», «Контакты» и «Резюме» в читаемой сетке. Подписи SHALL сохранять размер 16px, насыщенность 400 и line-height 1.2 во всех viewport. Каждая плитка SHALL быть семантической доступной кнопкой запуска соответствующего приложения с видимым клавиатурным фокусом; hover-оформление сохраняется без изменения композиции.

#### Scenario: Primary tiles are presented
- **WHEN** пользователь открывает рабочий стол
- **THEN** он видит четыре плитки с указанными названиями, каждая с различимой иконкой и подписью

#### Scenario: Tile receives hover
- **WHEN** указатель наведён на основную плитку
- **THEN** на устройстве с hover и точным указателем её hover-оформление визуально различимо и не меняет назначение плитки

#### Scenario: Launch an application from its tile
- **WHEN** пользователь нажимает, касается или клавиатурой активирует основную плитку
- **THEN** открывается или активируется соответствующее окно согласно требованиям `window-manager`

#### Scenario: Tiles have no premature application behavior
- **WHEN** пользователь запускает приложение плиткой на этапе window manager
- **THEN** плитка открывает только демонстрационное окно и не изображает реализованными реальные данные или функции портфолио-приложения

### Requirement: Desktop displays a friendly mascot in the open workspace
Рабочая область SHALL показывать отдельного дружелюбного маскота, соответствующего образу в `design-reference.svg`, не подменяя интерфейс вставленным изображением всей сцены референса.

#### Scenario: Mascot illustration
- **WHEN** пользователь открывает рабочий стол
- **THEN** маскот виден в свободной центральной части, не перекрывает панель, плитки или Dock и сохраняет читаемость на узком экране

### Requirement: Dock stays visible beside the Mobile App Mode workspace
Нижний Dock SHALL показывать компактную светлую панель со стилизованными иконками Photoshop, Illustrator, InDesign, Figma, AI Studio, PDF Reader и Browser в этом порядке без постоянных текстовых подписей. Оформление SHALL соответствовать AnnaOS; desktop размеры иконок SHALL сохранять базовый масштаб около 63–65px, mobile-размеры SHALL изолироваться responsive breakpoint, а иконки SHALL выглядеть скруглёнными квадратами, не кругами. Dock SHALL оставаться видимым в отдельной системной строке в desktop presentation, на mobile home и при открытом приложении в Mobile App Mode. В Mobile App Mode Dock SHALL оставаться вне `.workspace` и SHALL NOT перекрывать содержимое приложения; magnification в этом режиме выключен. Элемент, связанный с зарегистрированным приложением, SHALL запускать или активировать его через Window Manager; незарегистрированные приложения остаются inert placeholders.

#### Scenario: Dock items keep their order and actions
- **WHEN** пользователь просматривает Dock
- **THEN** он видит семь различимых иконок в указанном порядке; зарегистрированные Photoshop, AI Studio и Browser запускаются или активируются через Window Manager, а остальные элементы остаются inert placeholders

#### Scenario: Dock placeholder icons
- **WHEN** пользователь активирует Illustrator, InDesign, Figma или PDF Reader в Dock
- **THEN** элементы остаются инертными placeholders, не открывают окно и не показывают состояние запущенного приложения

#### Scenario: Desktop Dock geometry
- **WHEN** Dock отображается на desktop
- **THEN** семь фиксированных иконок сохраняют базовый desktop-масштаб около 63–65px, расстояния между ними адаптируются так, чтобы компактная панель по возможности оставалась в пределах примерно 580px, а magnification не создаёт горизонтальную прокрутку

#### Scenario: Dock icon shape
- **WHEN** иконка Dock отображается как квадрат
- **THEN** её радиус достаточно мал, чтобы сохранялся квадратный силуэт со скруглёнными углами, а не круглая форма

#### Scenario: Dock remains visible in mobile app mode
- **WHEN** мобильное приложение занимает рабочую область
- **THEN** все семь иконок Dock помещаются в отдельной системной строке вне `.workspace`, не перекрывают приложение и не меняют размеры измеряемого `.workspace`; magnification выключен, а при возврате на mobile home Dock остаётся видимым

#### Scenario: Unregistered application remains a placeholder
- **WHEN** пользователь активирует Dock item, для которого нет зарегистрированного приложения
- **THEN** AnnaOS не открывает пустое окно, не создаёт экземпляр и не показывает ложное состояние запущенного приложения

#### Scenario: Dock item represents a registered application
- **WHEN** Dock item связан с приложением из единого реестра приложений
- **THEN** его название соответствует зарегистрированному приложению, а активация выполняется через публичное действие Window Manager

### Requirement: Dock magnification follows pointer distance continuously
На устройствах с точным hover-указателем Dock SHALL плавно увеличивать иконки в зависимости от расстояния от указателя до их центров. Влияние SHALL плавно ослабевать для соседних иконок и исчезать за пределами заданного радиуса. Magnification SHALL учитывать все семь Dock items независимо от регистрации приложения, а информационная tooltip SHALL показывать название каждого элемента.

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
- **WHEN** пользователь наводит точный указатель на любой inert placeholder Dock
- **THEN** placeholder участвует в magnification и показывает информационную tooltip со своим названием, но не открывает окно, не показывает running indicator и не запускает launch bounce

#### Scenario: Magnification and information for registered Browser
- **WHEN** пользователь наводит точный указатель на зарегистрированный Browser item
- **THEN** Browser участвует в той же magnification и показывает tooltip с названием, сохраняя running indicator и активацию через Window Manager

### Requirement: Dock launch actions mirror Window Manager state
Dock SHALL отображать производное состояние экземпляров из единого Window Manager и SHALL NOT хранить или менять оконную геометрию самостоятельно. Активация зарегистрированного Dock item SHALL соблюдать singleton lifecycle существующего приложения. При запуске закрытого зарегистрированного приложения Dock SHALL сначала проиграть ровно два плавных прыжка общей длительностью около 1.4 секунды и открыть приложение только после их завершения; повторные активации того же item во время прыжков SHALL NOT создавать дополнительный запуск. При `prefers-reduced-motion` прыжки SHALL быть пропущены, и приложение SHALL открыться сразу.

Фактическая пользовательская проверка запуска, активации, восстановления, running indicator и launch bounce SHALL выполняться на реально зарегистрированном Dock-приложении. SHALL NOT добавляться фиктивные приложения или окна ради проверки.

#### Scenario: Launch a closed registered application
- **WHEN** пользователь активирует Dock item зарегистрированного закрытого приложения
- **THEN** сначала проигрываются два плавных прыжка общей длительностью около 1.4 секунды и после их завершения открывается один экземпляр приложения посредством публичного Window Manager action

#### Scenario: Ignore repeated activation during launch bounce
- **WHEN** пользователь повторно активирует тот же Dock item, пока проигрываются прыжки запуска
- **THEN** последовательность не перезапускается и не создаёт дубликат окна

#### Scenario: Skip launch bounce for reduced motion
- **WHEN** пользователь активирует закрытое зарегистрированное приложение при включённом `prefers-reduced-motion`
- **THEN** прыжки пропускаются и приложение открывается сразу

#### Scenario: Activate an open application
- **WHEN** пользователь активирует Dock item приложения с уже открытым экземпляром
- **THEN** существующий экземпляр становится активным без создания дубликата

#### Scenario: Restore a minimized application
- **WHEN** пользователь активирует Dock item свёрнутого приложения
- **THEN** тот же экземпляр восстанавливается и становится активным с сохранением его состояния и геометрии

#### Scenario: Reflect changes made outside the Dock
- **WHEN** приложение открывается, сворачивается, восстанавливается или закрывается через другое публичное действие Window Manager
- **THEN** соответствующий Dock item автоматически показывает актуальное производное состояние; после закрытия индикатор запущенного приложения исчезает

#### Scenario: Functional acceptance uses a registered application
- **WHEN** пользователь проверяет запуск, активацию, восстановление, running indicator и launch bounce
- **THEN** проверка выполняется на реально зарегистрированном Dock-приложении без создания фиктивных приложений или окон

#### Scenario: Functional acceptance waits for a real Dock application
- **WHEN** в Dock ещё нет ни одного реально зарегистрированного приложения
- **THEN** запуск, активация, восстановление, running indicator и bounce остаются непроверенными пользовательски до подключения первого функционального приложения; фиктивное окно не создаётся

### Requirement: Dock typography remains consistent across viewports
Марки всех приложений Dock, включая PDF, SHALL использовать размер 1.7rem на desktop, 1.25rem при ширине viewport до 900px и 0.875rem при ширине до 560px. Насыщенность SHALL оставаться 700, line-height — 1. Размер SHALL переключаться на breakpoint’ах, а не плавно масштабироваться вместе с viewport.

#### Scenario: Consistent Dock typography
- **WHEN** Dock отображается на desktop, tablet или mobile
- **THEN** марки используют размер для соответствующего breakpoint’а, сохраняя насыщенность 700 и line-height 1; PDF не получает отдельного меньшего размера

### Requirement: Desktop adapts to mobile viewport
Рабочий стол SHALL сохранять доступность названий, основных плиток и семи Dock-иконок на узких экранах, перестраивая компоновку без горизонтального переполнения. Четыре плитки SHALL оставаться в ряд, пока доступная ширина позволяет сохранить читаемые подписи; на узких мобильных экранах они SHALL перестраиваться в сетку 2×2. Desktop-размер Dock-иконок SHALL оставаться около 63–65px; responsive интервалы и компактный mobile-трек SHALL обеспечивать размещение всех семи элементов при ширине от 320px без автоматического уменьшения всех иконок.

#### Scenario: Narrow mobile viewport
- **WHEN** пользователь открывает рабочий стол при ширине viewport 390px или 320px
- **THEN** системная панель, маскот, четыре основные плитки и семь Dock items остаются различимыми и доступными без горизонтальной прокрутки

#### Scenario: Supported viewport matrix
- **WHEN** рабочий стол отображается при 1920×1080, 1440×900, 1280×720, 1024×768, 768×1024, 820×1180, 430×932, 390×844, 375×667 или 320×568
- **THEN** композиция выбирает ряд из четырёх плиток либо мобильную сетку 2×2 по доступной ширине, не растягивает группу плиток на больших экранах, сохраняет все семь Dock items в пределах viewport и учитывает safe-area

#### Scenario: Mobile landscape
- **WHEN** рабочий стол отображается в мобильной альбомной ориентации с малой доступной высотой
- **THEN** вертикальные отступы и размер маскота сокращаются раньше текста, Dock остаётся компактным, а при нехватке места содержимое доступно вертикальной прокруткой
