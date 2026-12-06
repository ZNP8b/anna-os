# Tasks

## 1. General WindowContent Layout & AI Studio Shell

- [x] 1.1 Добавить `AppDefinition.contentLayout: "document" | "application"` и явно задать его в каждом registry entry; `document` должен сохранить текущую геометрию/padding/scroll portfolio, `application` дать ограниченную область без внешнего scroll. Проверить отсутствие AppId conditions в `WindowFrame`, `AppView`, Window Manager и CSS.
- [x] 1.2 Подключить generic `contentLayout` class/attribute в общем `WindowContent`, сохранив единую рамку/title bar. Проверить, что любой registry app может выбирать оба режима декларативно, а Window Manager не зависит от режима.
- [x] 1.3 Зарегистрировать AI Studio как `application` singleton с Lucide AI icon, title, initial bounds 1000×700 и responsive minimum size; не добавлять desktop tile или route. Сверить, что bounds всех существующих apps остаются согласованными.
- [x] 1.4 Связать текущий AI Studio Dock item с `appId: "aiStudio"` без изменения порядка, magnification или общего Dock behavior; проверить launch/indicator через публичный Window Manager API.
- [x] 1.5 Создать визуальный AI Studio shell на общем application layout: sidebar, одна demo scenario label, «Новый чат», empty state, история, composer и единственная постоянная ненавязчивая demo notice; narrow layout скрывает sidebar, сохраняя действие нового чата.
- [x] 1.6 Проверить статически одну WindowFrame, отсутствие AI Studio-specific branching, независимость desktop/mobile window lifecycle и неизменность четырех portfolio app registry sizes/layout. Подготовить результат для пользовательской визуальной оценки.
- [x] 1.7 **User gate:** пользователь принимает общую WindowContent компоновку, неизменность portfolio apps, AI Studio shell/empty state и Dock launch. Отмечать выполненным только после явного подтверждения.

## 2. Conversation State & Desktop Scripted Input

- [x] 2.1 Описать типизированные static conversation/turn/image metadata и двухшаговый диалог о креме с естественными ответами, stable IDs и одной постоянной общей demo notice; не создавать ложную историю или утверждения о коммерческой работе Ани.
- [x] 2.2 Реализовать общие app-instance context primitives (`instanceId`, lifecycle revision, close-start/reopen signal) и AI Studio instance-owned vanilla Zustand store, typed actions и React selectors. Это prerequisite до async playback. Общий Window Manager lifecycle сохраняется без app-specific close logic.
- [x] 2.3 Реализовать typed phases/guards/snapshots для prompt операций и один instance-owned scheduler для automatic prompt reveal и ограниченного допечатывания перед submit. Обеспечить duplicate-submit protection, отмену scheduler при reset/close-start, stale revision guards, продолжение при minimize и отсутствие timers в UI. Будущие response/generation jobs, resource timeout и image callbacks не включены в завершение задачи и принадлежат блоку 3.
- [x] 2.4 Реализовать desktop controlled textarea: configured manual chunk из 4 Unicode code points, code-point prefix limit, scoped `beforeinput` + `onChange` fallback, Backspace/delete, paste protection, IME guard/dedupe, стандартные shortcuts и single submit. Arbitrary input не сохраняется; физическая клавиатурная приёмка отдельно выполняется в gate 2.7.
- [x] 2.5 Реализовать reset и text-only turn transitions: partial submit допечатывает prompt, затем показывает готовый локальный ответ; следующий turn активируется автоматически с пустым composer и нулевым `revealedCount`, история сохраняется; последний turn завершает разговор. Отмена текущей prompt/reveal operation не создаёт pause/resume engine. Отмены response/generation jobs принадлежат блоку 3.
- [x] 2.6 Завершить временный text-only shell без image paths, generation simulation, streaming UI и ложного статуса генерации. Частично раскрытый prompt плавно допечатывается перед отправкой, полностью раскрытый отправляется сразу; сообщение плавно появляется в истории, scroll-follow остаётся условным. Оставить одну постоянную demo notice без Apply-пояснений и сценарных шагов.
- [x] 2.7 **User gate:** пользователь принимает desktop manual input с физической клавиатурой, включая arbitrary chars, paste, Backspace hold, IME, Enter, shortcuts, partial/full prompt, пустую/повторную отправку и reset обоих turn. Gate не зависит от images, streaming/generation experience или экранной клавиатуры.

## 3. Automated Input & Generation Experience

