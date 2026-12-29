# Claude Code

В корне репозитория уже есть всё для плагина: `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, `.mcp.json`, `skills/balance-2027/SKILL.md`.

## Вариант 1 — локальный плагин

```bash
git clone https://github.com/arsenyajurist-sudo/balance-2027.git
cd balance-2027
claude --plugin-dir .
```

Зависимости не нужны: MCP-сервер собран в один файл `mcp/server.bundle.mjs` (нужен только Node.js 20+).

## Вариант 2 — через marketplace

Внутри Claude Code:

```text
/plugin marketplace add arsenyajurist-sudo/balance-2027
/plugin install balance-2027@balance-2027-marketplace
```

Затем `/reload` или новый сеанс.

## Что появится

- Скилл `balance-2027` — вызывается сам по триггерам «колесо баланса», «недельный разбор», «чек-ин» или вручную `/balance-2027:balance-2027`.
- MCP-сервер `balance-2027`: инструменты `balance_get_state`, `balance_summary`, `balance_set_scores`, `balance_update_week`, `balance_checkin`, `balance_list_checkins`, `balance_delete_checkin`, `balance_get_plan`, `balance_info`.

## Где данные

`~/.balance-2027/balance-2027.json`. Другой файл:

```bash
BALANCE_DATA_FILE=/path/to/my-balance.json claude --plugin-dir .
```

Или задайте `BALANCE_DATA_FILE` в окружении до запуска Claude Code.

## Проверка

```text
/balance-2027:balance-2027
```

или просто: «Открой моё колесо баланса и покажи, что проседает». Агент вызовет `balance_get_state` / `balance_summary`.

Веб-дашборд: `web/index.html` (или GitHub Pages), он не встраивается в терминал Claude Code.
