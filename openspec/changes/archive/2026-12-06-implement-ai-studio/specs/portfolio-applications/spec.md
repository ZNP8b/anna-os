# Spec Delta

## MODIFIED Requirements

### Requirement: Window applications share a single content scroll boundary
Каждое приложение SHALL использовать `contentLayout` из своего `AppDefinition`, принимающий `document` или `application`. В режиме `document` `WindowContent` сохраняет текущее общее поведение и прокручивает содержимое целиком. В режиме `application` `WindowContent` ограничен доступной областью и не является независимым scroll host; приложение самостоятельно размещает панели и обоснованные scroll regions. Неподвижный `WindowTitleBar` с controls всегда находится вне scroll viewport, единая оконная рамка сохраняется, а необоснованные вложенные или конкурирующие scroll regions запрещены. Режим не зависит от конкретного `AppId` и одинаков для desktop/mobile presentation.

#### Scenario: Scroll content in a desktop or maximized window
- **WHEN** пользователь прокручивает приложение portfolio в обычном или максимизированном окне
- **THEN** `WindowContent` прокручивает всё содержимое приложения как прежде, `WindowTitleBar` и controls остаются неподвижными, а приложение не получает визуальных или функциональных изменений

#### Scenario: Application layout owns its internal scrolling
- **WHEN** приложение с `contentLayout: "application"` показывает фиксированные панели и одну или несколько обоснованных scroll regions
- **THEN** `WindowContent` предоставляет ограниченную непереполняющую область без собственной прокрутки, внутренние области приложения доступны, а `WindowTitleBar` и controls остаются неподвижными

#### Scenario: Layout mode is selected through the registry
- **WHEN** новое приложение регистрируется с `contentLayout: "document"` или `"application"`
- **THEN** общий WindowFrame применяет соответствующую компоновку без проверки имени приложения, отдельного frame или изменения Window Manager lifecycle

#### Scenario: Scroll content in a full-screen mobile app window
- **WHEN** приложение в application layout отображается в полноэкранном Mobile App Mode
- **THEN** оно использует ту же identity и внутреннюю адаптивную компоновку, а WindowContent не создаёт конкурирующую прокрутку; document apps продолжают использовать прежнюю прокрутку WindowContent

#### Scenario: Restore a minimized application
- **WHEN** пользователь сворачивает и восстанавливает приложение
- **THEN** его document scroll либо позиции внутренних scroll regions сохраняются вместе с React identity приложения
