# Spec Delta

## MODIFIED Requirements

### Requirement: Dock displays six non-functional visual placeholders
Нижний Dock SHALL показывать компактную светлую панель со стилизованными иконками Photoshop, Illustrator, InDesign, Figma, AI Studio и PDF Reader без обещания функциональности этих приложений и без постоянных текстовых подписей. На desktop размеры иконок SHALL сохранять уменьшенный примерно на 5–8% масштаб около 63–65px; mobile-размеры SHALL изолироваться responsive breakpoint. Иконки SHALL выглядеть скруглёнными квадратами, а не кругами. Dock SHALL оставаться доступным в desktop presentation и на mobile home, но SHALL быть скрытым при открытом приложении в Mobile App Mode.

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
