# HabitGroup (Next.js)

Групповой сервис целей/привычек на Next.js 14 (App Router) + Prisma + PostgreSQL.

## Стек
- Next.js 14 (App Router), TypeScript
- TailwindCSS
- shadcn/ui style tokens (Tailwind + minimal UI)
- PostgreSQL + Prisma ORM
- Auth: next-auth credentials (bcrypt)
- Графики: Recharts

## Запуск локально (простая пошаговая инструкция)
Инструкция рассчитана на человека без опыта разработки. Все команды нужно выполнять в терминале внутри папки проекта `jt-manage`.

### 0. Что нужно установить заранее
- **Docker Desktop** (или Docker Engine) — https://www.docker.com/get-started
- **Node.js 18+** и **npm** — https://nodejs.org/en/download

### 1. Подготовить переменные окружения
1. Скопируйте пример файла окружения и отредактируйте при необходимости (можно оставить как есть):
   ```bash
   cp .env.example .env
   ```
   В файле `.env` уже прописана строка подключения к PostgreSQL, адрес сайта и секрет для авторизации.

### 2. Установить зависимости проекта
```bash
npm install
```

### 3. Запустить базу данных в Docker
```bash
docker-compose up -d
```
Команда скачает образ PostgreSQL и запустит его в фоне.

### 4. Подготовить базу (миграции + тестовые данные)
```bash
npx prisma migrate dev
npx prisma db seed
```
Первая команда создаёт таблицы, вторая — заполняет их тестовыми данными (группа, админ, пользователи, цели, 30 цитат).

### 5. Запустить приложение
```bash
npm run dev
```
После запуска откройте в браузере http://localhost:3000.

### 6. Войти в систему
- Логин: `admin`
- Пароль: `admin12345`

После входа главная страница — `/dashboard`.

### Частые проблемы и решения
- **Порт 5432 занят**: остановите другой PostgreSQL или поменяйте порт в `docker-compose.yml` и `.env`.
- **Команды `docker` или `npm` не найдены**: установите Docker и Node.js из пункта 0.
- **Хочется перезаполнить базу**: удалите контейнер `postgres` (`docker-compose down -v`) и повторите шаги 3–4.

### Полезные команды
- `npm run prisma:migrate` — применить миграции
- `npm run prisma:seed` — повторно загрузить тестовые данные

## Как развернуть на сервере (простые шаги)
Подходит для обычного VPS с Ubuntu 22.04+ и публичным IP.

### 1. Подготовка сервера
- Установите Docker и Docker Compose: `curl -fsSL https://get.docker.com | sh`
- Установите Node.js LTS (18+): `curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash - && sudo apt-get install -y nodejs`
- Склонируйте репозиторий на сервер: `git clone <repo-url> && cd jt-manage`

### 2. Настройка окружения
- Скопируйте `.env.example` в `.env` и при необходимости обновите:
  - `DATABASE_URL` — если меняете порт/пароль PostgreSQL в `docker-compose.yml`.
  - `NEXTAUTH_URL` — установите публичный адрес, например `https://habits.example.com`.
  - `NEXTAUTH_SECRET` — задайте случайную строку (например, `openssl rand -base64 32`).

### 3. Запуск инфраструктуры
- Поднимите PostgreSQL: `docker-compose up -d`
- Примените миграции и сид: `npm install && npx prisma migrate deploy && npx prisma db seed`

### 4. Запуск приложения в прод-режиме
- Соберите и запустите: `npm run build && npm run start`
- По умолчанию сервис слушает порт `3000`. Если нужен другой порт, задайте `PORT=3000` (или нужный) в `.env` и перезапустите.

### 5. Привязка домена / nginx (коротко)
- Настройте DNS записи A/AAAA на IP сервера.
- Установите nginx: `sudo apt install nginx`.
- Пример минимального блока (замените домен и порт при необходимости):
  ```nginx
  server {
    server_name habits.example.com;

    location / {
      proxy_pass http://127.0.0.1:3000;
      proxy_set_header Host $host;
      proxy_set_header X-Real-IP $remote_addr;
      proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
      proxy_set_header X-Forwarded-Proto $scheme;
    }
  }
  ```
- Перезапустите nginx: `sudo systemctl reload nginx`.
- Для HTTPS можно добавить certbot: `sudo snap install --classic certbot && sudo certbot --nginx`.

### 6. Как зайти
- Откройте в браузере ваш домен или `http://<ip>:3000` (если домен не настроен).
- Страница логина — `/login`.
- Начальный админ: логин `admin`, пароль `admin12345` (смените после первого входа).

## Минимальная защита (что уже есть и что сделать)
- Пароли хранятся только в виде bcrypt-хеша (credentials auth через next-auth + Prisma).
- Сессии настроены через NextAuth (JWT + куки), запросы в БД ограничены group_id пользователя.
- Для продакшена обязательно:
  - Задать уникальный `NEXTAUTH_SECRET` в `.env`.
  - Использовать HTTPS (настроить certbot/Let’s Encrypt через nginx).
  - Поменять пароль `admin` и временные пароли пользователей, созданных через админку.
  - Ограничить доступ к серверу по SSH ключам, обновить систему (`apt update && apt upgrade`).

## Структура
- `/src/app` — страницы (App Router)
- `/src/lib` — prisma клиент, auth
- `/prisma/schema.prisma` — схема БД
- `/prisma/seed.ts` — начальные данные (1 группа, 1 admin, пользователи, цели, 30 цитат)

## Cron
Endpoint `/api/cron/daily` создаёт уведомления об отставании и выдаёт "фразу дня" (выбор по day_of_year % quotes_count).
