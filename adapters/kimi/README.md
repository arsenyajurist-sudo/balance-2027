# Kimi Code

В корне репозитория лежит `kimi.plugin.json` — плагин для Kimi Code CLI. Он объявляет скилл `skills/balance-2027/` и MCP-сервер `balance-2027` (stdio, `node ./mcp/server.bundle.mjs`).

## Установка

В Kimi Code:

```text
/plugins install https://github.com/arsenyajurist-sudo/balance-2027
/plugins enable balance-2027
/reload
```

Или из локального клона:

```text
/plugins install /absolute/path/to/balance-2027
/plugins enable balance-2027
/reload
```

После установки Kimi копирует плагин в `$KIMI_CODE_HOME/plugins/managed/balance-2027/`. Нужен Node.js 20+ в `PATH`; npm-зависимости не требуются — сервер уже собран в `mcp/server.bundle.mjs`.

Если репозиторий станет публичным и появятся release-теги, `https://github.com/arsenyajurist-sudo/balance-2027` установит последний release; без релиза — ветку по умолчанию.

## Использование

- Скилл: `/skill:balance-2027:balance-2027` или обычная просьба «покажи моё колесо баланса», «недельный разбор», «чек-ин».
- MCP-сервер: проверить `/plugins info balance-2027`. Если сервер выключен: `/plugins mcp enable balance-2027 balance-2027`, затем `/reload`.

## Данные

`~/.balance-2027/balance-2027.json` (или `BALANCE_DATA_FILE`). Kimi запускает MCP с окружением вашей сессии; задайте переменную до старта `kimi`, если нужен другой файл.

## Ограничения

- Нужен Node.js 20+.
- Веб-дашборд в интерфейс Kimi не встраивается: открывайте `web/index.html` или GitHub Pages в браузере.
- Если ваша версия Kimi Code ещё не поддерживает plugin system — используйте SKILL.md как обычный skill и подключите MCP вручную:
  `kimi mcp add balance-2027 -- node /absolute/path/mcp/server.bundle.mjs` (синтаксис может отличаться; сверьтесь с `/help` вашей версии).
