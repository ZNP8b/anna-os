# Design

## Context

См. `proposal.md` для мотивации и `specs/ai-studio/spec.md` для контракта приложения.

- `src/windows/appRegistry.ts` — единый типизированный `AppDefinition` с компонентом, title, icon, initial bounds и minimum size; `AppId` выводится из ключей registry.
- `WindowFrame` — единая оконная рамка. Сейчас его `WindowContent` использует `overflow: auto`, а `AppView` получает `appId` и общие portfolio actions. `WindowManager` не размонтирует экземпляр при minimize/mobile home и завершает close после exit-анимации.
- `windowStore.close()` синхронно выставляет `isClosing`, скрывает app от interaction и увеличивает lifecycle revision; физическое удаление происходит после exit. App subtree может получить общий instance lifecycle context и немедленно прекратить принадлежащую приложению работу, не меняя Window Manager store.
- Dock связан с registry для зарегистрированных приложений, отображает derived state Window Manager и остаётся видимым в собственной системной строке в Mobile App Mode и на home. У AI Studio нет desktop tile.
- Window Manager определяет desktop/mobile presentation по стабильным измеренным размерам workspace, не по марке устройства или ориентации. CSS Container Queries уже применяются для layout.
- CSS Modules, CSS tokens, Motion, `lucide-react`, `usehooks-ts`, Zustand, `publicAssetUrl()` и Yet Another React Lightbox уже установлены. Works lazy-loads свой `ProjectLightbox`; его поведение и lazy boundary должны сохраниться при extraction в `src/shared`.
- В `public/assets/portfolio/` нет нужных двух изображений крема. Существующие SVG не подходят как подмена. Vite base path формирует `publicAssetUrl()`.

## Goals / Non-Goals

**Goals:**

- Выбрать общий декларативный `AppDefinition.contentLayout` и применять его только в общей оконной оболочке.
- Сохранить portfolio приложения в текущем document-scroll режиме без изменений их содержимого и геометрии.
- Вести ручное desktop управление, mobile automatic reveal и воспроизведение через один instance-owned Zustand store/actions.
- Подготовить typed app actions для внешнего вызывающего кода без universal discovery/command infrastructure до StoryPlayer.
- Сохранять React identity, app state и scroll across presentation changes; отменять async work при reset и с начала фактического close.

**Non-Goals:**

- Переписывание Window Manager, отдельный frame для AI Studio, appId-ветвления, универсальная система настройки layout или отдельный глобальный store AI Studio instances.
- StoryPlayer, общий action registry/discovery, command engine/event bus, Photoshop/другие приложения, виртуальная файловая система или передача image data между приложениями.
- Персистентные пользовательские данные, сеть, backend, настоящая AI-генерация либо фиктивные production assets.

## Decisions

### 1. Общий декларативный WindowContent layout

Добавить обязательный тип `contentLayout: "document" | "application"` в существующий `AppDefinition`:

- `document`: текущая реализация без изменения геометрии, padding и визуального результата; `WindowContent` сам является scroll host всего документа. Все существующие portfolio records явно задаются как `document`.
- `application`: общий `WindowContent` ограничен доступной шириной/высотой (`min-width/min-height: 0`, flex child, `overflow: hidden`, без собственного scroll), и передаёт ограниченное пространство приложению. Само приложение выстраивает внутренние панели и необходимые независимые scroll regions. AI Studio задаётся как `application`.

`WindowFrame` читает только `definition.contentLayout`, назначает общую layout-модификацию `WindowContent` и сохраняет единый titlebar/frame. Условий по `AppId` нет в WindowFrame, AppView, Window Manager или CSS. Общая оболочка не навязывает число внутренних scroll regions: обоснованные области принадлежат app layout, конкурирующая прокрутка с внешним `WindowContent` и необоснованная nested scrolling не допускаются.

Для будущих Photoshop/Figma достаточно задать `contentLayout: "application"` в записи registry; Window Manager и общий lifecycle не меняются. Отдельная сложная система размеров/панелей не нужна.

### 2. Состояние конкретного application instance

Выбрать **экземплярный Zustand vanilla store**, а не reducer с самостоятельно написанным action adapter:

