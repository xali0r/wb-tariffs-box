ИНСТРУКЦИЯ ПО ИСПОЛЬЗОВАНИЮ СЕРВИСА WB TARIFFS BOX

Назначение
-----------
Сервис автоматически:
1. Получает тарифы Wildberries для коробов с API: https://common-api.wildberries.ru/api/v1/tariffs/box
2. Сохраняет данные в PostgreSQL (по дням).
3. Регулярно выгружает актуальные тарифы в Google Sheets (лист stocks_coefs).
4. Работает в контейнерах Docker, без ручной настройки окружения.

Быстрый старт
--------------
1. Требования:
   - Docker Desktop
   - Ключ сервисного аккаунта Google (JSON)
   - Токен Wildberries API

2. Подготовка проекта:
   git clone https://github.com/yourname/wb-tariffs-box.git
   cd wb-tariffs-box

3. Создание файла .env:
   cp .env.example .env

   Пример содержимого:
   WB_API_TOKEN=eyJhbGciOi...
   GOOGLE_SHEETS_IDS=1AbCdEfGhIjKlMNopQrsTuvWXyZ1234567890
   GOOGLE_SHEETS_SHEET_NAME=stocks_coefs
   GOOGLE_APPLICATION_CREDENTIALS=/app/service-account.json
   CRON_WB_FETCH=0 * * * *
   CRON_SHEETS_PUSH=15 * * * *

4. Добавьте ключ Google:
   - Сохраните service-account.json рядом с docker-compose.yml
   - Дайте сервисному аккаунту права "Редактировать" на Google-таблицы из GOOGLE_SHEETS_IDS

5. Запуск:
   docker compose up --build

   После запуска:
   - Применяются миграции БД
   - Настраиваются cron-задачи:
     - ежечасно — запрос тарифов WB
     - каждые 15 минут — обновление Google Sheets

Проверка работы
----------------
Проверка здоровья API:
   curl http://localhost:3000/health

Ручной запуск задач:
   curl -X POST http://localhost:3000/run/fetch
   curl -X POST http://localhost:3000/run/push

Проверка данных в БД:
   docker exec -it wb_db psql -U postgres -d postgres
   SELECT * FROM box_tariffs_daily ORDER BY for_date DESC LIMIT 10;

Полезные команды
-----------------
docker compose up -d             - запуск сервиса в фоне
docker compose down              - остановка контейнеров
docker compose logs -f app       - просмотр логов приложения
docker exec -it wb_app sh        - вход внутрь контейнера
docker compose restart app       - перезапуск приложения

Расписание по умолчанию
-------------------------
Получение тарифов WB     - каждые 60 минут   (0 * * * *)
Обновление Google Sheets - каждые 60 минут   (15 * * * *)

Остановка и очистка
--------------------
docker compose down -v

Архитектура проекта
--------------------
src/
├─ index.ts              # Точка входа
├─ cron.ts               # Планировщик задач
├─ services/
│  ├─ wbClient.ts        # Получение тарифов WB API
│  ├─ sheets.ts          # Работа с Google Sheets API
│  └─ db.ts              # Работа с PostgreSQL через Knex
└─ db/migrations/
   └─ 0001_init_box_tariffs.js  # Структура таблицы

Пример данных в Google Sheets
------------------------------
| warehouseName | boxType | deliveryCoef | date |
|----------------|----------|---------------|-------|
| Казань         | S        | 1.12          | 2025-10-16 |
| Екатеринбург   | M        | 1.34          | 2025-10-16 |

Резюме
-------
Сервис полностью автономен и:
- хранит историю тарифов по дням;
- обновляет данные в реальном времени;
- не требует ручного вмешательства;
- полностью разворачивается одной командой:

  docker compose up