- [x] 3.1 **Dependency/user gate:** до реализации/приёмки визуальных image results получить отдельную поставку двух согласованных локальных assets одного продукта. Затем зафиксировать stable image IDs, реальные proportions/dimensions, meaningful alt, provenance/license и существующие локальные paths. Не создавать production assets, не использовать несуществующие paths или принудительный 4:3; без поставки image-dependent tasks и gate остаются blocked.
- [x] 3.2 Выбирать automatic input по primary `(pointer: coarse) AND (hover: none)` независимо от Window Manager presentation; в остальных случаях manual. Container Queries и Window Manager определяют только визуальную компоновку. Проверить отсутствие user-agent/width detection и сохранение progress при capability/presentation changes.
- [x] 3.3 Для automatic mode добавить приглушённое composer представление, декоративный `aria-hidden` prompt и доступные Lucide actions «Ввести промпт»/«Отменить ввод». Использовать общий typed `startAutomaticPromptReveal` и instance controller; не фокусировать textarea/не вызывать экранную клавиатуру. Во время набора блокировать ручные edits, submit и повторный start. Проверить capability/presentation switch, явную отмену и новый start с сохранённого partial prompt.
- [x] 3.4 Реализовать reduced-motion live behavior: изменение preference завершает активную typing/streaming job один раз, очищает timer, пропускает generation delay, но не подменяет фактическое состояние image loading. Проверить reset/close cancel и minimize continuation.
- [x] 3.5 Реализовать response streaming и generation simulation через instance controller, отдельные generation phase и image `loading/ready/error/canceled` state, понятный status и recoverable error/timeout; предоставить явное cancel action. Проверить отсутствие character-by-character live announcements, stale updates и блокировки следующего turn после recoverable cancellation.
- [x] 3.6 Загружать текущий статический результат через `publicAssetUrl()` и detached `Image` preload, независимо от видимости/minimize/lazy UI; обработать cache-complete, load/error, bounded timeout, deployment base path и stale run/image callbacks. Проверить, что turn не ждёт `img.onload` в скрытом компоненте.
- [x] 3.7 Показать компактные превью с фактическим соотношением сторон и адаптивной шириной; плавно снимать blur через Motion после загрузки, отключая анимацию при reduced motion. Показывать accessible save link только при надёжном same-origin download filename; не реализовывать виртуальную FS/Photoshop handoff. Подготовить два turn для визуальной оценки.
- [x] 3.8 **User gate:** пользователь принимает automatic input на touch-first primary input как в Desktop, так и в Mobile App presentation, отсутствие экранной клавиатуры, manual input на остальных primary capabilities, conflict/cancel behavior, streaming, generation, reduced motion и два поставленных/согласованных изображения. Без отдельных assets gate не отмечать.

## 4. Lightbox, Lifecycle & Story Readiness

- [x] 4.1 Вынести текущий Works `ProjectLightbox` wrapper в `src/shared`, сохранив plugins/Captions/Zoom/labels/accessibility/focus return/reduced motion и lazy + Suspense boundary обоих приложений. Проверить diff прежнего Works integration на неизменность observable behavior.
- [x] 4.2 Интеграционно проверить введённые в блоке 2 общие lifecycle primitives вместе с реальным Window Manager: close-start отменяет app-owned работу, reopen во время exit следует общей lifecycle revision semantics, восстановленный controller принимает только актуальные actions, а устаревшие callbacks/handles не адресуют другой instance. Не добавлять AI Studio-specific close logic в Window Manager.
- [x] 4.3 Проверить общий typed AI Studio API для select/reveal/automatic reveal/submit/snapshot/wait-by-turn-and-image/cancel/reset. Snapshot distinguishes composer, response, turn, stable image load/error; внешняя задача получает только нужный instance handle, без DOM actions и без общей discovery infrastructure.
- [x] 4.4 Проверить minimize/restore/mobile home сохраняют instance/store/active work/scroll, capability/presentation switch сохраняет input progress и не запускает конфликтующий набор, close/reopen освобождает окончательно закрытый store и не оставляет stale actions. Window Manager не подписан на app playback.
- [x] 4.5 **User gate:** пользователь принимает Lightbox в AI Studio и регрессию прежнего Works Lightbox, включая keyboard/focus return, captions, Zoom, reduced motion и lazy loading.

## 5. Accessibility & Compatibility

- [x] 5.1 Статически сверить, что история, composer и результаты AI Studio помещаются и остаются доступны в обычном desktop и узком/mobile layout; без полной таблицы размеров и ориентаций.
- [x] 5.2 Статически сверить базовые accessible labels, image alt/error и reduced-motion поведение. Не проводить отдельный keyboard/IME аудит и не повторять gate Lightbox из 4.5.
- [x] 5.3 **User gate:** пользователь принимает один desktop и один touch-first/mobile вид AI Studio: composer и результаты доступны, нет явного переполнения или перекрытия. Без полной compatibility-матрицы, hybrid/IME-проверок и повторной проверки Dock.

## 6. Final Review

- [x] 6.1 Выполнить статическое сопоставление реализации с proposal, всеми delta specs и design; проверить generic content layout, любые AppId-specific branch, local-only behavior, image provenance и отсутствие внешней AI/backend integration.
- [x] 6.2 Запустить разрешённые `npm run lint`, `npm run typecheck`, `openspec validate implement-ai-studio --strict`, `openspec validate --specs` и `git diff --check`; записать только фактические результаты. Не запускать тесты, сборки, Playwright или browser automation.
- [x] 6.3 Провести итоговую пользовательскую приёмку по ранее согласованным gates и сокращённому gate 5.3; не повторять полную compatibility-матрицу и не отмечать неподтверждённое.
- [x] 6.4 Провести обязательную первую полную проверку функционального Dock lifecycle: open+bounce, running/active/minimized state, restore, повторная активация без дубликата, close и исчезновение indicator. Проверить focus return в существующий Dock item при отсутствии desktop tile; Dock уже visible на mobile home.
- [x] 6.5 Зафиксировать остаточные ограничения и готовность typed instance actions к будущему общему StoryPlayer discovery; StoryPlayer, Photoshop, Browser, Three.js и action registry не реализовывать.
