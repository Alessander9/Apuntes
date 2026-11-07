-- ========================================================
-- SCHEMA DE BASE DE DATOS Y POLÍTICAS RLS - APUNTES (MVP)
-- ========================================================

-- 1. Tabla de Perfiles vinculada a auth.users
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  display_name TEXT,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Trigger para crear perfil automáticamente al registrarse en Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (new.id, new.raw_user_meta_data->>'full_name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 2. Tabla de Carpetas
CREATE TABLE IF NOT EXISTS public.folders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  icon TEXT DEFAULT 'folder',
  color TEXT DEFAULT '#64748b',
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Migración segura para tablas existentes
ALTER TABLE public.folders ADD COLUMN IF NOT EXISTS icon TEXT DEFAULT 'folder';
ALTER TABLE public.folders ADD COLUMN IF NOT EXISTS color TEXT DEFAULT '#64748b';

-- 3. Tabla de Notas
-- Regla de producto: Si se elimina una carpeta, sus notas permanecen con folder_id = NULL
CREATE TABLE IF NOT EXISTS public.notes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  folder_id UUID REFERENCES public.folders(id) ON DELETE SET NULL,
  title TEXT DEFAULT '' NOT NULL,
  content JSONB DEFAULT '{"type":"doc","content":[]}'::jsonb NOT NULL,
  is_favorite BOOLEAN DEFAULT false NOT NULL,
  is_deleted BOOLEAN DEFAULT false NOT NULL,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Índices de consulta rápida
CREATE INDEX IF NOT EXISTS idx_notes_user_id ON public.notes(user_id);
CREATE INDEX IF NOT EXISTS idx_notes_folder_id ON public.notes(folder_id);
CREATE INDEX IF NOT EXISTS idx_notes_status ON public.notes(user_id, is_deleted, is_favorite);

-- 4. Activación de Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;

-- Políticas de perfiles
CREATE POLICY "Usuarios ven su propio perfil" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Usuarios actualizan su propio perfil" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- Políticas de carpetas
CREATE POLICY "Usuarios gestionan sus carpetas" ON public.folders
  FOR ALL USING (auth.uid() = user_id);

-- Políticas de notas
CREATE POLICY "Usuarios gestionan sus notas" ON public.notes
  FOR ALL USING (auth.uid() = user_id);

-- 5. Bucket de almacenamiento para imágenes de notas
INSERT INTO storage.buckets (id, name, public)
VALUES ('note-images', 'note-images', false)
ON CONFLICT (id) DO NOTHING;

-- Políticas de Storage: cada usuario sólo accede y sube a su propio prefijo: note-images/{user_id}/...
CREATE POLICY "Acceso a imágenes propias" ON storage.objects
  FOR ALL USING (
    bucket_id = 'note-images' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

