# Balance 2027 — оболочки для харнесов

Одно ядро — разные оболочки. В корне репозитория лежат готовые манифесты, поэтому один и тот же клон работает как:

| Харнес | Что подключается | Как поставить |
|---|---|---|
| **Claude Code** | plugin: skill + MCP (stdio) | `claude --plugin-dir .` или через marketplace — см. [claude-code](claude-code/README.md) |
| **Kimi Code** | plugin: skill + MCP (stdio) | `/plugins install https://github.com/arsenyajurist-sudo/balance-2027` — см. [kimi](kimi/README.md) |
| **Gemini CLI** | extension: `GEMINI.md` + skill + MCP (stdio) | `gemini extensions link .` или install — см. [gemini-cli](gemini-cli/README.md) |
| **ChatGPT** | remote MCP connector (HTTP) | HTTPS-эндпоинт `/mcp` + developer mode — см. [chatgpt](chatgpt/README.md) |
| **DeepSeek Harness** | плагин с Jarvis-панелью в сайдбаре | папка [`dsh/`](../dsh) — см. [dsh](dsh/README.md) |
| **Любой MCP-клиент** | MCP stdio | `node mcp/server.bundle.mjs` |

Во всех случаях данные — один JSON: `~/.balance-2027/balance-2027.json` (переопределяется `BALANCE_DATA_FILE`). При первом запуске в него копируется обезличенный шаблон из `data/balance-2027.json`.

Веб-дашборд (Jarvis HUD) — отдельная страница: `web/index.html` или GitHub Pages. Он не требует ни одного харнеса и открывается в Chrome, Safari, Firefox, Edge; на телефоне/планшете ставится как PWA.

> MCP-серверы не запускаются внутри веб-чатов Claude.ai / ChatGPT / Gemini, пока вы не подключите remote MCP-коннектор. Сам дашборд встроить в интерфейс этих чатов нельзя — только открыть по ссылке или в отдельном окне.
