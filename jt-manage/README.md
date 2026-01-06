# Team Goals — Telegram Bot + Web App

Монохранилище с backend (Express + Prisma + PostgreSQL + BullMQ), веб-приложением (Next.js Telegram WebApp) и Telegram-ботом (grammY) для командного трекинга целей.

## Что внутри
- **apps/backend** — REST API, Prisma, очереди BullMQ.
- **apps/webapp** — Next.js WebApp с Telegram SDK и Recharts.
- **apps/bot** — Telegram-бот на grammY.
- **docker-compose.yml** — Postgres + Redis.

## Быстрый старт (локально)
Эти шаги подходят новичкам. Копируйте команды как есть.

### 1. Предварительные требования
- Node.js 18+ — [инструкция](https://nodejs.org/en/download). На macOS можно: `brew install node`.
- Docker и Docker Compose — [руководство](https://docs.docker.com/get-docker/).

Проверьте версии:
```bash
node -v
npm -v
docker -v
```

### 2. Клонирование и подготовка окружения
```bash
git clone <repo-url>
cd team-goals
cp .env.example .env
```

В `.env` укажите реальные значения:
- `TELEGRAM_BOT_TOKEN` — токен вашего бота от @BotFather.
- `TELEGRAM_WEBAPP_URL` — адрес WebApp (локально `http://localhost:3000`).
- `TELEGRAM_BOT_ADMIN_IDS` — ID админов через запятую.

### 3. Запуск баз данных
```bash
docker-compose up -d
```
Это поднимет Postgres (порт 5432) и Redis (порт 6379).

### 4. Настройка backend
```bash
cd apps/backend
npm install
npx prisma generate
npx prisma migrate dev
npx prisma db seed
npm run dev
```
Если увидели ошибку подключения к БД — убедитесь, что контейнер Postgres запущен и переменные в `.env` совпадают с `docker-compose.yml`.

### 5. Настройка webapp
В новом терминале:
```bash
cd apps/webapp
npm install
npm run dev
```
Приложение откроется на `http://localhost:3000`.

### 6. Настройка бота
В ещё одном терминале:
```bash
cd apps/bot
npm install
npm run dev
```
Бот запустится и ответит на `/start`. Проверьте, что BotFather включил Web App: URL берётся из `TELEGRAM_WEBAPP_URL`.

### 7. Быстрая проверка
- Откройте бота → `/start` → кнопка **Открыть приложение** (WebApp).
- Если вы не в команде — нажмите **Отправить заявку**; админ одобрит через бот или API.
- Создайте цель, отметьте прогресс, посмотрите карточки и графики.

#### Частые проблемы
- *"ECONNREFUSED" к Redis/Postgres*: перезапустите `docker-compose up -d` и проверьте порты 5432/6379 свободны.
- *Миграции не работают*: удалите том `pgdata` (`docker volume rm team-goals_pgdata`) и запустите миграции заново.
- *WebApp не грузится в Telegram*: убедитесь, что `https` доступен на продакшене и домен добавлен в BotFather.

## Развёртывание на сервере
### 1. Подготовка сервера
- Любая Linux ВМ (Ubuntu 22.04 подойдёт).
- Установите Node 18+ и Docker (см. ссылки выше).
- Откройте порты 80/443 для доступа к WebApp и боту.

### 2. Копирование проекта
Скопируйте репозиторий на сервер (git clone или `scp`). В корне создайте `.env` по образцу и задайте боевые значения (БД, Redis, токен бота, список админов, `APP_TIMEZONE`).

### 3. Запуск инфраструктуры
```bash
cd team-goals
docker-compose up -d
```
Проверьте логи: `docker-compose logs -f postgres redis`.

### 4. Сборка и запуск приложений
```bash
cd apps/backend
npm install
npm run build
npx prisma migrate deploy
npx prisma db seed
npm run start &

cd ../webapp
npm install
npm run build
npm start &

cd ../bot
npm install
npm run build
npm start &
```
Запомните используемые порты (по умолчанию backend 4000, webapp 3000). Настройте reverse-proxy (Nginx/Caddy) для HTTPS — Telegram WebApp требует https в продакшене.

### 5. Проверка продакшена
- `curl http://<server>:4000/api/health` — API ответит `{ status: "ok" }`.
- В браузере откройте `<server>:3000` — должна загрузиться webapp.
- В Telegram откройте бота, команда `/start` должна показывать кнопки.

### 6. Обслуживание и советы
- Регулярно делайте бэкапы тома Postgres (`pg_dump`).
- Для смены админов обновите `TELEGRAM_BOT_ADMIN_IDS` и перезапустите бота.
- Для таймзоны уведомлений поменяйте `APP_TIMEZONE` и перезапустите backend.

