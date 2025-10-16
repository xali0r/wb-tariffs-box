# WB Tariffs (Box) → PostgreSQL → Google Sheets

Сервис раз в час получает **тарифы WB для коробов** и:
1) накапливает их в PostgreSQL по **каждому дню** (в течение дня — обновляет записи),
2) обновляет лист **stocks_coefs** в **N** Google-таблицах (по их ID), сортируя по возрастанию выбранного коэффициента.

Источник данных: `GET /api/v1/tariffs/box` (WB API).

## Быстрый старт

> Требования: Docker + Docker Compose.

1. Скопируйте `.env.example` в `.env` и заполните секреты (WB и Google).
2. (Опционально) создайте лист `stocks_coefs` в указанных таблицах.
3. Запуск:
   ```bash
   docker compose up --build
   ```
   Миграции применятся автоматически, сервис стартует на `http://localhost:3000`.

## Проверка работы
- Healthcheck: `GET http://localhost:3000/health`
- Принудительно получить тарифы WB: `curl -XPOST http://localhost:3000/run/fetch`
- Принудительно выгрузить в Google Sheets: `curl -XPOST http://localhost:3000/run/push`

## Переменные окружения
См. `.env.example`. Минимум:
- `DATABASE_URL=postgres://postgres:postgres@db:5432/postgres`
- `WB_API_TOKEN=...`
- `GOOGLE_SHEETS_IDS=id1,id2,...` и доступ сервисного аккаунта.

## Хранилище
- `tariffs_box_raw` — сырой ответ WB на дату.
- `box_tariffs_daily` — нормализованные данные, ключ `(for_date, warehouseName)` с upsert при повторных запросах в течение дня.

## Комментарии
- Числа из WB приходят строками с запятыми и конвертируются в decimal.
- Сортировка для выгрузки управляется `SORT_COEF_FIELD`.
- В репозиторий не попадают секреты (`.env`, `service-account.json`).