- Application component создаёт `createStore<AiStudioStore>()` один раз для mounted keyed instance через lazy initializer, читает его в React через `useStore(store, selector)`.
- Zustand vanilla API уже даёт `getState`, `setState` через typed actions и `subscribe`; нет отдельной ручной реализации subscribe/useSyncExternalStore bridge.
- Store/controller создаётся на client-safe initial state без `window`, измерений, случайных значений или таймеров. Browser-only `Image`, timers и MediaQuery subscription включаются лишь после user action/effect.
- Store содержит только состояние одного экземпляра, подготовленные данные/status и внутреннюю revision. Timer/image loader принадлежат instance controller рядом с этим store. Общий `AppInstanceContext` с `instanceId` и lifecycle signal (включая close-start) вводится в блоке 2, до запуска playback или image preload. Close-start отменяет работу; controller/store окончательно освобождаются при unmount. Нет module-level map, единого store всех экземпляров или данных чата в Window Manager Zustand.
- React UI, desktop manual input, mobile automatic reveal и typed application actions вызывают одни actions. Селекторы удерживают частые streaming renders внутри AI Studio.
- React Strict Mode безопасен: создание store чистое, scheduler не запускается в render, эффекты имеют symmetric setup/cleanup, operation revision отвергает устаревшие callbacks.

Альтернатива — `useReducer` плюс внешняя action/subscription abstraction — потребовала бы вручную создавать второй store-like механизм ради `getState/subscribe`. Экземплярный vanilla Zustand использует уже выбранную зависимость и не делает состояние глобальным.

### 3. Typed application actions и граница StoryPlayer

Экспортировать AI Studio-specific типизированные actions/snapshot вместе с фабрикой store/controller. Handle конкретного экземпляра предоставляет actions и vanilla Zustand `getState()/subscribe()`; будущий caller, который получил handle, вызывает приложение напрямую, не через DOM или клавиатурные события.

Actions покрывают `selectConversation`, `revealPrompt`, `startAutomaticPromptReveal`, `submitPrompt`, `cancelCurrentOperation`, `resetConversation` и чтение snapshot. Snapshot включает `instanceId`, `operationRevision`, `conversationId`, `turnId/index`, точную phase, revealed/total prompt code points, completion статусы response/turn и stable `imageId` с `loading | ready | error`. StoryPlayer может ожидать определённый turn/image на vanilla `subscribe` и сверять identifiers, а не угадывать по одному `ready`.

Сейчас не нужен механизм discovery: UI создаёт/владеет handle экземпляра, а внешний код может вызывать actions, если он получил этот typed handle. Когда StoryPlayer появится, отдельный change добавит минимальное общее получение handle mounted instance и ожидание open/ready для любых приложений. Не вводить сейчас per-app controller registry в AppView/Window Manager, общий bus, event DSL или StoryPlayer. Общий `AppInstanceContext` передаёт компоненту идентичность экземпляра и lifecycle сигнал (включая начало close), не регистрируя app actions.

### 4. Детерминированная модель разговора и runtime state machine

Сохранить декларативную структуру `conversation → turns → prompt/response/images/playback`, отделённую от UI. Один demo conversation `cream-product-ad` содержит два последовательных prompt, естественные краткие ответы и по одному стабильному image id на turn. На interface постоянно присутствует одна спокойная демонстрационная отметка; не повторять disclaimer в сообщениях/подписях каждого результата.

Runtime store хранит `conversationId`, immutable scripted `messages`, `turnIndex`, revealed prompt code-point count, phase, response revealed count/text, asset load status, active `operationRevision` и текущий run. Произвольный введённый текст и содержимое paste/IME нигде не сохраняются. Derived `canSubmit`, prompt prefix, response complete и `isConversationComplete` вычисляются селекторами.

Фазы:

```text
initialEmpty (revealedCount = 0)
  ├─ manual reveal ─> promptPartial ─> promptReady
  └─ automatic start ─> promptAutoRevealing ─> promptReady
initialEmpty/promptPartial/promptReady
  └─ manual submit (revealedCount > 0) ─> promptCompleting (if partial)
promptReady ── submit ─> responseStreaming
promptCompleting ── prompt completed ─> responseStreaming
promptReady ── automatic-mode submit ─> responseStreaming
responseStreaming ── response complete ─> imageGenerating (if images)
imageGenerating + independent asset loading ─> imageLoading (if still pending)
imageGenerating/imageLoading + asset ready/error ─> turnComplete
turnComplete ── next scripted turn ─> initialEmpty (automatic, revealedCount = 0)
turnComplete ── final turn ─> conversationComplete
```

