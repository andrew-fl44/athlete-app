# Supabase Setup

## 1. Создайте проект

Откройте Supabase, создайте новый project и дождитесь запуска базы.

## 2. Выполните SQL

В Supabase Dashboard откройте `SQL Editor -> New query`, вставьте содержимое:

`supabase/migrations/0001_initial_schema.sql`

Нажмите `Run`.

SQL создаст:

- таблицы `profiles`, `training_sessions`, `exercises`, `sets`, `set_metrics`, `exercise_library`;
- внешние ключи и cascade delete;
- индексы для календаря, истории, тегов, прогресса и автодополнения;
- RLS-политики, чтобы пользователь видел только свои данные;
- триггер профиля при регистрации;
- триггер `updated_at`.

## 3. Включите авторизацию

В `Authentication -> Providers` включите `Email`.

Для MVP можно оставить подтверждение email включенным. Для локального теста удобнее временно отключить `Confirm email` в `Authentication -> Settings`.

## 4. Подключите приложение

Создайте `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Значения находятся в `Project Settings -> API`. Если Supabase показывает `publishable key`, можно использовать `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` вместо `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

## 5. Локальный запуск

```bash
npm run dev
```

## 6. Vercel

В Vercel добавьте те же переменные окружения в `Project Settings -> Environment Variables`.

После деплоя PWA будет использовать production service worker, а Supabase Auth будет работать через middleware и SSR cookies.
