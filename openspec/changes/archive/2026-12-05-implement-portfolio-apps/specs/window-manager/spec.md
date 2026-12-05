# Spec Delta

## ADDED Requirements

### Requirement: Maximized windows and Dock do not overlap
В Desktop Window Mode максимизированное окно SHALL занимать всю доступную окнам рабочую область, оставляя Dock видимым и доступным с небольшим визуальным зазором; Dock и содержимое окна SHALL не перекрывать друг друга.

#### Scenario: Maximize a desktop window while Dock is visible
- **WHEN** пользователь максимизирует окно в Desktop Window Mode
- **THEN** окно занимает доступную рабочую область, его содержимое не уходит под Dock, а между оконной рамкой и Dock остаётся небольшой зазор

#### Scenario: Restore normal window bounds
- **WHEN** пользователь восстанавливает ранее максимизированное окно
- **THEN** оно возвращается к сохранённым normal bounds с допустимой коррекцией границ, а доступность Dock сохраняется

#### Scenario: Mobile full-screen presentation
- **WHEN** приложение открыто в Mobile App Mode
- **THEN** оно сохраняет существующее полноэкранное представление, Dock скрыт и не перекрывает содержимое

#### Scenario: Window interactions remain available
- **WHEN** пользователь перемещает, изменяет размер, сворачивает или восстанавливает обычное desktop-окно рядом с Dock
- **THEN** drag, resize, minimize и восстановление работают в доступных границах без скрытия заголовка или потери нормальной геометрии