`promptReady` означает только полное раскрытие, но не является обязательным условием ручной отправки. Manual chunk size задаётся локальной конфигурацией AI Studio; начальное значение — 4 Unicode code points на одно текстовое действие. В manual input mode submit разрешён из `promptPartial` и `promptReady`, только если `revealedCount > 0`. Partial submit синхронно захватывает turn и переходит в `promptCompleting`: общий instance scheduler равномерно раскрывает остаток непосредственно в composer за ограниченный настраиваемый интервал (начально 600ms), затем добавляет полный prepared prompt и начинает ответ. Уже полностью раскрытый prompt отправляется без задержки. Reduced motion завершает остаток синхронно. В это время повторная отправка, ручное редактирование и параллельный reveal заблокированы; reset и close-start отменяют scheduler, увеличивают revision и делают callback stale. Minimize не отменяет работу. Composer очищается после фиксации отправки; сообщение плавно появляется в истории, но Motion callback не управляет бизнес-переходами. В automatic mode отправка заблокирована, пока текущий automatic reveal активен. Empty composer не отправляется. Backspace/repeat уменьшает `revealedCount`; полный prompt становится partial, а удаление до нуля — `initialEmpty`. Для следующего turn draft начинается пустым с нулевым count; он не раскрывается заранее.

Временный текстовый режим блока 2 добавляет готовый локальный ответ сразу после отправки; для turn с продолжением он автоматически активирует следующий turn с пустым доступным composer, сохраняя историю. После последнего turn состояние становится `conversationComplete`; для нового прохождения используется «Новый чат». Бизнес-переход не ожидает Motion animation. Блок 3 реализует реальные response/generation/resource jobs и переводит turn в `turnComplete` только после response и resource settlement; image timeout и связанные cancellation states принадлежат этому будущему playback scope, а не текущему text-only shell.

Бизнес-фаза не зависит от Motion callbacks. Один instance-owned controller владеет всеми async operations и не допускает конфликтующих playback jobs или parallel turns. Playback delay и bounded image resource timeout могут иметь отдельные обоснованные timer handles; дополнительный универсальный scheduler framework не создаётся. Reset/select/close-start отменяет все принадлежащие экземпляру операции. Callbacks проверяют `instanceId`, operation revision и target turn/image id и игнорируются при несовпадении; preload выполняется независимо от видимости окна.

`prefers-reduced-motion` передаётся общему action при submit: partial completion завершается синхронно без ожидания. Live handling смены preference во время typing/streaming и пропуск generation delay реализуются в блоке 3 вместе с соответствующими playback jobs; image loading при этом всё равно отражает фактический ресурс.

`cancelCurrentOperation` не является pause и не обещает resume. В блоке 2 reset/close-start отменяют automatic reveal и pending submit completion; закрытие сохраняет незавершённый manual prefix для возможного восстановления, но отменяет его submit. Полные cancellation transitions для response streaming, generation и image resource реализуются в блоке 3 вместе с этими jobs. Во всех реализуемых операциях принадлежащие handles очищаются, revision увеличивается и stale callbacks игнорируются.

### 5. Desktop manual Scripted Input

Desktop input mode использует обычный controlled `<textarea>`, значение которого — только prefix prepared prompt по Unicode code points. Каждое текстовое действие открывает настроенный manual chunk (начально 4 code points); произвольные символы не сохраняются. Backspace сокращает раскрытую часть, paste не читает buffer и не заменяет draft, Enter/button вызывают один guarded submit полного подготовленного prompt. Если prompt раскрыт частично, остаток быстро и равномерно допечатывается в composer перед фиксацией сообщения.

Input handling остаётся scoped textarea:

- `beforeinput` распознаёт inputType, предотвращает произвольную DOM-мутацию; текстовые действия раскрывают один configured chunk, deletion сокращает prefix.
- `onChange` — fallback для отсутствующего/позднего `beforeinput`; смотрит только на характер изменения, не передаёт DOM value в store.
- `onPaste` предотвращает insertion, не читая clipboard; ref transaction/token подавляет дубли между paste/beforeinput/change.
- Composition guard игнорирует промежуточную IME composition; compositionend/commit раскрывает ровно один chunk. `isComposing` Enter не отправляет. Связанные beforeinput/onChange/composition events dedupe одной транзакцией.
- Обрабатывать только scoped input и Enter submit. Не использовать global key handlers. Не отменять selection/navigation, Tab, Escape, copy/select-all или системные shortcuts; не ломать нативное удержание Backspace. Нулевой prompt не отправляется.

