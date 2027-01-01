# Kupcook

Книга рецептов на React, TypeScript, Node.js и SQLite.

## Как запустить проект

Нужен Node.js 24 или новее. Проверить версию можно командой `node -v`.

В первом запусти backend

```powershell
cd backend
node server.mjs
```

Во втором запусти frontend

```powershell
cd frontend
npm run dev
```

Открой http://localhost:3000. Одновременно используй либо этот способ, либо общий запуск выше.

## Другие команды

Все команды ниже выполняются из корня.

| Команда | Что делает |
| --- | --- |
| `npm run dev` | Запускает проект для разработки |
| `npm run build` | Собирает React |
| `npm start` | Запускает сервер и собранный интерфейс |
| `npm test` | Проверяет основные операции API |

После `npm run build` и `npm start` готовый сайт доступен по адресу http://127.0.0.1:8000

## Где что лежит

- `frontend/src/pages` — страницы сайта
- `frontend/src/components` — общие компоненты
- `frontend/src/styles` — стили
- `backend/server.mjs` — сервер и работа с SQLite
- `backend/data/kupcook.sqlite3` — локальная база, создаётся при первом запуске
- `scripts` — общий запуск и тест