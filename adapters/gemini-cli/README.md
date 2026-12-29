# Gemini CLI

В корне репозитория лежит `gemini-extension.json`, контекст `GEMINI.md`, скилл `skills/balance-2027/` и MCP-сервер `balance-2027` (stdio, `node ${extensionPath}/mcp/server.bundle.mjs`).

## Установка

Из локального клона:

```bash
git clone https://github.com/arsenyajurist-sudo/balance-2027.git
cd balance-2027
gemini extensions link .
```

Или из GitHub:

```bash
gemini extensions install https://github.com/arsenyajurist-sudo/balance-2027
```

Если ваша версия Gemini CLI старее и команда `gemini extensions` недоступна, обновите CLI. На 29.12.2026 часть бесплатных тарифов и Google One переведена на Antigravity CLI — тогда расширение Gemini CLI может быть недоступно; ниже — ручной MCP.

## Ручной MCP (если extensions не работают)

Добавьте сервер в `settings.json` Gemini CLI:

```json
{
  "mcpServers": {
    "balance-2027": {
      "command": "node",
      "args": ["/absolute/path/to/balance-2027/mcp/server.bundle.mjs"],
      "cwd": "/absolute/path/to/balance-2027"
    }
  }
}
```

и скопируйте `skills/balance-2027/` в каталог скиллов.

## Использование

- Скилл `balance-2027` подключается по описанию; вызовите «покажи колесо баланса», «недельный разбор», «чек-ин».
- Инструменты: `balance_get_state`, `balance_summary`, `balance_set_scores`, `balance_update_week`, `balance_checkin`, `balance_list_checkins`, `balance_get_plan`.

## Данные

`~/.balance-2027/balance-2027.json` или `BALANCE_DATA_FILE`.

Дашборд — отдельно: `web/index.html` или GitHub Pages. В интерфейсе Gemini CLI он не показывается.