В automatic input mode не фокусировать редактируемый textarea и не открывать экранную клавиатуру. Manual mode остаётся доступен на любом primary input с hover либо non-coarse pointer независимо от ширины и Window Manager presentation.

### 6. Automatic input и выбор режима ввода

Input mode определяется исключительно primary input capabilities, не Container Query, шириной или user-agent: **automatic** при `(pointer: coarse)` и `(hover: none)`; во всех остальных случаях **manual**. `usehooks-ts`/MediaQuery hook сообщает capability. Desktop/mobile Window Manager presentation и Container Queries независимо определяют только геометрию и визуальную композицию. Поэтому touch-first устройство использует automatic input также в Desktop Window Mode, узкое desktop окно с primary mouse остаётся manual, а hybrid device следует своему primary pointer/hover.

Mobile initial composer показывает слегка приглушённую/размытую декоративную репрезентацию draft, помеченную `aria-hidden`, и настоящую семантическую кнопку «Ввести промпт» с Lucide icon и touch target. Не делать скрытую textarea focusable. Нажатие вызывает общий `startAutomaticPromptReveal()` action; тот же scheduler последовательно раскрывает prefix с локально заданным темпом. После полного reveal доступна кнопка Send; отправляет только отдельное действие пользователя. Не вызывать экранную клавиатуру.

При presentation/capability changes меняются только controls/layout; состояние и revealed count сохраняются, активный automatic reveal не запускается повторно. Пока он активен, ручное редактирование и повторный start недоступны. Если capability переключилось на manual, текущий набор завершается или пользователь отменяет его; конфликтующий ручной ввод остаётся заблокирован до завершения/отмены. Если выбран automatic mode и сохранён partial prompt, явная кнопка запускает новый reveal с текущей позиции; автоматического запуска при переключении нет. Reduced motion завершает оставшийся набор немедленно. Reset/close-start отменяет; minimize/home продолжает.

### 7. Image resources, generation и hidden lifecycle

Подготовленный turn имеет stable `imageId`, root-relative local path, meaningful alt, intrinsic width/height из фактического файла, origin/provenance и опциональный same-origin download filename. Aspect ratio не фиксируется как 4:3: UI использует реальные intrinsic dimensions, `height:auto`, `object-fit:contain`, container max width. Два изображения показывают один продукт: initial composition и brighter refinement с продуктом правее и свободной областью слева. Не вставлять рекламный текст в изображение. Имена файлов/формат выбираются после поставки; сейчас resources не существуют.

После отправки/начала image stage controller вычисляет URL через `publicAssetUrl()` и создаёт browser `Image` preload, не зависящий от видимости WindowContent и `loading="lazy"`. Это локальная загрузка static resource; server/remote API не используется. Обрабатываются `onload`, `onerror`, кешированный `complete/naturalWidth`; callback принимает статус только для текущих instance/revision/turn/image id. Bounded resource timeout имеет принадлежащий тому же controller timer handle и переводит зависший resource в recoverable error. Generation simulation delay и asset `loading/ready/error` независимы: имитация может завершиться в minimized окне, preload продолжает работу, turn ожидает только bounded resource settlement, а не mount/visibility/UI `img.onload`.

UI показывает компактное превью результата, ограниченное примерно 240×320 CSS px, не искажая intrinsic aspect ratio. Пока локальный ресурс загружается, превью остаётся размытым; после ready `motion.img` плавно снимает blur. При reduced motion blur-анимация отключается. Реальный image элемент eager/обычный, поскольку ресурс уже предзагружен; hidden/minimized presentation не является условием готовности. Error остаётся видимым с alt/caption и разрешает следующий turn. Reset/select/close инвалидирует и очищает scheduler/preloader callbacks. Reduce motion сокращает только simulation, не объявляя незагруженный файл готовым.

Скачать можно только same-origin public asset с `downloadName` через `<a href download>`; без fetch/blob/backend. Передача файла в Photoshop/Figma и виртуальная файловая система вне scope.

### 8. Общая оконная рамка, scroll и responsive chat

