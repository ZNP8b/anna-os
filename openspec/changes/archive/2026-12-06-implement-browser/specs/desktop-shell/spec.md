# Spec Delta

## MODIFIED Requirements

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

#### Scenario: Magnification while a window is open
- **WHEN** указатель magnifies Dock рядом с обычным или максимизированным окном
- **THEN** размер workspace, геометрия и максимизированные bounds окна, System Bar и положение Dock остаются неизменными

#### Scenario: Interaction and feedback follow transformed icons
- **WHEN** кнопка визуально увеличена или смещена
- **THEN** её hit target и связанная визуальная обратная связь совпадают с текущей видимой позицией иконки, не оставаясь в исходном slot

#### Scenario: Neighbor spacing follows the animated size
- **WHEN** иконки увеличиваются, уменьшаются или меняют смещение в ходе spring-анимации
- **THEN** визуальные промежутки между ними соответствуют их текущим сглаженным размерам на протяжении всей анимации, а измеряемые slots остаются неподвижными

#### Scenario: Magnification near viewport edges
- **WHEN** увеличенная иконка или её tooltip приближается к краю viewport
- **THEN** визуальное содержимое остаётся доступным в viewport и не создаёт горизонтальную прокрутку страницы

#### Scenario: Magnification and information for placeholders
- **WHEN** пользователь наводит точный указатель на любой inert placeholder Dock
- **THEN** placeholder участвует в magnification и показывает tooltip со своим названием, но не открывает окно, не показывает running indicator и не запускает launch bounce

#### Scenario: Magnification and information for registered Browser
- **WHEN** пользователь наводит точный указатель на зарегистрированный Browser item
- **THEN** Browser участвует в той же magnification и показывает tooltip с названием, сохраняя running indicator и активацию через Window Manager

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
