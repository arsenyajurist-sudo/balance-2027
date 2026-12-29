# Balance 2027

**Колесо баланса 12 сфер в стиле J.A.R.V.I.S. HUD** — интерактивный дашборд для личного планирования и MCP-сервер, который позволяет работать с теми же данными из Claude Code, Kimi Code, Gemini CLI, DeepSeek Harness и ChatGPT.

> 🎁 **Открыть дашборд:** https://arsenyajurist-sudo.github.io/balance-2027/  
> Работает в Chrome, Safari, Firefox, Edge; на компьютере и телефоне. Оценки хранятся только в вашем браузере.

Это обезличенный шаблон: план внутри — демонстрационный пример. Свои 12 оценок, цели и отметки вы вносите сами. Никакой регистрации и серверов не нужно.

## Что внутри

- **Колесо** — 12 сфер, у каждой свой цвет. Цветные секторы показывают самооценку «сейчас», линии — цели на 3 месяца, 2027 и 2032. Под колесом — таблица значений и Δ.
- **Замер** — ползунки 1–10 для пяти наборов: «сейчас», «цель 3 мес», «цель 2027», «цель 2032», «факт 3 мес». Есть подтверждение замера, сброс набора и копирование JSON.
- **3 месяца** — план Q1: 4 приоритета, 8 сфер поддержки, 12 тактик, «если — то».
- **2027** — годовой план: приоритеты, кварталы, стоп-лист, кодекс.
- **2032** — долгосрочный ориентир: метрики, картина, вехи, сценарии.
- **Неделя** — 8 повторяющихся тактик, Execution Score, главный фокус, 12-недельная динамика, WAM, очистка недели.
- **Jarvis HUD** — тёмный синий фон с сеткой, циановые акценты, стеклянные карточки, свечение колеса, HUD-кольца, кастомные ползунки. Панель намеренно всегда тёмная.
- **PWA** — устанавливается как приложение (Chrome/Edge — «Установить приложение», Safari на iPhone/iPad — «На экран „Домой“», Safari на Mac — «Добавить в Dock»), работает офлайн после первого открытия.

## Быстрый старт в браузере

```bash
git clone https://github.com/arsenyajurist-sudo/balance-2027.git
cd balance-2027
node mcp/http.bundle.mjs
# открыть http://127.0.0.1:8787/
```

или без Node:

```bash
cd web
python3 -m http.server 8080
# открыть http://localhost:8080/
```

React UMD лежит локально в `web/vendor/`, интернет для работы дашборда не нужен. `bridge.js` + `boot.js` дают минимальную среду, чтобы смонтировать тот же клиент, что и в DSH-плагине.

## MCP-сервер

Один JSON — один набор инструментов для любого MCP-клиента.

```bash
node mcp/server.bundle.mjs      # stdio (Claude Code, Kimi Code, Gemini CLI, DSH)
node mcp/http.bundle.mjs        # HTTP + дашборд, эндпоинт /mcp (ChatGPT, туннель)
```

Зависимости не нужны: оба сервера собраны в одиночные `.bundle.mjs` (нужен только Node.js 20+). Исходники — в `mcp/`, сборка — `npm run build`.

### Инструменты

| Инструмент | Что делает |
|---|---|
| `balance_info` | Где лежит JSON, 12 сфер, наборы оценок, id тактик |
| `balance_get_state` | Всё состояние; `includePlan: true` добавляет план |
| `balance_summary` | Средние, Δ, слабые/сильные сферы, Execution Score, статистика чек-инов |
| `balance_set_scores` | Заменить набор оценок: `now`, `t3`, `y`, `long`, `fact3` (12 целых 1–10) |
| `balance_update_week` | Неделя 1–12: отметить/снять тактики, фокус, WAM, очистить |
| `balance_checkin` | Дневной чек-ин: сон, работа, энергия, семейный день, заметка |
| `balance_list_checkins` | Чек-ины за период и средние |
| `balance_delete_checkin` | Удалить чек-ин по дате |
| `balance_get_plan` | План: `q1`, `year`, `long` или всё |

### Данные

По умолчанию: `~/.balance-2027/balance-2027.json` (при первом запуске туда копируется обезличенный шаблон). Другой файл:

```bash
BALANCE_DATA_FILE=/path/to/my-balance.json node mcp/server.bundle.mjs
```

Схема `balance-2027/v1`: `scores`, `weeks`, `focus`, `wam`, `checkins`, `plan`, `baselineFacts`, `baselineConfirmed`, `fact3Confirmed`. Запись атомарная, проверка значений при чтении и записи.

## Установка в харнесы

| Харнес | Команда / что делать | Подробно |
|---|---|---|
| **Claude Code** | `claude --plugin-dir .` после клона; или `/plugin marketplace add arsenyajurist-sudo/balance-2027`, затем `/plugin install balance-2027@balance-2027-marketplace` | [adapters/claude-code](adapters/claude-code/README.md) |
| **Kimi Code** | `/plugins install https://github.com/arsenyajurist-sudo/balance-2027`, затем `/plugins enable balance-2027`, `/reload` | [adapters/kimi](adapters/kimi/README.md) |
| **Gemini CLI** | `gemini extensions link .` или `gemini extensions install https://github.com/arsenyajurist-sudo/balance-2027` | [adapters/gemini-cli](adapters/gemini-cli/README.md) |
| **ChatGPT** | HTTPS-туннель к `node mcp/http.bundle.mjs` → custom MCP connector `https://…/mcp` | [adapters/chatgpt](adapters/chatgpt/README.md) |
| **DeepSeek Harness** | Плагины → Добавить плагин → папка `dsh/` | [adapters/dsh](adapters/dsh/README.md) |
| **Любой MCP-клиент** | `node mcp/server.bundle.mjs` (stdio) | — |