AI Studio регистрируется с `contentLayout: "application"` и desktop initial bounds около 1000×700 CSS px в собственном `ai-studio` capability/registry record. Общее application layout `WindowContent` не прокручивается и ограничивает доступную app область; внутри AI Studio sidebar неподвижен, composer закреплён flex layout, только message history является scroll region. При необходимости dialog preview/lightbox overlay не создают вложенный scroll viewport истории. На узкой ширине sidebar скрывается, но «Новый чат» остаётся доступен; layout задаётся Container Queries без изменения input mode.

История при росте следует вниз только если пользователь до изменения был у конца; если прокручен вверх, новые сообщения не двигают его viewport. Reset выставляет историю в начало. Текущая позиция внутреннего scroll остаётся в persistent instance через minimize/restore/presentation change.

Для document app layout WindowContent остаётся без визуальных изменений и прокручивает всю страницу приложения. Нельзя вводить CSS исключения по имени AI Studio или отдельный WindowFrame.

### 9. Lifecycle, закрытие и экземплярный context

Сохраняется существующий Window Manager lifecycle:

- open впервые: keyed application subtree создаёт новый typed AI Studio store с initial empty conversation;
- minimize и mobile home: subtree остаётся mounted/inert; state, scroll и playback продолжаются;
- restore/activate: тот же instance/handle возвращается без повторного запуска;
- reset: текущий instance остаётся, operation revision увеличивается, все playback/load callbacks отменяются, состояние возвращается к initial;
- close-start: общий `AppInstanceContext` сообщает `instanceId`, closing state и lifecycle revision при начальном `close()` state change; controller синхронно блокирует actions и отменяет принадлежащие операции, но не уничтожает mounted store до unmount. Если Window Manager повторно открывает приложение во время exit и общей lifecycle revision отменяет close для того же экземпляра, context возвращается в active state с новой lifecycle revision: живой controller принимает actions только через актуальный lifecycle context, а lifecycle-bound actions/callbacks прежней revision отвергаются. Controller не сохраняет необратимый disposed flag до фактического unmount; окончательный unmount освобождает controller/store. Идентификатор старого instance никогда не перенаправляется на новый.

Context общий для приложений и содержит только `instanceId`, lifecycle/closing state и общие Window Manager actions, не messages/prompts. Эти primitives реализуются в блоке 2 до любого async playback. AI Studio не требует особого ветвления close в Window Manager. Подписки на частые AI state changes не подключаются к Window Manager.

### 10. Диалог, визуальный язык и доступность

Сохранить обычную структуру AI chat: sidebar с названием беседы, «Новый чат», empty/welcome state, user/assistant messages и нижний composer; позднее блок 3 добавляет generation status и result preview. Не показывать мастер-подобную кнопку продолжения, пояснения Apply-этапов, повторные disclaimers или роль «AI Studio · сценарий». Сохранить AnnaOS palette/spacing/typography и Lucide controls; не копировать бренд конкретного чат-сервиса и не добавлять фальшивую историю. Одна постоянная ненавязчивая отметка объясняет демонстрационный характер без реального AI. Ответы звучат естественно; не представлять кейс как коммерческую работу Ани.

Композиция:

```text
Desktop application layout                    Touch-first app layout
┌──────────────────────────────────────┐       ┌──────────────────────────┐
│ AI Studio       + Новый чат          │       │ + Новый чат   AI Studio  │
├──────────────────┬───────────────────┤       ├──────────────────────────┤
│ Scenario         │ Message history   │       │       History            │
│ (one demo only)  │ (internal scroll) │       │       (scroll)           │
│                  │                   │       ├──────────────────────────┤
│                  │                   │       │ [приглушённый prompt]    │
│                  │                   │       │ [✎ Ввести промпт]       │
└──────────────────┴───────────────────┘       └──────────────────────────┘
В automatic input mode: тот же draft постепенно появляется; экранная клавиатура
не открывается. По завершении видна явная кнопка отправки.
```

Status сообщает переходы `AI отвечает`, `Создаю изображение`, `Ответ готов` отдельным `role=status`, не live-updating каждый символ. Manual composer и automatic-input/cancel actions keyboard reachable; hidden decorative blur не дублирует текст для screen reader. Ошибка загрузки сообщается текстом. Touch targets ориентированы на 44px. Reduced motion убирает blur/typing/shimmer/scale; контент и отправка доступны. Начальный render deterministic и SSR-safe.

