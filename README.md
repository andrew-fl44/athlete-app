# Track Journal PWA

Мобильный PWA-журнал тренировок для легкоатлетов на русском языке.

## Запуск

```bash
npm install
cp .env.example .env.local
npm run dev
```

Откройте `http://localhost:3000`.

## Supabase

1. Создайте новый Supabase project.
2. В SQL Editor выполните `supabase/migrations/0001_initial_schema.sql`.
3. В Authentication -> Providers включите Email.
4. В `.env.local` добавьте:

```bash
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

В новых проектах Supabase ключ может называться `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Это имя тоже поддерживается.

Без переменных окружения интерфейс откроется в демо-режиме, но сохранение в облако будет недоступно.

## Деплой на Vercel

1. Импортируйте репозиторий в Vercel.
2. Добавьте env-переменные Supabase.
3. Deploy.

PWA manifest лежит в `public/manifest.json`, service worker генерируется `next-pwa` при production build.