Манифесты лежат в корне: `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, `.mcp.json`, `kimi.plugin.json`, `gemini-extension.json`, `GEMINI.md`, `skills/balance-2027/SKILL.md`.

Общий скилл `balance-2027` учит агента, как вести замер, недельный разбор и чек-ины, не выдумывая цифры.

## Что умеет каждый слой — и чего пока нет

**Работает:**

- браузерный дашборд и PWA (офлайн-кеш статических файлов);
- MCP stdio: 9 инструментов, тест в `tests/mcp.test.mjs`;
- MCP Streamable HTTP `/mcp` с опциональным Bearer-токеном и health-check;
- чтение и запись локального JSON, валидация;
- оболочки-манифесты под Claude Code, Kimi Code, Gemini CLI, ChatGPT, DSH.

**Ограничения (честно):**

- Браузерный дашборд хранит оценки в `localStorage` браузера, а MCP — в JSON. **Автосинхронизации между ними пока нет.** Это два интерфейса к разным хранилищам; перенос — вручную (кнопка «Скопировать JSON» в дашборде / правка JSON). В плане — общий API-слой.
- ChatGPT-коннектор — однопользовательский, без OAuth. Доступ к коннекторам зависит от тарифа (по документам OpenAI — Business/Enterprise/Edu, beta). Если ваш ChatGPT не поддерживает custom connectors, используйте другой харнес.
- В веб-чатах Claude.ai / ChatGPT / Gemini / Kimi нельзя встроить свой сайдбар. Дашборд — отдельная страница; агенты работают с данными через MCP/skill.
- Нужен Node.js 20+ для CLI-оболочек и HTTP-сервера. Браузерному дашборду Node не нужен (кроме простого локального сервера).
- План в дашборде — встроенный демо-пример, его нельзя менять ползунками. Свои цели можно вести через MCP-агента (JSON), а тексты плана в шаблоне пока статичны.
- Реальные установки в Claude Code / Kimi Code / Gemini CLI проверялись по официальным манифестам на 29.12.2026; сами CLI в этой среде не были доступны, проверяйте в своей версии.

## Структура

```
balance-2027/
├── web/                     # Jarvis-дашборд + PWA (React UMD локально)
├── dsh/                     # плагин DeepSeek Harness (обезличенный шаблон)
├── mcp/
│   ├── server.mjs           # stdio MCP (исходник)
│   ├── http.mjs             # HTTP MCP + статика (исходник)
│   ├── server.bundle.mjs    # готовый stdio (без зависимостей)
│   ├── http.bundle.mjs      # готовый HTTP + дашборд
│   ├── core.mjs             # доменная логика: оценки, недели, чек-ины, сводки
│   ├── store.mjs            # атомарное JSON-хранилище
│   └── create-server.mjs    # регистрация инструментов
├── skills/balance-2027/SKILL.md
├── data/balance-2027.json   # обезличенный демо-шаблон
├── adapters/                # инструкции под харнесы
├── .claude-plugin/          # plugin.json + marketplace.json
├── .mcp.json                # MCP для Claude Code
├── kimi.plugin.json
├── gemini-extension.json
├── GEMINI.md
├── tests/
└── package.json
```

## Разработка и тесты

```bash
npm install
npm test          # MCP stdio интеграционный тест на SDK-клиенте
npm run build     # пересобрать .bundle.mjs
npm start         # HTTP MCP + дашборд на http://127.0.0.1:8787/
```

## Приватность

- Оценки, заметки и чек-ины — личные данные. JSON по умолчанию лежит дома (`~/.balance-2027/`), не в репозитории.
- Дашборд пишет только в `localStorage` браузера. Без вашего действия он ничего никуда не отправляет.
- Если вы публикуете свой форк, не коммитьте `~/.balance-2027/balance-2027.json` и не выкладывайте личные оценки. В `.gitignore` уже добавлены `node_modules/`, логи и временные файлы; добавьте свой JSON, если держите его внутри клона.
- HTTP MCP с токеном или без — не выставляйте его в интернет без защиты; это однопользовательский сервер.

## Лицензия

Код — MIT, см. [LICENSE](LICENSE). Тексты демо-плана и описание методики — иллюстрация; используйте их свободно для своих целей, но это не медицинская, психологическая, финансовая или юридическая консультация.

## Основа

12 сфер — по методике «Колесо баланса жизни» (НСПУ). Дополнительно: 12-недельный цикл и Execution Score, SMART-цели, WOOP / «если — то», разделение опережающих и запаздывающих метрик. Дашборд — диагностика и выбор 3–4 приоритетов, а не попытка выставить всем сферам 10.