Временный текстовый Apply-shell допечатывает остаток partial prompt перед отправкой, затем очищает composer и сохраняет отправленное сообщение в истории. Готовый ответ показывается сразу. Следующий turn становится доступен автоматически после фиксации ответа. Кнопка отправки имеет сдержанные hover/pressed состояния, а новые сообщения — короткое ненавязчивое появление; эффекты отключаются при reduced motion. Focus indicator не отключается: для клавиатурной навигации он остаётся видимым, но не должен выглядеть как постоянная декоративная рамка при обычном взаимодействии указателем.

### 11. Shared Lightbox

Перенести текущий Works `ProjectLightbox` wrapper в `src/shared` с теми же Yet Another React Lightbox plugins/API, Captions, Zoom, локализованными labels, reduced-motion поведением, доступностью и focus return. Works сохраняет прежний lazy + Suspense boundary и прежний observable behavior; AI Studio применяет такую же lazy boundary. Не создавать другой image viewer или универсальную gallery. Скачать только если same-origin resource надёжен и доступен корректным `download` link.

### 12. Порядок реализации и проверки

Решения, влияющие на последующие блоки — layout enum, vanilla store, shared actions, state machine/controller, instance identity и close-start lifecycle signal — утверждаются в этом design; общие lifecycle primitives реализуются в блоке 2 до любого async playback. Порядок и независимые user gates зафиксированы шестью последовательными блоками в `tasks.md`.

Между Apply-блоками интерфейс остаётся честно функциональным на уже реализованном уровне: block 2 показывает полный статический scripted response сразу, без streaming, image placeholder, отсутствующего asset URL или статуса «Создаю изображение». Block 3 заменяет этот временный вид на streaming/generation только вместе с подключением двух реально поставленных локальных assets. До этого пользовательский gate block 2 проверяет оба prompt, partial completion/submit, автоматический переход turn и reset.

## Risks / Trade-offs

- [Browser input event sequences дублируют одно desktop IME/paste действие] → scoped beforeinput/onChange fallback, paste interception, composition guard и transaction deduplication; принимать desktop input отдельно.
- [Hybrid primary input не совпадает с дополнительным touch pointer] → deterministic policy использует именно Mobile App presentation плюс `(pointer: coarse) and (hover: none)`; не sniff-ить user-agent и не менять режим из-за узкого контейнера.
- [Vanilla store случайно становится глобальным] → store создаётся/освобождается на keyed app instance; Window Manager содержит только window facts; общей action discovery пока нет.
- [Close exit оставляет отложенный action] → общий instance context сообщает close synchronously по close state; controller block/cancel + revision guard до физического unmount.
- [Скрытая/lazy image загрузка зависает] → detached `Image` preload не зависит от UI visibility, generation отделена от resource state, timeout завершает ошибку, а stale callbacks проверяют instance/revision/image id.
- [Смена reduced motion повторно проигрывает/зависает] → активная job завершается один раз общим scheduler action, timer очищается, revision не переиспользуется.
- [Новые application layout стили затрагивают portfolio apps] → модификатор выбирается только registry `contentLayout`; `document` сохраняет прежние class rules/padding; пользовательская регресс-проверка Works входит в acceptance.
- [Подготовленных изображений ещё нет] → не ссылаться на несуществующие файлы; image delivery block требует согласованных ресурсов, реальных размеров и provenance.
- [Внешнее управление слишком рано ведёт к command framework] → экспортировать typed actions/handle/snapshot на экземпляр; discovery/wait-open infrastructure включать только в отдельный StoryPlayer change.

## Migration Plan

Нет пользовательских данных или серверной миграции. Существующие portfolio `AppDefinition` получают `document` и сохраняют результат. AI Studio `application` регистрируется только в общей оболочке. Rollback: удалить AI Studio registry/Dock binding и app subtree; `document` остается прежним; shared Lightbox можно вернуть в Works без изменения observable behavior. Общие app layout и lifecycle изменения остаются полезным registry contract.

Тесты, сборки, Playwright и browser automation запрещены `AGENTS.md`. Разрешённые статические проверки (OpenSpec validation, lint/typecheck и `git diff --check`) выполняются по tasks; ручную пользовательскую приёмку проводит пользователь после каждого gate. Не заявлять непроведённые проверки.

## Open Questions

- Финальные имена, фактические пропорции/размеры и provenance двух локальных изображений уточняются только после отдельной поставки ресурсов; aspect ratio остаётся свободным.
- Скорость scripted reveal, response chunks и generation delay остаётся локальной playback-конфигурацией для визуальной приёмки и не меняет архитектуру или state contract.
