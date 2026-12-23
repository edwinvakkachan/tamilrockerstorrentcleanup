ALTER TABLE public.magnets
  ADD COLUMN IF NOT EXISTS size bigint,
  ADD COLUMN IF NOT EXISTS audio_languages text[] NOT NULL DEFAULT ARRAY[]::text[],
  ADD COLUMN IF NOT EXISTS quality text,
  ADD COLUMN IF NOT EXISTS seeders integer,
  ADD COLUMN IF NOT EXISTS leechers integer,
  ADD COLUMN IF NOT EXISTS file_name text,
  ADD COLUMN IF NOT EXISTS torrent_type text;
