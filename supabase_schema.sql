-- Схема базы данных Connect 4 Arena для Supabase (PostgreSQL)

-- Создание таблицы пользователей
CREATE TABLE IF NOT EXISTS public.users (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  city TEXT NOT NULL,
  mmr INTEGER DEFAULT 1000 NOT NULL,
  coins INTEGER DEFAULT 200 NOT NULL,
  skin TEXT DEFAULT 'classic' NOT NULL,
  "unlockedSkins" JSONB DEFAULT '["classic"]'::jsonb NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Индекс для быстрого поиска по имени пользователя
CREATE INDEX IF NOT EXISTS idx_users_username ON public.users(username);
