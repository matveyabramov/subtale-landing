# SUBTALE Landing V2 — Developer Handoff
15 декабря 2026 · Matvey Abramov · redesign-v2

This package contains the agreed landing concept, copy, compositions, UX requirements, art direction, motion specification, reference frames and working HTML wireframe. Documentation is mostly Russian; instructions for Codex are explicit. All nine sections and compact navigation are approved. Motion Pass M1 is ready for visual review. Stop before M2.

## M5.2 · Финальная полировка · 16 декабря 2026

- В `motion/scene.js` после выбора любого ответа фольга стирается движением мыши. До выбора и после сброса нужно зажать левую кнопку. Для касаний сохранился прежний жест. Порог раскрытия остался на уровне 60%.
- В `product.css` карточка повторения занимает всю колонку. В Depth Stack ширину ограничивает доступная высота для кадра 16:9 над раскрытым ответом. Правый край совпадает с остальными этапами. Для секции памяти восстановлены общие отступы сверху и снизу. В `index.html` убрана повторная подпись под карточкой. Общее пояснение о репликах осталось в задании.
- В `index.html` и `brand.css` фотография Lifestyle занимает всю ширину, текст остаётся в сетке. Сценарии разделены линиями. Интервал перед кнопкой футера на десктопе равен 24 px. В `?static=1` заголовок FAQ прокручивается со списком, а шапка остаётся в начале документа благодаря правилу в `cinema.css`. При съёмке после прокрутки они больше не перекрывают ответы.
- В Chromium и WebKit через Playwright проверен 21 размер от 320×680 до 1920×1080 в обычном и статическом режимах. Проверены длинные снимки до и после прокрутки, геометрия, загрузка изображений, консоль, колесо, клавиатура, сброс, оценки карточек, три сценария памяти, Pixel Dissolve, переход к FAQ и диалог CTA. Дополнительно проверены reduced motion и базовая раскладка без JavaScript. Касания эмулировались в обоих движках, перемещение пальца проверено в Chromium. Физические устройства не тестировались.
- Запуск из корня проекта `python3 -m http.server 8000 --bind 127.0.0.1`. Для длинного снимка открыть [статический режим](http://127.0.0.1:8000/?static=1). Снимки хранятся локально в игнорируемой папке `screenshots/m52/`.

## M5.1 · Композиция Hero · 16 декабря 2026

- В `index.html` и `cinema.css` немного расширен кадр, а CTA опущена до его нижней границы. От 1120 px левая граница кадра делит карточку реплики пополам, и все три элемента выровнены по нижнему краю в исходном состоянии. При меньшей ширине карточка остаётся внутри кадра. Маска появления открывает фотографию, карточка проявляется своим слоем.
- В Chromium и WebKit через Playwright проверены 16 размеров от 320×680 до 1920×1080, включая 1440×900, 1440×810, 1280×800, 768×1024, 390×844 и обе стороны брейкпоинта 1120 px. Проверены геометрия, загрузка изображений, отсутствие горизонтальной прокрутки и ошибок консоли, hover, клавиатура, эмуляция касаний, диалог записи, переход к Scratch-off и раскрытие объяснения, `?static=1`, reduced motion и режим без JavaScript.
- Локальный запуск `python3 -m http.server 8000 --bind 127.0.0.1`. Скриншоты для визуальной проверки находятся в игнорируемой папке `screenshots/m51-hero/`.

## Финальные правки дизайна · 15 декабря 2026

Для локального просмотра запустите `python3 -m http.server 8000 --bind 127.0.0.1` из корня проекта и откройте [лендинг](http://127.0.0.1:8000/). Эта итерация уточняет предыдущие описания секций. Она сохраняет механику M1.

- В меню четыре ссылки на `#example`, `#journey`, `#memory` и `#faq`. Активный пункт следует за прокруткой. Из Hero к заданию ведёт карточка реплики. Стирание использует исходную фольгу и курсор `assets/graphics/scratch-coin.svg`.
- В `motion/recap.js` за разбор отвечают кнопки, стрелки клавиатуры и свайпы. Влево означает «Не знаю», вправо — «Знаю». При отмене из общей коллекции удаляется только материал, добавленный этим решением. Повторный разбор сохраняет коллекцию. Данные живут до перезагрузки. В `motion/product.js` для 35 просмотренных минут доступны три примера. Для четвёртого безопасный момент объяснения ещё не наступил. Названия относятся к кадрам, реплики иллюстративные. Для повторения используются статичные кадры.
- В `product.css` обновлены размеры этапов, карточка памяти занимает 68% ширины пары кадров на десктопе. В `motion/scroll.js` при смене раскладки сохраняется текущий этап. Кадр из Pachinko занимает пространство над тремя карточками примера статистики. В Lifestyle осталась одна фотография, в коллаже четыре окна собираются вокруг исходного логотипа. FAQ сохранён. В футере изменилось только положение кнопки. Как и прежде, диалог сообщает, что запись пока закрыта.
- В Chromium и WebKit через Playwright проверены 19 размеров от 320×680 до 1920×1080, включая 1440×900, 1440×810, 1280×800, 768×1024 и 390×844. Проверены якоря, клавиатура, смена размеров окна, раскрытие и сброс задания, вкладки словаря, свайпы, отмена, завершение и повторный разбор, сохранение контекстов, оценки и уникальный счётчик. Проверены `?static=1`, reduced motion и базовая раскладка без JavaScript. Сенсорное стирание и свайпы проверены в эмуляции Chromium. Физические устройства не тестировались.
- Скриншоты находятся локально в `screenshots/refinement/`. Примеры — `c1440-900-recap.jpg`, `c1440-810-check-practice.jpg`, `w390-844-review.jpg` и `w390-844-difference.jpg`. Файлы проверок, референсы и снимки в коммит не включены.

## Motion Pass M1 · 13 декабря 2026

Для просмотра запустите `python3 -m http.server 8000 --bind 127.0.0.1` из корня репозитория и откройте [Больше от каждого фильма](http://127.0.0.1:8000/#journey). Для сравнения доступен [обычный поток](http://127.0.0.1:8000/?static=1#journey). Кадры фильмов по-прежнему нужны локально в assets/local/.

- [Механика и параметры M1](motion-specification.md#m1--scroll-architecture--13122026) описывают сглаживание колеса и закрепление 03. Новый модуль `motion/scroll.js` подключён в index.html. В product.css описаны слои и компактные отступы для раскрытых карточек. В motion/product.js исключён второй эффект входа. В cinema.css добавлены плавные якоря и блокировка фона диалога. В motion/cinema.js касание вне меню обрабатывается через pointerdown, поскольку WebKit мог пропустить click по фотографии.
- В Chromium 158 и WebKit 26.5 через Playwright проверены размеры 1440×900, 1280×800, 1440×810, 1366×768, 1920×1080, 1024×768, 960×760, 959×820, 861×900, 860×910, 1280×720, 768×1024, 390×844, 375×812 и 320×680. На проверенных размерах нет горизонтальной прокрутки, пропавших изображений и ошибок в консоли. Проверены заголовки и шесть открытых ответов.
- На 1440×900, 1280×800, 768×1024 и 375×812 проверены шесть шкал профиля, три вкладки словаря, закрытие по Escape и кнопке, сохранение без дублей, фильтр частичного просмотра, стрелки, обе оценки разбора и все три оценки повторения. Проверены возврат к открытым состояниям и счётчик. На десктопе клики выполнены по экранным координатам с проверкой цели и неизменности scrollY. При автоматизации следует учитывать, что Playwright locator.click() может сам прокрутить закреплённый блок перед кликом.
- На 1440, 768 и 375 px проверены четыре якоря, возврат к Hero, CTA, диалог и раскрытие scratch с клавиатуры. На компактных экранах проверено меню. На десктопе проверены закрепление FAQ, Contextual Memory, смена кадра и исчезновение масок всех трёх фотографий Lifestyle. В обоих движках отдельно проверены прямой вход, static, reduced motion и базовый режим без JavaScript. В Chromium дополнительно проверены переходы Tab и Shift+Tab между этапами, смена режима и размера окна, сенсорное стирание, горизонтальный свайп по разбору и вертикальная прокрутка поверх него.
- В отдельном прогоне на 1440×900 в каждом движке подано 254 события колеса. При медленной и быстрой прокрутке в обе стороны пройдены все четыре этапа по порядку. Импульс 120 px дал смещение 120 px. Проверена смена направления до затухания. В Chromium интервал между вызовами requestAnimationFrame составил 16,8 мс на 95-м процентиле и 33,4 мс в максимуме. В WebKit получены 18 и 40 мс соответственно. Chromium не зарегистрировал longtask или layout-shift в этом проходе. Это локальные замеры без записи экрана. Мобильные проверки проводились в эмуляции, физические устройства и системный Safari не тестировались.
- Локальная запись `screenshots/m1/depth-stack.mp4` длится 28 секунд, 1440×900, 25 кадров/с. Показаны вход, четыре взаимодействия, переход к 04 и возврат. В той же папке лежат `preview.jpg` и снимки по движкам и размерам, например `chromium-1440-900-overlap.jpg` и `webkit-375-812-dictionary.jpg`. Медиа игнорируются Git. M2 и следующие итерации ожидают отдельного согласования.

## Итерация визуальной системы и UX · 12 декабря 2026

- Фиксированный графитовый хедер ведёт к 02, 03, 07 и 08. До 860 px хедер занимает одну строку высотой 64 px. Справа открывается меню с четырьмя ссылками и жёлтой кнопкой записи. Меню закрывается по якорю, Escape, повторному нажатию или клику снаружи. В закрытом хедере CTA появляется у блока 02 и скрывается при возврате на Hero. Якоря учитывают высоту панели. Без JavaScript на узком экране доступна строка ссылок.
- Компактную навигацию проверили в Chromium на 1440, 768 и 375 px, дополнительно на 320, 860 и 861 px. Проверены якоря, показ CTA, клавиатура и касания, прямой вход по якорю, смена ширины, reduced motion и резервная раскладка без JavaScript. Снимки в screenshots/compact-navigation/.
- Хедер и футер используют оригинальный шумовой логотип из узла 743:393. Тёмный SVG для жёлтой карточки 07 сохраняет те же координаты и четыре тональные ступени. Вторая внутренняя карточка 07 получила светло-жёлтую подложку. Вторая карточка 06 использует утверждённый текст о разборе после просмотра.
- FAQ следует узлу 743:331 по пропорциям колонок, знаку, нумерации и разделителям. Все шесть текущих вопросов и ответов сохранены. Хедер, Hero и футер используют общую жёлтую кнопку с геометрией Hero. Отступ футера на десктопе 50 px.
- Chromium проверен в 12 размерах от 320×680 до 1440×900, включая обе стороны брейкпоинта хедера. Проверены четыре якоря с отступом, CTA при прокрутке и возврате, ввод с клавиатуры и эмуляция касания, Escape и возврат фокуса. Проверены static=1, reduced motion, FAQ без JavaScript, Pixel Dissolve, сборка коллажа и сценарии 03–05. WebKit в установленном Playwright отсутствует.
- В FAQ знак уменьшен на 12%, отступ между ним и заголовком увеличен. В двухколоночной раскладке от 741 px при высоте окна от 600 px левая колонка закрепляется под хедером и освобождается у нижней границы списка. На мобильных и низких экранах заголовок прокручивается в общем потоке. Прокрутка страницы нативная.
- Поведение FAQ проверено в Chromium на 13 размерах, включая переходы хедера и FAQ между раскладками, обратную прокрутку, выход к футеру, режимы без JS и с reduced motion. Снимки в screenshots/faq-sticky/.
- Скриншоты итерации хранятся локально в screenshots/system-review/. Параметры футера из отчёта Brand Experience ниже описывают предыдущую версию.

## Brand Experience · 12 декабря 2026

- Этап 4 готов к визуальной проверке. После запуска `python3 -m http.server 8000 --bind 127.0.0.1` открыть [Lifestyle](http://127.0.0.1:8000/#lifestyle), [коллаж](http://127.0.0.1:8000/#difference), [FAQ](http://127.0.0.1:8000/#faq) и [футер](http://127.0.0.1:8000/#beta). Разметка в index.html, стили в brand.css, однократные эффекты в motion/brand.js.
- В 06 используется исходный lifestyle-evening.png. Ещё два чистых кадра из секции lifestyle локального прототипа сохранены как lifestyle-dialogue.webp и lifestyle-screen.webp в assets/local/. В 07 используется hero-ted-lasso.jpg из той же папки. Диалог иллюстративный, окна коллажа статичны. Фотографии и hse-logo.png остаются локальными. Для нового клона нужны эти файлы, права на публикацию сторонних материалов не подтверждены.
- В 06 маска из квадратов около 7 px исчезает за 800 мс на большом фото и за 580 мс на карточках. Вторая карточка в ряду запаздывает на 120 мс. В 07 окна и жёлтая панель появляются за 1090 мс. В статическом режиме, без JS и с reduced motion виден итог. FAQ всегда открыт. Модульный знак вопроса — assets/graphics/faq-question.svg.
- Футер по Figma 743:377 внутри 744:1020. Оригинальный экспорт 743:393 хранится в assets/graphics/footer-wordmark.svg. Стрелка arrow-yellow.svg и hse-logo.png совпали по SHA-1 с экспортами 743:386 и 743:392. В 1440×810 кнопка 338×64 стоит в (50, 213), знак начинается на y=341, линия на y=703, школа на y=724. CTA открывает общий диалог о закрытой записи. Для политики пока нет подтверждённого URL, подпись оставлена текстом.
- Chrome через Playwright, статический режим на 1440×900, 1440×810, 1280×800, 1024×768, 960×760, 820×960, 768×1024, 680×960, 390×844, 375×800 и 320×680. Проверены ширина документа, загрузка изображений и шесть ответов. На 1440×900 и 390×844 проверены раскрытие scratch с клавиатуры, однократное проявление фотографий, коллаж, CTA с клавиатуры и эмуляцией касания, Escape, возврат фокуса и reduced motion. Без JS проверены FAQ и сообщение о записи. Повторно проверены интерактивные сценарии 03–05. WebKit в установленном Playwright отсутствует.
- Снимки в игнорируемой папке screenshots/brand/, включая page.jpg и промежуточные состояния. После первого просмотра изменены положение подсказки на узких экранах, отступ в окне ассистента и оптический размер Inter в футере. Отложенные scroll-эффекты остаются на этапе 5.

## Product Experience · 12 декабря 2026

- Открыть локально /#journey, /#memory и /#progress. Разметка в index.html, стили в product.css, сценарии в motion/product.js.
- Для The Social Network создана типографическая обложка. Профиль сложности иллюстративный. В 03–04 использованы локальные кадры с условными репликами, в 05 — статичный кадр hero-pachinko.jpg. Для просмотра нужны оригиналы из assets/local/, отсутствующие в публичной ветке. Права на публикацию кадров не подтверждены.
- В разборе 35 минут доступны три примера. Четвёртый встречается на 32-й минуте, объяснение доступно после 109-й. При возврате к частичному просмотру действует тот же фильтр в повторении.
- Сохранения и оценки живут в памяти страницы до перезагрузки. В коллекции изначально два примера, карточку Take a rain check можно попробовать до сохранения. Счётчик 172 увеличивается при первой оценке каждого уникального выражения за сеанс. Сравнение подсказок относится к двум просмотрам B2. Шкала B1 → B2 показывает сложность материала.
- Chromium проверен на 1440×900, 1440×810, 1280×800, 1024×768, 960×760, 768×1024, 680×960, 390×844, 375×800 и 320×680. Проверены клавиатура, сенсорный свайп через эмуляцию, быстрые переключения, фильтр спойлеров, сохранение, повторение, static=1, reduced motion и базовый режим без JavaScript. Скриншоты хранятся локально в screenshots/product/. WebKit в локальной установке Playwright отсутствует.

### Ревью блоков 03–05

- В разборе видны просмотренное время, процент, статус защиты от спойлеров и количество доступных материалов. Подсказка к «Упустил» появляется вместе с кнопкой. Карточка плавно подстраивает высоту при раскрытии.
- «Уже встречалось» ведёт от воспоминания к сохранению контекста. «Новое значение» и «Похожее выражение» сразу показывают смысл и дают отдельные действия для сравнения и сохранения. Повторное сохранение того же сценария не создаёт дубликат.
- Статистика помещается в 100svh на десктопах 1440×900, 1440×810, 1280×800, 1024×768 и 960×760. На узких экранах карточки переходят в плитку или колонку с обычным скроллом. При входе по очереди появляются строки заголовка, описание, карточки и графики.
- Фон блока 05 остаётся фотографией. После согласования прав на ролик его можно подключить через `data-src` у `.progress-media video`. Звук выключен, воспроизведение приостанавливается вне секции и в скрытой вкладке, есть ручная пауза. Reduced motion и `?static=1` используют фото.
- Финальные скриншоты ревью лежат в игнорируемой папке `screenshots/product-review/`. Проверены девять размеров Chromium, три сценария сохранения, фильтрация после возврата к частичному просмотру, быстрые переключения и последовательность анимации.


### Заключительная UX-итерация

- В 03 этапы обозначены [01]–[04] и линейными иконками. Компактный разбор показывает щит при частичном просмотре и галочку после окончания фильма.
- В 04 раскрытое сравнение внутри жёлтой карточки показывает предыдущий и текущий контекст в двух колонках с определениями и примерами. Сохранение и Pixel Dissolve работают по прежнему сценарию.
- На этом этапе Sticky Card Stacking и Scroll-driven Word Reveal были запланированы. Статус M1 приведён выше.
- Локальные скриншоты UX-итерации находятся в игнорируемой папке `screenshots/product-ux/`.


## Read order / precedence
1. Root `AGENTS.md`, `CODEX_TASK.md` — current task, scope and constraints.
2. `landing-specification.md` and `prototype-feedback.md` — approved content/UX; feedback overrides prototype bugs.
3. `art-direction.md`, `motion-specification.md` — visual rules and motion; Wealthcore / Meridial is the primary component/style reference for 01–08, with explicit design freedom. The scoped FAQ and footer updates are described above; values are implementation starting points, not unchangeable pixel-perfect requirements. The latest Lifestyle Pixel Dissolve decision is incorporated.
4. `product-concept.md`, `reference-map.md`, `acceptance.md`.
5. Local HTML prototype and clips — exact composition reference and interaction examples, not visual polish standard.
6. Latest Figma section 744:1020 — identity, assets and baseline FAQ/footer compositions; V1 root code and historical docs — reusable implementation only.

## Local-only references (paths from repository root)
`references/motion-prototypes/v2/prototype/` — approved HTML prototype and overview JPEG.
`references/motion-prototypes/v2/motion-sites/` — six original clips, individual timestamped JPEG frames and contact sheets. See `reference-map.md`.
`references/motion-prototypes/v2/feedback/` — five UI feedback screenshots and approved footer screenshot.
`references/motion-prototypes/v2/previous-design/` — V1 full-page capture (provided PDF) and original candidate lifestyle photo.
These are intentionally inside an existing ignored path: the repository is public. Do not commit or publish. Local Codex can read ignored files from the workspace. If Codex uses a remote/cloud-only checkout, it will not automatically see local references; attach the ZIP or provide a private workspace explicitly. Do not change repo visibility without approval.

## Setup
From the existing local repo, ensure no conflicting changes, `git fetch origin`, `git switch redesign-v2`. Extract ZIP contents into repo root. This intentionally replaces old root `AGENTS.md` and `CODEX_TASK.md` with V2 versions; newer V2 docs may also be replaced when updating an earlier handoff; no production code is overwritten. Existing history is preserved in main. Confirm `git check-ignore references/motion-prototypes/v2/prototype/SUBTALE-prototype.html` succeeds. See `START-HERE.md` in ZIP root for launch prompt. Existing launch command: `python3 -m http.server 8000 --bind 127.0.0.1` then http://127.0.0.1:8000/ .

## Source limitations
The actual six videos were available and sampled directly. Original full text of the Nuvo/Prisma prompts was not recovered; reference-map contains only a clearly labeled summary of their known design ideas, not a fabricated original prompt. No claim that V2 functionality is unique or already implemented. Some movie examples in the wireframe are illustrative, not verified quotes; clean assets and correct dialogue are required before publication. No rights clearance is implied by inclusion of references.

## Latest addendum
Read `visual-system-and-prompting.md` alongside art-direction and before Foundation. It records Wealthcore shape hierarchy, chart/widget design, source provenance and the adapted MotionSites prompting and visual review workflow. It supersedes earlier generic radius guidance where inconsistent, without modifying approved sections or implementation scope.
